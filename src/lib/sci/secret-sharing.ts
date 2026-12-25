// Shamir secret sharing (teaching version). Pure maths, no DOM.
// Over GF(p): the secret is f(0) of a random polynomial of degree k-1, share i is (x_i, f(x_i)).
// Over the reals the same recipe is drawn for the picture only (and shown to leak).

export type Rng = () => number; // uniform in [0, 1)

/** Random generator backed by crypto.getRandomValues (browser or Node 19+). */
export function cryptoRng(): Rng {
  return () => { const a = new Uint32Array(2); globalThis.crypto.getRandomValues(a); return (a[0] * 2 ** 21 + (a[1] >>> 11)) / 2 ** 53; };
}
/** Small seeded generator for tests and repeatable pictures. */
export function seeded(seed: number): Rng {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const randInt = (rng: Rng, n: number) => Math.floor(rng() * n); // n up to 2^31 is fine

// ---------- arithmetic in GF(p), p prime below 2^31 (BigInt keeps products exact) ----------
export const isPrime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
export const mod = (a: number, p: number) => ((a % p) + p) % p;
export const mulmod = (a: number, b: number, p: number) => (p < 94906265 ? (a * b) % p : Number((BigInt(a) * BigInt(b)) % BigInt(p)));
export function powmod(a: number, e: number, p: number): number {
  let r = 1n, b = BigInt(mod(a, p)), x = BigInt(e); const P = BigInt(p);
  while (x > 0n) { if (x & 1n) r = (r * b) % P; b = (b * b) % P; x >>= 1n; }
  return Number(r);
}
export function inv(a: number, p: number): number {
  const v = mod(a, p); if (v === 0) throw new Error('0 has no inverse');
  return powmod(v, p - 2, p);
}

export type Share = { x: number; y: number };

/** Coefficients [secret, c1, ..., c_{k-1}] of a random polynomial over GF(p). */
export function randomPoly(secret: number, k: number, p: number, rng: Rng): number[] {
  if (k < 1) throw new Error('k must be at least 1');
  const c = [mod(secret, p)];
  for (let i = 1; i < k; i++) c.push(randInt(rng, p));
  return c;
}
export function evalPoly(c: number[], x: number, p: number): number {
  const P = BigInt(p), X = BigInt(mod(x, p)); let r = 0n;
  for (let i = c.length - 1; i >= 0; i--) r = (r * X + BigInt(c[i])) % P;
  return Number(r);
}
export const sharesOf = (c: number[], xs: number[], p: number): Share[] => xs.map((x) => ({ x, y: evalPoly(c, x, p) }));

/** Lagrange weights at 0: secret = sum w_i y_i (mod p). x values must be distinct and nonzero mod p. */
export function weightsAtZero(xs: number[], p: number): number[] {
  const seen = new Set(xs.map((x) => mod(x, p)));
  if (seen.size !== xs.length) throw new Error('two shares have the same x');
  if (seen.has(0)) throw new Error('x = 0 is the secret itself');
  return xs.map((xi, i) => {
    let num = 1, den = 1;
    xs.forEach((xj, j) => { if (j !== i) { num = mulmod(num, mod(-xj, p), p); den = mulmod(den, mod(xi - xj, p), p); } });
    return mulmod(num, inv(den, p), p);
  });
}
export function combine(shares: Share[], p: number): number {
  const w = weightsAtZero(shares.map((s) => s.x), p);
  let t = 0; shares.forEach((s, i) => { t = (t + mulmod(w[i], s.y, p)) % p; });
  return t;
}
/** Value at x of the unique polynomial of degree < shares.length through the shares (GF(p)). */
export function interpGF(shares: Share[], x: number, p: number): number {
  let t = 0;
  shares.forEach((s, i) => {
    let num = 1, den = 1;
    shares.forEach((u, j) => { if (j !== i) { num = mulmod(num, mod(x - u.x, p), p); den = mulmod(den, mod(s.x - u.x, p), p); } });
    t = (t + mulmod(mulmod(num, inv(den, p), p), s.y, p)) % p;
  });
  return t;
}

// ---------- real numbers (picture only) ----------
export function interpReal(pts: Share[], x: number): number {
  let t = 0;
  pts.forEach((s, i) => { let l = 1; pts.forEach((u, j) => { if (j !== i) l *= (x - u.x) / (s.x - u.x); }); t += l * s.y; });
  return t;
}
export function weightsAtZeroReal(xs: number[]): number[] {
  return xs.map((xi, i) => { let l = 1; xs.forEach((xj, j) => { if (j !== i) l *= (0 - xj) / (xi - xj); }); return l; });
}
export const evalReal = (c: number[], x: number) => c.reduceRight((a, b) => a * x + b, 0);

/**
 * What the shares of an attacker with k-1 real shares reveal when the dealer draws the top coefficient in [-R, R]
 * and the secret is known to lie in [-S, S]: f(x) = L(x) + t * prod(x - x_i), so secret = L(0) + t * prod(-x_i).
 * Returns the interval for the secret (an outer bound when k > 2: the other coefficients narrow it further).
 */
export function leakInterval(pts: Share[], R: number, S: number): { lo: number; hi: number; width: number; of: number } {
  const L0 = interpReal(pts, 0); let prod = 1; pts.forEach((s) => { prod *= -s.x; });
  const a = L0 - Math.abs(prod) * R, b = L0 + Math.abs(prod) * R;
  const lo = Math.max(a, -S), hi = Math.min(b, S);
  return { lo, hi: Math.max(lo, hi), width: Math.max(0, hi - lo), of: 2 * S };
}

// ---------- text <-> field elements, share strings ----------
export type Field = { p: number; bytes: number; hexw: number; tag: string };
export const FIELDS: Record<string, Field> = {
  '257': { p: 257, bytes: 1, hexw: 3, tag: '257' },
  'm31': { p: 2147483647, bytes: 3, hexw: 8, tag: 'm31' },
};
export const MAX_TEXT_BYTES = 600;

export function bytesToElems(b: Uint8Array, f: Field): number[] {
  const out: number[] = [];
  for (let i = 0; i < b.length; i += f.bytes) { let v = 0; for (let j = 0; j < f.bytes; j++) v = v * 256 + (b[i + j] ?? 0); out.push(v); }
  return out;
}
export function elemsToBytes(e: number[], f: Field, len: number): Uint8Array {
  const out = new Uint8Array(e.length * f.bytes);
  e.forEach((v, i) => { for (let j = f.bytes - 1; j >= 0; j--) { out[i * f.bytes + j] = v % 256; v = Math.floor(v / 256); } });
  return out.slice(0, len);
}

/** Split bytes into n shares, any k of which rebuild them. Share strings look like S1-257-3-2-12-0a1... */
export function splitBytes(data: Uint8Array, k: number, n: number, f: Field, rng: Rng): string[] {
  if (!(k >= 2 && n >= k && n <= 255 && n < f.p)) throw new Error('need 2 <= k <= n <= 255');
  if (data.length > MAX_TEXT_BYTES) throw new Error(`keep it to ${MAX_TEXT_BYTES} bytes`);
  const elems = bytesToElems(data, f), xs = Array.from({ length: n }, (_, i) => i + 1);
  const cols = xs.map(() => [] as number[]);
  for (const e of elems) { const c = randomPoly(e, k, f.p, rng); xs.forEach((x, i) => cols[i].push(evalPoly(c, x, f.p))); }
  return xs.map((x, i) => `S1-${f.tag}-${k}-${x}-${data.length}-${cols[i].map((y) => y.toString(16).padStart(f.hexw, '0')).join('')}`);
}
export type Parsed = { f: Field; k: number; x: number; len: number; ys: number[] };
export function parseShare(s: string): Parsed {
  const m = /^S1-(257|m31)-(\d+)-(\d+)-(\d+)-([0-9a-f]*)$/i.exec(s.trim());
  if (!m) throw new Error('not a share made by this tool');
  const f = FIELDS[m[1].toLowerCase()], k = +m[2], x = +m[3], len = +m[4], hex = m[5].toLowerCase();
  if (hex.length % f.hexw) throw new Error('the share is cut short');
  const ys: number[] = []; for (let i = 0; i < hex.length; i += f.hexw) { const y = parseInt(hex.slice(i, i + f.hexw), 16); if (y >= f.p) throw new Error('a value is out of range'); ys.push(y); }
  if (ys.length !== Math.ceil(len / f.bytes)) throw new Error('the share has the wrong length');
  return { f, k, x, len, ys };
}
export function combineShares(strs: string[]): { data: Uint8Array; used: number; k: number } {
  const ps = strs.map(parseShare); if (!ps.length) throw new Error('paste shares, one per line');
  const { f, k, len } = ps[0];
  if (ps.some((q) => q.f.tag !== f.tag || q.k !== k || q.len !== len)) throw new Error('these shares come from different secrets');
  const uniq = [...new Map(ps.map((q) => [q.x, q])).values()];
  if (uniq.length < k) throw new Error(`need ${k} different shares, have ${uniq.length}`);
  const use = uniq.slice(0, k), w = weightsAtZero(use.map((q) => q.x), f.p);
  const elems = use[0].ys.map((_, c) => { let t = 0; use.forEach((q, i) => { t = (t + mulmod(w[i], q.ys[c], f.p)) % f.p; }); return t; });
  return { data: elemsToBytes(elems, f, len), used: k, k };
}

// ---------- XOR n-of-n ----------
export function xorSplit(data: Uint8Array, n: number, rng: Rng): Uint8Array[] {
  if (n < 2) throw new Error('need at least 2 shares');
  const sh: Uint8Array[] = []; const last = Uint8Array.from(data);
  for (let i = 0; i < n - 1; i++) { const r = new Uint8Array(data.length).map(() => randInt(rng, 256)); sh.push(r); for (let j = 0; j < data.length; j++) last[j] ^= r[j]; }
  sh.push(last); return sh;
}
export function xorCombine(shares: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(shares[0]?.length ?? 0); shares.forEach((s) => s.forEach((v, j) => { out[j] ^= v; })); return out;
}
export const toHex = (b: Uint8Array) => Array.from(b, (v) => v.toString(16).padStart(2, '0')).join('');
export const fromHex = (h: string) => { if (!/^([0-9a-f]{2})*$/i.test(h.trim())) throw new Error('not hex'); const s = h.trim(); return Uint8Array.from({ length: s.length / 2 }, (_, i) => parseInt(s.slice(2 * i, 2 * i + 2), 16)); };

// ---------- broken: one polynomial for two secrets ----------
/** Same random coefficients for both secrets: each person's two shares differ by exactly s1 - s2. */
export function reuseDemo(s1: number, s2: number, k: number, xs: number[], p: number, rng: Rng) {
  const rest = Array.from({ length: k - 1 }, () => randInt(rng, p));
  const c1 = [mod(s1, p), ...rest], c2 = [mod(s2, p), ...rest];
  return xs.map((x) => { const y1 = evalPoly(c1, x, p), y2 = evalPoly(c2, x, p); return { x, y1, y2, diff: mod(y1 - y2, p) }; });
}
