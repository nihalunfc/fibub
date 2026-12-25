// Figures for src/blog/discoveries/bmi-body-fat-correlation-matrix-sex-pooling-partial-correlation.md
// Inputs: Koo, H. C., How, J. S. Y., Koh, J. S., Law, G. S. and Kavisha M, E. (2025), BIO Web of
// Conferences 164, 04002, doi:10.1051/bioconf/202516404002 (CC BY 4.0): Table 1 (medians with
// interquartile ranges, or means with SDs, by sex, n = 174 male and 209 female) and Table 2 (the
// six-variable Spearman correlation matrix with its two significance markers, n = 383).
// Maths: src/lib/sci/correlation-matrix.ts (Correlation matrix), src/lib/sci/efa.ts (Factor analysis:
// the symmetric eigen solver), src/lib/sci/stats.ts (the normal quantile behind Descriptive statistics).
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject, COLOURS } from './svg.mjs';
import { corrMatrix, pearsonR, pT } from '../../src/lib/sci/correlation-matrix.ts';
import { eigenSym } from '../../src/lib/sci/efa.ts';
import { normInv } from '../../src/lib/sci/stats.ts';

const file = new URL('../../src/blog/discoveries/bmi-body-fat-correlation-matrix-sex-pooling-partial-correlation.md', import.meta.url);
let md = readFileSync(file, 'utf8');

const NAMES = ['BMI', '%BF', 'VF', 'HEI', 'MET', 'GHQ'];
const N = 383, DF = N - 2;
// The off-diagonal cells of Table 2, with the marker the paper prints: 2 = p < 0.01, 1 = p < 0.05, 0 = none.
const PAIRS = [
  ['BMI', '%BF', 0.380, 2], ['BMI', 'VF', 0.624, 2], ['BMI', 'HEI', 0.075, 0], ['BMI', 'MET', -0.130, 1], ['BMI', 'GHQ', -0.107, 1],
  ['%BF', 'VF', 0.895, 2], ['%BF', 'HEI', 0.042, 0], ['%BF', 'MET', -0.101, 1], ['%BF', 'GHQ', 0.013, 0],
  ['VF', 'HEI', 0.085, 0], ['VF', 'MET', -0.020, 0], ['VF', 'GHQ', -0.027, 0],
  ['HEI', 'MET', 0.080, 0], ['HEI', 'GHQ', 0.211, 2], ['MET', 'GHQ', -0.040, 0],
];
const get = (a, b) => (a === b ? 1 : PAIRS.find(([x, y]) => (x === a && y === b) || (x === b && y === a))[2]);
const R = NAMES.map((a) => NAMES.map((b) => get(a, b)));

// ---------------------------------------------------------------- 1. is it a possible matrix?
const ev = eigenSym(R).values.slice().sort((a, b) => b - a);
console.log('--- eigenvalues of the published matrix ---');
ev.forEach((v, i) => console.log(`  ${i + 1}: ${v.toFixed(6)}`));
console.log(`  they add to ${ev.reduce((s, x) => s + x, 0).toFixed(10)} (must be 6, the number of variables)`);
console.log(`  smallest ${ev[5].toFixed(6)}, so the matrix is positive definite; condition number ${(ev[0] / ev[5]).toFixed(2)}`);
console.log(`  without the %BF-VF pair's near-collinearity: drop VF -> smallest eigenvalue ${(() => { const idx = [0, 1, 3, 4, 5]; const S = idx.map((i) => idx.map((j) => R[i][j])); return Math.min(...eigenSym(S).values).toFixed(6); })()}`);

// ---------------------------------------------------------------- 2. the significance markers
const pOf = (r, df = DF) => pT((r * Math.sqrt(df)) / Math.sqrt(1 - r * r), df);
const critR = (alpha) => { let lo = 0, hi = 0.999; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pOf(m) > alpha) lo = m; else hi = m; } return (lo + hi) / 2; };
const C05 = critR(0.05), C01 = critR(0.01);
console.log(`\n--- the 15 markers at n = 383 (critical |r| = ${C05.toFixed(5)} at 5 %, ${C01.toFixed(5)} at 1 %) ---`);
let agree = 0;
const marked = PAIRS.map(([a, b, r, m]) => {
  const p = pOf(r), want = p < 0.01 ? 2 : p < 0.05 ? 1 : 0;
  if (want === m) agree++;
  console.log(`  ${(a + '-' + b).padEnd(9)} r = ${String(r).padStart(7)}  p = ${p.toExponential(3)}  implies ${['none', 'p<0.05', 'p<0.01'][want]}, printed ${['none', 'p<0.05', 'p<0.01'][m]}  ${want === m ? 'ok' : 'MISMATCH'}`);
  return { lab: `${a}-${b}`, r, p, m };
});
console.log(`  markers that agree: ${agree} of ${PAIRS.length}`);
console.log(`  closest calls: ${marked.filter((x) => Math.abs(x.r) > 0.07 && Math.abs(x.r) < 0.14).map((x) => `${x.lab} p=${x.p.toFixed(4)}`).join(', ')}`);

// ---------------------------------------------------------------- 3. the BMI triple
const partial = (a, b, c) => { const ab = get(a, b), ac = get(a, c), bc = get(b, c); return (ab - ac * bc) / Math.sqrt((1 - ac * ac) * (1 - bc * bc)); };
const centre = get('BMI', 'VF') * get('%BF', 'VF');
const half = Math.sqrt((1 - get('BMI', 'VF') ** 2) * (1 - get('%BF', 'VF') ** 2));
console.log('\n--- the BMI, %BF, VF triple ---');
console.log(`  partial BMI-%BF holding VF = ${partial('BMI', '%BF', 'VF').toFixed(4)}`);
console.log(`  partial BMI-VF holding %BF = ${partial('BMI', 'VF', '%BF').toFixed(4)}`);
console.log(`  partial %BF-VF holding BMI = ${partial('%BF', 'VF', 'BMI').toFixed(4)}`);
console.log(`  Cauchy-Schwarz: BMI-%BF must lie between ${(centre - half).toFixed(4)} and ${(centre + half).toFixed(4)}; the printed 0.380 is inside`);
console.log(`  the value that makes the partial exactly zero is ${centre.toFixed(4)}`);

// ---------------------------------------------------------------- 4. the sexes, from Table 1
const IQR_SD = 2 * normInv(0.75);
console.log(`\n--- pooling the sexes (IQR of a normal = ${IQR_SD.toFixed(6)} standard deviations) ---`);
const decompose = (k) => {
  const nM = 174, nF = 209, pM = nM / (nM + nF), pF = 1 - pM;
  const bM = 21.3, bF = 20.1, fM = 19.2, fF = 30.3, sfM = 8.0, sfF = 7.3;      // Table 1
  const sbM = 4.4 / k, sbF = 3.8 / k;                                           // BMI spread from the IQR
  const mb = pM * bM + pF * bF, mf = pM * fM + pF * fF;
  const betCov = pM * (bM - mb) * (fM - mf) + pF * (bF - mb) * (fF - mf);
  const betVb = pM * (bM - mb) ** 2 + pF * (bF - mb) ** 2, betVf = pM * (fM - mf) ** 2 + pF * (fF - mf) ** 2;
  const winVb = pM * sbM ** 2 + pF * sbF ** 2, winVf = pM * sfM ** 2 + pF * sfF ** 2;
  const totCov = 0.380 * Math.sqrt((winVb + betVb) * (winVf + betVf));
  const rw = (totCov - betCov) / Math.sqrt(winVb * winVf);
  return { mb, mf, betCov, totCov, rw, sdB: Math.sqrt(winVb + betVb), sdF: Math.sqrt(winVf + betVf) };
};
const base = decompose(IQR_SD);
console.log(`  grand mean BMI ${base.mb.toFixed(3)} kg/m2 (SD ${base.sdB.toFixed(3)}), grand mean body fat ${base.mf.toFixed(3)} % (SD ${base.sdF.toFixed(3)})`);
console.log(`  between-sex covariance ${base.betCov.toFixed(4)}, total covariance ${base.totCov.toFixed(4)} -> within-sex covariance ${(base.totCov - base.betCov).toFixed(4)}`);
console.log(`  within-sex correlation = ${base.rw.toFixed(4)}; its partial holding VF = ${((base.rw - centre) / half).toFixed(4)}`);
const sweep = [1.1, 1.2, IQR_SD, 1.45, 1.6].map((k) => ({ k, rw: decompose(k).rw }));
sweep.forEach(({ k, rw }) => console.log(`  with IQR = ${k.toFixed(4)} SD: within-sex r = ${rw.toFixed(4)}, partial = ${((rw - centre) / half).toFixed(4)}`));

// ---------------------------------------------------------------- 5. the smallest data set with this matrix
// A positive-definite 6 x 6 correlation matrix is the correlation matrix of some real data set, and the
// smallest one has seven rows: six orthonormal contrasts fit in the seven-dimensional space once the
// mean is removed. Build it with a Cholesky factor, then let the tool read the matrix back.
const NR = 7;
const L = Array.from({ length: 6 }, () => new Array(6).fill(0));
for (let i = 0; i < 6; i++) for (let j = 0; j <= i; j++) { let s = R[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k]; L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; }
const Z = [];
for (let j = 0; j < 6; j++) {
  let w = Array.from({ length: NR }, (_, i) => Math.cos(((j + 1) * (i + 1) * Math.PI) / NR) + 0.31 * Math.sin(((j + 1) * (i + 2) * 2 * Math.PI) / NR));
  const m0 = w.reduce((a, b) => a + b, 0) / NR; w = w.map((x) => x - m0);
  for (const u of Z) { const d = w.reduce((a, x, i) => a + x * u[i], 0) / u.reduce((a, x) => a + x * x, 0); w = w.map((x, i) => x - d * u[i]); }
  const nm = Math.sqrt(w.reduce((a, x) => a + x * x, 0) / (NR - 1)); Z.push(w.map((x) => x / nm));
}
const DP = 3;
const X = Array.from({ length: NR }, (_, i) => NAMES.map((_, j) => +(10 + [0, 1, 2, 3, 4, 5].reduce((s, k) => s + L[j][k] * Z[k][i], 0)).toFixed(DP)));
const cols = NAMES.map((_, j) => X.map((row) => row[j]));
const back = corrMatrix(NAMES, cols, 'pearson', 'none');
let worst = 0;
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) worst = Math.max(worst, Math.abs(back.r[i][j] - R[i][j]));
console.log(`\n--- a seven-row data set with this exact correlation matrix (values rounded to ${DP} decimals) ---`);
console.log('  ' + NAMES.join('\t'));
X.forEach((row) => console.log('  ' + row.map((v) => v.toFixed(DP)).join('\t')));
console.log(`  worst difference between the tool's Pearson r and the published cell: ${worst.toExponential(2)}`);
console.log(`  (its p-values belong to n = 7, not 383: for example BMI-%BF p = ${back.p[0][1].toFixed(4)} where n = 383 gives ${pOf(0.380).toExponential(3)})`);

// ---------------------------------------------------------------- Figure 1: the spectrum
{
  const svg = chart({
    title: 'Is this a possible correlation matrix?',
    xLabel: 'Eigenvalue, largest first', yLabel: 'Eigenvalue',
    xDomain: [0.6, 6.4], yDomain: [-0.15, 2.5], xTicks: [1, 2, 3, 4, 5, 6],
    hlines: [{ y: 0, text: 'a negative eigenvalue would be impossible' }],
    series: [
      { name: 'Published matrix', x: [1, 2, 3, 4, 5, 6], y: ev, kind: 'dots', size: 5.5, colour: COLOURS[0] },
      { name: 'Published matrix', x: [1, 2, 3, 4, 5, 6], y: ev, colour: COLOURS[0], noLegend: true },
      { name: 'No correlation at all', x: [1, 6], y: [1, 1], colour: 'var(--muted)', dash: '5 4' },
    ],
    desc: 'Six dots falling from about 2.3 to 0.05, all above the zero line, with a dashed line at one marking what a matrix of uncorrelated variables would give.',
  });
  md = inject(md, 'spectrum', figure(svg, `Figure 1. The six eigenvalues of the published matrix, from the symmetric eigen solver that powers the Factor analysis tool. They add to exactly 6, as a correlation matrix's must. All six are positive, so the matrix is a possible one — but the smallest is ${ev[5].toFixed(4)}, a condition number of ${(ev[0] / ev[5]).toFixed(0)}. Six variables are carrying about five dimensions, because body fat and visceral fat correlate at 0.895.`));
}

// ---------------------------------------------------------------- Figure 2: the admissible window
{
  const xs = Array.from({ length: 241 }, (_, i) => centre - half + (i * 2 * half) / 240);
  const svg = chart({
    title: 'What BMI and body fat may correlate at, given the other two cells',
    xLabel: 'Correlation of BMI with body-fat percentage', yLabel: 'Partial correlation, holding visceral fat',
    xDomain: [0.15, 0.95], yDomain: [-1.05, 1.05],
    series: [{ x: xs, y: xs.map((r) => (r - centre) / half), colour: COLOURS[0], noLegend: true }],
    hlines: [{ y: 0, text: 'no partial association' }],
    vlines: [{ x: 0.380, text: 'printed 0.380', left: true }, { x: base.rw, text: `within sex ${base.rw.toFixed(2)}`, dy: 18 }],
    desc: 'A rising straight line crossing zero at 0.56. At the printed value of 0.380 the partial correlation is about minus one half; at the within-sex value of 0.62 it is slightly positive.',
  });
  md = inject(md, 'window', figure(svg, `Figure 2. With visceral fat correlating 0.624 with BMI and 0.895 with body-fat percentage, the BMI-body fat cell is confined to ${(centre - half).toFixed(3)} to ${(centre + half).toFixed(3)}, and its position inside that window fixes the partial correlation. The printed 0.380 puts the partial at ${partial('BMI', '%BF', 'VF').toFixed(3)}: holding visceral fat fixed, BMI would fall as body fat rises. The within-sex value recovered from Table 1 puts it at ${((base.rw - centre) / half).toFixed(3)}.`));
}

// ---------------------------------------------------------------- Figure 3: the 15 markers
{
  const rs = Array.from({ length: 200 }, (_, i) => 0.002 + (i * 0.4) / 199);
  const svg = chart({
    title: 'Every significance marker in the matrix, checked',
    xLabel: 'Size of the correlation, |r|', yLabel: 'Two-sided p-value',
    xDomain: [0, 0.42], yDomain: [Math.log10(2e-6), 0.1], yFmt: (t) => (t === Math.round(t) ? `1e${t}` : ''),
    yTicks: [-6, -5, -4, -3, -2, -1],
    series: [
      { x: rs, y: rs.map((r) => Math.log10(pOf(r))), colour: 'var(--muted)', noLegend: true },
      { name: 'Marked p < 0.01', x: marked.filter((m) => m.m === 2).map((m) => Math.abs(m.r)), y: marked.filter((m) => m.m === 2).map((m) => Math.log10(m.p)), kind: 'dots', size: 5, colour: COLOURS[0] },
      { name: 'Marked p < 0.05', x: marked.filter((m) => m.m === 1).map((m) => Math.abs(m.r)), y: marked.filter((m) => m.m === 1).map((m) => Math.log10(m.p)), kind: 'dots', size: 5, colour: COLOURS[1] },
      { name: 'Unmarked', x: marked.filter((m) => m.m === 0).map((m) => Math.abs(m.r)), y: marked.filter((m) => m.m === 0).map((m) => Math.log10(m.p)), kind: 'dots', size: 5, colour: COLOURS[3] },
    ],
    hlines: [{ y: Math.log10(0.05), text: '0.05' }, { y: Math.log10(0.01), text: '0.01' }],
    desc: 'The exact p-value against the size of the correlation at 383 observations, with the fifteen published cells as dots. Every dot marked as significant lies below its own threshold line and every unmarked dot lies above 0.05.',
  });
  md = inject(md, 'markers', figure(svg, `Figure 3. The exact two-sided p-value of a correlation at n = 383, with the fifteen published cells placed on it by the colour of their marker. The critical sizes are |r| = ${C05.toFixed(4)} at the 5 % level and ${C01.toFixed(4)} at the 1 % level. All fifteen markers are right, including three close calls: body fat with activity at p = ${marked.find((m) => m.lab === '%BF-MET').p.toFixed(4)}, visceral fat with diet at p = ${marked.find((m) => m.lab === 'VF-HEI').p.toFixed(4)}, and diet with activity at p = ${marked.find((m) => m.lab === 'HEI-MET').p.toFixed(4)}.`));
}

writeFileSync(file, md);
console.log('\nwritten:', file.pathname);
