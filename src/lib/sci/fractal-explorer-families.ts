// More escape-time and root-finding fractals for the fractal explorer: Newton fractals for any typed polynomial
// (roots found by Aberth iteration, each pixel coloured by the root it falls to and shaded by how many steps that
// took), the burning ship, multibrot sets z^d + c for real d (principal branch, so a branch cut for non-integer d),
// the Phoenix set and the tricorn. Plain TypeScript, no DOM, so it also runs in the Web Worker.
import { parse, type Node } from './expr.ts';
import { renderRows, type Job } from './fractal.ts';

export type FamilyKind = 'newton' | 'ship' | 'multibrot' | 'phoenix' | 'tricorn';
/** A fractal job: the plain job plus what the extra families need. `poly` is [re0, im0, re1, im1, ...] from the constant term up; `roots` is [re, im, ...]. */
export type XJob = Omit<Job, 'kind'> & { kind: Job['kind'] | FamilyKind; d?: number; poly?: number[]; roots?: number[]; pc?: number; pp?: number };

// ---------- Complex polynomials ----------
type C = [number, number];
type Poly = C[];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const trim = (p: Poly) => { const q = p.slice(); while (q.length > 1 && q[q.length - 1][0] === 0 && q[q.length - 1][1] === 0) q.pop(); return q; };
const padd = (a: Poly, b: Poly, s = 1): Poly => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [(a[i]?.[0] ?? 0) + s * (b[i]?.[0] ?? 0), (a[i]?.[1] ?? 0) + s * (b[i]?.[1] ?? 0)] as C);
const pmul = (a: Poly, b: Poly): Poly => { const o: Poly = Array.from({ length: a.length + b.length - 1 }, () => [0, 0] as C); a.forEach((x, i) => b.forEach((y, j) => { const m = cmul(x, y); o[i + j][0] += m[0]; o[i + j][1] += m[1]; })); return o; };

/** Read a typed polynomial in z (with i for the imaginary unit) into complex coefficients, constant term first. Throws a plain-English message otherwise. */
export function parsePolynomial(src: string): C[] {
  let tree: Node;
  try { tree = parse(src); } catch (e) { throw new Error(`The polynomial: ${(e as Error).message}.`); }
  const go = (n: Node): Poly => {
    switch (n.t) {
      case 'num': return [[n.v, 0]];
      case 'var':
        if (n.name === 'z') return [[0, 0], [1, 0]];
        if (n.name === 'i') return [[0, 1]];
        throw new Error(`Use only z (and i for the imaginary unit), not ${n.name}.`);
      case 'neg': return go(n.a).map(([a, b]) => [-a, -b] as C);
      case 'fn': throw new Error(`A polynomial cannot contain ${n.name}( ): use only + − × and whole-number powers of z.`);
      case 'bin': {
        if (n.op === '+') return padd(go(n.a), go(n.b));
        if (n.op === '-') return padd(go(n.a), go(n.b), -1);
        if (n.op === '*') return pmul(go(n.a), go(n.b));
        if (n.op === '/') { const d = trim(go(n.b)); if (d.length !== 1) throw new Error('A polynomial can only be divided by a plain number.'); if (d[0][0] === 0 && d[0][1] === 0) throw new Error('Division by zero.'); return go(n.a).map((c) => cdiv(c, d[0])); }
        const e = trim(go(n.b));
        if (e.length !== 1 || e[0][1] !== 0 || e[0][0] < 0 || e[0][0] > 40 || !Number.isInteger(e[0][0])) throw new Error('Powers must be whole numbers from 0 to 40, like z^5.');
        let r: Poly = [[1, 0]]; const a = go(n.a);
        for (let k = 0; k < e[0][0]; k++) r = pmul(r, a);
        return r;
      }
    }
  };
  const p = trim(go(tree));
  if (p.length < 2) throw new Error('That has no z in it, so it has no roots. Try something like z^3 - 1.');
  if (p.length > 41) throw new Error('Use a degree of 40 or less.');
  return p;
}
export const flatten = (p: C[]) => p.flatMap((c) => c);

/** Value and derivative of the polynomial (flattened coefficients) at z, by Horner's rule. */
export function evalPoly(co: number[], x: number, y: number): [number, number, number, number] {
  let pr = 0, pi = 0, dr = 0, di = 0;
  for (let k = co.length / 2 - 1; k >= 0; k--) {
    const ndr = dr * x - di * y + pr, ndi = dr * y + di * x + pi;
    dr = ndr; di = ndi;
    const npr = pr * x - pi * y + co[2 * k], npi = pr * y + pi * x + co[2 * k + 1];
    pr = npr; pi = npi;
  }
  return [pr, pi, dr, di];
}

/** All roots (with repeats) by the Aberth-Ehrlich iteration. Repeated roots come out as tight clusters. */
export function polyRoots(p: C[]): C[] {
  const n = p.length - 1, co = flatten(p);
  const lead = p[n];
  // Cauchy bound for a starting circle.
  const R = 1 + Math.max(...p.slice(0, n).map((c) => Math.hypot(c[0], c[1]) / Math.hypot(lead[0], lead[1])));
  const z: C[] = Array.from({ length: n }, (_, k) => { const a = (2 * Math.PI * k) / n + 0.4; return [0.5 * R * Math.cos(a), 0.5 * R * Math.sin(a)] as C; });
  for (let it = 0; it < 500; it++) {
    let moved = 0;
    for (let k = 0; k < n; k++) {
      const [pr, pi, dr, di] = evalPoly(co, z[k][0], z[k][1]);
      if (pr === 0 && pi === 0) continue;
      const ratio = cdiv([pr, pi], [dr, di]);
      let sr = 0, si = 0;
      for (let j = 0; j < n; j++) if (j !== k) { const d = cdiv([1, 0], [z[k][0] - z[j][0], z[k][1] - z[j][1]]); sr += d[0]; si += d[1]; }
      const den: C = [1 - (ratio[0] * sr - ratio[1] * si), -(ratio[0] * si + ratio[1] * sr)];
      const w = Math.hypot(den[0], den[1]) < 1e-300 ? ratio : cdiv(ratio, den);
      if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) continue;
      z[k] = [z[k][0] - w[0], z[k][1] - w[1]]; moved = Math.max(moved, Math.hypot(w[0], w[1]));
    }
    if (moved < 1e-15 * R) break;
  }
  return z;
}

/** Distinct roots with multiplicities: roots closer than `tol` (relative to the largest) are one repeated root. */
export function distinctRoots(p: C[], tol = 1e-5): { re: number; im: number; mult: number }[] {
  const r = polyRoots(p), scale = Math.max(1, ...r.map((c) => Math.hypot(c[0], c[1]))), out: { re: number; im: number; mult: number }[] = [];
  const used = new Array(r.length).fill(false);
  for (let i = 0; i < r.length; i++) {
    if (used[i]) continue;
    let sr = r[i][0], si = r[i][1], m = 1; used[i] = true;
    for (let j = i + 1; j < r.length; j++) if (!used[j] && Math.hypot(r[j][0] - r[i][0], r[j][1] - r[i][1]) < tol * scale) { used[j] = true; sr += r[j][0]; si += r[j][1]; m++; }
    out.push({ re: Math.abs(sr / m) < 1e-7 * scale ? 0 : sr / m, im: Math.abs(si / m) < 1e-7 * scale ? 0 : si / m, mult: m });
  }
  return out.sort((a, b) => a.re - b.re || a.im - b.im);
}

/**
 * Newton's method from (x, y). Returns the basin number (0-based root index) and the number of steps used, or
 * basin -1 when it has not settled within `max` steps (a cycle, or a start where the derivative is zero).
 */
export function newtonBasin(co: number[], roots: number[], x: number, y: number, max: number, tol = 1e-8): { basin: number; steps: number } {
  for (let n = 0; n < max; n++) {
    const [pr, pi, dr, di] = evalPoly(co, x, y);
    const dd = dr * dr + di * di;
    if (dd === 0) return { basin: -1, steps: n };
    x -= (pr * dr + pi * di) / dd; y -= (pi * dr - pr * di) / dd;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return { basin: -1, steps: n };
    for (let k = 0; k < roots.length; k += 2) if (Math.abs(x - roots[k]) < tol && Math.abs(y - roots[k + 1]) < tol) return { basin: k / 2, steps: n + 1 };
  }
  return { basin: -1, steps: max };
}
/** Pixel value for a Newton picture: basin + shade (0 to 0.999, more steps give a bigger shade), or -1 when unsettled. */
export function newtonValue(co: number[], roots: number[], x: number, y: number, max: number): number {
  const r = newtonBasin(co, roots, x, y, max);
  return r.basin < 0 ? -1 : r.basin + Math.min(0.999, r.steps / 60);
}

// ---------- Escape-time families ----------
const LOG2 = Math.log(2);
/** Smooth escape value n + 1 − log_d(log|z| / log R) for a map whose growth order is d; -1 if it never escapes. */
const smoothVal = (n: number, r2: number, R: number, d: number) => Math.max(0, n + 1 - Math.log(Math.log(r2) / 2 / Math.log(R)) / Math.log(d));

/** Burning ship: z → (|Re z| + i|Im z|)² + c from z = 0. */
export function shipValue(cx: number, cy: number, max: number): number {
  let x = 0, y = 0; const B = 256;
  for (let n = 0; n < max; n++) {
    const r2 = x * x + y * y;
    if (r2 > B * B) return smoothVal(n, r2, B, 2);
    const ax = Math.abs(x), ay = Math.abs(y);
    y = 2 * ax * ay + cy; x = ax * ax - ay * ay + cx;
  }
  return -1;
}
/** Tricorn (Mandelbar): z → conj(z)² + c from z = 0. */
export function tricornValue(cx: number, cy: number, max: number): number {
  let x = 0, y = 0; const B = 256;
  for (let n = 0; n < max; n++) {
    const r2 = x * x + y * y;
    if (r2 > B * B) return smoothVal(n, r2, B, 2);
    y = -2 * x * y + cy; x = x * x - y * y + cx;
  }
  return -1;
}
/** The bail-out radius for z^d + c: 2^(1/(d−1)) is the exact bound, never below 2. */
export const multibrotBail = (d: number) => Math.max(2, 2 ** (1 / (d - 1)));
/** z^d for real d on the principal branch (the argument runs from −π to π, so there is a cut along the negative real axis). */
export function powReal(x: number, y: number, d: number): [number, number] {
  if (x === 0 && y === 0) return [0, 0];
  const m = Math.hypot(x, y) ** d, a = Math.atan2(y, x) * d;
  return [m * Math.cos(a), m * Math.sin(a)];
}
/** Multibrot z → z^d + c from z = 0 (d > 1). */
export function multibrotValue(cx: number, cy: number, d: number, max: number): number {
  let x = 0, y = 0; const R = multibrotBail(d), R2 = R * R * 1e4, L = Math.log(R);
  const int = Number.isInteger(d) && d <= 4;
  for (let n = 0; n < max; n++) {
    const r2 = x * x + y * y;
    if (r2 > Math.max(R2, 4)) return Math.max(0, n + 1 - Math.log(Math.log(r2) / 2 / L) / Math.log(d));
    if (int && d === 2) { const t = 2 * x * y + cy; x = x * x - y * y + cx; y = t; }
    else if (int && d === 3) { const t = 3 * x * x * y - y * y * y + cy; x = x * x * x - 3 * x * y * y + cx; y = t; }
    else { const [a, b] = powReal(x, y, d); x = a + cx; y = b + cy; }
  }
  return -1;
}
/** Phoenix: z_{n+1} = z_n² + c + p·z_{n−1}, with z_0 the pixel and z_{−1} = 0 (real c and p). */
export function phoenixValue(x0: number, y0: number, c: number, p: number, max: number): number {
  let x = x0, y = y0, px = 0, py = 0; const B = 100;
  for (let n = 0; n < max; n++) {
    const r2 = x * x + y * y;
    if (r2 > B * B) return smoothVal(n, r2, B, 2);
    const nx = x * x - y * y + c + p * px, ny = 2 * x * y + p * py;
    px = x; py = y; x = nx; y = ny;
  }
  return -1;
}

/** Fill out for rows y0 ≤ j < y1 of any job (plain Mandelbrot and Julia go through the original code). */
export function renderRowsX(job: XJob, y0: number, y1: number, out: Float32Array) {
  const k = job.kind;
  if (k === 'mandelbrot' || k === 'julia') { renderRows(job as Job, y0, y1, out); return; }
  const s = job.span / job.w, xs = job.cx + (0.5 - job.w / 2) * s;
  for (let j = y0; j < y1; j++) {
    const y = job.cy - (j + 0.5 - job.h / 2) * s, row = (j - y0) * job.w;
    for (let i = 0; i < job.w; i++) {
      const x = xs + i * s;
      out[row + i] = k === 'newton' ? newtonValue(job.poly!, job.roots!, x, y, job.max)
        : k === 'ship' ? shipValue(x, y, job.max)
        : k === 'tricorn' ? tricornValue(x, y, job.max)
        : k === 'multibrot' ? multibrotValue(x, y, job.d ?? 3, job.max)
        : phoenixValue(x, y, job.pc ?? 0.5667, job.pp ?? -0.5, job.max);
    }
  }
}

/** Colour of a Newton value: a distinct hue for each root, lighter where Newton's method got there faster; black when unsettled. */
const HUES: [number, number, number][] = [[0, 114, 178], [230, 159, 0], [0, 158, 115], [204, 121, 167], [213, 94, 0], [86, 180, 233], [240, 228, 66], [120, 120, 120]];
export function newtonColour(v: number, pal: 'ocean' | 'fire' | 'grey' | 'red'): [number, number, number] {
  if (v < 0) return [0, 0, 0];
  const b = Math.floor(v), shade = 1 - 0.75 * (v - b);
  if (pal === 'red') return [Math.round(200 * shade * (0.45 + 0.55 * ((b % 4) / 3))), 0, 0];
  if (pal === 'grey') { const g = 60 + 160 * ((b * 0.618) % 1); return [g * shade, g * shade, g * shade]; }
  const h = pal === 'fire' ? [[213, 94, 0], [240, 228, 66], [180, 30, 30], [255, 160, 60], [120, 40, 20], [255, 210, 120], [200, 90, 90], [150, 150, 150]][b % 8] as [number, number, number] : HUES[b % 8];
  return [h[0] * shade, h[1] * shade, h[2] * shade];
}
export const LN2 = LOG2;
