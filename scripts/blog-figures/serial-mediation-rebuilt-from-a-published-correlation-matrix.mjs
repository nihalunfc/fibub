// Figures for src/blog/discoveries/serial-mediation-rebuilt-from-a-published-correlation-matrix.md, made with the maths of
// the Path analysis tool (src/lib/sci/path-analysis.ts: fitting a structural model from a covariance matrix and N,
// its delta-method standard errors and its parametric bootstrap of indirect effects).
// Run: node scripts/blog-figures/serial-mediation-rebuilt-from-a-published-correlation-matrix.mjs
import fs from 'node:fs';
import * as P from '../../src/lib/sci/path-analysis.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/serial-mediation-rebuilt-from-a-published-correlation-matrix.md', import.meta.url);

// Inputs from the paper: Zhao et al. (2026), Front. Psychol. 17: 1886664, doi:10.3389/fpsyg.2026.1886664 (CC BY 4.0).
// Table 2: means, standard deviations and the correlation matrix of the four scales; n = 776.
const NAMES = ['DL', 'PI', 'TSE', 'DTSE'];
const SD = [0.856, 1.251, 1.481, 0.812];
const PAIRS = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
const R = [0.413, 0.384, 0.435, 0.379, 0.380, 0.434];
const N = 776;
// Table 5: the six unstandardised path coefficients, their standard errors and the standardised betas.
const PAPER_PATHS = [
  { from: 'DL', to: 'PI', b: 0.604, se: 0.048, t: 12.575, beta: 0.413 },
  { from: 'DL', to: 'TSE', b: 0.472, se: 0.061, t: 7.723, beta: 0.273 },
  { from: 'PI', to: 'TSE', b: 0.315, se: 0.042, t: 7.563, beta: 0.266 },
  { from: 'DL', to: 'DTSE', b: 0.249, se: 0.033, t: 7.609, beta: 0.263 },
  { from: 'PI', to: 'DTSE', b: 0.110, se: 0.022, t: 4.936, beta: 0.170 },
  { from: 'TSE', to: 'DTSE', b: 0.148, se: 0.019, t: 7.950, beta: 0.270 },
];
// Table 6: the bootstrap effects (5,000 resamples), unstandardised.
const PAPER_EFFECTS = [
  { key: 'DL → PI → DTSE', short: 'via PI', est: 0.0651, lo: 0.0373, hi: 0.0940 },
  { key: 'DL → TSE → DTSE', short: 'via TSE', est: 0.0703, lo: 0.0468, hi: 0.0969 },
  { key: 'DL → PI → TSE → DTSE', short: 'serial', est: 0.0282, lo: 0.0180, hi: 0.0409 },
  { key: 'DL → DTSE (all indirect)', short: 'indirect', est: 0.1640, lo: 0.1281, hi: 0.2001 },
  { key: 'DL → DTSE (direct)', short: 'direct', est: 0.2494, lo: 0.1851, hi: 0.3138 },
  { key: 'DL → DTSE (total)', short: 'total', est: 0.4141, lo: 0.3536, hi: 0.4746 },
];

const MODEL = 'PI ~ DL\nTSE ~ DL + PI\nDTSE ~ DL + PI + TSE';
const spec = P.parseModel(MODEL, NAMES);

// Build a covariance matrix from standard deviations and correlations (the tool accepts either).
function cov(sd = SD, r = R, r13) {
  const M = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]].map((x) => x.slice());
  PAIRS.forEach(([i, j], k) => { const v = r13 !== undefined && i === 1 && j === 3 ? r13 : r[k]; M[i][j] = M[j][i] = v; });
  return M.map((row, i) => row.map((v, j) => v * sd[i] * sd[j]));
}
const pathOf = (fit, a, b) => fit.paths.find((p) => p.from === a && p.to === b);
function effects(fit) {
  const g = (a, b) => pathOf(fit, a, b).est;
  const a1 = g('DL', 'PI'), a2 = g('DL', 'TSE'), d21 = g('PI', 'TSE'), b1 = g('PI', 'DTSE'), b2 = g('TSE', 'DTSE'), cp = g('DL', 'DTSE');
  const i1 = a1 * b1, i2 = a2 * b2, i3 = a1 * d21 * b2;
  return { a1, a2, d21, b1, b2, cp, i1, i2, i3, ind: i1 + i2 + i3, tot: cp + i1 + i2 + i3 };
}

const S = cov();
const fit = P.fitPath(spec, NAMES, S, N);
const E = effects(fit);
const boot = P.bootEffects(spec, NAMES, S, N, fit, { reps: 5000, seed: 1 });
const bootOf = (label) => boot.effects.find((e) => e.label === label);
const TOOL_EFFECTS = [
  { ...bootOf('DL → PI → DTSE'), short: 'via PI' },
  { ...bootOf('DL → TSE → DTSE'), short: 'via TSE' },
  { ...bootOf('DL → PI → TSE → DTSE'), short: 'serial' },
  { ...bootOf('DL → DTSE (all indirect)'), short: 'indirect' },
  { ...bootOf('DL → DTSE (direct)'), short: 'direct' },
  { ...bootOf('DL → DTSE (total)'), short: 'total' },
];

// ---- the rounding box: every printed correlation and SD is only given to three decimals, so each may
// be anywhere within half a unit of its last place. Sample that box and record how far each effect can move.
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const KEYS = ['i1', 'i2', 'i3', 'ind', 'cp', 'tot'];
const box = Object.fromEntries(KEYS.map((k) => [k, { lo: Infinity, hi: -Infinity }]));
for (let t = 0; t < 6000; t++) {
  const e = effects(P.fitPath(spec, NAMES, cov(SD.map((v) => v + (rnd() - 0.5) * 0.001), R.map((v) => v + (rnd() - 0.5) * 0.001)), N));
  for (const k of KEYS) { if (e[k] < box[k].lo) box[k].lo = e[k]; if (e[k] > box[k].hi) box[k].hi = e[k]; }
}
const BOXKEY = { 'via PI': 'i1', 'via TSE': 'i2', serial: 'i3', indirect: 'ind', direct: 'cp', total: 'tot' };

// ---- what correlation would be needed to produce the paper's smallest indirect effect
const i1At = (r13) => effects(P.fitPath(spec, NAMES, cov(SD, R, r13), N)).i1;
let lo = 0.30, hi = 0.42; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; i1At(m) < PAPER_EFFECTS[0].est ? (lo = m) : (hi = m); }
const rNeeded = (lo + hi) / 2;

// ---------------------------------------------------------------- figure 1: effects against the rounding box
const idx = TOOL_EFFECTS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Published effects against what the summary table allows',
  xLabel: 'Effect of digital literacy on digital teaching self-efficacy',
  yLabel: 'Unstandardised effect',
  xDomain: [0.6, 6.4], yDomain: [0, 0.46],
  xTicks: idx, xFmt: (v) => (TOOL_EFFECTS[v - 1] ? TOOL_EFFECTS[v - 1].short : ''),
  series: [
    { name: 'Rebuilt', kind: 'dots', size: 3, x: idx, y: TOOL_EFFECTS.map((e) => e.est), errors: TOOL_EFFECTS.map((e) => (box[BOXKEY[e.short]].hi - box[BOXKEY[e.short]].lo) / 2) },
    { name: 'Printed', kind: 'dots', size: 3, x: idx.map((v) => v + 0.16), y: PAPER_EFFECTS.map((e) => e.est) },
  ],
  desc: 'The six effects of the published serial mediation. Each rebuilt value carries a bar showing the whole range the printed correlation matrix allows once every entry is given its rounding slack. The printed values for the indirect effect through professional identity, and for the total effect, fall outside their bars.',
});

// ---------------------------------------------------------------- figure 2: the bootstrap intervals
const fig2 = chart({
  title: 'Bootstrap 95 % intervals: printed and rebuilt',
  xLabel: 'Effect', yLabel: 'Unstandardised effect',
  xDomain: [0.6, 6.4], yDomain: [0, 0.52],
  xTicks: idx, xFmt: (v) => (TOOL_EFFECTS[v - 1] ? TOOL_EFFECTS[v - 1].short : ''),
  series: [
    { name: 'Printed', kind: 'dots', size: 3, x: idx, y: PAPER_EFFECTS.map((e) => e.est), errors: PAPER_EFFECTS.map((e) => (e.hi - e.lo) / 2) },
    { name: 'Rebuilt', kind: 'dots', size: 3, x: idx.map((v) => v + 0.2), y: TOOL_EFFECTS.map((e) => e.est), errors: TOOL_EFFECTS.map((e) => (e.hi - e.lo) / 2) },
  ],
  desc: 'The published bootstrap confidence intervals beside the intervals the Path analysis tool produces from the correlation matrix alone. The widths agree closely for all six effects.',
});

// ---------------------------------------------------------------- figure 3: sensitivity of the smallest indirect effect
const rs = []; for (let v = 0.355; v <= 0.405; v += 0.0005) rs.push(+v.toFixed(5));
const fig3 = chart({
  title: 'The indirect effect through professional identity',
  xLabel: 'Correlation between professional identity and digital teaching self-efficacy',
  yLabel: 'Indirect effect via PI',
  series: [{ name: 'Rebuilt', x: rs, y: rs.map(i1At) }],
  hlines: [{ y: PAPER_EFFECTS[0].est, text: `printed ${PAPER_EFFECTS[0].est}` }],
  vlines: [{ x: 0.380, text: 'printed r = 0.380', dy: 12 }, { x: rNeeded, text: `needs ${rNeeded.toFixed(4)}`, left: true, dy: 30 }],
  desc: 'How the indirect effect through professional identity depends on one cell of the published correlation matrix. The printed correlation of 0.380 gives 0.0666; the printed effect of 0.0651 would need the correlation to be about 0.377.',
});

// ---------------------------------------------------------------- write the article
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'box', figure(fig1, `Figure 1. The six effects. Bars show the full range each effect can take when every correlation and standard deviation in the published table is allowed its rounding slack of half a unit in the third decimal. The indirect effect through professional identity (printed 0.0651, range ${box.i1.lo.toFixed(4)} to ${box.i1.hi.toFixed(4)}) and the total effect (printed 0.4141, range ${box.tot.lo.toFixed(4)} to ${box.tot.hi.toFixed(4)}) lie outside.`));
md = inject(md, 'ci', figure(fig2, `Figure 2. The published bootstrap intervals (left of each pair) beside the intervals the Path analysis tool produces from the correlation matrix and n = 776 alone, with 5,000 resamples and seed 1.`));
md = inject(md, 'sens', figure(fig3, `Figure 3. The indirect effect through professional identity as one correlation is moved, everything else held at its printed value. The printed correlation gives ${E.i1.toFixed(4)}; the printed effect of 0.0651 needs a correlation of ${rNeeded.toFixed(4)}.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- numbers quoted in the article
const out = {
  paths: PAPER_PATHS.map((p) => {
    const t = pathOf(fit, p.from, p.to), i = NAMES.indexOf(p.from), j = NAMES.indexOf(p.to);
    return { path: `${p.from}->${p.to}`, paperB: p.b, toolB: +t.est.toFixed(4), paperSe: p.se, toolSe: +t.se.toFixed(4), paperBeta: p.beta, betaFromPaper: +(p.b * SD[i] / SD[j]).toFixed(4), toolBeta: +t.std.toFixed(4), paperT: p.t, tFromPaper: +(p.b / p.se).toFixed(3) };
  }),
  effects: PAPER_EFFECTS.map((p, i) => ({ effect: p.key, paper: [p.est, p.lo, p.hi], tool: [+TOOL_EFFECTS[i].est.toFixed(4), +TOOL_EFFECTS[i].lo.toFixed(4), +TOOL_EFFECTS[i].hi.toFixed(4)], boxLo: +box[BOXKEY[p.short]].lo.toFixed(4), boxHi: +box[BOXKEY[p.short]].hi.toFixed(4), inBox: p.est >= box[BOXKEY[p.short]].lo && p.est <= box[BOXKEY[p.short]].hi })),
  paperIdentities: {
    sumOfThreeIndirects: +(PAPER_EFFECTS.slice(0, 3).reduce((s, e) => s + e.est, 0)).toFixed(4),
    printedTotalIndirect: PAPER_EFFECTS[3].est,
    directPlusIndirect: +(PAPER_EFFECTS[4].est + PAPER_EFFECTS[3].est).toFixed(4),
    printedTotal: PAPER_EFFECTS[5].est,
  },
  toolIdentities: { sumOfThree: +(E.i1 + E.i2 + E.i3).toFixed(4), totalIndirect: +E.ind.toFixed(4), directPlusIndirect: +(E.cp + E.ind).toFixed(4), total: +E.tot.toFixed(4) },
  totalFromCorrelation: +(R[2] * SD[3] / SD[0]).toFixed(5),
  rNeeded: +rNeeded.toFixed(5),
  saturated: { df: fit.df, chi2: +fit.chi2.toFixed(6), cfi: fit.cfi, rmsea: fit.rmsea, srmr: +fit.srmr.toExponential(1), baseline: +fit.chi2Base.toFixed(2), dfBase: fit.dfBase },
  explained: fit.resid.map((r) => ({ outcome: r.v, r2: +r.r2.toFixed(4) })),
};
console.log(JSON.stringify(out, null, 1));
