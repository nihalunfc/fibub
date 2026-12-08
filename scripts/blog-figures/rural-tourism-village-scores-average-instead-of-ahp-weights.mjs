// Charts for src/blog/discoveries/rural-tourism-village-scores-average-instead-of-ahp-weights.md
// Maths: src/lib/sci/rubric.ts (weightedPercent, gradeFor, summary) — the Rubric grade calculator.
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { weightedPercent, gradeFor, parseBands, parseLevels, summary } from '../../src/lib/sci/rubric.ts';

const ART = new URL('../../src/blog/discoveries/rural-tourism-village-scores-average-instead-of-ahp-weights.md', import.meta.url);

// --- the paper's Table 2 weights (criterion, factor, indicator-local, printed global)
const CRIT = { a1: 0.551, b1: 0.449 };
const FAC = { a11: 0.229, a12: 0.401, a13: 0.370, b11: 0.352, b12: 0.327, b13: 0.321 };
const IND = {
  a111: [0.286, 0.036, 'a11'], a112: [0.714, 0.090, 'a11'],
  a121: [0.434, 0.096, 'a12'], a122: [0.566, 0.125, 'a12'],
  a131: [0.196, 0.040, 'a13'], a132: [0.157, 0.032, 'a13'], a133: [0.201, 0.041, 'a13'],
  a134: [0.162, 0.033, 'a13'], a135: [0.152, 0.031, 'a13'], a136: [0.132, 0.027, 'a13'],
  b111: [0.139, 0.022, 'b11'], b112: [0.158, 0.025, 'b11'], b113: [0.145, 0.023, 'b11'],
  b114: [0.152, 0.024, 'b11'], b115: [0.203, 0.032, 'b11'], b116: [0.203, 0.032, 'b11'],
  b121: [0.156, 0.023, 'b12'], b122: [0.136, 0.020, 'b12'], b123: [0.286, 0.042, 'b12'],
  b124: [0.136, 0.020, 'b12'], b125: [0.177, 0.026, 'b12'], b126: [0.109, 0.016, 'b12'],
  b131: [0.299, 0.043, 'b13'], b132: [0.389, 0.056, 'b13'], b133: [0.312, 0.045, 'b13'],
};
// hierarchy audit: criterion x factor x local must reproduce the printed global weight
let worstGlobal = 0, globalSum = 0;
const localSums = {};
for (const [, [loc, glob, f]] of Object.entries(IND)) {
  const pred = loc * FAC[f] * CRIT[f[0] === 'a' ? 'a1' : 'b1'];
  worstGlobal = Math.max(worstGlobal, Math.abs(pred - glob));
  globalSum += glob;
  localSums[f] = (localSums[f] ?? 0) + loc;
}

// --- the paper's Table 3: village, three "basic conditions" cells, their block, three
// "participation" cells, their block, total, printed rank, printed level.
// Chengdong's block cell is cut off in the PDF text layer; we take it from total - participation.
const T = [
  ['Bianma', 0.685, 0.677, 0.704, 2.066, 0.222, 0.689, 0.535, 1.446, 3.512, 4, 'Better'],
  ['Baiyanggou', 0.659, 0.803, 0.702, 2.164, 0.211, 0.506, 0.447, 1.164, 3.328, 8, 'Better'],
  ['Binggou', 0.628, 0.673, 0.710, 2.011, 0.216, 0.538, 0.524, 1.278, 3.289, 10, 'Better'],
  ['Chengdong', 0.600, 0.769, 0.742, null, 0.441, 0.722, 0.772, 1.935, 4.118, 2, 'Excellent'],
  ['Caodaban', 0.587, 0.730, 0.689, 2.006, 0.200, 0.562, 0.419, 1.181, 3.187, 12, 'Better'],
  ['Dongsuotai', 0.604, 0.673, 0.749, 2.026, 0.168, 0.588, 0.429, 1.185, 3.211, 11, 'Better'],
  ['Dalang', 0.519, 0.604, 0.678, 1.801, 0.168, 0.551, 0.472, 1.191, 2.992, 16, 'Fair'],
  ['Ebao', 0.545, 0.649, 0.668, 1.862, 0.390, 0.647, 0.504, 1.541, 3.403, 5, 'Better'],
  ['Gaoleng', 0.662, 0.723, 0.678, 2.063, 0.168, 0.645, 0.505, 1.318, 3.381, 6, 'Better'],
  ['Guomi', 0.651, 0.671, 0.707, 2.029, 0.170, 0.500, 0.391, 1.061, 3.090, 13, 'Better'],
  ['Huangzangsi', 0.688, 0.686, 0.715, 2.089, 0.169, 0.607, 0.427, 1.203, 3.292, 9, 'Better'],
  ['Ladongtai', 0.646, 0.795, 0.771, 2.212, 0.409, 0.782, 0.725, 1.916, 4.128, 1, 'Excellent'],
  ['Ladong', 0.655, 0.744, 0.726, 2.125, 0.196, 0.577, 0.451, 1.224, 3.349, 7, 'Better'],
  ['Laorigen', 0.588, 0.701, 0.682, 1.971, 0.199, 0.532, 0.344, 1.075, 3.046, 15, 'Better'],
  ['Malahe', 0.644, 0.775, 0.747, 2.166, 0.471, 0.700, 0.536, 1.707, 3.873, 3, 'Better'],
  ['Tuole', 0.565, 0.551, 0.549, 1.665, 0.169, 0.435, 0.409, 1.013, 2.678, 17, 'Fair'],
  ['Yingpantai', 0.617, 0.633, 0.643, 1.893, 0.186, 0.571, 0.425, 1.182, 3.075, 14, 'Better'],
];
const r3 = (x) => Math.round(x * 1000) / 1000;
const cells = T.flatMap((r) => [r[1], r[2], r[3], r[5], r[6], r[7]]);

// block and total closures
let blockA = 0, blockB = 0, totals = 0, printedA = 0;
for (const r of T) {
  const sa = r3(r[1] + r[2] + r[3]), sb = r3(r[5] + r[6] + r[7]);
  if (r[4] !== null) { printedA++; if (Math.abs(sa - r[4]) <= 0.0015) blockA++; }
  if (Math.abs(sb - r[8]) <= 0.0015) blockB++;
  const a = r[4] ?? r3(r[9] - r[8]);
  if (Math.abs(r3(a + r[8]) - r[9]) <= 0.0015) totals++;
}
const cdGap = r3((T[3][9] - T[3][8]) - (T[3][1] + T[3][2] + T[3][3]));

// --- what divisor turns a printed cell back into a score on the paper's own 1 to 5 scale?
const dLo = 1 / Math.min(...cells), dHi = 5 / Math.max(...cells);
const ds = Array.from({ length: 121 }, (_, i) => 3 + i * 0.05);
const dMin = ds.map((d) => Math.min(...cells) * d), dMax = ds.map((d) => Math.max(...cells) * d);

// --- the paper's own weights, applied
const W = [CRIT.a1 * FAC.a11, CRIT.a1 * FAC.a13, CRIT.a1 * FAC.a12, CRIT.b1 * FAC.b11, CRIT.b1 * FAC.b12, CRIT.b1 * FAC.b13];
const CRITERIA = ['Location', 'Social environment', 'Tourism environment', 'Participation behaviour', 'Willingness', 'Capacity']
  .map((name, i) => ({ name, weight: W[i] }));
const BANDS = parseBands('Excellent: 80\nBetter: 60\nFair: 40\nPoor: 20\nVery poor: 0');
const LEVELS = parseLevels('Excellent = 5\nBetter = 4\nFair = 3\nPoor = 2\nVery poor = 1');
const top = LEVELS[0].points;

const rows = T.map((r) => {
  const s = [r[1], r[2], r[3], r[5], r[6], r[7]].map((x) => x * 6);   // back to the 1 to 5 scale
  const equal = s.reduce((a, b) => a + b, 0) / 6;                      // what the paper printed
  const pctW = weightedPercent(s, CRITERIA, top);                      // the tool, with the paper's weights
  const pctE = weightedPercent(s, CRITERIA.map((c) => ({ ...c, weight: 1 })), top);
  return { v: r[0], s, printed: r[9], printedRank: r[10], printedLevel: r[11], equal, ahp: pctW * top / 100, pctW, pctE };
});
const byAhp = [...rows].sort((a, b) => b.ahp - a.ahp);
byAhp.forEach((r, i) => { r.ahpRank = i + 1; });
const pctBands = rows.map((r) => ({ v: r.v, printedLevel: r.printedLevel, gEqual: gradeFor(r.pctE, BANDS), gAhp: gradeFor(r.pctW, BANDS) }));
const moved = rows.filter((r) => r.ahpRank !== r.printedRank);
const flipped = pctBands.filter((b) => b.gEqual !== b.gAhp);

const fig1 = chart({
  title: 'Weighting the six factors changes one village’s grade',
  xLabel: 'Score printed in the paper (1 to 5)', yLabel: 'Score with the paper’s own AHP weights',
  series: [
    { name: 'equal weights = the paper’s own weights', kind: 'line', x: [2.6, 4.25], y: [2.6, 4.25], colour: 'var(--muted)', dash: '4 4' },
    { name: '17 villages', kind: 'dots', x: rows.map((r) => +r.equal.toFixed(3)), y: rows.map((r) => +r.ahp.toFixed(3)), size: 3.2 },
  ],
  xDomain: [2.6, 4.25], yDomain: [2.6, 4.25],
  hlines: [{ y: 3, text: 'Fair / Better boundary' }], vlines: [{ x: 3, text: '', left: true }],
  desc: `Each village's printed score against the score worked out with the weights the paper's own AHP step produced. Every village gains, by ${(Math.min(...rows.map((r) => r.ahp - r.equal))).toFixed(3)} to ${(Math.max(...rows.map((r) => r.ahp - r.equal))).toFixed(3)} points, and ${flipped.length} crosses the boundary at 3.`,
  height: 300,
});

const fig2 = chart({
  title: 'Only one divisor puts every cell back on a 1 to 5 scale',
  xLabel: 'Divisor applied to each printed cell', yLabel: 'Implied factor score',
  series: [
    { name: 'highest cell in the table', kind: 'line', x: ds, y: dMax.map((v) => +v.toFixed(3)) },
    { name: 'lowest cell in the table', kind: 'line', x: ds, y: dMin.map((v) => +v.toFixed(3)) },
  ],
  xDomain: [3, 9], yDomain: [0, 8],
  hlines: [{ y: 5, text: 'top of the paper’s scale' }, { y: 1, text: 'bottom of the scale' }],
  bands: [{ x0: dLo, x1: dHi, text: 'both inside' }],
  desc: `Multiplying every cell of the score table by a single divisor. Only divisors between ${dLo.toFixed(3)} and ${dHi.toFixed(3)} keep all 102 cells inside the paper's own one-to-five scale, and 6, the number of factors, is the only round number in that window.`,
  height: 290,
});

const fig3 = chart({
  title: 'How the 25 indicator weights are built',
  xLabel: 'Weight printed in the paper', yLabel: 'Criterion × factor × indicator weight',
  series: [
    { name: 'exact agreement', kind: 'line', x: [0, 0.13], y: [0, 0.13], colour: 'var(--muted)', dash: '4 4' },
    { name: '25 indicators', kind: 'dots', x: Object.values(IND).map(([, g]) => g), y: Object.values(IND).map(([loc, , f]) => +(loc * FAC[f] * CRIT[f[0] === 'a' ? 'a1' : 'b1']).toFixed(5)), size: 3.2 },
  ],
  xDomain: [0, 0.13], yDomain: [0, 0.13],
  desc: `The paper's 25 global indicator weights against the product of its own three levels of weights. All 25 agree to within ${worstGlobal.toFixed(6)}, and they sum to ${globalSum.toFixed(3)}.`,
  height: 290,
});

const sumW = summary(rows.map((r) => r.pctW)), sumE = summary(rows.map((r) => r.pctE));
console.log(JSON.stringify({
  hierarchy: { worstGlobal: +worstGlobal.toFixed(6), globalSum: +globalSum.toFixed(4), localSums },
  closures: { blockA: `${blockA}/${printedA}`, blockB: `${blockB}/17`, totals: `${totals}/17`, chengdongGap: cdGap },
  divisorWindow: [+dLo.toFixed(4), +dHi.toFixed(4)],
  implied: { min: +(Math.min(...cells) * 6).toFixed(4), max: +(Math.max(...cells) * 6).toFixed(4) },
  moved: moved.map((r) => `${r.v} ${r.printedRank}->${r.ahpRank}`),
  flipped: flipped.map((b) => `${b.v} ${b.gEqual}->${b.gAhp}`),
  gain: { min: +Math.min(...rows.map((r) => r.ahp - r.equal)).toFixed(4), max: +Math.max(...rows.map((r) => r.ahp - r.equal)).toFixed(4) },
  rows: rows.map((r) => ({ v: r.v, printed: r.printed, equal: +r.equal.toFixed(3), ahp: +r.ahp.toFixed(3), pctE: +r.pctE.toFixed(2), pctW: +r.pctW.toFixed(2), rank: r.printedRank, ahpRank: r.ahpRank })),
  classMean: { equal: +sumE.mean.toFixed(3), weighted: +sumW.mean.toFixed(3), sdEqual: +sumE.sd.toFixed(3), sdWeighted: +sumW.sd.toFixed(3) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'scores', figure(fig1, 'Figure 1. Each of the 17 villages: the comprehensive score printed in the paper (an equal-weight average of six factor scores) against the score the Rubric grade calculator gives when the paper’s own AHP weights are used instead. Every village gains a little; Dalang crosses the paper’s own Fair/Better boundary at 3.'));
  md = inject(md, 'divisor', figure(fig2, 'Figure 2. The score table prints weighted contributions, not scores. Multiplying every cell by one divisor, only a narrow window keeps all 102 cells inside the paper’s own one-to-five scale, and 6 — the number of factors — is the only round number in it.'));
  md = inject(md, 'weights', figure(fig3, 'Figure 3. The weighting itself is sound: all 25 printed global indicator weights equal criterion × factor × indicator to within 0.000107, and they add to 1.000.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
