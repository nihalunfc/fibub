// #T2217 Magnetic reconnection, pinned to recent papers:
//  - Vicentin, Kowal, de Gouveia Dal Pino and Lazarian (2025), arXiv:2510.01060: 2D resistive MHD runs give a plasmoid-regime rate of
//    0.0097 +- 0.0018 v_A at S = 3.3e5 (the tool uses 0.01 above S_c), S_c of about 1.2e4, and delta ~ S^-1/2 = 4.47e-3 at S = 5e4.
//  - De Jonghe and Keppens (2024), arXiv:2402.12005, Table I (after Chen and Morrison): resistive tearing of a Harris sheet grows as
//    eta^3/5 for constant-psi modes and eta^1/3 for long-wavelength (non-constant-psi) modes.
import * as R from '../../src/lib/sci/magnetic-reconnection.ts';

export default async (check) => {
  const base = { B: 1, n: 1e21, Te: 10, Ti: 10, L: 100, A: 1 }, vA = R.sheet(base).vA, eta = base.L * vA * R.C.mu0 / 3.3e5, s = R.sheet({ ...base, eta });
  check(`magnetic-reconnection: at S = ${s.S.toPrecision(3)} the sheet is a plasmoid chain with rate ${s.rate} (paper: 0.0097 +- 0.0018)`, s.regime === 'plasmoid' && Math.abs(s.rate - 0.0097) <= 0.0018);
  const s2 = R.sheet({ ...base, eta: base.L * vA * R.C.mu0 / 5e4 });
  check(`magnetic-reconnection: Sweet-Parker thickness delta/L = ${(s2.dSP / base.L).toExponential(3)} at S = 5e4 (paper: 4.47e-3)`, Math.abs(s2.dSP / base.L - 4.47e-3) < 5e-6);
  const e = (ka, S1, S2) => Math.log(R.tearing(ka, S2).gamma / R.tearing(ka, S1).gamma) / Math.log(S2 / S1);
  const c = e(0.8, 1e6, 1e8), n = e(0.001, 1e7, 1e8);
  check(`magnetic-reconnection: constant-psi tearing scales as S^${c.toFixed(3)} (paper: eta^3/5)`, Math.abs(c + 0.6) < 0.01);
  check(`magnetic-reconnection: long-wavelength tearing scales as S^${n.toFixed(3)} (paper: eta^1/3)`, Math.abs(n + 1 / 3) < 0.01);
  // Vlemmings et al. (2026), A&A 716, A26 (Mira A's magnetic eruption): B >= 0.7 G and n(H2) > 2e9 cm^-3 give an
  // Alfvén speed of at least about 23 km/s. With 2.33 u per particle the tool gives 22.45 km/s; with 2 u, 24.2 km/s.
  const mira = (A) => R.sheet({ B: 7e-5, n: 2e15, Te: 0.2, Ti: 0.2, L: 2.244e11, A }).vA / 1e3;
  check(`magnetic-reconnection: Mira's eruption at 0.7 G and 2e9 cm^-3 has v_A = ${mira(2.33).toFixed(2)} (2.33 u) to ${mira(2).toFixed(2)} km/s (2 u); paper about 23`, Math.abs(mira(2.33) - 22.45) < 0.01 && Math.abs(mira(2) - 24.23) < 0.01);
};
