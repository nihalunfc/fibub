// #T1310 Molecular dynamics (slow: about 1 minute). Pinned to
//  - the NIST Standard Reference Simulation Website benchmark for the Lennard-Jones fluid, NVE molecular dynamics, 500 particles, cutoff 3 sigma with
//    standard long-range corrections, T* about 0.851, rho* = 0.84: U* = -5.909(1), p* = 0.910(6), D* = 0.042 (mmlapps.nist.gov/srs/LJ_PURE/md.htm; a public
//    reference dataset, not a paper). The tool shifts its potential to 0 at the cutoff, so the test adds the shift back (pairs inside the cutoff times u(rc)) and the tail correction;
//    the tool's pressure uses the same forces. Here with 256 particles to keep the test short (finite-size effects are about 0.5 %).
//  - Heyes, Dini, Pieprzyk, Branka and Costigliola (2024), J. Chem. Phys. 161, 084502 (CC BY-NC): at T* = 2 the LJ freezing and melting densities are 1.06376 and 1.13305, so
//    a lattice started at rho* = 1.0 melts (D > 0) and one at rho* = 1.2 stays solid (D = 0).
import { MD, DEFAULTS, diffusion } from '../../src/lib/sci/molecular-dynamics.ts';

function state(rho, T, n, eq, prod) {
  const rc = 3, ucut = 4 * (rc ** -12 - rc ** -6);
  const m = new MD({ ...DEFAULTS, dim: 3, n, density: rho, T, dt: 0.005, rcut: rc, ensemble: 'berendsen', tau: 0.5, seed: 3 });
  for (let i = 0; i < eq; i++) m.step();
  m.cfg.ensemble = 'nve'; m.resetStats();
  const N = m.n, L = m.L; let np = 0, cnt = 0;
  const pairs = () => { let c = 0; const x = m.x; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { let dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2]; dx -= L[0] * Math.round(dx / L[0]); dy -= L[1] * Math.round(dy / L[1]); dz -= L[2] * Math.round(dz / L[2]); if (dx * dx + dy * dy + dz * dz < rc * rc) c++; } return c; };
  for (let s = 0; s < prod; s++) { m.step(); if (s % 10 === 0) { m.sample(false); if (s % 200 === 0) { np += pairs(); cnt++; } } }
  const S = m.series, avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const U = (avg(S.pe) + (np / cnt) * ucut) / N + (8 / 3) * Math.PI * rho * ((1 / 3) * rc ** -9 - rc ** -3), p = avg(S.P) + (16 / 3) * Math.PI * rho * rho * ((2 / 3) * rc ** -9 - rc ** -3);
  const md = m.msd(m.frameEvery * 10 * 0.005);
  return { T: avg(S.T), U, p, D: diffusion(md.t, md.msd, 3, 0.5).D };
}

export default async (check) => {
  const a = state(0.84, 0.85, 256, 3000, 10000);
  check(`molecular-dynamics: NIST LJ benchmark rho* 0.84, T* ${a.T.toFixed(3)}: U* ${a.U.toFixed(3)} vs -5.909`, Math.abs(a.U + 5.909) < 0.04);
  check(`molecular-dynamics: NIST LJ benchmark rho* 0.84: p* ${a.p.toFixed(3)} vs 0.910`, Math.abs(a.p - 0.91) < 0.1);
  check(`molecular-dynamics: NIST LJ benchmark rho* 0.84: D* ${a.D.toFixed(4)} vs 0.042`, Math.abs(a.D - 0.042) < 0.012);
  const f = state(1.0, 2.0, 256, 2000, 6000), s = state(1.2, 2.0, 256, 2000, 6000);
  check(`molecular-dynamics: Heyes et al. 2024: T* = 2, rho* = 1.0 is below the freezing density 1.06376, so it flows (D* ${f.D.toFixed(3)})`, f.D > 0.03);
  check(`molecular-dynamics: Heyes et al. 2024: T* = 2, rho* = 1.2 is above the melting density 1.13305, so it stays solid (D* ${s.D.toFixed(4)})`, s.D < 0.003);
};
