// #T1960 Bloom filters, counting Bloom filters, count-min sketch and HyperLogLog: pure code, no DOM.

const enc = new TextEncoder();
/** MurmurHash3, 32-bit (Austin Appleby, public domain). */
export function murmur3(key: string | Uint8Array, seed = 0): number {
  const d = typeof key === 'string' ? enc.encode(key) : key, len = d.length, nb = len & ~3;
  let h = seed >>> 0; const c1 = 0xcc9e2d51, c2 = 0x1b873593;
  for (let i = 0; i < nb; i += 4) {
    let k = d[i] | (d[i + 1] << 8) | (d[i + 2] << 16) | (d[i + 3] << 24);
    k = Math.imul(k, c1); k = (k << 15) | (k >>> 17); k = Math.imul(k, c2);
    h ^= k; h = (h << 13) | (h >>> 19); h = (Math.imul(h, 5) + 0xe6546b64) | 0;
  }
  let k = 0;
  switch (len & 3) { case 3: k ^= d[nb + 2] << 16; // falls through
    case 2: k ^= d[nb + 1] << 8; // falls through
    case 1: k ^= d[nb]; k = Math.imul(k, c1); k = (k << 15) | (k >>> 17); k = Math.imul(k, c2); h ^= k; }
  h ^= len; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
  return h >>> 0;
}
/** The i-th hash position of a word in m slots (seed i). */
export const slot = (word: string, i: number, m: number) => murmur3(word, i + 1) % m;

export function words(text: string): string[] { return text.split(/[\s,;]+/).map((w) => w.trim()).filter(Boolean); }

// ---------- plain Bloom filter ----------
export class Bloom {
  m: number; k: number; bits: Uint8Array; added = new Set<string>(); inserts = 0;
  constructor(m: number, k: number) { this.m = m; this.k = k; this.bits = new Uint8Array(m); }
  positions(w: string) { const p: number[] = []; for (let i = 0; i < this.k; i++) p.push(slot(w, i, this.m)); return p; }
  add(w: string) { for (const p of this.positions(w)) this.bits[p] = 1; if (!this.added.has(w)) { this.added.add(w); } this.inserts++; }
  has(w: string) { return this.positions(w).every((p) => this.bits[p] === 1); }
  get n() { return this.added.size; }
  get ones() { let s = 0; for (const b of this.bits) s += b; return s; }
  /** Pretend to delete: clear the word's bits (what a careless "remove" would do). */
  clearBits(w: string) { for (const p of this.positions(w)) this.bits[p] = 0; }
}
/** Textbook false positive rate (1 - e^(-kn/m))^k. */
export const fprApprox = (m: number, n: number, k: number) => (n <= 0 ? 0 : Math.pow(1 - Math.exp((-k * n) / m), k));
/** The same without the large-m shortcut: (1 - (1 - 1/m)^(kn))^k. */
export const fprExact = (m: number, n: number, k: number) => (n <= 0 ? 0 : Math.pow(1 - Math.pow(1 - 1 / m, k * n), k));
/** Best number of hash functions (m/n) ln 2, as a real number. */
export const optimalK = (m: number, n: number) => (m / n) * Math.LN2;
/** Bits per item needed for a target rate p with the best k: -ln p / (ln 2)^2. */
export const bitsPerItem = (p: number) => -Math.log(p) / (Math.LN2 * Math.LN2);
/** Whole-number k that really gives the lower rate. */
export function bestIntK(m: number, n: number, kmax = 30) { let b = 1, bv = Infinity; for (let k = 1; k <= kmax; k++) { const v = fprExact(m, n, k); if (v < bv) { bv = v; b = k; } } return b; }
/** Measure the false positive rate by querying `probes` words that were never added. */
export function measureFpr(f: { has(w: string): boolean; added?: Set<string> }, probes = 20000, tag = 'probe') {
  let fp = 0, q = 0; for (let i = 0; i < probes; i++) { const w = `${tag}~${i}~`; if (f.added?.has(w)) continue; q++; if (f.has(w)) fp++; } return q ? fp / q : 0;
}

// ---------- counting Bloom filter ----------
export class CountingBloom {
  m: number; k: number; cap: number; c: Uint8Array; items = new Map<string, number>(); overflow = 0;
  constructor(m: number, k: number, cap = 15) { this.m = m; this.k = k; this.cap = cap; this.c = new Uint8Array(m); }
  positions(w: string) { const p: number[] = []; for (let i = 0; i < this.k; i++) p.push(slot(w, i, this.m)); return p; }
  add(w: string) { for (const p of this.positions(w)) { if (this.c[p] >= this.cap) this.overflow++; else this.c[p]++; } this.items.set(w, (this.items.get(w) ?? 0) + 1); }
  has(w: string) { return this.positions(w).every((p) => this.c[p] > 0); }
  /** Remove one copy. Only safe if the word really was added; returns false (and does nothing) if the filter says it is absent. */
  remove(w: string) { if (!this.has(w)) return false; for (const p of this.positions(w)) if (this.c[p] > 0 && this.c[p] < this.cap) this.c[p]--; const n = (this.items.get(w) ?? 0) - 1; if (n > 0) this.items.set(w, n); else this.items.delete(w); return true; }
  get n() { return this.items.size; }
}

// ---------- count-min sketch ----------
export class CountMin {
  d: number; w: number; t: Uint32Array; total = 0; truth = new Map<string, number>();
  constructor(d: number, w: number) { this.d = d; this.w = w; this.t = new Uint32Array(d * w); }
  cell(word: string, r: number) { return r * this.w + (murmur3(word, 101 + r) % this.w); }
  add(word: string, c = 1) { for (let r = 0; r < this.d; r++) this.t[this.cell(word, r)] += c; this.total += c; this.truth.set(word, (this.truth.get(word) ?? 0) + c); }
  estimate(word: string) { let b = Infinity; for (let r = 0; r < this.d; r++) b = Math.min(b, this.t[this.cell(word, r)]); return b; }
  /** Guarantee: estimate <= true + eps N with probability >= 1 - delta, eps = e/w, delta = e^-d. */
  get eps() { return Math.E / this.w; }
  get delta() { return Math.exp(-this.d); }
}

// ---------- HyperLogLog ----------
export const hllAlpha = (m: number) => (m === 16 ? 0.673 : m === 32 ? 0.697 : m === 64 ? 0.709 : 0.7213 / (1 + 1.079 / m));
export class HyperLogLog {
  p: number; reg: Uint8Array; m: number;
  constructor(p: number) { this.p = p; this.m = 2 ** p; this.reg = new Uint8Array(this.m); }
  add(word: string) {
    const h = murmur3(word, 0), j = h >>> (32 - this.p), rest = (h << this.p) >>> 0;
    // rank: position of the leftmost 1-bit in the remaining 32-p bits (1-based), or 32-p+1 if none
    const rho = rest === 0 ? 32 - this.p + 1 : Math.clz32(rest) + 1;
    if (rho > this.reg[j]) this.reg[j] = rho;
  }
  /** Raw estimate alpha m^2 / sum 2^-M, with the small-range (linear counting) fix. */
  estimate() {
    let s = 0, z = 0; for (const r of this.reg) { s += Math.pow(2, -r); if (r === 0) z++; }
    const raw = (hllAlpha(this.m) * this.m * this.m) / s;
    if (raw <= 2.5 * this.m && z > 0) return { value: this.m * Math.log(this.m / z), raw, corrected: true };
    return { value: raw, raw, corrected: false };
  }
  get stdError() { return 1.04 / Math.sqrt(this.m); }
}
/** Synthetic distinct words for demos and tests. */
export const syn = (tag: string, i: number) => `${tag}-${i}`;
export function fillHll(p: number, count: number, tag = 'item') { const h = new HyperLogLog(p); for (let i = 0; i < count; i++) h.add(syn(tag, i)); return h; }
