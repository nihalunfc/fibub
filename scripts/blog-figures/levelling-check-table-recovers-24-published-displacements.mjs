// Figures for src/blog/discoveries/levelling-check-table-recovers-24-published-displacements.md, made with the
// maths of the Level book reducer (src/lib/sci/levelling.ts: reduce, checks, adjust and allowable).
// Run: node scripts/blog-figures/levelling-check-table-recovers-24-published-displacements.mjs
import fs from 'node:fs';
import { reduce, checks, adjust, allowable } from '../../src/lib/sci/levelling.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/levelling-check-table-recovers-24-published-displacements.md', import.meta.url);

// ---------------------------------------------------------------- the paper's two tables
// Sztubecki, J. et al. (2018), E3S Web of Conferences 55: 00011, doi:10.1051/e3sconf/20185500011 (CC BY 4.0).
// Table 1, "Results of network measurement checks for individual measurement series": the elevation difference
// at each of ten points in each of four series, in millimetres, with a Total row.
const T1 = [
  [-18.0, -18.1, -18.3, -18.3],
  [377.2, 377.2, 377.0, 376.8],
  [1223.6, 1224.2, 1224.0, 1223.7],
  [5.1, 5.1, 5.0, 3.9],
  [-295.7, -295.7, -295.5, -295.4],
  [253.0, 253.0, 253.5, 253.6],
  [-178.2, -178.3, -178.4, -178.3],
  [62.8, 62.8, 63.2, 63.8],
  [-321.2, -321.2, -321.2, -321.0],
  [-1108.6, -1109.1, -1108.9, -1108.5],
];
const TOTAL = [0.0, -0.1, 0.4, 0.3];
// Table 2, "Values of displacements and error of displacements": dZ in mm for the series pairs 1-2, 1-3 and 1-4.
// Point 3 is not listed.
const T2 = { 1: [0.08, 0.58, 0.76], 2: [-0.01, 0.24, 0.43], 4: [0.61, 0.36, 0.07], 5: [0.62, 0.22, -1.16], 6: [0.63, 0.38, -0.89], 7: [0.64, 0.84, -0.32], 8: [0.55, 0.6, -0.45], 9: [0.56, 0.96, 0.52], 10: [0.57, 0.92, 0.69] };
const PTS = [2, 4, 5, 6, 7, 8, 9, 10];

// ---------------------------------------------------------------- the chain as a level book
// One row per point. Every setup takes a back sight of 1500.0 mm, so the fore sight of the next point is
// 1500.0 minus that section's printed elevation difference. Row 11 closes back on point 1.
function book(series) {
  const rows = [{ name: 'Point 1', bs: 1500 }];
  for (let k = 0; k < 10; k++) {
    const row = { name: k < 9 ? `Point ${k + 2}` : 'Point 1 (close)', fs: 1500 - T1[k][series] };
    if (k < 9) row.bs = 1500;
    rows.push(row);
  }
  return rows;
}
const S = [0, 1, 2, 3].map((s) => {
  const red = reduce(book(s), 0);
  const ch = checks(red);
  const a = adjust(red, 0, 'setup');
  return { s, red, ch, a, rl: red.map((r) => r.rlHoc), adj: a.adj, error: a.error, setups: a.setups };
});

// Displacement of a point relative to point 1, series 1 to series s, from the tool's adjusted levels.
const toolD = (s, pt) => S[s].adj[pt - 1] - S[s].adj[0] - (S[0].adj[pt - 1] - S[0].adj[0]);
const rawD = (s, pt) => S[s].rl[pt - 1] - S[s].rl[0] - (S[0].rl[pt - 1] - S[0].rl[0]);
const paperD = (s, pt) => T2[pt][s - 1] - T2[1][s - 1];

let worst = 0, worstRaw = 0, rows = 0;
for (const s of [1, 2, 3]) for (const pt of PTS) { worst = Math.max(worst, Math.abs(toolD(s, pt) - paperD(s, pt))); worstRaw = Math.max(worstRaw, Math.abs(rawD(s, pt) - paperD(s, pt))); rows++; }

// ---------------------------------------------------------------- how much of the scatter is movement
const sd = (a) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1)); };
const sectionSd = T1.map(sd);
const sumVar = sectionSd.reduce((a, v) => a + v * v, 0);
const pooledSd = Math.sqrt(sumVar / 10);
const rmsClose = Math.sqrt(TOTAL.reduce((a, v) => a + v * v, 0) / 4);
const perSetup = rmsClose / Math.sqrt(10);                 // the measurement part, from the closures alone
const movementSd = Math.sqrt(Math.max(0, sumVar / 10 - perSetup * perSetup));

// ---------------------------------------------------------------- figure 1: the correction we recovered
const fig1 = chart({
  title: 'What the paper’s adjustment added, point by point',
  xLabel: 'Point around the loop',
  yLabel: 'Paper minus unadjusted chain (mm)',
  desc: 'The gap between the raw chain and the paper’s printed displacements is a straight ramp whose slope is the loop misclosure divided by ten.',
  xDomain: [1, 10],
  xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  series: [1, 2, 3].map((s, i) => ({
    name: `series 1 to ${s + 1} (misclosure ${TOTAL[s].toFixed(1)} mm)`,
    x: PTS,
    y: PTS.map((pt) => paperD(s, pt) - rawD(s, pt)),
    kind: 'dots',
    size: 4,
    colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i],
  })).concat([1, 2, 3].map((s, i) => ({
    x: [1, 10],
    y: [-TOTAL[s] * 0 / 10, (-TOTAL[s] * 9) / 10],
    colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i],
    dash: '4 4',
    noLegend: true,
  }))),
});

// ---------------------------------------------------------------- figure 2: tool against paper
const fig2 = chart({
  title: 'Displacement around the loop: the tool and the paper',
  xLabel: 'Point around the loop',
  yLabel: 'Displacement relative to point 1 (mm)',
  desc: 'The reduced and adjusted level book reproduces all 24 published displacements.',
  xDomain: [1, 10],
  xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  series: [1, 2, 3].map((s, i) => ({
    name: `series 1 to ${s + 1}`,
    x: [1, ...PTS],
    y: [0, ...PTS.map((pt) => toolD(s, pt))],
    colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i],
  })).concat([1, 2, 3].map((s, i) => ({
    x: PTS,
    y: PTS.map((pt) => paperD(s, pt)),
    kind: 'dots',
    size: 3.4,
    colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i],
    noLegend: true,
  }))),
  hlines: [{ y: 0, text: '' }],
});

// ---------------------------------------------------------------- figure 3: movement against measurement
const fig3 = chart({
  title: 'Section by section: how much changes, and how much can be error',
  xLabel: 'Section of the loop',
  yLabel: 'Standard deviation across the four series (mm)',
  desc: 'Each section changes between series by far more than the four loop closures allow the measurement error to be.',
  xDomain: [1, 10],
  xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  yDomain: [0, 0.65],
  series: [
    { name: 'scatter of the section’s own difference', x: sectionSd.map((_, i) => i + 1), y: sectionSd, kind: 'dots', size: 4 },
  ],
  hlines: [
    { y: pooledSd, text: `pooled ${pooledSd.toFixed(3)} mm` },
    { y: perSetup, text: `measurement per setup ${perSetup.toFixed(3)} mm` },
  ],
});

// ---------------------------------------------------------------- inject
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ramp', figure(fig1, 'Figure 1. For each pair of series, the difference between the paper’s printed displacements and the plain unadjusted chain, against position around the loop. Each set of points lies exactly on a straight line through the origin whose slope is minus the loop misclosure divided by ten (dashed) — the signature of a closing error shared out equally over the ten setups.'));
md = inject(md, 'profile', figure(fig2, 'Figure 2. The displacement of every point relative to point 1, from the level book reduced and adjusted by the fibub tool (lines), against the values printed in the paper’s Table 2 (dots). All 24 agree to the 0.01 mm they are printed in.'));
md = inject(md, 'budget', figure(fig3, 'Figure 3. The standard deviation of each section’s height difference across the four series (dots), against the per-setup measurement error that the four loop closures permit. Most of the section-to-section change is movement of the shared points, and movement cancels exactly in the loop sum.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- numbers quoted in the article
const log = [];
for (const o of S) log.push(`series ${o.s + 1}: sum BS − sum FS = ${(o.ch.sBS - o.ch.sFS).toFixed(4)} mm, closing error ${o.error.toFixed(4)} mm (printed total ${TOTAL[o.s]}), setups ${o.setups}, rise−fall check ${o.ch.rfDiff.toExponential(1)}, collimation check ${o.ch.hocDiff.toExponential(1)}, full collimation check ${o.ch.fullHoc.toExponential(1)}`);
log.push(`${rows} displacements compared; worst |tool − paper| = ${worst.toFixed(6)} mm; without the adjustment ${worstRaw.toFixed(4)} mm`);
log.push(`datum shift the loop cannot see (the paper's point 1): ${T2[1].map((v) => v.toFixed(2)).join(', ')} mm`);
log.push(`section sds: ${sectionSd.map((v) => v.toFixed(3)).join(', ')}`);
log.push(`sum of section variances ${sumVar.toFixed(4)} mm² -> an independent loop sum would scatter with sd ${Math.sqrt(sumVar).toFixed(4)} mm`);
log.push(`observed closures ${TOTAL.join(', ')} -> rms ${rmsClose.toFixed(4)} mm, variance ${(rmsClose ** 2).toFixed(4)} mm², ratio of variances ${(sumVar / rmsClose ** 2).toFixed(1)}`);
log.push(`pooled section sd ${pooledSd.toFixed(4)} mm; measurement per setup ${perSetup.toFixed(4)} mm; movement part ${movementSd.toFixed(4)} mm; signal to noise ${(movementSd / perSetup).toFixed(2)}`);
log.push(`implied k = ${(rmsClose / Math.sqrt(10)).toFixed(4)} mm per root setup; allowable at k = 0.3 over 10 setups = ${allowable(0.3, 10).toFixed(3)} mm; at k = 1, ${allowable(1, 10).toFixed(3)} mm`);
log.push('series 3 book in mm (station, BS, FS): ' + book(2).map((r) => `${r.name} ${r.bs ?? ''} ${r.fs?.toFixed(1) ?? ''}`).join(' | '));
log.push('series 3 reduced levels (mm): ' + S[2].rl.map((v) => v.toFixed(2)).join(', '));
log.push('series 3 adjusted levels (mm): ' + S[2].adj.map((v) => v.toFixed(2)).join(', '));
console.log(log.join('\n'));
