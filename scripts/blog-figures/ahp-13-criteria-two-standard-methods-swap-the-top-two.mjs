// Figures for src/blog/discoveries/ahp-13-criteria-two-standard-methods-swap-the-top-two.md
// Made with the maths of the Eigen visualiser (src/lib/sci/eigen-visualiser.ts: charPoly, polyRoots,
// analyze, det, trace, power, powerRate).
// Run: node scripts/blog-figures/ahp-13-criteria-two-standard-methods-swap-the-top-two.mjs
import fs from 'node:fs';
import { charPoly, polyRoots, analyze, det, trace, power, powerRate, mul } from '../../src/lib/sci/eigen-visualiser.ts';
import { chart, figure, inject, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ahp-13-criteria-two-standard-methods-swap-the-top-two.md', import.meta.url);

// ---------------------------------------------------------------- inputs: the paper's two matrices
// Siekelova A, Podhorska I, Imppola JJ (2021), SHS Web of Conferences 90: 01019,
// doi:10.1051/shsconf/20219001019 (CC BY 4.0). Table 3, the 13 x 13 criteria comparison matrix,
// typed exactly as printed (the fractions are printed as fractions, so nothing is reconstructed).
const F = (s) => (s.includes('/') ? Number(s.split('/')[0]) / Number(s.split('/')[1]) : Number(s));
const A = [
  '1 3 1/2 1/7 1/3 3 1/3 1 1 1/5 1 1 1/7', '1/3 1 1/5 1/7 1/3 1/2 1/5 1/3 1/3 1/5 1/3 1/3 1/7',
  '2 5 1 1/7 1/3 1 1/3 1 1 1/5 1 1 1/7', '7 7 7 1 3 5 7 7 5 7 5 5 1',
  '3 3 3 1/3 1 3 1 1/3 1/3 1/5 1 1 1/7', '1/3 2 1 1/5 1/3 1 1/3 1/3 1/3 1/5 2 2 1/7',
  '3 5 3 1/7 1 3 1 2 2 1/5 2 2 1/7', '1 3 1 1/7 3 3 1/2 1 1 1/5 1/3 1/3 1/7',
  '1 3 1 1/5 3 3 1/2 1 1 1/5 1 1 1/7', '5 5 5 1/7 5 5 5 5 5 1 5 5 1/3',
  '1 3 1 1/5 1 1/2 1/2 3 1 1/5 1 1 1/7', '1 3 1 1/5 1 1/2 1/2 3 1 1/5 1 1 1/7',
  '7 7 7 1 7 7 7 7 7 3 7 7 1',
].map((r) => r.split(' ').map(F));
// Table 4: the printed geometric means and the printed standardised weights.
const GM_PRINTED = [0.6210, 0.2920, 0.6603, 4.3834, 0.8278, 0.5169, 1.1823, 0.6757, 0.8211, 2.7287, 0.7154, 0.7154, 4.8616];
const W_PRINTED = [0.0327, 0.0154, 0.0347, 0.2307, 0.0436, 0.0272, 0.0622, 0.0356, 0.0432, 0.1436, 0.0376, 0.0376, 0.2559];
// Table 5: the 8 x 8 alternatives matrix for "previous experience", and its printed weights.
const B = [[1, 1, 5, 5, 5, 1, 1, 5], [1, 1, 5, 5, 5, 1, 1, 5], [.2, .2, 1, 1, 1, .2, .2, 1], [.2, .2, 1, 1, 1, .2, .2, 1],
  [.2, .2, 1, 1, 1, .2, .2, 1], [1, 1, 5, 5, 5, 1, 1, 5], [1, 1, 5, 5, 5, 1, 1, 5], [.2, .2, 1, 1, 1, .2, .2, 1]];
const LAM_PRINTED = 14.67, CI_PRINTED = 0.1392, CR_PRINTED = 0.0903, RI13 = 1.56, RI8 = 1.40, RI3 = 0.58;

// ---------------------------------------------------------------- helpers built on the tool's power method
const n = A.length;
const perron = (M, steps = 400) => {
  const st = power(M, new Array(M.length).fill(1), steps, null), x = st[st.length - 1].x, Mx = mul(M, x);
  const lam = Mx.reduce((s, v, i) => s + v * x[i], 0) / x.reduce((s, v) => s + v * v, 0);
  const sum = x.reduce((s, v) => s + v, 0);
  return { lam, w: x.map((v) => v / sum), ratios: Mx.map((v, i) => v / x[i]) };
};
const gmean = (M) => { const g = M.map((r) => Math.exp(r.reduce((s, v) => s + Math.log(v), 0) / M.length)); const s = g.reduce((a, b) => a + b, 0); return { g, sum: s, w: g.map((v) => v / s) }; };
const recip = (M) => M.every((r, i) => r.every((v, j) => Math.abs(v * M[j][i] - 1) < 1e-9));

// ---------------------------------------------------------------- 1. the criteria matrix
const P = perron(A), G = gmean(A);
const colsum = A[0].map((_, j) => A.reduce((s, r) => s + r[j], 0));
const shortcut = (w) => colsum.reduce((s, c, j) => s + c * w[j], 0);
const CI = (P.lam - n) / (n - 1);
const colavg = A.map((r) => r.reduce((s, v, j) => s + v / colsum[j], 0) / n);
const rankTop = (w) => w.map((v, i) => [i + 1, v]).sort((a, b) => b[1] - a[1]).slice(0, 3);
const gmErr = Math.max(...G.g.map((v, i) => Math.abs(v - GM_PRINTED[i])));
const wErr = Math.max(...G.w.map((v, i) => Math.abs(v - W_PRINTED[i])));

// ---------------------------------------------------------------- 2. the alternatives matrix, in closed form
const PB = perron(B), GB = gmean(B);
const exactGM = [Math.sqrt(5), 1 / Math.sqrt(5)], exactSum = 4 * (exactGM[0] + exactGM[1]);

// ---------------------------------------------------------------- 3. the one-parameter law for a 3 x 3
// Every 3 x 3 reciprocal matrix has sum of 2x2 principal minors exactly 0, because each minor is
// 1 - a_ij a_ji = 0. So its characteristic polynomial is l^3 - 3 l^2 - det, and det = x + 1/x - 2 where
// x = a12 a23 a31 is the single cycle product. Consistency therefore depends on x alone.
const mk3 = (a, b, c) => [[1, a, b], [1 / a, 1, c], [1 / b, 1 / c, 1]];
const lamOfX = (x) => { const d = x + 1 / x - 2; let lo = 3, hi = 30; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; m ** 3 - 3 * m ** 2 - d > 0 ? (hi = m) : (lo = m); } return (lo + hi) / 2; };
const crOfX = (x) => (lamOfX(x) - 3) / 2 / RI3;
let lo = 1, hi = 60; for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; crOfX(m) > 0.1 ? (hi = m) : (lo = m); }
const XLIM = (lo + hi) / 2;
const SUB = [[3, 9, 12]].map((ix) => ix.map((i) => ix.map((j) => A[i][j])))[0];   // criteria 4, 10 and 13
const anSUB = analyze(SUB), xSUB = SUB[0][1] * SUB[1][2] * SUB[2][0];
const gSUB = gmean(SUB), pSUB = perron(SUB);
const rateSUB = powerRate(anSUB);
const XS = Array.from({ length: 161 }, (_, i) => 10 ** (-1.2 + (i / 160) * 2.4));

// ---------------------------------------------------------------- 4. power-method convergence
const wLimit = P.w;
const KS = Array.from({ length: 19 }, (_, i) => i);
const conv13 = KS.map((k) => {
  const st = power(A, new Array(n).fill(1), k, null), x = st[st.length - 1].x, s = x.reduce((a, b) => a + b, 0);
  return Math.max(...x.map((v, i) => Math.abs(v / s - wLimit[i])));
});
const st3 = power(SUB, [1, 1, 1], 18, anSUB.groups[0].vectors[0]);
const conv3 = st3.map((s) => (s.err * 180) / Math.PI);

// ---------------------------------------------------------------- figures
const fig1 = chart({
  title: 'A 3 x 3 comparison matrix has one consistency number',
  xLabel: 'cycle product x = a₁₂ a₂₃ a₃₁ (log scale)', yLabel: 'consistency ratio CR',
  width: 560, height: 310,
  xDomain: [-1.2, 1.2], yDomain: [0, 0.6],
  xTicks: [-1, -Math.log10(3), 0, Math.log10(3), 1].map((v) => v), xFmt: (v) => String(+(10 ** v).toPrecision(2)),
  hlines: [{ y: 0.1, text: 'the conventional 0.10 limit' }],
  vlines: [{ x: Math.log10(xSUB), text: 'this paper’s 4/10/13 block, x = 7/3', dy: 24 }],
  series: [{ name: 'CR', x: XS.map(Math.log10), y: XS.map(crOfX) }],
  desc: 'The consistency ratio of a three-by-three reciprocal comparison matrix against its single cycle product, on a log scale. CR stays under the 0.10 limit only between about 0.36 and 2.76.',
});
const fig2 = chart({
  title: 'Two standard weightings of the same 13 judgements',
  xLabel: 'criterion number', yLabel: 'weight',
  width: 560, height: 320,
  xDomain: [0.5, 13.5], yDomain: [0, 0.28],
  xTicks: Array.from({ length: 13 }, (_, i) => i + 1), xFmt: (v) => String(v),
  series: [
    { name: 'row geometric mean (the paper’s)', x: KS.slice(1, 14), y: G.w, kind: 'dots', size: 4 },
    { name: 'principal eigenvector', x: KS.slice(1, 14), y: P.w, kind: 'dots', size: 4 },
    { name: 'normalised column average', x: KS.slice(1, 14), y: colavg, kind: 'dots', size: 2.2, colour: 'var(--ink)' },
  ],
  desc: 'The thirteen criterion weights by three standard AHP methods. Criteria 4 and 13 swap places between the row geometric mean and the principal eigenvector.',
});
const fig3 = chart({
  title: 'How fast the power method finds the weights',
  xLabel: 'multiplications by the comparison matrix', yLabel: 'error (log scale)',
  width: 560, height: 310,
  xDomain: [0, 18], yDomain: [-9, 2],
  yTicks: [-8, -6, -4, -2, 0, 2], yFmt: (v) => `1e${v}`,
  series: [
    { name: '13 x 13 criteria, largest weight error', x: KS, y: conv13.map((v) => Math.log10(Math.max(v, 1e-9))) },
    { name: '3 x 3 block, angle in degrees', x: KS, y: conv3.slice(0, 19).map((v) => Math.log10(Math.max(v, 1e-9))) },
    { name: `predicted rate ${rateSUB.rate.toFixed(3)} per step`, x: KS, y: KS.map((k) => Math.log10(conv3[0]) + k * Math.log10(rateSUB.rate)), dash: '5 4', colour: 'var(--ink)' },
  ],
  desc: 'The error of the power method against the number of multiplications, for the thirteen-criterion matrix and for its three-criterion block, on a log scale. Both fall geometrically at the predicted rate.',
});

// ---------------------------------------------------------------- write
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cr3', figure(fig1, 'For a three-by-three comparison matrix the whole of consistency is one number. CR stays inside the conventional 0.10 limit only while the cycle product lies between ' + (1 / XLIM).toFixed(4) + ' and ' + XLIM.toFixed(4) + '. The paper’s own block for criteria 4, 10 and 13 has x = 7/3 and CR = ' + ((anSUB.values[0].re - 3) / 2 / RI3).toFixed(4) + '.'));
md = inject(md, 'weights', figure(fig2, 'The paper’s printed weights are the row geometric means, reproduced here to all four printed decimals. The principal eigenvector that its own consistency ratio comes from puts criterion 4 ahead of criterion 13; the geometric mean puts them the other way round.'));
md = inject(md, 'power', figure(fig3, 'The power method, which is what the Eigen visualiser animates, reaches four-decimal weights on the thirteen-criterion matrix in about five multiplications. On the three-criterion block the angle to the eigenvector falls by the predicted factor of ' + rateSUB.rate.toFixed(4) + ' per step.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- console report
const f4 = (v) => v.toFixed(4), f6 = (v) => v.toFixed(6);
console.log('criteria matrix: 13 x 13, reciprocal?', recip(A));
console.log('geometric means  :', G.g.map(f4).join(' '), ' max |ours - printed| =', gmErr.toExponential(2));
console.log('standardised     :', G.w.map(f4).join(' '), ' max |ours - printed| =', wErr.toExponential(2));
console.log('sum of geometric means', G.sum.toFixed(4), ' printed weights add to', W_PRINTED.reduce((a, b) => a + b, 0).toFixed(4));
console.log('principal eigenvector:', P.w.map(f4).join(' '));
console.log('Ax/x spread over the 13 rows:', (Math.max(...P.ratios) - Math.min(...P.ratios)).toExponential(2), '(0 means a true eigenvector)');
console.log('lambda_max =', f6(P.lam), ' paper prints', LAM_PRINTED);
console.log('CI =', f6(CI), ' paper prints', CI_PRINTED, ' | CR at RI 1.56 =', f4(CI / RI13), ' at RI 1.54 =', f4(CI / 1.54), ' paper prints', CR_PRINTED);
console.log("the paper's own CI/RI: 0.1392/1.54 =", (CI_PRINTED / 1.54).toFixed(4), ' 0.1392/1.56 =', (CI_PRINTED / RI13).toFixed(4));
console.log('lambda the shortcut gives from the geometric-mean weights:', shortcut(G.w).toFixed(4), '| from the printed rounded weights:', shortcut(W_PRINTED).toFixed(4), '| from column averages:', shortcut(colavg).toFixed(4));
console.log('top three by geometric mean:', rankTop(G.w).map(([i, v]) => `C${i}=${f4(v)}`).join(' '));
console.log('top three by eigenvector  :', rankTop(P.w).map(([i, v]) => `C${i}=${f4(v)}`).join(' '));
console.log('top three by column average:', rankTop(colavg).map(([i, v]) => `C${i}=${f4(v)}`).join(' '));
console.log('\nalternatives matrix: 8 x 8, reciprocal?', recip(B), ' lambda_max =', PB.lam.toFixed(10), ' CI =', ((PB.lam - 8) / 7).toExponential(2));
console.log('  geometric means', GB.g.map(f6).join(' '), ' | sqrt5 =', f6(Math.sqrt(5)), ' 1/sqrt5 =', f6(1 / Math.sqrt(5)));
console.log('  sum', GB.sum.toFixed(6), ' exact 4(sqrt5 + 1/sqrt5) =', exactSum.toFixed(6), ' paper prints 10.7331');
console.log('  weights', GB.w.map(f6).join(' '), ' | 5/24 =', f6(5 / 24), ' 1/24 =', f6(1 / 24), ' paper prints 0.2083 and 0.0417');
console.log('\n3 x 3 law: every reciprocal 3 x 3 has second invariant exactly 0');
console.log('  paper block (criteria 4, 10, 13):', JSON.stringify(SUB.map((r) => r.map((v) => +v.toFixed(6)))));
console.log('  charPoly', charPoly(SUB).map((v) => v.toFixed(8)).join(' '), ' trace', trace(SUB), ' det', det(SUB).toFixed(8));
console.log('  cycle product x =', f6(xSUB), ' x + 1/x - 2 =', (xSUB + 1 / xSUB - 2).toFixed(8), ' = 16/21 =', (16 / 21).toFixed(8));
console.log('  lambda_max', f6(anSUB.values[0].re), ' CI', f6((anSUB.values[0].re - 3) / 2), ' CR at RI 0.58', f4((anSUB.values[0].re - 3) / 2 / RI3));
console.log('  the other two eigenvalues:', anSUB.values.slice(1).map((v) => `${f6(v.re)} ${v.im > 0 ? '+' : '-'} ${Math.abs(v.im).toFixed(6)}i`).join(' , '));
console.log('  power-method rate', f6(rateSUB.rate));
console.log('  geometric-mean weights', gSUB.w.map(f6).join(' '));
console.log('  eigenvector weights   ', pSUB.w.map(f6).join(' '), ' identical at n = 3?', gSUB.w.every((v, i) => Math.abs(v - pSUB.w[i]) < 1e-9));
console.log('  CR = 0.10 exactly at x =', XLIM.toFixed(6), 'and at 1/x =', (1 / XLIM).toFixed(6));
console.log('  CR at x = 3:', crOfX(3).toFixed(4), ' at x = 5:', crOfX(5).toFixed(4), ' at x = 9:', crOfX(9).toFixed(4));
console.log('\npower-method error on the 13 x 13 by step:', conv13.slice(0, 13).map((v) => v.toExponential(1)).join(' '));
console.log('chart bytes:', fig1.length, fig2.length, fig3.length);
