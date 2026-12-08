// #T1944 Quantum Monte Carlo, pinned to a recent paper:
//  - Crisostomo, Levy and Burke (2023), arXiv:2206.11372, Eqs. 15-16: for Hooke's atom at high density the exact energy is E(omega) = 3 omega + sqrt(2 omega / pi) - c with c = 77.9 mH, up to O(omega^(-1/2)).
//    DMC with a variance-optimised trial function agrees within that order (0.0034 at omega 10, 0.0025 at omega 20, shrinking like omega^(-1/2)).
import * as Q from '../../src/lib/sci/quantum-monte-carlo.ts';
export default async (check) => {
  const E = (w, seed) => { const s = { sys: 'hooke', a: w, b: 0.5, jas: true, R: 1.4, omega: w }, d = new Q.Dmc(s, 0.004, 300, seed, 3 * w); d.advance(400, false); d.advance(2500, true); return d.result(); };
  for (const w of [10, 20]) { const r = E(w, 5), asym = 3 * w + Math.sqrt((2 * w) / Math.PI) - 0.0779; check(`quantum-monte-carlo: Hooke atom omega ${w}: DMC ${r.E.toFixed(4)} +- ${r.err.toFixed(4)} against the asymptotic formula ${asym.toFixed(4)}`, Math.abs(r.E - asym) < 0.006); }
};
