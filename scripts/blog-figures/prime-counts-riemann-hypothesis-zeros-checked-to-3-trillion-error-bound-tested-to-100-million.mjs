// Figures for src/blog/discoveries/prime-counts-riemann-hypothesis-zeros-checked-to-3-trillion-error-bound-tested-to-100-million.md,
// made with the maths of Prime races (src/lib/sci/prime-races.ts: sieve, Race, li) and the Zeta explorer (src/lib/sci/zeta-explorer.ts:
// zeros, zeta, theta, psi, psiExplicit). It tests the bounds of Johnston (2022) at every prime and prime power up to 100 million.
// Run: node scripts/blog-figures/prime-counts-riemann-hypothesis-zeros-checked-to-3-trillion-error-bound-tested-to-100-million.mjs   (about 20 s)
import fs from 'node:fs';
import { sieve, li } from '../../src/lib/sci/prime-races.ts';
import { zeros, zeta, theta, psi, psiExplicit } from '../../src/lib/sci/zeta-explorer.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/prime-counts-riemann-hypothesis-zeros-checked-to-3-trillion-error-bound-tested-to-100-million.md', import.meta.url);
const N = 1e8, C = 8 * Math.PI;
const bound = (x) => (Math.sqrt(x) * Math.log(x)) / C; // for pi(x); times ln x for psi and theta
// Each count only jumps at a prime (or prime power) and the smooth part grows in between, so the largest gap is always
// just before or just after a jump: testing both sides there covers every x.
const s = sieve(N), pw = new Map();
for (let p = 2; p * p <= N; p++) if (s[p]) for (let q = p * p; q <= N; q *= p) pw.set(q, p);
let pi = 0, th = 0, ps = 0, below = 0;
const last = { pi: 0, theta: 0, psi: 0 }, worst = { pi: [0, 0], theta: [0, 0], psi: [0, 0] }, from = { pi: 2657, theta: 599, psi: 59 };
const sx = [], sy = [], marks = Array.from({ length: 331 }, (_, i) => 10 ** (2 + (6 * i) / 330)); let mi = 0;
const at = {};
const test = (k, r, x, after) => { if (r >= 1) last[k] = after ? x : Math.max(last[k], x - 1e-9); if ((after ? x >= from[k] : x > from[k]) && r > worst[k][0]) worst[k] = [r, x]; };
for (let x = 2; x <= N; x++) {
  const isP = s[x], q = pw.get(x);
  if (isP || q) {
    const l = Math.log(x), b = bound(x), L = li(x);
    const three = (after) => { test('pi', Math.abs(pi - L) / b, x, after); test('theta', Math.abs(th - x) / (b * l), x, after); test('psi', Math.abs(ps - x) / (b * l), x, after); };
    three(false);
    if (isP) { pi++; th += l; ps += l; } else ps += Math.log(q);
    three(true);
    if (L <= pi) below++;
    if (isP && x >= marks[mi]) { sx.push(+Math.log10(x).toFixed(4)); sy.push(+((L - pi) / b).toFixed(4)); while (marks[mi] <= x) mi++; }
  }
  if (x === 1e4 || x === 1e6 || x === 1e8) at[x] = { pi, li: li(x), gap: li(x) - pi, bound: bound(x), share: (li(x) - pi) / bound(x) };
}
// Differences li(10^n) - pi(10^n), rounded, from OEIS A057752.
const OEIS = { 4: 17, 5: 38, 6: 130, 7: 339, 8: 754, 9: 1701, 10: 3104, 11: 11588, 12: 38263, 13: 108971, 14: 314890, 15: 1052619, 16: 3214632, 17: 7956589, 18: 21949555, 19: 99877775, 20: 222744644, 21: 597394254, 22: 1932355208, 23: 7250186216, 24: 17146907278, 25: 55160980939, 26: 155891678121 };
const share = Object.entries(OEIS).map(([n, d]) => [+n, d / bound(10 ** n)]);
// The paper's reach: K / ln ln x * sqrt(x / ln x) <= T.
const reach = (T, K = 9.06) => { let a = 16, b = 1e45; for (let i = 0; i < 400; i++) { const m = Math.sqrt(a * b); (K / Math.log(Math.log(m))) * Math.sqrt(m / Math.log(m)) <= T ? (a = m) : (b = m); } return a; };
const xMax = reach(3e12);
// Zeros up to 300: those found on the line, and the full count in the strip from the turning of zeta (argument principle).
const Z = zeros(1, 300), T = 300;
let arg = 0, prev = zeta([6, T]); for (let i = 1; i <= 4000; i++) { const z = zeta([6 - (5.5 * i) / 4000, T]); arg += Math.atan2(prev[0] * z[1] - prev[1] * z[0], prev[0] * z[0] + prev[1] * z[1]); prev = z; }
arg += Math.atan2(zeta([6, T])[1], zeta([6, T])[0]);
const strip = theta(T) / Math.PI + 1 + arg / Math.PI;
const fit = (n) => { let w = [0, 0]; for (let x = 10.5; x < 100; x++) { const e = Math.abs(psiExplicit(x, Z.slice(0, n)) - psi(x)); if (e > w[0]) w = [e, x]; } return w; };
console.log(JSON.stringify({ last, worst, below, at, share: share.filter(([n]) => [8, 12, 20, 26].includes(n)), xMax, bound26: bound(xMax), rel: bound(xMax) / li(xMax), zerosOnLine: Z.length, strip, fit: [0, 10, 100, 138].map((n) => [n, ...fit(n)]), reach300: reach(300), t: [[1e13, 8.94], [1e14, 8.76], [1e15, 8.64]].map(([t, k]) => reach(t, k)) }, null, 1));

const sup = (n) => String(n).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const p10 = (t) => `10${sup(t)}`;
const fig1 = chart({
  title: 'How much of the allowed error is used', xLabel: 'x (each step is 10 times more)', yLabel: 'Gap ÷ allowed gap',
  series: [{ name: 'li(x) − π(x), as a share of the limit', x: sx, y: sy }],
  xDomain: [2, 8], yDomain: [0, 2], xTicks: [2, 3, 4, 5, 6, 7, 8], xFmt: p10, hlines: [{ y: 1, text: 'the limit' }], vlines: [{ x: Math.log10(2657), text: '2,657' }],
  desc: 'The gap between li(x) and the prime count, divided by the limit. It goes above 1 at small x, last does so just below 2,657, and is about a tenth of the limit at 100 million.', height: 300,
});
const fig2 = chart({
  title: 'The real gap against the limit', xLabel: 'x (each mark is 10,000 times more)', yLabel: 'Primes',
  series: [
    { name: 'limit', x: share.map(([n]) => n), y: share.map(([n]) => +Math.log10(bound(10 ** n)).toFixed(3)) },
    { name: 'real gap at powers of ten', kind: 'dots', size: 3.5, x: share.map(([n]) => n), y: share.map(([n]) => +Math.log10(OEIS[n]).toFixed(3)) },
  ],
  xDomain: [4, 27], yDomain: [0, 15], xTicks: [4, 8, 12, 16, 20, 24], xFmt: p10, yTicks: [0, 3, 6, 9, 12, 15], yFmt: p10, vlines: [{ x: Math.log10(xMax), text: 'proved to here', left: true, dy: 170 }],
  desc: 'Both the limit and the real gap grow on logarithmic scales. The real gap falls further below the limit, from about half of it at ten thousand to under 1 percent at 10 to the power 26, where the proved range ends.', height: 310,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'share', figure(fig1, 'Figure 1. The gap between li(x) and the true prime count, as a share of the allowed gap, sampled at about 300 primes. The full test behind it looked at every prime up to 100 million.'));
  md = inject(md, 'far', figure(fig2, 'Figure 2. The limit (our calculation) and the real gap at powers of ten (OEIS A057752). The dashed line marks the end of the range proved in the paper, 1.1 × 10²⁶.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((f) => (f.length / 1024).toFixed(1) + ' KB').join(', '));
}
