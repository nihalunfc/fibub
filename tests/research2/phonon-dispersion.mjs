// Checks for src/lib/sci/phonon-dispersion.ts: a brute-force numpy construction of the dynamical matrix (tests/research2/phonon-dispersion.ref.json),
// the analytic diatomic-chain branches, the acoustic sum rule, the Dulong-Petit limit, density-of-states normalisation, the exact 1D heat capacity (scipy quad),
// Debye and Einstein fits, and group velocities against finite differences. Run with `node tests/research2/phonon-dispersion.mjs`.
import * as P from '../../src/lib/sci/phonon-dispersion.ts';
import { readFileSync } from 'node:fs';
const ref = JSON.parse(readFileSync(new URL('./phonon-dispersion.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b}, tol ${tol})`);
const preset = (id) => P.PRESETS.find((p) => p.id === id);
// 1 against the independent numpy construction
for (const id of ['fcc3d', 'hex2d', 'di1d', 'bcc3d', 'sq2d']) {
  const c = P.buildCrystal(preset(id).spec); let worst = 0;
  ref[id].q.forEach((q, k) => { const w = P.modes(c, q).omega; w.forEach((x, i) => { worst = Math.max(worst, Math.abs(x - ref[id].omega[k][i])); }); });
  near(worst, 0, 1e-9, `${id}: every branch at 4 random wave vectors matches the numpy dynamical matrix`);
}
// 2 diatomic chain analytic
{ const c = P.buildCrystal(preset('di1d').spec), m1 = 1, m2 = 2, K = 1; let worst = 0;
  for (const q of [0.1, 0.5, 0.9, 1.3, Math.PI / 2]) { const s = Math.sin(q), A = K * (1 / m1 + 1 / m2), B = K * Math.sqrt((1 / m1 + 1 / m2) ** 2 - (4 * s * s) / (m1 * m2)); const w = P.modes(c, [q, 0, 0]).omega; worst = Math.max(worst, Math.abs(w[0] - Math.sqrt(A - B)), Math.abs(w[1] - Math.sqrt(A + B))); }
  near(worst, 0, 1e-12, 'diatomic chain: acoustic and optical branches match the closed form');
  const w = P.modes(c, [Math.PI / 2, 0, 0]).omega; near(w[0], 1, 1e-12, 'zone-edge acoustic frequency is sqrt(2k/m2) ... = sqrt(k/mu_heavy side) = 1'); near(w[1], Math.SQRT2, 1e-12, 'zone-edge optical frequency is sqrt(2k/m1)'); }
// 3 acoustic sum rule: omega = 0 at Gamma for every preset
for (const p of P.PRESETS) { const c = P.buildCrystal(p.spec), w = P.modes(c, [0, 0, 0]).omega; ok(w.slice(0, p.spec.dim === 1 ? 1 : p.spec.dim).every((x) => Math.abs(x) < 1e-7), `${p.id}: the acoustic branches vanish at Gamma`); }
// 4 sound speeds from small q against numpy, and the closed 1D chain value
{ const c = P.buildCrystal(preset('fcc3d').spec); for (const [name, d] of [['100', [1, 0, 0]], ['110', [1, 1, 0]], ['111', [1, 1, 1]]]) { const v = P.soundSpeeds(c, d); let worst = 0; v.forEach((x, i) => { worst = Math.max(worst, Math.abs(x - ref.fccSound[name][i])); }); near(worst, 0, 2e-6, `fcc sound speeds along [${name}] match numpy`); }
  near(P.soundSpeeds(P.buildCrystal(preset('mono1d').spec), [1, 0, 0])[0], 1, 1e-6, '1D chain sound speed is a sqrt(k/m) = 1'); }
// 5 group velocity (Hellmann-Feynman) against a finite difference of the bands
{ const c = P.buildCrystal(preset('fcc3d').spec), q0 = [1.1, 0.4, 0.3], h = 1e-5, g = [0, 1, 2].map((k) => { const a = [...q0], b = [...q0]; a[k] += h; b[k] -= h; const wa = P.modes(c, a).omega, wb = P.modes(c, b).omega; return wa.map((x, i) => (x - wb[i]) / (2 * h)); });
  const sp = P.groupVelocities(c, q0).speed; let worst = 0; sp.forEach((s, i) => { worst = Math.max(worst, Math.abs(s - Math.hypot(g[0][i], g[1][i], g[2][i]))); }); near(worst, 0, 1e-6, 'group velocity speeds match finite differences (fcc, general q)');
  const c1 = P.buildCrystal(preset('mono1d').spec); near(P.groupVelocities(c1, [0.9, 0, 0]).speed[0], Math.cos(0.45), 1e-12, '1D chain group velocity is cos(q a / 2)'); near(P.groupVelocities(c1, [Math.PI, 0, 0]).speed[0], 0, 1e-9, 'group velocity vanishes at the zone edge'); }
// 6 density of states, normalisation and Dulong-Petit
for (const [id, mesh] of [['mono1d', [2000, 1, 1]], ['hex2d', [40, 40, 1]], ['fcc3d', [16, 16, 16]], ['sq2d', [60, 60, 1]]]) {
  const c = P.buildCrystal(preset(id).spec), f = P.meshFrequencies(c, mesh), dos = P.dosHistogram(f, 200, 0), nm = c.atoms.length * c.pol;
  near(dos.total, nm, 1e-9, `${id}: the density of states integrates to ${nm} modes per cell`);
  const wmax = f.w.reduce((a, b) => Math.max(a, b), 0), C = P.heatCapacityExact(f, 1e4 * wmax, c.atoms.length, 1), zero = f.w.filter((x) => x <= 1e-7 * wmax).length / f.nq / c.atoms.length; near(C, c.pol - zero, 1e-4, `${id}: heat capacity per atom approaches the Dulong-Petit value ${c.pol} k_B at high T (the zero-frequency modes at Gamma carry no energy and are left out)`);
  const C2 = P.heatCapacity(dos, 1e3 * wmax, c.atoms.length, 1); near(C2, c.pol, 3e-3, `${id}: the same from the histogram density of states`); }
// 7 exact 1D chain heat capacity against scipy quad
{ const c = P.buildCrystal(preset('mono1d').spec), f = P.meshFrequencies(c, [20000, 1, 1]); for (const T of [0.2, 0.5, 1.0, 3.0]) near(P.heatCapacityExact(f, T, 1, 1), ref.chainC[String(T.toFixed(1))], 2e-4, `1D chain heat capacity at T=${T} matches numerical integration`); }
// 8 Debye and Einstein models
{ near(P.debyeC(1e5, 1, 3, 3), 3, 1e-4, 'Debye C tends to 3 k_B per atom at high T'); near(P.debyeC(0.02, 1, 3, 3) / (0.02 ** 3), (12 * Math.PI ** 4) / 5, 0.05, 'Debye T^3 law: C = (12 pi^4 / 5) (T / theta)^3'); near(P.einsteinC(1e-9), 1, 1e-12, 'Einstein C tends to 1'); ok(Number.isFinite(P.debyeC(0.5, 2, 1, 1)) && P.debyeC(1e4, 2, 1, 1) > 0.9999, 'Debye 1D is finite and tends to 1');
  const T = Array.from({ length: 40 }, (_, i) => 0.05 + 0.1 * i), Cd = T.map((t) => P.debyeC(t, 1.7, 3, 3)); near(P.fitDebye(T, Cd, 3, 3, 0.2, 10).theta, 1.7, 1e-6, 'a Debye fit recovers the temperature that made the data'); const Ce = T.map((t) => 3 * P.einsteinC(0.9 / t)); near(P.fitEinstein(T, Ce, 3, 0.1, 10).theta, 0.9, 1e-6, 'an Einstein fit recovers the temperature that made the data');
  const c = P.buildCrystal(preset('sc3d').spec), f = P.meshFrequencies(c, [24, 24, 24]), wmax = f.w.reduce((a, b) => Math.max(a, b), 0), T3 = Array.from({ length: 30 }, (_, i) => wmax * (0.03 + 0.03 * i)), C3 = T3.map((t) => P.heatCapacityExact(f, t, 1, 1)); const fd = P.fitDebye(T3, C3, 3, 3, 0.2 * wmax, 3 * wmax); ok(fd.theta > 0.5 * wmax && fd.theta < 1.3 * wmax && fd.rms < 0.15, `simple cubic: fitted Debye temperature ${fd.theta.toFixed(3)} is of the order of the top frequency ${wmax.toFixed(3)} (rms ${fd.rms.toFixed(3)} k_B)`);
  const fl = P.meshFrequencies(c, [56, 56, 56]), lowT = [0.02, 0.03].map((t) => P.heatCapacityExact(fl, t * wmax, 1, 1)); ok(Math.abs(Math.log(lowT[1] / lowT[0]) / Math.log(1.5) - 3) < 0.35, 'simple cubic: C follows T^3 at low temperature (log slope near 3)'); }
// 9 edge cases and instability
{ const spec = { ...preset('mono1d').spec, shells: [{ k: -1, kt: 0 }] }; const w = P.modes(P.buildCrystal(spec), [1, 0, 0]).omega; ok(w[0] < 0, 'a negative spring constant gives a negative (imaginary) frequency, flagged as unstable'); }
ok((() => { try { P.buildCrystal({ ...preset('mono1d').spec, atoms: [{ name: 'A', m: 0, frac: [0, 0, 0] }] }); return false; } catch (e) { return /mass/.test(e.message); } })(), 'zero mass gives a message');
ok((() => { try { P.buildCrystal({ ...preset('mono1d').spec, shells: [] }); return false; } catch (e) { return /spring/.test(e.message); } })(), 'no springs gives a message');
ok((() => { try { P.buildCrystal({ ...preset('sq2d').spec, a: [[1, 0, 0], [2, 0, 0]] }); return false; } catch (e) { return /lattice vectors/.test(e.message); } })(), 'parallel lattice vectors give a message');
process.exit(fails ? 1 : 0);
