// Pure maths for the Pi estimators tool: random methods (darts, Buffon's needle and noodle) and series (Leibniz, Wallis,
// Machin, Ramanujan, Archimedes, BBP). No DOM. Big-number series use BigInt fixed point.

/** Small seeded random generator (mulberry32), so a run can be repeated. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- reference digits of pi (BigInt, Machin) ----------
const bigAtanInv = (x: bigint, one: bigint): bigint => {
  let term = one / x, sum = term, k = 1n; const x2 = x * x;
  while (term !== 0n) { term /= x2; k += 2n; const t = term / k; sum += ((k - 1n) / 2n) % 2n === 0n ? t : -t; if (t === 0n) break; }
  return sum;
};
let PI_CACHE = '';
/** pi as text with `n` decimals (n up to 300), e.g. piDigits(5) = "3.14159". */
export function piDigits(n: number): string {
  if (n > 300) n = 300;
  if (!PI_CACHE) {
    const P = 320, one = 10n ** BigInt(P);
    const v = 4n * (4n * bigAtanInv(5n, one) - bigAtanInv(239n, one));
    const s = v.toString(); PI_CACHE = s[0] + '.' + s.slice(1);
  }
  return PI_CACHE.slice(0, n + 2);
}

// ---------- random methods ----------
export type Rand = () => number;

/** Random darts in the unit square; a dart lands in the quarter circle when x^2 + y^2 < 1. */
export class Darts {
  n = 0; hit = 0;
  throw(m: number, r: Rand, out?: { x: number[]; y: number[]; max: number }) {
    for (let i = 0; i < m; i++) { const x = r(), y = r(); this.n++; if (x * x + y * y < 1) this.hit++; if (out) { out.x.push(x); out.y.push(y); if (out.x.length > out.max) { out.x.shift(); out.y.shift(); } } }
  }
  get est() { return this.hit > 0 ? 4 * this.hit / this.n : NaN; }
  /** one standard deviation of the estimate after n darts: 4 sqrt(p (1-p) / n), p = pi/4 */
  static sd(n: number) { const p = Math.PI / 4; return 4 * Math.sqrt(p * (1 - p) / n); }
}

/** A thrown shape for Buffon: a chain of segments of equal length. bend = 0 is a straight needle; bend > 0 curves the noodle. */
export function needleShape(len: number, segs: number, bend: number): [number, number][] {
  // direction offsets in the shape's own frame: first segment along +x, each next turned by `bend`
  const pts: [number, number][] = [[0, 0]]; let a = 0, x = 0, y = 0; const s = len / segs;
  for (let i = 0; i < segs; i++) { x += s * Math.cos(a); y += s * Math.sin(a); pts.push([x, y]); a += bend; }
  const cx = pts.reduce((p, q) => p + q[0], 0) / pts.length, cy = pts.reduce((p, q) => p + q[1], 0) / pts.length;
  return pts.map(([px, py]) => [px - cx, py - cy]);
}

/** Buffon with lines a distance d apart. Counting 'cross' adds up how many lines the shape crosses (always right on average);
 *  counting 'touch' only records yes or no, which is only right when the needle is no longer than the gap. */
export class Buffon {
  n = 0; count = 0; sum2 = 0; shape: [number, number][]; len: number; d: number; segs: number; mode: 'cross' | 'touch';
  constructor(d: number, len: number, segs = 1, bend = 0, mode: 'cross' | 'touch' = 'cross') { this.d = d; this.len = len; this.segs = segs; this.mode = mode; this.shape = needleShape(len, segs, bend); }
  /** one throw; returns the placed points (x, y) with y measured so the lines are at multiples of d */
  once(r: Rand): { pts: [number, number][]; c: number } {
    // random direction without using pi: a point in the unit disc
    let a = 0, b = 0, q = 0; do { a = 2 * r() - 1; b = 2 * r() - 1; q = a * a + b * b; } while (q === 0 || q > 1);
    const cs = a / Math.sqrt(q), sn = b / Math.sqrt(q), cx = r() * 1, cy = r() * this.d;
    const pts = this.shape.map(([px, py]) => [cx + px * cs - py * sn, cy + px * sn + py * cs] as [number, number]);
    let c = 0; for (let i = 1; i < pts.length; i++) c += Math.abs(Math.floor(pts[i][1] / this.d) - Math.floor(pts[i - 1][1] / this.d));
    return { pts, c };
  }
  throw(m: number, r: Rand, keep?: { s: [number, number][][]; c: number[]; max: number }) {
    if (!keep && this.segs === 1) { // fast path for a straight needle: no arrays
      const h = this.len / 2, d = this.d, touch = this.mode === 'touch';
      for (let i = 0; i < m; i++) {
        let a = 0, b = 0, q = 0; do { a = 2 * r() - 1; b = 2 * r() - 1; q = a * a + b * b; } while (q === 0 || q > 1);
        r(); const cy = r() * d, dy = h * b / Math.sqrt(q);
        let c = Math.abs(Math.floor((cy + dy) / d) - Math.floor((cy - dy) / d)); if (touch && c > 1) c = 1;
        this.n++; this.count += c; this.sum2 += c * c;
      }
      return;
    }
    for (let i = 0; i < m; i++) {
      const o = this.once(r); const c = this.mode === 'touch' ? (o.c > 0 ? 1 : 0) : o.c;
      this.n++; this.count += c; this.sum2 += c * c;
      if (keep) { keep.s.push(o.pts); keep.c.push(o.c); if (keep.s.length > keep.max) { keep.s.shift(); keep.c.shift(); } }
    }
  }
  /** pi estimate: 2 L n / (d C) */
  get est() { return this.count > 0 ? 2 * this.len * this.n / (this.d * this.count) : NaN; }
  /** expected crossings per throw: 2 L / (pi d) */
  get expected() { return 2 * this.len / (Math.PI * this.d); }
  /** one standard deviation of the estimate (delta method, from the counts so far) */
  get sd() { if (this.n < 2 || this.count === 0) return NaN; const m = this.count / this.n, v = Math.max(this.sum2 / this.n - m * m, 0); return this.est * Math.sqrt(v) / (m * Math.sqrt(this.n)); }
}

/** Exact chance that a straight needle of length l touches at least one line (lines d apart). Short needle: 2l/(pi d). */
export function buffonTouchProbability(l: number, d: number): number {
  if (l <= d) return 2 * l / (Math.PI * d);
  const r = l / d; return (2 / Math.PI) * (Math.acos(1 / r) + r * (1 - Math.sqrt(1 - 1 / (r * r))));
}

// ---------- series ----------
export type SeriesId = 'leibniz' | 'wallis' | 'machin' | 'ramanujan' | 'archimedes' | 'naive';
export const leibniz = (n: number) => { let s = 0, sg = 1; for (let k = 0; k < n; k++) { s += sg / (2 * k + 1); sg = -sg; } return 4 * s; };
export const wallis = (n: number) => { let p = 1; for (let k = 1; k <= n; k++) { const t = 2 * k; p *= (t / (t - 1)) * (t / (t + 1)); } return 2 * p; };
/** Archimedes with the stable recurrence: k doublings from the hexagon (6 * 2^k sides). Returns lower and upper bounds (half perimeters). */
export function archimedes(k: number): { lo: number; hi: number; sides: number } {
  let a = 2 * Math.sqrt(3), b = 3; // circumscribed and inscribed half perimeters of a hexagon, circle of radius 1
  for (let i = 0; i < k; i++) { a = 2 * a * b / (a + b); b = Math.sqrt(a * b); }
  return { lo: b, hi: a, sides: 6 * 2 ** k };
}
/** The same idea with the obvious side-length formula s' = sqrt(2 - sqrt(4 - s^2)); subtraction of near-equal numbers destroys it. */
export function archimedesNaive(k: number): number {
  let s = 1; for (let i = 0; i < k; i++) s = Math.sqrt(2 - Math.sqrt(4 - s * s));
  return 6 * 2 ** k * s / 2;
}
const PREC = 130;
const SC = 10n ** BigInt(PREC);
const fixedToText = (v: bigint, dec = 100): string => { const s = v.toString().padStart(PREC + 1, '0'); const w = s.slice(0, s.length - PREC), f = s.slice(s.length - PREC, s.length - PREC + dec); return w + '.' + f; };
/** Machin: pi = 16 atan(1/5) - 4 atan(1/239), k terms of each arctan series. Text with 100 decimals. */
export function machinText(k: number): string {
  const at = (x: bigint) => { const x2 = x * x; let p = SC / x, s = 0n; for (let j = 0; j < k; j++) { const t = p / BigInt(2 * j + 1); s += j % 2 === 0 ? t : -t; p /= x2; } return s; };
  return fixedToText(16n * at(5n) - 4n * at(239n));
}
/** Ramanujan 1914: 1/pi = (2 sqrt 2 / 9801) sum (4k)! (1103 + 26390k) / ((k!)^4 396^(4k)); k terms. Text with 100 decimals. */
export function ramanujanText(k: number): string {
  let t = SC, S = 0n; const q = 396n ** 4n;
  for (let i = 0; i < k; i++) {
    S += t * BigInt(1103 + 26390 * i);
    const I = BigInt(i); t = t * ((4n * I + 1n) * (4n * I + 2n) * (4n * I + 3n) * (4n * I + 4n)) / (q * (I + 1n) ** 4n);
  }
  if (k === 0) return '0.0';
  const s2 = isqrt(2n * SC * SC);
  return fixedToText(9801n * SC * SC * SC / (2n * s2 * S));
}
function isqrt(n: bigint): bigint { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))) || 1n; if (n > 10n ** 300n) x = 10n ** BigInt(Math.floor(n.toString().length / 2)); for (let i = 0; i < 200; i++) { const y = (x + n / x) >> 1n; if (y === x || y === x + 1n && y * y > n) break; x = y; } while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }

/** The estimate as text. Double-precision methods are shown with 15 decimals; the BigInt ones with 100. */
export function estimateText(id: SeriesId, k: number): string {
  switch (id) {
    case 'leibniz': return leibniz(k).toFixed(15);
    case 'wallis': return wallis(k).toFixed(15);
    case 'machin': return machinText(k);
    case 'ramanujan': return ramanujanText(k);
    case 'archimedes': { const a = archimedes(k); return ((a.lo + a.hi) / 2).toFixed(15); }
    case 'naive': return archimedesNaive(k).toFixed(15);
  }
}
/** How many leading characters of the text agree with pi (counting the 3 as the first digit). */
export function matchingDigits(text: string): number {
  const ref = piDigits(120); let i = 0; while (i < text.length && i < ref.length && text[i] === ref[i]) i++;
  return Math.max(0, i - (i >= 2 ? 1 : 0)); // the dot is not a digit
}
/** Digits of accuracy: -log10 of the absolute error (capped at 120). Works from the text so the BigInt methods keep their digits. */
export function accuracy(text: string): number {
  const ref = piDigits(120), n = Math.min(text.length, ref.length);
  // subtract as scaled integers
  const a = BigInt(text.slice(0, n).replace('.', '')), b = BigInt(ref.slice(0, n).replace('.', ''));
  let d = a - b; if (d < 0n) d = -d; if (d === 0n) return n - 1;
  const decimals = n - 2; // number of decimals in the cut text
  const dd = d.toString(); // error = d * 10^-decimals
  const lead = Number('0.' + dd.slice(0, 15));
  return decimals - dd.length - Math.log10(lead) ;
}
/** Estimates for the digit-gain chart: [step, digits correct] pairs for each method. */
export function digitsCurve(id: SeriesId, steps: number[]): [number, number][] {
  if (id === 'leibniz' || id === 'wallis') {
    const out: [number, number][] = []; const top = Math.max(...steps); let i = 0; const sorted = [...steps].sort((p, q) => p - q);
    if (id === 'leibniz') { let s = 0, sg = 1; for (let k = 1; k <= top; k++) { s += sg / (2 * k - 1); sg = -sg; if (k === sorted[i]) { out.push([k, -Math.log10(Math.abs(4 * s - Math.PI) || 1e-16)]); i++; } } }
    else { let p = 1; for (let k = 1; k <= top; k++) { const t = 2 * k; p *= (t / (t - 1)) * (t / (t + 1)); if (k === sorted[i]) { out.push([k, -Math.log10(Math.abs(2 * p - Math.PI) || 1e-16)]); i++; } } }
    return out;
  }
  return steps.map((k) => [k, id === 'archimedes' ? Math.min(16, -Math.log10(Math.abs((archimedes(k).lo + archimedes(k).hi) / 2 - Math.PI) || 1e-16)) : accuracy(estimateText(id, k))]);
}
/** Error of Leibniz after n terms is close to 1/n (alternating series with the first omitted term 4/(2n+1) halved). */
export const leibnizError = (n: number) => 1 / n;

// ---------- BBP digit extraction ----------
function modPow(b: number, e: number, m: number): number { let r = 1, x = b % m; while (e > 0) { if (e & 1) r = (r * x) % m; x = (x * x) % m; e = Math.floor(e / 2); } return r; }
function bbpSum(j: number, n: number): number {
  let s = 0;
  for (let k = 0; k <= n; k++) { const m = 8 * k + j; s += modPow(16, n - k, m) / m; s -= Math.floor(s); }
  let p = 1 / 16;
  for (let k = n + 1; k <= n + 12; k++) { s += p / (8 * k + j); p /= 16; }
  return s - Math.floor(s);
}
/** Hex digits of pi from position `pos` (1 = the first digit after the point): about 8 to 10 digits are right. Position up to 2 000 000. */
export function bbpHex(pos: number, count = 10): string {
  const n = pos - 1; let x = 4 * bbpSum(1, n) - 2 * bbpSum(4, n) - bbpSum(5, n) - bbpSum(6, n);
  x -= Math.floor(x); let out = '';
  for (let i = 0; i < count; i++) { x *= 16; const d = Math.floor(x); out += d.toString(16).toUpperCase(); x -= d; }
  return out;
}
/** pi in hex from the BigInt reference, for checking BBP: digits from position pos (small pos only). */
export function piHex(pos: number, count: number): string {
  const dec = piDigits(300).replace('.', ''); const v = BigInt(dec); const digs = 300; let frac = v - 3n * 10n ** BigInt(digs); // fractional part scaled by 10^300
  let out = ''; const one = 10n ** BigInt(digs);
  for (let i = 0; i < pos - 1 + count; i++) { frac *= 16n; const d = frac / one; frac -= d * one; if (i >= pos - 1) out += d.toString(16).toUpperCase(); }
  return out;
}
