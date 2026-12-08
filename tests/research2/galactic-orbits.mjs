// Checks for src/lib/sci/galactic-orbits.ts against an independent Python version (numeric quadrature of the bulge density,
// finite-difference forces, SciPy DOP853 orbit), plus exact identities. Run: node tests/research2/galactic-orbits.mjs
import { readFileSync } from 'node:fs';
import * as G from '../../src/lib/sci/galactic-orbits.ts';
const ref = JSON.parse(readFileSync(new URL('./galactic-orbits.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${m}`); if (!c) fails++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${m} (got ${a}, want ${b})`);
const P = G.makePotential('mw14', 220, 8, 3, 0.28);
// 1 circular speeds against the numeric version
for (const [R, v] of ref.vc) near(P.vc(R), v, 2e-5, `mw14 circular speed at ${R} kpc`);
// 2 potential differences against numeric quadrature (potential zero point differs only by nothing: all parts vanish at infinity)
for (const [R, z, p] of ref.phi) near(P.phi(R, z), p, 2e-5, `mw14 potential at R=${R}, z=${z}`);
ok(Math.abs(P.vc(8) - 220) < 1e-9, 'vc(R0) = v0 exactly');
// 3 parts add up to v0^2 in the stated fractions
{ const f = P.parts.map((p) => p.vc2(8) / 220 ** 2); ok(Math.abs(f[0] - 0.05) < 1e-9 && Math.abs(f[1] - 0.6) < 1e-9 && Math.abs(f[2] - 0.35) < 1e-9, 'bulge, disc, halo contribute 5, 60, 35 % of v0^2'); }
// 4 epicycle frequencies
{ const e = G.epicycle(P, 8); near(e.Omega, ref.epi[0], 1e-6, 'Omega at R0'); near(e.kappa, ref.epi[1], 1e-5, 'kappa at R0'); near(e.nu, ref.epi[2], 1e-5, 'nu at R0'); }
// 5 orbit against SciPy DOP853 (0.5 kpc/(km/s) = 0.489 Gyr)
{ const o = G.integrate(P, ref.orbit.y0, ref.orbit.T), n = o.t.length - 1, y = [o.x[n], o.y[n], o.z[n], o.vx[n], o.vy[n], o.vz[n]];
  const d = Math.max(...y.map((v, i) => Math.abs(v - ref.orbit.yT[i]) / (i < 3 ? 1 : 100)));
  ok(d < 2e-5, `orbit end state equals SciPy DOP853 (worst scaled difference ${d.toExponential(1)})`);
  const s = G.summarise(o); ok(s.maxdE < 1e-9 && s.maxdLz < 1e-9, `energy and Lz conserved to ${s.maxdE.toExponential(1)}, ${s.maxdLz.toExponential(1)}`); }
// 6 planar action from the potential against the area enclosed by the integrated orbit
{ const y0 = ref.planar.y0, a = G.actions(P, y0); near(a.JR, ref.planar.JR, 2e-3, 'planar radial action (integral over turning points) equals the orbit loop integral'); ok(a.Jz === 0, 'planar orbit has zero vertical action'); }
// 7 sky to Galactocentric
{ const [l, b, d, v, pl, pb] = ref.sky.in, s = G.skyToGalactocentric({ l, b, d, vlos: v, pml: pl, pmb: pb }, { R0: 8, z0: 0.0208, U: 11.1, V: 12.24, W: 7.25, v0: 220 });
  ok(Math.max(...s.map((x, i) => Math.abs(x - ref.sky.out[i]))) < 1e-9, 'sky position and motion to Galactocentric equals the numpy vectors'); }
// 8 exact identities
{ const K = G.makePotential('kepler', 100, 8, 1); near(K.vc(2), 100 * Math.sqrt(8 / 2), 1e-12, 'point mass: vc proportional to 1/sqrt(R)'); const e = G.epicycle(K, 5); near(e.kappa / e.Omega, 1, 1e-5, 'point mass: kappa = Omega');
  const L = G.makePotential('log', 200, 8, 0, 1); const el = G.epicycle(L, 6); near(el.kappa / el.Omega, Math.SQRT2, 1e-5, 'flat rotation curve: kappa = sqrt(2) Omega'); }
{ const H = G.makePotential('plummer', 150, 8, 4); const e = G.epicycle(H, 3); near(e.nu, Math.sqrt(-(H.force(3, 1e-3)[1] - H.force(3, -1e-3)[1]) / 2e-3), 1e-9, 'nu from the force gradient'); }
// 9 edge cases
{ const o = G.integrate(P, [8, 0, 0, 0, 0, 0], 1); ok(Number.isFinite(o.x[o.x.length - 1]), 'a star at rest still integrates (plunges through the centre) without NaN'); }
ok(G.guidingRadius(P, 0) === 0 && Math.abs(G.guidingRadius(P, 8 * 220) - 8) < 1e-6, 'guiding radius of the circular orbit is R0');
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
