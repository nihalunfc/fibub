// Anatomy of the Mandelbrot set: periods of the bulbs, internal angles and the Farey rule, external rays,
// hyperbolic centres and Misiurewicz points. Pure maths, no DOM. Numbers are [re, im] pairs for speed.

export type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const abs = (a: C) => Math.hypot(a[0], a[1]);

/** Escape count with a smooth fraction (iterations of z -> z^2 + c from 0); returns max when the point does not escape. */
export function escape(cx: number, cy: number, max: number): number {
  let x = 0, y = 0, x2 = 0, y2 = 0, i = 0;
  // quick yes: main cardioid and the period-2 disc
  const q = (cx - 0.25) ** 2 + cy * cy; if (q * (q + (cx - 0.25)) <= 0.25 * cy * cy || (cx + 1) ** 2 + cy * cy <= 0.0625) return max;
  while (i < max && x2 + y2 <= 256) { y = 2 * x * y + cy; x = x2 - y2 + cx; x2 = x * x; y2 = y * y; i++; }
  if (i >= max) return max;
  return i + 1 - Math.log(Math.log(x2 + y2) / 2) / Math.LN2;
}

/** The boundary of the main cardioid: c(t) = e^(it)/2 - e^(2it)/4. The multiplier of the fixed point there is e^(it). */
export function cardioid(t: number): C { return [Math.cos(t) / 2 - Math.cos(2 * t) / 4, Math.sin(t) / 2 - Math.sin(2 * t) / 4]; }
/** Root of the p/q bulb: the point of the cardioid where the fixed point has multiplier e^(2 pi i p/q). */
export function bulbRoot(p: number, q: number): C { return cardioid((2 * Math.PI * p) / q); }

export type Cycle = { period: number; multiplier: C; cycle: C[] } | null;
/** The attracting cycle of z -> z^2 + c that the critical point 0 is drawn to, if any: its period, multiplier (product of 2z over the cycle) and points. null when none is found (outside the set, on the boundary, or too slow to see). */
export function attractingCycle(c: C, maxPeriod = 60, burn = 4000): Cycle {
  let z: C = [0, 0];
  for (let i = 0; i < burn; i++) { z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]]; if (z[0] * z[0] + z[1] * z[1] > 1e6) return null; }
  const start = z;
  for (let p = 1; p <= maxPeriod; p++) {
    z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]];
    if (Math.hypot(z[0] - start[0], z[1] - start[1]) < 1e-9) {
      let m: C = [1, 0]; const cyc: C[] = []; let w: C = start;
      for (let k = 0; k < p; k++) { cyc.push(w); m = mul(m, [2 * w[0], 2 * w[1]]); w = [w[0] * w[0] - w[1] * w[1] + c[0], 2 * w[0] * w[1] + c[1]]; }
      if (abs(m) < 1 - 1e-9) return { period: p, multiplier: m, cycle: cyc };
      return null;
    }
  }
  return null;
}

/** Closest fraction a/b (b <= maxDen) to x in [0, 1). */
export function nearestFraction(x: number, maxDen: number): [number, number] {
  x = x - Math.floor(x); let best: [number, number] = [0, 1], err = x;
  for (let b = 1; b <= maxDen; b++) { const a = Math.round(x * b); const e = Math.abs(x - a / b); if (e < err - 1e-12) { err = e; best = [a, b]; } }
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a); const d = g(best[0], best[1]) || 1;
  return [best[0] / d, best[1] / d];
}
/** Angle (in turns) inside a bulb's own disc: the argument of the attracting cycle's multiplier (0 at the bulb's root). */
export function cycleAngle(cy: Cycle): number | null { if (!cy) return null; let a = Math.atan2(cy.multiplier[1], cy.multiplier[0]) / (2 * Math.PI); if (a < 0) a += 1; return a; }

/** z_n(c) for z_0 = 0 together with d z_n / dc. */
function orbitDeriv(c: C, n: number): { z: C; dz: C } {
  let z: C = [0, 0], dz: C = [0, 0];
  for (let k = 0; k < n; k++) { dz = [2 * (z[0] * dz[0] - z[1] * dz[1]) + 1, 2 * (z[0] * dz[1] + z[1] * dz[0])]; z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]]; }
  return { z, dz };
}
/** Hyperbolic centre of period n near a start: the c with z_n(c) = 0, found by Newton's method. null if it does not converge or the true period is smaller than n. */
export function hyperbolicCentre(start: C, n: number, iters = 80): C | null {
  let c: C = [start[0], start[1]];
  for (let i = 0; i < iters; i++) {
    const { z, dz } = orbitDeriv(c, n); if (abs(dz) === 0 || !Number.isFinite(abs(z))) return null;
    const d = div(z, dz); c = [c[0] - d[0], c[1] - d[1]];
    if (abs(d) < 1e-15 * Math.max(1, abs(c))) break; if (abs(c) > 4) return null;
  }
  if (abs(orbitDeriv(c, n).z) > 1e-10) return null;
  // true period must be exactly n: no earlier return to 0
  let z: C = [0, 0]; for (let k = 1; k < n; k++) { z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]]; if (abs(z) < 1e-7) return null; }
  return c;
}
/** All hyperbolic centres of period n (there are 1, 1, 3, 6, 15, 27, 63, 120, ... of them), found from a grid of Newton starts. */
export function allCentres(n: number, step = 0.04): C[] {
  const out: C[] = [];
  for (let x = -2.2; x <= 0.7; x += step) for (let y = 0; y <= 1.4; y += step) {
    const c = hyperbolicCentre([x, y], n); if (!c) continue;
    for (const s of [1, -1]) { const cc: C = [c[0], s * c[1]]; if (s === -1 && Math.abs(c[1]) < 1e-9) continue; if (!out.some((o) => Math.hypot(o[0] - cc[0], o[1] - cc[1]) < 1e-7)) out.push(cc); }
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

/** Centre of the p/q bulb of the main cardioid (period q). */
export function bulbCentre(p: number, q: number): C | null {
  const r = bulbRoot(p, q);
  const t = (2 * Math.PI * p) / q; // outward direction: the normal to the cardioid, to the right of its direction of travel
  const tan: C = [-Math.sin(t) / 2 + Math.sin(2 * t) / 2, Math.cos(t) / 2 - Math.cos(2 * t) / 2]; const L = abs(tan) || 1;
  const nrm: C = [tan[1] / L, -tan[0] / L];
  for (const d of [0.5, 0.35, 0.25, 0.18, 0.12, 0.08, 0.05, 0.03, 0.02, 0.012, 0.008, 0.005, 0.003, 0.002, 0.001]) {
    const sz = d / (q * q) * 4;
    const c = hyperbolicCentre([r[0] + nrm[0] * sz, r[1] + nrm[1] * sz], q); if (!c) continue;
    if (abs([c[0] - r[0], c[1] - r[1]]) > 1.2 / (q * q) + 0.05) continue;
    // every point on the segment from just past the root to the centre lies in a period-q component
    let good = 0, tot = 0; for (let k = 1; k <= 12; k++) { const f = 0.15 + 0.85 * (k / 12); const w: C = [r[0] + (c[0] - r[0]) * f, r[1] + (c[1] - r[1]) * f]; const cy = attractingCycle(w, 70, 6000); tot++; if (cy && cy.period === q) good++; }
    if (good >= 10) return c;
  }
  return null;
}

/** The two external angles (as numerators over 2^q - 1) of the rays that land at the root of the p/q bulb: the pair a, a+1 whose doubling orbit rotates by p/q. */
export function bulbRays(p: number, q: number): [number, number] | null {
  const D = 2 ** q - 1;
  for (let a = 1; a < D - 1; a++) {
    const orb: number[] = []; let x = a; do { orb.push(x); x = (2 * x) % D; } while (x !== a && orb.length <= q); if (orb.length !== q) continue;
    if (!orb.includes(a + 1)) continue;
    const sorted = [...orb].sort((u, v) => u - v);
    let rot = true; for (let i = 0; i < q; i++) { const nx = (2 * sorted[i]) % D; if (sorted.indexOf(nx) !== (i + p) % q) { rot = false; break; } }
    if (rot) return [a, a + 1];
  }
  return null;
}

/** Farey neighbours: the fractions of the Farey sequence of order n on each side of p/q (the parents whose mediant is p/q). */
export function fareyParents(p: number, q: number): [[number, number], [number, number]] | null {
  if (q < 2) return null;
  // the parents a/b < p/q < c/d with c*q - d*p = 1 and b + d = q
  for (let b = 1; b < q; b++) { const d = q - b; for (let a = 0; a <= b; a++) { for (let c = 0; c <= d; c++) { if (p * b - a * q === 1 && c * q - p * d === 1 && a + c === p) return [[a, b], [c, d]]; } } }
  return null;
}
/** Period of the biggest bulb between two neighbouring fractions a/b and c/d: the mediant's denominator b + d. */
export const mediant = (a: number, b: number, c: number, d: number): [number, number] => [a + c, b + d];

export type RayPoint = { c: C; g: number };
/** Trace the external ray of angle theta (in turns) from far away towards the set. Returns points at potentials g = G0 / 2^(s/m); the last one is the closest approach. */
export function externalRay(theta: number, steps = 14, perDoubling = 10, G0 = 4.6): RayPoint[] {
  const out: RayPoint[] = []; const m = perDoubling;
  const R0 = Math.exp(G0); let c: C = [R0 * Math.cos(2 * Math.PI * theta), R0 * Math.sin(2 * Math.PI * theta)];
  for (let s = 0; s <= steps * m; s++) {
    const n = Math.floor(s / m); const g = G0 * 2 ** (-s / m);
    // want z_{n+1}(c) = exp(2^n g) * e^(2 pi i 2^n theta)
    const mag = Math.exp(2 ** n * g); const ang = 2 * Math.PI * ((2 ** n * theta) % 1); const target: C = [mag * Math.cos(ang), mag * Math.sin(ang)];
    for (let it = 0; it < 40; it++) {
      const { z, dz } = orbitDeriv(c, n + 1); const f: C = [z[0] - target[0], z[1] - target[1]]; if (abs(dz) === 0) break;
      const d = div(f, dz); c = [c[0] - d[0], c[1] - d[1]]; if (abs(d) < 1e-13 * Math.max(1, abs(c))) break;
    }
    out.push({ c: [c[0], c[1]], g });
  }
  return out;
}

/** Misiurewicz point of preperiod k and period p near a start: z_(k+p)(c) = z_k(c), found by Newton's method. null if it fails or the true preperiod or period is smaller. */
export function misiurewicz(start: C, k: number, p: number): C | null {
  const f = (c: C): { v: C; dv: C } => { const a = orbitDeriv(c, k + p), b = orbitDeriv(c, k); return { v: [a.z[0] - b.z[0], a.z[1] - b.z[1]], dv: [a.dz[0] - b.dz[0], a.dz[1] - b.dz[1]] }; };
  let c: C = [start[0], start[1]];
  for (let i = 0; i < 80; i++) { const { v, dv } = f(c); if (abs(dv) === 0) return null; const d = div(v, dv); c = [c[0] - d[0], c[1] - d[1]]; if (abs(c) > 4) return null; if (abs(d) < 1e-15) break; }
  if (abs(f(c).v) > 1e-9) return null;
  const orb: C[] = []; let z: C = [0, 0]; for (let i = 0; i <= k + p; i++) { orb.push(z); z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]]; }
  const same = (a: C, b: C) => abs([a[0] - b[0], a[1] - b[1]]) < 1e-7;
  for (let j = 1; j < k; j++) if (same(orb[j + p], orb[j])) return null;            // preperiod would be smaller
  for (let q = 1; q < p; q++) if (same(orb[k + q], orb[k])) return null;            // period would be smaller
  if (k > 0 && same(orb[k + p], orb[k]) === false) return null;
  return c;
}
/** All Misiurewicz points with preperiod k and period p, from a grid of Newton starts (upper half plane and conjugates). */
export function allMisiurewicz(k: number, p: number, step = 0.05): C[] {
  const out: C[] = [];
  for (let x = -2.2; x <= 0.6; x += step) for (let y = 0; y <= 1.4; y += step) {
    const c = misiurewicz([x, y], k, p); if (!c) continue;
    for (const s of [1, -1]) { const cc: C = [c[0], s * c[1]]; if (s === -1 && Math.abs(c[1]) < 1e-9) continue; if (!out.some((o) => Math.hypot(o[0] - cc[0], o[1] - cc[1]) < 1e-7)) out.push(cc); }
  }
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}

/** Does z -> z^2 + c stay bounded from z = 0? (Is c in the set, judged after n steps.) */
export function inSet(c: C, n = 2000): boolean { return escape(c[0], c[1], n) >= n; }

/** Escape time for the Julia set of c at point z (smooth). */
export function juliaEscape(zx: number, zy: number, cx: number, cy: number, max: number): number {
  let x = zx, y = zy, i = 0, x2 = x * x, y2 = y * y;
  while (i < max && x2 + y2 <= 256) { y = 2 * x * y + cy; x = x2 - y2 + cx; x2 = x * x; y2 = y * y; i++; }
  return i >= max ? max : i + 1 - Math.log(Math.log(x2 + y2) / 2) / Math.LN2;
}
/** Binary expansion of an angle given as a fraction a / (2^n - 1) (period-n rays) or a/b: first `len` bits. */
export function bits(theta: number, len = 24): string { let s = ''; let t = theta; for (let i = 0; i < len; i++) { t *= 2; if (t >= 1) { s += '1'; t -= 1; } else s += '0'; } return s; }

/** Multiplier of the fixed point alpha = (1 - sqrt(1 - 4c))/2: lambda = 1 - sqrt(1 - 4c) (principal square root). Inside the main cardioid |lambda| < 1 and its argument (in turns) is the internal angle; inside a p/q bulb its argument sits close to p/q. */
export function fixedMultiplier(c: C): C {
  const re = 1 - 4 * c[0], im = -4 * c[1]; const r = Math.hypot(re, im); const sr = Math.sqrt((r + re) / 2); const si = (im < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (r - re) / 2));
  return [1 - sr, -si];
}
/** Argument of the fixed point's multiplier in turns, in [0, 1). */
export function fixedAngle(c: C): number { const m = fixedMultiplier(c); let a = Math.atan2(m[1], m[0]) / (2 * Math.PI); if (a < 0) a += 1; return a; }

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** How the angle a/b (turns) behaves under doubling: periodic (odd denominator: the ray lands at the root of a bulb or a cusp, period = order of 2 mod b) or preperiodic (even denominator: lands at a Misiurewicz point). */
export function classifyAngle(a: number, b: number): { a: number; b: number; kind: 'periodic' | 'preperiodic'; preperiod: number; period: number } {
  const g = gcd(Math.abs(a), b) || 1; a = ((a / g) % (b / g) + b / g) % (b / g); b = b / g; let odd = b, pre = 0; while (odd % 2 === 0) { odd /= 2; pre++; }
  let period = 1; if (odd > 1) { let x = 2 % odd; period = 1; while (x !== 1) { x = (x * 2) % odd; period++; } }
  return { a, b, kind: pre === 0 ? 'periodic' : 'preperiodic', preperiod: pre, period };
}
/** For a periodic angle that is one of the two rays landing at the root of a p/q bulb of the main cardioid, the point it lands at; otherwise null. */
export function knownLanding(a: number, b: number): C | null {
  const c = classifyAngle(a, b); if (c.kind !== 'periodic') return null;
  if (c.b === 1) return [0.25, 0];
  const n = c.period, D = 2 ** n - 1; const num = (c.a * D) / c.b; if (!Number.isInteger(num)) return null;
  for (let p = 1; p < n; p++) { if (gcd(p, n) !== 1) continue; const r = bulbRays(p, n); if (r && (r[0] === num || r[1] === num)) return bulbRoot(p, n); }
  return null;
}
/** Parse an angle typed as 1/3, 9/31 or 0.25 (turns). Returns the fraction a/b (decimals up to 6 places become x/10^k) and its value. */
export function parseAngle(s: string): { a: number; b: number; v: number } | null {
  const t = s.trim().replace(/\s+/g, ''); let m = /^(\d+)\/(\d+)$/.exec(t);
  if (m) { const a = +m[1], b = +m[2]; if (!b || b > 1e9) return null; const g = gcd(a, b); const aa = (a / g) % (b / g); return { a: aa, b: b / g, v: aa / (b / g) }; }
  m = /^(\d*)\.(\d{1,6})$/.exec(t); if (m) { const b = 10 ** m[2].length; const a = +m[2] + +(m[1] || 0) * b; const g = gcd(a, b); const aa = (a / g) % (b / g); return { a: aa, b: b / g, v: aa / (b / g) }; }
  m = /^(\d+)$/.exec(t); if (m) return { a: 0, b: 1, v: 0 };
  return null;
}
