// Checks for src/lib/sci/kerr-orbits.ts against SciPy: Carter constants from fsolve, orbit frequencies from long DOP853
// integrations of the Mino-time geodesic equations, ISCO / photon / marginally bound radii by root finding, plus the
// Schwarzschild limit (exact elliptic-integral advance from phgr.ts), the Kerr circular-orbit limit and the mass-shell condition.
// Run: node tests/research2/kerr-orbits.mjs
import { readFileSync } from 'node:fs';
import * as K from '../../src/lib/sci/kerr-orbits.ts';
import { bound } from '../../src/lib/sci/phgr.ts';
const ref = JSON.parse(readFileSync(new URL('./kerr-orbits.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1e-3, Math.abs(b)), `${m} (got ${a}, want ${b})`);
// 1 key radii against root finding
for (const [a, pro, ret] of ref.isco) { near(K.isco(a, 1), pro, 1e-9, `ISCO a=${a} prograde`); near(K.isco(a, -1), ret, 1e-9, `ISCO a=${a} retrograde`); }
for (const [a, pro, ret] of ref.photon) { near(K.photonOrbit(a, 1), pro, 1e-9, `photon orbit a=${a} prograde`); near(K.photonOrbit(a, -1), ret, 1e-9, `photon orbit a=${a} retrograde`); }
for (const [a, pro, ret] of ref.mb) { near(K.marginallyBound(a, 1), pro, 1e-8, `marginally bound a=${a} prograde`); near(K.marginallyBound(a, -1), ret, 1e-8, `marginally bound a=${a} retrograde`); }
near(K.isco(1, 1), 1, 1e-9, 'extreme Kerr: prograde ISCO sits at the horizon r = M');
near(K.horizon(0.6), 1.8, 1e-12, 'horizon of a = 0.6 is 1 + sqrt(1 - 0.36) = 1.8');
near(1 - K.circular(6 + 1e-12, 0).E, 1 - Math.sqrt(8 / 9), 1e-9, 'Schwarzschild ISCO efficiency 5.72 %');
const Q0 = (c) => c.Q < 1e-9;
// 2 constants and frequencies of bound orbits against long numerical integrations
for (const c of ref.cases) {
  const [a, rp, ra, inc] = c.in, k = K.constantsFor(a, rp, ra, inc);
  near(k.E, c.E, 1e-10, `E for a=${a}, r ${rp}-${ra}, inclination ${inc}`); near(k.Lz, c.Lz, 1e-8, `Lz (a=${a}, inc ${inc})`); near(k.Q, c.Q, 1e-8, `Carter Q (a=${a}, inc ${inc})`);
  const o = K.describe(k), inc0 = Q0(c);
  near(o.Or, c.Or, inc0 ? 1e-9 : 2e-5, `radial frequency (a=${a}, inc ${inc})`);
  near(o.Oph, c.Oph, a === 0.9 ? 1e-9 : 4e-3, `azimuthal frequency (a=${a}, inc ${inc})`);
  if (c.Oth) near(o.Oth, c.Oth, 4e-3, `polar frequency (a=${a}, inc ${inc})`);
}
// 3 Schwarzschild limit: advance equals the exact elliptic-integral value; frequencies Oth = Oph
{ const k = K.constantsFor(0, 10, 30, 0), o = K.describe(k), b = bound(10, 30);
  near(k.E, b.E, 1e-12, 'a = 0: E equals the Schwarzschild value'); near(k.Lz, b.L, 1e-12, 'a = 0: L equals the Schwarzschild value');
  near(o.periapsis + o.nodal, b.precession, 1e-10, 'a = 0: periapsis advance equals the exact Schwarzschild 105.84 degrees');
  near(o.Oth, o.Oph, 1e-12, 'a = 0: polar and azimuthal frequencies agree (spherical symmetry)'); }
// 4 circular limit: e -> 0 matches the closed-form epicyclic frequencies
for (const [a, r, s] of [[0.9, 10, 1], [0.5, 8, 1], [0.9, 12, -1]]) {
  const inc = s > 0 ? 0 : 180, k = K.constantsFor(a, r, r, inc), o = K.describe(k), c = K.circular(r, a, s);
  near(k.E, c.E, 1e-9, `circular E (a=${a}, r=${r}, s=${s})`); near(o.Or, c.kappa, 1e-8, 'radial epicyclic frequency kappa'); near(o.Oth, c.nu, 1e-8, 'vertical epicyclic frequency nu'); near(Math.abs(o.Oph), c.Omega, 1e-8, 'orbital frequency Omega');
}
// 5 mass-shell condition g^{ab} p_a p_b = -1 at periapsis on the equator for an inclined orbit
{ const k = K.constantsFor(0.7, 12, 40, 60), { a, E, Lz, Q } = k, r = 12, S = r * r, D = r * r - 2 * r + a * a, A = (r * r + a * a) ** 2 - a * a * D;
  const gtt = -A / (S * D), gtp = -2 * a * r / (S * D), gpp = (D - a * a) / (S * D);
  near(gtt * E * E - 2 * gtp * E * Lz + gpp * Lz * Lz + Q / S, -1, 1e-12, 'four-momentum is normalised (mass shell) at periapsis'); }
// 6 traced orbit: ends at the predicted azimuth, stays on the constants
{ const k = K.constantsFor(0.9, 10, 30, 0), o = K.describe(k), t = K.trace(k, 2), n = t.ph.length - 1;
  near(t.ph[n], 2 * o.Yph * 2 * Math.PI / o.Yr, 1e-8, 'traced azimuth after two radial periods equals 2 * 2 pi * Oph / Or');
  near(t.t[n], 2 * o.Tr, 1e-8, 'traced coordinate time equals two radial periods');
  ok(Math.max(...t.r) < 30 + 1e-6 && Math.min(...t.r) > 10 - 1e-6, 'traced radius stays between the turning points'); }
{ const k = K.constantsFor(0.7, 12, 40, 60), t = K.trace(k, 3), o = K.describe(k); ok(Math.min(...t.th) > o.thetaMin - 1e-6 && Math.min(...t.th) < o.thetaMin + 1e-3, 'inclined orbit reaches its turning latitude and no further'); }
// 7 frame dragging
near(K.frameDragging(0.9, 10), 2 * 0.9 * 10 / ((100 + 0.81) ** 2 - 0.81 * (100 - 20 + 0.81)), 1e-14, 'frame dragging rate on the equator');
near(K.frameDragging(0.5, 1e4), 2 * 0.5 / 1e12, 1e-3, 'frame dragging far away tends to 2J/r^3');
// 8 edge cases
ok(K.constantsFor(0, 4, 30, 0) === null || !K.describe(K.constantsFor(0, 4, 30, 0)).ok, 'a periapsis inside the separatrix is refused (plunge)');
ok(K.circular(2, 0.5, 1) === null, 'no circular orbit inside the photon orbit');
ok(!K.circular(K.isco(0.9, 1) - 0.3, 0.9, 1).stable, 'circular orbit just inside the ISCO is unstable');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
