// N-body simulator against published values (paper tests, 2026-12). Single values only.
// Hristov, Hristova, Puzynina, Sharipov & Tukhliev (2025), "Numerical search for three-body periodic free-fall orbits with
//   central symmetry", arXiv:2503.00432: equal masses, G = 1, bodies at (-0.5,0), (0.5,0), P, all at rest; orbit F14(1,1,1) has
//   P = (0.19382337571695823, 0.60637511021612394), T = 7.64822622184710209, scale-free T* = T |E|^1.5 = 51.3160460661829, E = -1-1/r13-1/r23.
// Peña & Jenkins (2025), "EMPEROR I", arXiv:2511.05331: Barnard's star b, a = 0.02315 AU and P = 3.1536 d (Kepler's third law
//   then needs a star of 0.1664 solar masses).
import * as S from '../../src/lib/sci/nbody-simulator.ts';

export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const px = 0.19382337571695823384, py = 0.60637511021612394148, T = 7.6482262218471020895;
  const bodies = [{ name: 'a', m: 1, x: [-0.5, 0, 0], v: [0, 0, 0] }, { name: 'b', m: 1, x: [0.5, 0, 0], v: [0, 0, 0] }, { name: 'c', m: 1, x: [px, py, 0], v: [0, 0, 0] }];
  const r = S.simulate({ G: 1, bodies, integrator: 'rk45', dt: 0.001, tol: 1e-13, tEnd: T, softening: 0, merge: false, mergeRadius: 0, com: false, frames: 20, encounter: 0, maxSteps: 5e6 });
  const E = -1 - 1 / Math.hypot(px + 0.5, py) - 1 / Math.hypot(px - 0.5, py);
  check('nbody (Hristov 2025): free-fall orbit energy gives T* = 51.3160', near(r.E0, E, 1e-12) && near(T * Math.abs(E) ** 1.5, 51.316046066, 1e-8));
  const l = r.pos[r.pos.length - 1], p0 = r.pos[0]; let d = 0; for (let i = 0; i < 9; i++) d = Math.max(d, Math.abs(l[i] - p0[i]));
  check('nbody (Hristov 2025): free-fall orbit F14(1,1,1) comes back to rest at its start after T (error < 1e-5; scipy DOP853 gives 3e-6)', d < 1e-5 && r.energyErr[r.energyErr.length - 1] < 1e-7);
  const mu = S.G_AU * 0.1664, st = S.stateFromElements(mu, 0.02315, 0, 0, 0, 0, 0);
  check("nbody (Pena 2025): Barnard's star b, a = 0.02315 AU around 0.1664 Msun has P = 3.1536 d", near(S.elementsFromState(mu, st.r, st.v).period * 365.25, 3.1536, 0.001));
};
