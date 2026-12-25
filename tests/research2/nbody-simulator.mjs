// Checks for src/lib/sci/nbody-simulator.ts: Kepler period, symplectic energy bounds and convergence order, the figure-eight
// choreography, angular momentum, merging, and a comparison with scipy.integrate.solve_ivp (DOP853, rtol 1e-13).
import * as S from '../../src/lib/sci/nbody-simulator.ts';
import { rng } from '../../src/lib/sci/optimisation-solver.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const base = { softening: 0, merge: false, mergeRadius: 0, com: false, frames: 200, encounter: 0, tol: 1e-10 };

// ---- Kepler two-body period: Sun 1 Msun + planet 0.001 Msun, a = 1 AU, e = 0.3, P = sqrt(a^3 / (m1 + m2)) years
const G = S.G_AU, a = 1, e = 0.3, mu = G * 1.001;
const st = S.stateFromElements(mu, a, e, 0.2, 0.5, 1.0, 0.0);
const P = Math.sqrt(a ** 3 / 1.001);
const kep = { ...base, G, integrator: 'yoshida4', dt: P / 2000, tEnd: 3 * P, com: true, frames: 600,
  bodies: [{ name: 'Sun', m: 1, x: [0, 0, 0], v: [0, 0, 0] }, { name: 'P', m: 0.001, x: st.r, v: st.v, ref: 0 }] };
const R1 = S.simulate(kep);
{ // the planet returns to periapsis: the radius has its minimum at t = 0, P, 2P (interpolate the minima of r)
  const r = R1.pos.map((p) => Math.hypot(p[3] - p[0], p[4] - p[1], p[5] - p[2])); const mins = [];
  for (let k = 1; k < r.length - 1; k++) if (r[k] < r[k - 1] && r[k] <= r[k + 1]) { const y0 = r[k - 1], y1 = r[k], y2 = r[k + 1], d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2); mins.push(R1.t[k] + d * (R1.t[k + 1] - R1.t[k])); }
  yes(mins.length >= 2, `periapsis passages found (${mins.length})`); close((mins[1] - mins[0]) / P, 1, 2e-3, 'Kepler period from the simulation vs analytic (relative; frame-resolution limited)'); }
{ const k = R1.elements[0]; close(k.a[0], a, 1e-10, 'osculating a at t = 0 equals the typed a'); close(k.e[0], e, 1e-10, 'osculating e at t = 0'); close(k.a[k.a.length - 1] / a, 1, 1e-8, 'a is conserved by the 4th-order symplectic scheme'); close(k.e[k.e.length - 1], e, 1e-8, 'e is conserved'); }
{ const el = S.elementsFromState(mu, st.r, st.v); close(el.period / P, 1, 1e-12, 'period from elementsFromState (analytic 2π√(a³/μ))'); close(el.inc, 0.2, 1e-12, 'inclination round trip'); }

// ---- leapfrog: bounded energy error, order 2; Yoshida: order 4
const ecc = S.stateFromElements(G * (1 + 3e-6), 1, 0.5, 0, 0, 0, 0);
const circ = (integ, n) => S.simulate({ ...base, G, integrator: integ, dt: 1 / n, tEnd: 10, com: false, frames: 100, bodies: [{ name: 'Sun', m: 1, x: [0, 0, 0], v: [0, 0, 0] }, { name: 'E', m: 3e-6, x: ecc.r, v: ecc.v }] });
{ const r = circ('leapfrog', 400); const first = Math.max(...r.energyErr.slice(0, 50)), last = Math.max(...r.energyErr.slice(50)); yes(last < 1.5 * first + 1e-12 && Math.max(...r.energyErr) < 5e-3, `leapfrog energy error stays bounded (max ${Math.max(...r.energyErr).toExponential(2)}, no secular growth)`); }
{ const e1 = Math.max(...circ('leapfrog', 200).energyErr), e2 = Math.max(...circ('leapfrog', 400).energyErr); close(Math.log2(e1 / e2), 2, 0.3, 'leapfrog converges at second order (error ratio for half the step)'); }
{ const e1 = Math.max(...circ('yoshida4', 100).energyErr), e2 = Math.max(...circ('yoshida4', 200).energyErr); close(Math.log2(e1 / e2), 4, 0.5, 'Yoshida converges at fourth order'); }

// ---- figure-eight (Chenciner-Montgomery), period 6.32591398; scipy DOP853 rtol 1e-13 final state after one period
const v3 = [-0.93240737, -0.86473146, 0];
const fig8 = { ...base, G: 1, integrator: 'rk45', tol: 1e-12, dt: 0, tEnd: 6.32591398, com: false, frames: 100,
  bodies: [{ name: 'A', m: 1, x: [-0.97000436, 0.24308753, 0], v: [-v3[0] / 2, -v3[1] / 2, 0] }, { name: 'B', m: 1, x: [0.97000436, -0.24308753, 0], v: [-v3[0] / 2, -v3[1] / 2, 0] }, { name: 'C', m: 1, x: [0, 0, 0], v: v3 }] };
const F = S.simulate(fig8); const last = F.pos[F.pos.length - 1];
close(last[0], -0.9700043744835667, 1e-8, 'figure-eight: body A x after one period (scipy)'); close(last[1], 0.2430875155385945, 1e-8, 'figure-eight: body A y (scipy)'); close(last[3], 0.9700043444320823, 1e-8, 'figure-eight: body B x (scipy)');
close(Math.hypot(last[0] + 0.97000436, last[1] - 0.24308753), 0, 1e-6, 'figure-eight returns to its start after one period');
yes(F.energyErr[F.energyErr.length - 1] < 1e-9, `figure-eight RK45 energy error ${F.energyErr[F.energyErr.length - 1].toExponential(2)} at tolerance 1e-12`);
{ const y = S.simulate({ ...fig8, integrator: 'yoshida4', dt: 6.32591398 / 4000 }); const l = y.pos[y.pos.length - 1]; close(Math.hypot(l[0] + 0.97000436, l[1] - 0.24308753), 0, 2e-5, 'figure-eight with the symplectic scheme also returns'); }

// ---- Pythagorean (Burrau) problem at t = 8 against scipy
const bur = { ...base, G: 1, integrator: 'rk45', tol: 1e-12, dt: 0, tEnd: 8, frames: 40, bodies: [{ name: '3', m: 3, x: [1, 3, 0], v: [0, 0, 0] }, { name: '4', m: 4, x: [-2, -1, 0], v: [0, 0, 0] }, { name: '5', m: 5, x: [1, -1, 0], v: [0, 0, 0] }] };
{ const B = S.simulate(bur), p = B.pos[B.pos.length - 1]; const ref = [1.782279387247817, -1.3759385670530788, 0, -1.9517685265345674, 0.15895910438548413, 0, 0.49204718887897103, 0.698395856723489, 0];
  close(Math.max(...ref.map((v, i) => Math.abs(v - p[i]))), 0, 1e-7, 'Burrau problem at t = 8: all positions agree with scipy DOP853'); close(B.angErr[B.angErr.length - 1], 0, 1e-10, 'Burrau angular momentum (starts at 0; absolute error)'); }

// ---- angular momentum to rounding, linear momentum, centre of mass frame
{ const R = rng(3), bodies = Array.from({ length: 6 }, (_, i) => ({ name: 'b' + i, m: 0.5 + R.u(), x: [R.n(), R.n(), R.n()], v: [0.3 * R.n(), 0.3 * R.n(), 0.3 * R.n()] }));
  const r = S.simulate({ ...base, G: 1, integrator: 'leapfrog', dt: 0.001, tEnd: 1, com: true, softening: 0.1, bodies }); yes(Math.max(...r.angErr) < 1e-12, `leapfrog conserves angular momentum to rounding (max ${Math.max(...r.angErr).toExponential(1)})`);
  const v = r.vel[0]; let px = 0; bodies.forEach((b, i) => { px += b.m * v[3 * i]; }); close(px, 0, 1e-12, 'centre-of-mass frame: total momentum is zero'); }

// ---- softening: the force between two bodies is G m d / (d^2 + eps^2)^(3/2)
{ const sim = new S.Simulation({ ...base, G: 1, integrator: 'leapfrog', dt: 0.1, tEnd: 1, softening: 0.5, bodies: [{ name: 'a', m: 2, x: [0, 0, 0], v: [0, 0, 0] }, { name: 'b', m: 3, x: [1, 0, 0], v: [0, 0, 0] }] });
  close(sim.a[0], 3 * 1 / (1 + 0.25) ** 1.5, 1e-12, 'softened acceleration of body a'); close(sim.a[3], -2 * 1 / (1 + 0.25) ** 1.5, 1e-12, 'softened acceleration of body b (Newton\'s third law)'); }

// ---- merging conserves mass and momentum
{ const r = S.simulate({ ...base, G: 1, integrator: 'leapfrog', dt: 0.001, tEnd: 4, merge: true, mergeRadius: 0.2, bodies: [{ name: 'a', m: 1, x: [-1, 0, 0], v: [0.2, 0, 0] }, { name: 'b', m: 2, x: [1, 0.01, 0], v: [-0.2, 0, 0] }] });
  yes(r.merges.length === 1 && r.merges[0].into === 'b', 'two bodies on a collision course merge into the heavier one');
  const k = r.pos.length - 1, v = r.vel[k]; close(3 * v[3], 1 * 0.2 + 2 * -0.2, 1e-12, 'merged body carries the total momentum'); yes(r.alive[k][0] === 0 && r.alive[k][1] === 1, 'the absorbed body is marked gone');
  yes(Math.max(...r.energyErr) < 1e-2, 'energy removed by the merger is booked, so the error stays small'); }
// ---- close-encounter log, Plummer sphere generator, errors
{ const r = S.simulate({ ...base, G: 1, integrator: 'rk45', tol: 1e-10, dt: 0, tEnd: 4, encounter: 0.8, frames: 50, bodies: [{ name: 'a', m: 1, x: [0, 0, 0], v: [0, 0, 0] }, { name: 'b', m: 1e-3, x: [1, 0, 0], v: [0, 0.9, 0] }] });
  yes(r.encounters.length >= 1 && r.encounters[0].d < 0.8, `periapsis below the threshold is logged (${r.encounters.length} passes)`); }
{ const pl = S.plummer(300, rng(1).u); let M = 0; pl.forEach((b) => { M += b.m; }); close(M, 1, 1e-12, 'Plummer sphere has total mass 1');
  const med = pl.map((b) => Math.hypot(...b.x)).sort((x, y) => x - y)[150]; close(med, 1.305, 0.25, 'Plummer half-mass radius is about 1.305 a'); }
try { new S.Simulation({ ...base, G: 1, integrator: 'leapfrog', dt: 0.1, tEnd: 1, bodies: [] }); yes(false, 'no bodies throws'); } catch (er) { yes(/at least one body/.test(er.message), 'no bodies gives a plain message'); }
{ const b = S.parseBodies('name,m,x,y,z,vx,vy,vz,orbits\nSun, 1, 0,0,0, 0,0\n', (s) => parseFloat(s)); yes(typeof b === 'string' && /8 values/.test(b), 'a short line gives a plain message'); }
process.exit(fails ? 1 : 0);
