// #T1951 p-adic numbers, pinned to recent papers:
//  - Ardakov and Berger, "p-adic Fourier theory for Q_{p^2} and the Monna map" (arXiv 2405.05726), Lemma 1.2: for i <= q - 1 = p^2 - 1 with i = a p + b, val_p(Omega^i / i!) = (a + b p) / (q - 1),
//    where val_p(Omega) = p / (q - 1); in particular w(q - 1) = 1.
//  - Wang and Yuan, "Truncated expansion of zeta_{p^n} in the p-adic Mal'cev-Neumann field" (arXiv 2111.07127): Phi_{p^2}(T) = sum_{k<p} T^{pk}, and v_p(zeta_{p^n} - 1) = 1 / (p^(n-1) (p - 1)),
//    which is the slope of the Newton polygon of Phi_{p^2}(T + 1) (one segment: all p(p-1) roots have this valuation).
import * as P from '../../src/lib/sci/p-adic-numbers.ts';

export default async (check) => {
  for (const p of [3, 5, 7]) {
    const q = p * p; let good = true;
    for (let i = 1; i <= q - 1; i++) { let f = 1n; for (let k = 2n; k <= BigInt(i); k++) f *= k; const a = Math.floor(i / p), b = i % p, lhs = (i * p) / (q - 1) - P.vInt(f, p), rhs = (a + b * p) / (q - 1); if (Math.abs(lhs - rhs) > 1e-12) good = false; }
    check(`p-adic-numbers: p = ${p}: val(Omega^i / i!) = i p / (q-1) - v_p(i!) equals (a + b p)/(q-1) for every i <= ${q - 1} (Ardakov-Berger Lemma 1.2)`, good);
  }
  { const p = 5, q = 25; let f = 1n; for (let k = 2n; k <= BigInt(q - 1); k++) f *= k; check('p-adic-numbers: w(q - 1) = (q-1) p/(q-1) - v_p((q-1)!) = 1 for p = 5', Math.abs(p - P.vInt(f, p) - 1) < 1e-12); }
  for (const [p, n] of [[3, 2], [2, 3], [5, 1]]) {
    // Phi_{p^n}(T) = sum_{k<p} T^{p^(n-1) k}, shifted by T -> x + 1
    const m = p ** (n - 1), expr = Array.from({ length: p }, (_, k) => `(x+1)^${m * k}`).join(' + '), np = P.newtonPolygon(P.parsePoly(expr), p), s = np.segments;
    check(`p-adic-numbers: Newton polygon of Phi_${p ** n}(x + 1) has one segment of length ${m * (p - 1)} and root valuation ${s[0].rootValuation} = 1/(p^(n-1)(p-1)) = 1/${m * (p - 1)}`, s.length === 1 && s[0].roots === m * (p - 1) && s[0].rootValuation === (m * (p - 1) === 1 ? '1' : `1/${m * (p - 1)}`));
  }
};
