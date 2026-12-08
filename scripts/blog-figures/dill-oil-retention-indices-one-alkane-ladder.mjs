// Figures for src/blog/discoveries/dill-oil-retention-indices-one-alkane-ladder.md, made with the maths of the
// Retention index calculator (src/lib/sci/retention-index.ts: van den Dool and Kratz indices, the inverse
// expectedTime, and the Peterson-Hirsch dead time).
// Run: node scripts/blog-figures/dill-oil-retention-indices-one-alkane-ladder.mjs
import fs from 'node:fs';
import { retentionIndex, expectedTime, deadTimeFromAlkanes } from '../../src/lib/sci/retention-index.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/dill-oil-retention-indices-one-alkane-ladder.md', import.meta.url);

// Retention times (min) and printed retention indices from Table 1 of Fidan, Dervish, Dincheva and Kolev (2026),
// BIO Web of Conferences 236: 01012, doi:10.1051/bioconf/202623601012 (CC BY 4.0). Facts, not a copied table.
const C = [
  ['α-Pinene', 9.29, 934], ['Sabinene', 10.59, 970], ['β-Myrcene', 11.17, 986],
  ['α-Phellandrene', 11.72, 1001], ['α-Terpinene', 11.77, 1013], ['p-Cymene', 12.31, 1022],
  ['Limonene', 12.50, 1025], ['Dill ether', 17.31, 1186], ['cis-Dihydrocarvone', 17.68, 1192],
  ['trans-Dihydrocarvone', 17.87, 1200], ['Carvone', 19.15, 1243],
];

// A ladder is five retention times, for n-C9 to n-C13: the first time plus four spacings.
const ladderOf = (p) => { const t = [p[0]]; for (let i = 1; i <= 4; i++) t.push(t[i - 1] + p[i]); return t.map((tt, i) => ({ n: 9 + i, t: tt })); };
const sse = (p, rows) => {
  if (p.slice(1).some((d) => d <= 0.05)) return 1e9;
  const L = ladderOf(p); let s = 0;
  for (const [, t, ri] of rows) s += (retentionIndex(t, L, 0, 'vdk').index - ri) ** 2;
  return s;
};
// Coordinate descent on the five ladder times (least squares in index units).
function fitLadder(rows) {
  let p = [8, 3.6, 3.2, 3, 2.8], best = sse(p, rows);
  for (const step of [0.5, 0.2, 0.08, 0.03, 0.01, 0.004, 0.001, 3e-4, 1e-4]) {
    for (let it = 0; it < 4000; it++) {
      let imp = false;
      for (let k = 0; k < 5; k++) for (const d of [step, -step]) { const q = p.slice(); q[k] += d; const v = sse(q, rows); if (v < best - 1e-12) { best = v; p = q; imp = true; } }
      if (!imp) break;
    }
  }
  return { p, L: ladderOf(p), rms: Math.sqrt(best / rows.length) };
}

const keep = C.filter((r) => r[0] !== 'α-Terpinene');
const F = fitLadder(keep), FA = fitLadder(C);
const resid = (L) => C.map(([nm, t, ri]) => [nm, t, ri, retentionIndex(t, L, 0, 'vdk').index - ri]);
const R10 = resid(F.L), R11 = resid(FA.L);

// Rounding budget: half a unit on the printed index, plus 0.005 min of retention time carried through the ladder.
const spacing = F.p.slice(1);
const budget = 0.5 + (100 * 0.005) / Math.min(...spacing);

console.log('ladder (10-point fit):', F.L.map((a) => `C${a.n}=${a.t.toFixed(3)}`).join(' '), 'spacings', spacing.map((d) => d.toFixed(3)).join(' '), 'rms', F.rms.toFixed(2));
console.log('ladder (all 11):', FA.L.map((a) => `C${a.n}=${a.t.toFixed(3)}`).join(' '), 'rms', FA.rms.toFixed(2));
console.log('budget +/-', budget.toFixed(2), 'index units');
for (const [nm, t, ri, d] of R10) console.log(nm.padEnd(22), t.toFixed(2), ri, (ri + d).toFixed(1), d.toFixed(1));
console.log('RI 1013 should elute at', expectedTime(1013, F.L, 0, 'vdk').toFixed(2), 'min; 11.77 min is index', retentionIndex(11.77, F.L, 0, 'vdk').index.toFixed(1));
const t = F.L.map((a) => a.t);
for (let i = 0; i < 3; i++) console.log(`dead time from C${9 + i}, C${10 + i}, C${11 + i}:`, deadTimeFromAlkanes(t[i], t[i + 1], t[i + 2]).toFixed(1), 'min, denominator', (t[i] + t[i + 2] - 2 * t[i + 1]).toFixed(3));
for (const t0 of [0, 1, 2]) console.log('Kovats with t0 =', t0, ': limonene', retentionIndex(12.5, F.L, t0, 'kovats').index.toFixed(1), 'carvone', retentionIndex(19.15, F.L, t0, 'kovats').index.toFixed(1));

// ---- Figure 1: the ladder through the printed points
const tlo = 8.5, thi = 19.6, N = 130;
const lx = Array.from({ length: N }, (_, i) => tlo + ((thi - tlo) * i) / (N - 1));
const fig1 = chart({
  title: 'Dill oil peaks: printed index against printed time',
  xLabel: 'Retention time (min)', yLabel: 'Retention index',
  desc: 'Eleven printed retention times and indices, with the single van den Dool and Kratz ladder fitted to ten of them. Alpha-terpinene sits well above the line.',
  xDomain: [tlo, thi], yDomain: [900, 1270],
  series: [
    { name: 'Ladder fitted to 10 peaks', x: lx, y: lx.map((v) => retentionIndex(v, F.L, 0, 'vdk').index), kind: 'line' },
    { name: 'Printed values', x: C.map((a) => a[1]), y: C.map((a) => a[2]), kind: 'dots', size: 3.4 },
  ],
  vlines: [{ x: 11.77, text: 'α-terpinene', left: false }],
  hlines: [{ y: 1000, text: 'n-decane' }, { y: 1200, text: 'n-dodecane' }],
});

// ---- Figure 2: residuals, with the rounding budget
const fig2 = chart({
  title: 'What one ladder leaves over, peak by peak',
  xLabel: 'Retention time (min)', yLabel: 'Ladder index − printed index',
  desc: 'Residuals of the ten-peak ladder fit. Nine peaks lie within about three index units; alpha-terpinene is off by 10.6.',
  xDomain: [8.5, 19.6], yDomain: [-12, 5],
  series: [
    { name: 'Fit to 10 peaks', x: R10.map((a) => a[1]), y: R10.map((a) => a[3]), kind: 'dots', size: 3.4 },
    { name: 'Fit to all 11', x: R11.map((a) => a[1]), y: R11.map((a) => a[3]), kind: 'dots', size: 2.6, colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 0 }, { y: budget, text: 'printing precision' }, { y: -budget }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ladder', figure(fig1, 'Figure 1. The eleven peaks of the dill fruit oil table as printed (dots) and the single van den Dool and Kratz alkane ladder fitted to ten of them (line), worked out with the Retention index calculator’s maths. Only α-terpinene sits off the line.'));
md = inject(md, 'resid', figure(fig2, 'Figure 2. How far each printed index sits from the fitted ladder, for the fit that leaves α-terpinene out (large dots) and the fit that includes it (small dots). The dashed lines mark the precision the table is printed to.'));
fs.writeFileSync(ART, md);
console.log('fig1', fig1.length, 'bytes; fig2', fig2.length, 'bytes');
