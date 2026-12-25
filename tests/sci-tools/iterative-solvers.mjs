// #T1950 Iterative solvers, pinned to recent papers:
//  - Mahmoodi Darian, "The optimal relaxation parameter for the SOR method applied to the Poisson equation on rectangular grids" (arXiv 2501.09995): r_opt = (cos(pi dx) + beta^2 cos(pi dy)) / (1 + beta^2),
//    omega_opt = 2 / (1 + sqrt(1 - r_opt^2)); on the 10 x 30 grid (beta = 3) r_opt = 0.99018 and omega_opt = 1.7546, with Jacobi rate r_opt and Gauss-Seidel rate r_opt^2.
//  - Krasnopolsky et al. (arXiv 2605.03563), Sec. 2.1 and Tables 3-4: omega_opt = 2 / (1 + sin(pi/N)) and the iteration counts of SOR and CG grow roughly in proportion to N (about x1.9 per doubling).
import * as S from '../../src/lib/sci/iterative-solvers.ts';

export default async (check) => {
  const nx = 9, ny = 29, dx = 0.1, dy = 1 / 30, cx = 1 / (dx * dx), cy = 1 / (dy * dy), t = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const r = j * nx + i; t.push([r, r, 2 * cx + 2 * cy]); if (i > 0) t.push([r, r - 1, -cx]); if (i < nx - 1) t.push([r, r + 1, -cx]); if (j > 0) t.push([r, r - nx, -cy]); if (j < ny - 1) t.push([r, r + nx, -cy]); }
  const A = S.fromTriplets(nx * ny, t), b = S.rhsFor(A, 'exact').b, beta = dx / dy, ropt = (Math.cos(Math.PI * dx) + beta * beta * Math.cos(Math.PI * dy)) / (1 + beta * beta), w = 2 / (1 + Math.sqrt(1 - ropt * ropt)), o = { tol: 1e-13, maxit: 200000 };
  const rj = S.observedRate(S.jacobi(A, b, o).history).rate, rg = S.observedRate(S.sor(A, b, o, 1).history).rate, rs = S.observedRate(S.sor(A, b, o, w).history).rate;
  check(`iterative-solvers: 10 x 30 grid, paper r_opt = ${ropt.toFixed(5)} (0.99018), omega_opt = ${w.toFixed(4)} (1.7546); measured Jacobi rate ${rj.toFixed(5)}`, Math.abs(ropt - 0.99018) < 2e-5 && Math.abs(w - 1.7546) < 2e-4 && Math.abs(rj - ropt) < 1e-5);
  check(`iterative-solvers: Gauss-Seidel rate ${rg.toFixed(5)} = r_opt^2 = ${(ropt * ropt).toFixed(5)}; SOR at omega_opt rate ${rs.toFixed(4)} close to omega_opt - 1 = ${(w - 1).toFixed(4)} (finite-run estimate, within 1 %)`, Math.abs(rg - ropt * ropt) < 2e-4 && Math.abs(rs - (w - 1)) < 0.01);
  const its = [31, 63, 127].map((m) => { const M = S.poisson2d(m), bb = S.rhsFor(M, 'random').b, sp = S.poissonSpectrum(m, 2), oo = { tol: 1e-6, maxit: 20000 }; return { sor: S.sor(M, bb, oo, sp.omegaOpt).iterations, cg: S.cg(M, bb, oo).iterations, w: sp.omegaOpt, f: 2 / (1 + Math.sin(Math.PI / (m + 1))) }; });
  check(`iterative-solvers: omega_opt = 2 / (1 + sin(pi/N)) for N = 32, 64, 128 (${its.map((x) => x.w.toFixed(4)).join(', ')})`, its.every((x) => Math.abs(x.w - x.f) < 1e-12));
  check(`iterative-solvers: SOR iterations ${its.map((x) => x.sor).join(', ')} and CG ${its.map((x) => x.cg).join(', ')} double with N (paper: x1.9 per doubling)`, its.every((x, i) => i === 0 || (x.sor / its[i - 1].sor > 1.7 && x.sor / its[i - 1].sor < 2.2 && x.cg / its[i - 1].cg > 1.7 && x.cg / its[i - 1].cg < 2.2)));
};
