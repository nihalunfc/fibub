// Checks for src/lib/sci/tokamak-equilibrium.ts: the fixed-boundary Grad-Shafranov solver against the analytic Solov'ev solution
// (psi, plasma current, area, volume, perimeter, volume-averaged pressure and the q profile integrated with scipy), the large-aspect-ratio
// circular limit (q = 2 pi a^2 B / (mu0 Ip R0), li = 1/2), second-order convergence, poloidal-beta targeting and the Shafranov shift.
// Run: node tests/research2/tokamak-equilibrium.mjs
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/tokamak-equilibrium.ts';
const ref = JSON.parse(readFileSync(new URL('./tokamak-equilibrium.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.abs(b), `${msg} (got ${a}, want ${b}, rel tol ${tol})`);
const R0 = 1.7, d = 1.2, c1 = 1, c2 = 2, B0 = 2, sv = T.solovev(R0, d, c1, c2), poly = sv.boundary();
const run = (cells) => T.solveEquilibrium(poly, { Ip: ref.Ip, B0, R0, prof: { alpha: 2, gamma: 0 }, beta0: (c1 * R0 * R0) / (c1 * R0 * R0 + c2), cells });
const psiErr = (eq) => { const G = eq.grid, sc = eq.psiAxis / sv.psi(R0, 0); let e = 0; for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nr; i++) { const id = j * G.nr + i; if (G.inside[id]) e = Math.max(e, Math.abs(eq.psi[id] - sc * sv.psi(G.R[i], G.Z[j])) / Math.abs(eq.psiAxis)); } return e; };
const e30 = run(30), e60 = run(60), e90 = run(90);
// 1-3 flux against the exact solution; the current scale lambda recovers c2 + c1 R0^2; second-order convergence
ok(psiErr(e60) < 5e-4, `Solov'ev: psi equals the analytic solution to ${psiErr(e60).toExponential(2)} of the axis value (60 cells)`);
rel(e60.lambda, c2 + c1 * R0 * R0, 5e-3, "Solov'ev: the source amplitude lambda equals c2 + c1 R0^2 when Ip is the analytic current");
rel(e60.psiAxis, ref.psi0, 2e-3, "Solov'ev: flux at the axis equals the analytic value (-c1 d^2 / 8)");
ok(psiErr(e30) / psiErr(e60) > 2.2 && psiErr(e60) / psiErr(e90) > 1.6, `Solov'ev: error falls with grid refinement (${psiErr(e30).toExponential(1)}, ${psiErr(e60).toExponential(1)}, ${psiErr(e90).toExponential(1)})`);
ok(Math.abs(e60.Raxis - R0) < 2e-3 && Math.abs(e60.Zaxis) < 1e-4, `Solov'ev: magnetic axis found at (R0, 0) = (${e60.Raxis.toFixed(4)}, ${e60.Zaxis.toExponential(1)})`);
// 4-8 integrals and the q profile against scipy
const s60 = T.surfaces(e60), m60 = T.summarize(e60, s60);
rel(s60.Atot, ref.area, 5e-3, "Solov'ev: plasma area equals the analytic integral");
rel(s60.Vtot, ref.vol, 5e-3, "Solov'ev: plasma volume equals the analytic integral");
rel(s60.perimeter, ref.perim, 2e-3, "Solov'ev: boundary length equals scipy's");
rel(m60.pAvg, ref.pavg, 1e-2, "Solov'ev: volume-averaged pressure equals the analytic integral");
for (const x of ['0.3', '0.6', '0.85']) { const k = s60.x.reduce((b, v, i) => (Math.abs(v - Number(x)) < Math.abs(s60.x[b] - Number(x)) ? i : b), 0); const qi = s60.q[k] + ((s60.q[Math.min(k + 1, 39)] - s60.q[Math.max(k - 1, 0)]) / (s60.x[Math.min(k + 1, 39)] - s60.x[Math.max(k - 1, 0)])) * (Number(x) - s60.x[k]); rel(qi, ref['q' + x], 1.5e-2, `Solov'ev: safety factor at psi_n = ${x} equals scipy's flux-surface integral`); }
// 9-11 circular large aspect ratio: cylinder limit
{ const sh = { R0: 10, a: 0.5, kappa: 1, delta: 0 }, eq = T.solveEquilibrium(T.millerBoundary(sh), { Ip: 1e6, B0: 2, R0: 10, prof: { alpha: 2, gamma: 0 }, beta0: 0, cells: 60 }), s = T.surfaces(eq), m = T.summarize(eq, s), qc = (2 * Math.PI * 0.25 * 2) / (4e-7 * Math.PI * 1e6 * 10);
  rel(s.q0, qc, 2e-2, 'circular, uniform current: q on the axis equals 2 pi a^2 B / (mu0 Ip R0)'); rel(s.q95, qc, 2e-2, 'circular, uniform current: q at the 95 % surface equals the cylinder value'); rel(m.li, 0.5, 2e-2, 'uniform current cylinder: internal inductance li = 1/2'); rel(m.kappa, 1, 1e-3, 'circular boundary has elongation 1'); }
// 12 peaked current has lower q on axis and higher at the edge (q rises outward) and q0 < q95 < qa
{ const eq = T.solveEquilibrium(T.millerBoundary({ R0: 3, a: 1, kappa: 1.5, delta: 0.3 }), { Ip: 2e6, B0: 3, R0: 3, prof: { alpha: 2, gamma: 2 }, beta0: 0.3, cells: 50 }), s = T.surfaces(eq); ok(s.q0 < s.q95 && s.q95 < s.qa && s.q0 > 0.3, `peaked current: q rises from ${s.q0.toFixed(2)} to ${s.q95.toFixed(2)} at 95 % and ${s.qa.toFixed(2)} at the edge`); ok(eq.converged, 'Picard iteration converged for a nonlinear profile'); }
// 13 poloidal beta targeting and the Shafranov shift
{ const sh = { R0: 3, a: 1, kappa: 1.4, delta: 0.3 }, o = { Ip: 2e6, B0: 3, R0: 3, prof: { alpha: 2, gamma: 1 }, cells: 40 }, p = T.millerBoundary(sh);
  const a = T.solveForBetaP(p, o, 0.3, sh), b = T.solveForBetaP(p, o, 1.0, sh);
  rel(a.sum.betaP, 0.3, 5e-3, 'beta_p target 0.3 is reached'); rel(b.sum.betaP, 1.0, 5e-3, 'beta_p target 1.0 is reached'); ok(b.sum.shift > a.sum.shift && a.sum.shift > 0, `Shafranov shift grows with beta_p (${a.sum.shift.toFixed(3)} then ${b.sum.shift.toFixed(3)} m)`);
  const c = T.solveForBetaP(p, o, 50, sh); ok(c.note.includes('largest poloidal beta'), 'a beta_p above the maximum gives a friendly note'); }
// 14 shapes: elongation and triangularity of the boundary come back
{ const sh = { R0: 1.67, a: 0.67, kappa: 1.8, delta: 0.45 }, eq = T.solveEquilibrium(T.millerBoundary(sh), { Ip: 1.5e6, B0: 2, R0: 1.67, prof: { alpha: 2, gamma: 1 }, beta0: 0.4, cells: 40 }), m = T.summarize(eq, T.surfaces(eq)); rel(m.kappa, 1.8, 5e-3, 'elongation of the boundary'); rel(m.delta, 0.45, 2e-2, 'triangularity of the boundary'); }
// 15 separate p'(psi) and FF'(psi) profiles and an up-down asymmetric Miller boundary
{ const old = JSON.parse(readFileSync(new URL('./tokamak-equilibrium-old.json', import.meta.url), 'utf8')), sep = JSON.parse(readFileSync(new URL('./tokamak-equilibrium-separate.ref.json', import.meta.url), 'utf8'));
  // 15a symmetric case reproduces the results of the version before this change (bit for bit), also when FF' is given explicitly with the same shape as p'
  for (const id of ['iter', 'negd', 'solovev']) { const p = T.PRESETS.find((q) => q.id === id), o = old[id], poly = T.millerBoundary(p.shape, 720);
    for (const explicit of [false, true]) { const prof = { alpha: p.alpha, gamma: p.gamma, ...(explicit ? { F: { alpha: p.alpha, gamma: p.gamma } } : {}) };
      const r = T.solveForBetaP(poly, { Ip: p.Ip * 1e6, B0: p.B0, R0: p.shape.R0, prof, cells: 40 }, p.betaP, p.shape); let sum = 0; for (const v of r.eq.psi) sum += v;
      const same = r.eq.beta0 === o.beta0 && r.eq.lambda === o.lambda && r.eq.psiAxis === o.psiAxis && r.eq.Raxis === o.Raxis && sum === o.psiSum && r.surf.q.every((v, i) => v === o.q[i]) && r.surf.jphi.every((v, i) => v === o.jphi[i]) && poly[3][0] === o.bnd0[0] && poly[400][1] === o.bnd1[1] && r.sum.q95 === o.summary.q95 && r.sum.li === o.summary.li && r.sum.betaN === o.summary.betaN;
      if (explicit) { const cl = (a, b) => Math.abs(a - b) <= 1e-12 * Math.abs(b); ok(cl(r.eq.lambda, o.lambda) && cl(r.eq.psiAxis, o.psiAxis) && cl(r.sum.q95, o.summary.q95) && cl(r.sum.li, o.summary.li) && cl(r.sum.betaN, o.summary.betaN), `symmetric ${id} with FF\u2032 given explicitly equal to p\u2032: results equal the earlier version to 1e-12 (the arithmetic is ordered differently, so not bit for bit)`); continue; }
      ok(same, `symmetric ${id}${explicit ? ' with FF′ given explicitly equal to p′' : ''}: lambda, psi, q, j, beta, li and boundary equal the earlier version bit for bit`); } }
  // 15b Solov'ev still exact with the two profiles given separately: p' = const (polynomial [1]) and FF' = const (power family gamma = 0)
  { const b0 = (c1 * R0 * R0) / (c1 * R0 * R0 + c2), eq = T.solveEquilibrium(poly, { Ip: ref.Ip, B0, R0, prof: { alpha: 2, gamma: 1, poly: [1], F: { alpha: 3, gamma: 0 } }, beta0: b0, cells: 60 });
    ok(psiErr(eq) < 5e-4, `Solov'ev with separate constant p' and FF' profiles: psi equals the analytic solution to ${psiErr(eq).toExponential(2)}`); rel(eq.lambda, c2 + c1 * R0 * R0, 5e-3, "Solov'ev with separate profiles: lambda equals c2 + c1 R0^2");
    const eq2 = T.solveEquilibrium(poly, { Ip: ref.Ip, B0, R0, prof: { alpha: 2, gamma: 0 }, beta0: b0, cells: 60 }); ok(Math.abs(eq.lambda / eq2.lambda - 1) < 1e-12 && Math.abs(eq.psiAxis / eq2.psiAxis - 1) < 1e-12, "constant polynomial gives the same solution as the gamma = 0 power family"); }
  // 15c asymmetric Miller boundary equals the formula: independent python points, exact symmetry when upper = lower, mirror image when halves are swapped
  { const sh = { R0: 1.7, a: 0.6, kappa: 1.75, delta: 0.45, kappaU: 1.6, kappaL: 1.9, deltaU: 0.3, deltaL: 0.6 }, b = T.millerBoundary(sh, 720); let w = 0;
    for (const [k, pt] of Object.entries(sep.A.pts)) w = Math.max(w, Math.abs(b[+k][0] - pt[0]), Math.abs(b[+k][1] - pt[1])); ok(w < 1e-12, `asymmetric Miller boundary points equal the python formula (worst gap ${w.toExponential(1)} m)`);
    const sym = T.millerBoundary({ R0: 1.7, a: 0.6, kappa: 1.6, delta: 0.3 }), sym2 = T.millerBoundary({ R0: 1.7, a: 0.6, kappa: 1.6, delta: 0.3, kappaU: 1.6, kappaL: 1.6, deltaU: 0.3, deltaL: 0.3 }); ok(sym.every((q, i) => q[0] === sym2[i][0] && q[1] === sym2[i][1]), 'explicit equal upper and lower values give exactly the symmetric boundary');
    const top = Math.max(...b.map((q) => q[1])), bot = Math.min(...b.map((q) => q[1])); rel(top, 1.6 * 0.6, 1e-4, 'upper height is kappaU a'); rel(-bot, 1.9 * 0.6, 1e-4, 'lower depth is kappaL a');
    const Rt = b.reduce((m, q) => (q[1] > m[1] ? q : m))[0], Rb = b.reduce((m, q) => (q[1] < m[1] ? q : m))[0]; rel((1.7 - Rt) / 0.6, 0.3, 2e-2, 'upper triangularity of the boundary is deltaU'); rel((1.7 - Rb) / 0.6, 0.6, 2e-2, 'lower triangularity of the boundary is deltaL');
    const mir = T.millerBoundary({ R0: 1.7, a: 0.6, kappa: 1.75, delta: 0.45, kappaU: 1.9, kappaL: 1.6, deltaU: 0.6, deltaL: 0.3 }), top2 = Math.max(...mir.map((q) => q[1])); rel(top2, 1.9 * 0.6, 1e-4, 'swapping the halves swaps upper and lower'); }
  // 15d separate shapes and the asymmetric boundary against the independent python solver (direct sparse solves; shock-free Picard loop)
  { const poly2 = T.millerBoundary({ R0: 1.7, a: 0.6, kappa: 1.75, delta: 0.45, kappaU: 1.6, kappaL: 1.9, deltaU: 0.3, deltaL: 0.6 }), prof = { alpha: 2, gamma: 1, poly: [1, -0.5, -0.3], F: { alpha: 1.5, gamma: 1.3 } };
    ok(T.profileError(prof) === '', 'the test profile passes the profile check');
    const eq = T.solveEquilibrium(poly2, { Ip: 1.2e6, B0: 2, R0: 1.7, prof, beta0: 0.45, cells: 40, tol: 1e-9, maxPicard: 60 }); let sum = 0; for (const v of eq.psi) sum += v;
    rel(eq.lambda, sep.A.lam, 2e-4, 'asymmetric boundary, p′ polynomial and FF′ power law: lambda equals the python solver'); rel(eq.psiAxis, sep.A.psi0, 2e-4, 'asymmetric: flux on the axis equals the python solver'); rel(sum, sep.A.psiSum, 2e-4, 'asymmetric: total flux over the grid equals the python solver'); ok(Math.abs(eq.Raxis - sep.A.Raxis) < 2e-3, `asymmetric: axis radius ${eq.Raxis.toFixed(4)} equals python's ${sep.A.Raxis.toFixed(4)}`); ok(eq.Zaxis < -1e-3, `asymmetric: the axis sits below the midplane toward the taller lower half (Z = ${eq.Zaxis.toFixed(4)})`);
    // the profile functions and their integrals (python scipy quad)
    for (const [x, [gp, gf]] of Object.entries(sep.A.g)) { rel(T.gOf(+x, prof), gp, 1e-12, `p′ shape at psi_n = ${x} equals python`); rel(T.gOf(+x, T.profF(prof)), gf, 1e-12, `FF′ shape at psi_n = ${x} equals python`); }
    for (const [x, v] of Object.entries(sep.A.p_tail)) rel(T.gTail(+x, prof), v, 1e-9, `integral of the p′ shape from ${x} to 1 equals scipy quad`); // (the power law (1 - x^1.5)^1.3 has a kink at x = 1, so Simpson's rule with 200 panels is good to about 1e-6; the polynomial is exact)
    for (const [x, v] of Object.entries(sep.A.f_tail)) rel(T.gTail(+x, T.profF(prof)), v, 1e-5, `integral of the FF′ shape from ${x} to 1 equals scipy quad`);
    const sm = T.summarize(eq, T.surfaces(eq)); rel(sm.kappaU, 1.6, 2e-3, 'summary: upper elongation found'); rel(sm.kappaL, 1.9, 2e-3, 'summary: lower elongation found'); rel(sm.deltaU, 0.3, 2e-2, 'summary: upper triangularity found'); rel(sm.deltaL, 0.6, 2e-2, 'summary: lower triangularity found'); }
  { const poly3 = T.millerBoundary({ R0: 1.67, a: 0.67, kappa: 1.6, delta: 0.35 }), eq = T.solveEquilibrium(poly3, { Ip: 1.5e6, B0: 2, R0: 1.67, prof: { alpha: 2, gamma: 2, F: { alpha: 2, gamma: 1, poly: [1, -0.4] } }, beta0: 0.8, cells: 40, tol: 1e-9, maxPicard: 60 }); let sum = 0; for (const v of eq.psi) sum += v;
    rel(eq.lambda, sep.B.lam, 2e-4, 'symmetric boundary, different p′ and FF′ shapes: lambda equals the python solver'); rel(eq.psiAxis, sep.B.psi0, 2e-4, 'different shapes: flux on the axis equals the python solver'); rel(sum, sep.B.psiSum, 2e-4, 'different shapes: total flux equals the python solver'); }
  // 15e the two profiles act independently: changing only FF' changes the toroidal-field function F but not the pressure profile shape, and vice versa
  { const poly3 = T.millerBoundary({ R0: 1.67, a: 0.67, kappa: 1.6, delta: 0.35 }), o = { Ip: 1.5e6, B0: 2, R0: 1.67, beta0: 0.5, cells: 30 }, a = T.solveEquilibrium(poly3, { ...o, prof: { alpha: 2, gamma: 1 } }), b = T.solveEquilibrium(poly3, { ...o, prof: { alpha: 2, gamma: 1, F: { alpha: 2, gamma: 3 } } }), c = T.solveEquilibrium(poly3, { ...o, prof: { alpha: 2, gamma: 3, F: { alpha: 2, gamma: 1 } } });
    const rp = (e) => T.pressureAt(e, 0.5) / T.pressureAt(e, 0), rf = (e) => (T.F2At(e, 0.5) - (2 * 1.67) ** 2 * 0 - (o.B0 * o.R0) ** 2) / (T.F2At(e, 0) - (o.B0 * o.R0) ** 2);
    rel(rp(b), rp(a), 1e-12, "changing only FF′ leaves the pressure profile p(psi_n) shape unchanged"); ok(Math.abs(rf(b) - rf(a)) > 0.05, 'changing only FF′ changes the F^2 profile shape'); rel(rf(c), rf(a), 1e-12, "changing only p′ leaves the F^2 profile shape unchanged"); ok(Math.abs(rp(c) - rp(a)) > 0.05, "changing only p′ changes the pressure profile shape"); }
  // 15f profile checks give friendly messages
  ok(T.profileError({ alpha: 2, gamma: 1, poly: [1, -2] }).includes('below 0') && T.profileError({ alpha: 2, gamma: 1, poly: [] }).includes('coefficients') && T.profileError({ alpha: 2, gamma: 1, F: { alpha: 20, gamma: 1 } }).includes('FF') && T.profileError({ alpha: 2, gamma: 1 }) === '', 'profile errors are friendly and valid profiles pass'); }
process.exit(fails ? 1 : 0);
