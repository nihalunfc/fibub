// #T1295 Correlation matrix: maths checks. The browser checks live in tests/tools/correlation-matrix.mjs
// (Pearson, Spearman and Kendall tau-b against scipy.stats, Holm and Benjamini-Hochberg against R's
// p.adjust). Added with the 2026-12-08 research article on doi:10.1051/bioconf/202516404002. Every check
// here is pinned to a closed form or an exact identity, never to a printed decimal of ours.
import { corrMatrix, pearsonR, pT } from '../../src/lib/sci/correlation-matrix.ts';
import { eigenSym } from '../../src/lib/sci/efa.ts';

const NAMES = ['BMI', '%BF', 'VF', 'HEI', 'MET', 'GHQ'];
// Table 2 of BIO Web of Conferences 164, 04002, read from its lower triangle (n = 383).
const CELLS = [
  ['BMI', '%BF', 0.380], ['BMI', 'VF', 0.624], ['BMI', 'HEI', 0.075], ['BMI', 'MET', -0.130], ['BMI', 'GHQ', -0.107],
  ['%BF', 'VF', 0.895], ['%BF', 'HEI', 0.042], ['%BF', 'MET', -0.101], ['%BF', 'GHQ', 0.013],
  ['VF', 'HEI', 0.085], ['VF', 'MET', -0.020], ['VF', 'GHQ', -0.027],
  ['HEI', 'MET', 0.080], ['HEI', 'GHQ', 0.211], ['MET', 'GHQ', -0.040],
];
const cellOf = (a, b) => (a === b ? 1 : CELLS.find(([x, y]) => (x === a && y === b) || (x === b && y === a))[2]);
const R = NAMES.map((a) => NAMES.map((b) => cellOf(a, b)));

/** Lower-triangular Cholesky factor, or null when the matrix is not positive definite. */
function cholesky(M) {
  const n = M.length, L = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
    let s = M[i][j];
    for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
    if (i === j) { if (!(s > 0)) return null; L[i][j] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
  }
  return L;
}
/** The smallest data set with a given n x n correlation matrix: n + 1 rows. */
function dataFor(M) {
  const n = M.length, rows = n + 1, L = cholesky(M);
  if (!L) return null;
  const Z = [];
  for (let j = 0; j < n; j++) {
    let w = Array.from({ length: rows }, (_, i) => Math.cos(((j + 1) * (i + 1) * Math.PI) / rows) + 0.31 * Math.sin(((j + 1) * (i + 2) * 2 * Math.PI) / rows));
    const m0 = w.reduce((a, b) => a + b, 0) / rows; w = w.map((x) => x - m0);
    for (const u of Z) { const d = w.reduce((a, x, i) => a + x * u[i], 0) / u.reduce((a, x) => a + x * x, 0); w = w.map((x, i) => x - d * u[i]); }
    const nm = Math.sqrt(w.reduce((a, x) => a + x * x, 0) / (rows - 1)); Z.push(w.map((x) => x / nm));
  }
  return Array.from({ length: rows }, (_, i) => M.map((_, j) => 10 + L[j].reduce((s, l, k) => s + l * Z[k][i], 0)));
}
const partial = (M, i, j, k) => (M[i][j] - M[i][k] * M[j][k]) / Math.sqrt((1 - M[i][k] ** 2) * (1 - M[j][k] ** 2));

export default async (check, h) => {
  // A correlation matrix has ones on the diagonal, so its eigenvalues add to the number of variables.
  const ev = eigenSym(R).values.slice().sort((a, b) => b - a);
  h.rel('corrmatrix: eigenvalues add to the number of variables', ev.reduce((s, x) => s + x, 0), NAMES.length, 1e-12);
  check('corrmatrix: the published matrix is positive definite, so some data set has it', ev.every((v) => v > 0));
  h.near('corrmatrix: BIO 164 04002 smallest eigenvalue 0.0533442', ev[5], 0.053343701, 1e-8);
  // Two variables correlated 1 give eigenvalues of exactly 2 and 0; correlated 0, exactly 1 and 1.
  const two = (r) => eigenSym([[1, r], [r, 1]]).values.slice().sort((a, b) => b - a);
  h.near('corrmatrix: a perfect pair has eigenvalues exactly 2 and 0', Math.hypot(two(1)[0] - 2, two(1)[1]), 0, 1e-12);
  h.near('corrmatrix: an uncorrelated pair has eigenvalues exactly 1 and 1', Math.hypot(two(0)[0] - 1, two(0)[1] - 1), 0, 1e-12);
  // Build the smallest data set with that matrix and let the tool read the matrix back.
  const X = dataFor(R), cols = NAMES.map((_, j) => X.map((row) => row[j]));
  const back = corrMatrix(NAMES, cols, 'pearson', 'none');
  let worst = 0;
  for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) worst = Math.max(worst, Math.abs(back.r[i][j] - R[i][j]));
  check('corrmatrix: a seven-row rebuild returns all fifteen cells, and has one row per dimension', X.length === 7 && worst < 1e-12);
  h.near('corrmatrix: pearsonR agrees with the matrix it is read from', pearsonR(cols[0], cols[1]), R[0][1], 1e-12);
  // A matrix that breaks Cauchy-Schwarz has no data set at all, and the factorisation says so.
  check('corrmatrix: an impossible matrix cannot be factorised', cholesky([[1, 0.9, -0.9], [0.9, 1, 0.9], [-0.9, 0.9, 1]]) === null && dataFor([[1, 0.9, -0.9], [0.9, 1, 0.9], [-0.9, 0.9, 1]]) === null);
  // The critical size of a correlation is defined by its own p-value, so the test is self-pinning.
  const pOf = (r, n) => pT((r * Math.sqrt(n - 2)) / Math.sqrt(1 - r * r), n - 2);
  const critR = (n, a) => { let lo = 0, hi = 0.999999; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pOf(m, n) > a) lo = m; else hi = m; } return (lo + hi) / 2; };
  for (const [n, a] of [[383, 0.05], [383, 0.01], [30, 0.05], [7, 0.05]]) h.rel(`corrmatrix: p at the critical |r| for n = ${n} is exactly ${a}`, pOf(critR(n, a), n), a, 1e-9);
  h.near('corrmatrix: critical |r| at n = 383 is 0.1002248 (5 %) and 0.1314767 (1 %)', Math.hypot(critR(383, 0.05) - 0.10022478, critR(383, 0.01) - 0.13147666), 0, 1e-7);
  // Partial correlations: holding a variable that correlates with nothing changes nothing, and a
  // variable's partial with itself is exactly 1, whatever is held.
  const indep = [[1, 0.42, 0], [0.42, 1, 0], [0, 0, 1]];
  h.rel('corrmatrix: holding an unrelated variable leaves a correlation unchanged', partial(indep, 0, 1, 2), 0.42, 1e-15);
  h.rel('corrmatrix: the partial of a variable with itself is 1', partial(R, 1, 1, 2), 1, 1e-12);
  h.near('corrmatrix: BIO 164 04002 BMI and body fat, holding visceral fat, is -0.512037', partial(R, 0, 1, 2), -0.51203938, 1e-7);
  h.near('corrmatrix: and the cell that would make that partial zero is 0.624 x 0.895', 0.624 * 0.895, 0.55848, 1e-12);
  // MNRAS stag1367 (recoiling black holes): the paper's null tests, p = 0.50 and 0.38, and a table whose link is all due to a third column.
  h.near('corrmatrix: MNRAS stag1367 [O III] null test, r = -0.0028 with n = 58,090, p = 0.4998', pOf(-0.0028, 58090), 0.499778, 1e-5);
  h.near('corrmatrix: MNRAS stag1367 [O II] null test, r = -0.0035 with n = 62,978, p = 0.3798', pOf(-0.0035, 62978), 0.379767, 1e-5);
  const width = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75], speed = [200, 80, 180, 210, 280, 160, 220, 240, 270, 320, 250, 270], red = [-0.12, 0.12, -0.21, -0.19, -0.09, -0.22, -0.17, 0.25, 0.23, 0.36, 0.31, 0.09];
  const Q = corrMatrix(['width', 'speed', 'redness'], [width, speed, red], 'pearson', 'none').r;
  h.near('corrmatrix: the made-up width table has speed-redness r = 0.44400', Q[1][2], 0.443996, 1e-6);
  h.near('corrmatrix: and holding width fixed leaves nothing', partial(Q, 1, 2, 0), 0, 1e-12);
};
