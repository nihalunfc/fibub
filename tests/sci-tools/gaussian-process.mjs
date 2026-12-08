// Gaussian process checked against recent H(z) papers (one headline value each; the paper tables are public data, not copied here beyond what the check needs):
//  - arXiv 2404.13095 (2024): 58-point H(z) set (32 chronometers + 26 BAO), squared-exponential GP, zero mean: H0 = 68.71 +- 4.3. The tool must land within the paper's own error.
//  - arXiv 2506.21238 (2025): 27 chronometers, ln Z ordering RBF > Matern-5/2 > Matern-3/2 with flat priors (the paper's absolute ln Z values are not reproduced; priors and mean are under-specified).
//  - the log marginal likelihood is compared with a plain dense-matrix evaluation (Rasmussen and Williams 2006, eq. 2.30).
import * as G from '../../src/lib/sci/gaussian-process.ts';
const parse = (s) => s.split(';').map((r) => r.trim().split(/\s+/).map(Number)).sort((a, b) => a[0] - b[0]);
const CC = `0.07 69 19.6;0.09 69 12;0.12 68.6 26.2;0.17 83 8;0.1791 75 4;0.1993 75 5;0.2 72.9 29.6;0.27 77 14;0.28 88.8 36.6;0.3519 83 14;0.3802 83 13.5;0.4 95 17;0.4004 77 10.2;0.4247 87.1 11.2;0.4497 92.8 12.9;0.47 89 49.6;0.4783 80.9 9;0.48 97 62;0.593 104 13;0.6797 92 8;0.75 98.8 33.6;0.7812 105 12;0.8754 125 17;0.88 90 40;0.9 117 23;1.037 154 20;1.3 168 17;1.363 160 33.6;1.43 177 18;1.53 140 14;1.75 202 40;1.965 186.5 50.4`, BAO = `0.24 79.69 2.99;0.30 81.7 6.22;0.31 78.18 4.74;0.34 83.8 3.66;0.35 82.7 9.1;0.36 79.94 3.38;0.38 81.5 1.9;0.40 82.04 2.03;0.43 86.45 3.97;0.44 82.6 7.8;0.44 84.81 1.83;0.48 87.79 2.03;0.51 90.4 1.9;0.52 94.35 2.64;0.56 93.34 2.3;0.57 87.6 7.8;0.57 96.8 3.4;0.59 98.48 3.18;0.60 87.9 6.1;0.61 97.3 2.1;0.64 98.82 2.98;0.73 97.3 7.0;2.30 224 8.6;2.33 224 8;2.34 222 8.5;2.36 226 9.3`;
export default async (check) => {
  const T = parse(CC + ';' + BAO), d = { x: T.map((r) => r[0]), y: T.map((r) => r[1]), sigma: T.map((r) => r[2]), mean: 0 };
  { const { k, np } = G.parseKernel('rbf'), f = G.fitHyper(k, np, d, { restarts: 8, seed: 1 }), p = G.predict(k, f.theta, d, G.factor(k, f.theta, d), [0]);
    check('gp: H0 from 58 H(z) points (RBF, zero mean) within the paper error of 68.71 +- 4.3 (arXiv 2404.13095)', Math.abs(p.mean[0] - 68.71) < 4.3 && Math.sqrt(p.var[0]) > 2 && Math.sqrt(p.var[0]) < 6); }
  { // dense reference for ln L at a fixed theta: Gauss-Jordan determinant and solve
    const { k, np } = G.parseKernel('m52'), th = [Math.log(9e3), Math.log(2.2)], n = d.x.length;
    const A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => { const r = Math.abs(d.x[i] - d.x[j]) / 2.2, s5 = Math.sqrt(5) * r; return 9e3 * (1 + s5 + 5 * r * r / 3) * Math.exp(-s5) + (i === j ? d.sigma[i] ** 2 : 0); }));
    const b = d.y.slice(), M = A.map((r, i) => [...r, b[i]]); let ld = 0;
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; ld += Math.log(Math.abs(M[c][c])); for (let r = 0; r < n; r++) if (r !== c) { const m = M[r][c] / M[c][c]; for (let q = c; q <= n; q++) M[r][q] -= m * M[c][q]; } }
    let q = 0; for (let i = 0; i < n; i++) q += b[i] * M[i][n] / M[i][i];
    const ref = -0.5 * q - 0.5 * ld - 0.5 * n * Math.log(2 * Math.PI), got = G.logMarginal(k, np, th, d, false).lnl;
    check('gp: ln L matches a dense-matrix evaluation (R&W eq. 2.30)', Math.abs(got - ref) < 1e-6); }
  { const T2 = parse(`0.07 69 19.6;0.09 70.7 12.3;0.12 68.6 26.2;0.179 75 4;0.199 75 5;0.2 72.9 29.6;0.28 88.8 36.6;0.352 83 14;0.377 97.9 22.1;0.38 83 13.5;0.4004 77 10.2;0.425 87.1 11.2;0.445 92.8 12.9;0.47 89 49.6;0.4783 80.9 9;0.48 97 62;0.593 104 13;0.68 92 8;0.781 105 12;0.8 113.1 25.22;0.8754 125 17;0.88 90 40;1.037 154 20;1.26 135 65;1.363 160 33.6;1.364 116.6 15.29;1.965 186.5 50.4`); // the 27 chronometers of arXiv 2506.21238
    const dd = { x: T2.map((r) => r[0]), y: T2.map((r) => r[1]), sigma: T2.map((r) => r[2]), mean: 0 };
    const lnZ = (kn) => { const { k, np } = G.parseKernel(kn), ns = 40, nl = 40, acc = []; for (let i = 0; i < ns; i++) for (let j = 0; j < nl; j++) { const sf = 50 + (i + 0.5) * 450 / ns, l = 0.1 + (j + 0.5) * 9.9 / nl, r = G.logMarginal(k, np, [Math.log(sf * sf), Math.log(l)], dd, false); acc.push(r ? r.lnl : -1e9); } const m = Math.max(...acc); return m + Math.log(acc.reduce((a, v) => a + Math.exp(v - m), 0) / acc.length); };
    const a = lnZ('m32'), b = lnZ('m52'), c = lnZ('rbf'); check('gp: evidence ordering RBF > Matern-5/2 > Matern-3/2 on chronometer data (arXiv 2506.21238)', c > b && b > a); }
};
