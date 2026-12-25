// #T1375 Numerical integrators. Reference values: closed forms, not printed decimals.
// Explicit Euler's and RK2's real-axis stability limit is exactly 2; RK4's is the root of its own
// stability polynomial (about 2.7853, Hairer and Wanner); implicit midpoint and backward Euler have none.
// The Prothero-Robinson problem y' = -lam (y - sin t) + cos t, y(0) = 1 has exact solution
// sin t + e^(-lam t), and in its quasi-static state a second-order midpoint-type scheme leaves an
// error of h^2 cos t / (12 lam) -- the trapezoid defect h^2 phi'''/12 divided by the stiffness.
// Added with /blog/discoveries/haar-wavelet-stiff-ode-published-errors-follow-one-closed-form/.
import { step, integrate, errorAtT, observedOrder, amp, stabilityLimit, stabilityFunction, stiff, dahlquist, harmonic, METHODS } from '../../src/lib/sci/numerical-integrators.ts';

export default async (check, h) => {
  // ---- stability limits on the negative real axis
  h.near('numerical-integrators: explicit Euler real-axis stability limit is 2', stabilityLimit('euler', 'real'), 2, 1e-9);
  h.near('numerical-integrators: RK2 real-axis stability limit is 2', stabilityLimit('rk2', 'real'), 2, 1e-9);
  // RK4's limit is where |1 + z + z^2/2 + z^3/6 + z^4/24| = 1 on the negative real axis.
  const rk4lim = stabilityLimit('rk4', 'real');
  h.near('numerical-integrators: |R| = 1 exactly at the RK4 real-axis limit', amp('rk4', [-rk4lim, 0]), 1, 1e-9);
  check('numerical-integrators: the RK4 real-axis limit is between 2.78 and 2.79', rk4lim > 2.78 && rk4lim < 2.79);
  check('numerical-integrators: implicit midpoint and backward Euler have no real-axis limit', stabilityLimit('imid', 'real') === Infinity && stabilityLimit('beuler', 'real') === Infinity);
  // Closed forms for the stability functions at z = -1: Euler 0, backward Euler 1/2, implicit midpoint 1/3.
  h.near('numerical-integrators: R(-1) = 0 for explicit Euler', stabilityFunction('euler', [-1, 0])[0], 0, 1e-12);
  h.near('numerical-integrators: R(-1) = 1/2 for backward Euler', stabilityFunction('beuler', [-1, 0])[0], 0.5, 1e-12);
  h.near('numerical-integrators: R(-1) = 1/3 for implicit midpoint', stabilityFunction('imid', [-1, 0])[0], 1 / 3, 1e-12);
  // Implicit midpoint is exactly neutral on the imaginary axis (it is symplectic).
  h.near('numerical-integrators: implicit midpoint has |R| = 1 on the imaginary axis', amp('imid', [0, 1.7]), 1, 1e-12);

  // ---- the Prothero-Robinson problem with phi = sin t, as used by Atay et al. (2020)
  const LAM = 250;
  const pr = (lam, T) => ({
    id: 'pr', name: 'PR sin', dim: 1, y0: [1], T,
    f: (t, y, o) => { o[0] = -lam * (y[0] - Math.sin(t)) + Math.cos(t); },
    exact: (t) => [Math.sin(t) + Math.exp(-lam * t)],
  });
  // The paper's own grid: level J gives 2M = 2^(J+1) intervals with midpoint collocation.
  const gridPt = (J, k) => (k - 0.5) / 2 ** (J + 1);
  // Its printed exact column must be e^(-250 t) + sin t at those points.
  const exact = (t) => Math.sin(t) + Math.exp(-LAM * t);
  h.near('numerical-integrators: paper exact column, J = 6 first point', exact(gridPt(6, 1)), 0.380509691, 5e-10);
  h.near('numerical-integrators: paper exact column, J = 6 row 13', exact(gridPt(6, 13)), 0.097501104, 5e-10);
  h.near('numerical-integrators: paper exact column, J = 10 first point', exact(gridPt(10, 1)), 0.941034305, 5e-10);
  h.near('numerical-integrators: paper exact column, J = 10 row 205', exact(gridPt(10, 205)), 0.099687663, 5e-10);

  // The quasi-static law: the paper's printed errors against h^2 cos t / (12 lam), no fitted constant.
  const law = (J, k) => { const hh = 1 / 2 ** (J + 1); return (hh * hh * Math.cos(gridPt(J, k))) / (12 * LAM); };
  const printed = [[6, 13, 2.03e-8], [6, 26, 2.00e-8], [6, 65, 1.79e-8], [6, 128, 1.11e-8], [10, 205, 7.95e-11], [10, 1025, 7.00e-11], [10, 2048, 4.30e-11]];
  let worst = 0;
  for (const [J, k, err] of printed) worst = Math.max(worst, Math.abs(err / law(J, k) - 1));
  check(`numerical-integrators: the paper's printed Haar errors match h^2 cos t / (12 lambda) to ${(100 * worst).toFixed(1)} % on all ${printed.length} sampled rows`, worst < 0.016);

  // Measured orders on that problem, well inside the stable range.
  const hs = [1 / 512, 1 / 1024, 1 / 2048, 1 / 4096];
  h.near('numerical-integrators: Euler measures order 1 on the stiff problem', observedOrder(pr(LAM, 1), 'euler', hs, 1).slope, 1, 0.02);
  h.near('numerical-integrators: backward Euler measures order 1', observedOrder(pr(LAM, 1), 'beuler', hs, 1).slope, 1, 0.02);
  h.near('numerical-integrators: implicit midpoint measures order 2', observedOrder(pr(LAM, 1), 'imid', hs, 1).slope, 2, 0.02);
  h.near('numerical-integrators: RK4 measures order 4', observedOrder(pr(LAM, 1), 'rk4', hs, 1).slope, 4, 0.15);

  // Implicit midpoint's quasi-static error carries no 1/lambda: flat to better than 0.5 % over 250 to 2000.
  const es = [250, 500, 1000, 2000].map((l) => errorAtT(pr(l, 1), 'imid', 1 / 512, 1));
  const spread = (Math.max(...es) - Math.min(...es)) / es[0];
  check(`numerical-integrators: implicit midpoint's end error is lambda-independent (spread ${(100 * spread).toFixed(2)} % over 250 to 2000)`, spread < 0.005);

  // ---- the tool's own stiff preset: 1/128 survives, 1/64 kills every explicit method
  const alive = (m, hh) => !integrate(stiff(250), m, hh, 6).blown;
  check('numerical-integrators: at lambda 250 a step of 1/128 keeps all five one-step methods alive', ['euler', 'rk2', 'rk4', 'imid', 'beuler'].every((m) => alive(m, 1 / 128)));
  check('numerical-integrators: a step of 1/64 blows up Euler, RK2 and RK4 but not the implicit pair', ['euler', 'rk2', 'rk4'].every((m) => !alive(m, 1 / 64)) && alive('imid', 1 / 64) && alive('beuler', 1 / 64));

  // ---- exact single steps, as closed forms
  // On y' = lam y one explicit Euler step is exactly 1 + h lam.
  h.near('numerical-integrators: one Euler step on y′ = lambda y is 1 + h lambda', step(dahlquist(-3), 'euler', 0, [1], 0.25)[0], 1 - 0.75, 1e-14);
  // One backward Euler step is exactly 1/(1 - h lam).
  h.near('numerical-integrators: one backward Euler step is 1/(1 - h lambda)', step(dahlquist(-3), 'beuler', 0, [1], 0.25)[0], 1 / 1.75, 1e-10);
  // The harmonic oscillator's energy after one explicit Euler step is exactly (1 + h^2)/2 from (1, 0).
  const y1 = step(harmonic(1), 'euler', 0, [1, 0], 0.1);
  h.near('numerical-integrators: Euler raises the oscillator energy to (1 + h^2)/2', 0.5 * (y1[0] * y1[0] + y1[1] * y1[1]), (1 + 0.01) / 2, 1e-14);
  check('numerical-integrators: the method table lists the orders 1, 1, 2, 4, 2, 2, 1', METHODS.map((m) => m.order).join(',') === '1,1,2,4,2,2,1');
};
