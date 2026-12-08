// Figures for src/blog/discoveries/narayana-cow-sequence-identities.md, made with the maths of the
// Recurrence explorer (src/lib/sci/recurrence-explorer.ts) and the binomials of Catalan objects.
// Run: node scripts/blog-figures/narayana-cow-sequence-identities.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { bigTerms, charPoly, closedForm, generatingFunction, seriesOf, periodMod } from '../../src/lib/sci/recurrence-explorer.ts';
import { binom } from '../../src/lib/sci/catalan-objects.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/narayana-cow-sequence-identities.md', import.meta.url);

// Plaza, A. and Tedford, S. J. (2025), Axioms 14(10): 771 (CC BY 4.0). n_r counts tilings of an r-board by
// squares and triominoes, and Theorem 1 says n_r = N_(r+1) for the Narayana cow sequence. So n obeys
// n_r = n_(r-1) + n_(r-3) with n_0 = n_1 = n_2 = 1.
const C = [1n, 0n, 1n], INIT = [1n, 1n, 1n], NMAX = 70;
const fwd = bigTerms(C, INIT, 0n, NMAX);
// The two-sided extension: n_(r-3) = n_r - n_(r-1) run backwards. n_-1 = n_-2 = 0 but n_-3 = 1.
const M = new Map(fwd.map((v, i) => [i, v]));
for (let k = 2; k >= -70; k--) M.set(k - 3, M.get(k) - M.get(k - 1));
const n = (r) => M.get(r);
const zero = (r) => (r < 0 ? 0n : fwd[r]);

// The eleven identities, written from the paper's statements. Two kinds: sums (1, 2, 4, 5, 10) and fixed lags.
const SUMS = {
  1: (g, r) => [Array.from({ length: r + 1 }, (_, i) => g(i)).reduce((a, b) => a + b, 0n), g(r + 3) - 1n],
  2: (g, r) => [Array.from({ length: r + 1 }, (_, i) => g(3 * i)).reduce((a, b) => a + b, 0n), g(3 * r + 1)],
  4: (g, r) => { let s = 0n; for (let i = 0; 2 * i <= r; i++) s += binom(r - 2 * i, i); return [s, g(r)]; },
  5: (g, r) => { let s = 0n; for (let i = 1; i <= r; i++) s += binom(r, i) * g(2 * i - 2); return [s, g(3 * r - 2)]; },
};
const LAGS = {   // [stated lower bound, lag list as [coefficient, lag] pairs]
  6: { stated: 6, terms: [[1n, 1], [1n, 4], [1n, 6]] },
  7: { stated: 4, terms: [[1n, 2], [1n, 3], [1n, 4]] },
  8: { stated: 6, terms: [[1n, 2], [2n, 4], [1n, 6]] },
  9: { stated: 9, terms: [[1n, 3], [3n, 5], [3n, 7], [1n, 9]] },
  11: { stated: 5, terms: [[2n, 3], [1n, 4], [1n, 5]] },
};
const rhs = (g, r, terms) => terms.reduce((a, [c, l]) => a + c * g(r - l), 0n);

// Identity 3, the convolution, and identity 10, the general power of the characteristic equation.
const id3 = (g, m, p) => [g(m + p), g(m) * g(p) + g(m - 1) * g(p - 2) + g(m - 2) * g(p - 1)];
const id10 = (g, i, r) => { let s = 0n; for (let j = 0; j <= i; j++) s += binom(i, j) * g(r - i - 2 * j); return [s, g(r)]; };

const results = {};
for (const k of Object.keys(SUMS)) {
  const RMAX = k === '2' || k === '5' ? 20 : 60;
  const bad = []; for (let r = 0; r <= RMAX; r++) { const [a, b] = SUMS[k](zero, r); if (a !== b) bad.push(r); }
  results[k] = { kind: 'sum', rmax: RMAX, bad };
}
for (const k of Object.keys(LAGS)) {
  const { stated, terms } = LAGS[k];
  let least = null;
  for (let t = 0; t <= 20 && least === null; t++) { let all = true; for (let r = t; r <= 60; r++) if (zero(r) !== rhs(zero, r, terms)) { all = false; break; } if (all) least = t; }
  const badTwoSided = []; for (let r = -20; r <= 60; r++) if (n(r) !== rhs(n, r, terms)) badTwoSided.push(r);
  results[k] = { kind: 'lag', stated, least, badTwoSided, maxLag: Math.max(...terms.map((t) => t[1])) };
}
let bad3 = 0, tot3 = 0; for (let m = 0; m <= 25; m++) for (let p = 0; p <= 25; p++) { tot3++; const [a, b] = id3(zero, m, p); if (a !== b) bad3++; }
let bad10 = 0, tot10 = 0; for (let i = 1; i <= 8; i++) for (let r = -8; r <= 55; r++) { tot10++; const [a, b] = id10(n, i, r); if (a !== b) bad10++; }

// The characteristic machinery, from the tool.
const cp = charPoly([1, 0, 1]);
const cf = closedForm([1, 0, 1], [1, 1, 1]);
const gf = generatingFunction([1, 0, 1], [1, 1, 1]);
const psi = cf.rho;

// ---- figure 1: the sequence against psi^r, and the closed form
const RS = Array.from({ length: 41 }, (_, i) => i + 10);
const fig1 = chart({
  title: 'The tiling counts grow like ψʳ, ψ = 1.4655712', xLabel: 'r', yLabel: 'n(r) / ψʳ',
  series: [
    { name: 'exact', kind: 'line', x: RS, y: RS.map((r) => Number(n(r)) / psi ** r) },
    { name: 'closed form', kind: 'dots', x: RS.filter((r) => r % 4 === 2), y: RS.filter((r) => r % 4 === 2).map((r) => cf.at(r) / psi ** r), size: 3.5, colour: 'var(--c-tools)' },
  ],
  desc: 'The tiling count divided by psi to the power r, against r. It settles on a constant, and the tool closed form agrees with the exact big-integer terms.',
  height: 260,
});

// ---- figure 2: stated lower bound against the smallest r that works
const KS = [6, 7, 8, 9, 11];
const fig2 = chart({
  title: 'Where each identity really starts', xLabel: 'identity number in the paper', yLabel: 'smallest r for which it holds',
  series: [
    { name: 'paper', kind: 'dots', x: KS, y: KS.map((k) => results[k].stated), size: 5 },
    { name: 'actual', kind: 'dots', x: KS, y: KS.map((k) => results[k].least), size: 5, colour: 'var(--c-tools)' },
  ],
  xTicks: KS, yDomain: [0, 11],
  desc: 'For each of the five fixed-lag identities, the lower bound the paper states and the smallest r for which it actually holds once terms with negative index are read as zero. The actual bound is two lower every time.',
  height: 250,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'growth', figure(fig1, 'Figure 1. The exact tiling counts divided by ψʳ, where ψ = 1.4655712 is the real root of x³ = x² + 1. The tool’s fitted closed form (dots) lands on the exact big-integer terms.'));
md = inject(md, 'starts', figure(fig2, 'Figure 2. The lower bound the paper states for each fixed-lag identity, against the smallest r for which the identity actually holds when a term of negative index is read as zero. The gap is exactly two in all five cases.'));
fs.writeFileSync(ART, md);

console.log('n_0..n_11:', fwd.slice(0, 12).map(String).join(', '));
console.log('backward n_-1..n_-6:', [1, 2, 3, 4, 5, 6].map((k) => n(-k).toString()).join(', '));
console.log('recurrence holds on the whole two-sided sequence:', Array.from({ length: 120 }, (_, i) => i - 55).every((r) => n(r) === n(r - 1) + n(r - 3)));
for (const k of Object.keys(results)) {
  const R = results[k];
  if (R.kind === 'sum') console.log(`Identity ${k} (sum): failures for r = 0..${R.rmax}:`, R.bad.length ? R.bad.join(',') : 'none');
  else console.log(`Identity ${k} (lags, largest ${R.maxLag}): paper says r >= ${R.stated}; actually holds from r >= ${R.least}; two-sided failures -20..60:`, R.badTwoSided.length ? R.badTwoSided.join(',') : 'none');
}
console.log(`Identity 3: ${tot3 - bad3} of ${tot3} (m, p) pairs hold`);
console.log(`Identity 10: ${tot10 - bad10} of ${tot10} (i, r) pairs hold, two-sided, including r < 3i`);
console.log('charPoly:', cp, ' psi =', psi, ' psi^3 - psi^2 - 1 =', psi ** 3 - psi ** 2 - 1);
console.log('roots:', cf.poles.map((p) => `${p.z[0].toFixed(6)}${p.z[1] >= 0 ? '+' : ''}${p.z[1].toFixed(6)}i`).join(', '));
console.log('generating function: P =', gf.P, ' Q =', gf.Q, ' series:', seriesOf(gf.P, gf.Q, 10).join(', '));
console.log('ratio n_61/n_60 =', Number(n(61)) / Number(n(60)));
console.log('closed form at r = 30:', cf.at(30), ' exact:', n(30).toString());
const pm = periodMod([1, 0, 1], [1, 1, 1], 0, 7); console.log('remainders mod 7 repeat with period', pm && pm.period);
