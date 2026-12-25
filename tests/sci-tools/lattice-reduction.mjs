// #T1949 Lattice reduction, pinned to recent papers:
//  - Balny, Delaplace and Dequen (IACR ePrint 2024/1681), Sec. 2: the LLL first-vector bound |b1| <= (2 / sqrt(4 delta - 1))^(d-1) lambda_1, i.e. a factor 2^((d-1)/2) at delta = 3/4,
//    and the Minkowski bound lambda_1 <= sqrt(n) vol^(1/n); the Gaussian heuristic GH = Gamma(n/2+1)^(1/n) / sqrt(n) vol^(1/n).
//  - MergeLLL (arXiv 2606.26784), Table 2: root Hermite factors of LLL (delta 0.99) on q-ary lattices with q = 2^31 - 1 are 1.014 to 1.017 in dimensions 20 to 100.
import * as L from '../../src/lib/sci/lattice-reduction.ts';

export default async (check) => {
  const q = 2n ** 31n - 1n, qary = (n, seed) => { const r = L.rng(seed), k = n >> 1, B = []; for (let i = 0; i < k; i++) { const row = new Array(n).fill(0n); row[i] = q; B.push(row); } for (let i = k; i < n; i++) { const row = new Array(n).fill(0n); for (let j = 0; j < k; j++) row[j] = BigInt(Math.floor(r() * 2147483647)); row[i] = 1n; B.push(row); } return B; };
  { const rh = [1, 2, 3].map((s) => L.quality(L.lll(qary(24, s), [99n, 100n], false).basis).rootHermite), mean = rh.reduce((a, b) => a + b) / 3;
    check(`lattice-reduction: LLL (delta 0.99) root Hermite factor on q-ary lattices (q = 2^31 - 1, dim 24) is ${mean.toFixed(4)}, in the 1.008 to 1.022 band of the MergeLLL tables (1.014 to 1.017)`, mean > 1.008 && mean < 1.022); }
  { const B = qary(30, 5), r = L.lll(B, [3n, 4n], false).basis, Q = L.quality(r), n = 30, vol = 2 ** (Q.log2Vol / n);
    check(`lattice-reduction: |b1| = ${Q.first.toFixed(0)} is below the delta = 3/4 bound 2^((n-1)/4) vol^(1/n) = ${(2 ** ((n - 1) / 4) * vol).toFixed(0)} and the Minkowski-style sqrt(n) vol^(1/n) scale ${(Math.sqrt(n) * vol).toFixed(0)} is of the same order`, Q.first <= 2 ** ((n - 1) / 4) * vol * 1.0000001 && Q.first < 3 * Math.sqrt(n) * vol); }
  { const s = L.shortestVector(L.parseMatrix('95 47 -12 77\n31 -74 40 8\n-60 22 91 -35\n14 83 -3 66')), lg = (x) => { let a = 0; while (x < 10) { a -= Math.log(x); x++; } return a + (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x); }, Q = L.quality(s.basis), gh = Math.exp(lg(3) / 4) / 2 * 2 ** (Q.log2Vol / 4);
    check(`lattice-reduction: exact shortest vector ${Math.sqrt(Number(s.norm2)).toFixed(2)} is within a factor 2 of the Gaussian heuristic ${gh.toFixed(2)} (random 4-dimensional lattice)`, Math.sqrt(Number(s.norm2)) < 2 * gh && Math.sqrt(Number(s.norm2)) > 0.3 * gh); }
};
