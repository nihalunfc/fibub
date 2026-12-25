// Recurrence explorer against a published set of identities (paper test, 2026-12-08).
// Plaza, A. and Tedford, S. J. (2025), "Combinatorial Identities for the Narayana Numbers", Axioms 14(10): 771,
//   doi:10.3390/axioms14100771 (CC BY 4.0). Its n_r counts tilings of an r-board by squares and triominoes and
//   obeys n_r = n_(r-1) + n_(r-3) with n_0 = n_1 = n_2 = 1 (the Narayana cow sequence, OEIS A078012, shifted).
//   All eleven identities are pinned here, and so is the finding that the five fixed-lag ones hold from two
//   steps below their largest lag, and from every integer index on the two-sided extension.
// Growth is pinned to its own equation (psi^3 = psi^2 + 1, the supergolden ratio, OEIS A092526), never a decimal.
import { bigTerms, charPoly, closedForm, generatingFunction, seriesOf, periodMod } from '../../src/lib/sci/recurrence-explorer.ts';
import { binom } from '../../src/lib/sci/catalan-objects.ts';

export default async (check, h) => {
  const fwd = bigTerms([1n, 0n, 1n], [1n, 1n, 1n], 0n, 70);
  check('recurrence: the cow sequence starts 1,1,1,2,3,4,6,9,13,19,28,41', fwd.slice(0, 12).join() === '1,1,1,2,3,4,6,9,13,19,28,41');

  // Two-sided extension: n_(r-3) = n_r - n_(r-1) run backwards. n_-1 = n_-2 = 0 but n_-3 = 1.
  const M = new Map(fwd.map((v, i) => [i, v]));
  for (let k = 2; k >= -70; k--) M.set(k - 3, M.get(k) - M.get(k - 1));
  const n = (r) => M.get(r), zero = (r) => (r < 0 ? 0n : fwd[r]);
  check('recurrence: the backward continuation is 0, 0, 1, 0, -1, 1, not all zeros',
    [1, 2, 3, 4, 5, 6].map((k) => n(-k).toString()).join() === '0,0,1,0,-1,1');
  check('recurrence: the two-sided sequence obeys n_r = n_(r-1) + n_(r-3) at every index',
    Array.from({ length: 120 }, (_, i) => i - 55).every((r) => n(r) === n(r - 1) + n(r - 3)));

  // Identities 1, 2, 4, 5 (sums) and 3 (convolution), over the paper's own ranges.
  const sum = (f, r) => Array.from({ length: r + 1 }, (_, i) => f(i)).reduce((a, b) => a + b, 0n);
  check('recurrence: Identity 1, sum of n_i = n_(r+3) - 1, for r = 0..60',
    Array.from({ length: 61 }, (_, r) => r).every((r) => sum(zero, r) === zero(r + 3) - 1n));
  check('recurrence: Identity 2, sum of n_(3i) = n_(3r+1), for r = 0..20',
    Array.from({ length: 21 }, (_, r) => r).every((r) => sum((i) => zero(3 * i), r) === zero(3 * r + 1)));
  check('recurrence: Identity 4, sum of C(r-2i, i) = n_r, for r = 0..60', Array.from({ length: 61 }, (_, r) => r).every((r) => {
    let s = 0n; for (let i = 0; 2 * i <= r; i++) s += binom(r - 2 * i, i); return s === zero(r);
  }));
  check('recurrence: Identity 5, n_(3r-2) = sum C(r,i) n_(2i-2), for r = 1..20', Array.from({ length: 20 }, (_, k) => k + 1).every((r) => {
    let s = 0n; for (let i = 1; i <= r; i++) s += binom(r, i) * zero(2 * i - 2); return s === zero(3 * r - 2);
  }));
  { let bad = 0; for (let m = 0; m <= 25; m++) for (let p = 0; p <= 25; p++) if (zero(m + p) !== zero(m) * zero(p) + zero(m - 1) * zero(p - 2) + zero(m - 2) * zero(p - 1)) bad++;
    check('recurrence: Identity 3, the convolution, over all 676 pairs with m, p <= 25', bad === 0); }

  // Identities 6, 7, 8, 9, 11: the stated bound is the largest lag, the true bound is two lower, and on the
  // two-sided sequence there is no bound at all.
  const LAGS = [
    { id: 6, stated: 6, least: 4, terms: [[1n, 1], [1n, 4], [1n, 6]] },
    { id: 7, stated: 4, least: 2, terms: [[1n, 2], [1n, 3], [1n, 4]] },
    { id: 8, stated: 6, least: 4, terms: [[1n, 2], [2n, 4], [1n, 6]] },
    { id: 9, stated: 9, least: 7, terms: [[1n, 3], [3n, 5], [3n, 7], [1n, 9]] },
    { id: 11, stated: 5, least: 3, terms: [[2n, 3], [1n, 4], [1n, 5]] },
  ];
  const rhs = (f, r, terms) => terms.reduce((a, [c, l]) => a + c * f(r - l), 0n);
  for (const L of LAGS) {
    check(`recurrence: Identity ${L.id} holds over the paper's range r >= ${L.stated}`,
      Array.from({ length: 61 - L.stated }, (_, i) => i + L.stated).every((r) => zero(r) === rhs(zero, r, L.terms)));
    check(`recurrence: Identity ${L.id} first holds at r = ${L.least}, two below its largest lag ${L.stated}`,
      zero(L.least) === rhs(zero, L.least, L.terms) && zero(L.least - 1) !== rhs(zero, L.least - 1, L.terms)
        && Array.from({ length: 61 - L.least }, (_, i) => i + L.least).every((r) => zero(r) === rhs(zero, r, L.terms)));
    check(`recurrence: Identity ${L.id} holds at every integer index on the two-sided sequence`,
      Array.from({ length: 81 }, (_, i) => i - 20).every((r) => n(r) === rhs(n, r, L.terms)));
  }
  // Identity 10 is the i-th power of the characteristic equation, x^(3i) = (x^2 + 1)^i, so it holds everywhere.
  { let bad = 0, tot = 0; for (let i = 1; i <= 8; i++) for (let r = -8; r <= 55; r++) { tot++; let s = 0n; for (let j = 0; j <= i; j++) s += binom(i, j) * n(r - i - 2 * j); if (s !== n(r)) bad++; }
    check(`recurrence: Identity 10 holds for i = 1..8 at every index, including r < 3i (${tot} cases)`, bad === 0); }

  // The characteristic machinery.
  check('recurrence: characteristic polynomial x^3 - x^2 - 1', charPoly([1, 0, 1]).map((v) => (v === 0 ? 0 : v)).join() === '1,-1,0,-1');
  const cf = closedForm([1, 0, 1], [1, 1, 1]), psi = cf.rho;
  h.near('recurrence: the growth rate satisfies psi^3 = psi^2 + 1 (supergolden ratio)', psi ** 3 - psi ** 2 - 1, 0, 1e-14);
  h.rel('recurrence: n_61/n_60 equals the growth rate', Number(n(61)) / Number(n(60)), psi, 1e-12);
  h.rel('recurrence: the fitted closed form reproduces n_30 = 58425', cf.at(30), 58425, 1e-9);
  const gf = generatingFunction([1, 0, 1], [1, 1, 1]);
  check('recurrence: generating function is 1/(1 - x - x^3)', gf.P.join() === '1' && gf.Q.map((v) => (v === 0 ? 0 : v)).join() === '1,-1,0,-1');
  check('recurrence: its series is the sequence again', seriesOf(gf.P, gf.Q, 10).join() === '1,1,1,2,3,4,6,9,13,19');
  const pm = periodMod([1, 0, 1], [1, 1, 1], 0, 2);
  check('recurrence: the remainders mod 2 repeat with period 7', pm && pm.pre === 0 && pm.period === 7);
};
