// #T1943 Vlasov solver, pinned to recent papers:
//  - Finn, Knepley, Pusztay and Adams (2023), arXiv:2303.12620, Sec. 4 and Table 1: Landau damping at k = 0.5, alpha = 0.01 has theory omega_r = 1.4156 and gamma = -0.15336 (Canosa).
//  - Hensel, Gruenwald, Kormann and Grauer (2024), arXiv:2412.06525: weak Landau damping at k = 0.5, A = 1e-3 on v in [-5, 5] has decay rate about 0.153.
import * as V from '../../src/lib/sci/vlasov-solver.ts';
export default async (check) => {
  const r = V.mainRoot(V.theory({ k: 0.5, comps: [{ frac: 1, u: 0, vt: 1 }] }));
  check(`vlasov-solver: linear theory root ${r.wr.toFixed(4)}, ${r.gamma.toFixed(5)} (paper: 1.4156, -0.15336)`, Math.abs(r.wr - 1.4156) < 1e-4 && Math.abs(r.gamma + 0.15336) < 1e-5);
  const s = new V.Vlasov({ k: 0.5, alpha: 1e-3, comps: [{ frac: 1, u: 0, vt: 1 }], Nx: 32, Nv: 256, vmax: 5, dt: 0.05, order: 3 }); while (s.t < 30) s.step();
  const f = V.fitRate(s.hist.t, s.hist.e1r, s.hist.e1i);
  check(`vlasov-solver: simulated decay rate ${(-f.gamma).toFixed(4)} on the paper's box v in [-5, 5] (paper: about 0.153)`, Math.abs(-f.gamma - 0.153) < 0.003);
};
