// #T1749 Three-body problem pinned against recent papers (arXiv ids; values are single headline numbers, not tables).
// 2507.08630: Earth-Moon mu = 1.215059e-2, L1 C = 3.188, L2 3.172, L4 2.988; the L1 Lyapunov orbit with C = 2.75018 has period 7.4417 (units of 1/omega).
// 2502.11694: Earth-Moon from GM values, L1 Jacobi constant 3.18834 and the L1 Lyapunov orbit with C = 3.0945042 lasts about 13.75 days.
// 2405.20377: e_max = sqrt(1 - 5/3 cos^2 i0) (0.8972 at 70 deg, 0.9425 at 75 deg) and t_quad 16/15 convention.
// 2205.08703: secular timescale (1/2pi)(m_tot/m_out)(P_out^2/P_in)(1-e_out^2)^1.5 equals kozaiTimescaleYears.
// Hamilton and Burns (1991) Icarus 92, 118: stable prograde about 0.49 r_H, retrograde nearly twice that.
import * as T from '../../src/lib/sci/three-body.ts';

function lyapunovAtC(mu, Ct, x1, x2) {
  const res = (x0) => { const v2 = 2 * T.pseudoPotential(x0, 0, 0, mu) - Ct; if (v2 <= 0) return null; const h = T.halfOrbit(mu, x0, 0, Math.sqrt(v2)); return h ? { vx: h.s[3], tf: h.tf } : null; };
  let prev = null;
  for (let x0 = x1; x0 < x2; x0 += 0.002) {
    const r = res(x0); if (!r) { prev = null; continue; }
    if (prev && Math.sign(prev.r.vx) !== Math.sign(r.vx)) {
      let a = prev.x, b = x0, fa = prev.r.vx;
      for (let i = 0; i < 60; i++) { const m = (a + b) / 2, rm = res(m); if (!rm) break; if (Math.sign(rm.vx) === Math.sign(fa)) { a = m; fa = rm.vx; } else b = m; }
      const rr = res((a + b) / 2); if (rr && Math.abs(rr.vx) < 1e-6) return 2 * rr.tf;
    }
    prev = { x: x0, r };
  }
  return null;
}

export default async (check) => {
  const mu = 1.215059e-2, P = T.lagrangePoints(mu);
  check('2507.08630: Earth-Moon L1, L2, L3, L4 Jacobi constants 3.188, 3.172, 3.013, 2.988', [3.188, 3.172, 3.012, 2.988].every((c, i) => Math.abs(P[i].C - c) < 6e-4) && Math.abs(P[0].x - 0.837) < 5e-4 && Math.abs(P[1].x - 1.156) < 5e-4);
  const T1 = lyapunovAtC(mu, 2.75018, 0.3, 0.5);
  check('2507.08630: L1-side Lyapunov orbit at C = 2.75018 has period 7.4417', T1 !== null && Math.abs(T1 - 7.4417) < 2e-4);
  const ge = 3.975837768911438e14, gm = 4.890329364450684e12, mu2 = gm / (ge + gm), TU = Math.sqrt(3.84405e8 ** 3 / (ge + gm)) / 86400;
  check('2502.11694: L1 Jacobi constant 3.18834 from the paper\'s GM values', Math.abs(T.lagrangePoints(mu2)[0].C - 3.188340887694142) < 2e-6);
  const T2 = lyapunovAtC(mu2, 3.0945041790, 0.7, 0.8369);
  check('2502.11694: Lyapunov orbit at C = 3.0945042 lasts about 13.75 days', T2 !== null && Math.abs(T2 * TU - 13.75) < 0.01);
  check('2405.20377: e_max = sqrt(1 - 5/3 cos^2 i0): 0.8972 at 70 deg, 0.9425 at 75 deg, critical angle 39.23', Math.abs(T.kozaiEmaxCircular(70) - 0.8972) < 1e-4 && Math.abs(T.kozaiEmaxCircular(75) - 0.9425) < 1e-4 && Math.abs(T.kozaiCritical - 39.2315) < 1e-3);
  const t = { ma: 50, mb: 50, mc: 27.97, ain: 7.256, aout: 29.63, ein: 0, eout: 0, incl: 60, omega: 0 };
  const Pin = T.periodYears(7.256, 100), Pout = T.periodYears(29.63, 127.97);
  check('2205.08703: secular timescale equals (1/2pi)(m_tot/m_out)(P_out^2/P_in)', Math.abs(T.kozaiTimescaleYears(t) / ((1 / (2 * Math.PI)) * (127.97 / 27.97) * Pout * Pout / Pin) - 1) < 1e-9);
  check('Hamilton and Burns 1991: stable fractions of the Hill radius 0.5 prograde, 0.95 retrograde (not 0.7)', T.HILL_STABLE.prograde === 0.5 && T.HILL_STABLE.retrograde === 0.95);
};
