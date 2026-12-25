// #T1397 modular-forms: the q-expansion of Delta and Ramanujan's tau, pinned to exact integers and to
// src/blog/discoveries/generalised-ramanujan-tau-recursion-checked-for-four-exponents.md
// (Petojevic, Srivastava and Orlic 2025, Axioms 14(6): 451).
// (The j, E4, E6, eta and fundamental-domain checks live in tests/eqviz2/modular-forms.mjs.)
import { qExpansion, ramanujanTau } from '../../src/lib/sci/modular-forms.ts';
import { pentagonalSeries } from '../../src/lib/sci/integer-partitions.ts';

const M = 40;
const { first, coeffs } = qExpansion('delta', 180);
const tau = (n) => coeffs[n - 1];
const sigma = (n) => { let s = 0n; for (let d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d); return s; };
// Coefficients of prod (1 - q^n)^s, built by convolving the pentagonal series: no recursion involved.
function prodPow(s, m) {
  const e = pentagonalSeries(m).slice(0, m + 1);
  let acc = [1n, ...new Array(m).fill(0n)];
  for (let t = 0; t < s; t++) {
    const nx = new Array(m + 1).fill(0n);
    for (let i = 0; i <= m; i++) if (acc[i]) for (let j = 0; i + j <= m; j++) nx[i + j] += acc[i] * e[j];
    acc = nx;
  }
  return acc;
}

export default async (check, h) => {
  check('modular: Delta starts at q^1', first === 1);
  check('modular: tau(1..12) is OEIS A000594', coeffs.slice(0, 12).map(String).join(',') === '1,-24,252,-1472,4830,-6048,-16744,84480,-113643,-115920,534612,-370944');
  check('modular: ramanujanTau(11) = 534612', ramanujanTau(11) === 534612);

  // The paper's two worked recursions for tau(11), fed with the tool's own values. Exact integers, no tolerance.
  check('Axioms 14:451 triangular-offset recursion gives tau(11) = 534612',
    (3n * tau(10) + 85n * tau(8) - 308n * tau(5) + 720n * tau(1)) === 5346120n);
  check('Axioms 14:451 pentagonal-offset recursion gives tau(11) = 534612',
    (-15n * tau(10) - 40n * tau(9) + 115n * tau(6) + 165n * tau(4)) === 5346120n);
  check('Axioms 14:451 both recursions land on the tool value', tau(11) === 5346120n / 10n);

  // The divisor-sum recursion, cleared of its fraction: (n-1) tau_s(n) = -s sum sigma(k) tau_s(n-k).
  for (const s of [1, 2, 3, 24]) {
    const c = prodPow(s, M);
    let ok = true;
    for (let n = 2; n <= M; n++) {
      let acc = 0n; for (let k = 1; k <= n - 1; k++) acc += sigma(k) * c[n - 1 - k];
      if (BigInt(n - 1) * c[n - 1] !== -(BigInt(s) * acc)) { ok = false; break; }
    }
    check(`Axioms 14:451 divisor-sum recursion holds exactly for s = ${s}, n = 2..${M}`, ok);
    check(`modular: tau_s(1) = 1 for s = ${s}`, c[0] === 1n);
  }
  check('modular: tau_24 is Ramanujan tau for the first twelve coefficients',
    prodPow(24, 12).slice(0, 12).map(String).join(',') === coeffs.slice(0, 12).map(String).join(','));

  // The two anchor series: s = 1 is supported on the generalised pentagonal numbers, s = 3 on the triangular ones
  // with coefficient (-1)^k (2k+1).
  const p1 = prodPow(1, M), p3 = prodPow(3, M);
  const pent = new Set(); for (let k = 1; k * k < 4 * M; k++) { pent.add((k * (3 * k - 1)) / 2); pent.add((k * (3 * k + 1)) / 2); } pent.add(0);
  check('modular: prod (1 - q^n) is zero off the generalised pentagonal numbers',
    p1.every((v, m) => (pent.has(m) ? true : v === 0n)));
  let jac = true;
  for (let k = 0; (k * (k + 1)) / 2 <= M; k++) { const m = (k * (k + 1)) / 2; if (p3[m] !== BigInt((k % 2 ? -1 : 1) * (2 * k + 1))) jac = false; }
  check('modular: prod (1 - q^n)^3 has coefficient (-1)^k (2k+1) at the kth triangular number (Jacobi)', jac);
  check('modular: tau_3(11) = 9 and tau_1(11) = 0', p3[10] === 9n && p1[10] === 0n);

  // The paper's index formulas are term counts: 4 triangular offsets and 2 + 2 pentagonal ones below n = 11.
  const alpha = (n) => Math.floor((Math.sqrt(8 * n + 1) - 1) / 2);
  const dN = (n) => Math.floor((Math.sqrt(24 * n - 23) - 1) / 6), bN = (n) => Math.floor((Math.sqrt(24 * n - 23) + 1) / 6);
  check('Axioms 14:451 alpha(11) counts the four triangular offsets 1, 3, 6, 10', alpha(11) === 4);
  check('Axioms 14:451 d(11) + b(11) counts the four pentagonal offsets 1, 2, 5, 7', dN(11) + bN(11) === 4);
  check('Axioms 14:451 alpha(n) really counts the triangular numbers at most n', [5, 11, 50, 200].every((n) => {
    let c = 0; for (let k = 1; (k * (k + 1)) / 2 <= n; k++) c++; return c === alpha(n);
  }));

  // Universal structure, checked before anything about the paper: multiplicativity, Hecke, the 691 congruence,
  // Deligne's bound and Lehmer in the small.
  check('modular: tau is multiplicative on coprime arguments (6, 15, 36, 77, 144)',
    [[2, 3], [3, 5], [4, 9], [7, 11], [9, 16]].every(([a, b]) => tau(a * b) === tau(a) * tau(b)));
  check('modular: tau(p^2) = tau(p)^2 - p^11 for p = 2, 3, 5, 7, 11, 13',
    [2, 3, 5, 7, 11, 13].every((p) => tau(p * p) === tau(p) ** 2n - BigInt(p) ** 11n));
  const s11 = (n) => { let s = 0n; for (let d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** 11n; return s; };
  let cong = true; for (let n = 1; n <= 120; n++) if (((tau(n) - s11(n)) % 691n + 691n) % 691n !== 0n) cong = false;
  check('modular: tau(n) = sigma_11(n) mod 691 for n = 1..120 (Ramanujan)', cong);
  let del = true, zero = false;
  for (let p = 2; p <= 60; p++) { let pr = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { pr = false; break; } if (!pr) continue; if (Math.abs(Number(tau(p)) / Math.pow(p, 5.5)) > 2) del = false; }
  for (let n = 1; n <= 180; n++) if (tau(n) === 0n) zero = true;
  check('modular: |tau(p)| <= 2 p^(11/2) for the primes to 60 (Deligne)', del);
  check('modular: no tau(n) vanishes for n <= 180 (Lehmer, in the small)', !zero);
};
