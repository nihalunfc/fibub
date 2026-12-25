// #T2051 Hash tables: chaining, open addressing, cuckoo, Robin Hood, load-factor theory, birthday paradox and consistent hashing. Pure code.
const enc = new TextEncoder();
/** MurmurHash3, 32-bit (Austin Appleby, public domain). */
export function murmur3(key: string, seed = 0): number {
  const d = enc.encode(key), len = d.length, nb = len & ~3;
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

export type Scheme = 'chain' | 'linear' | 'quad' | 'tri' | 'double' | 'cuckoo' | 'robin';
export type Mode = 'good' | 'mod';
export const SCHEMES: { id: Scheme; name: string; note: string }[] = [
  { id: 'chain', name: 'Separate chaining', note: 'Each slot holds a list. A collision just adds to the list. Never full, but long lists are slow to search.' },
  { id: 'linear', name: 'Linear probing', note: 'If the slot is taken, try the next one, then the next. Simple and cache-friendly, but runs of full slots grow and swallow each other (primary clustering).' },
  { id: 'quad', name: 'Quadratic probing (i squared)', note: 'Try the slot 1, 4, 9, 16 ... places further on. Breaks up the runs, but i-squared only reaches some of the slots: with a prime size it reaches at least half.' },
  { id: 'tri', name: 'Quadratic probing (triangular)', note: 'Try 1, 3, 6, 10 ... places further on. With a size that is a power of two it reaches every slot.' },
  { id: 'double', name: 'Double hashing', note: 'A second hash sets the step size, so two keys that collide at the start usually then go different ways. Works best when the table size is prime.' },
  { id: 'cuckoo', name: 'Cuckoo hashing', note: 'Two tables, two hashes. A key goes in its place in table 1; if taken, the old key is kicked to its place in table 2, and so on. A lookup checks only 2 places. A cycle means a rehash with new hashes.' },
  { id: 'robin', name: 'Robin Hood', note: 'Linear probing with a rule: the key that is further from home keeps the slot and the richer key moves on. Same average, far smaller worst case.' },
];
export type Step = { slot: number; key: string; action: 'probe' | 'place' | 'append' | 'kick' | 'swap' | 'rehash' | 'found' };
export type InsertResult = { status: 'ok' | 'dup' | 'full' | 'fail'; probes: number; path: Step[]; kicks: number; rehashes: number; snaps: (string | null)[][]; note: string };

/** The number a key stands for: its own value if it is a whole number, otherwise the sum of its letters (a deliberately weak hash). */
export function kval(key: string): number { if (/^\d{1,15}$/.test(key)) return Number(key); let s = 0; for (let i = 0; i < key.length; i++) s += key.charCodeAt(i); return s; }

export class HT {
  scheme: Scheme; m: number; mode: Mode; slots: (string | null)[]; chains: string[][]; n = 0; keys = new Set<string>(); seed = 0; rehashes = 0; r: number;
  constructor(scheme: Scheme, m: number, mode: Mode = 'good', seed = 0) {
    this.scheme = scheme; this.m = m; this.mode = mode; this.seed = seed; this.r = scheme === 'cuckoo' ? Math.floor(m / 2) : m;
    this.slots = new Array(m).fill(null); this.chains = scheme === 'chain' ? Array.from({ length: m }, () => []) : [];
  }
  get load() { return this.n / this.m; }
  /** First hash, in [0, size). */
  h1(key: string, size = this.m) { return this.mode === 'mod' ? kval(key) % size : murmur3(key, 1 + this.seed * 2) % size; }
  /** Second hash: a step in [1, m-1] for double hashing, or a position in [0, r) for the second cuckoo table. */
  h2(key: string) {
    if (this.scheme === 'cuckoo') return this.mode === 'mod' ? Math.floor(kval(key) / this.r) % this.r : murmur3(key, 2 + this.seed * 2) % this.r;
    return 1 + (this.mode === 'mod' ? kval(key) % (this.m - 1) : murmur3(key, 2 + this.seed * 2) % (this.m - 1));
  }
  private off(i: number, key: string) { switch (this.scheme) { case 'quad': return i * i; case 'tri': return (i * (i + 1)) / 2; case 'double': return i * this.h2(key); default: return i; } }
  /** Position of a key in cuckoo table t (0 or 1) as an index into slots. */
  cpos(key: string, t: number) { return t === 0 ? this.h1(key, this.r) : this.r + this.h2(key); }

  insert(key: string, trace = true): InsertResult {
    const res: InsertResult = { status: 'ok', probes: 0, path: [], kicks: 0, rehashes: 0, snaps: [], note: '' };
    if (this.keys.has(key)) { res.status = 'dup'; res.note = `"${key}" is already in the table.`; return res; }
    const P = (slot: number, action: Step['action'], k = key) => { if (trace) res.path.push({ slot, key: k, action }); };
    const home = this.h1(key);
    if (this.scheme === 'chain') { const c = this.chains[home]; res.probes = c.length; P(home, 'append'); c.push(key); this.keys.add(key); this.n++; return res; }
    if (this.scheme === 'cuckoo') return this.cuckoo(key, res, trace);
    if (this.scheme === 'robin') {
      let cur = key, dist = 0, s = home;
      for (let step = 0; step < this.m; step++) {
        res.probes++; const r = this.slots[s];
        if (r === null) { this.slots[s] = cur; P(s, 'place', cur); this.keys.add(key); this.n++; return res; }
        const dr = (s - this.h1(r) + this.m) % this.m;
        if (dr < dist) { this.slots[s] = cur; P(s, 'swap', cur); cur = r; dist = dr; res.kicks++; } else P(s, 'probe', cur);
        s = (s + 1) % this.m; dist++;
      }
      res.status = 'full'; res.note = 'The table is full.'; return res;
    }
    for (let i = 0; i < this.m; i++) {
      const s = (home + this.off(i, key)) % this.m; res.probes++;
      if (this.slots[s] === null) { this.slots[s] = key; P(s, 'place'); this.keys.add(key); this.n++; return res; }
      P(s, 'probe');
    }
    res.status = 'full'; res.note = this.n < this.m ? `No free slot found after ${this.m} tries, although only ${this.n} of ${this.m} slots are used: this probe sequence does not reach every slot.` : 'The table is full.'; return res;
  }
  private cuckoo(key: string, res: InsertResult, trace: boolean): InsertResult {
    const maxLoop = 4 * Math.ceil(Math.log2(this.n + 2)) + 4, before = this.slots.slice(), seed0 = this.seed, reh0 = this.rehashes;
    /** Put x in table 1 and kick along; returns the key left without a home, or null. */
    const place = (x: string, rec: boolean): string | null => {
      let t = 0;
      for (let k = 0; k <= maxLoop; k++) {
        const p = this.cpos(x, t), y = this.slots[p]; res.probes++; this.slots[p] = x;
        if (rec && trace) { res.path.push({ slot: p, key: x, action: y === null ? 'place' : 'kick' }); res.snaps.push(this.slots.slice()); }
        if (y === null) return null;
        x = y; t = 1 - t; if (rec) res.kicks++;
      }
      return x;
    };
    let homeless = place(key, true), attempts = 0;
    if (homeless !== null) {
      let queue = [...this.slots.filter((s): s is string => s !== null), homeless];
      for (;;) {
        attempts++;
        if (attempts > 6) { this.slots = before; this.seed = seed0; this.rehashes = reh0; res.status = 'fail'; res.rehashes = attempts - 1; res.note = `Gave up after ${attempts - 1} rehashes: ${this.n + 1} keys do not fit in two tables of ${this.r}. Cuckoo hashing needs the load below 50%.`; return res; }
        this.seed++; this.rehashes++; if (trace) res.path.push({ slot: -1, key: homeless ?? key, action: 'rehash' });
        this.slots.fill(null); let bad: string | null = null, i = 0;
        for (; i < queue.length; i++) { bad = place(queue[i], false); if (bad !== null) break; }
        if (bad === null) break;
        queue = [...this.slots.filter((s): s is string => s !== null), bad, ...queue.slice(i + 1)];
      }
      res.rehashes = attempts; if (trace) res.snaps.push(this.slots.slice());
    }
    this.keys.add(key); this.n++; return res;
  }

  lookup(key: string, trace = true): { found: boolean; probes: number; path: Step[] } {
    const path: Step[] = [], P = (slot: number, action: Step['action']) => { if (trace) path.push({ slot, key, action }); };
    const home = this.h1(key);
    if (this.scheme === 'chain') { const c = this.chains[home]; const i = c.indexOf(key); P(home, i >= 0 ? 'found' : 'probe'); return { found: i >= 0, probes: i >= 0 ? i + 1 : c.length, path }; }
    if (this.scheme === 'cuckoo') { for (let t = 0; t < 2; t++) { const p = this.cpos(key, t); if (this.slots[p] === key) { P(p, 'found'); return { found: true, probes: t + 1, path }; } P(p, 'probe'); } return { found: false, probes: 2, path }; }
    let probes = 0;
    for (let i = 0; i < this.m; i++) {
      const s = (home + this.off(i, key)) % this.m; probes++; const r = this.slots[s];
      if (r === key) { P(s, 'found'); return { found: true, probes, path }; }
      P(s, 'probe'); if (r === null) return { found: false, probes, path };
      if (this.scheme === 'robin' && (s - this.h1(r) + this.m) % this.m < i) return { found: false, probes, path };
    }
    return { found: false, probes, path };
  }
  /** Longest run of occupied slots (wrapping round), or the longest chain. */
  longest(): number {
    if (this.scheme === 'chain') return Math.max(0, ...this.chains.map((c) => c.length));
    if (this.scheme === 'cuckoo') return Math.max(runLen(this.slots.slice(0, this.r)), runLen(this.slots.slice(this.r)));
    return runLen(this.slots, true);
  }
  /** Mean and largest number of probes to find each stored key. */
  successful(): { mean: number; max: number } { let t = 0, mx = 0; for (const k of this.keys) { const p = this.lookup(k, false).probes; t += p; if (p > mx) mx = p; } return { mean: this.n ? t / this.n : 0, max: mx }; }
  /** How many slots (or chains) are in use. */
  used(): number { return this.scheme === 'chain' ? this.chains.filter((c) => c.length).length : this.slots.filter((s) => s !== null).length; }
}
function runLen(a: (string | null)[], wrap = false): number {
  let best = 0, cur = 0; const n = a.length; const L = wrap ? 2 * n : n;
  for (let i = 0; i < L; i++) { if (a[i % n] !== null) { cur++; if (cur > best) best = Math.min(cur, n); } else cur = 0; }
  return best;
}

// ---------- theory (Knuth, TAOCP vol. 3, section 6.4) ----------
export const theory = {
  linearS: (a: number) => 0.5 * (1 + 1 / (1 - a)),
  linearU: (a: number) => 0.5 * (1 + 1 / ((1 - a) * (1 - a))),
  doubleS: (a: number) => (a > 0 ? Math.log(1 / (1 - a)) / a : 1),
  doubleU: (a: number) => 1 / (1 - a),
  chainS: (a: number) => 1 + a / 2,
  chainU: (a: number) => a,
};
export function theoryFor(s: Scheme): { S: (a: number) => number; U: (a: number) => number; label: string } | null {
  switch (s) {
    case 'linear': case 'robin': return { S: theory.linearS, U: s === 'robin' ? () => NaN : theory.linearU, label: s === 'robin' ? 'Robin Hood has the same average as linear probing when a key is found: ½(1+1/(1−α)). It stops early when a key is not found, so no simple formula is drawn for that.' : 'Knuth: ½(1+1/(1−α)) found, ½(1+1/(1−α)²) not found' };
    case 'double': case 'quad': case 'tri': return { S: theory.doubleS, U: theory.doubleU, label: 'uniform hashing: (1/α) ln(1/(1−α)) found, 1/(1−α) not found' };
    case 'chain': return { S: theory.chainS, U: theory.chainU, label: '1+α/2 compared when found, α when not found' };
    default: return null;
  }
}

export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Measure the mean probes for found and not-found keys at each load factor (averaged over trials). NaN where the table could not hold that many keys. */
export function measure(scheme: Scheme, m: number, alphas: number[], trials: number, seed = 1): { S: number[]; U: number[] } {
  const S = alphas.map(() => 0), U = alphas.map(() => 0), okc = alphas.map(() => 0);
  for (let t = 0; t < trials; t++) {
    const R = rng(seed + t * 977), ht = new HT(scheme, m, 'good', t), keys: string[] = [], seen = new Set<string>(); let ai = 0, dead = false;
    const next = () => { for (;;) { const k = 'k' + Math.floor(R() * 1e9); if (!seen.has(k)) { seen.add(k); return k; } } };
    while (ai < alphas.length && !dead) {
      const target = Math.floor(alphas[ai] * m);
      while (ht.n < target) { const k = next(); const r = ht.insert(k, false); if (r.status === 'fail' || r.status === 'full') { dead = true; break; } keys.push(k); }
      if (dead) break;
      let s = 0; for (const k of keys) s += ht.lookup(k, false).probes; let u = 0; const Q = 150; for (let q = 0; q < Q; q++) u += ht.lookup('absent' + Math.floor(R() * 1e9), false).probes;
      S[ai] += s / Math.max(1, keys.length); U[ai] += u / Q; okc[ai]++; ai++;
    }
  }
  return { S: S.map((v, i) => (okc[i] === trials ? v / trials : NaN)), U: U.map((v, i) => (okc[i] === trials ? v / trials : NaN)) };
}

// ---------- birthday paradox ----------
export const birthday = (n: number, m: number) => { if (n > m) return 1; let q = 1; for (let i = 0; i < n; i++) q *= 1 - i / m; return 1 - q; };
export const birthdayApprox = (n: number, m: number) => 1 - Math.exp(-(n * (n - 1)) / (2 * m));
/** Smallest number of keys for which a collision has at least probability p. */
export function birthdayN(m: number, p: number): number { let q = 1, n = 0; while (1 - q < p && n <= m) { q *= 1 - n / m; n++; } return n; }

// ---------- consistent hashing ----------
export type Ring = { pos: number; server: number }[];
export const hkey = (i: number) => murmur3('key' + i, 7);
export function buildRing(servers: number[], vnodes: number): Ring {
  const r: Ring = []; for (const s of servers) for (let v = 0; v < vnodes; v++) r.push({ pos: murmur3(`server${s}#${v}`, 3), server: s });
  return r.sort((a, b) => a.pos - b.pos || a.server - b.server);
}
export function owner(ring: Ring, h: number): number {
  let lo = 0, hi = ring.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (ring[mid].pos >= h) hi = mid; else lo = mid + 1; }
  return ring[lo === ring.length ? 0 : lo].server;
}
export function ringLoad(ring: Ring, keys: number, servers: number[]): Map<number, number> { const m = new Map<number, number>(servers.map((s) => [s, 0])); for (let i = 0; i < keys; i++) { const s = owner(ring, hkey(i)); m.set(s, (m.get(s) || 0) + 1); } return m; }
/** Keys whose server changes when `gone` leaves: with the ring, and with "hash mod number of servers". */
export function moved(servers: number[], gone: number, vnodes: number, keys: number): { ring: number; mod: number } {
  const A = buildRing(servers, vnodes), rest = servers.filter((s) => s !== gone), B = buildRing(rest, vnodes); let mr = 0, mm = 0;
  for (let i = 0; i < keys; i++) { const h = hkey(i); if (owner(A, h) !== owner(B, h)) mr++; if (servers[h % servers.length] !== rest[h % rest.length]) mm++; }
  return { ring: mr, mod: mm };
}
