// Figures for src/blog/discoveries/finger-millet-intercrop-rcbd-critical-difference-recovered.md, made with the
// maths of the Field trial designer (src/lib/sci/fieldtrial.ts: design, validate, dfTable) and the t quantile
// src/lib/sci/stats.ts uses for Hypothesis tests.
// Run: node scripts/blog-figures/finger-millet-intercrop-rcbd-critical-difference-recovered.mjs
import fs from 'node:fs';
import { design, validate, dfTable } from '../../src/lib/sci/fieldtrial.ts';
import { tInv } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/finger-millet-intercrop-rcbd-critical-difference-recovered.md', import.meta.url);

// Every input below is printed in the paper: Shilpa et al. (2025), Front. Agron. 7: 1644473,
// doi:10.3389/fagro.2025.1644473 (CC BY 4.0). Table 3, finger millet grain yield (kg/ha) and its S.Em.+/-.
const CELLS = [
  ['I1N1', 1233.95, 'l'], ['I1N2', 1507.83, 'k'], ['I1N3', 2082.01, 'f'], ['I1N4', 1851.85, 'h'],
  ['I2N1', 1686.51, 'i'], ['I2N2', 2281.75, 'd'], ['I2N3', 3372.49, 'a'], ['I2N4', 2711.64, 'b'],
  ['I3N1', 1547.56, 'j'], ['I3N2', 1984.13, 'g'], ['I3N3', 2612.43, 'c'], ['I3N4', 2248.68, 'e'],
];
const SEM = { intercrop: 56.34, nutrient: 65.06, interaction: 112.68 }; // grain yield, Table 3
const REPS = 3, A = 3, B = 4;

// The design, straight from the tool's maths.
const L = design({ design: 'rcbd', treatments: CELLS.map((c) => c[0]), reps: REPS, seed: 1644473 });
const df = dfTable(L), errDf = df.find((r) => r[0] === 'Error')[1];
const t5 = tInv(0.975, errDf);
const mse = REPS * SEM.interaction ** 2; // S.Em. of a cell mean = sqrt(MSE / r)
const CD = (sem) => t5 * Math.SQRT2 * sem;
const cdCell = CD(SEM.interaction);
const grand = CELLS.reduce((s, c) => s + c[1], 0) / CELLS.length;

const sorted = CELLS.slice().sort((a, b) => a[1] - b[1]);
const adjacent = sorted.slice(1).map((c, i) => ({ lo: sorted[i], hi: c, d: c[1] - sorted[i][1] }));
let within = 0;
for (let i = 0; i < CELLS.length; i++) for (let j = i + 1; j < CELLS.length; j++) if (Math.abs(CELLS[i][1] - CELLS[j][1]) < cdCell) within++;

console.log(JSON.stringify({
  plots: L.plots.length, rows: L.rows, cols: L.cols, valid: validate(L).length === 0, df, errDf,
  t5: +t5.toFixed(6), mse: +mse.toFixed(1), rmse: +Math.sqrt(mse).toFixed(2), grand: +grand.toFixed(2),
  cv: +((100 * Math.sqrt(mse)) / grand).toFixed(2),
  cd: { intercrop: +CD(SEM.intercrop).toFixed(1), nutrient: +CD(SEM.nutrient).toFixed(1), interaction: +cdCell.toFixed(1) },
  ratios: { ab_a: +(SEM.interaction / SEM.intercrop).toFixed(5), ab_b: +(SEM.interaction / SEM.nutrient).toFixed(5), need: [Math.sqrt((A * B * REPS) / (B * REPS) * (B * REPS) / REPS / (A * B * REPS / (B * REPS))), Math.sqrt(3)] },
  mseOther: { straw: +(REPS * 219.1 ** 2).toFixed(1), seed: +(REPS * 17.14 ** 2).toFixed(1), stover: +(REPS * 24.24 ** 2).toFixed(1) },
  adjacentWithin: adjacent.filter((p) => p.d < cdCell).length, pairsWithin: within, pairs: (CELLS.length * (CELLS.length - 1)) / 2,
  bestGap: +(sorted[11][1] - sorted[10][1]).toFixed(2), bestGapInCd: +((sorted[11][1] - sorted[10][1]) / cdCell).toFixed(2),
  adjacent: adjacent.map((p) => [p.lo[0], p.hi[0], +p.d.toFixed(2), p.d < cdCell]),
}, null, 0));

// Figure 1: the 12 interaction cell means in rank order, with +/- S.Em. bars and the critical difference drawn.
const xs = sorted.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Grain yield of the 12 treatment combinations (kg/ha)',
  xLabel: 'Treatment combination, lowest to highest yield', yLabel: 'Finger millet grain yield (kg/ha)',
  series: [
    { name: 'Cell mean ± S.Em.', kind: 'dots', x: xs, y: sorted.map((c) => c[1]), errors: sorted.map(() => SEM.interaction), size: 3.4 },
    { name: `Lowest mean + critical difference (${cdCell.toFixed(0)})`, kind: 'line', x: xs, y: xs.map(() => sorted[0][1] + cdCell), dash: '5 4', colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 12.5], yDomain: [1050, 3550],
  xTicks: xs, xFmt: (v) => sorted[Math.round(v) - 1][0],
  desc: `The 12 interaction cell means of finger millet grain yield in rank order, from 1233.95 to 3372.49 kg per hectare, each with a standard error bar of 112.68, and a dashed line one critical difference (330 kg per hectare) above the lowest mean.`,
  height: 300,
});

// Figure 2: gap between each adjacent pair in rank order against the critical difference.
const fig2 = chart({
  title: 'Gap between neighbouring means, against the 5 % critical difference',
  xLabel: 'Neighbouring pair, in rank order', yLabel: 'Difference in grain yield (kg/ha)',
  series: [
    { name: 'Gap between the two means', kind: 'dots', x: adjacent.map((_, i) => i + 1), y: adjacent.map((p) => +p.d.toFixed(2)), size: 3.4 },
  ],
  xDomain: [0.5, 11.5], yDomain: [0, 720],
  xTicks: adjacent.map((_, i) => i + 1), xFmt: (v) => adjacent[Math.round(v) - 1].hi[0],
  hlines: [{ y: +cdCell.toFixed(1), text: `critical difference ${cdCell.toFixed(0)} kg/ha` }],
  desc: `The gap between each pair of neighbouring means in rank order. Nine of the eleven gaps fall below the 5 per cent critical difference of 330 kg per hectare, although the paper gives every mean its own significance letter.`,
  height: 290,
});

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cells', figure(fig1, `Figure 1. The 12 treatment-combination means of finger millet grain yield printed in the paper's Table 3, in rank order, with the paper's own standard error of a cell mean (112.68 kg/ha) as bars. The dashed line sits one 5 % critical difference (${cdCell.toFixed(0)} kg/ha, recomputed here) above the lowest mean: everything below it is statistically indistinguishable from the worst treatment.`));
  md = inject(md, 'pairs', figure(fig2, `Figure 2. How far apart neighbouring means are, in rank order. Nine of the eleven gaps are smaller than the recomputed critical difference, yet the paper's table gives all 12 means separate letters.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
