// Figures for src/blog/discoveries/mergesort-best-case-comparisons-closed-form-checked.md, made with the
// maths of the Algorithm visualiser (src/lib/sci/algoviz.ts: sortOps records every comparison, countOps counts them).
// Run: node scripts/blog-figures/mergesort-best-case-comparisons-closed-form-checked.mjs
import fs from 'node:fs';
import { sortOps, countOps, makeList, SORTS } from '../../src/lib/sci/algoviz.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mergesort-best-case-comparisons-closed-form-checked.md', import.meta.url);

// --- The paper's two expressions. Suchenek, M. A. (2026), Mathematics 14(4): 733, doi:10.3390/math14040733 (CC BY 4.0).
// Recurrence: B(1) = 0, B(n) = floor(n/2) + B(floor(n/2)) + B(ceil(n/2)).
const bm = new Map([[1, 0]]);
const B = (n) => { if (bm.has(n)) return bm.get(n); const v = Math.floor(n / 2) + B(Math.floor(n / 2)) + B(Math.ceil(n / 2)); bm.set(n, v); return v; };
// Closed form: B(n) = (n/2)(floor(lg n) + 1) - sum_{k=0}^{floor(lg n)} 2^k Zigzag(n / 2^(k+1)),
// with Zigzag(x) = min(x - floor(x), ceil(x) - x).
const zig = (x) => Math.min(x - Math.floor(x), Math.ceil(x) - x);
const Bclosed = (n) => { const L = Math.floor(Math.log2(n)); let s = 0; for (let k = 0; k <= L; k++) s += 2 ** k * zig(n / 2 ** (k + 1)); return (n / 2) * (L + 1) - s; };
// The same recurrence counts the 1-bits of 0, 1, ..., n-1 (the paper's sum-of-digits link).
const bits = (i) => { let t = 0; while (i) { t += i & 1; i >>= 1; } return t; };
const digitSum = [0]; { let s = 0; for (let i = 0; i < 6000; i++) { s += bits(i); digitSum.push(s); } }
// The cost when the LEFT half runs out first, which is what the tool's split does on a sorted list.
const cm = new Map([[1, 0]]);
const C = (n) => { if (cm.has(n)) return cm.get(n); const v = Math.ceil(n / 2) + C(Math.floor(n / 2)) + C(Math.ceil(n / 2)); cm.set(n, v); return v; };
// Merges whose part has an odd length (the gap between the two).
const om = new Map([[1, 0]]);
const ODD = (n) => { if (om.has(n)) return om.get(n); const v = (n % 2) + ODD(Math.floor(n / 2)) + ODD(Math.ceil(n / 2)); om.set(n, v); return v; };

const up = (n) => Array.from({ length: n }, (_, i) => i + 1);
const cmps = (a) => countOps(sortOps('merge', a)).comparisons;
const worstUB = (n) => (n < 2 ? 0 : n * Math.ceil(Math.log2(n)) - 2 ** Math.ceil(Math.log2(n)) + 1);

// --- Check 1: the closed form, the digit-sum identity and the tool's counter, for every n up to 600.
let fails = { closed: 0, digits: 0, reversed: 0, sorted: 0, gap: 0 };
for (let n = 1; n <= 600; n++) {
  if (Math.abs(Bclosed(n) - B(n)) > 1e-9) fails.closed++;
  if (digitSum[n] !== B(n)) fails.digits++;
  if (cmps(up(n).reverse()) !== B(n)) fails.reversed++;
  if (cmps(up(n)) !== C(n)) fails.sorted++;
  if (C(n) - B(n) !== ODD(n)) fails.gap++;
}
// --- Check 2: brute force over every permutation, small n: nothing beats B(n).
const brute = [];
for (let n = 2; n <= 8; n++) {
  let lo = Infinity, hi = 0;
  const a = up(n), perm = (k) => { if (k === n) { const c = cmps(a.slice()); if (c < lo) lo = c; if (c > hi) hi = c; return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; perm(k + 1); [a[k], a[i]] = [a[i], a[k]]; } };
  perm(0);
  brute.push({ n, min: lo, max: hi, B: B(n), worstUB: worstUB(n), sorted: cmps(up(n)) });
}

// --- Figure 1: comparisons against n, four input kinds plus the textbook worst-case bound.
const NS = Array.from({ length: 120 }, (_, i) => i + 1);
const fig1 = chart({
  title: 'Merge sort: comparisons on 1 to 120 values',
  xLabel: 'Length of the list, n', yLabel: 'Key comparisons',
  series: [
    { name: 'Worst case, n⌈lg n⌉ − 2^⌈lg n⌉ + 1', kind: 'line', x: NS, y: NS.map(worstUB), colour: 'var(--muted)', dash: '4 4' },
    { name: 'Random list', kind: 'line', x: NS, y: NS.map((n) => cmps(makeList(n, 'random', 7))), colour: 'var(--ink)' },
    { name: 'Already sorted', kind: 'line', x: NS, y: NS.map((n) => cmps(up(n))), colour: 'var(--c-blog)' },
    { name: 'Reverse sorted = B(n)', kind: 'line', x: NS, y: NS.map((n) => cmps(up(n).reverse())), colour: 'var(--c-tools)' },
  ],
  xDomain: [1, 120], yDomain: [0, 760],
  desc: 'Comparison counts recorded by the Algorithm visualiser for merge sort on lists of 1 to 120 values. The reverse-sorted line is the paper’s B(n); the already-sorted line sits above it; a random list costs more again; the dashed line is the textbook worst-case bound.',
  height: 300,
});

// --- Figure 2: the fluctuating part of B(n), which is what the closed form captures.
const LOG = []; const RES = [];
for (let n = 2; n <= 512; n++) { LOG.push(+Math.log2(n).toFixed(3)); RES.push(+((B(n) - (n / 2) * Math.log2(n)) / n).toFixed(4)); }
const fig2 = chart({
  title: 'What the closed form adds: B(n) minus (n/2) lg n, per element',
  xLabel: 'Length of the list, n (doubling)', yLabel: '(B(n) − (n/2) lg n) ÷ n',
  series: [{ name: '', noLegend: true, kind: 'line', x: LOG, y: RES, colour: 'var(--c-blog)' }],
  xDomain: [1, 9], xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9], xFmt: (v) => String(2 ** v),
  hlines: [{ y: 0, text: 'powers of two' }],
  desc: 'The difference between B(n) and the smooth estimate (n/2) lg n, divided by n, for every n from 2 to 512 on a doubling axis. It is zero at every power of two and repeats the same shape in each octave.',
  height: 280,
});

const resMax = Math.max(...RES), resAt = 2 ** LOG[RES.indexOf(resMax)];
const zigTerms = (() => { const n = 100, L = Math.floor(Math.log2(n)); return Array.from({ length: L + 1 }, (_, k) => ({ k, x: n / 2 ** (k + 1), zig: zig(n / 2 ** (k + 1)), term: 2 ** k * zig(n / 2 ** (k + 1)) })); })();

console.log(JSON.stringify({
  fails, first16: NS.slice(0, 16).map(B), brute,
  n100: { B: B(100), C: C(100), gap: C(100) - B(100), odd: ODD(100), random: cmps(makeList(100, 'random', 7)), worstUB: worstUB(100), closed: Bclosed(100), smooth: 50 * 7, zigSum: 350 - Bclosed(100), digitSum: digitSum[100] },
  zigTerms,
  big: [128, 129, 255, 256, 1000, 1024, 2000, 5000].map((n) => ({ n, B: B(n), closed: Bclosed(n), digitSum: digitSum[n], C: C(n), gap: C(n) - B(n) })),
  resMax: +resMax.toFixed(5), resAt,
  allSorts: SORTS.map((s) => ({ id: s.id, ...countOps(sortOps(s.id, up(100).reverse())) })),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'counts', figure(fig1, 'Figure 1. Comparison counts recorded by the Algorithm visualiser for merge sort on lists of 1 to 120 values. The lowest line is the reverse-sorted list, and it equals the paper’s B(n) at every length. An already-sorted list costs more, because of which half this implementation hands to the merge first. The dashed line is the textbook worst-case bound.'));
  md = inject(md, 'residual', figure(fig2, 'Figure 2. B(n) minus the smooth estimate (n/2) lg n, divided by n, for every n up to 512. This is the part the paper’s closed form has to describe: it returns to zero at each power of two and repeats the same shape in every octave.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
