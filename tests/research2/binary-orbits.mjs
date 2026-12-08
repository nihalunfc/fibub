// Checks for src/lib/sci/binary-orbits.ts. Positions are compared with an independent rotation-matrix calculation
// (numpy + scipy brentq on Kepler's equation, binary-orbits.ref.json); the fit is compared with scipy.optimize.least_squares
// on the same simulated data (binary-orbits.fit.json). Run with `node tests/research2/binary-orbits.mjs`.
import { readFileSync } from 'node:fs';
import * as B from '../../src/lib/sci/binary-orbits.ts';
const REF = JSON.parse(readFileSync(new URL('./binary-orbits.ref.json', import.meta.url), 'utf8'));
const FIT = JSON.parse(readFileSync(new URL('./binary-orbits.fit.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
// 1-4 position from Thiele-Innes vs rotation matrices
for (const r of REF) {
  const [a, i, Om, w, e, P, T] = r.el, ti = B.thieleInnes(a, i, Om, w), p = B.position(ti, e, P, T, r.t);
  near(p.X, r.X, 1e-9, `X (north) for e=${e}`); near(p.Y, r.Y, 1e-9, `Y (east) for e=${e}`);
  const g = B.rvShape(e, w, P, T, r.t); ok(Math.sign(g) === Math.sign(r.dz) || Math.abs(g) < 1e-6, `radial-velocity sign follows the line-of-sight motion (e=${e})`);
}
// 5 Campbell elements round trip (both branches of the node ambiguity)
for (const [a, i, Om, w] of [[0.8, 60, 40, 110], [1.2, 130, 200, 30], [0.5, 20, 75, 250], [2, 89, 359, 1]]) {
  const c = B.campbell(B.thieleInnes(a, i, Om, w)), t0 = B.thieleInnes(a, i, Om, w), t1 = B.thieleInnes(c.a, c.i, c.Om, c.w);
  near(c.a, a, 1e-9, 'a from Thiele-Innes'); near(c.i, i, 1e-7, 'i from Thiele-Innes');
  ok(Math.abs(t0.A - t1.A) + Math.abs(t0.B - t1.B) + Math.abs(t0.F - t1.F) + Math.abs(t0.G - t1.G) < 1e-9 && c.Om >= 0 && c.Om < 180, `Omega/omega branch reproduces the same orbit (${Om}, ${w})`);
}
// 6 fit vs scipy
{
  const data = FIT.data.map(([t, rho, theta, sRho, sTheta]) => ({ t, rho, theta, sRho, sTheta }));
  const f = B.fitBinary(data);
  ok(f.chi2 <= FIT.chi2 * 1.001 + 1e-6, `chi-squared ${f.chi2.toFixed(4)} is as low as scipy's ${FIT.chi2.toFixed(4)}`);
  near(f.dof, 14 * 2 - 7, 0, 'degrees of freedom');
  near(f.el.P, FIT.truth[5], 5 * f.err.P, 'period within 5 sigma of the truth');
  near(f.el.e, FIT.truth[4], 5 * f.err.e, 'eccentricity within 5 sigma of the truth');
  near(f.el.a, FIT.truth[0], 5 * f.err.a, 'semi-major axis within 5 sigma of the truth');
  ok(f.redChi2 > 0.3 && f.redChi2 < 2.5, `reduced chi-squared ${f.redChi2.toFixed(2)} is near 1`);
  // masses with a parallax: Kepler's third law
  const g = B.fitBinary(data, { plx: 50, plxErr: 0.5 });
  near(g.mass.total, (g.el.a / 0.05) ** 3 / g.el.P ** 2, 1e-9, 'dynamical mass = (a/parallax)^3 / P^2');
  ok(g.mass.err > 0 && g.mass.err / g.mass.total > 0.03, 'mass error includes the parallax term (3 x 1 %)');
}
// 7 noise-free recovery with radial velocities decides the node branch
{
  const el = { a: 0.8, i: 60, Om: 220, w: 110, e: 0.5, P: 45, T: 1990 };
  const ts = Array.from({ length: 12 }, (_, k) => 1985 + k * 3.7), rvT = Array.from({ length: 10 }, (_, k) => 1986 + k * 4.1);
  const sim = B.simulate(el, ts, 1e-4, 0.01, 3, rvT, 4.2, 12, 0.01);
  const f = B.fitBinary(sim.astrometry, { rv: sim.rv });
  near(f.el.P, 45, 0.05, 'noise-free period with RV'); near(f.el.Om, 220, 0.5, 'RV resolves Omega to the 180-degree branch'); near(f.el.w, 110, 0.5, 'omega with RV');
  near(f.K1, 4.2, 0.05, 'K1');
  const f0 = B.fitBinary(sim.astrometry); ok(f0.el.Om < 180, 'without RV Omega is reported below 180');
}
// 8 edge cases
{ let m = ''; try { B.fitBinary([{ t: 1, rho: 1, theta: 1 }, { t: 2, rho: 1, theta: 2 }]); } catch (e) { m = e.message; } ok(m.includes('at least 4'), 'too few epochs gives a clear message'); }
near(B.orbitalParallax(0.8, 60, 45, 0.5, 5), B.orbitalParallax(0.8, 60, 45, 0.5, 5), 0, 'orbital parallax is finite'); ok(Number.isFinite(B.orbitalParallax(0.8, 60, 45, 0.5, 5)), 'orbital parallax finite');
near(B.massSun(1, 1), 1, 1e-12, 'a=1 AU, P=1 yr is one solar mass');
near(B.toYears(2451545, 'jd'), 2000, 1e-9, 'JD 2451545 is 2000.0');
process.exit(fails ? 1 : 0);
