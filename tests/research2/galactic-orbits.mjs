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
// ---- batch 7: gala MilkyWayPotential preset, moving LMC, orbit Monte Carlo.
// Reference: galactic-orbits-b7.ref.json, written by an independent numpy/scipy script (own formulas for the Miyamoto-Nagai disc, two
// Hernquist spheres and NFW halo with the gala parameters, finite-difference forces, DOP853). The same circular speeds and potentials
// were also read from the gala package itself (gala 1.13, MilkyWayPotential(): vc(8) = 231.761, vc(8.122) = 231.516 km/s, Phi(8,0,0.02) = -157180.854).
const b7 = JSON.parse(readFileSync(new URL('./galactic-orbits-b7.ref.json', import.meta.url), 'utf8'));
const GP = G.makePotential('gala', 999, 8, 1);
for (const [R, v] of b7.vc) near(GP.vc(R), v, 2e-6, `gala preset circular speed at ${R} kpc (python)`);
for (const [R, z, p] of b7.phi) near(GP.phi(R, z), p, 1e-9, `gala preset potential at R=${R}, z=${z} (python)`);
near(GP.phi(8, 0.02), -157180.85366644227, 1e-9, 'gala preset potential equals the value printed by the gala package');
near(GP.vc(8), 231.76143310953015, 1e-9, 'gala preset circular speed at 8 kpc equals the gala package (231.76 km/s)');
ok(GP.vc(8.122) > 220 && GP.vc(8.122) < 235 && Math.abs(GP.v0 - GP.vc(8)) < 1e-12, 'gala preset: circular speed at R0 is about 230 km/s and v0 follows from the masses');
{ const o = G.integrate(GP, b7.orbit.s0, b7.orbit.T / G.GYR_PER_UNIT), n = o.t.length - 1, y = [o.x[n], o.y[n], o.z[n], o.vx[n], o.vy[n], o.vz[n]], d = Math.max(...y.map((v, i) => Math.abs(v - b7.orbit.end[i]) / (i < 3 ? 1 : 100)));
  ok(d < 1e-5, `gala preset orbit end state equals python DOP853 (worst scaled difference ${d.toExponential(1)})`);
  const m = G.summarise(o); ok(m.maxdE < 1e-9 && m.maxdLz < 1e-9, `gala preset conserves energy to ${m.maxdE.toExponential(1)} and L_z to ${m.maxdLz.toExponential(1)}`); }
// LMC: star and LMC together; backwards runs, Hernquist and Plummer, with and without the reflex pull of the Milky Way centre
for (const c of b7.lmc) {
  const L = { ...G.LMC_DEFAULT, profile: c.prof, reflex: c.reflex }, o = G.integrateLmc(GP, c.s0, c.T / G.GYR_PER_UNIT, L), n = o.t.length - 1;
  const y = [o.x[n], o.y[n], o.z[n], o.vx[n], o.vy[n], o.vz[n], o.lx[n], o.ly[n], o.lz[n]], d = Math.max(...y.map((v, i) => Math.abs(v - c.end[i]) / (i % 6 < 3 ? 1 : 100)));
  ok(d < 2e-4, `star + moving LMC (${c.prof}, reflex ${c.reflex}, ${c.T} Gyr) end state equals python DOP853 (worst scaled difference ${d.toExponential(1)})`);
}
{ const o0 = G.integrate(GP, [8, 0.5, 1.5, -30, 200, 40], -1 / G.GYR_PER_UNIT), L0 = { ...G.LMC_DEFAULT, mass: 1e-6 }, o1 = G.integrateLmc(GP, [8, 0.5, 1.5, -30, 200, 40], -1 / G.GYR_PER_UNIT, L0), n0 = o0.t.length - 1, n1 = o1.t.length - 1;
  ok(Math.abs(o0.x[n0] - o1.x[n1]) + Math.abs(o0.vy[n0] - o1.vy[n1]) < 1e-6, 'a massless LMC leaves the orbit unchanged'); }
{ const o = G.integrateLmc(GP, [8, 0.5, 1.5, -30, 200, 40], -1 / G.GYR_PER_UNIT, G.LMC_DEFAULT), o0 = G.integrate(GP, [8, 0.5, 1.5, -30, 200, 40], -1 / G.GYR_PER_UNIT), k = o.t.length - 1, k0 = o0.t.length - 1;
  ok(Math.hypot(o.x[k] - o0.x[k0], o.y[k] - o0.y[k0], o.z[k] - o0.z[k0]) > 0.01, 'a 1.5e11 Msun LMC does change the orbit of a star'); }
// percentiles equal numpy.percentile; fixed seed repeats; zero errors give identical draws
{ const x = b7.pct.x.slice().sort((a, b) => a - b); b7.pct.p.forEach((p, i) => near(G.percentile(x, p), b7.pct.v[i], 1e-12, `percentile ${p} equals numpy`)); }
{ const r1 = G.makeRng(7), r2 = G.makeRng(7); ok(r1() === r2() && r1() === r2(), 'the seeded generator repeats'); const r = G.makeRng(3); let s = 0, s2 = 0; const N = 20000; for (let i = 0; i < N; i++) { const g = G.gauss(r); s += g; s2 += g * g; } ok(Math.abs(s / N) < 0.03 && Math.abs(s2 / N - 1) < 0.04, 'Gaussian draws have mean 0 and variance 1'); }
{ const st = { l: 75, b: 12, d: 2.5, vlos: -40, pml: 3.1, pmb: -1.7 }, r = G.makeRng(1), z = G.drawStar(st, { d: 0, vlos: 0, pml: 0, pmb: 0 }, r); ok(z.d === 2.5 && z.vlos === -40 && z.pml === 3.1, 'zero errors give the nominal star'); }
{ const m = b7.mc, MP = G.makePotential('gala', 999, m.R0, 1), st = { l: m.star[0], b: m.star[1], d: m.star[2], vlos: m.star[3], pml: m.star[4], pmb: m.star[5] }, sun = { R0: m.R0, z0: 0.0208, U: 11.1, V: 12.24, W: 7.25, v0: MP.v0 };
  near(MP.v0, m.v0, 1e-6, 'Monte Carlo test: v0 of the preset equals python');
  const nom = G.orbitStats(MP, G.skyToGalactocentric(st, sun), m.T); [nom.rperi, nom.rapo, nom.e, nom.zmax].forEach((v, i) => near(v, m.nominal[i], 2e-3, `nominal orbit statistic ${['peri', 'apo', 'e', 'zmax'][i]} equals python`));
  const N = 200, mc = G.orbitMonteCarlo(MP, st, sun, { d: m.err[0], vlos: m.err[1], pml: m.err[2], pmb: m.err[3] }, N, m.T, 5), keys = ['rperi', 'rapo', 'e', 'zmax'];
  keys.forEach((k, i) => { const s = G.summariseSamples(mc[k]), se = 4 * m.sd[i] / Math.sqrt(N) + 4 * m.sd[i] / Math.sqrt(m.N);
    ok(Math.abs(s.median - m.median[i]) < se, `Monte Carlo ${k}: median ${s.median.toFixed(4)} vs python ${m.median[i].toFixed(4)} (allowed ${se.toFixed(4)})`);
    ok(Math.abs(s.sd - m.sd[i]) < 0.3 * m.sd[i] + 1e-9, `Monte Carlo ${k}: spread ${s.sd.toFixed(4)} vs python ${m.sd[i].toFixed(4)}`); });
  const again = G.orbitMonteCarlo(MP, st, sun, { d: m.err[0], vlos: m.err[1], pml: m.err[2], pmb: m.err[3] }, 5, m.T, 5); ok(again.rperi.every((v, i) => v === mc.rperi[i]), 'same seed repeats the same samples'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
