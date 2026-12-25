// Figures for src/blog/discoveries/integer-partition-splitting-largest-part.md, made with the maths of the
// Integer partitions tool (src/lib/sci/integer-partitions.ts: partitionTable, restrictedCounts).
// Run: node scripts/blog-figures/integer-partition-splitting-largest-part.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { restrictedCounts, partitionCount, listPartitions } from '../../src/lib/sci/integer-partitions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/integer-partition-splitting-largest-part.md', import.meta.url);

// --- the two families the paper defines -------------------------------------------------------
// p*(n, k): partitions of n whose LARGEST part is at most k. The tool's 'maxpart' restriction.
const pStar = (n, k) => (n === 0 ? 1n : k <= 0 ? 0n : restrictedCounts('maxpart', n, k)[n]);
// p-hat(n, k): partitions of n whose SMALLEST part is at least k, i.e. parts drawn from {k, k+1, ...}.
const pHat = (n, k) => {
  if (k <= 1) return partitionCount(n);
  const set = []; for (let a = k; a <= n; a++) set.push(a);
  return restrictedCounts('set', n, 0, set)[n];
};
// Block sizes of the two one-level splits.
const byLargest = (n) => Array.from({ length: n }, (_, i) => pStar(n - (i + 1), i + 1)); // largest part exactly k
const bySmallest = (n) => Array.from({ length: n }, (_, i) => pHat(n, i + 1) - pHat(n, i + 2)); // smallest part exactly k

// --- 1. the paper's own stated values ---------------------------------------------------------
const stated = { pHat82: pHat(8, 2), pStar82: pStar(8, 2), p8: partitionCount(8) };
// brute force from the tool's own partition lister, as an independent check
const brute = (n, test) => listPartitions(n).filter(test).length;
const bruteOk = brute(8, (l) => Math.min(...l) >= 2) === Number(stated.pHat82) && brute(8, (l) => Math.max(...l) <= 2) === Number(stated.pStar82);
// the paper's recurrence p*(n,k) = p*(n-k,k) + p*(n,k-1) for 1 <= k < n
let recTotal = 0, recBad = 0;
for (let n = 1; n <= 60; n++) for (let k = 1; k < n; k++) { recTotal++; if (pStar(n, k) !== pStar(n - k, k) + pStar(n, k - 1)) recBad++; }
// conjugation: largest part <= k  <->  at most k parts
let conjBad = 0;
for (let n = 1; n <= 60; n++) for (let k = 1; k <= n; k++) if (pStar(n, k) !== restrictedCounts('atmost', n, k)[n]) conjBad++;

// --- 2. block sizes and balance ---------------------------------------------------------------
const NS = [20, 30, 40, 50, 60, 80, 100, 120, 150, 200];
const maxOf = (A) => A.reduce((a, b) => (b > a ? b : a), 0n);
const pct = (a, b) => Number((a * 100000n) / b) / 1000;
const rows = NS.map((n) => {
  const L = byLargest(n), S = bySmallest(n), tot = partitionCount(n);
  return {
    n, tot, sumsL: L.reduce((a, b) => a + b, 0n) === tot, sumsS: S.reduce((a, b) => a + b, 0n) === tot,
    shareL: pct(maxOf(L), tot), shareS: pct(maxOf(S), tot), argL: L.indexOf(maxOf(L)) + 1,
    firstIsPnm1: S[0] === partitionCount(n - 1),
  };
});

// --- 3. best possible speed-up: longest-processing-time first on T threads ---------------------
const lpt = (blocks, T) => {
  const b = blocks.filter((v) => v > 0n).sort((x, y) => (y > x ? 1 : y < x ? -1 : 0)), load = new Array(T).fill(0n);
  for (const v of b) { let i = 0; for (let j = 1; j < T; j++) if (load[j] < load[i]) i = j; load[i] += v; }
  return maxOf(load);
};
const speed = (n, T) => {
  const tot = partitionCount(n);
  const f = (B) => Number((tot * 10000n) / lpt(B, T)) / 10000;
  return { T, L: f(byLargest(n)), S: f(bySmallest(n)) };
};
const sp100 = [8, 64, 256].map((T) => speed(100, T)), sp200 = [8, 64, 256].map((T) => speed(200, T));
const ceil = (n) => Number((partitionCount(n) * 100000n) / partitionCount(n - 1)) / 100000; // p(n)/p(n-1)

// --- charts -----------------------------------------------------------------------------------
const N1 = 100, L1 = byLargest(N1), S1 = bySmallest(N1);
const lg = (v) => (v > 0n ? Math.log10(Number(v)) : null);
const ks = Array.from({ length: N1 }, (_, i) => i + 1);
const fig1 = chart({
  title: 'Block sizes for n = 100, by which part you fix', xLabel: 'k (the part that is fixed)', yLabel: 'partitions in the block (log scale)',
  series: [
    { name: 'largest part = k', kind: 'line', x: ks, y: L1.map((v) => (lg(v) === null ? NaN : +lg(v).toFixed(3))) },
    { name: 'smallest part = k', kind: 'line', x: ks, y: S1.map((v) => (lg(v) === null ? NaN : +lg(v).toFixed(3))) },
  ],
  xDomain: [1, 100], yDomain: [0, 8.5], yFmt: (t) => (Number.isInteger(t) ? '1e' + t : ''),
  desc: 'For n = 100 the largest-part blocks rise to about 11 million near k = 18 and fall away smoothly, while the smallest-part blocks start at 169 million for k = 1 and collapse at once.',
  height: 270,
});
const fig2 = chart({
  title: 'The biggest block, as a share of all p(n) partitions', xLabel: 'n', yLabel: 'biggest block (% of p(n))',
  series: [
    { name: 'split on largest part', kind: 'line', x: rows.map((r) => r.n), y: rows.map((r) => +r.shareL.toFixed(2)) },
    { name: 'split on smallest part', kind: 'line', x: rows.map((r) => r.n), y: rows.map((r) => +r.shareS.toFixed(2)) },
  ],
  xDomain: [20, 200], yDomain: [0, 100],
  desc: 'As n grows from 20 to 200 the biggest largest-part block falls from 14.4 % to 4.0 % of all partitions, while the biggest smallest-part block rises from 78.1 % to 91.8 %.',
  height: 260,
});

const out = { stated: { pHat82: String(stated.pHat82), pStar82: String(stated.pStar82), p8: String(stated.p8), bruteOk }, recTotal, recBad, conjBad, rows: rows.map((r) => ({ ...r, tot: String(r.tot) })), sp100, sp200, ceil100: ceil(100), ceil200: ceil(200) };
console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'blocks', figure(fig1, 'Figure 1. How many partitions of 100 sit in each block of the two one-level splits, on a log scale. Fixing the largest part spreads the 190,569,292 partitions over 100 blocks of comparable size; fixing the smallest part puts 169,229,875 of them (88.8 %) in the single block k = 1. Computed with the Integer partitions tool\'s own counting functions.'));
  md = inject(md, 'imbalance', figure(fig2, 'Figure 2. The biggest block as a percentage of p(n), for n from 20 to 200. The largest-part split improves as n grows; the smallest-part split gets steadily worse, because its first block is exactly p(n - 1).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
