// #T1394 Stokes theorems: pure maths, no DOM. Green's theorem (circulation and flux), exact versus closed fields, and 3D Stokes on a hemisphere.
export type Pt = [number, number];
export type Field2 = (x: number, y: number) => [number, number];
export type Field3 = (x: number, y: number, z: number) => [number, number, number];
export type Loop =
  | { kind: 'circle'; cx: number; cy: number; r: number }
  | { kind: 'rect'; cx: number; cy: number; w: number; h: number }
  | { kind: 'poly'; pts: Pt[] };

// 5-point Gauss-Legendre on [-1, 1]
const GX = [0, -0.5384693101056831, 0.5384693101056831, -0.9061798459386640, 0.9061798459386640];
const GW = [0.5688888888888889, 0.4786286704993665, 0.4786286704993665, 0.2369268850561891, 0.2369268850561891];

export const polyArea = (P: Pt[]) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
/** The corners of a loop as a polygon, counter-clockwise (circles get `n` corners). */
export function loopPolygon(l: Loop, n = 96): Pt[] {
  if (l.kind === 'circle') return Array.from({ length: n }, (_, i) => [l.cx + l.r * Math.cos((2 * Math.PI * i) / n), l.cy + l.r * Math.sin((2 * Math.PI * i) / n)] as Pt);
  if (l.kind === 'rect') { const a = l.w / 2, b = l.h / 2; return [[l.cx - a, l.cy - b], [l.cx + a, l.cy - b], [l.cx + a, l.cy + b], [l.cx - a, l.cy + b]]; }
  return polyArea(l.pts) < 0 ? l.pts.slice().reverse() : l.pts.slice();
}
/** Is (x, y) inside the loop? */
export function inside(l: Loop, x: number, y: number): boolean {
  if (l.kind === 'circle') return Math.hypot(x - l.cx, y - l.cy) < l.r;
  if (l.kind === 'rect') return Math.abs(x - l.cx) < l.w / 2 && Math.abs(y - l.cy) < l.h / 2;
  const P = l.pts; let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
  return c;
}
export function loopArea(l: Loop): number { return l.kind === 'circle' ? Math.PI * l.r * l.r : l.kind === 'rect' ? l.w * l.h : Math.abs(polyArea(l.pts)); }

/** Curl Q_x - P_y and divergence P_x + Q_y by central differences. */
export function curlDiv(F: Field2, x: number, y: number, h = 1e-5): { curl: number; div: number } {
  const xp = F(x + h, y), xm = F(x - h, y), yp = F(x, y + h), ym = F(x, y - h);
  return { curl: (xp[1] - xm[1] - (yp[0] - ym[0])) / (2 * h), div: (xp[0] - xm[0] + (yp[1] - ym[1])) / (2 * h) };
}

/** Circulation and outward flux of F around a closed loop, going counter-clockwise: circ = integral P dx + Q dy, flux = integral P dy - Q dx. */
export function boundary(F: Field2, l: Loop): { circ: number; flux: number; length: number } {
  let circ = 0, flux = 0, length = 0;
  const seg = (ax: number, ay: number, bx: number, by: number, pieces: number) => {
    const dx = bx - ax, dy = by - ay; length += Math.hypot(dx, dy);
    for (let p = 0; p < pieces; p++) for (let k = 0; k < 5; k++) {
      const t = (p + 0.5 + GX[k] / 2) / pieces, w = GW[k] / 2 / pieces, f = F(ax + t * dx, ay + t * dy);
      circ += w * (f[0] * dx + f[1] * dy); flux += w * (f[0] * dy - f[1] * dx);
    }
  };
  if (l.kind === 'circle') { const n = 64; for (let i = 0; i < n; i++) { const a = (2 * Math.PI * i) / n, b = (2 * Math.PI * (i + 1)) / n, h = b - a;
      for (let k = 0; k < 5; k++) { const th = a + (h * (1 + GX[k])) / 2, w = (GW[k] * h) / 2, f = F(l.cx + l.r * Math.cos(th), l.cy + l.r * Math.sin(th)); const dx = -l.r * Math.sin(th), dy = l.r * Math.cos(th); circ += w * (f[0] * dx + f[1] * dy); flux += w * (f[0] * dy - f[1] * dx); }
      length += l.r * h; } }
  else { const P = loopPolygon(l); for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; seg(a[0], a[1], b[0], b[1], Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25))); } }
  return { circ, flux, length };
}

// ---- area integrals ----
function earClip(P: Pt[]): [Pt, Pt, Pt][] {
  const idx = P.map((_, i) => i), out: [Pt, Pt, Pt][] = [];
  const cross = (a: Pt, b: Pt, c: Pt) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inTri = (p: Pt, a: Pt, b: Pt, c: Pt) => cross(a, b, p) >= -1e-12 && cross(b, c, p) >= -1e-12 && cross(c, a, p) >= -1e-12;
  let guard = 0;
  while (idx.length > 3 && guard++ < 10000) {
    let cut = false;
    for (let k = 0; k < idx.length; k++) {
      const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length];
      const a = P[i0], b = P[i1], c = P[i2]; if (cross(a, b, c) <= 1e-14) continue;
      let ear = true; for (const j of idx) { if (j === i0 || j === i1 || j === i2) continue; if (inTri(P[j], a, b, c)) { ear = false; break; } }
      if (ear) { out.push([a, b, c]); idx.splice(k, 1); cut = true; break; }
    }
    if (!cut) { // no ear found (touching or tiny edges): drop the flattest corner
      let best = 0, bv = Infinity; for (let k = 0; k < idx.length; k++) { const a = P[idx[(k + idx.length - 1) % idx.length]], b = P[idx[k]], c = P[idx[(k + 1) % idx.length]]; const v = Math.abs(cross(a, b, c)); if (v < bv) { bv = v; best = k; } }
      idx.splice(best, 1);
    }
  }
  if (idx.length === 3) out.push([P[idx[0]], P[idx[1]], P[idx[2]]]);
  return out;
}
const S15 = Math.sqrt(15), RA = (6 - S15) / 21, RB = (6 + S15) / 21, WA = (155 - S15) / 1200, WB = (155 + S15) / 1200;
const RADON: [number, number, number, number][] = [[1 / 3, 1 / 3, 1 / 3, 9 / 40], [1 - 2 * RA, RA, RA, WA], [RA, 1 - 2 * RA, RA, WA], [RA, RA, 1 - 2 * RA, WA], [1 - 2 * RB, RB, RB, WB], [RB, 1 - 2 * RB, RB, WB], [RB, RB, 1 - 2 * RB, WB]];
function triIntegral(g: (x: number, y: number) => number, a: Pt, b: Pt, c: Pt, depth: number): number {
  const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
  if (depth > 0) { const ab: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bc: Pt = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], ca: Pt = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2];
    return triIntegral(g, a, ab, ca, depth - 1) + triIntegral(g, ab, b, bc, depth - 1) + triIntegral(g, ca, bc, c, depth - 1) + triIntegral(g, ab, bc, ca, depth - 1); }
  let s = 0; for (const [u, v, w, wt] of RADON) s += wt * g(u * a[0] + v * b[0] + w * c[0], u * a[1] + v * b[1] + w * c[1]);
  return s * area;
}
/** Integral of g over the inside of a loop. */
export function areaIntegral(g: (x: number, y: number) => number, l: Loop): number {
  let s = 0;
  if (l.kind === 'circle') {
    const nr = 10, nth = 96; for (let i = 0; i < nr; i++) for (let k = 0; k < 5; k++) { const r = ((i + 0.5 + GX[k] / 2) / nr) * l.r, w = (GW[k] / 2 / nr) * l.r * r * ((2 * Math.PI) / nth); for (let j = 0; j < nth; j++) { const th = (2 * Math.PI * (j + 0.5)) / nth; s += w * g(l.cx + r * Math.cos(th), l.cy + r * Math.sin(th)); } }
    return s;
  }
  if (l.kind === 'rect') {
    const nx = Math.max(4, Math.ceil(l.w / 0.2)), ny = Math.max(4, Math.ceil(l.h / 0.2)); const x0 = l.cx - l.w / 2, y0 = l.cy - l.h / 2;
    for (let i = 0; i < nx; i++) for (let k = 0; k < 3; k++) for (let j = 0; j < ny; j++) for (let m = 0; m < 3; m++) { const x = x0 + ((i + 0.5 + G3X[k] / 2) / nx) * l.w, y = y0 + ((j + 0.5 + G3X[m] / 2) / ny) * l.h; s += (G3W[k] / 2) * (G3W[m] / 2) * (l.w / nx) * (l.h / ny) * g(x, y); }
    return s;
  }
  const P = loopPolygon(l); for (const [a, b, c] of earClip(P)) { const ed = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(a[0] - c[0], a[1] - c[1])); s += triIntegral(g, a, b, c, Math.min(5, Math.max(0, Math.ceil(Math.log2(ed / 0.5))))); }
  return s;
}
const G3X = [0, -0.7745966692414834, 0.7745966692414834], G3W = [0.8888888888888888, 0.5555555555555556, 0.5555555555555556];

export type GreenResult = { circ: number; curlInt: number; flux: number; divInt: number; length: number; area: number; gapCirc: number; gapFlux: number };
/** Both sides of Green's theorem for a loop. */
export function green(F: Field2, l: Loop): GreenResult {
  const b = boundary(F, l);
  const curlInt = areaIntegral((x, y) => curlDiv(F, x, y).curl, l), divInt = areaIntegral((x, y) => curlDiv(F, x, y).div, l);
  return { circ: b.circ, curlInt, flux: b.flux, divInt, length: b.length, area: loopArea(l), gapCirc: b.circ - curlInt, gapFlux: b.flux - divInt };
}
/** Do the two numbers agree (relative to their size, with a small absolute floor)? */
export const agree = (a: number, b: number, tol = 2e-3) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));

/** Points inside the loop where the field is undefined or huge: a grid scan (the origin and nearby simple points are always tried). */
export function troublePoints(F: Field2, l: Loop, n = 41): Pt[] {
  const P = l.kind === 'poly' ? l.pts : loopPolygon(l, 8); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  if (l.kind === 'circle') { x0 = l.cx - l.r; x1 = l.cx + l.r; y0 = l.cy - l.r; y1 = l.cy + l.r; }
  const out: Pt[] = [], seen = new Set<string>(), tryPt = (x: number, y: number) => {
    if (!inside(l, x, y)) return; const f = F(x, y);
    if (!Number.isFinite(f[0]) || !Number.isFinite(f[1]) || Math.hypot(f[0], f[1]) > 1e7) { const k = x.toFixed(3) + ',' + y.toFixed(3); if (!seen.has(k) && out.length < 4) { seen.add(k); out.push([x, y]); } }
  };
  tryPt(0, 0);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) tryPt(x0 + ((x1 - x0) * i) / (n - 1), y0 + ((y1 - y0) * j) / (n - 1));
  for (let i = Math.ceil(x0 * 2); i <= Math.floor(x1 * 2); i++) for (let j = Math.ceil(y0 * 2); j <= Math.floor(y1 * 2); j++) tryPt(i / 2, j / 2);
  return out;
}

/** Is the field closed (curl 0 everywhere we look) and is it exact (circulation 0 around loops)? */
export function exactness(F: Field2, half = 3): { maxCurl: number; closed: boolean; ringCirc: number; exact: boolean } {
  let maxCurl = 0; const n = 24;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const x = -half + ((2 * half * (i + 0.37)) / (n + 1)), y = -half + ((2 * half * (j + 0.41)) / (n + 1)); const c = curlDiv(F, x, y).curl; if (Number.isFinite(c)) maxCurl = Math.max(maxCurl, Math.abs(c)); }
  const ring = boundary(F, { kind: 'circle', cx: 0, cy: 0, r: 1 }).circ;
  const closed = maxCurl < 1e-4, exact = closed && Math.abs(ring) < 1e-4 && Number.isFinite(ring);
  return { maxCurl, closed, ringCirc: ring, exact };
}

/** Line integral of F along a circular arc from A to B with sagitta s (s = 0 is the straight line); positive s bulges to the left of A to B. */
export function arcPath(A: Pt, B: Pt, s: number, n = 64): Pt[] {
  const dx = B[0] - A[0], dy = B[1] - A[1], c = Math.hypot(dx, dy); if (c < 1e-12 || Math.abs(s) < 1e-9) return [A, B];
  const r = (c * c / 4 + s * s) / (2 * Math.abs(s)), mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, nx = -dy / c, ny = dx / c, sg = Math.sign(s);
  const ox = mx + nx * sg * (Math.abs(s) - r), oy = my + ny * sg * (Math.abs(s) - r);
  const a0 = Math.atan2(A[1] - oy, A[0] - ox); let a1 = Math.atan2(B[1] - oy, B[0] - ox);
  let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  // the arc through the bulge point: choose the sweep that passes the apex
  const apex = Math.atan2(my + nx * 0 + ny * sg * Math.abs(s) - oy, mx + nx * sg * Math.abs(s) - ox); let da = apex - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
  const sweep = Math.sign(da) * Math.abs(d) === d && Math.abs(da) <= Math.abs(d) + 1e-9 ? d : d > 0 ? d - 2 * Math.PI : d + 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i) => { const t = a0 + (sweep * i) / n; return [ox + r * Math.cos(t), oy + r * Math.sin(t)] as Pt; });
}
export function pathIntegral(F: Field2, P: Pt[]): number {
  let s = 0;
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1]; const pieces = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 0.25)); for (let p = 0; p < pieces; p++) for (let k = 0; k < 5; k++) { const t = (p + 0.5 + GX[k] / 2) / pieces, f = F(a[0] + t * dx, a[1] + t * dy); s += (GW[k] / 2 / pieces) * (f[0] * dx + f[1] * dy); } }
  return s;
}

// ---- 3D Stokes on the upper hemisphere ----
export function curl3(F: Field3, x: number, y: number, z: number, h = 1e-5): [number, number, number] {
  const d = (i: number, j: number) => { const e = [0, 0, 0]; e[j] = h; const p = F(x + e[0], y + e[1], z + e[2]), m = F(x - e[0], y - e[1], z - e[2]); return (p[i] - m[i]) / (2 * h); };
  return [d(2, 1) - d(1, 2), d(0, 2) - d(2, 0), d(1, 0) - d(0, 1)];
}
export type Stokes3 = { circ: number; hemi: number; disc: number; closed: number };
/** Stokes on the upper hemisphere of radius a: circulation around the equator, flux of curl F through the hemisphere, through the flat disc and through the whole sphere (0). */
export function stokes3(F: Field3, a: number): Stokes3 {
  let circ = 0; const n = 64;
  for (let i = 0; i < n; i++) { const t0 = (2 * Math.PI * i) / n, h = (2 * Math.PI) / n; for (let k = 0; k < 5; k++) { const t = t0 + (h * (1 + GX[k])) / 2, w = (GW[k] * h) / 2, f = F(a * Math.cos(t), a * Math.sin(t), 0); circ += w * (f[0] * -a * Math.sin(t) + f[1] * a * Math.cos(t)); } }
  const sph = (zsign: number) => { let s = 0; const nt = 12, np = 96; for (let i = 0; i < nt; i++) for (let k = 0; k < 5; k++) { const th = ((i + 0.5 + GX[k] / 2) / nt) * (Math.PI / 2), w = (GW[k] / 2 / nt) * (Math.PI / 2) * a * a * Math.sin(th) * ((2 * Math.PI) / np); for (let j = 0; j < np; j++) { const ph = (2 * Math.PI * (j + 0.5)) / np, x = a * Math.sin(th) * Math.cos(ph), y = a * Math.sin(th) * Math.sin(ph), z = zsign * a * Math.cos(th); const c = curl3(F, x, y, z); s += w * (c[0] * x + c[1] * y + c[2] * z) / a; } } return s; };
  const hemi = sph(1), lower = sph(-1);
  const disc = areaIntegral((x, y) => curl3(F, x, y, 0)[2], { kind: 'circle', cx: 0, cy: 0, r: a });
  return { circ, hemi, disc, closed: hemi + lower };
}
