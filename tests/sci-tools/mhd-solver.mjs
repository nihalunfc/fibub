// #T1824 MHD solver, pinned to recent papers:
//  - Kriel et al. (2026), arXiv:2609.10816 (quokka MHD), Sec. 3: Brio-Wu (gamma 2, rho 1/0.125, p 1/0.1, Bx 0.75, By +1/-1, t 0.1) and Ryu-Jones (gamma 5/3,
//    left rho 1.08, u (1.2, 0.01, 0.5), p 0.95, b (2, 3.6, 2)/sqrt(4 pi); right rho 1, p 1, b (2, 4, 2)/sqrt(4 pi), t 0.2): the preset states.
//  - Ho (2026), arXiv:2608.14048 (Aether.jl), Sec. 5.3: circularly polarised Alfven wave, amplitude 0.1, rho 1, B 1, one period; PLM + RK2 + HLLE converges at order about 2.4.
//  - Zhang, Lani and Poedts (arXiv:2507.10420), Sec. 6.1: Brio-Wu on [0, 1], x0 = 0.5, t = 0.1; HLLD speeds S_l = min(V_l - c_f,l, V_r - c_f,r) (Eq. 18).
import * as H from '../../src/lib/sci/mhd-solver.ts';
export default async (check) => {
  const bw = H.PRESETS.find((p) => p.id === 'briowu'), rj = H.PRESETS.find((p) => p.id === 'rj2a'), k = 1 / Math.sqrt(4 * Math.PI);
  check('mhd-solver: Brio-Wu preset equals the published setup', bw.gamma === 2 && bw.Bx === 0.75 && bw.L.rho === 1 && bw.R.rho === 0.125 && bw.L.p === 1 && bw.R.p === 0.1 && bw.L.By === 1 && bw.R.By === -1 && bw.tEnd === 0.1 && bw.x0 === 0.5);
  check('mhd-solver: Ryu-Jones 2a preset equals the published setup', Math.abs(rj.Bx - 2 * k) < 1e-15 && Math.abs(rj.L.By - 3.6 * k) < 1e-15 && Math.abs(rj.R.By - 4 * k) < 1e-15 && rj.L.rho === 1.08 && rj.L.u === 1.2 && rj.L.v === 0.01 && rj.L.w === 0.5 && rj.L.p === 0.95 && rj.R.p === 1 && rj.tEnd === 0.2 && Math.abs(rj.gamma - 5 / 3) < 1e-15);
  const A = { amp: 0.1, Bx: 1, rho: 1, p: 1 / 1.6666667, gamma: 5 / 3 }, e = [];
  for (const n of [64, 128]) { const res = H.simulateMhd(H.alfvenSetup(A, n, 1, 'hll', 'vanleer', 0.3)); let s = 0, sa = 0; res.x.forEach((x, i) => { const ex = H.alfvenState(A, x, res.t); s += Math.abs(res.By[i] - ex.By) + Math.abs(res.Bz[i] - ex.Bz); sa += Math.abs(ex.By) + Math.abs(ex.Bz); }); e.push(s / sa); }
  const order = Math.log2(e[0] / e[1]); check(`mhd-solver: Alfven wave convergence order ${order.toFixed(2)} for HLL + van Leer + RK2 from 64 to 128 cells (paper: about 2.4 for PLM + RK2 + HLLE)`, order > 2.1 && order < 2.7);
  { const L = bw.L, R = bw.R, wl = H.waveSpeeds(L, bw.Bx, bw.gamma), wr = H.waveSpeeds(R, bw.Bx, bw.gamma); check(`mhd-solver: Brio-Wu outer speeds ${(L.u - wl.cf).toFixed(4)} and ${(R.u + wr.cf).toFixed(4)} from S = V -/+ c_f`, Math.abs(L.u - wl.cf + 1.7923) < 1e-4 && Math.abs(R.u + wr.cf - 3.6837) < 1e-4); }
  // added 2026-12-10 with the article on the 2024-eclipse solar wind energy budget (Rivera et al. 2026, ApJ 1013, 87,
  // doi:10.3847/1538-4357/aeb260): corona at 1.05 solar radii, vA 387.90 km/s, cs 175.70 km/s, run in km/s units
  // (rho 1, field = vA, p = cs^2 / gamma). Across B: cf = sqrt(vA^2 + cs^2); at 45 degrees: 409.2, 274.3 and 117.8 km/s.
  { const g = 1.6667, p = 18522, s90 = { rho: 1, u: 0, v: 0, w: 0, By: 387.9, Bz: 0, p }, w90 = H.waveSpeeds(s90, 0, g);
    const b = 387.9 / Math.SQRT2, w45 = H.waveSpeeds({ ...s90, By: b }, b, g), bt = H.plasmaBeta(s90, 0);
    check(`mhd-solver: coronal fast speed across B ${w90.cf.toFixed(1)} km/s, beta ${bt.toFixed(3)} (eclipse 2024 article)`, Math.abs(w90.cf - 425.84) < 0.05 && Math.abs(bt - 0.2462) < 5e-4);
    check(`mhd-solver: coronal speeds at 45 deg ${w45.cf.toFixed(1)}, ${w45.ca.toFixed(1)}, ${w45.cs.toFixed(1)} km/s (eclipse 2024 article)`, Math.abs(w45.cf - 409.23) < 0.05 && Math.abs(w45.ca - 274.29) < 0.05 && Math.abs(w45.cs - 117.76) < 0.05); }
};
