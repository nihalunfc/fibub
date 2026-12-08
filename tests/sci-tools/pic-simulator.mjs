// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/pic-simulator.md).
import * as P from '../../src/lib/sci/pic-simulator.ts';
export default async (check) => {
  const el = (n, vth, v0 = 0) => ({ q: -1, m: 1, n, vth, v0, N: 1000 });
  // arXiv 2505.10195 (2025): 1D linear Landau damping at k = 0.5: theory gamma = 0.1533, omega = 1.4156
  { const r = P.theoryRoots([el(1, 1)], 0.5)[0]; check('pic: Landau damping at k lambda_D = 0.5 gives omega 1.4156 and gamma 0.1533 (arXiv 2505.10195)', Math.abs(r.wr - 1.4156) < 5e-4 && Math.abs(-r.gamma - 0.1533) < 5e-4); }
  // arXiv 2605.18542 (2026): classical damping rate 0.02587 at k = 1/3
  { const r = P.theoryRoots([el(1, 1)], 1 / 3)[0]; check('pic: classical Landau damping at k = 1/3 is 0.02587 (arXiv 2605.18542)', Math.abs(-r.gamma - 0.02587) < 5e-6); }
  // arXiv 2611.09624 (2026): cold two-stream, k u_b / omega_pe = 0.6: theory 0.3534, their fit 0.3539 (window 10 <= t <= 25)
  check('pic: cold two-stream growth rate at k v0 = 0.6 is 0.3534 (arXiv 2611.09624)', Math.abs(P.coldTwoStream(3, 0.2) - 0.3534) < 5e-5);
  { const b = (v) => ({ q: -1, m: 1, n: 0.5, vth: 0, v0: v, N: 80000, kick: true }), s = new P.Pic({ L: (2 * Math.PI) / 3, Ng: 32, dt: 0.025, solver: 'spectral', mode: 1, species: [b(0.2), b(-0.2)], eps: 1e-4 }); s.steps(1200);
    const win = P.fitRate(s.hist.t, s.hist.ekr[0], s.hist.eki[0], 10, 25), auto = P.fitRate(s.hist.t, s.hist.ekr[0], s.hist.eki[0]);
    check('pic: run of that two-stream setup, fitted over 10 <= t <= 25, is within 1.5 % of the paper 0.3539', Math.abs(win.gamma / 0.3539 - 1) < 0.015);
    check('pic: the automatic fit window of the same run is within 1.5 % of theory (was 2.6 % low before the window was tightened)', Math.abs(auto.gamma / 0.3534 - 1) < 0.015); }
};
