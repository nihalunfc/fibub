// Vector fields (#T1277): reading typed formulas, numerical derivatives, critical points, evenly spaced
// streamlines, circle integrals (Green's theorem), a small symbolic derivative and colour maps. No DOM.
// The same helpers are used by the Tensor fields and Eigen visualiser pages.
import { parse, variables, compile, ExprError, type Node } from './expr.ts';

export type Bounds = { xa: number; xb: number; ya: number; yb: number };
/** A field writes its components into o. */
export type VF = (x: number, y: number, o: Float64Array) => void;

// ---------- Reading formulas ----------
export type Formulas = { params: string[]; make: (p: Record<string, number>) => (x: number, y: number, out: Float64Array) => void; nodes: Node[] };

/**
 * Read several formulas in x and y that share one-letter slider parameters and optional helper lines ("name = formula",
 * each may use the ones above it). r, th (and theta) are the polar radius and angle of the point. e is Euler's number.
 */
export function readFormulas(srcs: string[], labels: string[], helpers: string[] = []): Formulas {
  const own = ['x', 'y', 'r', 'th', 'theta', 'e'];
  const hNames: string[] = [], hNodes: Node[] = [];
  const bad = (m: string): never => { throw new ExprError(m, 0); };
  const P = (s: string, what: string) => { try { return parse(s); } catch (e) { if (e instanceof ExprError) throw new ExprError(`${what}: ${e.message}`, e.at); throw e; } };
  helpers.forEach((line, i) => {
    if (!line.trim()) return;
    const m = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=(?!=)(.*)$/s.exec(line);
    if (!m) bad(`Helper line ${i + 1} should look like  name = formula`);
    const name = m![1];
    if (own.includes(name) || hNames.includes(name) || ['pi'].includes(name)) bad(`The helper name "${name}" is already taken`);
    if (!m![2].trim()) bad(`Helper "${name}" has no formula`);
    hNodes.push(P(m![2], `Helper ${name}`)); hNames.push(name);
  });
  const nodes = srcs.map((s, i) => { if (!s.trim()) bad(`Type a formula for ${labels[i]}`); return P(s, labels[i]); });
  const params: string[] = [];
  const scan = (n: Node, allowed: string[], what: string) => {
    for (const v of variables(n)) {
      if (own.includes(v) || allowed.includes(v) || params.includes(v)) continue;
      if (hNames.includes(v)) bad(`${what} uses "${v}", which is defined further down. Put helper lines in order`);
      if (v.length > 1) bad(`${what}: "${v}" is not a name this tool knows. Write functions with brackets, like sin(x), and put * between letters, like a*x`);
      params.push(v);
    }
  };
  hNodes.forEach((n, i) => scan(n, hNames.slice(0, i), `Helper ${hNames[i]}`));
  nodes.forEach((n, i) => scan(n, hNames, labels[i]));
  if (params.length > 4) bad('Use at most 4 slider letters (such as a, b, k, m)');
  const names = [...own, ...params, ...hNames];
  const hf = hNodes.map((n) => compile(n, names)), ff = nodes.map((n) => compile(n, names));
  const base = own.length + params.length;
  return {
    params, nodes,
    make(p) {
      const v = new Float64Array(names.length); v[5] = Math.E;
      params.forEach((k, i) => (v[own.length + i] = p[k] ?? 1));
      return (x, y, out) => {
        v[0] = x; v[1] = y; v[2] = Math.hypot(x, y); v[3] = Math.atan2(y, x); v[4] = v[3];
        for (let i = 0; i < hf.length; i++) v[base + i] = hf[i](v);
        for (let i = 0; i < ff.length; i++) out[i] = ff[i](v);
      };
    },
  };
}

/** The gradient of a typed potential φ(x, y) as a field (central differences), and φ itself. */
export function gradientOf(phi: (x: number, y: number) => number, h = 1e-5): VF {
  return (x, y, o) => {
    const hx = h * Math.max(1, Math.abs(x)), hy = h * Math.max(1, Math.abs(y));
    o[0] = (phi(x + hx, y) - phi(x - hx, y)) / (2 * hx);
    o[1] = (phi(x, y + hy) - phi(x, y - hy)) / (2 * hy);
  };
}

// ---------- Derivatives ----------
const fin = Number.isFinite;
/** Jacobian [Px, Py, Qx, Qy] by central differences. */
export function jacobian(F: VF, x: number, y: number, h = 1e-5): [number, number, number, number] {
  const a = new Float64Array(2), b = new Float64Array(2), c = new Float64Array(2), d = new Float64Array(2);
  const hx = h * Math.max(1, Math.abs(x)), hy = h * Math.max(1, Math.abs(y));
  F(x + hx, y, a); F(x - hx, y, b); F(x, y + hy, c); F(x, y - hy, d);
  return [(a[0] - b[0]) / (2 * hx), (c[0] - d[0]) / (2 * hy), (a[1] - b[1]) / (2 * hx), (c[1] - d[1]) / (2 * hy)];
}
export function divCurl(F: VF, x: number, y: number): { div: number; curl: number } {
  const [px, py, qx, qy] = jacobian(F, x, y);
  return { div: px + qy, curl: qx - py };
}

export type Eig = { re1: number; im1: number; re2: number; im2: number };
/** Eigenvalues of [[a, b], [c, d]]. */
export function eig2(a: number, b: number, c: number, d: number): Eig {
  const tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det;
  if (disc >= 0) { const s = Math.sqrt(disc); return { re1: tr / 2 + s, im1: 0, re2: tr / 2 - s, im2: 0 }; }
  const s = Math.sqrt(-disc); return { re1: tr / 2, im1: s, re2: tr / 2, im2: -s };
}
export type CritKind = 'source' | 'sink' | 'saddle' | 'centre' | 'spiral source' | 'spiral sink' | 'degenerate node' | 'non-hyperbolic';
export type Crit = { x: number; y: number; kind: CritKind; tr: number; det: number; eig: Eig; text: string };
const KIND_TEXT: Record<CritKind, string> = {
  source: 'Source: everything flows away along straight-ish paths (unstable node).',
  sink: 'Sink: everything flows in (stable node).',
  saddle: 'Saddle: flow comes in along one direction and leaves along another (unstable).',
  centre: 'Centre (by the linear test): paths circle around it. Needs a closer look, because a tiny non-linear term can turn it into a slow spiral.',
  'spiral source': 'Spiral source: paths wind outwards.',
  'spiral sink': 'Spiral sink: paths wind inwards.',
  'degenerate node': 'Degenerate or star node: the two eigenvalues are equal.',
  'non-hyperbolic': 'Non-hyperbolic: the determinant is about zero, so the linear test cannot tell. A line or curve of rest points, or a merging of two, is likely.',
};
/** Classify a point where F = 0 from its Jacobian (the trace-determinant test). */
export function classify(J: [number, number, number, number], x = 0, y = 0): Crit {
  const [a, b, c, d] = J, tr = a + d, det = a * d - b * c;
  const sc = Math.max(1e-12, Math.abs(a) + Math.abs(b) + Math.abs(c) + Math.abs(d)), e = eig2(a, b, c, d);
  const tol = 1e-6 * sc * sc, disc = tr * tr / 4 - det;
  let kind: CritKind;
  if (Math.abs(det) < tol) kind = 'non-hyperbolic';
  else if (det < 0) kind = 'saddle';
  else if (Math.abs(tr) < 1e-6 * sc) kind = 'centre';
  else if (Math.abs(disc) < tol) kind = 'degenerate node';
  else if (disc < 0) kind = tr > 0 ? 'spiral source' : 'spiral sink';
  else kind = tr > 0 ? 'source' : 'sink';
  return { x, y, kind, tr, det, eig: e, text: KIND_TEXT[kind] };
}

/** Points in the box where G = (G0, G1) is zero, by Newton's method from a grid of starts. */
export function findZeros(G: VF, b: Bounds, n = 14, tolRel = 1e-9): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [], o = new Float64Array(2);
  const w = b.xb - b.xa, h = b.yb - b.ya;
  let big = 0;
  for (let j = 0; j <= 6; j++) for (let i = 0; i <= 6; i++) { G(b.xa + (w * i) / 6, b.ya + (h * j) / 6, o); const m = Math.hypot(o[0], o[1]); if (fin(m)) big = Math.max(big, m); }
  const tol = tolRel * (1 + big), dedupe = 1e-4 * Math.max(w, h);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let x = b.xa + (w * (i + 0.5)) / n, y = b.ya + (h * (j + 0.5)) / n, ok = false;
    for (let it = 0; it < 40; it++) {
      G(x, y, o); const f0 = o[0], f1 = o[1];
      if (!fin(f0) || !fin(f1)) break;
      if (Math.hypot(f0, f1) < tol) { ok = true; break; }
      const [a, bb, c, d] = jacobian(G, x, y, 1e-6), det = a * d - bb * c;
      if (!fin(det) || Math.abs(det) < 1e-14) break;
      let dx = (d * f0 - bb * f1) / det, dy = (-c * f0 + a * f1) / det;
      const st = Math.hypot(dx, dy), cap = 0.5 * Math.max(w, h);
      if (st > cap) { dx *= cap / st; dy *= cap / st; }
      x -= dx; y -= dy;
      if (x < b.xa - w || x > b.xb + w || y < b.ya - h || y > b.yb + h) break;
    }
    if (!ok || x < b.xa || x > b.xb || y < b.ya || y > b.yb) continue;
    if (!out.some((p) => Math.hypot(p.x - x, p.y - y) < dedupe)) out.push({ x, y });
  }
  return out;
}

// ---------- Evenly spaced lines (Jobard and Lefer) ----------
export type Dir = (x: number, y: number, o: Float64Array) => boolean;
export type Line = { x: Float64Array; y: Float64Array };
/** A step of RK4 along a unit direction field; `orient` keeps the sign of an unsigned (eigenvector) direction consistent. */
export function rk4(d: Dir, x: number, y: number, h: number, orient: boolean, o: Float64Array, prev: [number, number]): boolean {
  const k1 = new Float64Array(2), k2 = new Float64Array(2), k3 = new Float64Array(2), k4 = new Float64Array(2);
  if (!d(x, y, k1)) return false;
  if (orient && k1[0] * prev[0] + k1[1] * prev[1] < 0) { k1[0] = -k1[0]; k1[1] = -k1[1]; }
  const ref = (k: Float64Array, r: Float64Array) => { if (orient && k[0] * r[0] + k[1] * r[1] < 0) { k[0] = -k[0]; k[1] = -k[1]; } };
  if (!d(x + (h / 2) * k1[0], y + (h / 2) * k1[1], k2)) return false; ref(k2, k1);
  if (!d(x + (h / 2) * k2[0], y + (h / 2) * k2[1], k3)) return false; ref(k3, k2);
  if (!d(x + h * k3[0], y + h * k3[1], k4)) return false; ref(k4, k3);
  const dx = (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) / 6, dy = (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) / 6;
  const m = Math.hypot(dx, dy);
  if (!(m > 1e-12) || !fin(m)) return false;
  o[0] = x + (h * dx) / m; o[1] = y + (h * dy) / m; prev[0] = dx / m; prev[1] = dy / m;
  return true;
}

/**
 * Evenly spaced curves that follow the unit direction `dir` across the box. Lines are about `dsep` apart; a line stops when it
 * gets closer than dsep/2 to another, leaves the box or reaches a point where the direction is undefined (a rest point).
 */
export function evenLines(dir: Dir, b: Bounds, dsep: number, orient = false, maxLines = 260, budgetMs = 120): Line[] {
  const ds = dsep / 4, dtest = dsep * 0.5, cell = dsep;
  const gw = Math.max(1, Math.ceil((b.xb - b.xa) / cell)), gh = Math.max(1, Math.ceil((b.yb - b.ya) / cell));
  const bucket = new Map<number, number[]>();
  const px: number[] = [], py: number[] = [], pl: number[] = [], pk: number[] = [];
  const key = (x: number, y: number) => Math.min(gw - 1, Math.max(0, Math.floor((x - b.xa) / cell))) + gw * Math.min(gh - 1, Math.max(0, Math.floor((y - b.ya) / cell)));
  const add = (x: number, y: number, l: number, k: number) => { const id = px.length; px.push(x); py.push(y); pl.push(l); pk.push(k); const c = key(x, y); (bucket.get(c) ?? bucket.set(c, []).get(c)!).push(id); return id; };
  const near = (x: number, y: number, d: number, line = -2, k = 0, excl = 0) => {
    const cx = Math.floor((x - b.xa) / cell), cy = Math.floor((y - b.ya) / cell), d2 = d * d;
    for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) {
      if (i < 0 || j < 0 || i >= gw || j >= gh) continue;
      const a = bucket.get(i + gw * j); if (!a) continue;
      for (const id of a) {
        if (pl[id] < 0) continue;
        if (pl[id] === line && Math.abs(pk[id] - k) < excl) continue;
        const dx = px[id] - x, dy = py[id] - y; if (dx * dx + dy * dy < d2) return true;
      }
    }
    return false;
  };
  const inside = (x: number, y: number) => x >= b.xa && x <= b.xb && y >= b.ya && y <= b.yb;
  const lines: Line[] = [];
  const t0 = performance.now(), o = new Float64Array(2), dd = new Float64Array(2);
  const grow = (x0: number, y0: number, sign: number, line: number): { x: number; y: number }[] => {
    const pts: { x: number; y: number }[] = [];
    let x = x0, y = y0; const prev: [number, number] = [0, 0];
    if (dir(x, y, dd)) { prev[0] = sign * dd[0]; prev[1] = sign * dd[1]; } else return pts;
    const excl = Math.ceil((3 * dsep) / ds);
    for (let s = 1; s <= 1500; s++) {
      const ok = sign > 0 ? rk4(dir, x, y, ds, orient, o, prev) : rk4((xx, yy, oo) => { const r = dir(xx, yy, oo); if (r) { oo[0] = -oo[0]; oo[1] = -oo[1]; } return r; }, x, y, ds, orient, o, prev);
      if (!ok) break;
      x = o[0]; y = o[1];
      if (!inside(x, y) || near(x, y, dtest, line, sign * s, excl)) break;
      pts.push({ x, y });
      // Points are indexed by signed step count so a line does not collide with its own nearby points.
      add(x, y, line, sign * s);
    }
    return pts;
  };
  const queue: [number, number][] = [];
  const tryLine = (sx: number, sy: number): boolean => {
    if (!inside(sx, sy) || near(sx, sy, dsep)) return false;
    if (!dir(sx, sy, dd)) return false;
    const id = lines.length, start = px.length;
    add(sx, sy, id, 0);
    const fw = grow(sx, sy, 1, id), bw = grow(sx, sy, -1, id);
    if (fw.length + bw.length < 4) { for (let i = start; i < px.length; i++) pl[i] = -1; return false; }
    const xs = [...bw.map((p) => p.x).reverse(), sx, ...fw.map((p) => p.x)], Y = [...bw.map((p) => p.y).reverse(), sy, ...fw.map((p) => p.y)];
    lines.push({ x: Float64Array.from(xs), y: Float64Array.from(Y) });
    for (let i = 0; i < xs.length; i += 3) {
      const j = Math.min(xs.length - 1, Math.max(0, i)), j0 = Math.max(0, j - 1), j1 = Math.min(xs.length - 1, j + 1);
      const tx = xs[j1] - xs[j0], ty = Y[j1] - Y[j0], m = Math.hypot(tx, ty) || 1;
      queue.push([xs[j] - (ty / m) * dsep, Y[j] + (tx / m) * dsep], [xs[j] + (ty / m) * dsep, Y[j] - (tx / m) * dsep]);
    }
    return true;
  };
  // Start from a coarse lattice (covers separate regions), then spread from the lines found.
  const nx = Math.max(2, Math.round((b.xb - b.xa) / (dsep * 3))), ny = Math.max(2, Math.round((b.yb - b.ya) / (dsep * 3)));
  const seeds: [number, number][] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) seeds.push([b.xa + ((b.xb - b.xa) * (i + 0.5)) / nx, b.ya + ((b.yb - b.ya) * (j + 0.5)) / ny]);
  const mid = [(b.xa + b.xb) / 2, (b.ya + b.yb) / 2] as [number, number];
  seeds.sort((p, q) => Math.hypot(p[0] - mid[0], p[1] - mid[1]) - Math.hypot(q[0] - mid[0], q[1] - mid[1]));
  for (const s of seeds) {
    tryLine(s[0], s[1]);
    let guard = 0;
    while (queue.length && lines.length < maxLines && guard++ < 6000) {
      const [qx, qy] = queue.shift()!;
      tryLine(qx, qy);
      if (performance.now() - t0 > budgetMs) return lines;
    }
    if (lines.length >= maxLines || performance.now() - t0 > budgetMs) break;
  }
  return lines;
}

/** Unit direction of a field; false at rest points and wherever it is undefined. */
export function unitDir(F: VF, tiny = 1e-9): Dir {
  return (x, y, o) => {
    F(x, y, o); const m = Math.hypot(o[0], o[1]);
    if (!fin(m) || m < tiny) return false;
    o[0] /= m; o[1] /= m; return true;
  };
}

// ---------- Circle integrals (Green's theorem) ----------
export type CircleResult = { circulation: number; flux: number; curlArea: number; divArea: number; area: number; finite: boolean };
export function circleIntegrals(F: VF, cx: number, cy: number, R: number, nBoundary = 720, nr = 48, nt = 96): CircleResult {
  const o = new Float64Array(2);
  let circ = 0, flux = 0, finite = true;
  for (let i = 0; i < nBoundary; i++) {
    const t = ((i + 0.5) * 2 * Math.PI) / nBoundary, c = Math.cos(t), s = Math.sin(t);
    F(cx + R * c, cy + R * s, o);
    if (!fin(o[0]) || !fin(o[1])) { finite = false; continue; }
    const ds = (2 * Math.PI * R) / nBoundary;
    circ += (-o[0] * s + o[1] * c) * ds; flux += (o[0] * c + o[1] * s) * ds;
  }
  let cu = 0, dv = 0;
  for (let i = 0; i < nr; i++) {
    const r = ((i + 0.5) * R) / nr, dr = R / nr;
    for (let j = 0; j < nt; j++) {
      const t = ((j + 0.5) * 2 * Math.PI) / nt;
      const { div, curl } = divCurl(F, cx + r * Math.cos(t), cy + r * Math.sin(t));
      if (!fin(div) || !fin(curl)) { finite = false; continue; }
      const dA = r * dr * ((2 * Math.PI) / nt);
      cu += curl * dA; dv += div * dA;
    }
  }
  return { circulation: circ, flux, curlArea: cu, divArea: dv, area: Math.PI * R * R, finite };
}

// ---------- A small symbolic derivative (for the div and curl formulas) ----------
const num = (v: number): Node => ({ t: 'num', v });
const isNum = (n: Node, v?: number): n is { t: 'num'; v: number } => n.t === 'num' && (v === undefined || n.v === v);
export function simplify(n: Node): Node {
  switch (n.t) {
    case 'neg': { const a = simplify(n.a); if (isNum(a)) return num(-a.v); if (a.t === 'neg') return a.a; return { t: 'neg', a }; }
    case 'fn': return { t: 'fn', name: n.name, args: n.args.map(simplify) };
    case 'bin': {
      const a = simplify(n.a), b = simplify(n.b);
      if (isNum(a) && isNum(b)) { const v = n.op === '+' ? a.v + b.v : n.op === '-' ? a.v - b.v : n.op === '*' ? a.v * b.v : n.op === '/' ? a.v / b.v : Math.pow(a.v, b.v); if (fin(v)) return num(v); }
      if (n.op === '+') { if (isNum(a, 0)) return b; if (isNum(b, 0)) return a; if (b.t === 'neg') return simplify({ t: 'bin', op: '-', a, b: b.a }); }
      if (n.op === '-') { if (isNum(b, 0)) return a; if (isNum(a, 0)) return simplify({ t: 'neg', a: b }); }
      if (n.op === '*') {
        if (isNum(a, 0) || isNum(b, 0)) return num(0);
        if (isNum(a, 1)) return b; if (isNum(b, 1)) return a;
        if (isNum(a, -1)) return simplify({ t: 'neg', a: b }); if (isNum(b, -1)) return simplify({ t: 'neg', a });
        if (a.t === 'neg') return simplify({ t: 'neg', a: { t: 'bin', op: '*', a: a.a, b } });
        if (b.t === 'neg') return simplify({ t: 'neg', a: { t: 'bin', op: '*', a, b: b.a } });
        if (isNum(a) && b.t === 'bin' && b.op === '*' && isNum(b.a)) return simplify({ t: 'bin', op: '*', a: num(a.v * b.a.v), b: b.b });
      }
      if (n.op === '/') { if (isNum(a, 0)) return num(0); if (isNum(b, 1)) return a; }
      if (n.op === '^') { if (isNum(b, 0)) return num(1); if (isNum(b, 1)) return a; }
      return { t: 'bin', op: n.op, a, b };
    }
    default: return n;
  }
}
class NoDiff extends Error {}
const bin = (op: '+' | '-' | '*' | '/' | '^', a: Node, b: Node): Node => ({ t: 'bin', op, a, b });
const fn1 = (name: string, a: Node): Node => ({ t: 'fn', name, args: [a] });
function d(n: Node, v: string): Node {
  switch (n.t) {
    case 'num': return num(0);
    case 'var': return num(n.name === v ? 1 : 0);
    case 'neg': return { t: 'neg', a: d(n.a, v) };
    case 'bin': {
      const { a, b } = n, da = d(a, v), db = d(b, v);
      switch (n.op) {
        case '+': return bin('+', da, db);
        case '-': return bin('-', da, db);
        case '*': return bin('+', bin('*', da, b), bin('*', a, db));
        case '/': return bin('/', bin('-', bin('*', da, b), bin('*', a, db)), bin('^', b, num(2)));
        case '^':
          if (!variables(b).includes(v)) return bin('*', bin('*', b, bin('^', a, bin('-', b, num(1)))), da);
          if (!variables(a).includes(v)) return bin('*', bin('*', n, fn1('ln', a)), db);
          return bin('*', n, bin('+', bin('*', db, fn1('ln', a)), bin('/', bin('*', b, da), a)));
      }
      throw new NoDiff();
    }
    case 'fn': {
      if (n.args.length !== 1) throw new NoDiff();
      const a = n.args[0], da = d(a, v);
      switch (n.name) {
        case 'sin': return bin('*', fn1('cos', a), da);
        case 'cos': return { t: 'neg', a: bin('*', fn1('sin', a), da) };
        case 'exp': return bin('*', n, da);
        case 'ln': return bin('/', da, a);
        case 'sqrt': return bin('/', da, bin('*', num(2), n));
        case 'tan': return bin('/', da, bin('^', fn1('cos', a), num(2)));
        case 'atan': return bin('/', da, bin('+', num(1), bin('^', a, num(2))));
        case 'sinh': return bin('*', fn1('cosh', a), da);
        case 'cosh': return bin('*', fn1('sinh', a), da);
        case 'tanh': return bin('*', bin('-', num(1), bin('^', n, num(2))), da);
      }
      throw new NoDiff();
    }
  }
}
const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };
const fmtNum = (v: number) => { const s = +v.toPrecision(10); return String(s); };
export function show(n: Node, parent = 0, right = false): string {
  let s: string, p: number;
  switch (n.t) {
    case 'num': return n.v < 0 && parent > 0 ? `(${fmtNum(n.v)})` : fmtNum(n.v);
    case 'var': return n.name;
    case 'neg': s = '-' + show(n.a, 3); p = 3; break;
    case 'fn': return `${n.name}(${n.args.map((a) => show(a)).join(', ')})`;
    case 'bin': {
      p = PREC[n.op];
      if (n.op === '*') {
        const l = show(n.a, p), r = show(n.b, p, true);
        s = isNum(n.a) && (n.b.t === 'var' || n.b.t === 'fn') ? l + r : `${l} ${isNum(n.a) || n.a.t === 'var' ? '' : ''}* ${r}`.replace(' * ', ' * ');
      } else s = `${show(n.a, p)} ${n.op === '^' ? '^' : n.op} ${show(n.b, p, true)}`.replace(' ^ ', '^');
      if (n.op === '^') s = `${show(n.a, 5)}^${show(n.b, 5)}`;
      break;
    }
  }
  const need = p < parent || (right && p === parent && (n.t === 'bin' && (n.op === '-' || n.op === '/')));
  return need ? `(${s})` : s;
}
/** d(node)/d(v) as simplified text, or null when it is not a simple formula (unsupported function or too long). */
export function derivativeText(sum: Node[], signs: number[], v: string[]): string | null {
  try {
    let t: Node = num(0);
    sum.forEach((n, i) => { const dn = d(n, v[i]); t = bin(signs[i] < 0 ? '-' : '+', t, dn); });
    t = simplify(simplify(t));
    const s = show(t);
    return s.length > 90 ? null : s;
  } catch (e) { if (e instanceof NoDiff) return null; throw e; }
}
/** [div text, curl text] of a field written as two nodes P and Q in x and y. */
export function divCurlText(P: Node, Q: Node): { div: string | null; curl: string | null } {
  return { div: derivativeText([P, Q], [1, 1], ['x', 'y']), curl: derivativeText([Q, P], [1, -1], ['x', 'y']) };
}

// ---------- Colour maps ----------
const VIRIDIS = ['#440154', '#472d7b', '#3b528b', '#2c728e', '#21918c', '#28ae80', '#5ec962', '#addc30', '#fde725'];
export function hex(h: string): [number, number, number] { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
const VR = VIRIDIS.map(hex);
/** Viridis for magnitude (colour-blind safe). On a dark page the dark end is lifted so it stays visible. */
export function viridis(t: number, dark = false): [number, number, number] {
  t = Math.min(1, Math.max(0, fin(t) ? t : 0)); if (dark) t = 0.22 + 0.78 * t;
  const f = t * (VR.length - 1), i = Math.min(VR.length - 2, Math.floor(f)), u = f - i;
  return [VR[i][0] + (VR[i + 1][0] - VR[i][0]) * u, VR[i][1] + (VR[i + 1][1] - VR[i][1]) * u, VR[i][2] + (VR[i + 1][2] - VR[i][2]) * u];
}
export const rgb = (c: [number, number, number]) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
/** Signed values: blue for negative, orange for positive, fading to the page colour at zero (colour-blind safe pair). */
export function diverge(v: number, bg: [number, number, number]): [number, number, number] {
  const a = Math.tanh(fin(v) ? v : 0), neg: [number, number, number] = [0, 114, 178], pos: [number, number, number] = [213, 94, 0], c = a < 0 ? neg : pos, k = Math.min(1, Math.abs(a)) * 0.85;
  return [bg[0] + (c[0] - bg[0]) * k, bg[1] + (c[1] - bg[1]) * k, bg[2] + (c[2] - bg[2]) * k];
}
export function percentile(a: ArrayLike<number>, p: number): number {
  const v = Array.from(a).filter(fin).sort((x, y) => x - y);
  if (!v.length) return 0;
  return v[Math.min(v.length - 1, Math.max(0, Math.round((v.length - 1) * p)))];
}
