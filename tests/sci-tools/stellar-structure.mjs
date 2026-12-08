// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/stellar-structure.md).
import * as S from '../../src/lib/sci/stellar-structure.ts';
export default async (check, h) => {
  const hh = (name, got, want, tol) => (h && h.near ? h.near(name, got, want, tol) : check(`${name} (got ${got})`, Math.abs(got - want) < tol));
  // arXiv 2507.03961 (2025), Lane-Emden eigenvalue problem: reference first zeros n = 2, 3, 4 are 4.35287, 6.89685, 14.97155
  { const z = [2, 3, 4].map((n) => S.laneEmden(n, 200).xi1); check('stellar: Lane-Emden first zeros n = 2, 3, 4 equal the 4.35287, 6.89685, 14.97155 reference column of arXiv 2507.03961', Math.abs(z[0] - 4.35287) < 1e-5 && Math.abs(z[1] - 6.89685) < 1e-5 && Math.abs(z[2] - 14.97155) < 1e-5); }
  // Symmetry 15(6), 1141 (2023): n = 3 has x_f = 6.896, mu(x_f) = 25.362 and K = 1.2435e15 / mu_e^(4/3) (cgs); Chandrasekhar limit 1.456 Msun for mu_e = 2
  { const le = S.laneEmden(3, 200), K = (1 / 8) * Math.cbrt(3 / Math.PI) * S.C.h * S.C.c / Math.pow(S.C.mu, 4 / 3) * 1e5; check('stellar: n = 3 mass integral 4 pi omega = 25.362, K = 1.2435e15 (cgs) and M_Ch = 1.456 Msun for mu_e = 2 (Symmetry 2023, 15, 1141)', Math.abs(4 * Math.PI * le.omega - 25.362) < 5e-4 && Math.abs(K / 1.2435e15 - 1) < 2e-4 && Math.abs(S.chandrasekharMass(2) - 1.456) < 5e-4); }
  // Braz. J. Phys. (2025), Chandrasekhar and TOV limits: 5.823 / mu_e^2 and 1.456 Msun (original Chandrasekhar equation of state)
  check('stellar: M_Ch for mu_e = 1 is within 0.1 % of the 5.823 of Braz. J. Phys. 2025', Math.abs(S.chandrasekharMass(1) / 5.823 - 1) < 1e-3);
  // arXiv 2408.16283 (2024): SLy has M_max about 2.1 Msun and R(1.4) between 11 and 13 km; Read et al. piecewise SLy parameters
  { const e = S.readEos(34.384, 3.005, 2.988, 2.851), m = S.maxMass(e); check('stellar: piecewise SLy maximum mass is about 2.1 Msun (arXiv 2408.16283), here 2.077', m.found && m.M > 2.0 && m.M < 2.15); }

  // New with /blog/discoveries/white-dwarf-radii-above-the-zero-temperature-relation/ (A&A 702, A75, doi:10.1051/0004-6361/202453373).
  { // The limiting mass goes as mu_e^-2, exactly, so mu_e = 1 must give four times mu_e = 2 whatever the reference constants are.
    hh('stellar: M_Ch(1) is exactly 4 x M_Ch(2), because the limit goes as mu_e^-2', S.chandrasekharMass(1) / S.chandrasekharMass(2), 4, 1e-9); }
  { // The numerically integrated white dwarf curve must approach that analytic limit from below.
    const top = Math.max(...S.wdCurve(2, 1e11, 1e15, 30).map((p) => p.M)), lim = S.chandrasekharMass(2);
    check(`stellar: the integrated white dwarf curve reaches ${top.toFixed(4)} Msun, under M_Ch(2) = ${lim.toFixed(4)} and within 0.1 %`, top < lim && top / lim > 0.999); }
  { // RR Cae (A&A 702, A75, Table 3): 0.4475 Msun measured to 0.3 %, radius 0.01568 Rsun. The cold relation gives 0.01493 Rsun, 5.0 % smaller.
    const RSUN = 6.957e8, cur = S.wdCurve(2, 1e9, 1e10, 60).filter((q, i, a) => i === 0 || q.M > a[i - 1].M);
    let R = NaN; for (let i = 1; i < cur.length; i++) if (0.4475 >= cur[i - 1].M && 0.4475 <= cur[i].M) { const f = (0.4475 - cur[i - 1].M) / (cur[i].M - cur[i - 1].M); R = (cur[i - 1].R + f * (cur[i].R - cur[i - 1].R)) / RSUN; }
    hh('stellar: cold-relation radius at RR Cae mass 0.4475 Msun is 0.01493 Rsun', R, 0.01493, 2e-5);
    hh("stellar: ... which is 5.0 % under RR Cae's measured 0.01568 Rsun", 100 * (0.01568 / R - 1), 5.0, 0.15); }
};
