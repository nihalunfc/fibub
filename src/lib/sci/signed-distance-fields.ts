// Signed distance fields in 2D (no DOM): exact primitives, combining, smooth min, offset, onion, repeat,
// marching squares, brute-force true distance, sphere tracing. Negative inside, positive outside.
import { parse, compile, ExprError } from './expr.ts';

export type ShapeKind = 'circle' | 'box' | 'rbox' | 'segment' | 'triangle' | 'polygon' | 'star' | 'formula';
export type Shape = { kind: ShapeKind; x: number; y: number; rot: number; p1: number; p2: number; p3: number; sx: number; sy: number; f: string };
export type Param = { label: string; min: number; max: number; step: number };
export const SHAPES: Record<ShapeKind, { name: string; p: (Param | null)[]; d: [number, number, number] }> = {
  circle: { name: 'Circle', p: [{ label: 'Radius', min: 0.05, max: 1.2, step: 0.01 }, null, null], d: [0.5, 0, 0] },
  box: { name: 'Box', p: [{ label: 'Half width', min: 0.05, max: 1.2, step: 0.01 }, { label: 'Half height', min: 0.05, max: 1.2, step: 0.01 }, null], d: [0.6, 0.35, 0] },
  rbox: { name: 'Rounded box', p: [{ label: 'Half width', min: 0.05, max: 1.2, step: 0.01 }, { label: 'Half height', min: 0.05, max: 1.2, step: 0.01 }, { label: 'Corner radius', min: 0, max: 0.6, step: 0.01 }], d: [0.6, 0.4, 0.2] },
  segment: { name: 'Line segment', p: [{ label: 'Half length', min: 0.05, max: 1.4, step: 0.01 }, { label: 'Thickness', min: 0, max: 0.5, step: 0.01 }, null], d: [0.6, 0.08, 0] },
  triangle: { name: 'Triangle', p: [{ label: 'Half base', min: 0.05, max: 1.3, step: 0.01 }, { label: 'Height', min: 0.1, max: 2, step: 0.01 }, null], d: [0.6, 1, 0] },
  polygon: { name: 'Regular polygon', p: [{ label: 'Radius', min: 0.05, max: 1.3, step: 0.01 }, { label: 'Sides (3 to 10)', min: 3, max: 10, step: 1 }, null], d: [0.6, 6, 0] },
  star: { name: 'Star', p: [{ label: 'Outer radius', min: 0.1, max: 1.3, step: 0.01 }, { label: 'Inner / outer', min: 0.15, max: 0.95, step: 0.01 }, { label: 'Points (3 to 9)', min: 3, max: 9, step: 1 }], d: [0.7, 0.45, 5] },
  formula: { name: 'Typed formula f(x, y) = 0', p: [null, null, null], d: [0, 0, 0] },
};
export const defaultShape = (kind: ShapeKind = 'circle', x = 0, y = 0): Shape => ({ kind, x, y, rot: 0, p1: SHAPES[kind].d[0], p2: SHAPES[kind].d[1], p3: SHAPES[kind].d[2], sx: 1, sy: 1, f: 'x^4 + y^4 - 0.3' });

// ---- exact primitives ----
export const sdCircle = (x: number, y: number, r: number) => Math.hypot(x, y) - r;
export function sdBox(x: number, y: number, bx: number, by: number) { const dx = Math.abs(x) - bx, dy = Math.abs(y) - by; return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0); }
export function sdRoundBox(x: number, y: number, bx: number, by: number, r: number) { r = Math.min(r, bx, by); return sdBox(x, y, bx - r, by - r) - r; }
export function sdSegment(x: number, y: number, ax: number, ay: number, bx: number, by: number, r = 0) {
  const pax = x - ax, pay = y - ay, bax = bx - ax, bay = by - ay, l = bax * bax + bay * bay, h = l > 0 ? Math.max(0, Math.min(1, (pax * bax + pay * bay) / l)) : 0;
  return Math.hypot(pax - bax * h, pay - bay * h) - r;
}
/** Exact distance to a simple polygon (vertices in order), negative inside (even-odd). */
export function sdPolygon(x: number, y: number, v: [number, number][]) {
  const n = v.length; let d = (x - v[0][0]) ** 2 + (y - v[0][1]) ** 2, s = 1;
  for (let i = 0, j = n - 1; i < n; j = i, i++) {
    const ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = x - v[i][0], wy = y - v[i][1], t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey || 1)));
    const bx = wx - ex * t, by = wy - ey * t; d = Math.min(d, bx * bx + by * by);
    const c1 = y >= v[i][1], c2 = y < v[j][1], c3 = ex * wy > ey * wx;
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * Math.sqrt(d);
}
export function regularPolygon(n: number, R: number): [number, number][] { return Array.from({ length: n }, (_, i) => { const a = Math.PI / 2 + (2 * Math.PI * i) / n; return [R * Math.cos(a), R * Math.sin(a)] as [number, number]; }); }
export function starPolygon(n: number, R: number, ratio: number): [number, number][] { return Array.from({ length: 2 * n }, (_, i) => { const a = Math.PI / 2 + (Math.PI * i) / n, r = i % 2 ? R * ratio : R; return [r * Math.cos(a), r * Math.sin(a)] as [number, number]; }); }

/** Typed formula f(x, y) = 0 turned into a first-order estimate of distance, f / |grad f|. Not exact: only close to the curve. */
export function formulaSdf(src: string): { fn: ((x: number, y: number) => number) | null; error: string } {
  try {
    const ast = parse(src.replace(/=\s*0\s*$/, '').replace(/^(.*)=(.*)$/, '($1)-($2)')), f = compile(ast, ['x', 'y']), h = 1e-5;
    const t = f([0.3, 0.2]); if (!Number.isFinite(t) && !Number.isNaN(t)) { /* allow */ }
    return { fn: (x, y) => { const v = f([x, y]); if (!Number.isFinite(v)) return 10; const gx = (f([x + h, y]) - f([x - h, y])) / (2 * h), gy = (f([x, y + h]) - f([x, y - h])) / (2 * h), g = Math.hypot(gx, gy); const r = g > 1e-9 && Number.isFinite(g) ? v / g : v; return Math.max(-10, Math.min(10, r)); }, error: '' };
  } catch (e) { return { fn: null, error: e instanceof ExprError ? e.message : 'Could not read that formula. Use x and y, for example x^2 + y^2 - 0.25.' }; }
}

/** Distance function of one shape after moving, turning and scaling. Uniform scaling is exact; stretching is only correct when `fix` multiplies by the smaller factor (a safe lower bound). */
export function shapeSdf(s: Shape, fix = false): ((x: number, y: number) => number) | null {
  const c = Math.cos((s.rot * Math.PI) / 180), sn = Math.sin((s.rot * Math.PI) / 180), sx = s.sx || 1, sy = s.sy || 1;
  let base: (x: number, y: number) => number;
  switch (s.kind) {
    case 'circle': base = (x, y) => sdCircle(x, y, s.p1); break;
    case 'box': base = (x, y) => sdBox(x, y, s.p1, s.p2); break;
    case 'rbox': base = (x, y) => sdRoundBox(x, y, s.p1, s.p2, s.p3); break;
    case 'segment': base = (x, y) => sdSegment(x, y, -s.p1, 0, s.p1, 0, s.p2); break;
    case 'triangle': { const v: [number, number][] = [[-s.p1, -s.p2 / 2], [s.p1, -s.p2 / 2], [0, s.p2 / 2]]; base = (x, y) => sdPolygon(x, y, v); break; }
    case 'polygon': { const v = regularPolygon(Math.max(3, Math.min(10, Math.round(s.p2))), s.p1); base = (x, y) => sdPolygon(x, y, v); break; }
    case 'star': { const v = starPolygon(Math.max(3, Math.min(9, Math.round(s.p3))), s.p1, s.p2); base = (x, y) => sdPolygon(x, y, v); break; }
    default: { const f = formulaSdf(s.f); if (!f.fn) return null; base = f.fn; }
  }
  const factor = sx === sy ? sx : fix ? Math.min(sx, sy) : 1;
  return (x, y) => { const dx = x - s.x, dy = y - s.y; return base((c * dx + sn * dy) / sx, (-sn * dx + c * dy) / sy) * factor; };
}
export type Op = 'union' | 'intersect' | 'subtract' | 'smooth';
export type Scene = { A: Shape; B: Shape | null; op: Op; k: number; off: number; onion: number; rep: number; fix: boolean };
export function smin(a: number, b: number, k: number) { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
export function sceneSdf(sc: Scene): { fn: ((x: number, y: number) => number) | null; error: string } {
  const a = shapeSdf(sc.A, sc.fix), b = sc.B ? shapeSdf(sc.B, sc.fix) : null;
  if (!a || (sc.B && !b)) { const bad = !a ? sc.A : sc.B!, e = formulaSdf(bad.f).error; return { fn: null, error: e || 'A formula is not readable.' }; }
  const rep = sc.rep > 0 ? sc.rep : 0;
  return { error: '', fn: (px, py) => {
    const x = rep ? px - rep * Math.round(px / rep) : px, y = rep ? py - rep * Math.round(py / rep) : py;
    let d = a(x, y);
    if (b) { const e = b(x, y); d = sc.op === 'union' ? Math.min(d, e) : sc.op === 'intersect' ? Math.max(d, e) : sc.op === 'subtract' ? Math.max(d, -e) : smin(d, e, sc.k); }
    d -= sc.off; if (sc.onion > 0) d = Math.abs(d) - sc.onion; return d;
  } };
}

// ---- grids, marching squares, true distance ----
export type Box = [number, number, number, number];
export function sampleGrid(f: (x: number, y: number) => number, box: Box, n: number): Float32Array {
  const [x0, y0, x1, y1] = box, g = new Float32Array((n + 1) * (n + 1));
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) g[j * (n + 1) + i] = f(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * j) / n);
  return g;
}
/** Zero set by marching squares with linear interpolation: flat list x1, y1, x2, y2 ... */
export function marchingSquares(g: Float32Array, box: Box, n: number): number[] {
  const [x0, y0, x1, y1] = box, w = n + 1, out: number[] = [], hx = (x1 - x0) / n, hy = (y1 - y0) / n;
  const P = (i: number, j: number, i2: number, j2: number) => { const a = g[j * w + i], b = g[j2 * w + i2], t = a / (a - b); return [x0 + hx * (i + (i2 - i) * t), y0 + hy * (j + (j2 - j) * t)]; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = g[j * w + i], b = g[j * w + i + 1], c = g[(j + 1) * w + i + 1], d = g[(j + 1) * w + i];
    const code = (a < 0 ? 1 : 0) | (b < 0 ? 2 : 0) | (c < 0 ? 4 : 0) | (d < 0 ? 8 : 0); if (code === 0 || code === 15) continue;
    const e = [P(i, j, i + 1, j), P(i + 1, j, i + 1, j + 1), P(i, j + 1, i + 1, j + 1), P(i, j, i, j + 1)]; // bottom, right, top, left
    const add = (p: number, q: number) => out.push(e[p][0], e[p][1], e[q][0], e[q][1]);
    switch (code) {
      case 1: case 14: add(3, 0); break; case 2: case 13: add(0, 1); break; case 3: case 12: add(3, 1); break;
      case 4: case 11: add(1, 2); break; case 6: case 9: add(0, 2); break; case 7: case 8: add(3, 2); break;
      case 5: { const m = (a + b + c + d) / 4; if (m < 0) { add(3, 2); add(0, 1); } else { add(3, 0); add(1, 2); } break; }
      case 10: { const m = (a + b + c + d) / 4; if (m < 0) { add(3, 0); add(1, 2); } else { add(3, 2); add(0, 1); } break; }
    }
  }
  return out;
}
export const segLength = (s: ArrayLike<number>) => { let L = 0; for (let i = 0; i < s.length; i += 4) L += Math.hypot(s[i + 2] - s[i], s[i + 3] - s[i + 1]); return L; };
export function distToSegs(x: number, y: number, s: ArrayLike<number>) {
  let best = Infinity;
  for (let i = 0; i < s.length; i += 4) {
    const ax = s[i], ay = s[i + 1], ex = s[i + 2] - ax, ey = s[i + 3] - ay, l = ex * ex + ey * ey, t = l > 0 ? Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / l)) : 0, dx = x - ax - ex * t, dy = y - ay - ey * t, d = dx * dx + dy * dy;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}
/** |gradient| of a sampled field, using the larger of the forward and backward differences on each axis (so a kink does not look like a failure). */
export function gradientNorm(g: Float32Array, n: number, h: number): Float32Array {
  const w = n + 1, o = new Float32Array(w * w), at = (i: number, j: number) => g[Math.max(0, Math.min(n, j)) * w + Math.max(0, Math.min(n, i))];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const c = at(i, j), fx = (at(i + 1, j) - c) / h, bx = (c - at(i - 1, j)) / h, fy = (at(i, j + 1) - c) / h, by = (c - at(i, j - 1)) / h;
    const gx = Math.abs(fx) > Math.abs(bx) ? fx : bx, gy = Math.abs(fy) > Math.abs(by) ? fy : by; o[j * w + i] = Math.hypot(gx, gy);
  }
  return o;
}
/** How the field compares with the true distance to its zero set: 'exact', 'lower bound' (safe for ray marching, but slow) or 'overestimates' (unsafe). */
export function verdict(ratios: ArrayLike<number>): { kind: 'exact' | 'lower' | 'over'; min: number; max: number; fractionOff: number } {
  let mn = Infinity, mx = 0, off = 0, c = 0;
  for (let i = 0; i < ratios.length; i++) { const r = ratios[i]; if (!Number.isFinite(r)) continue; c++; if (r < mn) mn = r; if (r > mx) mx = r; if (Math.abs(r - 1) > 0.03) off++; }
  const fractionOff = c ? off / c : 0;
  return { kind: mx > 1.03 && fractionOff > 0.01 ? 'over' : fractionOff > 0.02 ? 'lower' : 'exact', min: mn, max: mx, fractionOff };
}

// ---- sphere tracing ----
export type Trace = { pts: [number, number, number][]; status: 'hit' | 'escaped' | 'max' | 'inside' | 'start-inside'; steps: number; unsafe: number; travelled: number };
export function sphereTrace(f: (x: number, y: number) => number, ox: number, oy: number, angDeg: number, opts: { eps?: number; maxSteps?: number; maxDist?: number; truth?: (x: number, y: number) => number } = {}): Trace {
  const eps = opts.eps ?? 1e-3, maxSteps = opts.maxSteps ?? 64, maxDist = opts.maxDist ?? 8, dx = Math.cos((angDeg * Math.PI) / 180), dy = Math.sin((angDeg * Math.PI) / 180);
  let x = ox, y = oy, t = 0, unsafe = 0; const pts: [number, number, number][] = []; let status: Trace['status'] = 'max';
  for (let i = 0; i < maxSteps; i++) {
    const d = f(x, y); pts.push([x, y, d]);
    if (i === 0 && d < -eps) { status = 'start-inside'; break; }
    if (d < -eps) { status = 'inside'; break; }
    if (d < eps) { status = 'hit'; break; }
    if (t > maxDist) { status = 'escaped'; break; }
    if (opts.truth) { const tr = opts.truth(x, y); if (d > tr * 1.02 + 1e-4) unsafe++; }
    x += dx * d; y += dy * d; t += d;
    if (i === maxSteps - 1) { pts.push([x, y, f(x, y)]); }
  }
  return { pts, status, steps: pts.length - 1, unsafe, travelled: t };
}
