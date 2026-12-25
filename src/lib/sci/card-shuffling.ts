// Card shuffling: riffle (Gilbert-Shannon-Reeds) mixing time, perfect faro shuffles, slow shuffles, guessing games and the naive-swap bug.
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const identity = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
export const factorial = (n: number) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };

/** Eulerian numbers A(n, d): permutations of n with d descents, d = 0 .. n-1. */
export function eulerian(n: number): number[] {
  let row = [1];
  for (let m = 2; m <= n; m++) { const nx = new Array(m).fill(0); for (let d = 0; d < m; d++) nx[d] = (d + 1) * (row[d] ?? 0) + (m - d) * (row[d - 1] ?? 0); row = nx; }
  return row;
}
/** Chance that an a-shuffle (a = 2^k riffles) produces one particular permutation with r rising sequences: C(a + n - r, n) / a^n. */
export function aShuffleProb(n: number, a: number, r: number): number {
  if (r > a) return 0;
  let p = 1; for (let i = 1; i <= n; i++) p *= (a - r + i) / (a * i);
  return p;
}
/** Exact total variation distance from uniform after an a-shuffle of n cards (Bayer and Diaconis 1992). */
export function tvAShuffle(n: number, a: number): number {
  const A = eulerian(n), u = 1 / factorial(n); let s = 0;
  for (let d = 0; d < n; d++) s += A[d] * Math.abs(aShuffleProb(n, a, d + 1) - u);
  return s / 2;
}
/** Total variation after k riffle shuffles, k = 0 .. kmax. */
export const tvAfterRiffles = (n: number, kmax: number) => Array.from({ length: kmax + 1 }, (_, k) => tvAShuffle(n, 2 ** k));
/** Rising sequences of a deck (deck[pos] = card, cards 1..n in the starting order): 1 + number of i where card i+1 lies above card i. */
export function risingSequences(deck: number[]): number {
  const pos = new Array(deck.length + 2).fill(0); deck.forEach((c, p) => { pos[c] = p; });
  let r = 1; for (let i = 1; i < deck.length; i++) if (pos[i + 1] < pos[i]) r++;
  return r;
}
/** Index (0-based) of the rising sequence each card belongs to. */
export function sequenceIndex(deck: number[]): number[] {
  const pos = new Array(deck.length + 2).fill(0); deck.forEach((c, p) => { pos[c] = p; });
  const idx = new Array(deck.length + 1).fill(0); let r = 0;
  for (let i = 1; i <= deck.length; i++) { if (i > 1 && pos[i] < pos[i - 1]) r++; idx[i] = r; }
  return deck.map((c) => idx[c]);
}
/** One riffle shuffle under the Gilbert-Shannon-Reeds model: cut Binomial(n, 1/2), then drop cards with chance proportional to each packet's size. */
export function riffle(deck: number[], rand: () => number): number[] {
  const n = deck.length; let c = 0; for (let i = 0; i < n; i++) if (rand() < 0.5) c++;
  let l = c, r = n - c, i = 0, j = c; const out: number[] = [];
  while (l > 0 || r > 0) { if (rand() * (l + r) < l) { out.push(deck[i++]); l--; } else { out.push(deck[j++]); r--; } }
  return out;
}
/** Exact GSR distribution for n cards by enumerating the 2^n cut-and-drop patterns (small n only). */
export function riffleDistribution(n: number): Map<string, number> {
  const m = new Map<string, number>(), base = identity(n);
  for (let mask = 0; mask < 2 ** n; mask++) {
    const c = n - popcount(mask); // bit = 1: card dropped from the lower packet; zeros come from the top packet
    let i = 0, j = c; const out: number[] = [];
    for (let b = 0; b < n; b++) out.push((mask >> b) & 1 ? base[j++] : base[i++]);
    const k = out.join(','); m.set(k, (m.get(k) ?? 0) + 1 / 2 ** n);
  }
  return m;
}
const popcount = (x: number) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };

/** Perfect (faro) shuffle as a position map: where the card at position p goes. */
export function faroMap(n: number, kind: 'out' | 'in'): number[] {
  const top = kind === 'out' ? Math.ceil(n / 2) : Math.floor(n / 2), m = new Array(n);
  for (let p = 0; p < n; p++) m[p] = p < top ? (kind === 'out' ? 2 * p : 2 * p + 1) : (kind === 'out' ? 2 * (p - top) + 1 : 2 * (p - top));
  return m;
}
export const faro = (deck: number[], kind: 'out' | 'in') => { const m = faroMap(deck.length, kind), o = new Array(deck.length); deck.forEach((c, p) => { o[m[p]] = c; }); return o; };
/** Number of faro shuffles that bring the deck back to its starting order. */
export function faroOrder(n: number, kind: 'out' | 'in'): number {
  if (n < 2) return 1; const m = faroMap(n, kind); let cur = identity(n), k = 0;
  const id = identity(n).join(',');
  do { const o = new Array(n); cur.forEach((c, p) => { o[m[p]] = c; }); cur = o; k++; } while (cur.join(',') !== id && k <= 4 * n);
  return k;
}
/** Multiplicative order of 2 modulo m (m odd, m > 1), 0 when m = 1. */
export function orderOfTwo(m: number): number { if (m <= 1) return 1; let x = 2 % m, k = 1; while (x !== 1) { x = (x * 2) % m; k++; } return k; }

/** Top-to-random: strong stationary time T = 1 + time for the original bottom card to reach the top. Returns P(T > t) for t = 0 .. tmax (an upper bound on the total variation distance). */
export function topToRandomBound(n: number, tmax: number): number[] {
  // state k = cards under the marked card (0 .. n-1); moves up with chance (k + 1) / n; done after reaching n-1 and one more step
  let v = new Array(n + 1).fill(0); v[0] = 1; const out = [1];
  for (let t = 1; t <= tmax; t++) {
    const w = new Array(n + 1).fill(0);
    for (let k = 0; k <= n; k++) { if (!v[k]) continue; if (k === n) w[n] += v[k]; else if (k === n - 1) w[n] += v[k]; else { const q = (k + 1) / n; w[k + 1] += v[k] * q; w[k] += v[k] * (1 - q); } }
    v = w; out.push(1 - v[n]);
  }
  return out;
}
/** Expected strong stationary time n * H(n-1) + 1 of top-to-random. */
export const topToRandomMean = (n: number) => { let h = 0; for (let k = 1; k <= n - 1; k++) h += 1 / k; return n * h + 1; };

export type Method = 'riffle' | 'top' | 'overhand' | 'transpose';
/** One step of a shuffle (in place on a copy). overhand: every card starts a new packet with chance p, packets are put back in reverse order. */
export function step(deck: number[], m: Method, rand: () => number, p = 0.1): number[] {
  const n = deck.length;
  if (m === 'riffle') return riffle(deck, rand);
  if (m === 'top') { const d = deck.slice(), c = d.shift()!; d.splice(Math.floor(rand() * n), 0, c); return d; }
  if (m === 'transpose') { const d = deck.slice(), i = Math.floor(rand() * n), j = Math.floor(rand() * n), t = d[i]; d[i] = d[j]; d[j] = t; return d; }
  const packets: number[][] = []; let cur: number[] = [];
  for (let i = 0; i < n; i++) { if (cur.length && rand() < p) { packets.push(cur); cur = []; } cur.push(deck[i]); } packets.push(cur);
  return packets.reverse().flat();
}
/** Neighbours kept: adjacent cards that differ by exactly 1 (in order or reversed), and the average distance a card has moved from its start or from the reversed order, whichever is less. */
export function successions(deck: number[]): number { let s = 0; for (let i = 0; i + 1 < deck.length; i++) if (Math.abs(deck[i + 1] - deck[i]) === 1) s++; return s; }
export const displacement = (deck: number[]) => { const n = deck.length; let a = 0, b = 0; deck.forEach((c, p) => { a += Math.abs(c - 1 - p); b += Math.abs(n - c - p); }); return Math.min(a, b) / n; };
/** A random deck keeps 2 (n - 1) / n neighbours on average and has mean displacement (n^2 - 1) / (3n). */
export const randomSuccessions = (n: number) => (2 * (n - 1)) / n;
export const randomDisplacement = (n: number) => (n * n - 1) / (3 * n);
/** How unmixed a deck looks, 1 = still in order (or reversed) and 0 = random-looking: the larger of the two shortfalls (a proxy, not a proof). */
export function unmixedScore(deck: number[]): number {
  const n = deck.length, es = randomSuccessions(n), ed = randomDisplacement(n);
  const s1 = (successions(deck) - es) / (n - 1 - es), s2 = 1 - displacement(deck) / ed;
  return Math.max(0, s1, s2);
}
/** Average unmixed score over `decks` runs, after each of 0 .. steps shuffles. */
export function mixCurve(n: number, m: Method, steps: number, decks: number, rand: () => number, p = 0.1): number[] {
  const acc = new Array(steps + 1).fill(0);
  for (let r = 0; r < decks; r++) { let d = identity(n); acc[0] += unmixedScore(d); for (let t = 1; t <= steps; t++) { d = step(d, m, rand, p); acc[t] += unmixedScore(d); } }
  return acc.map((v) => v / decks);
}

/** Guessing game: the deck started in order 1..n; cards are turned over one by one and you guess the next. Strategy: guess the unseen card that most likely continues a run. */
export function guessGame(deck: number[], follow = true, rand: () => number = Math.random): number {
  const n = deck.length, seen = new Array(n + 2).fill(false); let hits = 0;
  for (let t = 0; t < n; t++) {
    const unseen: number[] = []; for (let c = 1; c <= n; c++) if (!seen[c]) unseen.push(c);
    let g: number;
    if (!follow) g = unseen[Math.floor(rand() * unseen.length)];
    else {
      const cand = new Set<number>([unseen[0]]); for (let c = 1; c < n; c++) if (seen[c] && !seen[c + 1]) cand.add(c + 1);
      let best = -1; g = unseen[0];
      for (const y of cand) { let len = 0; while (y + len <= n && !seen[y + len]) len++; if (len > best) { best = len; g = y; } }
    }
    if (deck[t] === g) hits++; seen[deck[t]] = true;
  }
  return hits;
}

/** Fisher-Yates (uniform) shuffle in place. */
export function fisherYates(a: number[], rand: () => number): number[] { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/** The common bug: swap each card with a card chosen from the WHOLE deck. */
export function naiveShuffle(a: number[], rand: () => number): number[] { const n = a.length; for (let i = 0; i < n; i++) { const j = Math.floor(rand() * n); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
/** Exact chance that card c (0-based start position) ends at position j, for the naive shuffle: n x n matrix, rows = start position. */
export function naiveMatrix(n: number): number[][] {
  const M: number[][] = [];
  for (let c = 0; c < n; c++) { let v = new Array(n).fill(0); v[c] = 1; for (let i = 0; i < n; i++) { const w = v.map((x) => x * (1 - 1 / n) + v[i] / n); w[i] = 1 / n; v = w; } M.push(v); }
  return M;
}
/** Exact count of each outcome of the naive shuffle over all n^n choices (n <= 7). */
export function naiveCounts(n: number): Map<string, number> {
  const m = new Map<string, number>(), js = new Array(n).fill(0), total = n ** n;
  for (let code = 0; code < total; code++) { let x = code; for (let i = 0; i < n; i++) { js[i] = x % n; x = (x - js[i]) / n; } const a = identity(n); for (let i = 0; i < n; i++) { const t = a[i]; a[i] = a[js[i]]; a[js[i]] = t; } const k = a.join(''); m.set(k, (m.get(k) ?? 0) + 1); }
  return m;
}
