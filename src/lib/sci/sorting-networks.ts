// #T2050 Sorting networks: pure code, no DOM.
// A network is a list of comparators [i, j] with i < j: after it, wire i holds the smaller value and wire j the larger.
export type Cmp = [number, number];

/** Seeded generator (mulberry32, Tommy Ettinger, public domain). */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- families ----------
export const bubble = (n: number): Cmp[] => { const c: Cmp[] = []; for (let p = 0; p < n - 1; p++) for (let i = 0; i < n - 1 - p; i++) c.push([i, i + 1]); return c; };
export const insertion = (n: number): Cmp[] => { const c: Cmp[] = []; for (let i = 1; i < n; i++) for (let j = i; j >= 1; j--) c.push([j - 1, j]); return c; };
/** Odd-even transposition: n rounds sort n values (Knuth 5.3.4 exercise; Habermann 1972). `rounds` can be cut short to break it. */
export const oddEvenTransposition = (n: number, rounds = n): Cmp[] => { const c: Cmp[] = []; for (let r = 0; r < rounds; r++) for (let i = r % 2; i + 1 < n; i += 2) c.push([i, i + 1]); return c; };
/** Batcher's odd-even merge sort (Batcher 1968), any n: the power-of-two network with the comparators that reach past n dropped. */
export function batcher(n: number): Cmp[] {
  const c: Cmp[] = [];
  for (let p = 1; p < n; p *= 2) for (let k = p; k >= 1; k = Math.floor(k / 2)) for (let j = k % p; j <= n - 1 - k; j += 2 * k) for (let i = 0; i <= Math.min(k - 1, n - j - k - 1); i++) if (Math.floor((i + j) / (2 * p)) === Math.floor((i + j + k) / (2 * p))) c.push([i + j, i + j + k]);
  return c;
}
/** Bitonic sort (Batcher 1968) in the form where every comparator puts the smaller value on the upper wire; extra wires past n dropped. */
export function bitonic(n: number): Cmp[] {
  let N = 1; while (N < n) N *= 2; const c: Cmp[] = [];
  for (let k = 2; k <= N; k *= 2) { for (let i = 0; i < N; i++) { if ((i & (k / 2)) === 0) { const l = i ^ (k - 1); if (l < n && i < n) c.push([i, l]); } } for (let j = k / 4; j >= 1; j = Math.floor(j / 2)) for (let i = 0; i < N; i++) if ((i & j) === 0) { const l = i ^ j; if (i < n && l < n) c.push([i, l]); } }
  return c;
}
const L = (...layers: number[][][]): Cmp[] => layers.flat() as Cmp[];
/** Smallest known networks (sizes from Knuth, The Art of Computer Programming vol. 3, section 5.3.4; every one is re-checked by the 0-1 test in tests/eqviz2/sorting-networks.mjs). */
export const BEST: Record<number, Cmp[]> = {
  2: [[0, 1]],
  3: [[0, 1], [1, 2], [0, 1]],
  4: L([[0, 2], [1, 3]], [[0, 1], [2, 3]], [[1, 2]]),
  5: L([[0, 3], [1, 4]], [[0, 2], [1, 3]], [[0, 1], [2, 4]], [[1, 2], [3, 4]], [[2, 3]]),
  6: L([[0, 5], [1, 3], [2, 4]], [[1, 2], [3, 4]], [[0, 3], [2, 5]], [[0, 1], [2, 3], [4, 5]], [[1, 2], [3, 4]]),
  7: L([[0, 6], [2, 3], [4, 5]], [[0, 2], [1, 4], [3, 6]], [[0, 1], [2, 5], [3, 4]], [[1, 2], [4, 6]], [[2, 3], [4, 5]], [[1, 2], [3, 4], [5, 6]]),
  8: L([[0, 2], [1, 3], [4, 6], [5, 7]], [[0, 4], [1, 5], [2, 6], [3, 7]], [[0, 1], [2, 3], [4, 5], [6, 7]], [[2, 4], [3, 5]], [[1, 4], [3, 6]], [[1, 2], [3, 4], [5, 6]]),
  9: L([[0, 3], [1, 7], [2, 5], [4, 8]], [[0, 7], [2, 4], [3, 8], [5, 6]], [[0, 2], [1, 3], [4, 5], [7, 8]], [[1, 4], [3, 6], [5, 7]], [[0, 1], [2, 4], [3, 5], [6, 8]], [[2, 3], [4, 5], [6, 7]], [[1, 2], [3, 4], [5, 6]]),
};
/** Best known sizes for 2..16 (Knuth): shown in the chart as a dotted line even where no drawing is included. */
export const BEST_SIZE: Record<number, number> = { 2: 1, 3: 3, 4: 5, 5: 9, 6: 12, 7: 16, 8: 19, 9: 25, 10: 29, 11: 35, 12: 39, 13: 45, 14: 51, 15: 56, 16: 60 };

export type Family = 'bubble' | 'insertion' | 'oet' | 'batcher' | 'bitonic' | 'best';
export const FAMILIES: { id: Family; name: string; note: string }[] = [
  { id: 'bubble', name: 'Bubble sort', note: 'n(n−1)/2 comparators, depth 2n−3. Simple, and slow because the comparators form a long chain.' },
  { id: 'insertion', name: 'Insertion sort', note: 'The same comparators as bubble sort in a different order: n(n−1)/2 of them, depth 2n−3.' },
  { id: 'oet', name: 'Odd-even transposition', note: 'n rounds of neighbour comparisons, odd pairs then even pairs. Depth only n, but about n²/2 comparators.' },
  { id: 'batcher', name: 'Batcher odd-even merge sort', note: 'Merge sorted halves with a clever odd-even merge. About n(log n)²/4 comparators, depth (log n)(log n + 1)/2.' },
  { id: 'bitonic', name: 'Bitonic sort', note: 'Build a bitonic sequence (up then down), then split it with half-cleaners. A little bigger than Batcher, very regular, the favourite on GPUs.' },
  { id: 'best', name: 'Best known', note: 'Smallest known size, found by hand and by computer search (Knuth lists them to n = 16). Drawn here for n up to 9; larger sizes appear only in the chart.' },
];
export function make(f: Family, n: number, rounds?: number): Cmp[] | null {
  if (n < 2) return [];
  switch (f) { case 'bubble': return bubble(n); case 'insertion': return insertion(n); case 'oet': return oddEvenTransposition(n, rounds ?? n); case 'batcher': return batcher(n); case 'bitonic': return bitonic(n); case 'best': return BEST[n] ?? null; }
}

// ---------- layers, size, depth ----------
/** Greedy layers: a comparator goes into the first layer after the last one that used either of its wires. */
export function layers(net: Cmp[], n: number): Cmp[][] {
  const last = new Array(n).fill(-1), out: Cmp[][] = [];
  for (const [i, j] of net) { const l = Math.max(last[i], last[j]) + 1; (out[l] ||= []).push([i, j]); last[i] = last[j] = l; }
  return out.map((x) => x || []);
}
export const depth = (net: Cmp[], n: number) => layers(net, n).length;
/** Drawing positions: each comparator gets a column; comparators of one layer whose wire spans overlap are put in side-by-side columns. */
export function layout(net: Cmp[], n: number): { cols: number; items: { i: number; j: number; col: number; layer: number; idx: number }[] } {
  const last = new Array(n).fill(-1), lay: { i: number; j: number; layer: number; idx: number }[][] = [];
  net.forEach(([i, j], idx) => { const l = Math.max(last[i], last[j]) + 1; (lay[l] ||= []).push({ i, j, layer: l, idx }); last[i] = last[j] = l; });
  let col = 0; const items: { i: number; j: number; col: number; layer: number; idx: number }[] = [];
  for (const g of lay) { if (!g) continue; const slots: { hi: number }[] = []; const sorted = [...g].sort((a, b) => a.i - b.i);
    for (const c of sorted) { let s = slots.findIndex((x) => x.hi < c.i); if (s < 0) { s = slots.length; slots.push({ hi: c.j }); } else slots[s].hi = c.j; items.push({ ...c, col: col + s }); }
    col += slots.length; }
  return { cols: col, items };
}

// ---------- running values ----------
/** The values after each layer (states[0] is the input) and which comparators swapped in each layer. */
export function trace(values: number[], lay: Cmp[][]): { states: number[][]; swaps: boolean[][] } {
  const states = [values.slice()], swaps: boolean[][] = [];
  for (const g of lay) { const v = states[states.length - 1].slice(), s: boolean[] = []; for (const [i, j] of g) { if (v[i] > v[j]) { const t = v[i]; v[i] = v[j]; v[j] = t; s.push(true); } else s.push(false); } states.push(v); swaps.push(s); }
  return { states, swaps };
}
export function run(net: Cmp[], values: number[]): number[] { const v = values.slice(); for (const [i, j] of net) if (v[i] > v[j]) { const t = v[i]; v[i] = v[j]; v[j] = t; } return v; }
export const isSorted = (v: number[]) => v.every((x, i) => i === 0 || v[i - 1] <= x);

// ---------- the 0-1 principle ----------
/** Bit i of the input mask is the value on wire i. A sorted result has its ones on the top wires. */
export function zeroOne(net: Cmp[], n: number): { total: number; failures: number; first: number | null; firstOut: number | null } {
  const total = 2 ** n; let failures = 0, first: number | null = null, firstOut: number | null = null, firstPop = 99;
  for (let x = 0; x < total; x++) {
    let v = x; for (const [i, j] of net) { if (((v >> i) & 1) > ((v >> j) & 1)) v ^= (1 << i) | (1 << j); }
    let k = 0, y = x; while (y) { k += y & 1; y >>>= 1; }
    const want = k === 0 ? 0 : ((1 << k) - 1) << (n - k);
    if (v !== want) { failures++; if (k < firstPop || (k === firstPop && first !== null && x < first)) { first = x; firstOut = v; firstPop = k; } }
  }
  return { total, failures, first, firstOut };
}
export const bits = (x: number, n: number) => Array.from({ length: n }, (_, i) => (x >> i) & 1);
/** Share of random permutations of 1..n that the network sorts (sampled, seeded). */
export function permutationShare(net: Cmp[], n: number, trials: number, seed = 1): number {
  const r = rng(seed); let ok = 0;
  for (let t = 0; t < trials; t++) { const v = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const s = v[i]; v[i] = v[j]; v[j] = s; } if (isSorted(run(net, v))) ok++; }
  return ok / trials;
}
/** Smallest permutation input (as a list) that the network fails to sort, by trying random shuffles. */
export function failingPermutation(net: Cmp[], n: number, seed = 5, tries = 200000): number[] | null {
  const r = rng(seed); for (let t = 0; t < tries; t++) { const v = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const s = v[i]; v[i] = v[j]; v[j] = s; } if (!isSorted(run(net, v))) return v; } return null;
}
/** Network of any family with the comparator at index k removed. */
export const without = (net: Cmp[], k: number): Cmp[] => net.filter((_, i) => i !== k);
/** Reference growth: n (log2 n)^2 / 4, the leading term of Batcher's size. */
export const nlog2 = (n: number) => (n * Math.log2(n) ** 2) / 4;
/** Closed forms for powers of two, p = log2 n: Batcher (p²−p+4)·2^(p−2) − 1 comparators; bitonic 2^(p−2)·p(p+1); both have depth p(p+1)/2. */
export const batcherSize = (p: number) => (p * p - p + 4) * 2 ** (p - 2) - 1;
export const bitonicSize = (p: number) => (2 ** p / 4) * p * (p + 1);
export const pow2Depth = (p: number) => (p * (p + 1)) / 2;
