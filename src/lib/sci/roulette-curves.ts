// #T1501 Roulette curves: pure maths, no DOM. A roulette is the path of a point fixed to a curve that rolls along another.
export type P = [number, number];
export const TAU = 2 * Math.PI;

export const gcd = (a: number, b: number): number => { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) [a, b] = [b, a % b]; return a; };

/** Turn a decimal ratio into the fraction p/q with q up to maxQ, or null when it is not (within tol) a ratio of small whole numbers. */
export function rationalise(x: number, maxQ = 400, tol = 1e-9): { p: number; q: number } | null {
  if (!Number.isFinite(x) || x <= 0) return null;
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, y = x;
  for (let i = 0; i < 40; i++) {
    const a = Math.floor(y), h = a * h1 + h0, k = a * k1 + k0;
    if (k > maxQ) return null;
    h0 = h1; h1 = h; k0 = k1; k1 = k;
    if (Math.abs(x - h / k) < tol * Math.max(1, x)) return { p: h, q: k };
    const f = y - a; if (f < 1e-12) break; y = 1 / f;
  }
  return null;
}

// ---------- Spirograph: hypotrochoid (circle r rolls inside R) and epitrochoid (circle r rolls outside R); pen at distance d from the rolling centre ----------
export type SpiroKind = 'hypo' | 'epi';
export function spiro(kind: SpiroKind, R: number, r: number, d: number, t: number): P {
  if (kind === 'hypo') { const k = (R - r) / r; return [(R - r) * Math.cos(t) + d * Math.cos(k * t), (R - r) * Math.sin(t) - d * Math.sin(k * t)]; }
  const k = (R + r) / r; return [(R + r) * Math.cos(t) - d * Math.cos(k * t), (R + r) * Math.sin(t) - d * Math.sin(k * t)];
}
/** Centre of the rolling circle and the pen, for the animation. */
export function rolling(kind: SpiroKind, R: number, r: number, d: number, t: number): { c: P; pen: P; spin: number } {
  const s = kind === 'hypo' ? R - r : R + r, c: P = [s * Math.cos(t), s * Math.sin(t)];
  return { c, pen: spiro(kind, R, r, d, t), spin: kind === 'hypo' ? -((R - r) / r) * t : -((R + r) / r) * t };
}
/** Whether the curve closes, after how many turns of the big circle, and how many lobes (petals, or cusps when d = r) it has. */
export function spiroClosure(R: number, r: number): { closes: boolean; turns: number; lobes: number; p: number; q: number } {
  const f = rationalise(R / r);
  if (!f) return { closes: false, turns: Infinity, lobes: Infinity, p: NaN, q: NaN };
  // R/r = p/q in lowest terms: the pen returns after q turns of the guide circle, with p lobes
  return { closes: true, turns: f.q, lobes: f.p, p: f.p, q: f.q };
}
/** For whole numbers of teeth: R/gcd(R, r) lobes after r/gcd(R, r) turns. */
export function teethLobes(R: number, r: number) { const g = gcd(R, r); return { g, lobes: R / g, turns: r / g }; }
export const spiroPeriod = (R: number, r: number) => { const c = spiroClosure(R, r); return c.closes ? TAU * c.q : NaN; };

/** Smallest distance from the starting point reached after the pen has left it (t from tMin to tMax): zero (to rounding) when the curve closes. */
export function returnGap(f: (t: number) => P, tMin: number, tMax: number, steps = 20000): { gap: number; at: number } {
  const [x0, y0] = f(0); let best = Infinity, at = NaN;
  for (let i = 0; i <= steps; i++) { const t = tMin + ((tMax - tMin) * i) / steps, [x, y] = f(t), g = Math.hypot(x - x0, y - y0); if (g < best) { best = g; at = t; } }
  // refine around the best point by golden-section search
  let a = Math.max(tMin, at - (tMax - tMin) / steps), b = Math.min(tMax, at + (tMax - tMin) / steps);
  const gf = (t: number) => { const [x, y] = f(t); return Math.hypot(x - x0, y - y0); };
  const gr = (Math.sqrt(5) - 1) / 2;
  for (let i = 0; i < 60; i++) { const c = b - gr * (b - a), e = a + gr * (b - a); if (gf(c) < gf(e)) b = e; else a = c; }
  const t = (a + b) / 2, g = gf(t); return g < best ? { gap: g, at: t } : { gap: best, at };
}

// ---------- Cycloids ----------
/** Trochoid: a circle of radius r rolls along the x axis, the pen is d from its centre (d = r is the cycloid, d < r curtate, d > r prolate). */
export const trochoid = (r: number, d: number, t: number): P => [r * t - d * Math.sin(t), r - d * Math.cos(t)];
export const cycloidArch = { length: (r: number) => 8 * r, area: (r: number) => 3 * Math.PI * r * r };
/** Cusp-free test: the cycloid has a cusp at every contact point, t = 2 pi k. A prolate trochoid (d > r) has loops there instead. */
export const trochoidKind = (r: number, d: number) => (Math.abs(d - r) < 1e-12 ? 'cycloid (cusps)' : d < r ? 'curtate (smooth waves)' : 'prolate (loops)');

// ---------- Rose curves r = cos(k theta) ----------
export function roseInfo(k: number): { closes: boolean; petals: number; period: number } {
  const f = rationalise(Math.abs(k), 200);
  if (!f) return { closes: false, petals: Infinity, period: Infinity };
  const { p, q } = f, odd = (p % 2 === 1) && (q % 2 === 1);
  return { closes: true, petals: odd ? p : 2 * p, period: (odd ? 1 : 2) * Math.PI * q };
}
export const rose = (k: number, th: number): P => { const r = Math.cos(k * th); return [r * Math.cos(th), r * Math.sin(th)]; };

// ---------- Lissajous and harmonograph ----------
export const lissajous = (a: number, b: number, phase: number, t: number): P => [Math.sin(a * t + phase), Math.sin(b * t)];
export function lissajousInfo(a: number, b: number) {
  const f = rationalise(a / b, 200);
  if (!f) return { closes: false, period: Infinity, a: NaN, b: NaN, crossings: NaN };
  // lowest-terms integers p:q, the figure repeats every 2 pi q / ... : x has period 2pi/p, y has 2pi/q in units of t when a = p s, b = q s
  const p = f.p, q = f.q;
  return { closes: true, period: TAU / (b / q), a: p, b: q, crossings: 2 * p * q - p - q };
}
export type Harm = { a: number; f: number; ph: number; d: number }[]; // x terms then y terms are passed as two arrays
export function harmonograph(x: Harm, y: Harm, t: number): P {
  let px = 0, py = 0;
  for (const h of x) px += h.a * Math.sin(h.f * t + h.ph) * Math.exp(-h.d * t);
  for (const h of y) py += h.a * Math.sin(h.f * t + h.ph) * Math.exp(-h.d * t);
  return [px, py];
}

// ---------- Generic helpers ----------
export function sample(f: (t: number) => P, t0: number, t1: number, n: number): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) { const p = f(t0 + ((t1 - t0) * i) / n); if (Number.isFinite(p[0]) && Number.isFinite(p[1])) out.push(p); else out.push([NaN, NaN]); }
  return out;
}
export function arcLength(f: (t: number) => P, t0: number, t1: number, n = 20000): number {
  let s = 0, [px, py] = f(t0);
  for (let i = 1; i <= n; i++) { const [x, y] = f(t0 + ((t1 - t0) * i) / n); s += Math.hypot(x - px, y - py); px = x; py = y; }
  return s;
}
/** Signed area enclosed by a closed sampled curve (shoelace). */
export function shoelace(pts: P[]): number { let s = 0; for (let i = 0; i < pts.length - 1; i++) s += pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1]; return s / 2; }
/** Number of proper self-crossings of a sampled polyline (O(n^2), keep n modest). */
export function crossings(pts: P[]): number {
  let c = 0; const n = pts.length - 1;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const [a, b, e, f] = [pts[i], pts[i + 1], pts[j], pts[j + 1]];
    const d1 = (b[0] - a[0]) * (e[1] - a[1]) - (b[1] - a[1]) * (e[0] - a[0]), d2 = (b[0] - a[0]) * (f[1] - a[1]) - (b[1] - a[1]) * (f[0] - a[0]);
    const d3 = (f[0] - e[0]) * (a[1] - e[1]) - (f[1] - e[1]) * (a[0] - e[0]), d4 = (f[0] - e[0]) * (b[1] - e[1]) - (f[1] - e[1]) * (b[0] - e[0]);
    if (d1 * d2 < 0 && d3 * d4 < 0) c++;
  }
  return c;
}
export function svgPath(pts: P[], tx: (p: P) => P): string {
  let s = '', pen = false;
  for (const p of pts) { if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) { pen = false; continue; } const [x, y] = tx(p); s += (pen ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2); pen = true; }
  return s;
}
