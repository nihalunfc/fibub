// Phyllotaxis (Vogel's model): seed n sits at radius c*sqrt(n) and angle n*alpha. Plain TypeScript, no DOM.

export const PHI = (1 + Math.sqrt(5)) / 2;
/** The golden angle in degrees: 360 / phi^2 = 137.50776405... */
export const GOLDEN_ANGLE = 360 / (PHI * PHI);
/** The Lucas angle 360 / (phi + 2) = 99.50155 degrees: spirals counted by Lucas numbers (29, 47, 76, 123 ...). */
export const LUCAS_ANGLE = 360 / (PHI + 2);

export type Seeds = { x: Float64Array; y: Float64Array; c: number };

/** Seeds 0..n-1 of Vogel's model with scale c (radius of seed n is c*sqrt(n)); angle in degrees. */
export function vogel(n: number, alphaDeg: number, c = 1): Seeds {
  const x = new Float64Array(n), y = new Float64Array(n), a = (alphaDeg * Math.PI) / 180;
  for (let i = 0; i < n; i++) { const r = c * Math.sqrt(i), t = i * a; x[i] = r * Math.cos(t); y[i] = r * Math.sin(t); }
  return { x, y, c };
}

/** Continued fraction [a0; a1, a2, ...] of a real number, stopped when the remainder is too small to trust (or a term would exceed `cap`). */
export function cfFloat(x: number, maxTerms = 14, cap = 1e6): number[] {
  const out: number[] = [];
  let v = x;
  for (let i = 0; i < maxTerms; i++) {
    const a = Math.floor(v + 1e-12); out.push(a);
    const f = v - a;
    if (f < 1e-9) break;
    v = 1 / f;
    if (v > cap) break;
  }
  return out;
}

/** Convergents p/q of a continued fraction (numbers, fine for the small terms met here). */
export function convergents(t: number[]): { p: number; q: number }[] {
  const out: { p: number; q: number }[] = [];
  let p0 = 1, q0 = 0, p1 = t[0], q1 = 1;
  out.push({ p: p1, q: q1 });
  for (let i = 1; i < t.length; i++) { const p2 = t[i] * p1 + p0, q2 = t[i] * q1 + q0; out.push({ p: p2, q: q2 }); [p0, q0, p1, q1] = [p1, q1, p2, q2]; }
  return out;
}

/** If the angle is a fraction p/q of a full turn (q <= maxQ, to 1e-9 of a turn) the seeds lie on q straight spokes. */
export function rationalSpokes(alphaDeg: number, maxQ = 400): { p: number; q: number } | null {
  const x = (((alphaDeg / 360) % 1) + 1) % 1;
  if (x < 1e-9 || 1 - x < 1e-9) return { p: 0, q: 1 };
  for (let q = 1; q <= maxQ; q++) { const p = Math.round(x * q); if (Math.abs(x * q - p) < 1e-9 * q) return { p: p % q, q }; }
  return null;
}

/** Signed distance of m*alpha (in turns) to the nearest whole turn, in (-0.5, 0.5]. */
export function turnOffset(m: number, alphaDeg: number): number {
  const v = (m * alphaDeg) / 360; return v - Math.round(v);
}

/**
 * The two spiral families you see near seed `at`: the nearest seed of the form at+m whose angle step is on one side
 * (counter-clockwise) and the nearest on the other (clockwise). For the golden angle they are consecutive Fibonacci numbers.
 */
export function parastichies(n: number, alphaDeg: number, at = Math.floor(n * 0.7)): { a: number; b: number; da: number; db: number } {
  const s = vogel(n + 400, alphaDeg, 1);
  const N = s.x.length;
  let a = 0, b = 0, da = Infinity, db = Infinity;
  const i0 = Math.min(at, n - 1);
  for (let m = 1; m <= 400 && i0 + m < N; m++) {
    const d = Math.hypot(s.x[i0 + m] - s.x[i0], s.y[i0 + m] - s.y[i0]);
    const off = turnOffset(m, alphaDeg);
    if (off > 1e-12 && d < da) { da = d; a = m; }
    else if (off < -1e-12 && d < db) { db = d; b = m; }
  }
  return { a, b, da, db };
}

/** The Fibonacci numbers up to `max`. */
export function fibs(max: number): number[] { const f = [1, 2]; while (f[f.length - 1] + f[f.length - 2] <= max) f.push(f[f.length - 1] + f[f.length - 2]); return f; }

/**
 * Packing efficiency of n seeds. Put an equal disc on every seed in the outer three quarters; the biggest discs that never overlap
 * have a diameter equal to the smallest gap D. The share of the area they cover is D^2 / (4 c^2) (c = 1) as a fraction of the
 * densest possible packing, pi / (2 sqrt 3) = 0.9069. Returns { gap, mean, cover, fraction }:
 * cover = share of area covered by those discs, fraction = cover / 0.9069, mean = average nearest-neighbour gap.
 */
export function packing(n: number, alphaDeg: number): { gap: number; mean: number; cover: number; fraction: number } {
  const s = vogel(n, alphaDeg, 1), cell = 2.2, g = new Map<number, number[]>();
  const key = (cx: number, cy: number) => (cx + 4096) * 8192 + (cy + 4096);
  for (let i = 0; i < n; i++) { const k = key(Math.floor(s.x[i] / cell), Math.floor(s.y[i] / cell)); const l = g.get(k); if (l) l.push(i); else g.set(k, [i]); }
  let gap = Infinity, sum = 0, cnt = 0;
  const lo = Math.floor(n / 4);
  for (let i = lo; i < n; i++) {
    const cx = Math.floor(s.x[i] / cell), cy = Math.floor(s.y[i] / cell);
    let best = Infinity;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const l = g.get(key(cx + dx, cy + dy)); if (!l) continue;
      for (const j of l) if (j !== i) { const d = Math.hypot(s.x[j] - s.x[i], s.y[j] - s.y[i]); if (d < best) best = d; }
    }
    if (best < gap) gap = best;
    if (best < Infinity) { sum += best; cnt++; }
  }
  if (!Number.isFinite(gap) || cnt === 0) return { gap: 0, mean: 0, cover: 0, fraction: 0 };
  const cover = (gap * gap) / 4, hex = Math.PI / (2 * Math.sqrt(3));
  return { gap, mean: sum / cnt, cover, fraction: cover / hex };
}

/** Cylinder (pinecone, cactus) view: seed i sits at angle i*alpha round a cylinder, height i*h. Returns screen x in [-1, 1], height, and depth (cos, 1 = facing us). */
export function cylinder(n: number, alphaDeg: number, h = 1) {
  const a = (alphaDeg * Math.PI) / 180, X = new Float64Array(n), Z = new Float64Array(n), D = new Float64Array(n);
  for (let i = 0; i < n; i++) { const t = i * a; X[i] = Math.sin(t); D[i] = Math.cos(t); Z[i] = i * h; }
  return { x: X, z: Z, depth: D };
}
