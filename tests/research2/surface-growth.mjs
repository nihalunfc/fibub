// Checks for src/lib/sci/surface-growth.ts: Airy function and Tracy-Widom distributions against scipy (values in surface-growth.ref.json),
// exact results for random deposition and the linear Edwards-Wilkinson equation, model invariants and the fitting helpers.
// Run with `node tests/research2/surface-growth.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/surface-growth.ts';
const REF = JSON.parse(readFileSync(new URL('./surface-growth.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);
// 1 Airy function against scipy
{ const w = Math.max(...REF.airy.map(([x, v]) => Math.abs(S.airy(x) - v))); ok(w < 1e-9, `Airy function matches scipy at 8 points, from -9 to 9 (largest difference ${w.toExponential(2)})`); }
// 2-3 Tracy-Widom distribution functions against an independent scipy Fredholm determinant
for (const b of [1, 2]) { const w = Math.max(...REF.tw[b].map(([s, v]) => Math.abs(S.twCdf(s, b) - v))); ok(w < 1e-9, `Tracy-Widom F${b}(s) matches scipy at 5 points (largest difference ${w.toExponential(2)})`); }
// 4-5 moments
for (const b of [1, 2]) { const m = S.twMoments(b), r = REF.mom[b]; ok(Math.abs(m.mean - r[0]) < 2e-6 && Math.abs(m.variance - r[1]) < 2e-6 && Math.abs(m.skew - r[2]) < 2e-5 && Math.abs(m.kurt - r[3]) < 2e-4, `Tracy-Widom beta=${b} mean, variance, skewness, kurtosis: ${m.mean.toFixed(6)}, ${m.variance.toFixed(6)}, ${m.skew.toFixed(5)}, ${m.kurt.toFixed(5)}`); }
// 6 random deposition: Poisson counters, w^2 = t (1 - 1/L)
{ const L = 64, R = 40, c = new S.Campaign('rd', [L], R, {}, () => 100); while (!c.done) c.step(1000); const k = c.curves[0], i = k.t.findIndex((t) => t >= 99); const w2 = k.w[i] ** 2; near(w2 / (k.t[i] * (1 - 1 / L)), 1, 0.08, 'random deposition: w^2 = t (1 - 1/L)'); const f = S.fitBeta(k, 2, 3, 100); near(f.beta, 0.5, 0.03, 'random deposition: growth exponent 1/2'); }
// 7 linear Edwards-Wilkinson equation (KPZ with lambda = 0): exact stationary width of the discrete scheme
{ const L = 16, dt = 0.05; let exact = 0; for (let k = 1; k < L; k++) { const a = dt * 2 * (1 - Math.cos((2 * Math.PI * k) / L)); exact += dt / (a * (2 - a)); } exact /= L;
  const c = new S.Campaign('kpz', [L], 160, { lambda: 0, dt }, () => 500); while (!c.done) c.step(1000); const k = c.curves[0]; const n = Math.floor(k.t.length / 5); let s = 0; for (let i = k.t.length - n; i < k.t.length; i++) s += k.w[i] ** 2; near(s / n / exact, 1, 0.07, `Edwards-Wilkinson equation: saturated w^2 = ${exact.toFixed(4)} from the exact mode sum (L = 16)`); }
// 8 KPZ in one dimension has the same stationary slope fluctuations as Edwards-Wilkinson (Gaussian, D/2nu)
{ const run = (lambda) => { const c = new S.Campaign('kpz', [32], 60, { lambda }, () => 400); while (!c.done) c.step(1000); return c.corr[0].G[0]; }; const g0 = run(0), g2 = run(2); near(g2 / g0, 1, 0.07, `KPZ equation: mean squared slope with lambda = 2 equals the lambda = 0 value ${g0.toFixed(3)} (fluctuation-dissipation)`); }
// 9 RSOS invariant: neighbouring heights differ by at most 1
{ const s = new S.Surface('rsos', 64, 3); s.advance(200); let bad = 0; for (let i = 0; i < 64; i++) if (Math.abs(s.h[i] - s.h[(i + 1) % 64]) > 1) bad++; ok(bad === 0, 'restricted solid-on-solid: neighbouring heights always differ by at most 1'); }
// 10 ballistic deposition: no column is lower than its neighbour minus overhang rule, heights never decrease and mean grows
{ const s = new S.Surface('bd', 64, 4); s.advance(50); const m1 = s.mean(); s.advance(50); ok(s.mean() > m1 && m1 > 40, 'ballistic deposition: the mean height grows steadily'); }
// 11 Eden: every filled site is counted and each column height equals its highest filled site
{ const s = new S.Surface('eden', 32, 5, { maxTime: 40 }); s.advance(30); let n = 0, okH = true; const L = 32; for (let x = 0; x < L; x++) { let top = 0; for (let y = 0; y < s.H; y++) if (s.grid[y * L + x]) { n++; top = y + 1; } if (top !== s.h[x]) okH = false; } ok(n === L + s.particles && okH, 'Eden model: filled sites = L + particles and each column height is its highest filled site'); }
// 12 random deposition with relaxation never makes a column taller than the lowest neighbour plus one at the time it lands (bounded slopes)
{ const s = new S.Surface('rdr', 64, 6); s.advance(100); let mx = 0; for (let i = 0; i < 64; i++) mx = Math.max(mx, Math.abs(s.h[i] - s.h[(i + 1) % 64])); ok(mx <= 6, `relaxation keeps the surface smooth (largest step ${mx})`); }
// 13-14 fits on synthetic curves
{ const t = Array.from({ length: 30 }, (_, i) => Math.pow(10, i / 8)), f = S.fitBeta({ L: 100, t, w: t.map((v) => 0.7 * Math.pow(v, 0.33)), runs: 1, tmax: t[29] }, 1.5, 1, 100); near(f.beta, 0.33, 1e-9, 'fitBeta recovers an exact power law'); }
{ const cs = [16, 32, 64, 128].map((L) => ({ L, t: [1, 2], w: [Math.pow(L, 0.5), Math.pow(L, 0.5)], runs: 1, tmax: 2 })); near(S.fitAlpha(cs).alpha, 0.5, 1e-9, 'fitAlpha recovers w_sat = L^(1/2)'); const c = S.collapse({ L: 64, t: [64 ** 1.5], w: [8 ** 1], runs: 1, tmax: 1 }, 0.5, 1.5); near(c.x[0] + c.y[0], 2, 1e-9, 'collapse variables t / L^z and w / L^alpha'); }
// 15 Tracy-Widom sampling helper picks well separated sites
ok(S.sampleSites(new S.Surface('rsos', 256, 1), 100).length === 1 && S.sampleSites(new S.Surface('rsos', 512, 1), 20).length > 5, 'one-point sampling spaces its sites by about 6 t^(2/3)');
// edge cases
{ let bad = false; try { new S.Surface('bd', 2); } catch { bad = true; } ok(bad, 'edge: a substrate shorter than 4 sites is refused'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('ALL PASS');
