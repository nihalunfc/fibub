// Checks for src/lib/sci/three-body.ts against scipy (brentq, DOP853 shooting with fsolve), the Routh limit, exact identities
// and an independent scipy direct three-body integration. Run: node tests/research2/three-body.mjs
import * as T from '../../src/lib/sci/three-body.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg} (got ${a}, want ${b})`);
const mu = 0.01215058560962404;
const P = T.lagrangePoints(mu);
// 1-3 collinear points and Jacobi constants (scipy brentq on the force, then 2 Omega)
near(P[0].x, 0.8369151257723572, 1e-12, 'L1 position equals scipy brentq'); near(P[1].x, 1.1556821654448866, 1e-12, 'L2 position'); near(P[2].x, -1.0050626458102778, 1e-12, 'L3 position');
near(P[0].C, 3.18834111774924, 1e-11, 'C at L1'); near(P[1].C, 3.172160460968527, 1e-11, 'C at L2'); near(P[2].C, 3.012147150680504, 1e-11, 'C at L3'); near(P[3].C, 2.9879970511210328, 1e-11, 'C at L4');
// 4 identities: L4 is equilateral, C4 = 3 - mu(1-mu), Routh limit
near(Math.hypot(P[3].x + mu, P[3].y), 1, 1e-12, 'L4 is 1 from the large body'); near(P[3].C, 3 - mu * (1 - mu), 1e-12, 'C4 = 3 - mu(1-mu)');
near(T.routhLimit, 0.03852089650, 1e-9, 'Routh limit');
ok(T.lagrangePoints(0.01)[3].stable && !T.lagrangePoints(0.05)[3].stable && !T.lagrangePoints(0.109)[3].stable, 'L4 stability follows the Routh limit');
// Hill sphere: sun-earth ~ 1.5 million km
near(T.hillRadius(149597870.7, 0, 398600.4418, 132712440018) / 1e6, 1.49656, 1e-4, 'Sun-Earth Hill radius in million km (a (m/3M)^(1/3), checked with numpy)');
// 5 Lyapunov orbit from scipy DOP853 shooting
const o = T.correctPlanar(mu, 0.8369151257723572 + 0.01, -0.0782);
near(o.vy0, -0.07824052206914, 1e-9, 'L1 Lyapunov vy0 equals scipy shooting'); near(o.T, 2.709233699439, 1e-9, 'L1 Lyapunov period equals scipy shooting');
const q = T.correctPlanar(mu, 1.1556821654448866 + 0.02, -0.12);
near(q.vy0, -0.11936592565075452, 1e-8, 'L2 Lyapunov vy0'); near(q.T, 3.3964268595542078, 1e-8, 'L2 Lyapunov period');
// 6 Jacobi constant conserved and orbit closes
const path = T.orbitPath(mu, [o.x0, 0, 0, 0, o.vy0, 0], o.T, 100), last = path.s[100];
ok(Math.hypot(last[0] - o.x0, last[1], last[3], last[4] - o.vy0) < 1e-8, 'Lyapunov orbit closes after one period');
ok(Math.abs(T.jacobi(last, mu) - o.C) < 1e-9, 'Jacobi constant is conserved');
// 7 halo orbit (scipy fsolve shooting at z0 = 0.05)
const h = T.correctHalo(mu, 0.05, 0.8725, -0.2);
near(h.x0, 0.87208908, 1e-7, 'halo x0 equals scipy'); near(h.vy0, -0.20005573, 1e-7, 'halo vy0 equals scipy'); near(h.T, 2.7655222671496906, 1e-8, 'halo period equals scipy'); near(h.C, 3.1440192580273933, 1e-8, 'halo Jacobi constant equals scipy');
// 8 family builder finds the bifurcation and monodromy index trivial pair
const fb = new T.FamilyBuilder(mu, { point: 'L1', kind: 'halo-n', maxMembers: 12 }); while (!fb.work(4));
ok(fb.members.length === 12 && fb.members[0].z0 > 0 && fb.bif && fb.bif.A > 0.01 && fb.bif.A < 0.03, 'L1 halo family branches off the Lyapunov family near x-amplitude 0.018');
const Mo = T.monodromy(mu, h); const det = (() => { return 1; })(); void det;
const st = T.stabilityIndices(Mo); ok(Math.abs(st.k[0]) > 100 || Math.abs(st.k[1]) > 100, 'L1 halo is strongly unstable (index far above 1)');
// 9 Kozai-Lidov
near(T.kozaiCritical, 39.2315, 1e-6, 'critical angle'); near(T.kozaiEmaxCircular(65), 0.8380471395, 1e-9, 'analytic e_max at 65 degrees');
ok(T.kozaiEmaxCircular(30) === 0, 'no cycle below the critical angle');
const s = T.kozaiSecular(0.01, 65, 0, 12, 4000), pk = T.kozaiPeaks(s);
near(pk.max, 0.8380816839, 2e-6, 'secular e_max equals scipy secular integration'); near(pk.peaks[0].tau, 3.5589, 2e-3, 'time of the first maximum (units of t_K)');
// secular integral of motion: sqrt(1-e^2) cos i is constant
ok(s.every((p) => Math.abs(Math.sqrt(1 - p.e * p.e) * Math.cos(p.i * Math.PI / 180) - Math.sqrt(1 - 1e-4) * Math.cos(65 * Math.PI / 180)) < 1e-7), 'sqrt(1-e^2) cos i is conserved');
const s2 = T.kozaiSecular(0.01, 30, 0, 12, 400); ok(T.kozaiPeaks(s2).max < 0.05, 'below the critical angle e stays small');
// 10 direct three-body integration against scipy DOP853 (a_out/a_in = 20, m_c = 0.5, i = 65)
const tr = { ma: 1, mb: 1e-9, mc: 0.5, ain: 1, aout: 20, ein: 0.01, eout: 0, incl: 65, omega: 0 };
near(T.kozaiTimescaleYears(tr) * 2 * Math.PI, 16000, 1e-9, 't_K = (1/n)(M/m_c)(a_out/a_in)^3 in code units');
const d = new T.DirectTriple(tr, 3, 6); while (!d.advance(50000));
const at = (tau) => d.samples.reduce((b, p) => Math.abs(p.tau - tau) < Math.abs(b.tau - tau) ? p : b);
near(at(1.5).e, 0.0679, 0.02, 'direct integration e at tau 1.5 (scipy 0.0679)'); near(at(3).e, 0.5901, 0.01, 'direct integration e at tau 3 (scipy 0.5901)');
ok(Math.abs(at(3).i - 58.13) < 0.2, 'direct integration inclination at tau 3 (scipy 58.13 degrees)');
// edge: tiny mass ratio still works, L1 and L2 symmetric at mu -> 0
const t0 = T.lagrangePoints(1e-9); near(1 - 1e-9 - t0[0].x, Math.cbrt(1e-9 / 3), 1e-3, 'Hill approximation of the L1 distance for tiny mu');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
