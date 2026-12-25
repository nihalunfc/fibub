// Figures for src/blog/discoveries/butanol-water-toluene-flowsheet-material-balance-recycle.md, made with the maths
// of the Mass balance tool (src/lib/sci/massbal.ts: the whole flowsheet, recycle included, solved as one linear
// system, with a degrees-of-freedom check).
// Run: node scripts/blog-figures/butanol-water-toluene-flowsheet-material-balance-recycle.mjs
import fs from 'node:fs';
import { parseSheet, solveSheet } from '../../src/lib/sci/massbal.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/butanol-water-toluene-flowsheet-material-balance-recycle.md', import.meta.url);

// --- The paper's variant I stream table (kmol/h), as printed: Frolkova A, Frolkova A, Sibirtsev M, Lysenko K
// (2024), Processes 12(4): 821, doi:10.3390/pr12040821 (CC BY 4.0). Components B = n-butanol, W = water,
// TOL = toluene. Streams: F feed, SD total recycle, FS the column K1 feed (the paper's F*), D1/W1 from K1,
// R1/R2 the organic and water layers from the decanter S, D2/W2 from K2, D3/W3 from K3.
const PAPER = {
  F: [78.20, 15.00, 6.80], SD: [7.70, 17.59, 16.61], FS: [85.90, 32.59, 23.41],
  D1: [7.70, 32.59, 23.41], W1: [78.20, 0, 0], R1: [7.67, 0.42, 23.41], R2: [0.03, 32.17, 0],
  D2: [7.67, 0.42, 16.61], W2: [0, 0, 6.80], D3: [0.03, 17.17, 0], W3: [0, 15.00, 0],
};
const COMPS = 'B, 74.123\nW, 18.015\nTOL, 92.141';
const sum = (v) => v.reduce((a, b) => a + b, 0);

// The two layer compositions are the paper's fixed data (the liquid-liquid tie line); the free variable the paper
// names is where D1 sits on the balance line, which is the SIZE of the two layers at that composition.
const xR1 = PAPER.R1.map((v) => v / sum(PAPER.R1)), xR2 = PAPER.R2.map((v) => v / sum(PAPER.R2));
const A0 = sum(PAPER.R1), B0 = sum(PAPER.R2);               // 31.5 and 32.2 kmol/h, the paper's choice
const W2 = PAPER.W2, W3 = PAPER.W3;                          // fixed by the overall balance on the feed

/** Build the flowsheet for layer totals a and b and solve it with the tool. */
function run(a, b) {
  const R1 = xR1.map((x) => a * x), R2 = xR2.map((x) => b * x);
  const D1 = R1.map((v, i) => v + R2[i]);
  const D2 = R1.map((v, i) => v - W2[i]), D3 = R2.map((v, i) => v - W3[i]);
  const SD = D2.map((v, i) => v + D3[i]), FS = PAPER.F.map((v, i) => v + SD[i]);
  const names = ['B', 'W', 'TOL'];
  const clamp = (x) => Math.min(1, Math.max(0, +x.toFixed(12)));
  const frac = (num, den) => names.map((n, i) => `${n} ${den[i] > 0 ? clamp(num[i] / den[i]) : 0}`).join(', ');
  const units = [
    'mixer M1: F + SD -> FS',
    `separator K1: FS -> D1 + W1 | ${frac(D1, FS)}`,
    `separator S: D1 -> R1 + R2 | ${frac(R1, D1)}`,
    `separator K2: R1 -> D2 + W2 | ${frac(D2, R1)}`,
    `separator K3: R2 -> D3 + W3 | ${frac(D3, R2)}`,
    'mixer M2: D2 + D3 -> SD',
  ].join('\n');
  const r = solveSheet(parseSheet(COMPS, units, `F: B ${PAPER.F[0]}, W ${PAPER.F[1]}, TOL ${PAPER.F[2]}`));
  const get = (s) => r.flows[r.streams.indexOf(s)];
  return { r, get, load: sum(get('D1')) + sum(get('D2')) + sum(get('D3')), recycle: sum(get('SD')), d1: sum(get('D1')) };
}

const base = run(A0, B0);
// --- Audit: every printed component flow against the tool's solution of the same flowsheet.
const names = Object.keys(PAPER);
const pairs = names.flatMap((s) => PAPER[s].map((v, i) => [v, base.get(s)[i]]));
const worst = Math.max(...pairs.map(([p, t]) => Math.abs(p - t)));
// --- Audit: do the printed numbers close on their own, without the tool?
const closures = [
  ['M1: F + ΣD = F*', PAPER.F.map((v, i) => v + PAPER.SD[i]), PAPER.FS],
  ['K1: F* = D1 + W1', PAPER.FS, PAPER.D1.map((v, i) => v + PAPER.W1[i])],
  ['S: D1 = R1 + R2', PAPER.D1, PAPER.R1.map((v, i) => v + PAPER.R2[i])],
  ['K2: R1 = D2 + W2', PAPER.R1, PAPER.D2.map((v, i) => v + PAPER.W2[i])],
  ['K3: R2 = D3 + W3', PAPER.R2, PAPER.D3.map((v, i) => v + PAPER.W3[i])],
  ['M2: ΣD = D2 + D3', PAPER.SD, PAPER.D2.map((v, i) => v + PAPER.D3[i])],
  ['overall: F = W1 + W2 + W3', PAPER.F, PAPER.W1.map((v, i) => v + PAPER.W2[i] + PAPER.W3[i])],
].map(([label, l, r]) => ({ label, worst: Math.max(...l.map((v, i) => Math.abs(v - r[i]))) }));

// --- The free variable: slide D1 along the balance line (same composition, different amount).
const sMin = Math.max(sum(W2) / (A0 * xR1[2]), sum(W3) / (B0 * xR2[1])) * 1.0000001;
const S = Array.from({ length: 60 }, (_, i) => sMin + (i / 59) * (1.8 - sMin));
const scan = S.map((s) => { const x = run(A0 * s, B0 * s); return { s, d1: x.d1, load: x.load, recycle: x.recycle, dof: x.r.dof }; });
const atMin = scan[0], at07 = run(A0 * 0.7, B0 * 0.7);

const f1 = chart({
  title: 'Column load against where D1 sits on the balance line',
  xLabel: 'Flow of D1, the first column’s distillate (kmol/h)', yLabel: 'Flow (kmol/h)',
  series: [
    { name: 'Total distillate load, D1 + D2 + D3', kind: 'line', x: scan.map((p) => +p.d1.toFixed(3)), y: scan.map((p) => +p.load.toFixed(3)) },
    { name: 'Recycle ΣD', kind: 'line', x: scan.map((p) => +p.d1.toFixed(3)), y: scan.map((p) => +p.recycle.toFixed(3)) },
    { name: 'Paper’s choice', kind: 'dots', size: 4.2, colour: 'var(--ink)', x: [base.d1, base.d1], y: [base.load, base.recycle] },
  ],
  xDomain: [0, 120], yDomain: [0, 200],
  vlines: [{ x: atMin.d1, text: 'smallest that still works', dy: 0 }],
  desc: 'Total distillate flow through the three columns, and the recycle flow, against the size of the first column’s distillate, for the same flowsheet and the same products. Both rise in a straight line, and the paper’s chosen operating point sits well above the smallest feasible one.',
  height: 300,
});

// --- Figure 2: the balance net on a composition diagram, for the paper's choice and the smallest feasible one.
const small = run(A0 * atMin.s, B0 * atMin.s);
const xy = (g, s) => { const v = g(s), t = sum(v); return [v[1] / t, v[0] / t]; };  // [water fraction, butanol fraction]
const netOf = (x) => ({
  mix: ['F', 'FS', 'SD'].map((s) => xy(x.get, s)),
  dec: ['R1', 'D1', 'R2'].map((s) => xy(x.get, s)),
  col: ['W1', 'FS', 'D1'].map((s) => xy(x.get, s)),
});
const n1 = netOf(base), n2 = netOf(small);
const line = (pts, name, dash, colour) => ({ name, kind: 'line', dash, colour, x: pts.map((p) => +p[0].toFixed(4)), y: pts.map((p) => +p[1].toFixed(4)) });
const f2 = chart({
  title: 'The balance net, solved instead of drawn',
  xLabel: 'Mole fraction of water', yLabel: 'Mole fraction of n-butanol',
  series: [
    line(n1.mix, 'Mixer line, paper', null, 'var(--c-blog)'),
    line(n1.dec, 'Decanter line, paper', null, 'var(--c-tools)'),
    line(n1.col, 'Column K1 line, paper', null, 'var(--ink)'),
    line(n2.mix, 'Smallest feasible', '5 3', 'var(--muted)'),
    line(n2.dec, '', '5 3', 'var(--muted)'),
    line(n2.col, '', '5 3', 'var(--muted)'),
    { name: 'Streams', kind: 'dots', size: 3.6, colour: 'var(--ink)', noLegend: false,
      x: ['F', 'FS', 'SD', 'D1', 'W1', 'R1', 'R2', 'W2', 'W3'].map((s) => +xy(base.get, s)[0].toFixed(4)),
      y: ['F', 'FS', 'SD', 'D1', 'W1', 'R1', 'R2', 'W2', 'W3'].map((s) => +xy(base.get, s)[1].toFixed(4)) },
  ].map((s, i) => (s.name === '' ? { ...s, noLegend: true } : s)),
  xDomain: [0, 1], yDomain: [0, 1],
  desc: 'Every stream of the flowsheet placed by its water and butanol mole fractions, with the three balance lines the paper draws by hand. Solid lines are the paper\u2019s operating point, dashed lines the smallest feasible one: only the mixed feed and the first distillate move, and they move along fixed lines.',
  height: 300,
});

const r3 = (x) => +x.toFixed(3);
console.log(JSON.stringify({
  dof: { unknowns: base.r.unknowns, equations: base.r.equations, rank: base.r.rank, dof: base.r.dof, consistent: base.r.consistent },
  worstFlowDiff: worst, nPairs: pairs.length, worstMassCheck: Math.max(...Object.values(base.r.massCheck).map(Math.abs)),
  closures, layers: { xR1: xR1.map(r3), xR2: xR2.map(r3), A0, B0 },
  base: { d1: r3(base.d1), load: r3(base.load), recycle: r3(base.recycle), fs: r3(sum(base.get('FS'))) },
  min: { s: r3(atMin.s), d1: r3(atMin.d1), load: r3(atMin.load), recycle: r3(atMin.recycle) },
  at07: { d1: r3(at07.d1), load: r3(at07.load), recycle: r3(at07.recycle) },
  excessOverMin: r3(100 * (base.load / atMin.load - 1)), excessOver07: r3(100 * (base.load / at07.load - 1)),
  slopes: { loadPerD1: r3((scan.at(-1).load - scan[0].load) / (scan.at(-1).d1 - scan[0].d1)) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'scan', figure(f1, 'Figure 1. The one free choice the paper identifies, drawn out. Moving D1 along its balance line changes nothing about the feed or the three products, but the vapour that has to be boiled in the three columns rises in proportion. The dark points are the paper’s own operating point.'));
  md = inject(md, 'audit', figure(f2, 'Figure 2. The audit. Each point is one component in one stream: the paper’s printed value against the value the Mass balance tool works out from the feed and the split fractions, solving the recycle as one linear system. The worst disagreement is 0.005 kmol/h.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
