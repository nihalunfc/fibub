// Complex-function evaluator and helpers for the Complex plotter (no DOM). It walks the tree made by
// parse() in expr.ts. Extra functions (gamma, zeta, conj, Re, Im, arg, ...) are rewritten to hypot(code, arg)
// before parsing, because expr.ts only knows its own function names.
import { parse, variables, ExprError, type Node } from './expr.ts';
import { type Cx, cadd, csub, cmul, cdiv, cexp, clog, cpow, cgamma, czeta, clgamma, csin } from './special-functions.ts';

export { ExprError };
const PI = Math.PI;

const EXTRA: Record<string, number> = { gamma: 9001, 'Γ': 9001, zeta: 9002, 'ζ': 9002, conj: 9003, Re: 9004, re: 9004, Im: 9005, im: 9005, arg: 9006, lgamma: 9007, sec: 9008, csc: 9009, cot: 9010, asin: 9011, acos: 9012, atan: 9013, sign: 9014, floor: 9015 };
const CODE_NAME: Record<number, string> = Object.fromEntries(Object.entries(EXTRA).map(([k, v]) => [v, k]));

/** Rewrite names that expr.ts does not know into hypot(code, ...). */
export function rewrite(src: string): string {
  return src.replace(/(gamma|lgamma|zeta|conj|Re|re|Im|im|arg|sec|csc|cot|asin|acos|atan|sign|floor|Γ|ζ)\s*\(/g, (_m, n) => `hypot(${EXTRA[n]},`);
}

export type CFn = (re: number, im: number) => Cx;
export type Compiled = { f: CFn; params: string[]; src: string };

const cr = (a: number): Cx => [a, 0];
const csqrt = (a: Cx): Cx => {
  const m = Math.hypot(a[0], a[1]);
  if (m === 0) return [0, 0];
  const r = Math.sqrt((m + Math.abs(a[0])) / 2);
  return a[0] >= 0 ? [r, a[1] / (2 * r)] : [Math.abs(a[1]) / (2 * r), a[1] >= 0 ? r : -r];
};
const ccos = (a: Cx): Cx => [Math.cos(a[0]) * Math.cosh(a[1]), -Math.sin(a[0]) * Math.sinh(a[1])];
const csinh = (a: Cx): Cx => [Math.sinh(a[0]) * Math.cos(a[1]), Math.cosh(a[0]) * Math.sin(a[1])];
const ccosh = (a: Cx): Cx => [Math.cosh(a[0]) * Math.cos(a[1]), Math.sinh(a[0]) * Math.sin(a[1])];
const ctan = (a: Cx): Cx => cdiv(csin(a), ccos(a));
const ctanh = (a: Cx): Cx => {
  if (Math.abs(a[0]) > 20) return [Math.sign(a[0]), 0];
  return cdiv(csinh(a), ccosh(a));
};
const I: Cx = [0, 1];
const casin = (a: Cx): Cx => { // −i ln(iz + √(1−z²))
  const t = cadd(cmul(I, a), csqrt(csub(cr(1), cmul(a, a))));
  const l = clog(t); return [l[1], -l[0]];
};
const cacos = (a: Cx): Cx => csub(cr(PI / 2), casin(a));
const catan = (a: Cx): Cx => { // (i/2)(ln(1−iz) − ln(1+iz))
  const l = csub(clog(csub(cr(1), cmul(I, a))), clog(cadd(cr(1), cmul(I, a))));
  return [-l[1] / 2, l[0] / 2];
};

function intPow(a: Cx, n: number): Cx {
  let r: Cx = [1, 0], b = a, k = Math.abs(n);
  while (k > 0) { if (k & 1) r = cmul(r, b); b = cmul(b, b); k >>= 1; }
  return n < 0 ? cdiv([1, 0], r) : r;
}

const FN1: Record<string, (a: Cx) => Cx> = {
  exp: cexp, ln: clog, log: clog, sqrt: csqrt, sin: csin, cos: ccos, tan: ctan, sinh: csinh, cosh: ccosh, tanh: ctanh,
  abs: (a) => cr(Math.hypot(a[0], a[1])), cbrt: (a) => cpow(a, cr(1 / 3)),
  log10: (a) => cdiv(clog(a), cr(Math.LN10)), log2: (a) => cdiv(clog(a), cr(Math.LN2)),
};
const FNX: Record<number, (a: Cx) => Cx> = {
  9001: cgamma, 9002: czeta, 9003: (a) => [a[0], -a[1]], 9004: (a) => cr(a[0]), 9005: (a) => cr(a[1]), 9006: (a) => cr(Math.atan2(a[1], a[0])),
  9007: clgamma, 9008: (a) => cdiv(cr(1), ccos(a)), 9009: (a) => cdiv(cr(1), csin(a)), 9010: (a) => cdiv(ccos(a), csin(a)),
  9011: casin, 9012: cacos, 9013: catan, 9014: (a) => { const m = Math.hypot(a[0], a[1]); return m === 0 ? [0, 0] : [a[0] / m, a[1] / m]; },
  9015: (a) => [Math.floor(a[0]), Math.floor(a[1])],
};

/** Compile a formula in z (with optional one-letter real parameters). Throws ExprError with a friendly message. */
export function compileComplex(src: string, params: Record<string, number> = {}): Compiled {
  let text = src.trim().replace(/^\s*(w|f\s*\(\s*z\s*\)|f)\s*=(?!=)/i, '');
  text = rewrite(text);
  const tree = parse(text);
  const names = variables(tree);
  const pnames: string[] = [];
  for (const n of names) {
    if (n === 'z' || n === 'i' || n === 'e') continue;
    if (n.length === 1 || n === 'θ') pnames.push(n);
    else throw new ExprError(`I do not know "${n}". Use z for the variable; functions need brackets, like sin(z).`, 0);
  }
  const build = (n: Node): ((z: Cx) => Cx) => {
    switch (n.t) {
      case 'num': { const k = cr(n.v); return () => k; }
      case 'var': {
        const name = n.name;
        if (name === 'z') return (z) => z;
        if (name === 'i') return () => I;
        if (name === 'e') return () => cr(Math.E);
        return () => cr(params[name] ?? 1);
      }
      case 'neg': { const a = build(n.a); return (z) => { const v = a(z); return [-v[0], -v[1]]; }; }
      case 'bin': {
        const a = build(n.a), b = build(n.b);
        switch (n.op) {
          case '+': return (z) => cadd(a(z), b(z));
          case '-': return (z) => csub(a(z), b(z));
          case '*': return (z) => cmul(a(z), b(z));
          case '/': return (z) => cdiv(a(z), b(z));
          case '^': {
            if (n.b.t === 'num' && Number.isInteger(n.b.v) && Math.abs(n.b.v) <= 64) { const k = n.b.v; return (z) => intPow(a(z), k); }
            if (n.b.t === 'neg' && n.b.a.t === 'num' && Number.isInteger(n.b.a.v) && n.b.a.v <= 64) { const k = -n.b.a.v; return (z) => intPow(a(z), k); }
            return (z) => cpow(a(z), b(z));
          }
        }
        throw new ExprError('Unknown operator', 0);
      }
      case 'fn': {
        if (n.name === 'hypot' && n.args[0]?.t === 'num' && n.args[0].v in CODE_NAME) {
          const fx = FNX[n.args[0].v], a = build(n.args[1]);
          return (z) => fx(a(z));
        }
        if (n.name in FN1) { const f = FN1[n.name], a = build(n.args[0]); return (z) => f(a(z)); }
        if (n.name === 'asin' || n.name === 'acos' || n.name === 'atan') { const f = FNX[n.name === 'asin' ? 9011 : n.name === 'acos' ? 9012 : 9013], a = build(n.args[0]); return (z) => f(a(z)); }
        if (n.name === 'pow') { const a = build(n.args[0]), b = build(n.args[1]); return (z) => cpow(a(z), b(z)); }
        throw new ExprError(`${n.name}() is not available for complex numbers`, 0);
      }
    }
  };
  const g = build(tree);
  const f: CFn = (re, im) => g([re, im]);
  return { f, params: pnames, src };
}

// ---------- Colouring ----------
/** HSL to packed RGB (little-endian 0xAABBGGRR for Uint32 ImageData). */
function hsl(h: number, s: number, l: number): number {
  const c = (1 - Math.abs(2 * l - 1)) * s, hp = ((h % 1) + 1) % 1 * 6, x = c * (1 - Math.abs((hp % 2) - 1)), m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (hp < 1) { r = c; g = x; } else if (hp < 2) { r = x; g = c; } else if (hp < 3) { g = c; b = x; } else if (hp < 4) { g = x; b = c; } else if (hp < 5) { r = x; b = c; } else { r = c; b = x; }
  return pack(r + m, g + m, b + m);
}
const pack = (r: number, g: number, b: number) => (255 << 24) | (Math.round(Math.min(1, Math.max(0, b)) * 255) << 16) | (Math.round(Math.min(1, Math.max(0, g)) * 255) << 8) | Math.round(Math.min(1, Math.max(0, r)) * 255);
export const UNDEFINED_RGB = pack(0.55, 0.55, 0.55);

export type PhaseOpts = { rings: boolean; lines: boolean };
/** Domain colouring: hue is the argument, lightness runs from black (zero) to white (infinity). */
export function phaseColour(re: number, im: number, o: PhaseOpts): number {
  if (!Number.isFinite(re) || !Number.isFinite(im)) {
    if (re === Infinity || im === Infinity || re === -Infinity || im === -Infinity) return pack(1, 1, 1);
    return UNDEFINED_RGB;
  }
  const m = Math.hypot(re, im), a = Math.atan2(im, re);
  const lm = Math.log2(m || 1e-300);
  let l = 0.5 + Math.atan(Math.log(m || 1e-300) * 0.45) / PI;
  l = Math.min(0.97, Math.max(0.03, l));
  if (o.rings) { const f = lm - Math.floor(lm); l *= 0.78 + 0.22 * f; }
  if (o.lines) { const g = (a / (2 * PI)) * 12; const f = g - Math.floor(g); if (f < 0.07 || f > 0.93) l *= 0.62; }
  return hsl(a / (2 * PI), 0.92, l);
}
// A colour-blind friendly dark-purple to yellow ramp (cividis-like) for |f|.
const RAMP: [number, number, number][] = [[0, 32, 76], [42, 60, 112], [83, 91, 111], [122, 122, 120], [165, 156, 109], [210, 190, 85], [253, 231, 55]];
export function ramp(t: number): [number, number, number] {
  t = Math.min(1, Math.max(0, t)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(t)), f = t - i, a = RAMP[i], b = RAMP[i + 1];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}
/** Modulus shading: colour from log|f|, light from a corner so the surface looks raised (shade is −1…1). */
export function modulusColour(re: number, im: number, shade: number): number {
  if (!Number.isFinite(re) || !Number.isFinite(im)) return UNDEFINED_RGB;
  const lm = Math.log10(Math.hypot(re, im) || 1e-300);
  const [r, g, b] = ramp(0.5 + Math.atan(lm * 2.4) / PI);
  const k = 1 + 0.5 * Math.max(-1, Math.min(1, shade));
  return pack(r / 255 * k, g / 255 * k, b / 255 * k);
}

// ---------- Zeros and poles (argument principle) ----------
export type Special = { re: number; im: number; kind: 'zero' | 'pole' | 'essential'; order: number };
const wrap = (d: number) => (d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d);

/** Winding number of f round the rectangle [x0,x1]×[y0,y1]: zeros minus poles inside. */
export function winding(f: CFn, x0: number, x1: number, y0: number, y1: number, per = 12): number {
  const corners: [number, number][] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
  let total = 0;
  const arg = (x: number, y: number) => { const v = f(x, y); return Math.atan2(v[1], v[0]); };
  const seg = (xa: number, ya: number, aa: number, xb: number, yb: number, ab: number, depth: number): number => {
    const d0 = wrap(ab - aa), d = Number.isFinite(d0) ? d0 : 0;
    if (depth < 7 && Math.abs(d) > 0.8) {
      const xm = (xa + xb) / 2, ym = (ya + yb) / 2, am = arg(xm, ym);
      return seg(xa, ya, aa, xm, ym, am, depth + 1) + seg(xm, ym, am, xb, yb, ab, depth + 1);
    }
    return d;
  };
  for (let e = 0; e < 4; e++) {
    const [ax, ay] = corners[e], [bx, by] = corners[e + 1];
    let px = ax, py = ay, pa = arg(px, py);
    for (let k = 1; k <= per; k++) {
      const qx = ax + (bx - ax) * k / per, qy = ay + (by - ay) * k / per, qa = arg(qx, qy);
      total += seg(px, py, pa, qx, qy, qa, 0);
      px = qx; py = qy; pa = qa;
    }
  }
  return Math.round(total / (2 * PI));
}

/** Zeros and poles inside the window: winding numbers of grid cells, then subdivision to pin each down. */
export function findSpecials(f: CFn, xa: number, xb: number, ya: number, yb: number, n = 36, max = 40): Special[] {
  const out: Special[] = [];
  const dx = (xb - xa) / n, dy = (yb - ya) / n;
  xa -= dx * 0.01371; ya -= dy * 0.01893; // keep exact zeros and poles off the cell edges
  const tol = Math.max(xb - xa, yb - ya) * 1e-9;
  const found: { x: number; y: number; w: number; s: number }[] = [];
  const refine = (x0: number, x1: number, y0: number, y1: number, w: number, depth: number) => {
    if (found.length > max * 4) return;
    const size = Math.max(x1 - x0, y1 - y0);
    if (depth >= 34 || size < tol) { found.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, w, s: size }); return; }
    const xm = x0 + (x1 - x0) * 0.4817, ym = y0 + (y1 - y0) * 0.5231;
    const kids: [number, number, number, number][] = [[x0, xm, y0, ym], [xm, x1, y0, ym], [x0, xm, ym, y1], [xm, x1, ym, y1]];
    const ws = kids.map((k) => winding(f, k[0], k[1], k[2], k[3], 12));
    if (ws.every((v) => v === 0)) { found.push({ x: xm, y: ym, w, s: size }); return; }
    kids.forEach((k, i) => { if (ws[i] !== 0) refine(k[0], k[1], k[2], k[3], ws[i], depth + 1); });
  };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const x0 = xa + i * dx, y0 = ya + j * dy;
    const w = winding(f, x0, x0 + dx, y0, y0 + dy, 16);
    if (w !== 0) refine(x0, x0 + dx, y0, y0 + dy, w, 0);
  }
  const mag = (x: number, y: number) => { const v = f(x, y); return Math.hypot(v[0], v[1]); };
  for (const c of found) {
    // keep it only if |f| really dips (zero) or rises (pole) towards the point; branch cuts do not
    const r = Math.max(Math.min(dx, dy) * 0.5, 1e-9), m0 = mag(c.x, c.y);
    let ring = 0, cnt = 0;
    for (let k = 0; k < 12; k++) { const a = k * PI / 6, v = mag(c.x + r * Math.cos(a), c.y + r * Math.sin(a)); if (Number.isFinite(v)) { ring += Math.log(v + 1e-300); cnt++; } }
    if (!cnt) continue;
    ring /= cnt;
    const here = Math.log((Number.isFinite(m0) ? m0 : 1e300) + 1e-300);
    if (c.w > 0 && !(here < ring - 1.5)) continue;
    if (c.w < 0 && !(here > ring + 1.5)) continue;
    out.push({ re: c.x, im: c.y, kind: c.w > 0 ? 'zero' : 'pole', order: Math.abs(c.w) });
  }
  // cluster entries that landed on the same point, then re-count the order with one small square round the cluster
  const win = Math.max(xb - xa, yb - ya);
  const merged: Special[] = [];
  const groups: Special[][] = [];
  for (const s of out) {
    const g = groups.find((gr) => gr[0].kind === s.kind && Math.hypot(gr[0].re - s.re, gr[0].im - s.im) < 1e-5 * win);
    if (g) g.push(s); else groups.push([s]);
  }
  for (const g of groups) {
    const re = g.reduce((a, b) => a + b.re, 0) / g.length, im = g.reduce((a, b) => a + b.im, 0) / g.length;
    const spread = Math.max(...g.map((q) => Math.hypot(q.re - re, q.im - im)));
    const h = Math.max(1e-4 * win, 6 * spread);
    const w = winding(f, re - h, re + h, im - h, im + h, 32);
    if (w === 0 || (w > 0) !== (g[0].kind === 'zero')) continue;
    // a true zero or pole has log|f| nearly the same all the way round a small circle; wild variation means an essential singularity
    const lv: number[] = [];
    for (let k = 0; k < 16; k++) { const t = k * PI / 8, v = f(re + h * Math.cos(t), im + h * Math.sin(t)); lv.push(Math.log(Math.hypot(v[0], v[1]) + 1e-300)); }
    const wild = Math.max(...lv) - Math.min(...lv);
    if (!(wild < 3 + Math.abs(w) * 0.5)) { merged.push({ re, im, kind: 'essential', order: 0 }); continue; }
    merged.push({ re, im, kind: g[0].kind, order: Math.abs(w) });
  }
  // wild points swallow everything near them (a zero or pole claim next to an essential singularity is noise)
  const wildPts: Special[] = [];
  for (const m of merged) if (m.kind === 'essential' && !wildPts.some((q) => Math.hypot(q.re - m.re, q.im - m.im) < 0.03 * win)) wildPts.push(m);
  const clean = merged.filter((m) => m.kind !== 'essential' && !wildPts.some((q) => Math.hypot(q.re - m.re, q.im - m.im) < 0.03 * win));
  return [...clean, ...wildPts].slice(0, max);
}

/** Taylor coefficients c_0..c_N of f about a (a complex number), by the Cauchy integral over a circle of radius rho. */
export function cauchyCoefficients(f: CFn, a: Cx, rho: number, N: number, M = 256): Cx[] {
  const vals: Cx[] = [];
  for (let k = 0; k < M; k++) { const t = 2 * PI * k / M; vals.push(f(a[0] + rho * Math.cos(t), a[1] + rho * Math.sin(t))); }
  const out: Cx[] = [];
  for (let n = 0; n <= N; n++) {
    let sr = 0, si = 0;
    for (let k = 0; k < M; k++) {
      const t = -2 * PI * n * k / M, c = Math.cos(t), s = Math.sin(t), v = vals[k];
      sr += v[0] * c - v[1] * s; si += v[0] * s + v[1] * c;
    }
    const sc = 1 / (M * Math.pow(rho, n));
    out.push([sr * sc, si * sc]);
  }
  return out;
}
