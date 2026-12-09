// Figures for src/blog/discoveries/mediation-effect-shares-from-a-rounded-coefficient-column.md.
// Maths: src/lib/sci/mediation-analysis.ts (mediation, ols -- the Mediation analysis tool).
// Run: node scripts/blog-figures/mediation-effect-shares-from-a-rounded-coefficient-column.mjs
import fs from 'node:fs';
import { mediation, ols } from '../../src/lib/sci/mediation-analysis.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mediation-effect-shares-from-a-rounded-coefficient-column.md', import.meta.url);

// ---------------------------------------------------------------------------------------------------
// Inputs, every one printed in the running text and Tables 2, 3 and 4 of Guo J (2025), Front. Psychol.
// 16: 1545370, doi:10.3389/fpsyg.2025.1545370 (CC BY 4.0). n = 720.
const N = 720;
// Table 2 descriptives. The combined "physical exercise" X of the path model has NO printed SD.
const SD = { EA: 0.86, EC: 0.83, M1: 0.80, M2: 0.57, Y: 1.08 };
const MEAN = { EA: 3.34, EC: 3.43, M1: 4.05, M2: 3.34, Y: 4.21 };
// Table 2 correlations (M1 = mindfulness, M2 = psychological resilience, Y = positive mental health).
const R = { 'EA,M1': 0.23, 'EA,M2': 0.23, 'EA,Y': 0.33, 'EC,M1': 0.27, 'EC,M2': 0.28, 'EC,Y': 0.37, 'M1,M2': 0.36, 'M1,Y': 0.33, 'M2,Y': 0.37 };
// Table 3 paths for the Y = PMHF model: label, predictor, outcome, B, SE(B), B interval, beta, SE(beta), beta interval.
const PATHS = [
  ['X → M1', 'X', 'M1', 0.40, 0.06, [0.29, 0.51], 0.33, 0.04, [0.25, 0.42]],
  ['X → M2', 'X', 'M2', 0.25, 0.06, [0.15, 0.36], 0.21, 0.04, [0.13, 0.30]],
  ['M1 → M2', 'M1', 'M2', 0.29, null, null, 0.29, null, null],
  ['M1 → Y', 'M1', 'Y', 0.29, 0.05, [0.21, 0.38], 0.29, 0.04, [0.21, 0.38]],
  ['M2 → Y', 'M2', 'Y', 0.37, 0.04, [0.28, 0.45], 0.37, 0.05, [0.28, 0.45]],
  ["c′ (direct)", 'X', 'Y', 0.26, 0.05, [0.17, 0.35], 0.22, 0.04, [0.15, 0.29]],
  ['c (total)', 'X', 'Y', 0.51, 0.05, [0.40, 0.61], 0.43, 0.04, [0.35, 0.50]],
];
// Table 4: label, B, beta, printed "% of Total".
const SHARES = [
  ['Total effect', 0.51, 0.43, 100.00],
  ['Total indirect', 0.25, 0.21, 48.84],
  ['X → M1 → Y', 0.11, 0.10, 23.26],
  ['X → M2 → Y', 0.09, 0.08, 18.60],
  ['X → M1 → M2 → Y', 0.04, 0.04, 9.30],
];
const SPEC = SHARES.slice(2);

// ---------------------------------------------------------------------------------------------------
// 1. Which column were the printed shares computed from? Divide by the total in each column in turn.
const shareCheck = SHARES.map(([name, b, be, pct]) => ({
  name, b, be, pct,
  fromBeta: (100 * be) / SHARES[0][2],
  fromB: (100 * b) / SHARES[0][1],
}));
const sumSpecPct = SPEC.reduce((s, r) => s + r[3], 0);
const sumSpecBeta = SPEC.reduce((s, r) => s + r[2], 0);
const sumSpecB = SPEC.reduce((s, r) => s + r[1], 0);

// ---------------------------------------------------------------------------------------------------
// 2. The beta column against what a standardisation of each path would actually be: beta = B x SDpred / SDout.
//    X has no printed SD, so for the X paths we report the SD(X) each path IMPLIES, two ways round.
const ratios = PATHS.map(([name, pred, out, b, , , be]) => {
  const own = pred === 'X' ? null : SD[pred] / SD[out];              // the correct factor, where both SDs are printed
  const impliedOwn = pred === 'X' ? (be / b) * SD[out] : null;        // SD(X) if the path's own outcome SD was used
  const impliedY = pred === 'X' ? (be / b) * SD.Y : null;             // SD(X) if the final outcome's SD was used
  return { name, pred, out, b, be, obs: be / b, own, impliedOwn, impliedY };
});
// The one constant k that the X paths share, and the interval 2-dp rounding allows for it.
const xr = ratios.filter((r) => r.pred === 'X');
const kLo = Math.max(...xr.map((r) => (r.be - 0.005) / (r.b + 0.005)));
const kHi = Math.min(...xr.map((r) => (r.be + 0.005) / (r.b - 0.005)));

// ---------------------------------------------------------------------------------------------------
// 3. Rebuild 720 rows with EXACTLY the printed correlation matrix and SDs, then run the tool on them.
//    Columns of a DCT-II basis are exactly orthogonal and exactly mean-zero, so scaling each to sample SD 1
//    (ddof 1) gives Z with Z'Z = (n-1) I; Z times the Cholesky factor of the correlation matrix therefore has
//    the target matrix as its EXACT sample correlation matrix. No randomness, nothing simulated.
const VARS = ['EC', 'M1', 'M2', 'Y'];
const rOf = (a, b) => (a === b ? 1 : R[`${a},${b}`] ?? R[`${b},${a}`]);
const Rm = VARS.map((a) => VARS.map((b) => rOf(a, b)));
function cholesky(A) {
  const n = A.length, L = A.map(() => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = A[i][j];
    for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j];
  }
  return L;
}
const L = cholesky(Rm);
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const sdOf = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
const Z = VARS.map((_, k) => {
  const col = Array.from({ length: N }, (_, i) => Math.cos((Math.PI * (k + 1) * (i + 0.5)) / N));
  const s = sdOf(col), m = mean(col);
  return col.map((v) => (v - m) / s);
});
const COL = VARS.map((v, i) => Array.from({ length: N }, (_, r) => MEAN[v] + SD[v] * L[i].reduce((s, l, j) => s + l * Z[j][r], 0)));
const [EC, M1, M2, Y] = COL;
// check the reconstruction before using it
const corr = (a, b) => { const ma = mean(a), mb = mean(b); let n1 = 0, d1 = 0, d2 = 0; for (let i = 0; i < a.length; i++) { n1 += (a[i] - ma) * (b[i] - mb); d1 += (a[i] - ma) ** 2; d2 += (b[i] - mb) ** 2; } return n1 / Math.sqrt(d1 * d2); };
const corrErr = Math.max(...VARS.flatMap((a, i) => VARS.map((b, j) => Math.abs(corr(COL[i], COL[j]) - Rm[i][j]))));
const sdErr = Math.max(...VARS.map((v, i) => Math.abs(sdOf(COL[i]) - SD[v])));

// Run the tool: the parallel part of the paper's model, one mediator at a time, the other as a covariate.
const medM1 = mediation({ x: EC, m: M1, y: Y, cov: [M2], covNames: ['Resilience'], xName: 'Exercise commitment', mName: 'Mindfulness', yName: 'PMHF' }, 5000, 1, 0.95);
const medM2 = mediation({ x: EC, m: M2, y: Y, cov: [M1], covNames: ['Mindfulness'], xName: 'Exercise commitment', mName: 'Resilience', yName: 'PMHF' }, 5000, 1, 0.95);
// and with no other mediator in the equations, which is the textbook single-mediator model
const soloM1 = mediation({ x: EC, m: M1, y: Y, cov: [], covNames: [], xName: 'Exercise commitment', mName: 'Mindfulness', yName: 'PMHF' }, 5000, 1, 0.95);
// the M1 -> M2 path of the serial model, from the same reconstruction
const m1m2 = ols([EC, M1], ['Exercise commitment', 'Mindfulness'], M2);

// ---------------------------------------------------------------------------------------------------
const idx = SHARES.map((_, i) => i + 1);
const fig1 = chart({
  title: 'The printed shares are the rounded beta column divided by its own total',
  xLabel: 'Table 4 row', yLabel: 'Share of the total effect (%)',
  series: [
    { name: 'Printed', kind: 'dots', x: idx, y: shareCheck.map((s) => +s.pct.toFixed(3)), size: 4.6, colour: 'var(--ink)' },
    { name: 'From beta', kind: 'dots', x: idx, y: shareCheck.map((s) => +s.fromBeta.toFixed(3)), size: 2.6 },
    { name: 'From B', kind: 'dots', x: idx, y: shareCheck.map((s) => +s.fromB.toFixed(3)), size: 2.6, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 5.5], yDomain: [0, 110], xTicks: idx, yTicks: [0, 25, 50, 75, 100],
  xFmt: (t) => ['Total', 'Indirect', 'via M1', 'via M2', 'M1→M2'][t - 1] ?? '',
  desc: 'For each row of the effect-share table, the printed percentage against the percentage obtained by dividing the standardised column by its total and by dividing the unstandardised column by its total. The standardised column reproduces all five printed values; the unstandardised one reproduces none of the indirect rows.',
  height: 290,
});

const rIdx = ratios.map((_, i) => i + 1);
const fig2 = chart({
  title: 'The beta column is not a standardisation of each path',
  xLabel: 'Table 3 path', yLabel: 'beta ÷ B',
  series: [
    { name: 'Printed', kind: 'dots', x: rIdx, y: ratios.map((r) => +r.obs.toFixed(4)), size: 4.4, colour: 'var(--ink)' },
    { name: 'SD(pred)/SD(out)', kind: 'dots', x: rIdx.filter((_, i) => ratios[i].own !== null), y: ratios.filter((r) => r.own !== null).map((r) => +r.own.toFixed(4)), size: 3, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 7.5], yDomain: [0.4, 1.6], xTicks: rIdx, yTicks: [0.5, 0.75, 1.0, 1.25, 1.5],
  xFmt: (t) => ['X→M1', 'X→M2', 'M1→M2', 'M1→Y', 'M2→Y', "c′", 'c'][t - 1] ?? '',
  hlines: [{ y: 1, text: 'no scaling' }],
  desc: 'The ratio of the standardised to the unstandardised coefficient for each path, against the ratio of standard deviations that a true standardisation requires. For the three paths between printed variables the ratio is exactly one, where the required factor is 0.74, 0.53 or 1.40.',
  height: 290,
});

const bootSorted = medM1.ab;
const bins = 44, bLo = bootSorted[0], bHi = bootSorted[bootSorted.length - 1], bw = (bHi - bLo) / bins;
const hist = new Array(bins).fill(0);
for (const v of bootSorted) hist[Math.min(bins - 1, Math.max(0, Math.floor((v - bLo) / bw)))]++;
const fig3 = chart({
  title: "The tool's bootstrap indirect effect from the rebuilt correlation matrix",
  xLabel: 'Indirect effect a × b (exercise commitment → mindfulness → PMHF)', yLabel: 'Bootstrap resamples',
  series: [{ name: '5,000 resamples', kind: 'line', x: hist.map((_, i) => +(bLo + (i + 0.5) * bw).toFixed(5)), y: hist }],
  xDomain: [bLo, bHi], yDomain: [0, Math.max(...hist) * 1.12],
  xTicks: [0, 0.02, 0.04, 0.06, 0.08, 0.10, 0.12], yTicks: [0, 100, 200, 300, 400],
  vlines: [{ x: +medM1.ci[0].toFixed(5), text: '2.5 %' }, { x: +medM1.ci[1].toFixed(5), text: '97.5 %', left: true }],
  desc: 'The distribution of the indirect effect over 5,000 seeded percentile-bootstrap resamples of the 720 rebuilt rows, with the 2.5 and 97.5 percentiles marked.',
  height: 285,
});

// ---------------------------------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'shares', figure(fig1, `Figure 1. The five printed "% of Total" values against the two columns they could have come from. Dividing the standardised column by its own total of 0.43 reproduces every printed value (${shareCheck.map((s) => s.fromBeta.toFixed(2)).join(', ')}); dividing the unstandardised column by 0.51 gives ${shareCheck.slice(1).map((s) => s.fromB.toFixed(2)).join(', ')} for the four effect rows and matches none of them.`));
md = inject(md, 'ratios', figure(fig2, `Figure 2. For each path, the printed standardised coefficient divided by the printed unstandardised one. The three paths whose predictor and outcome both have a printed SD sit exactly on 1, where a standardisation would need ${ratios.filter((r) => r.own !== null).map((r) => r.own.toFixed(2)).join(', ')}. The four paths out of X share one constant, between ${kLo.toFixed(3)} and ${kHi.toFixed(3)} once 2-decimal rounding is allowed.`));
md = inject(md, 'boot', figure(fig3, `Figure 3. The Mediation analysis tool's own seeded percentile bootstrap on the 720 rebuilt rows: indirect effect ${medM1.indirect.toFixed(4)}, 95 per cent interval ${medM1.ci[0].toFixed(4)} to ${medM1.ci[1].toFixed(4)} over ${medM1.reps} usable resamples. The rebuilt rows carry the paper's printed correlation matrix and SDs exactly, but not its combined exercise score or its four control variables.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------------------------------
console.log('sizes (bytes):', fig1.length, fig2.length, fig3.length);
console.log('\n--- which column made the shares?');
for (const s of shareCheck) console.log('  ', s.name.padEnd(22), 'printed', s.pct.toFixed(2).padStart(7), '| from beta', s.fromBeta.toFixed(3).padStart(8), '| from B', s.fromB.toFixed(3).padStart(8));
console.log('   specific shares sum to', sumSpecPct.toFixed(2), 'against a printed total indirect of', SHARES[1][3].toFixed(2), '-> gap', (sumSpecPct - SHARES[1][3]).toFixed(2), 'points');
console.log('   beta parts sum to', sumSpecBeta.toFixed(3), 'against a printed total indirect beta of', SHARES[1][2], '(gap', (sumSpecBeta - SHARES[1][2]).toFixed(3) + ')');
console.log('   B    parts sum to', sumSpecB.toFixed(3), 'against a printed total indirect B of', SHARES[1][1], '(gap', (sumSpecB - SHARES[1][1]).toFixed(3) + ')');
console.log('   rounding budget on a sum of three 2-dp values =', (3 * 0.005).toFixed(3), 'plus 0.005 on the whole =', (3.5 * 0.005).toFixed(4));
console.log('   c - c_prime =', (0.51 - 0.26).toFixed(2), 'against the printed total indirect B of', SHARES[1][1]);
console.log('   beta: c - c_prime =', (0.43 - 0.22).toFixed(2), 'against the printed total indirect beta of', SHARES[1][2]);
console.log('\n--- beta / B per path');
for (const r of ratios) console.log('  ', r.name.padEnd(12), 'B', r.b.toFixed(2), 'beta', r.be.toFixed(2), 'ratio', r.obs.toFixed(4),
  r.own !== null ? `| SD(${r.pred})/SD(${r.out}) = ${r.own.toFixed(4)}` : `| implies SD(X) = ${r.impliedOwn.toFixed(3)} on its own outcome, ${r.impliedY.toFixed(3)} on SD(Y)`);
console.log('   the four X paths share one k in [', kLo.toFixed(4), ',', kHi.toFixed(4), '] -> SD(X) = k x SD(Y) in [', (kLo * SD.Y).toFixed(3), ',', (kHi * SD.Y).toFixed(3), ']');
console.log('\n--- the rebuilt 720 rows');
console.log('   worst correlation error', corrErr.toExponential(2), '| worst SD error', sdErr.toExponential(2));
for (const [i, v] of VARS.entries()) console.log('  ', v.padEnd(3), 'mean', mean(COL[i]).toFixed(4), 'SD', sdOf(COL[i]).toFixed(4));
const show = (nm, m) => console.log('  ', nm.padEnd(26), 'a', m.a.est.toFixed(4), 'b', m.b.est.toFixed(4), 'c', m.c.est.toFixed(4), "c'", m.cp.est.toFixed(4),
  'ab', m.indirect.toFixed(4), `CI ${m.ci[0].toFixed(4)} to ${m.ci[1].toFixed(4)}`, 'Sobel z', m.sobel.z.toFixed(3), 'p', m.sobel.p.toExponential(2), 'prop', m.propMediated.toFixed(4));
show('M1, M2 as covariate', medM1);
show('M2, M1 as covariate', medM2);
show('M1 alone (no covariate)', soloM1);
console.log('   M1 -> M2 with X held fixed:', m1m2.coefs.find((c) => c.name === 'Mindfulness').est.toFixed(4), 'against the printed 0.29');
console.log('\n--- do the printed intervals match B +- 1.96 SE?');
for (const [name, , , b, se, ci] of PATHS) {
  if (!ci) continue;
  const half = (ci[1] - ci[0]) / 2, mid = (ci[0] + ci[1]) / 2;
  console.log('  ', name.padEnd(12), 'mid', mid.toFixed(3), 'vs B', b.toFixed(2), '| half-width', half.toFixed(3), 'vs 1.96 SE', (1.959964 * se).toFixed(3), '| implied SE', (half / 1.959964).toFixed(4), 'vs printed', se.toFixed(2));
}
