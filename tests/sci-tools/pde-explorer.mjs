// PDE explorer (src/lib/sci/pde-explorer.ts): the 2D Laplace relaxation solver, pinned to the closed-form
// model-problem results. The 1D schemes are checked in tests/sci.mjs.
// Added with src/blog/discoveries/solver-error-table-rises-with-mesh-refinement.md (2026-12-08).
import { Sim2 } from '../../src/lib/sci/pde-explorer.ts';

const omegaOpt = (M) => 2 / (1 + Math.sin(Math.PI / M));
const make = (M, scheme) =>
  new Sim2({ eq: 'laplace', N: M + 1, u0: () => 0, f: 1, coef: 1, bc: 'fixed', scheme, x: { left: 0, right: 0, bottom: 0, top: 1, rho: 0, omega: omegaOpt(M) } });

/** Sweep until the largest change in one sweep drops below tol. */
function solveTo(M, scheme, tol, cap = 2e5) {
  const s = make(M, scheme);
  const prev = Float64Array.from(s.a);
  let it = 0, change = Infinity;
  while (change > tol && it < cap) {
    s.step(); it++; change = 0;
    for (let k = 0; k < s.a.length; k++) { const d = Math.abs(s.a[k] - prev[k]); if (d > change) change = d; }
    prev.set(s.a);
  }
  return { u: Float64Array.from(s.a), it };
}
const refSolution = (M) => { const s = make(M, 'sor'); for (let i = 0; i < 60 * M; i++) s.step(); return Float64Array.from(s.a); };
const maxdiff = (a, b) => { let m = 0; for (let k = 0; k < a.length; k++) { const d = Math.abs(a[k] - b[k]); if (d > m) m = d; } return m; };

/** Exact solution of the continuous problem: unit square, top edge 1, the other three 0. */
function exact(x, y) {
  let s = 0;
  for (let k = 1; k <= 399; k += 2) s += (4 / (k * Math.PI)) * Math.sin(k * Math.PI * x) * (Math.sinh(k * Math.PI * y) / Math.sinh(k * Math.PI));
  return s;
}
function errVsExact(M, u) {
  let m = 0;
  for (let j = 1; j < M; j++) for (let i = 1; i < M; i++) { const e = Math.abs(u[j * (M + 1) + i] - exact(i / M, j / M)); if (e > m) m = e; }
  return m;
}

export default async (check, h) => {
  // The optimal relaxation factor is a closed form, not a decimal: 2/(1 + sin(pi/M)).
  h.near('pde-explorer: optimal omega at M=32 is 2/(1+sin(pi/32))', omegaOpt(32), 2 / (1 + Math.sin(Math.PI / 32)), 1e-15);
  check('pde-explorer: optimal omega stays below 2', omegaOpt(16) < 2 && omegaOpt(256) < 2);

  // rho(Jacobi) = cos(pi/M) is the square root of rho(Gauss-Seidel) = cos^2(pi/M), so Jacobi needs twice the sweeps.
  for (const M of [16, 32]) {
    const j = solveTo(M, 'jacobi', 1e-10), g = solveTo(M, 'gs', 1e-10);
    h.rel(`pde-explorer: Jacobi needs twice the Gauss-Seidel sweeps at M=${M}`, j.it / g.it, 2, 0.08);
  }

  // SOR at the optimal factor turns the M^2 cost into an M cost, so it must be far cheaper than Gauss-Seidel.
  const gs32 = solveTo(32, 'gs', 1e-10), sor32 = solveTo(32, 'sor', 1e-10);
  check('pde-explorer: optimal SOR needs under a fifth of the Gauss-Seidel sweeps at M=32', sor32.it * 5 < gs32.it);

  // The two trends the article is about. Well converged, the five-point scheme is second order, so the
  // error against the exact continuous solution falls by about four per refinement; but the error left
  // behind by a FIXED stopping tolerance rises by about four, because it goes as tol x rho/(1 - rho).
  const MS = [16, 32, 64];
  const runs = MS.map((M) => {
    const r = solveTo(M, 'gs', 1e-10);
    return { M, exactErr: errVsExact(M, r.u), stopErr: maxdiff(r.u, refSolution(M)) };
  });
  for (let i = 1; i < runs.length; i++) {
    const fall = runs[i - 1].exactErr / runs[i].exactErr, rise = runs[i].stopErr / runs[i - 1].stopErr;
    check(`pde-explorer: discretisation error falls by about 4 from M=${runs[i - 1].M} to ${runs[i].M} (${fall.toFixed(2)})`, fall > 3.8 && fall < 4.2);
    check(`pde-explorer: error left by a fixed tolerance rises by about 4 from M=${runs[i - 1].M} to ${runs[i].M} (${rise.toFixed(2)})`, rise > 3.8 && rise < 4.3);
  }
  // And the stopping error is far larger than the tolerance asked for, which is the whole point.
  check('pde-explorer: stopping at 1e-10 leaves more than 10x that error at M=64', runs[2].stopErr > 1e-9);
};
