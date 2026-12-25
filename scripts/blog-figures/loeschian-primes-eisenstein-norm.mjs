// Figures for src/blog/discoveries/loeschian-primes-eisenstein-norm.md, made with the maths of the
// Gaussian integers tool (src/lib/sci/gaussian-integers.ts: norm, splitting, primeAbove, isPrimeEl, factorise).
// Run: node scripts/blog-figures/loeschian-primes-eisenstein-norm.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { norm, splitting, primeAbove, isPrimeInt, isPrimeEl, factorise, fmtEl, normalise } from '../../src/lib/sci/gaussian-integers.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/loeschian-primes-eisenstein-norm.md', import.meta.url);

// The paper's quadratic form is K = a^2 - ab + b^2, which is exactly the tool's Eisenstein norm.
const K = (a, b) => norm('w', [a, b]);
const LIMIT = 100000;
const primes = []; for (let n = 2; n < LIMIT; n++) if (isPrimeInt(n)) primes.push(n);
const pset = new Set(primes);

// --- 1. the paper's three worked values ------------------------------------------------------
const fig2vals = [[13, 4, 1], [19, 5, 2], [37, 7, 3]].map(([p, a, b]) => ({ p, a, b, K: K(a, b), ok: K(a, b) === p, prime: isPrimeEl('w', [a, b]), inWedge: a > 0 && b >= 0 && 2 * b <= a }));

// --- 2. the criterion, exhaustively ----------------------------------------------------------
let critBad = 0;
for (const p of primes) {
  const want = p === 3 ? 'ramified' : p % 3 === 1 ? 'split' : 'inert';
  if (splitting('w', p) !== want) critBad++;
}
// a representation really exists for each, with the right norm
let normBad = 0, inertHasEl = 0;
for (const p of primes) {
  const t = primeAbove('w', p);
  if (splitting('w', p) === 'inert') { if (t) inertHasEl++; } else if (!t || norm('w', t) !== p) normBad++;
}

// --- 3. is the paper's canonical wedge a > 0, 0 <= b <= a/2 unique? ---------------------------
const WEDGE = 20000;
const wedgeReps = (p) => { const out = []; for (let a = 1; 3 * a * a <= 4 * p; a++) for (let b = 0; 2 * b <= a; b++) if (K(a, b) === p) out.push([a, b]); return out; };
let wedgeNone = 0, wedgeMulti = 0, wedgeOk = 0, nonLoeschWedge = 0;
const wedgePts = [];
for (const p of primes) {
  if (p >= WEDGE) break;
  const r = wedgeReps(p);
  if (p === 3 || p % 3 === 1) { if (r.length === 0) wedgeNone++; else if (r.length > 1) wedgeMulti++; else { wedgeOk++; if (p < 1500) wedgePts.push(r[0]); } }
  else if (r.length) nonLoeschWedge++;
}

// --- 4. the twin-prime theorem, and the two neighbours the paper does not do ------------------
const pairStats = (gap) => {
  const list = primes.filter((p) => p > 3 && p + gap < LIMIT && pset.has(p + gap));
  let smallSplit = 0, bigSplit = 0, both = 0, neither = 0, mixed = 0;
  for (const p of list) {
    const a = splitting('w', p) === 'split', b = splitting('w', p + gap) === 'split';
    if (a) smallSplit++; if (b) bigSplit++;
    if (a && b) both++; else if (!a && !b) neither++; else mixed++;
  }
  return { gap, pairs: list.length, smallSplit, bigSplit, both, neither, mixed };
};
const pairs = [2, 4, 6].map(pairStats);

// --- 5. the prime race between the two classes -----------------------------------------------
const XS = [], DIFF = [];
let c1 = 0, c2 = 0, everAhead = 0, worst = 0;
const marks = new Set([100, 300, 1000, 3000, 10000, 30000, 100000]);
const table = [];
primes.forEach((p, i) => {
  if (p % 3 === 1) c1++; else if (p % 3 === 2) c2++;
  const d = c1 - c2;
  if (d > 0) everAhead++;
  if (d < worst) worst = d;
  if (i % 48 === 0 || i === primes.length - 1) { XS.push(p); DIFF.push(d); }
});
for (const x of [...marks].sort((a, b) => a - b)) {
  let a = 0, b = 0; for (const p of primes) { if (p > x) break; if (p % 3 === 1) a++; else if (p % 3 === 2) b++; }
  table.push({ x, loeschian: a + 1, nonLoeschian: b, diff: a - b }); // +1 for p = 3 itself
}


// --- charts ----------------------------------------------------------------------------------
const maxA = Math.max(...wedgePts.map((q) => q[0]));
const fig1 = chart({
  title: 'Every Löschian prime below 1500, as (a, b)', xLabel: 'a', yLabel: 'b',
  series: [
    { name: 'primes', kind: 'dots', x: wedgePts.map((q) => q[0]), y: wedgePts.map((q) => q[1]), size: 2.2 },
    { name: 'b = a/2', kind: 'line', x: [0, maxA], y: [0, maxA / 2] },
  ],
  xDomain: [0, maxA], yDomain: [0, maxA / 2 + 1],
  desc: 'The Loeschian primes below 1500 each have exactly one representation a^2 - ab + b^2 with a > 0 and 0 <= b <= a/2, and all of them lie in that wedge under the line b = a/2.',
  height: 265,
});
const fig2 = chart({
  title: 'The race: primes 1 mod 3 minus primes 2 mod 3', xLabel: 'x', yLabel: 'count difference up to x',
  series: [{ name: '', noLegend: true, kind: 'line', x: XS, y: DIFF }],
  xDomain: [0, LIMIT], yDomain: [Math.min(...DIFF) - 2, 4], hlines: [{ y: 0, text: 'equal numbers' }],
  desc: 'Up to 100,000 the primes 2 mod 3 lead the primes 1 mod 3 almost everywhere, so Loeschian primes stay the smaller class all the way.',
  height: 260,
});

console.log(JSON.stringify({ fig2vals, primes: primes.length, critBad, normBad, inertHasEl, wedge: { WEDGE, wedgeOk, wedgeNone, wedgeMulti, nonLoeschWedge, plotted: wedgePts.length }, pairs, table, everAhead, worst, racePoints: DIFF.length, loeschianBelowLimit: c1 + 1, nonLoeschianBelowLimit: c2, fac397: factorise('w', [397, 0]).primes.map((x) => ({ p: fmtEl('w', x.p), norm: x.norm })), fac13: factorise('w', [13, 0]).primes.map((x) => ({ p: fmtEl('w', x.p), norm: x.norm })) }, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'wedge', figure(fig1, 'Figure 1. Each Löschian prime below 1500 written in the paper\'s canonical form, with a on the across axis and b up. Every point lies in the wedge under b = a/2, and each prime appears exactly once: the paper\'s normalisation really is unique. Computed from the Gaussian integers tool\'s Eisenstein norm.'));
  md = inject(md, 'race', figure(fig2, 'Figure 2. How many more primes below x are 1 mod 3 (Löschian) than 2 mod 3 (not). The line stays below zero almost the whole way, so the Löschian primes are the smaller of the two classes at nearly every x up to 100,000.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
