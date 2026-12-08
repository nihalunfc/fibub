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
process.exit(fails ? 1 : 0);
