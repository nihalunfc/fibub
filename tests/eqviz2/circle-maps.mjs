// Checks for src/lib/sci/circle-maps.ts (node tests/eqviz2/circle-maps.mjs)
import assert from 'node:assert/strict';
import * as C from '../../src/lib/sci/circle-maps.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);

// 1. With K = 0 the map is a rotation: the rotation number is Omega, locks only for rational Omega, Lyapunov exponent is 0
near(C.rotation(0.3, 0, 0, 1000), 0.3, 1e-9, 'K = 0 rotation number');
{ const r = C.run(1 / 3, 0, 0, 100, 600, 8); ok(r.lock && r.lock.p === 1 && r.lock.q === 3, 'Omega = 1/3, K = 0 is 1/3 locked'); near(r.lam, 0, 1e-12, 'K = 0 Lyapunov exponent'); }
ok(C.run(0.3819660113, 0, 0, 100, 600, 12).lock === null, 'an irrational rotation is never locked');
// 2. The 0/1 tongue has width exactly K / pi (fixed point: Omega = (K/2pi) sin 2 pi theta)
for (const K of [0.1, 0.5, 0.9]) near(C.tongue(0, 1, K).width, K / Math.PI, 1e-9, `0/1 tongue width at K = ${K}`);
// 3. Symmetry: rho(1 - Omega) = 1 - rho(Omega) and rho(1/2) = 1/2 for every K up to 1
for (const K of [0.3, 0.8, 1]) { near(C.rotation(0.5, K, 0, 4000), 0.5, 1e-3, `rho(1/2) at K = ${K}`); near(C.rotation(0.37, K, 0, 6000) + C.rotation(0.63, K, 0, 6000), 1, 2e-3, `symmetry at K = ${K}`); }
// 4. Critical circle map (K = 1): Omega = 0.6066606... gives the golden mean rotation number 0.6180339887 (Jensen, Bak, Bohr 1983)
near(C.rotation(0.6066606, 1, 0, 300000), (Math.sqrt(5) - 1) / 2, 2e-5, 'golden-mean rotation number at K = 1');
// 5. Tongue widths scale like K^q for small K: ratios of width(2K)/width(K) near 2^q (q = 1, 2, 3, 4), the Arnold tongue law
for (const [p, q] of [[0, 1], [1, 2], [1, 3], [1, 4]]) { const r = C.tongue(p, q, 0.1).width, s = C.tongue(p, q, 0.05).width; near(Math.log2(r / s), q, 0.12, `tongue ${p}/${q} grows like K^${q}`); }
// 6. Farey order: 11 fractions with q <= 5, neighbours satisfy p'q - pq' = 1, ordering is increasing
{ const F = C.farey(5); ok(F.length === 11, 'Farey(5) has 11 terms ' + F.length); ok(F.map((x) => x.p + '/' + x.q).join(' ') === '0/1 1/5 1/4 1/3 2/5 1/2 3/5 2/3 3/4 4/5 1/1', 'Farey(5) sequence'); for (let i = 1; i < F.length; i++) ok(F[i].p * F[i - 1].q - F[i - 1].p * F[i].q === 1, 'Farey neighbours'); }
// 7. Inside a tongue the orbit is locked to p/q exactly: Omega = 0.5 with K = 0.5, and the middle of the 1/3 tongue at K = 0.4
{ const r = C.run(0.5, 0.5); ok(r.lock && r.lock.p === 1 && r.lock.q === 2 && r.lam < 0, '1/2 locked, order'); const t = C.tongue(1, 3, 0.4), mid = (t.lo + t.hi) / 2; const s = C.run(mid, 0.4, 0, 3000, 1000, 8); ok(s.lock && s.lock.p === 1 && s.lock.q === 3, 'middle of 1/3 tongue locked'); ok(C.run(t.lo - 0.01, 0.4, 0, 3000, 1000, 8).lock === null, 'just left of the 1/3 tongue is not locked 1/3'); }
// 8. The map is one-to-one only for K <= 1: the slope 1 - K cos(2 pi theta) has minimum 1 - K
{ const minSlope = (K) => Math.min(...Array.from({ length: 1001 }, (_, i) => C.slope(i / 1000, K))); near(minSlope(0.6), 0.4, 1e-9, 'min slope for K = 0.6'); ok(minSlope(1.5) < 0 && minSlope(1) >= -1e-12, 'slope turns negative only above K = 1'); }
// 9. Above K = 1 the rotation number depends on the start: (Omega, K) = (0.34, 1.5) has rotation numbers 1/3 and 1/4; (0.42, 1.2) has 2/5 and 3/7
{ const a = C.startSpread(0.34, 1.5, 9, 2000), mn = Math.min(...a), mx = Math.max(...a); near(mn, 0.25, 2e-3, '1/4 attractor'); near(mx, 1 / 3, 2e-3, '1/3 attractor');
  const b = C.startSpread(0.42, 1.2, 9, 3000); near(Math.min(...b), 0.4, 2e-3, '2/5 attractor'); near(Math.max(...b), 3 / 7, 2e-3, '3/7 attractor'); }
// 10. Lyapunov exponent: positive (chaos) at K = 4, Omega = 0.34, negative inside a tongue; devil's staircase at K = 1 is nondecreasing with most of the axis locked
ok(C.run(0.34, 4, 0, 500, 5000, 12).lam > 0.5, 'chaos at K = 4');
{ const s = C.staircase(1, 300, 4000); let up = true; for (let i = 1; i < 300; i++) if (s.rho[i] < s.rho[i - 1] - 2e-3) up = false; ok(up, 'staircase rises'); ok(s.locked > 0.6, 'most of Omega is found locked at K = 1: ' + s.locked); const s5 = C.staircase(0.3, 300, 3000); ok(s5.locked < s.locked, 'less is locked at smaller K'); }
console.log(`circle-maps: ${n} checks passed`);
