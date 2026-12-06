// Maths for the Broken functions gallery: pathological functions, a scanner for trouble spots, and numerical breakdowns.
// Plain TypeScript, no DOM.

/** Gamma function: Lanczos (g = 7, n = 9) for x > 1/2 and the reflection formula below that. Poles at 0, -1, -2, ... give NaN. */
const LG = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export function gamma(x: number): number {
  if (Number.isNaN(x)) return NaN;
  if (x <= 0 && Math.abs(x - Math.round(x)) < 1e-14) return NaN;
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gamma(1 - x));
  x -= 1; let a = LG[0]; const t = x + 7.5;
  for (let i = 1; i < 9; i++) a += LG[i] / (x + i);
  return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * a;
}

/** Weierstrass function W(x) = sum a^n cos(b^n pi x), n = 0..K. Continuous everywhere, differentiable nowhere when 0 < a < 1, b odd and ab > 1 + 3pi/2. */
export function weierstrass(x: number, a: number, b: number, K: number): number {
  let s = 0, an = 1, bn = 1;
  for (let n = 0; n <= K; n++) { s += an * Math.cos(bn * Math.PI * x); an *= a; bn *= b; }
  return s;
}
/** Terms needed so that the picture is right at a pixel width `w` (in x units). */
export const weierstrassTerms = (a: number, b: number, w: number) => Math.max(8, Math.min(90, Math.ceil(Math.log(Math.max(w, 1e-300)) / -Math.log(b)) + 10 + Math.ceil(Math.log(1e-4) / Math.log(Math.min(a, 0.99)) * 0.3)));
export const weierstrassOk = (a: number, b: number) => a > 0 && a < 1 && b >= 1 && a * b > 1 + 1.5 * Math.PI;

/** Takagi (blancmange) curve: T(x) = sum s(2^n x) / 2^n with s the distance to the nearest integer. */
export function takagi(x: number, K: number): number {
  let s = 0, p = 1;
  for (let n = 0; n <= K; n++) { const y = x * p; s += Math.abs(y - Math.round(y)) / p; p *= 2; }
  return s;
}

/** Cantor function (devil's staircase). */
export function cantor(x: number): number {
  if (!(x > 0)) return 0; if (x >= 1) return 1;
  let r = 0, scale = 0.5;
  for (let i = 0; i < 45; i++) {
    x *= 3;
    if (x >= 2) { r += scale; x -= 2; }
    else if (x >= 1) { return r + scale; }
    scale /= 2;
  }
  return r;
}

/** Rationals p/q in [a, b] with q <= Q, as [x, 1/q] pairs (Thomae's popcorn function; 0 at every irrational). */
export function thomae(a: number, b: number, Q: number, cap = 8000): [number, number][] {
  const out: [number, number][] = [];
  for (let q = 1; q <= Q && out.length < cap; q++) {
    for (let p = Math.ceil(a * q - 1e-9); p <= Math.floor(b * q + 1e-9); p++) {
      if (gcd(Math.abs(p), q) === 1) { out.push([p / q, 1 / q]); if (out.length >= cap) break; }
    }
  }
  return out;
}
export function gcd(a: number, b: number): number { while (b) [a, b] = [b, a % b]; return a; }

/** Hilbert curve of the given level as 4^level points in the unit square (cell centres). */
export function hilbert(level: number): Float64Array {
  const n = 1 << level, pts = new Float64Array(n * n * 2);
  for (let d = 0; d < n * n; d++) {
    let x = 0, y = 0, t = d;
    for (let s = 1; s < n; s *= 2) {
      const rx = 1 & (t >> 1), ry = 1 & (t ^ rx);
      if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } const tmp = x; x = y; y = tmp; }
      x += s * rx; y += s * ry; t >>= 2;
    }
    pts[2 * d] = (x + 0.5) / n; pts[2 * d + 1] = (y + 0.5) / n;
  }
  return pts;
}
/** Length of the level-n Hilbert polyline in the unit square: (2^n - 2^-n). It grows without bound while the area filled tends to 1. */
export const hilbertLength = (level: number) => 2 ** level - 2 ** -level;

/** y' = y^2 with y(0) = y0 has y = y0 / (1 - y0 t), valid for t < 1/y0. */
export const blowupTime = (y0: number) => (y0 > 0 ? 1 / y0 : Infinity);
export const blowupExact = (y0: number, t: number) => y0 / (1 - y0 * t);
/** RK4 march of y' = y^2 until |y| exceeds `cap`; returns [t, y] pairs. */
export function blowupRk4(y0: number, h: number, tmax: number, cap = 1e8): [number, number][] {
  const f = (y: number) => y * y; const out: [number, number][] = [[0, y0]]; let y = y0, t = 0;
  while (t < tmax && Math.abs(y) < cap && out.length < 100000) {
    const k1 = f(y), k2 = f(y + h * k1 / 2), k3 = f(y + h * k2 / 2), k4 = f(y + h * k3);
    y += h * (k1 + 2 * k2 + 2 * k3 + k4) / 6; t += h; out.push([t, y]);
  }
  return out;
}

/** Solutions of y' = sqrt|y|, y(0) = 0: y = 0 for t <= c and (t - c)^2 / 4 after, for any c >= 0. */
export const sqrtSolution = (c: number, t: number) => (t <= c ? 0 : (t - c) ** 2 / 4);

/** Two-variable functions whose limit at the origin is the question. */
export type Limit2 = { id: string; name: string; f: (x: number, y: number) => number; text: string };
export const LIMITS2: Limit2[] = [
  { id: 'xy', name: '0/0: xy / (x² + y²)', f: (x, y) => (x * x + y * y === 0 ? NaN : (x * y) / (x * x + y * y)), text: 'Along y = m x the value is m / (1 + m²), so every direction gives a different number. No limit.' },
  { id: 'x2y', name: '0/0: x²y / (x⁴ + y²)', f: (x, y) => (x ** 4 + y * y === 0 ? NaN : (x * x * y) / (x ** 4 + y * y)), text: 'Along every straight line the value tends to 0, yet along the parabola y = x² it is exactly 1/2. Checking lines is not enough.' },
  { id: '00', name: '0⁰: x^y', f: (x, y) => (x > 0 ? Math.pow(x, y) : x === 0 && y > 0 ? 0 : NaN), text: 'Along y = 0 the value is 1, along x = 0 it is 0. So 0⁰ is left undefined as a limit; in algebra and series it is set to 1 by convention.' },
  { id: 'inf', name: '∞ − ∞: 1/x − 1/y', f: (x, y) => (x === 0 || y === 0 ? NaN : 1 / x - 1 / y), text: 'Both terms blow up as x and y go to 0. Along y = x the difference is 0, along y = 2x it is 1/(2x) which is huge. The "∞ − ∞" has no single value.' },
];
export type Path2 = { name: string; at: (t: number) => [number, number] };
export const paths2 = (m: number): Path2[] => [
  { name: 'along y = x', at: (t) => [t, t] },
  { name: 'along the x-axis (y = 0)', at: (t) => [t, 0] },
  { name: 'along the y-axis (x = 0)', at: (t) => [0, t] },
  { name: 'along y = −x', at: (t) => [t, -t] },
  { name: `along y = ${fmt(m)} x`, at: (t) => [t, m * t] },
  { name: 'along y = x²', at: (t) => [t, t * t] },
];
const fmt = (v: number) => String(+v.toFixed(2)).replace('-', '−');

/** Catastrophic cancellation: (1 - cos x) / x² against the stable form 2 sin²(x/2) / x². The true limit at 0 is 1/2. */
export const cancelDirect = (x: number) => (1 - Math.cos(x)) / (x * x);
export const cancelStable = (x: number) => { const s = Math.sin(x / 2) / (x / 2); return 0.5 * s * s; };
/** (1 + 1/n)^n computed directly: tends to e, then goes wrong for huge n because 1 + 1/n rounds. */
export const compoundDirect = (n: number) => Math.pow(1 + 1 / n, n);
export const compoundStable = (n: number) => Math.exp(n * Math.log1p(1 / n));

/* ----------------------------------------------------------- scanner */

export type Found = { kind: 'hole' | 'jump' | 'pole' | 'nan' | 'wild'; x: number; x2?: number; y?: number; y2?: number; note: string };

const safe = (f: (x: number) => number, x: number) => { try { const v = f(x); return typeof v === 'number' ? v : NaN; } catch { return NaN; } };
const short = (v: number) => (Number.isFinite(v) ? String(+v.toPrecision(4)).replace('-', '−') : '?');

/** True when f keeps turning back and forth at every scale near x0 (like sin(1/x) at 0). */
function zoomWild(f: (x: number) => number, x0: number, h0: number): boolean {
  let hits = 0;
  for (const h of [h0, h0 / 100, h0 / 1e4]) {
    let flips = 0, prev = 0, py = NaN;
    for (let i = 0; i <= 400; i++) {
      const y = safe(f, x0 - h + (2 * h * i) / 400);
      if (Number.isFinite(y) && Number.isFinite(py)) { const d = y - py; if (d !== 0) { const sg = Math.sign(d); if (prev && sg !== prev) flips++; prev = sg; } }
      py = y;
    }
    if (flips >= 30) hits++;
  }
  return hits >= 2;
}
const wildNote = (x: number) => `Wild oscillation at x = ${short(x)}: the graph keeps swinging back and forth at every scale, so zooming in never settles it.`;

/** Look for holes, jumps, poles, NaN regions and wild oscillation in f on [a, b]. */
export function scan(f: (x: number) => number, a: number, b: number, n = 3000): Found[] {
  if (!(b > a)) return [];
  const xsSet = new Set<number>();
  for (let i = 0; i <= n; i++) xsSet.add(a + ((b - a) * i) / n);
  for (let k = Math.ceil(a * 4); k <= Math.floor(b * 4) && k - Math.ceil(a * 4) < 600; k++) xsSet.add(k / 4);
  const xs = [...xsSet].sort((p, q) => p - q), m = xs.length, ys = xs.map((x) => safe(f, x));
  const fin = (v: number) => Number.isFinite(v);
  const finite = ys.filter(fin).sort((p, q) => p - q);
  const res: Found[] = [];
  if (finite.length < 4) return [{ kind: 'nan', x: a, x2: b, note: 'f gives no real numbers anywhere in this window.' }];
  const q = (p: number) => finite[Math.min(finite.length - 1, Math.floor(p * finite.length))];
  const S = Math.max(q(0.9) - q(0.1), 1e-12), step = (b - a) / n;
  // NaN regions and isolated bad points
  for (let i = 0; i < m;) {
    if (fin(ys[i])) { i++; continue; }
    let j = i; while (j + 1 < m && !fin(ys[j + 1])) j++;
    const run = j - i + 1, inf = ys.slice(i, j + 1).every((v) => v === Infinity || v === -Infinity);
    if (run >= 3 && !inf) res.push({ kind: 'nan', x: xs[i], x2: xs[j], note: `No real value from x = ${short(xs[i])} to ${short(xs[j])} (for example a square root or log of a negative number).` });
    else {
      const x0 = xs[i];
      if (zoomWild(f, x0, Math.max(step, 1e-3))) { res.push({ kind: 'wild', x: x0 - step, x2: x0 + step, note: wildNote(x0) }); i = j + 1; continue; }
      const side = (d: number) => [safe(f, x0 - d), safe(f, x0 + d)];
      const [l1, r1] = side(1e-5), [l2, r2] = side(1e-8);
      const mid = (v: number, w: number) => (v + w) / 2;
      if (fin(l1) && fin(r1) && fin(l2) && fin(r2) && Math.abs(l2 - r2) < 1e-3 * (1 + Math.abs(l2)) && Math.abs(l1 - r1) < 1e-2 * (1 + Math.abs(l1)) && Math.abs(l2) < 1e8)
        res.push({ kind: 'hole', x: x0, y: mid(l2, r2), note: `Removable hole at x = ${short(x0)}: f is undefined there, but the values on both sides head to ${short(mid(l2, r2))}.` });
      else if (fin(l2) && fin(r2) && Math.abs(l2 - r2) >= 1e-3 * (1 + Math.abs(l2)) && Math.abs(l2) < 1e4 && Math.abs(r2) < 1e4)
        res.push({ kind: 'jump', x: x0, y: l2, y2: r2, note: `Jump at x = ${short(x0)}: values approach ${short(l2)} from the left and ${short(r2)} from the right (f itself is undefined there).` });
      else if (Math.abs(l2) > 1e4 || Math.abs(r2) > 1e4 || inf)
        res.push({ kind: 'pole', x: x0, note: `Infinite discontinuity (a pole) at x = ${short(x0)}: the values grow without bound${(l2 > 0) === (r2 > 0) ? ' on both sides' : ' with opposite signs on the two sides'}.` });
      else res.push({ kind: 'nan', x: x0, x2: x0, note: `f is undefined at x = ${short(x0)}.` });
    }
    i = j + 1;
  }
  // wild oscillation: many turning points inside a short block
  const wild: { i0: number; i1: number }[] = [];
  const blk = 60;
  for (let s = 0; s + blk <= m; s += blk / 2) {
    let flips = 0, prev = 0;
    for (let i = s + 1; i < s + blk; i++) { if (!fin(ys[i]) || !fin(ys[i - 1])) continue; const d = ys[i] - ys[i - 1]; if (Math.abs(d) < 1e-9 * S) continue; const sg = Math.sign(d); if (prev && sg !== prev) flips++; prev = sg; }
    if (flips >= 22) { const last = wild[wild.length - 1]; if (last && s <= last.i1) last.i1 = s + blk; else wild.push({ i0: s, i1: s + blk }); }
  }
  for (const w of wild) res.push({ kind: 'wild', x: xs[w.i0], x2: xs[Math.min(m - 1, w.i1)], note: `Wild oscillation between x = ${short(xs[w.i0])} and ${short(xs[Math.min(m - 1, w.i1)])}: it turns faster than a picture can show, so zooming in never settles it.` });
  const inWild = (x: number) => wild.some((w) => x >= xs[w.i0] - step && x <= xs[Math.min(m - 1, w.i1)] + step);
  // jumps and poles between neighbouring finite samples
  const diffs: number[] = []; for (let i = 1; i < m; i++) if (fin(ys[i]) && fin(ys[i - 1])) diffs.push(Math.abs(ys[i] - ys[i - 1]));
  diffs.sort((p, q2) => p - q2); const med = diffs[Math.floor(diffs.length / 2)] || 0;
  for (let i = 1; i < m; i++) {
    if (!fin(ys[i]) || !fin(ys[i - 1])) continue;
    const d = Math.abs(ys[i] - ys[i - 1]);
    if (!(d > 0.25 * S && d > 50 * med)) continue;
    if (inWild(xs[i])) continue;
    let lo = xs[i - 1], hi = xs[i], flo = ys[i - 1], fhi = ys[i], bad = false;
    for (let k = 0; k < 60; k++) {
      const mid = (lo + hi) / 2; if (mid <= lo || mid >= hi) break; const fm = safe(f, mid);
      if (!fin(fm)) { bad = true; break; }
      if (Math.abs(fm - flo) >= Math.abs(fhi - fm)) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
    }
    if (bad) continue;
    const dEnd = Math.abs(fhi - flo), big = Math.max(Math.abs(flo), Math.abs(fhi)), big0 = Math.max(Math.abs(ys[i - 1]), Math.abs(ys[i]));
    const xj = (lo + hi) / 2;
    if (dEnd > 0.5 * d && zoomWild(f, xj, Math.max(step, 1e-3))) { if (!res.some((r) => r.kind === 'wild' && Math.abs(r.x - xj) < 3 * step)) res.push({ kind: 'wild', x: xj - step, x2: xj + step, note: wildNote(xj) }); continue; }
    if (res.some((r) => Math.abs(r.x - xj) < 3 * step && r.kind !== 'wild')) continue;
    if (dEnd > 0.5 * d && big > 1e3 && big > 20 * big0 / 20 && big > 10 * big0)
      res.push({ kind: 'pole', x: xj, note: `Infinite discontinuity (a pole) near x = ${short(xj)}: the values grow without bound as you close in.` });
    else if (dEnd > 0.5 * d)
      res.push({ kind: 'jump', x: xj, y: flo, y2: fhi, note: `Jump at x = ${short(xj)}: the graph goes from ${short(flo)} to ${short(fhi)} with nothing in between.` });
  }
  res.sort((p, q2) => p.x - q2.x);
  const outR: Found[] = [];
  for (const r of res) {
    const last = outR[outR.length - 1];
    if (r.kind === 'wild' && last && last.kind === 'wild' && r.x <= (last.x2 ?? last.x) + step) { last.x2 = Math.max(last.x2 ?? last.x, r.x2 ?? r.x); }
    else outR.push(r);
  }
  return outR;
}
