// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/lattice-monte-carlo.md).
import * as M from '../../src/lib/sci/lattice-monte-carlo.ts';
const pt = (s, algo, T, L, seed, equil, meas) => M.runPoint(new M.Sim({ ...s, L }, seed), T, { equil, meas, every: 1, algo, nb: 20 });
function slope(xs, ys) { const n = xs.length, lx = xs.map(Math.log), ly = ys.map(Math.log), mx = lx.reduce((a, b) => a + b) / n, my = ly.reduce((a, b) => a + b) / n; let a = 0, b = 0; for (let i = 0; i < n; i++) { a += (lx[i] - mx) * (ly[i] - my); b += (lx[i] - mx) ** 2; } return a / b; }
export default async (check) => {
  // 3D Ising: Tc = 1/0.221654626 and gamma/nu = 1.237/0.630 = 1.964 (arXiv 2610.21326); chi(Tc) ~ L^(gamma/nu)
  { const s = { model: 'ising', lattice: 'cubic', q: 2, J: 1, h: 0 }, Tc = 1 / 0.221654626, Ls = [8, 12, 16], chi = Ls.map((L) => pt(s, 'wolff', Tc, L, 11 + L, 300, 3000).res.chiAbs.v);
    check('lattice-mc: 3D Ising gamma/nu from chi(Tc) is within 0.08 of 1.964 (arXiv 2610.21326)', Math.abs(slope(Ls, chi) - 1.964) < 0.08); }
  // 2D 3-state Potts: Tc = 1/ln(1+sqrt3), gamma/nu = 26/15 = 1.733 (arXiv 2610.01176)
  { const s = { model: 'potts', lattice: 'square', q: 3, J: 1, h: 0 }, Tc = 1 / Math.log(1 + Math.sqrt(3)), Ls = [16, 32, 64], chi = Ls.map((L) => pt(s, 'wolff', Tc, L, 5 + L, 400, 4000).res.chiAbs.v);
    check('lattice-mc: 3-state Potts critical T is 0.9950 and gamma/nu is within 0.08 of 1.733 (arXiv 2610.01176)', Math.abs(M.criticalT({ model: 'potts', lattice: 'square', q: 3, J: 1 }).T - 0.99497) < 1e-4 && Math.abs(slope(Ls, chi) - 26 / 15) < 0.08); }
};
