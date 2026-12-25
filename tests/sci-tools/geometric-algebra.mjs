// #T2039 Geometric algebra, pinned to recent papers:
//  - Chruscie and Urbantke (2025), "Thomas-Wigner rotation via Clifford algebras" (Vienna preprint UWThPh 2025-1, arXiv:2501.14855), Eq. 1.4 (Macfarlane):
//    cos(psi) = (1 + g_uv + g_uw + g_vw)^2 / ((1 + g_uv)(1 + g_uw)(1 + g_vw)) - 1, g_vw = g_uv g_uw (1 - v.w). Here the rotor of the closed loop of three boosts
//    u -> v -> w -> u in Cl(1,3) must be a pure rotation by psi.
//  - Banon Perez, DeKieviet and Schafer (2024), arXiv:2402.16680, App. A: gamma_0^2 = +1, gamma_i^2 = -1 (A.6); boost e^{(alpha/2) gamma_i gamma_0} gamma_1 e^{-(alpha/2) ...} = cosh(alpha) gamma_1 + sinh(alpha) gamma_0 (A.13);
//    Cl(1,3) has 1, 4, 6, 4, 1 elements by grade; time-space bivectors square to +1 and space-space bivectors to -1.
import * as G from '../../src/lib/sci/geometric-algebra.ts';

export default async (check) => {
  const A = G.makeAlgebra(1, 3, 0);
  const vec = (x, y, z) => { const m = G.zero(A); m[1] = Math.sqrt(1 + x * x + y * y + z * z); m[2] = x; m[4] = y; m[8] = z; return m; }; // unit timelike vector (gamma, gamma v) with u = 4-velocity
  const fromV = (v) => { const g = 1 / Math.sqrt(1 - (v[0] ** 2 + v[1] ** 2 + v[2] ** 2)); const m = G.zero(A); m[1] = g; m[2] = g * v[0]; m[4] = g * v[1]; m[8] = g * v[2]; return m; };
  const half = (a, b) => G.scale(G.add(G.scalar(A, 1), G.gp(A, b, a)), 1 / Math.sqrt(2 * (1 + G.inner(A, a, b)[0]))); // pure boost taking a to b
  for (const [v, w] of [[[0.6, 0, 0], [0, 0.8, 0]], [[0.3, 0.2, 0], [0.1, 0.5, 0.4]]]) {
    const u = fromV([0, 0, 0]), V = fromV(v), W = fromV(w);
    const R = G.gp(A, half(W, u), G.gp(A, half(V, W), half(u, V)));
    const gv = 1 / Math.sqrt(1 - (v[0] ** 2 + v[1] ** 2 + v[2] ** 2)), gw = 1 / Math.sqrt(1 - (w[0] ** 2 + w[1] ** 2 + w[2] ** 2)), gvw = gv * gw * (1 - (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]));
    const cosPsi = (1 + gv + gw + gvw) ** 2 / ((1 + gv) * (1 + gw) * (1 + gvw)) - 1;
    const psi = 2 * Math.acos(Math.min(1, Math.abs(R[0])));
    check(`geometric-algebra: Thomas-Wigner angle for v = (${v}), w = (${w}) is ${psi.toFixed(6)} rad from the rotor, cos = ${Math.cos(psi).toFixed(6)} (Macfarlane: ${cosPsi.toFixed(6)})`, Math.abs(Math.cos(psi) - cosPsi) < 1e-9);
  }
  void vec;
  check('geometric-algebra: gamma_0^2 = +1 and gamma_i^2 = -1', [0, 1, 2, 3].every((k) => G.gp(A, G.basis(A, k), G.basis(A, k))[0] === (k === 0 ? 1 : -1)));
  check('geometric-algebra: 1, 4, 6, 4, 1 blades by grade', [0, 1, 2, 3, 4].map((g) => A.grade.filter((x) => x === g).length).join() === '1,4,6,4,1');
  check('geometric-algebra: time-space bivectors square to +1, space-space to -1', [3, 5, 9].every((m) => G.gp(A, G.blade(A, m), G.blade(A, m))[0] === 1) && [6, 10, 12].every((m) => G.gp(A, G.blade(A, m), G.blade(A, m))[0] === -1));
  { const al = 0.7, R = G.exp(A, G.scale(G.blade(A, 3), -al / 2)), x = G.sandwich(A, R, G.basis(A, 0)); check(`geometric-algebra: boost of gamma_1 gives cosh ${x[1].toFixed(6)} and sinh ${x[2].toFixed(6)} of alpha = 0.7`, Math.abs(x[1] - Math.cosh(al)) < 1e-12 && Math.abs(Math.abs(x[2]) - Math.sinh(al)) < 1e-12); }
};
