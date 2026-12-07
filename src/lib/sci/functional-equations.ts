// Pure maths for the Functional equations tool (#T1329): Hamel-type additive solutions, fractional (half) iterates
// via Koenigs/Schroeder linearisation, the Gamma equation, Takagi and Cantor self-similar functions. No DOM.
import { gamma } from './special-functions.ts';

// ---------- Cauchy's additive equation f(x+y) = f(x) + f(y) ----------
/** A Q-linear additive function on Q + Q·sqrt2 with f(1) = 1 and f(sqrt2) = c2 (extended by a Hamel basis in theory). */
export const hamel = (c2: number) => (a: number, b: number) => a + b * c2;
/** Points (x, f(x)) for x = a + b·sqrt2 with a, b = p/q, q ≤ maxDen, inside |x| ≤ X and |a|,|b| ≤ span. */
export function hamelPoints(c2: number, maxDen: number, X: number, span = 3): { x: number[]; y: number[]; a: number[]; b: number[] } {
  const out = { x: [] as number[], y: [] as number[], a: [] as number[], b: [] as number[] };
  const seen = new Set<string>(); const vals: number[] = [];
  for (let q = 1; q <= maxDen; q++) for (let p = -span * q; p <= span * q; p++) { const g = gcd(Math.abs(p), q); if (g !== 1 && p !== 0) continue; if (p === 0 && q !== 1) continue; vals.push(p / q); }
  for (const a of vals) for (const b of vals) { const x = a + b * Math.SQRT2; if (Math.abs(x) > X) continue; const k = `${a.toFixed(9)}|${b.toFixed(9)}`; if (seen.has(k)) continue; seen.add(k); out.x.push(x); out.y.push(a + b * c2); out.a.push(a); out.b.push(b); }
  return out;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// ---------- Fractional iterates ----------
export type IterKind = 'attracting' | 'repelling' | 'superattracting' | 'parabolic' | 'negative' | 'none';
export type Iterator = { p: number; lambda: number; kind: IterKind; iter: (x: number, t: number) => number; schroeder: (x: number) => number; why: string };
const dnum = (g: (x: number) => number, x: number) => { const h = 1e-6 * Math.max(1, Math.abs(x)); return (g(x + h) - g(x - h)) / (2 * h); };
/** Fixed points of g in [a, b] (sign changes of g(x) − x) with their multipliers g'(p). */
export function fixedPoints(g: (x: number) => number, a: number, b: number, n = 2000): { p: number; lambda: number }[] {
  const out: { p: number; lambda: number }[] = []; let px = a, pf = g(a) - a;
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n, f = g(x) - x;
    if (Number.isFinite(pf) && Number.isFinite(f) && (pf === 0 || pf * f < 0)) {
      let lo = px, hi = x, flo = pf; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2, fm = g(m) - m; if (fm * flo <= 0) hi = m; else { lo = m; flo = fm; } }
      const p = (lo + hi) / 2; if (!out.length || Math.abs(out[out.length - 1].p - p) > 1e-6) out.push({ p, lambda: dnum(g, p) });
    }
    px = x; pf = f;
  }
  return out;
}
/** Local inverse of g near z0 by Newton's method (follows the branch through z0). */
function invLocal(g: (x: number) => number, y: number, z0: number): number {
  let z = z0;
  for (let k = 0; k < 80; k++) { const d = dnum(g, z); if (!d || !Number.isFinite(d)) return NaN; const nz = z - (g(z) - y) / d; if (Math.abs(nz - z) < 1e-15 * Math.max(1, Math.abs(z))) return nz; z = nz; }
  return z;
}
/** Set up fractional iteration of g around the fixed point p (Koenigs linearisation). */
export function makeIterator(g: (x: number) => number, p: number): Iterator {
  const lambda = dnum(g, p);
  const none = (kind: IterKind, why: string): Iterator => ({ p, lambda, kind, why, iter: (x, t) => (Number.isInteger(t) ? (() => { let v = x; for (let i = 0; i < Math.abs(t); i++) v = t >= 0 ? g(v) : invLocal(g, v, v); return v; })() : NaN), schroeder: () => NaN });
  if (!Number.isFinite(lambda)) return none('none', 'g is not differentiable at the fixed point.');
  if (Math.abs(lambda) < 1e-4) return none('superattracting', 'The multiplier g′(p) is 0 (a superattracting point): Schröder\'s equation φ(g(x)) = λφ(x) has no non-trivial solution with λ = 0. Böttcher\'s equation is used instead, which this tool does not draw.');
  if (Math.abs(Math.abs(lambda) - 1) < 1e-4 && lambda > 0) return none('parabolic', 'The multiplier g′(p) is 1 (a parabolic point): the orbit creeps in too slowly for linearisation. Fatou coordinates (Abel\'s equation) are needed, which this tool does not draw.');
  if (lambda < 0) return none('negative', `The multiplier g′(p) = ${+lambda.toPrecision(5)} is negative. A fractional iterate would need λ^t = (negative)^t, which is not a real number for t = 1/2. Equivalently g is decreasing near p, while f∘f of any continuous one-to-one f is increasing.`);
  const attract = lambda < 1, mu = attract ? lambda : 1 / lambda;
  const fwd = attract ? g : (x: number) => invLocal(g, x, p + (x - p) / lambda);  // G: attracting map
  const back = attract ? (y: number) => invLocal(g, y, p + (y - p) / lambda) : g;   // G^{-1}
  // G^s(x) = lim G^-n( p + mu^s (G^n(x) - p) ), s = t for attracting g, s = -t for repelling g
  const Gs = (x: number, s: number): number => {
    let v = x, n = 0;
    while (Math.abs(v - p) > 1e-8 && n < 600) { v = fwd(v); n++; if (!Number.isFinite(v)) return NaN; }
    if (Math.abs(v - p) > 1e-8) return NaN; // outside the basin of p
    let y = p + Math.pow(mu, s) * (v - p);
    for (let k = 0; k < n; k++) { y = back(y); if (!Number.isFinite(y)) return NaN; }
    return y;
  };
  const iter = (x: number, t: number) => (attract ? Gs(x, t) : Gs(x, -t));
  const schroeder = (x: number) => { let v = x, n = 0; while (Math.abs(v - p) > 1e-9 && n < 600) { v = fwd(v); n++; } return (v - p) / Math.pow(mu, n) * (attract ? 1 : 1); };
  return { p, lambda, kind: attract ? 'attracting' : 'repelling', iter, schroeder, why: attract ? 'The multiplier is between 0 and 1, so orbits are pulled in and Koenigs\' theorem gives a smooth linearising coordinate φ with φ(g(x)) = λ·φ(x). Then g^t(x) = φ⁻¹(λ^t φ(x)).' : 'The multiplier is above 1 (repelling), so the same construction is done with the inverse map, which attracts.' };
}

// ---------- Gamma: f(x+1) = x f(x), f(1) = 1 ----------
export const gammaAlt = (x: number, c: number) => gamma(x) * (1 + c * Math.sin(2 * Math.PI * x));
/** Largest violation of convexity of ln f on [a, b] (negative second differences of ln f mean not log-convex; returns min second difference). */
export function minLogSecondDiff(f: (x: number) => number, a: number, b: number, n = 400): number {
  const h = (b - a) / n; let m = Infinity;
  for (let i = 1; i < n; i++) { const x = a + i * h, l0 = Math.log(f(x - h)), l1 = Math.log(f(x)), l2 = Math.log(f(x + h)); const d = (l0 - 2 * l1 + l2) / (h * h); if (Number.isFinite(d)) m = Math.min(m, d); }
  return m;
}

// ---------- Self-similar functions ----------
const dist = (x: number) => Math.abs(x - Math.round(x));
/** Takagi (blancmange) function T(x) = Σ dist(2^n x, Z) / 2^n, truncated at `terms`. T(x) = dist(x) + T(2x)/2. */
export function takagi(x: number, terms = 40): number { let s = 0, p = 1, v = x; for (let n = 0; n < terms; n++) { s += dist(v) * p; p /= 2; v *= 2; } return s; }
/** Cantor function from the ternary digits of x in [0, 1]: c(x) = c(3x)/2 on [0, 1/3], 1/2 on the gap, 1/2 + c(3x − 2)/2 on [2/3, 1]. */
export function cantor(x: number, depth = 45): number {
  if (x <= 0) return 0; if (x >= 1) return 1;
  let r = 0, w = 0.5;
  for (let i = 0; i < depth; i++) { x *= 3; if (x < 1) { /* digit 0 */ } else if (x < 2) { return r + w; } else { r += w; x -= 2; w /= 2; continue; } w /= 2; }
  return r;
}
