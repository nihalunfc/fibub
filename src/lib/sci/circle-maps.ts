// The standard circle map (#T1810): theta -> theta + Omega - (K / 2 pi) sin(2 pi theta)  (mod 1). Pure maths, no DOM.
const TWO_PI = 2 * Math.PI;

export const step = (th: number, om: number, k: number) => th + om - (k / TWO_PI) * Math.sin(TWO_PI * th);
export const wrap = (t: number) => t - Math.floor(t);
/** Slope of the map. For K > 1 it changes sign, so the map is no longer one-to-one. */
export const slope = (th: number, k: number) => 1 - k * Math.cos(TWO_PI * th);

export type Run = { rho: number; lam: number; lock: { p: number; q: number } | null };
const QMAX = 32;
const buf = new Float64Array(QMAX + 1);

/** Rotation number rho = lim (F^n(x) - x) / n (with the lift F), Lyapunov exponent, and exact lock detection (F^q(x) = x + p). */
export function run(om: number, k: number, th0 = 0, warm = 300, n = 700, qmax = 16, tol = 1e-7): Run {
  let th = th0;
  for (let i = 0; i < warm; i++) th = wrap(step(th, om, k));
  let disp = 0, lam = 0, x = th;
  buf[0] = 0;
  for (let i = 0; i < n; i++) {
    const s = Math.sin(TWO_PI * x), c = Math.cos(TWO_PI * x);
    const d = om - (k / TWO_PI) * s; lam += Math.log(Math.abs(1 - k * c) + 1e-300);
    disp += d; x = wrap(x + d); if (i < qmax) buf[i + 1] = disp;
  }
  const rho = disp / n;
  let lock: Run['lock'] = null;
  for (let q = 1; q <= qmax; q++) {
    const p = Math.round(rho * q);
    if (Math.abs(rho - p / q) > 2 / n + 1e-9) continue;
    if (Math.abs(buf[q] - p) < tol) { lock = { p, q }; break; }
  }
  if (lock) { const g = gcd(lock.p, lock.q); lock = { p: lock.p / g, q: lock.q / g }; }
  return { rho, lam: lam / n, lock };
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a) || 1);

/** Rotation number only, with many iterations (no warm-up needed for K <= 1). */
export function rotation(om: number, k: number, th0 = 0, n = 5000): number {
  let x = th0, disp = 0;
  for (let i = 0; i < n; i++) { const d = om - (k / TWO_PI) * Math.sin(TWO_PI * x); disp += d; x = wrap(x + d); }
  return disp / n;
}

/** Orbit of the circle map: values of theta in [0, 1). */
export function orbit(th0: number, om: number, k: number, n: number): number[] {
  const out = [wrap(th0)]; for (let i = 0; i < n; i++) out.push(wrap(step(out[i], om, k))); return out;
}

/** Farey fractions p/q in [0, 1] with q <= N, in increasing order. */
export function farey(N: number): { p: number; q: number }[] {
  const out = [{ p: 0, q: 1 }]; let a = 0, b = 1, c = 1, d = N;
  while (c <= N) { const k = Math.floor((N + b) / d); [a, b, c, d] = [c, d, k * c - a, k * d - b]; out.push({ p: a, q: b }); if (a === 1 && b === 1) break; }
  return out;
}

/** Edges of the p/q tongue for K < 1 (the lift is increasing, so rho is monotone in Omega).
 *  Lower edge: the smallest Omega where max_x F^q(x) - x - p reaches 0; upper edge: the largest Omega where min_x reaches 0. */
export function tongue(p: number, q: number, k: number, grid = 400): { lo: number; hi: number; width: number } {
  const ext = (om: number, wantMax: boolean) => {
    let best = wantMax ? -Infinity : Infinity;
    const f = (x0: number) => { let x = x0; for (let i = 0; i < q; i++) x = step(x, om, k); return x - x0 - p; };
    let bi = 0;
    for (let i = 0; i < grid; i++) { const v = f(i / grid); if (wantMax ? v > best : v < best) { best = v; bi = i; } }
    // refine around the best grid point by golden section
    let a = (bi - 1) / grid, b = (bi + 1) / grid; const g = 0.6180339887498949;
    for (let it = 0; it < 40; it++) { const c1 = b - g * (b - a), c2 = a + g * (b - a), v1 = f(c1), v2 = f(c2); if (wantMax ? v1 > v2 : v1 < v2) b = c2; else a = c1; }
    const v = f((a + b) / 2); return wantMax ? Math.max(best, v) : Math.min(best, v);
  };
  const c = p / q, span = Math.max(0.5 / q, 0.2);
  // the tongue is not centred on p/q (it leans by about K squared), so search on both sides of it
  const bisect = (lo: number, hi: number, wantMax: boolean, rising: boolean) => {
    for (let it = 0; it < 45; it++) { const m = (lo + hi) / 2, v = ext(m, wantMax); if ((v >= 0) === rising) hi = m; else lo = m; }
    return (lo + hi) / 2;
  };
  // max_x F^q(x) - x - p increases with Omega: lower edge where it first becomes >= 0
  const lo = bisect(c - span, c + span, true, true);
  // min_x F^q(x) - x - p increases with Omega: upper edge where it first becomes > 0
  const hi = bisect(c - span, c + span, false, true);
  return { lo, hi, width: hi - lo };
}

/** Devil's staircase: rho(Omega) at fixed K. */
export function staircase(k: number, N: number, n = 3000): { om: Float64Array; rho: Float64Array; locked: number } {
  const om = new Float64Array(N), rho = new Float64Array(N); let locked = 0;
  for (let i = 0; i < N; i++) { om[i] = (i + 0.5) / N; const r = run(om[i], k, 0, 600, n, 30, 5e-4); rho[i] = r.rho; if (r.lock) locked++; }
  return { om, rho, locked: locked / N };
}

/** Rotation numbers from several starting angles: for K > 1 they can differ. */
export function startSpread(om: number, k: number, starts = 9, n = 3000): number[] {
  const out: number[] = []; for (let i = 0; i < starts; i++) out.push(rotation(om, k, i / starts, n)); return out;
}

export function fmtFrac(p: number, q: number) { return q === 1 ? String(p) : `${p}/${q}`; }
