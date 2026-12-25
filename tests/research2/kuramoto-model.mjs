// Checks for src/lib/sci/kuramoto-model.ts against numpy (RK4 on dense matrices), scipy (self-consistency by quad + brentq,
// norm.ppf) and the Ott-Antonsen result. Run: node tests/research2/kuramoto-model.mjs
import { readFileSync } from 'node:fs';
import * as K from '../../src/lib/sci/kuramoto-model.ts';
const rd = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const ref = rd('./kuramoto-model.ref.json'), inp = rd('./kuramoto-model.in.json');
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
const maxd = (a, b) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0);
const w = Float64Array.from(inp.w), th0 = Float64Array.from(inp.th0), N = inp.N;
const T = (k, p = 0, A = 0, matrix = '') => ({ kind: k.kind, k: k.k ?? 0, p: p, A, matrix });
const P = (K_, alpha, m) => ({ K: K_, alpha, D: 0, m, dt: 0.01 });
const go = (top, par, seed = 1) => { const s = new K.Kuramoto(w, K.buildNetwork(top, N, seed), th0, par, 1); s.steps(400); return s; };

// 1 trajectories against numpy RK4 with the same equations (all-to-all with phase lag, ring, small world, inertia, cosine kernel)
near(maxd(Array.from(go(T({ kind: 'all' }), P(2.5, 0.4, 0)).theta), ref.all), 0, 1e-9, 'all-to-all with phase lag: phases after t = 4 equal numpy RK4');
near(maxd(Array.from(go(T({ kind: 'ring', k: 3 }), P(3, 0.2, 0)).theta), ref.ring), 0, 1e-9, 'ring with 3 neighbours each side equals numpy');
near(maxd(Array.from(go(T({ kind: 'small', k: 2 }, 0.3), P(3, 0, 0)).theta), ref.sw), 0, 1e-9, 'small-world network equals numpy on the same adjacency matrix');
{ const s = go(T({ kind: 'ring', k: 2 }), P(4, 0, 0.7)); near(maxd(Array.from(s.theta), ref.inert), 0, 1e-9, 'second-order (inertia) phases equal numpy'); near(maxd(Array.from(s.vel), ref.inertv), 0, 1e-9, '... and so do the frequencies'); }
near(maxd(Array.from(go(T({ kind: 'cos' }, 0, 0.9), P(1.5, 1.3, 0)).theta), ref.cos), 0, 1e-9, 'nonlocal cosine-kernel coupling (O(N) form) equals the dense-matrix sum');
// 2 critical coupling
const lor = { kind: 'lorentz', width: 1, centre: 0, cap: 1e9 }, gau = { kind: 'gauss', width: 1, centre: 0, cap: 0 };
near(K.kcTheory(lor), 2, 1e-6, 'Kc = 2 gamma = 2 for a Lorentzian of width 1');
near(K.kcTheory(gau), ref.kcg, 1e-12, 'Kc = 2/(pi g(0)) = sqrt(8/pi) for a unit Gaussian (scipy)');
near(K.kcTheory({ kind: 'uniform', width: 1, centre: 0, cap: 0 }), 4 / Math.PI, 1e-12, 'Kc = 4 w / pi for a uniform distribution');
// 3 self-consistent r against scipy quad + brentq, and Ott-Antonsen
for (const k of ['2.0', '2.4', '3.0', '5.0']) near(K.rTheory(gau, Number(k)), ref.rg[k], 2e-5, `Gaussian: r(K = ${k}) from the self-consistency equation equals scipy`);
for (const k of [2.5, 3, 6]) near(K.rTheory(lor, k), Math.sqrt(1 - 2 / k), 2e-4, `Lorentzian: the self-consistent r equals sqrt(1 - Kc/K) at K = ${k}`);
ok(K.rTheory(lor, 1.5) === 0 && K.rTheory(gau, 1.0) === 0, 'below Kc the theory gives r = 0');
// 4 inverse normal
ok([1e-6, 0.001, 0.02, 0.3, 0.5, 0.97, 0.999999].every((p, i) => Math.abs(K.normInv(p) - ref.ninv[i]) < 1e-9), 'normal quantiles equal scipy.stats.norm.ppf');
// 5 simulations against theory (N = 1000, frequencies at evenly spaced quantiles)
{ const d = { kind: 'lorentz', width: 1, centre: 0, cap: 20 }, Nn = 1000, om = K.sampleFreqs(d, Nn, 1), dt = K.safeDt(om, 3, 0, 0.05);
  const run = (Kc, seed) => { const s = new K.Kuramoto(om, K.buildNetwork({ kind: 'all', k: 0, p: 0, A: 0, matrix: '' }, Nn, 1), K.initialPhases(Nn, 'random', seed), { K: Kc, alpha: 0, D: 0, m: 0, dt }, 1); s.steps(Math.round(80 / dt)); return s.averageR(40); };
  const r3 = run(3, 2); near(r3, K.rTheory(d, 3), 0.02, `Lorentzian N = 1000, K = 3: simulated r (${r3.toFixed(3)}) equals the theory for the same cut-off distribution`);
  near(r3, Math.sqrt(1 - 2 / 3), 0.04, '... and the Ott-Antonsen value sqrt(1 - Kc/K) = 0.577 within finite-size and cut-off error');
  ok(run(1, 2) < 0.1, 'below Kc (K = 1 < 2) the oscillators stay incoherent (r < 0.1)'); ok(run(3, 2) === r3, 'the same seed gives the same result'); ok(Math.abs(run(3, 7) - r3) < 0.02 && run(3, 7) !== r3, 'a different seed gives a slightly different one'); }
// 6 identical oscillators synchronise, whatever the start
{ const om = K.sampleFreqs({ kind: 'twopoint', width: 0, centre: 0, cap: 0 }, 200, 3), s = new K.Kuramoto(om, K.buildNetwork({ kind: 'all', k: 0, p: 0, A: 0, matrix: '' }, 200, 1), K.initialPhases(200, 'random', 4), { K: 0.5, alpha: 0, D: 0, m: 0, dt: 0.05 }, 1); s.steps(2000); ok(s.order().r > 0.9999, `200 identical oscillators synchronise (r = ${s.order().r})`); }
// 7 edge cases: typed networks, bad text, frequencies for a two-point distribution
{ const n = K.parseNetwork('0 1 1\n1 0 1\n1 1 0'); ok(n.N === 3 && n.edges.length === 6, 'typed 3 x 3 matrix gives 6 directed edges'); const e = K.parseNetwork('1 2\n2 3'); ok(e.N === 3 && e.edges.length === 4, 'typed edge list (1-based) is read'); ok(!!K.parseNetwork('a b').error, 'text that is not numbers gives a message');
  const f = K.sampleFreqs({ kind: 'twopoint', width: 1.5, centre: 0, cap: 0 }, 10, 1); ok(f.every((v) => Math.abs(Math.abs(v) - 1.5) < 1e-12), 'two-point frequencies are +/- w'); }
console.log(fails ? `${fails} FAILED` : 'ALL PASSED'); process.exit(fails ? 1 : 0);
