// Checks for src/lib/sci/kinetic-monte-carlo.ts: exact Boltzmann averages of a 3 x 3 periodic solid-on-solid system (all 3003 states
// of 6 atoms, enumerated with numpy) against residence-time averages of the KMC, Poisson layer statistics of pure deposition
// (scipy.stats.poisson), the hop rate of a lone atom (exact), Arrhenius numbers, the island-density scaling exponent, and edge cases.
// Run: node tests/research2/kinetic-monte-carlo.mjs
import { readFileSync } from 'node:fs';
import * as K from '../../src/lib/sci/kinetic-monte-carlo.ts';
const ref = JSON.parse(readFileSync(new URL('./kinetic-monte-carlo.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);

// 1-3 equilibrium of the closed system: time-weighted mean bonds and roughness^2 equal the Boltzmann averages (detailed balance)
for (const x of [0, 0.5, 1]) {
  const T = 300, kT = K.KB_EV * T, p = { L: 3, nu: 1e13, Ed: 0.3, Eb: x * kT, Es: 0, T, F: 0, seed: 7 + x * 10 };
  const h0 = new Int32Array(9); h0[0] = 6; const k = new K.Kmc(p, h0);
  k.run(2000); let wB = 0, wW = 0, wt = 0; const n = 600000;
  for (let i = 0; i < n; i++) { const b = k.bonds(), w2 = k.roughness() ** 2, t0 = k.t; k.event(); const dt = k.t - t0; wB += b * dt; wW += w2 * dt; wt += dt; }
  const nW = ref['W' + x.toFixed(1)];
  near(wB / wt, ref['E' + x.toFixed(1)], 0.04, `Eb/kT = ${x}: mean bond count equals the exact Boltzmann average`);
  near(wW / wt, nW, 0.02, `Eb/kT = ${x}: mean squared roughness equals the exact average`);
}
// 4 pure deposition: layer fractions are Poisson
{ const L = 64, p = { L, nu: 0, Ed: 0.5, Eb: 0.2, Es: 0, T: 300, F: 1, seed: 3 }; for (const Ft of [1, 2.5]) { const k = new K.Kmc(p); k.run(1e9, Ft); const f = k.layerFractions(4); let m = 0; for (let i = 0; i < 4; i++) m = Math.max(m, Math.abs(f[i] - ref['lay' + Ft.toFixed(1)][i])); ok(m < 0.02, `deposition only to ${Ft} ML: layer fractions equal the Poisson values (max difference ${m.toFixed(4)})`); } }
// 5 a lone atom hops at 4 k: count over a long time
{ const T = 300, p = { L: 32, nu: 1e13, Ed: 0.5, Eb: 0.3, Es: 0, T, F: 0, seed: 5 }, h0 = new Int32Array(32 * 32); h0[100] = 1; const k = new K.Kmc(p, h0); const kr = K.arrhenius(1e13, 0.5, T); const tmax = 20000 / (4 * kr); k.run(1e9, Infinity, tmax);
  const exp = 4 * kr * k.t; near(k.hops, exp, 4 * Math.sqrt(exp), 'a lone atom makes 4 k t hops (within 4 sigma)'); }
// 6 Arrhenius number against the exact formula, and kB
near(K.KB_EV, 8.617333262145179e-05, 1e-18, 'kB in eV/K (exact SI values)');
near(K.arrhenius(1e13, 0.5, 300) / 1e13, Math.exp(-0.5 / (8.617333262145179e-05 * 300)), 1e-18, 'Arrhenius rate');
// 7 bound atoms hop slower: a dimer with Eb breaks at exp(-Eb/kT) relative to lone atom (rate classes)
{ const T = 300, kT = K.KB_EV * T, p = { L: 16, nu: 1e13, Ed: 0.4, Eb: 0.1, Es: 0, T, F: 0, seed: 2 }, h0 = new Int32Array(256); h0[0] = 1; h0[1] = 1; const k = new K.Kmc(p, h0); const kr = K.arrhenius(1e13, 0.4, T); const R = k.totalRate();
  // each dimer atom: 3 free directions at rate k exp(-Eb/kT) (one bond); the fourth points at its partner (height equal, so it is allowed to hop on top: also a bonded hop)
  near(R / (kr * Math.exp(-0.1 / kT)), 8, 1e-9, 'dimer: 2 atoms x 4 directions, each with one bond to break'); }
// 8 mass conservation and layer ordering
{ const k = new K.Kmc({ L: 32, nu: 1e13, Ed: 0.5, Eb: 0.25, Es: 0.1, T: 260, F: 0.01, seed: 4 }); k.run(300000, 0.3); let s = 0; for (const v of k.h) s += v; ok(s === k.deposited && Math.abs(k.coverage() - 0.3) < 1e-3, 'atoms are conserved: sum of heights = deposited'); const f = k.layerFractions(3); ok(f[0] >= f[1] && f[1] >= f[2], 'layer fractions fall with layer number'); }
// 9 island density scaling N ~ (D/F)^(-1/3) (irreversible nucleation, Venables 1984)
{ const xs = [], ys = []; const t0 = Date.now(); for (const F of [1e-1, 1e-2, 1e-3, 1e-4]) { let sum = 0; const reps = 4; for (let r = 0; r < reps; r++) sum += K.islandDensityAt({ L: 64, nu: 1e13, Ed: 0.5, Eb: 0.6, Es: 0, T: 240, F, seed: 10 * r + 1 }, 0.1).density; xs.push(Math.log(K.diffusion({ nu: 1e13, Ed: 0.5, T: 240 }) / F)); ys.push(Math.log(sum / reps)); }
  const fit = K.linfit(xs, ys); console.log('   (scaling fit', fit, ((Date.now() - t0) / 1000).toFixed(1), 's)'); ok(fit && Math.abs(fit.slope + 1 / 3) < 0.06, `island density exponent ${fit && fit.slope.toFixed(3)} against theory -1/3`); near(K.venablesExponent(1), 1 / 3, 1e-12, 'i/(i+2) for i = 1'); }
// 10 edge cases
ok(K.validate({ L: 64, nu: 1e13, Ed: 0.5, Eb: 0.2, Es: 0, T: 0, F: 1, seed: 1 }) !== null, 'zero temperature is refused');
ok(K.validate({ L: 64, nu: 1e13, Ed: 0.1, Eb: 0.2, Es: 0, T: 600, F: 1e-6, seed: 1 }).includes('too long'), 'absurd diffusion/flux ratio is refused');
{ const k = new K.Kmc({ L: 8, nu: 1e13, Ed: 0.5, Eb: 0.2, Es: 0, T: 300, F: 0, seed: 1 }); ok(k.event() === false && k.run(10) === 0, 'an empty lattice with no flux has no events'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
