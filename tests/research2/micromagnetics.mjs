// Checks for src/lib/sci/micromagnetics.ts: demagnetising factors against scipy's Osborn integral, the Stoner-Wohlfarth switching field against a
// brute-force scan and the exact astroid, FMR frequencies against sympy Smit-Beljers (spherical angles, scipy minimisation) and the Kittel formulas,
// LLG dynamics against scipy solve_ivp (DOP853), the small-angle ring frequency, and the Bloch wall against scipy solve_bvp.
// Run: node tests/research2/micromagnetics.mjs
import { readFileSync } from 'node:fs';
import * as M from '../../src/lib/sci/micromagnetics.ts';
const ref = JSON.parse(readFileSync(new URL('./micromagnetics.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-300), `${msg} (got ${a}, want ${b}, rel tol ${tol})`);
// 1-3 demag
for (const [k, v] of Object.entries(ref.demag)) { const [a, b, c] = k.split(',').map(Number), N = M.demagEllipsoid(a, b, c); N.forEach((x, i) => rel(x, v[i], 1e-4, `demag factors of the ellipsoid ${k}, N${'xyz'[i]} equal scipy's Osborn integral`)); }
{ const N = M.demagSpheroid(3), e = M.demagEllipsoid(1, 1, 3); rel(N[2], e[2], 1e-4, 'closed-form prolate spheroid Nz equals the integral'); const o = M.demagSpheroid(1 / 3), eo = M.demagEllipsoid(3, 3, 1); rel(o[2], eo[2], 1e-4, 'closed-form oblate spheroid Nz equals the integral'); rel(M.demagSpheroid(1)[2], 1 / 3, 1e-12, 'a sphere has N = 1/3'); }
// 4 Stoner-Wohlfarth
for (const d of ['0', '20', '45', '70']) { const psi = (Number(d) * Math.PI) / 180; rel(M.swSwitching(psi), ref.sw[d], d === '0' ? 5e-4 : 1e-6, `SW switching field at ${d} degrees equals the brute-force scan`); }
{ const l = M.swLoop(0, 1.6, 800); rel(l.hc, 1, 1e-2, 'SW loop at 0 degrees: coercive field = H_K'); rel(l.mr, 1, 1e-9, 'SW loop at 0 degrees: square, remanence 1'); }
{ const l = M.swLoop(Math.PI / 4, 1.2, 600); rel(l.hSwitch, 0.5, 2e-2, 'SW loop at 45 degrees: switches at H_K / 2'); rel(l.mr, Math.SQRT1_2, 1e-6, 'SW loop at 45 degrees: remanence cos 45'); rel(l.hc, 0.5, 2e-2, 'SW loop at 45 degrees: coercivity equals the switching field'); }
{ const l = M.swLoop((80 * Math.PI) / 180, 1.5, 600); rel(l.hc, 0.5 * Math.sin((20 * Math.PI) / 180), 2e-2, `SW loop at 80 degrees: coercivity is where m crosses the hard direction, h = sin(20 deg) / 2, below the switching field ${M.swSwitching((80 * Math.PI) / 180).toFixed(3)}`); }
{ const a = M.swAstroid(8); ok(a.hpar.every((x, i) => Math.abs(Math.abs(x) ** (2 / 3) + Math.abs(a.hperp[i]) ** (2 / 3) - 1) < 1e-12), 'astroid points satisfy |h_par|^(2/3) + |h_perp|^(2/3) = 1'); ok(M.swStates(0.2, 0.2) === 2 && M.swStates(0.8, 0.8) === 1, 'two stable states inside the astroid, one outside'); }
// 5 FMR against sympy Smit-Beljers
const cs = [[8e5, 1e5], [1.4e6, 4.1e5], [1.1e6, 0], [1e6, 2e5], [1.2e5, 0]];
ref.sb.forEach((r, i) => { const c = { Ms: r.Ms, K1: r.K1, N: r.N, alpha: 0 }, res = M.resonance(c, r.H); rel(res.f, r.f, 2e-6, `FMR case ${i + 1}: frequency equals sympy Smit-Beljers (${(r.f / 1e9).toFixed(3)} GHz)`); const d = res.m0.reduce((s, v, k) => s + (v - r.m[k]) ** 2, 0); ok(d < 1e-10, `FMR case ${i + 1}: equilibrium direction equals scipy's minimiser`); });
void cs;
// 6 Kittel formulas
{ const Ms = 8e5, B = 0.1, mu0Ms = M.MU0 * Ms, thin = { Ms, K1: 0, N: [0, 1, 0], alpha: 0 };
  rel(M.resonance(thin, [B / M.MU0, 0, 0]).f, M.kittel.filmInPlane(B, mu0Ms), 1e-9, 'thin film in plane: general solver equals f = gamma/2pi sqrt(B (B + mu0 Ms))');
  const perp = { Ms, K1: 0, N: [0, 0, 1], alpha: 0 }; rel(M.resonance(perp, [0, 0, 1.5 / M.MU0]).f, M.kittel.filmPerpendicular(1.5, mu0Ms), 1e-9, 'thin film, field along the normal: f = gamma/2pi (B - mu0 Ms)');
  const sph = { Ms, K1: 0, N: [1 / 3, 1 / 3, 1 / 3], alpha: 0 }; rel(M.resonance(sph, [0, 0, 0.3 / M.MU0]).f, M.kittel.sphere(0.3), 1e-9, 'sphere: f = gamma B / 2pi (Larmor)');
  const bres = M.resonanceField(thin, 9.5e9, Math.PI / 2, 2); rel(M.kittel.filmInPlane(bres, mu0Ms), 9.5e9, 1e-6, `resonance field at 9.5 GHz found (${(bres * 1000).toFixed(2)} mT)`); }
// 7 uniaxial: along the easy axis f = gamma (B + mu0 H_K)/2pi  (Ms, K1 only)
{ const Ms = 1e6, K1 = 3e5, hk = (2 * K1) / (M.MU0 * Ms), B = 0.2; rel(M.resonance({ Ms, K1, N: [0, 0, 0], alpha: 0 }, [0, 0, B / M.MU0]).f, (M.GAMMA / (2 * Math.PI)) * (B + M.MU0 * hk), 1e-9, 'uniaxial crystal, field along the easy axis: f = gamma (B + mu0 H_K) / 2pi'); }
// 8 linewidth
rel(M.linewidthFWHM(10e9, 0.01), (2 * 0.01 * 2 * Math.PI * 10e9) / M.GAMMA, 1e-12, 'Gilbert linewidth 2 alpha omega / gamma'); rel(M.linewidthPP(10e9, 0.01) * Math.sqrt(3), M.linewidthFWHM(10e9, 0.01), 1e-12, 'peak-to-peak linewidth is FWHM / sqrt 3');
// 9 LLG against scipy
for (const key of ['llg', 'llg2']) { const r = ref[key], c = { Ms: r.Ms, K1: r.K1, N: r.N, alpha: r.alpha };
  r.ts.forEach((t, i) => { const tr = M.simulateLLG([0, 0, 1], c, r.H, t, 10, 2e-14), m = tr.m[tr.m.length - 1], d = Math.hypot(m[0] - r.m[i][0], m[1] - r.m[i][1], m[2] - r.m[i][2]); ok(d < 2e-4, `${key}: m at t = ${(t * 1e9).toFixed(1)} ns equals scipy DOP853 to ${d.toExponential(1)}`); }); }
// 10 switching time and energy: damping lowers the energy; field above the SW switching field switches
{ const Ms = 1e6, K1 = 2e5, hk = (2 * K1) / (M.MU0 * Ms), psi = (170 * Math.PI) / 180, mk = (h) => [h * hk * Math.sin(psi), 0, h * hk * Math.cos(psi)], c = { Ms, K1, N: [0, 0, 0], alpha: 0.1 };
  const sw = M.swSwitching(Math.PI - psi), tr1 = M.simulateLLG([0, 0, 1], c, mk(1.2 * sw), 5e-9, 400), tr2 = M.simulateLLG([0, 0, 1], c, mk(0.8 * sw), 5e-9, 400);
  ok(tr1.m[tr1.m.length - 1][2] < -0.9 && Number.isFinite(M.switchingTime(tr1)), `above the SW field (${sw.toFixed(3)} H_K) the magnet switches in ${(M.switchingTime(tr1) * 1e9).toFixed(2)} ns`); ok(tr2.m[tr2.m.length - 1][2] > 0.5 && Number.isNaN(M.switchingTime(tr2)), 'below the SW field it does not switch'); ok(tr1.e[tr1.e.length - 1] <= tr1.e[0] + 1e-9 * Math.abs(tr1.e[0]), 'damped dynamics lower the energy'); ok(tr1.m.every((m) => Math.abs(Math.hypot(...m) - 1) < 1e-12), '|m| stays 1'); }
// 11 small-angle ring frequency equals the Smit-Beljers frequency
{ const c = { Ms: 8e5, K1: 1e5, N: [0.1, 0.2, 0.7], alpha: 0.002 }, H = [0, 0, 0.2 / M.MU0 * 0 + 2e5], r = M.resonance(c, H), m0 = r.m0, tilt = [m0[0] + 0.01, m0[1], m0[2]], T = 20 / r.f, tr = M.simulateLLG(tilt, c, H, T, 4000), mx = tr.m.map((m) => m[0] - m0[0]);
  let cr = 0, first = -1, lastC = -1; for (let i = 1; i < mx.length; i++) if (mx[i - 1] < 0 && mx[i] >= 0) { const t = tr.t[i - 1] + (tr.t[i] - tr.t[i - 1]) * (-mx[i - 1] / (mx[i] - mx[i - 1])); if (first < 0) first = t; lastC = t; cr++; }
  rel((cr - 1) / (lastC - first), r.f, 5e-3, `small-angle ring frequency (${(r.f / 1e9).toFixed(3)} GHz) equals the Smit-Beljers value`); }
// 12 domain wall
{ const w = M.wallParams(ref.wall.A, ref.wall.K, 1.42e6); rel(w.sigma, ref.wall.sigma, 1e-8, 'Bloch wall energy 4 sqrt(A K) equals scipy solve_bvp + quadrature'); rel(w.width, Math.PI / ref.wall.slope, 1e-6, 'wall width pi sqrt(A/K) equals pi / max slope from scipy');
  const n = M.relaxWall(ref.wall.A, ref.wall.K, 20 * w.delta, 801); rel(n.energy, ref.wall.sigma, 1e-4, 'relaxed 1D chain energy equals the wall energy'); rel(M.profileWidth(n.x, n.theta), w.width, 1e-3, 'relaxed chain width equals pi sqrt(A/K)');
  rel(M.wallProfile(0, w.delta), Math.PI / 2, 1e-12, 'wall profile passes through pi/2 at the centre'); ok(w.rc > 0 && w.Q > 0, 'single-domain radius and Q factor are positive'); }
// 13 edge: no easy axis gives an unstable/zero result without NaN
{ const r = M.resonance({ Ms: 1e6, K1: 0, N: [0, 0, 0], alpha: 0 }, [0, 0, 0]); ok(Number.isFinite(r.f) && r.f === 0, 'no field, no anisotropy: zero frequency, no NaN'); }
// 14 editable g factor (wishlist 2026-12-08): gamma = g mu_B / hbar from scipy.constants (python), and the Kittel / linewidth formulas follow it
const dmi = JSON.parse(readFileSync(new URL('./micromagnetics.dmi.ref.json', import.meta.url), 'utf8'));
for (const [g, gam] of Object.entries(dmi.gamma)) { ok(M.setGFactor(Number(g)), `g = ${g} accepted`); rel(M.GAMMA, gam, 1e-7, `g = ${g}: gamma = g mu_B / hbar equals scipy.constants`); }
{ M.setGFactor(2.05); const B = 0.1, mu0Ms = 0.5; rel(M.kittel.filmInPlane(B, mu0Ms), (2.05 * 9.2740100783e-24 / 1.054571817e-34 / (2 * Math.PI)) * Math.sqrt(B * (B + mu0Ms)), 1e-7, 'Kittel in-plane frequency follows g = 2.05');
  const c = { Ms: 8e5, K1: 0, N: [0, 1, 0], alpha: 0 }; rel(M.resonance(c, [B / M.MU0, 0, 0]).f, M.kittel.filmInPlane(B, M.MU0 * 8e5), 1e-9, 'general solver follows the same g');
  rel(M.linewidthFWHM(10e9, 0.01), (2 * 0.01 * 2 * Math.PI * 10e9) / M.GAMMA, 1e-12, 'linewidth uses the same gamma'); ok(!M.setGFactor(0) && !M.setGFactor(NaN), 'g = 0 and NaN are refused'); rel(M.gFactor(), 2.05, 1e-12, 'g stays at the last good value');
  M.setGFactor(2.0023193); rel(M.GAMMA, 1.760859630e11, 1e-7, 'g = 2.0023193 restores the free-electron gamma'); }
// 15 Neel wall with interfacial DMI: analytic values against a python 3D spin chain (free theta and phi, L-BFGS), tests/research2/micromagnetics.dmi.ref.json
{ const { A, K, D } = dmi, w = M.wallDMI(A, K, D);
  rel(w.Dc, dmi.Dc, 1e-12, 'critical D_c = 4 sqrt(A K) / pi'); rel(w.sigmaBloch, dmi.sigma0, 1e-12, 'Bloch wall energy 4 sqrt(A K)'); rel(w.sigmaNeel, dmi.sigmaNeel, 1e-12, 'Neel wall energy 4 sqrt(A K) - pi D');
  rel(w.sigmaNeel, dmi.neel_free.energy, 2e-4, 'analytic Neel wall energy equals the python spin chain with free phi'); rel(w.sigmaBloch, dmi.bloch.energy, 4e-4, 'analytic Bloch wall energy equals the python spin chain');
  ok(Math.abs(dmi.neel_free.phi_mid) < 1e-4, 'python chain: with D > 0 the wall turns into a Neel wall (phi -> 0)');
  rel(w.width, Math.PI * Math.sqrt(A / K), 1e-12, 'wall width pi sqrt(A/K)'); rel(w.width, dmi.neel_free.width, 5e-3, 'width equals the python chain slope width');
  const n = M.relaxWall(A, K, dmi.L, dmi.n, D), n0 = M.relaxWall(A, K, dmi.L, dmi.n, 0);
  rel(n.energy, dmi.neel_free.energy, 1e-3, 'relaxWall with D: energy equals the python Neel chain'); rel(n0.energy, dmi.bloch.energy, 1e-3, 'relaxWall with D = 0 equals the python Bloch chain');
  rel(n.energy, w.sigmaNeel, 1e-3, 'relaxWall with D: energy equals 4 sqrt(A K) - pi D'); rel(M.profileWidth(n.x, n.theta), w.width, 5e-3, 'relaxWall with D: width equals pi sqrt(A/K)');
  ok(!w.spiral && M.wallDMI(A, K, 1.01 * w.Dc).spiral && M.wallDMI(A, K, -1.01 * w.Dc).spiral, 'spiral warning above |D_c|'); ok(Math.abs(M.wallDMI(A, K, w.Dc).sigmaNeel) < 1e-15, 'wall energy vanishes at D_c'); ok(M.wallDMI(A, K, -D).chirality === 'negative D' && M.wallDMI(A, K, 0).favoured === 'Bloch', 'chirality follows the sign of D; D = 0 gives a Bloch wall'); }
// 16 cubic anisotropy K1c (audit item 164): FMR frequency and equilibrium from an independent python Smit-Beljers in spherical angles (scipy Nelder-Mead
// minimiser plus finite-difference second derivatives, g from scipy.constants), tests/research2/micromagnetics.cubic.ref.json
const cub = JSON.parse(readFileSync(new URL('./micromagnetics.cubic.ref.json', import.meta.url), 'utf8'));
cub.cases.forEach((r, i) => { const c = { Ms: r.Ms, K1: r.K1, K1c: r.K1c, N: r.N, alpha: 0, g: r.g }, res = M.resonance(c, r.H); rel(res.f, r.f, 2e-6, `cubic case ${i + 1} (K1c = ${r.K1c}, g = ${r.g}): FMR frequency equals python Smit-Beljers (${(r.f / 1e9).toFixed(4)} GHz)`); rel(M.energy(res.m0, c, r.H), r.E, 1e-9, `cubic case ${i + 1}: equilibrium energy equals the python minimiser (cases 1-2 mirror each other in x and z, so the energy is compared, not the direction)`); });
{ const { p, m, E: e0, heff } = cub.pt, c = { Ms: p.Ms, K1: p.K1, K1c: p.K1c, N: p.N, alpha: 0 }, h = M.heff(m, c, p.H); h.forEach((x, k) => rel(x, heff[k], 1e-6, `cubic effective field component ${k} equals -dE/dm / (mu0 Ms) by finite differences`)); rel(M.energy(m, c, p.H), e0, 1e-12, 'cubic energy density equals the python value');
  const c0 = { Ms: p.Ms, K1: p.K1, N: p.N, alpha: 0 }, cz = { ...c0, K1c: 0 }; ok(M.heff(m, c0, p.H).every((x, k) => x === M.heff(m, cz, p.H)[k]) && M.energy(m, c0, p.H) === M.energy(m, cz, p.H), 'K1c absent and K1c = 0 give byte-identical field and energy'); }
{ // easy axes: K1c > 0 -> <100> lower than <111>; K1c < 0 -> <111> lower than <100>
  const e = (K, m) => M.energy(m, { Ms: 1e6, K1: 0, K1c: K, N: [0, 0, 0], alpha: 0 }, [0, 0, 0]), s3 = Math.SQRT1_2 * 0 + 1 / Math.sqrt(3);
  ok(e(1e4, [1, 0, 0]) === 0 && Math.abs(e(1e4, [s3, s3, s3]) - 1e4 / 3) < 1e-9, 'K1c > 0: E<100> = 0 and E<111> = K1c/3 (easy axes along <100>)'); ok(e(-1e4, [s3, s3, s3]) < e(-1e4, [1, 0, 0]), 'K1c < 0: <111> is lower than <100>'); }
{ // an LLG run with the cubic term relaxes toward a <100> axis
  const c = { Ms: 1.7e6, K1: 0, K1c: 4.8e4, N: [0, 0, 0], alpha: 0.2 }, tr = M.simulateLLG([0.3, 0.2, 0.93], c, [0, 0, 0], 3e-9, 100), m = tr.m[tr.m.length - 1];
  ok(Math.abs(m[2]) > 0.99 && tr.e[tr.e.length - 1] < tr.e[0], 'damped LLG with K1c > 0 relaxes into the nearest <100> axis and lowers the energy'); }
// 17 per-config g (audit item 165): the gammas come from scipy.constants (g mu_B / hbar); two configs differ and neither leaks into the other or into the module default
{ const gam = (g) => (g * 9.2740100783e-24) / 1.054571817e-34, G0 = M.GAMMA, base = { Ms: 8e5, K1: 0, N: [0, 1, 0], alpha: 0 }, H = [0.1 / M.MU0, 0, 0];
  const f20 = M.resonance({ ...base, g: 2.0 }, H).f, f24 = M.resonance({ ...base, g: 2.4 }, H).f, fdef = M.resonance(base, H).f;
  rel(f24 / f20, 2.4 / 2.0, 1e-9, 'Cfg.g scales the precession frequency: g = 2.4 over g = 2.0'); rel(f20, (gam(2.0) / (2 * Math.PI)) * Math.sqrt(0.1 * (0.1 + M.MU0 * 8e5)), 1e-6, 'Cfg.g = 2.0 gives the Kittel frequency with gamma = g mu_B / hbar');
  rel(M.resonance({ ...base, g: 2.0 }, H).f, f20, 1e-15, 'the g = 2.4 config did not leak into the g = 2.0 one (repeat call is identical)'); ok(M.GAMMA === G0 && M.gFactor() > 2.0023 && M.gFactor() < 2.0024, 'per-config g never touches the module default GAMMA'); rel(fdef, M.kittel.filmInPlane(0.1, M.MU0 * 8e5), 1e-9, 'a config without g still uses the module default');
  rel(M.kittel.filmInPlane(0.1, M.MU0 * 8e5, 2.4) / M.kittel.filmInPlane(0.1, M.MU0 * 8e5), 2.4 / M.gFactor(), 1e-9, 'kittel.* optional g argument'); rel(M.linewidthFWHM(10e9, 0.01, 2.4), (2 * 0.01 * 2 * Math.PI * 10e9) / gam(2.4), 1e-7, 'linewidthFWHM optional g argument');
  const a = M.simulateLLG([0.1, 0, 1], { ...base, K1: 1e5, g: 2.0 }, [0, 0, 1e5], 1e-9, 50), b = M.simulateLLG([0.1, 0, 1], { ...base, K1: 1e5, g: 2.4 }, [0, 0, 1e5], 1e-9, 50), a2 = M.simulateLLG([0.1, 0, 1], { ...base, K1: 1e5, g: 2.0 }, [0, 0, 1e5], 1e-9, 50);
  ok(Math.abs(a.m[a.m.length - 1][1] - b.m[b.m.length - 1][1]) > 1e-3 && a.m[a.m.length - 1][1] === a2.m[a2.m.length - 1][1], 'LLG precession differs between g = 2.0 and 2.4, and the g = 2.0 run is reproducible after the g = 2.4 one'); }
// 18 YIG preset (audit item 196): mu0 Ms = 0.176 T gives Ms = 0.176 / (4 pi 1e-7) = 140056.3 A/m (python), not the rounded 1.4e5
{ const y = M.MATERIALS.find((m) => m.name.startsWith('YIG')); rel(y.Ms, 140056.3, 1e-6, 'YIG preset Ms = 0.176 T / mu0 = 140 056 A/m'); rel(M.MU0 * y.Ms, 0.176, 1e-12, 'YIG preset: mu0 Ms is exactly 0.176 T'); }
process.exit(fails ? 1 : 0);
