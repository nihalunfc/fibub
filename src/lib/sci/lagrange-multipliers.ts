// Lagrange multipliers and KKT conditions: find points where grad f = lambda grad g on g = c, in two and three variables.
// Plain maths, no DOM. Derivatives are central differences, so any typed formula works.
import { contour, type Piece } from './grapher.ts';

export type F2 = (x: number, y: number) => number;
export type Win = { xa: number; xb: number; ya: number; yb: number };
export type Kind = 'min' | 'max' | 'neither' | 'flat';
export type CP = { x: number; y: number; lambda: number; f: number; gf: [number, number]; gg: [number, number]; kind: Kind; active: boolean; ok: boolean };
export type Sing = { x: number; y: number; f: number };

const fin = (v: number) => Number.isFinite(v);
const hOf = (v: number) => 1e-5 * (1 + Math.abs(v));
export function grad2(f: F2, x: number, y: number): [number, number] {
  const hx = hOf(x), hy = hOf(y);
  return [(f(x + hx, y) - f(x - hx, y)) / (2 * hx), (f(x, y + hy) - f(x, y - hy)) / (2 * hy)];
}
export function gradN(f: (v: number[]) => number, v: number[]): number[] {
  return v.map((_, i) => { const h = hOf(v[i]); const a = v.slice(), b = v.slice(); a[i] += h; b[i] -= h; return (f(a) - f(b)) / (2 * h); });
}

/** Solve A x = b by Gaussian elimination with pivoting; null when singular. */
export function solveLinear(A: number[][], b: number[]): number[] | null {
  const n = b.length; const M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-14) return null; [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const k = M[r][c] / M[c][c]; for (let j = c; j <= n; j++) M[r][j] -= k * M[c][j]; }
  }
  const x = new Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x;
}
/** Newton's method on F(v) = 0 with a finite-difference Jacobian and a little step damping. */
export function newton(F: (v: number[]) => number[], v0: number[], iters = 60, tol = 1e-12): number[] | null {
  let v = v0.slice(); const n = v.length;
  for (let it = 0; it < iters; it++) {
    const f0 = F(v); if (!f0.every(fin)) return null; const nrm = Math.hypot(...f0); if (nrm < tol) return v;
    const J: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
    for (let j = 0; j < n; j++) { const h = hOf(v[j]); const a = v.slice(), b = v.slice(); a[j] += h; b[j] -= h; const fa = F(a), fb = F(b); for (let i = 0; i < n; i++) J[i][j] = (fa[i] - fb[i]) / (2 * h); }
    const d = solveLinear(J, f0.map((x) => -x)); if (!d || !d.every(fin)) return null;
    let t = 1; for (let k = 0; k < 8; k++) { const w = v.map((x, i) => x + t * d[i]); const fw = F(w); if (fw.every(fin) && Math.hypot(...fw) < nrm) { v = w; break; } t /= 2; if (k === 7) v = v.map((x, i) => x + t * d[i]); }
  }
  const fl = F(v); return fl.every(fin) && Math.hypot(...fl) < 1e-8 ? v : null;
}

export type Problem = { f: F2; g: F2; c: number; win: Win; sense?: 'max' | 'min'; ineq?: 'eq' | 'le' | 'ge' };

/** Points of the constraint curve g = c inside the window, as polylines. */
export function constraintCurve(p: Problem, n = 260): Piece[] { return contour((x, y) => p.g(x, y) - p.c, p.win.xa, p.win.xb, p.win.ya, p.win.yb, n, n); }

function project(g: F2, c: number, x: number, y: number): [number, number] {
  for (let i = 0; i < 6; i++) { const r = g(x, y) - c; const [gx, gy] = grad2(g, x, y); const q = gx * gx + gy * gy; if (q < 1e-24) break; x -= (r * gx) / q; y -= (r * gy) / q; } return [x, y];
}

function classify(p: Problem, x: number, y: number, f0: number, scale: number): Kind {
  const [gx, gy] = grad2(p.g, x, y); const n = Math.hypot(gx, gy); if (n < 1e-12) return 'neither';
  const tx = -gy / n, ty = gx / n; const e = 2e-3 * scale; const vals: number[] = [];
  for (const s of [-1, 1]) { const [px, py] = project(p.g, p.c, x + s * e * tx, y + s * e * ty); vals.push(p.f(px, py)); }
  const tol = 1e-10 * (1 + Math.abs(f0));
  if (vals.every((v) => Math.abs(v - f0) < tol)) return 'flat';
  if (vals.every((v) => v > f0 - tol)) return 'min'; if (vals.every((v) => v < f0 + tol)) return 'max'; return 'neither';
}

export type Result = { points: CP[]; singular: Sing[]; curve: Piece[]; empty: boolean; best: number; unbounded: boolean; edgeExtreme: { min: number; max: number } | null };

/** Everything for one problem: stationary points on the constraint, singular points of the constraint, and (for inequalities) the KKT test. */
export function solve2(p: Problem): Result {
  const { f, g, c, win } = p; const scale = Math.max(win.xb - win.xa, win.yb - win.ya);
  const curve = constraintCurve(p); const pts: CP[] = []; const sing: Sing[] = [];
  const have = (x: number, y: number) => pts.some((q) => Math.hypot(q.x - x, q.y - y) < 2e-5 * (1 + Math.hypot(x, y)));
  const inWin = (x: number, y: number) => x >= win.xa - 1e-9 && x <= win.xb + 1e-9 && y >= win.ya - 1e-9 && y <= win.yb + 1e-9;
  const hfun = (x: number, y: number) => { const [a, b] = grad2(f, x, y), [d, e] = grad2(g, x, y); return a * e - b * d; };
  const tryStart = (x: number, y: number) => {
    const [gx, gy] = grad2(g, x, y), [fx, fy] = grad2(f, x, y); const q = gx * gx + gy * gy; if (q < 1e-16) return;
    const lam0 = (fx * gx + fy * gy) / q;
    const sol = newton(([X, Y, L]) => { const a = grad2(f, X, Y), b = grad2(g, X, Y); return [a[0] - L * b[0], a[1] - L * b[1], g(X, Y) - c]; }, [x, y, lam0]);
    if (!sol) return; const [X, Y, L] = sol; if (!inWin(X, Y) || have(X, Y)) return;
    const gg = grad2(g, X, Y); if (Math.hypot(...gg) < 1e-6) return;
    const fv = f(X, Y); if (!fin(fv)) return;
    pts.push({ x: X, y: Y, lambda: L, f: fv, gf: grad2(f, X, Y), gg, kind: classify(p, X, Y, fv, scale), active: true, ok: true });
  };
  let sg: number[] = []; let edge = { min: Infinity, max: -Infinity }; let any = false;
  for (const line of curve) {
    let prev: number | null = null;
    for (let i = 0; i < line.length; i++) {
      const [x, y] = line[i]; const fv = f(x, y); if (fin(fv)) { any = true; edge.min = Math.min(edge.min, fv); edge.max = Math.max(edge.max, fv); }
      const h = hfun(x, y); const [gx, gy] = grad2(g, x, y); sg.push(Math.hypot(gx, gy));
      if (prev !== null && fin(h) && fin(prev) && Math.sign(h) !== Math.sign(prev) && Math.hypot(gx, gy) > 1e-3) { const [px, py] = line[i - 1]; tryStart((x + px) / 2, (y + py) / 2); }
      prev = h;
    }
  }
  // Singular points of the constraint: where grad g = 0 on the curve (Lagrange's condition cannot see these).
  const gmag = (v: number[]) => { const q = grad2(g, v[0], v[1]); return [q[0], q[1], g(v[0], v[1]) - c]; };
  for (const line of curve) {
    let best = -1, bv = Infinity; line.forEach(([x, y], i) => { const [gx, gy] = grad2(g, x, y); const m = Math.hypot(gx, gy); if (m < bv) { bv = m; best = i; } });
    if (best < 0) continue;
    // a clear dip in |grad g| along the curve that is small compared with the typical size
    const typ = line.reduce((s, [x, y]) => s + Math.hypot(...grad2(g, x, y)), 0) / line.length;
    if (bv < 0.15 * typ || bv < 0.05) {
      const [x0, y0] = line[best];
      // minimise |grad g|^2 with Newton on grad g = 0 (2 equations, 2 unknowns)
      const s = newton((v) => { const q = grad2(g, v[0], v[1]); return [q[0], q[1]]; }, [x0, y0], 40, 1e-9);
      const cand = s && Math.abs(g(s[0], s[1]) - c) < 1e-5 ? s : null;
      const [sx, sy] = cand ?? [NaN, NaN];
      if (cand && inWin(sx, sy) && !sing.some((q) => Math.hypot(q.x - sx, q.y - sy) < 1e-3)) sing.push({ x: sx, y: sy, f: f(sx, sy) });
      else if (!cand) { void gmag; const near = bv < 0.02 * scale ? line[best] : null; if (near && Math.abs(g(near[0], near[1]) - c) < 1e-3 && !sing.some((q) => Math.hypot(q.x - near[0], q.y - near[1]) < 0.05)) sing.push({ x: near[0], y: near[1], f: f(near[0], near[1]) }); }
    }
  }
  pts.sort((a, b) => a.x - b.x || a.y - b.y);
  const sense = p.sense ?? 'max'; const ineq = p.ineq ?? 'eq';
  if (ineq !== 'eq') {
    for (const q of pts) {
      // Lagrangian L = f - lambda (g - c): for max f with g <= c, relaxing c can only help, so lambda >= 0; for min, lambda <= 0; flip for g >= c
      const want = (sense === 'max' ? 1 : -1) * (ineq === 'le' ? 1 : -1);
      q.ok = q.lambda * want >= -1e-9;
    }
    // interior stationary points of f (constraint inactive): grad f = 0 with g strictly inside
    const nS = 9; for (let i = 0; i <= nS; i++) for (let j = 0; j <= nS; j++) {
      const x = win.xa + ((win.xb - win.xa) * i) / nS, y = win.ya + ((win.yb - win.ya) * j) / nS;
      const sol = newton(([X, Y]) => grad2(f, X, Y), [x, y], 40, 1e-10); if (!sol) continue; const [X, Y] = sol; if (!inWin(X, Y)) continue;
      const gv = g(X, Y) - c; if (!(ineq === 'le' ? gv < -1e-9 : gv > 1e-9)) continue;
      if (pts.some((q) => !q.active && Math.hypot(q.x - X, q.y - Y) < 1e-5)) continue;
      const fv = f(X, Y), gg = grad2(g, X, Y);
      // is it a max, min or saddle of f? Look at the Hessian signs by probing
      const e = 1e-3 * scale; const around = [[e, 0], [-e, 0], [0, e], [0, -e], [e, e], [-e, -e], [e, -e], [-e, e]].map(([dx, dy]) => f(X + dx, Y + dy));
      const kind: Kind = around.every((v) => v >= fv - 1e-12) ? 'min' : around.every((v) => v <= fv + 1e-12) ? 'max' : 'neither';
      pts.push({ x: X, y: Y, lambda: 0, f: fv, gf: [0, 0], gg, kind, active: false, ok: (sense === 'max' ? kind === 'max' : kind === 'min') });
    }
  }
  // best valid candidate by f
  let best = -1; pts.forEach((q, i) => { if (!q.ok) return; if (ineq === 'eq' ? false : false) return; if (best < 0 || (sense === 'max' ? q.f > pts[best].f : q.f < pts[best].f)) best = i; });
  const edgeExtreme = any ? edge : null;
  // unbounded: the curve inside the window reaches a better value than every stationary point
  let unbounded = false;
  if (edgeExtreme && ineq === 'eq' && (pts.length > 0 || sing.length > 0)) {
    const vals = [...pts.map((q) => q.f), ...sing.map((q) => q.f)]; const range = Math.max(1e-9, edgeExtreme.max - edgeExtreme.min);
    if (sense === 'max') { const top = vals.length ? Math.max(...vals) : -Infinity; unbounded = edgeExtreme.max > top + 0.02 * range + 1e-9; }
    else { const bot = vals.length ? Math.min(...vals) : Infinity; unbounded = edgeExtreme.min < bot - 0.02 * range - 1e-9; }
  }
  return { points: pts, singular: sing, curve, empty: curve.length === 0, best, unbounded, edgeExtreme };
}

/** Shadow price check: move c by dc, follow the same point, and return the change in f. */
export function followPoint(p: Problem, q: CP, dc: number): { df: number; moved: [number, number] } | null {
  const q2: Problem = { ...p, c: p.c + dc, ineq: 'eq' }; const sol = newton(([X, Y, L]) => { const a = grad2(p.f, X, Y), b = grad2(p.g, X, Y); return [a[0] - L * b[0], a[1] - L * b[1], p.g(X, Y) - q2.c]; }, [q.x, q.y, q.lambda]);
  if (!sol) return null; return { df: p.f(sol[0], sol[1]) - q.f, moved: [sol[0], sol[1]] };
}

// ---------- three variables ----------
export type Pt3 = { v: number[]; lambda: number; f: number };
/** Multi-start Newton on grad f = lambda grad g, g = c in n variables (used for 3). */
export function solveN(f: (v: number[]) => number, g: (v: number[]) => number, c: number, n: number, range = 3, steps = 5): Pt3[] {
  const out: Pt3[] = []; const idx = new Array(n).fill(0); const total = steps ** n;
  for (let t = 0; t < total; t++) {
    let k = t; for (let i = 0; i < n; i++) { idx[i] = k % steps; k = Math.floor(k / steps); }
    const x0 = idx.map((j) => -range + (2 * range * (j + 0.37)) / steps);
    const gg = gradN(g, x0), ff = gradN(f, x0); const q = gg.reduce((s, v) => s + v * v, 0); if (q < 1e-14) continue;
    const lam0 = ff.reduce((s, v, i) => s + v * gg[i], 0) / q;
    const sol = newton((w) => { const L = w[n]; const a = gradN(f, w.slice(0, n)), b = gradN(g, w.slice(0, n)); return [...a.map((v, i) => v - L * b[i]), g(w.slice(0, n)) - c]; }, [...x0, lam0], 50);
    if (!sol) continue; const v = sol.slice(0, n); if (Math.hypot(...gradN(g, v)) < 1e-6) continue; if (v.some((x) => Math.abs(x) > 1e4)) continue;
    if (out.some((o) => Math.hypot(...o.v.map((x, i) => x - v[i])) < 1e-5)) continue;
    const fv = f(v); if (fin(fv)) out.push({ v, lambda: sol[n], f: fv });
  }
  return out.sort((a, b) => a.f - b.f);
}
