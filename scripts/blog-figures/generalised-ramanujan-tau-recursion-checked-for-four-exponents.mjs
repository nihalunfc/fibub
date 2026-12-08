// Figures for src/blog/discoveries/generalised-ramanujan-tau-recursion-checked-for-four-exponents.md, made with the
// maths of Modular forms (src/lib/sci/modular-forms.ts: qExpansion, ramanujanTau) and Integer partitions
// (src/lib/sci/integer-partitions.ts: pentagonalSeries, for the products (1-q^n)^s).
// Run: node scripts/blog-figures/generalised-ramanujan-tau-recursion-checked-for-four-exponents.mjs
import fs from 'node:fs';
import { qExpansion, ramanujanTau } from '../../src/lib/sci/modular-forms.ts';
import { pentagonalSeries } from '../../src/lib/sci/integer-partitions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/generalised-ramanujan-tau-recursion-checked-for-four-exponents.md', import.meta.url);
const N = 260;
const { first, coeffs } = qExpansion('delta', N);
const tau = (n) => coeffs[n - 1];
const out = { first, tau1to12: coeffs.slice(0, 12).map(String), tau11: ramanujanTau(11) };

// --- the paper's two printed recursions for tau(11) ---
out.printedRecursions = {
  triangularOffsets: ((3n * tau(10) + 85n * tau(8) - 308n * tau(5) + 720n * tau(1)) / 10n).toString(),
  pentagonalOffsets: ((-15n * tau(10) - 40n * tau(9) + 115n * tau(6) + 165n * tau(4)) / 10n).toString(),
  tool: tau(11).toString(),
};

// --- eq (4): (n-1) tau_s(n) = -s * sum_{k=1}^{n-1} sigma(k) tau_s(n-k), for s = 1, 2, 3 and 24 ---
const M = 60;
const sigma = (n) => { let s = 0n; for (let d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d); return s; };
function prodPow(s, m) { // coefficients of prod (1 - q^n)^s, built by convolving the tool's pentagonal series
  const e = pentagonalSeries(m).slice(0, m + 1);
  let acc = [1n, ...new Array(m).fill(0n)];
  for (let t = 0; t < s; t++) {
    const nx = new Array(m + 1).fill(0n);
    for (let i = 0; i <= m; i++) if (acc[i]) for (let j = 0; i + j <= m; j++) nx[i + j] += acc[i] * e[j];
    acc = nx;
  }
  return acc;
}
out.eq4 = {};
for (const s of [1, 2, 3, 24]) {
  const c = prodPow(s, M); // tau_s(n) = c[n-1]
  let ok = true, firstBad = null;
  for (let n = 2; n <= M; n++) {
    let acc = 0n; for (let k = 1; k <= n - 1; k++) acc += sigma(k) * c[n - 1 - k];
    if (BigInt(n - 1) * c[n - 1] !== -(BigInt(s) * acc)) { ok = false; firstBad = n; break; }
  }
  out.eq4[`s=${s}`] = { holdsTo: M, ok, firstBad, tau_s_11: c[10].toString(), tau_s_1: c[0].toString() };
}
out.tau24EqualsTau = prodPow(24, 12).slice(0, 12).map(String).join(',') === coeffs.slice(0, 12).map(String).join(',');

// --- Figure 1: tau(p) / p^(11/2) for the primes, inside Deligne's band [-2, 2] ---
const primes = [];
for (let n = 2; n <= N - 3; n++) { let p = true; for (let d = 2; d * d <= n; d++) if (n % d === 0) { p = false; break; } if (p) primes.push(n); }
const ratio = primes.map((p) => +(Number(tau(p)) / Math.pow(p, 5.5)).toFixed(5));
out.deligne = { primes: primes.length, maxAbs: Math.max(...ratio.map(Math.abs)), at: primes[ratio.findIndex((r) => Math.abs(r) === Math.max(...ratio.map(Math.abs)))] };
const fig1 = chart({
  title: 'τ(p) divided by p^(11/2), for the primes up to 257',
  xLabel: 'prime p', yLabel: 'τ(p) / p^(11/2)',
  series: [{ name: '', noLegend: true, kind: 'dots', x: primes, y: ratio, size: 3 }],
  xDomain: [0, 260], yDomain: [-2.2, 2.2],
  hlines: [{ y: 2, text: 'Deligne bound +2' }, { y: -2, text: '−2' }, { y: 0, text: '' }],
  desc: `The normalised tau values for the 55 primes below 258, computed from the tool's own q-expansion of the discriminant. All lie inside the band from -2 to 2; the largest in size is ${out.deligne.maxAbs} at p = ${out.deligne.at}.`,
  height: 290,
});

// --- Figure 2: how many terms each recursion needs ---
const ns = Array.from({ length: 199 }, (_, i) => i + 2);
const alpha = (n) => Math.floor((Math.sqrt(8 * n + 1) - 1) / 2);
const dN = (n) => Math.floor((Math.sqrt(24 * n - 23) - 1) / 6), bN = (n) => Math.floor((Math.sqrt(24 * n - 23) + 1) / 6);
out.terms = { n11: { alpha: alpha(11), d: dN(11), b: bN(11), pentagonal: dN(11) + bN(11), sigma: 10 } };
const fig2 = chart({
  title: 'Terms needed to reach τ(n), by recursion',
  xLabel: 'n', yLabel: 'number of terms',
  series: [
    { name: 'divisor sum: n−1', kind: 'line', x: ns, y: ns.map((n) => n - 1) },
    { name: 'triangular: α(n)', kind: 'line', x: ns, y: ns.map(alpha) },
    { name: 'pentagonal: d+b', kind: 'line', x: ns, y: ns.map((n) => dN(n) + bN(n)), dash: '5 4' },
  ],
  xDomain: [2, 200], yDomain: [0, 205],
  vlines: [{ x: 11, text: 'n = 11', dy: 30 }],
  desc: 'The divisor-sum recursion needs n - 1 earlier values; the two sparse recursions need about the square root of n. At n = 11 they need 4 terms each, which is exactly how many the paper prints.',
  height: 290,
});

console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'deligne', figure(fig1, 'Figure 1. τ(p)/p^(11/2) for every prime below 258, from the Modular forms tool\'s exact q-expansion of Δ. Deligne\'s theorem confines these to [−2, 2], and they stay there; the spread inside the band is the Sato–Tate distribution.'));
  md = inject(md, 'terms', figure(fig2, 'Figure 2. How many earlier values each recursion needs. The paper\'s α(n), d(n) and b(n) are not decoration: they are the term counts, and at n = 11 both sparse recursions need exactly the four terms the paper prints.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
