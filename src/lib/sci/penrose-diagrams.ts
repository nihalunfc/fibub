// Penrose (conformal) diagrams of standard spacetimes (#T2220). Plain TypeScript, no DOM.
// Every map below sends each null coordinate through its own monotonic function, so radial light rays stay at 45 degrees.
// Diagram coordinates: x to the right, y up (time). Geometric units G = c = 1; black holes have M = 1, de Sitter and
// anti-de Sitter have curvature radius l = 1. FLRW uses c/H0 = 1.

export type Pt = [number, number];
export type Kind = 'edge' | 'scri' | 'sing' | 'horizon' | 'cauchy' | 'grid-t' | 'grid-r' | 'world' | 'null' | 'cone' | 'special';
export type Line = { pts: Pt[]; kind: Kind; label?: string; series?: number };
export type Label = { x: number; y: number; text: string; anchor?: 'start' | 'middle' | 'end' };
export type Diagram = { lines: Line[]; labels: Label[]; box: [number, number, number, number]; notes: string[] };
const atan = Math.atan, PI = Math.PI, H = PI / 2;
const finite = (p: Pt) => Number.isFinite(p[0]) && Number.isFinite(p[1]);
const clean = (pts: Pt[]) => pts.filter(finite);
const range = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
/** Diagram point from compactified null coordinates (Ut, Vt): time (Vt + Ut)/2 up, space (Vt - Ut)/2 right. */
export const fromNull = (Ut: number, Vt: number): Pt => [(Vt - Ut) / 2, (Vt + Ut) / 2];

// ---------- Minkowski ----------
export const minkowski = (t: number, r: number): Pt => fromNull(atan(t - r), atan(t + r));
// ---------- Schwarzschild / Kruskal-Szekeres (M = 1) ----------
export const tortoise = (r: number) => r + 2 * Math.log(Math.abs(r / 2 - 1));
/** Kruskal-Szekeres coordinates (T, X) and null (U, V) = (T - X, T + X) from Schwarzschild (t, r), region I (r > 2M) or II (r < 2M). */
export function kruskal(t: number, r: number, M = 1) {
  const e = Math.exp(r / (4 * M));
  let T: number, X: number;
  if (r > 2 * M) { const s = Math.sqrt(r / (2 * M) - 1) * e; T = s * Math.sinh(t / (4 * M)); X = s * Math.cosh(t / (4 * M)); }
  else { const s = Math.sqrt(1 - r / (2 * M)) * e; T = s * Math.cosh(t / (4 * M)); X = s * Math.sinh(t / (4 * M)); }
  return { T, X, U: T - X, V: T + X };
}
/** Lambert W (principal branch) by Halley's method, for x >= -1/e. */
export function lambertW(x: number): number {
  if (x < -1 / Math.E) return NaN; if (x === 0) return 0;
  let w = x < -0.3 ? -1 + Math.sqrt(2 * (1 + Math.E * x)) : x < 3 ? Math.log1p(x) * 0.8 : Math.log(x) - Math.log(Math.log(x));
  for (let i = 0; i < 60; i++) { const ew = Math.exp(w), f = w * ew - x, d = ew * (w + 1) - ((w + 2) * f) / (2 * w + 2); const dw = f / d; w -= dw; if (Math.abs(dw) < 1e-15 * (1 + Math.abs(w))) break; }
  return w;
}
/** Inverse map: (T, X) to Schwarzschild r and t, with the region. */
export function fromKruskal(T: number, X: number, M = 1) {
  const q = X * X - T * T; // = (r/2M - 1) e^(r/2M)
  const r = 2 * M * (1 + lambertW(q / Math.E));
  let region: string, t: number;
  if (X > Math.abs(T)) { region = 'I (outside, our universe)'; t = 4 * M * Math.atanh(T / X); }
  else if (-X > Math.abs(T)) { region = 'III (outside, the other universe)'; t = 4 * M * Math.atanh(T / X); }
  else if (T > 0) { region = 'II (black hole interior)'; t = 4 * M * Math.atanh(X / T); }
  else { region = 'IV (white hole interior)'; t = 4 * M * Math.atanh(X / T); }
  return { r, t, region, singular: T * T - X * X >= 1 };
}
export const schwarzschildPt = (t: number, r: number): Pt => { const k = kruskal(t, r); return fromNull(atan(k.U), atan(k.V)); };
const kruskalPt = (U: number, V: number): Pt => fromNull(atan(U), atan(V));

/** Proper time from rest at r0 to the singularity (M = 1): tau = pi M (r0/2M)^(3/2). */
export const infallTime = (r0: number, M = 1) => PI * M * Math.pow(r0 / (2 * M), 1.5);
/** Proper time of free fall from rest at r0 down to radius r (M = 1): sqrt(r0^3/2M) [arccos sqrt(r/r0) + sqrt((r/r0)(1 - r/r0))]. */
export const infallTauAt = (r0: number, r: number, M = 1) => { const x = r / r0; return Math.sqrt((r0 ** 3) / (2 * M)) * (Math.acos(Math.sqrt(x)) + Math.sqrt(x * (1 - x))); };
/** Radial free fall from rest at r0 (> 2M), in Kruskal coordinates, from the cycloid r = r0 (1 + cos eta)/2, using the advanced
 *  time v = t + r*, which stays finite across the horizon; returns points of (U, V, r, tau). */
export function infall(r0: number, t0 = 0, n = 300) {
  const E = Math.sqrt(1 - 2 / r0), out: { U: number; V: number; r: number; tau: number }[] = [];
  // dv/deta = (dt/dtau + dr*/dtau) dtau/deta, with dr*/dtau = (dr/dtau)/f; at the start (eta = 0) v = t0 + r*(r0)
  const rOf = (eta: number) => (r0 / 2) * (1 + Math.cos(eta)), dtau = (eta: number) => (r0 / 2) * Math.sqrt(r0 / 2) * (1 + Math.cos(eta));
  const dv = (eta: number) => { const r = rOf(eta), f = 1 - 2 / r, rd = -Math.sqrt(Math.max(E * E - f, 0)); const num = Math.abs(f) < 1e-12 ? 1 / (2 * E) : (E + rd) / f; return num * dtau(eta); };
  let v = t0 + tortoise(r0), eta = 0; const etaMax = PI * 0.9995, h = etaMax / n;
  for (let i = 0; i <= n; i++) {
    const r = rOf(eta), uv = -(r / 2 - 1) * Math.exp(r / 2), V = Math.exp(v / 4), U = uv / V;
    out.push({ U, V, r, tau: (r0 / 2) * Math.sqrt(r0 / 2) * (eta + Math.sin(eta)) });
    if (i === n) break;
    const k1 = dv(eta), k2 = dv(eta + h / 2), k4 = dv(eta + h); v += (h / 6) * (k1 + 4 * k2 + k4); eta += h;
  }
  return out;
}

// ---------- block construction for Reissner-Nordstrom and the Kerr axis ----------
export type BH = { kind: 'rn' | 'kerr'; M: number; q: number }; // q = Q (charge) or a (spin per mass)
export const horizons = (b: BH) => { const d = b.M * b.M - b.q * b.q; return d < 0 ? null : { rp: b.M + Math.sqrt(d), rm: b.M - Math.sqrt(d) }; };
/** Tortoise coordinate: RN d(r_*)/dr = r^2/Delta, Kerr axis (r^2 + a^2)/Delta, Delta = r^2 - 2Mr + q^2 (constant dropped). */
export function tortoiseBH(b: BH, r: number): number {
  const h = horizons(b)!, { rp, rm } = h, d = rp - rm;
  if (b.kind === 'rn') return r + ((rp * rp) / d) * Math.log(Math.abs(r - rp)) - ((rm * rm) / d) * Math.log(Math.abs(r - rm));
  return r + ((2 * b.M) / d) * (rp * Math.log(Math.abs(r - rp)) - rm * Math.log(Math.abs(r - rm)));
}
/** Surface gravity kappa = (r+ - r-)/(2 (r+^2 [+ a^2])) of the outer horizon: sets how null coordinates are squeezed. */
export const kappa = (b: BH) => { const { rp, rm } = horizons(b)!; return (rp - rm) / (2 * (rp * rp + (b.kind === 'kerr' ? b.q * b.q : 0))); };
const logistic = (x: number) => 1 / (1 + Math.exp(-x));
/** Point of a block: bottom corner (bx, by), a = A(p) along (-1, 1), b = B(s) along (1, 1), mirrored if flip. */
const blockPt = (bx: number, by: number, p: number, s: number, k: number, flip: boolean): Pt => { const a = logistic(k * p), c = logistic(k * s); return [bx + (flip ? -1 : 1) * (c - a), by + a + c]; };
/** Map (t, r) of a black-hole block to the diagram. Blocks: 'ext' (r > r+), 'bh' (r- < r < r+, future interior), 'in' (r < r-). */
export function bhPt(b: BH, block: 'ext' | 'bh' | 'in', t: number, r: number, side = 1, level = 0): Pt {
  const k = kappa(b), rs = tortoiseBH(b, r), flip = side < 0, y0 = 4 * level;
  if (block === 'ext') return blockPt(flip ? -1 : 1, y0 - 1, t - rs, t + rs, k, flip); // diamond centred at (+-1, y0)
  if (block === 'bh') return blockPt(0, y0, rs - t, rs + t, k, flip); // diamond centred at (0, y0 + 1)
  // inner block: bottom corner at (+-1, y0 + 1); r* measured from its value at r = 0 so that r = 0 is the vertical through the corner
  const r0 = tortoiseBH(b, 0), x = rs - r0;
  return blockPt(side < 0 ? -1 : 1, y0 + 1, t + x, t - x, k, flip);
}

// ---------- de Sitter (l = 1) and anti-de Sitter (l = 1) ----------
/** Global de Sitter: conformal time T in (-pi/2, pi/2) with tan(T/2) = tanh(tau/2); polar angle chi in [0, pi]. */
export const deSitterGlobal = (tau: number, chi: number): Pt => [chi, 2 * atan(Math.tanh(tau / 2))];
/** Static patch (t, r < 1) to global (tau, chi): sinh tau = sqrt(1 - r^2) sinh t, cos chi = sqrt(1 - r^2) cosh t / cosh tau. */
export function deSitterStatic(t: number, r: number): Pt {
  const s = Math.sqrt(Math.max(0, 1 - r * r)), tau = Math.asinh(s * Math.sinh(t)), c = (s * Math.cosh(t)) / Math.cosh(tau);
  return deSitterGlobal(tau, Math.acos(Math.max(-1, Math.min(1, c))));
}
/** AdS global coordinates (t, rho), rho in [0, pi/2): the diagram is (rho, t) directly; r = tan(rho). */
export const adsPt = (t: number, rho: number): Pt => [rho, t];
/** Massive particle released from rest at rho0 at t = 0: tan(rho) = tan(rho0) |cos s|, tan(t) = cos(rho0) tan(s) (embedding geodesic). */
export function adsOrbit(rho0: number, periods = 1, n = 400): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const s = -PI / 2 + (PI * periods * i) / n, t = Math.atan2(Math.cos(rho0) * Math.sin(s), Math.cos(s));
    // unwrap t so it increases with s
    const k = Math.floor((s + PI / 2) / PI), tt = t + PI * k + (Math.cos(s) < 0 && t > 0 ? -PI : Math.cos(s) < 0 && t < 0 ? 0 : 0);
    out.push([Math.atan(Math.tan(rho0) * Math.abs(Math.cos(s))), tt]);
  }
  // remove the unwrapping jumps: make t continuous
  for (let i = 1; i < out.length; i++) { while (out[i][1] < out[i - 1][1] - PI / 2) out[i][1] += PI; while (out[i][1] > out[i - 1][1] + PI / 2) out[i][1] -= PI; }
  return out;
}

// ---------- flat FLRW ----------
export type Cosmo = { om: number; or: number; ol: number; h: number };
export const Hz = (c: Cosmo, a: number) => Math.sqrt(c.om / a ** 3 + c.or / a ** 4 + c.ol + (1 - c.om - c.or - c.ol) / (a * a));
/** Conformal time eta(a) = int_0^a da'/(a'^2 H(a')) in units of 1/H0 (substitution a = x^2 removes the a -> 0 behaviour). */
export function eta(c: Cosmo, a: number): number {
  const f = (x: number) => { const aa = x * x; return (2 * x) / (aa * aa * Hz(c, aa)); };
  return simpson(f, 0, Math.sqrt(a), 2000);
}
/** Cosmic time t(a) = int da/(a H) in units of 1/H0. */
export const cosmicTime = (c: Cosmo, a: number) => simpson((x) => { const aa = x * x; return (2 * x) / (aa * Hz(c, aa)); }, 0, Math.sqrt(a), 2000);
/** Total conformal time to the infinite future (finite only with Lambda > 0). */
export function etaInf(c: Cosmo): number { if (!(c.ol > 0)) return Infinity; return eta(c, 1) + simpson((y) => { const a = 1 / y; return 1 / (a * a * Hz(c, a)) / (y * y); }, 1e-9, 1, 4000); }
function simpson(f: (x: number) => number, a: number, b: number, n: number): number {
  if (n % 2) n++; const h = (b - a) / n, fa = f(a); let s = (Number.isFinite(fa) ? fa : f(a + 1e-9 * h)) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return (s * h) / 3;
}
/** FLRW diagram point from conformal (eta, chi), squeezed by the scale s (today's eta) so the picture is finite. */
export const flrwPt = (e: number, chi: number, s: number): Pt => fromNull(atan((e - chi) / s), atan((e + chi) / s));
const C_KM = 299792.458;
/** Distances in Mpc for c/H0 = 1 units. */
export const hubbleMpc = (c: Cosmo) => C_KM / (100 * c.h);

// ---------- singularity zigzag and light cones ----------
export function zigzag(pts: Pt[], amp = 0.03, step = 0.06): Pt[] {
  const out: Pt[] = []; let carry = 0, k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); if (!(L > 0)) continue;
    const nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
    for (let s = carry; s < L; s += step) { const f = s / L, sg = k++ % 2 ? 1 : -1; out.push([x0 + (x1 - x0) * f + sg * amp * nx, y0 + (y1 - y0) * f + sg * amp * ny]); }
    carry = (carry - L) % step; if (carry < 0) carry += step;
  }
  out.push(pts[pts.length - 1]); return out;
}
/** A small light cone at a diagram point: the four 45-degree arms. */
export const cone = (p: Pt, s = 0.07): Line[] => [{ pts: [[p[0] - s, p[1] + s], p, [p[0] + s, p[1] + s]], kind: 'cone' }, { pts: [[p[0] - s, p[1] - s], p, [p[0] + s, p[1] - s]], kind: 'cone' }];

// ---------- whole diagrams ----------
export type Opts = { grid: boolean; extra?: { kind: 'static' | 'infall' | 'ray-in' | 'ray-out' | 'accel' | 'comoving' | 'orbit'; a: number; b?: number }[]; points?: { t: number; r: number }[] };

export function diagramMinkowski(o: Opts): Diagram {
  const L: Line[] = [], lab: Label[] = [];
  const edge = (a: Pt, b: Pt, kind: Kind) => L.push({ pts: [a, b], kind });
  edge([0, -H], [0, H], 'edge'); edge([0, H], [H, 0], 'scri'); edge([H, 0], [0, -H], 'scri');
  if (o.grid) {
    for (const t of [-6, -3, -1.5, -0.5, 0, 0.5, 1.5, 3, 6]) L.push({ pts: clean(range(0, 60, 240).map((r) => minkowski(t, r * r / 10))), kind: 'grid-t' });
    for (const r of [0.5, 1.5, 3, 6]) L.push({ pts: clean(range(-60, 60, 300).map((t) => minkowski(Math.sign(t) * t * t / 10, r))), kind: 'grid-r' });
  }
  for (const e of o.extra ?? []) {
    if (e.kind === 'static') L.push({ pts: range(-200, 200, 400).map((t) => minkowski(Math.sign(t) * t * t / 20, e.a)), kind: 'world', label: `static r = ${e.a}` });
    if (e.kind === 'accel') L.push({ pts: range(-12, 12, 400).map((s) => minkowski(Math.sinh(s) / e.a, Math.cosh(s) / e.a)), kind: 'world', label: `acceleration ${e.a}` });
    if (e.kind === 'ray-in' || e.kind === 'ray-out') { const t0 = e.b ?? 0, u = t0 - e.a, v = t0 + e.a; L.push({ pts: e.kind === 'ray-in' ? [minkowski(t0, e.a), fromNull(atan(v), atan(v))] : [minkowski(t0, e.a), fromNull(atan(u), H)], kind: 'null', label: e.kind === 'ray-in' ? 'ingoing light' : 'outgoing light' }); }
  }
  lab.push({ x: 0.02, y: H + 0.04, text: 'i⁺', anchor: 'start' }, { x: 0.02, y: -H - 0.12, text: 'i⁻', anchor: 'start' }, { x: H + 0.03, y: -0.02, text: 'i⁰', anchor: 'start' }, { x: H / 2 + 0.06, y: H / 2 + 0.02, text: 'ℐ⁺', anchor: 'start' }, { x: H / 2 + 0.06, y: -H / 2 - 0.08, text: 'ℐ⁻', anchor: 'start' }, { x: -0.04, y: 0, text: 'r = 0', anchor: 'end' });
  return { lines: L, labels: lab, box: [-0.5, -H - 0.2, H + 0.4, H + 0.2], notes: ['Minkowski space in (t, r): u = t - r and v = t + r squeezed with arctan. Each point is a sphere; the left edge is the centre r = 0.'] };
}

export function diagramSchwarzschild(o: Opts): Diagram {
  const L: Line[] = [], lab: Label[] = [];
  // null infinities of region I (Vt = pi/2 and Ut = -pi/2) and of region III (Ut = pi/2 and Vt = -pi/2)
  L.push({ pts: [fromNull(-H, H), fromNull(0, H)], kind: 'scri' }, { pts: [fromNull(-H, 0), fromNull(-H, H)], kind: 'scri' });
  L.push({ pts: [fromNull(H, -H), fromNull(H, 0)], kind: 'scri' }, { pts: [fromNull(0, -H), fromNull(H, -H)], kind: 'scri' });
  // singularities UV = 1: Ut + Vt = +-pi/2
  L.push({ pts: zigzag([fromNull(0, H), fromNull(H, 0)]), kind: 'sing', label: 'r = 0' }, { pts: zigzag([fromNull(-H, 0), fromNull(0, -H)]), kind: 'sing', label: 'r = 0' });
  L.push({ pts: [fromNull(0, -H), fromNull(0, H)], kind: 'horizon', label: 'r = 2M' }, { pts: [fromNull(-H, 0), fromNull(H, 0)], kind: 'horizon', label: 'r = 2M' });
  if (o.grid) {
    for (const r of [1, 1.5, 2.5, 3, 4, 6, 10]) {
      if (r > 2) { L.push({ pts: clean(range(-40, 40, 300).map((t) => schwarzschildPt(Math.sign(t) * t * t / 8, r))), kind: 'grid-r' }); L.push({ pts: clean(range(-40, 40, 300).map((t) => { const k = kruskal(Math.sign(t) * t * t / 8, r); return kruskalPt(-k.V, -k.U); })), kind: 'grid-r' }); }
      else { const c = -(r / 2 - 1) * Math.exp(r / 2); L.push({ pts: clean(range(-6, 6, 300).map((s) => kruskalPt(Math.sqrt(c) * Math.exp(s), Math.sqrt(c) * Math.exp(-s)))), kind: 'grid-r' }); L.push({ pts: clean(range(-6, 6, 300).map((s) => kruskalPt(-Math.sqrt(c) * Math.exp(s), -Math.sqrt(c) * Math.exp(-s)))), kind: 'grid-r' }); }
    }
    for (const t of [-8, -4, -2, 0, 2, 4, 8]) { const e = Math.exp(t / 4); // V/U = -e^(t/2M) in region I, a straight line through the origin in (U, V)
      L.push({ pts: clean(range(-8, 8, 300).map((s) => { const X = Math.exp(s); return kruskalPt(-X / e, X * e); })), kind: 'grid-t' });
      L.push({ pts: clean(range(-8, 8, 300).map((s) => { const X = Math.exp(s); return kruskalPt(X / e, -X * e); })), kind: 'grid-t' }); }
  }
  for (const e of o.extra ?? []) {
    if (e.kind === 'static' && e.a > 2) L.push({ pts: clean(range(-60, 60, 400).map((t) => schwarzschildPt(Math.sign(t) * t * t / 4, e.a))), kind: 'world', label: `static at r = ${e.a}M` });
    if (e.kind === 'infall' && e.a > 2) L.push({ pts: clean(infall(e.a, e.b ?? 0).map((p) => kruskalPt(p.U, p.V))), kind: 'world', label: `falls from r = ${e.a}M` });
    if (e.kind === 'ray-in' || e.kind === 'ray-out') { const k = kruskal(e.b ?? 0, e.a); L.push({ pts: e.kind === 'ray-in' ? [kruskalPt(k.U, k.V), kruskalPt(1 / k.V, k.V)] : [kruskalPt(k.U, k.V), kruskalPt(k.U, 1e9)], kind: 'null', label: e.kind === 'ray-in' ? 'ingoing light' : 'outgoing light' }); }
  }
  lab.push({ x: 0, y: H / 2 - 0.22, text: 'black hole (II)', anchor: 'middle' }, { x: 0, y: -H / 2 + 0.22, text: 'white hole (IV)', anchor: 'middle' }, { x: H / 2 + 0.1, y: -0.12, text: 'I (our side)', anchor: 'middle' }, { x: -H / 2 - 0.1, y: -0.12, text: 'III', anchor: 'middle' },
    { x: H + 0.03, y: 0, text: 'i⁰', anchor: 'start' }, { x: H / 2 + 0.04, y: H / 2 + 0.05, text: 'i⁺', anchor: 'start' }, { x: 3 * H / 4 + 0.06, y: H / 4 + 0.05, text: 'ℐ⁺', anchor: 'start' }, { x: 3 * H / 4 + 0.06, y: -H / 4 - 0.05, text: 'ℐ⁻', anchor: 'start' }, { x: 0, y: H / 2 + 0.1, text: 'singularity r = 0', anchor: 'middle' });
  return { lines: L, labels: lab, box: [-H - 0.3, -H / 2 - 0.2, H + 0.3, H / 2 + 0.2], notes: ['Kruskal-Szekeres U and V squeezed with arctan: the singularity UV = 1 becomes the straight lines at the top and bottom.'] };
}

export function diagramBH(b: BH, o: Opts): Diagram {
  const L: Line[] = [], lab: Label[] = [], h = horizons(b);
  if (!h) return { lines: [], labels: [], box: [-1, -1, 1, 1], notes: [b.kind === 'rn' ? 'Q > M: no horizon. The singularity at r = 0 is naked; the diagram is Minkowski-like with a timelike singular centre.' : 'a > M: no horizon (over-extremal Kerr).'] };
  const { rp, rm } = h, kerr = b.kind === 'kerr';
  for (const lev of [0, 1]) {
    const y = 4 * lev;
    for (const s of [1, -1]) {
      // exterior diamond centred at (s, y): edges horizon (inner) and scri (outer)
      L.push({ pts: [[0, y - 1 + 1], [s, y + 1]], kind: 'horizon' }, { pts: [[0, y], [s, y - 1]], kind: 'horizon' });
      L.push({ pts: [[s, y + 1], [2 * s, y]], kind: 'scri' }, { pts: [[2 * s, y], [s, y - 1]], kind: 'scri' });
      // inner block above the black-hole interior
      if (lev === 0) {
        L.push({ pts: [[s, y + 1], [0, y + 2]], kind: 'cauchy' }, { pts: [[0, y + 2], [s, y + 3]], kind: 'cauchy' });
        if (!kerr) L.push({ pts: zigzag([[s, y + 1], [s, y + 3]]), kind: 'sing', label: 'r = 0' });
        else { L.push({ pts: [[s, y + 1], [s, y + 3]], kind: 'special', label: 'r = 0 (passable on the axis)' }); L.push({ pts: [[s, y + 1], [2 * s, y + 2]], kind: 'scri' }, { pts: [[2 * s, y + 2], [s, y + 3]], kind: 'scri' }); }
      }
    }
  }
  // the white hole below and the one above
  L.push({ pts: [[-1, 3], [0, 4]], kind: 'horizon' }, { pts: [[1, 3], [0, 4]], kind: 'horizon' });
  if (o.grid) {
    const kk = kappa(b), tmax = 14 / kk, ts = range(-tmax, tmax, 200);
    for (const s of [1, -1]) {
      for (const r of [rp * 1.1, rp * 1.5, rp * 3, rp * 8]) L.push({ pts: clean(ts.map((t) => bhPt(b, 'ext', t, r, s))), kind: 'grid-r' });
      for (const t of [-2, -1, 0, 1, 2].map((v) => v * 3)) L.push({ pts: clean(range(-9, 6, 300).map((e) => bhPt(b, 'ext', t, rp * (1 + Math.exp(e)), s))), kind: 'grid-t' });
      for (const f of [0.15, 0.5, 0.85]) L.push({ pts: clean(ts.map((t) => bhPt(b, 'in', t, rm * f, s))), kind: 'grid-r' });
      if (kerr) for (const r of [-rp, -4 * rp]) L.push({ pts: clean(ts.map((t) => bhPt(b, 'in', t, r, s))), kind: 'grid-r' });
    }
    for (const f of [0.2, 0.5, 0.8]) L.push({ pts: clean(ts.map((t) => bhPt(b, 'bh', t, rm + (rp - rm) * f))), kind: 'grid-r' });
  }
  for (const e of o.extra ?? []) {
    if (e.kind === 'static' && e.a > rp) L.push({ pts: clean(range(-40, 40, 400).map((t) => bhPt(b, 'ext', Math.sign(t) * t * t / 4, e.a, 1))), kind: 'world', label: `static at r = ${e.a}M` });
    if (e.kind === 'ray-in' && e.a > rp) { const p0 = bhPt(b, 'ext', e.b ?? 0, e.a, 1); const v = (e.b ?? 0) + tortoiseBH(b, e.a); L.push({ pts: clean([p0, ...range(0.999, 0.001, 60).map((f) => { const r = rm + (rp - rm) * f; return bhPt(b, 'bh', v - tortoiseBH(b, r), r); })]), kind: 'null', label: 'ingoing light' }); }
    if (e.kind === 'ray-out' && e.a > rp) { const p0 = bhPt(b, 'ext', e.b ?? 0, e.a, 1); L.push({ pts: clean([p0, ...range(e.a, e.a * 1e4, 50).map((r) => bhPt(b, 'ext', (e.b ?? 0) + tortoiseBH(b, r) - tortoiseBH(b, e.a), r, 1))]), kind: 'null', label: 'outgoing light' }); }
  }
  lab.push({ x: 1, y: 0, text: 'I', anchor: 'middle' }, { x: -1, y: 0, text: 'I′', anchor: 'middle' }, { x: 0, y: 1, text: 'II', anchor: 'middle' }, { x: 0, y: 3, text: 'II′', anchor: 'middle' }, { x: 0.55, y: 2, text: 'III', anchor: 'middle' }, { x: -0.55, y: 2, text: 'III′', anchor: 'middle' },
    { x: 2.05, y: 0, text: 'i⁰', anchor: 'start' }, { x: 0.55, y: 0.45, text: `r₊ = ${+rp.toFixed(4)}`, anchor: 'middle' }, { x: 0.3, y: 1.62, text: `r₋ = ${+rm.toFixed(4)}`, anchor: 'start' });
  return { lines: L, labels: lab, box: [-2.3, -1.2, 2.3, 5.2], notes: [kerr ? 'Kerr black hole along the rotation axis: past the inner (Cauchy) horizon r₋ the axis continues through r = 0 to negative r and a second flat region; off the axis the ring singularity sits at r = 0. The tower repeats upward without end.' : 'Reissner-Nordström: between r₊ and r₋ the radius r is a time; inside r₋ the singularity r = 0 is timelike and can be avoided. The tower repeats upward without end.', 'Each block is squeezed with its own null coordinates (a logistic map of κu and κv), so it is a true conformal diagram block by block; smoothness across the inner horizon is not kept.'] };
}

export function diagramDeSitter(o: Opts): Diagram {
  const L: Line[] = [], lab: Label[] = [];
  L.push({ pts: [[0, -H], [PI, -H]], kind: 'scri', label: 'ℐ⁻' }, { pts: [[0, H], [PI, H]], kind: 'scri', label: 'ℐ⁺' }, { pts: [[0, -H], [0, H]], kind: 'edge' }, { pts: [[PI, -H], [PI, H]], kind: 'edge' });
  L.push({ pts: [[0, -H], [PI, H]], kind: 'horizon' }, { pts: [[0, H], [PI, -H]], kind: 'horizon' });
  if (o.grid) {
    for (const r of [0.3, 0.6, 0.9]) L.push({ pts: clean(range(-6, 6, 300).map((t) => deSitterStatic(t, r))), kind: 'grid-r' });
    for (const t of [-2, -1, 0, 1, 2]) L.push({ pts: clean(range(0, 0.9999, 200).map((r) => deSitterStatic(t, r))), kind: 'grid-t' });
    for (const tau of [-1.5, -0.5, 0, 0.5, 1.5]) L.push({ pts: range(0, PI, 60).map((c) => deSitterGlobal(tau, c)), kind: 'grid-t' });
  }
  for (const e of o.extra ?? []) {
    if (e.kind === 'static' && e.a < 1) L.push({ pts: clean(range(-12, 12, 300).map((t) => deSitterStatic(t, e.a))), kind: 'world', label: `static at r = ${e.a} l` });
    if (e.kind === 'comoving') L.push({ pts: range(-12, 12, 300).map((tau) => deSitterGlobal(tau, e.a)), kind: 'world', label: `comoving at chi = ${e.a}` });
  }
  lab.push({ x: PI / 2, y: H + 0.05, text: 'future infinity ℐ⁺', anchor: 'middle' }, { x: PI / 2, y: -H - 0.16, text: 'past infinity ℐ⁻', anchor: 'middle' }, { x: 0.05, y: 0.05, text: 'north pole', anchor: 'start' }, { x: PI - 0.05, y: 0.05, text: 'south pole', anchor: 'end' }, { x: 0.55, y: -0.05, text: 'static patch', anchor: 'middle' });
  return { lines: L, labels: lab, box: [-0.3, -H - 0.3, PI + 0.3, H + 0.3], notes: ['Global de Sitter: conformal time T with tan(T/2) = tanh(τ/2l) against polar angle χ. The observer at the north pole sees only the left triangle (the static patch, r < l); the diagonal is the cosmological horizon r = l.'] };
}

export function diagramAdS(o: Opts, height = 2 * PI): Diagram {
  const L: Line[] = [], lab: Label[] = [], h2 = height / 2;
  L.push({ pts: [[0, -h2], [0, h2]], kind: 'edge' }, { pts: [[H, -h2], [H, h2]], kind: 'scri', label: 'boundary' });
  if (o.grid) { for (const r of [0.5, 1, 2, 5]) L.push({ pts: [adsPt(-h2, atan(r)), adsPt(h2, atan(r))], kind: 'grid-r' }); for (let t = -Math.floor(h2); t <= h2; t += 1) L.push({ pts: [adsPt(t, 0), adsPt(t, H)], kind: 'grid-t' }); }
  for (const e of o.extra ?? []) {
    if (e.kind === 'orbit') L.push({ pts: adsOrbit(atan(e.a), Math.ceil(height / PI) + 1).filter((p) => p[1] >= -h2 && p[1] <= h2), kind: 'world', label: `released at r = ${e.a} l` });
    if (e.kind === 'ray-out') { const pts: Pt[] = []; let t = e.b ?? -PI / 2, x = 0, dir = 1; pts.push([x, t]); while (t < h2) { const dt = dir > 0 ? H - x : x; t += dt; x = dir > 0 ? H : 0; dir = -dir; pts.push([x, t]); } L.push({ pts: pts.map(([x2, y2]) => [x2, Math.min(y2, h2)] as Pt), kind: 'null', label: 'light from the centre' }); }
  }
  lab.push({ x: H + 0.04, y: 0, text: 'boundary (r = ∞)', anchor: 'start' }, { x: -0.04, y: 0, text: 'centre', anchor: 'end' });
  return { lines: L, labels: lab, box: [-0.6, -h2 - 0.2, H + 1.2, h2 + 0.2], notes: ['Global anti-de Sitter: ds² = (l²/cos²ρ)(−dt² + dρ² + sin²ρ dΩ²). The boundary ρ = π/2 is timelike; light reaches it in Δt = π/2 and every massive particle returns to the centre after Δt = π.'] };
}

export function diagramFLRW(c: Cosmo, o: Opts & { zs?: number[] }): { d: Diagram; e0: number; einf: number; age: number } {
  const L: Line[] = [], lab: Label[] = [], e0 = eta(c, 1), einf = etaInf(c), s = e0, E = Number.isFinite(einf) ? einf : 1e6 * e0;
  L.push({ pts: zigzag([flrwPt(0, 0, s), flrwPt(0, 1e7, s)]), kind: 'sing', label: 'big bang' });
  L.push({ pts: [flrwPt(0, 0, s), flrwPt(E, 0, s)], kind: 'edge' });
  if (Number.isFinite(einf)) L.push({ pts: clean(range(0, 1, 200).map((f) => flrwPt(einf, Math.tan(f * H * 0.9999) * e0, s))), kind: 'scri', label: 'future infinity' });
  else L.push({ pts: [[H, 0], [0, H]], kind: 'scri', label: 'ℐ⁺' });
  if (o.grid) {
    for (const a of [0.1, 0.25, 0.5, 1, 2, 4]) { const ea = eta(c, a); if (ea < E) L.push({ pts: clean(range(0, 1, 120).map((f) => flrwPt(ea, Math.tan(f * H * 0.999) * e0, s))), kind: 'grid-t', label: `a = ${a}` }); }
    for (const chi of [0.25, 0.5, 1, 2, 4].map((v) => v * e0)) L.push({ pts: clean(range(0, 1, 160).map((f) => flrwPt(Math.min(E, Math.tan(f * H * 0.999) * e0), chi, s))), kind: 'grid-r' });
  }
  // today's past light cone, the particle horizon and the event horizon
  L.push({ pts: [flrwPt(e0, 0, s), flrwPt(0, e0, s)], kind: 'null', label: 'past light cone' });
  if (Number.isFinite(einf)) L.push({ pts: [flrwPt(einf, 0, s), flrwPt(0, einf, s)], kind: 'horizon', label: 'event horizon' });
  for (const z of o.zs ?? []) { const chi = e0 - eta(c, 1 / (1 + z)); L.push({ pts: clean(range(0, 1, 160).map((f) => flrwPt(Math.min(E, Math.tan(f * H * 0.999) * e0), chi, s))), kind: 'world', label: `galaxy seen at z = ${z}` }); }
  const now = flrwPt(e0, 0, s);
  lab.push({ x: now[0] - 0.03, y: now[1], text: 'here, now', anchor: 'end' }, { x: 0.5, y: -0.14, text: 'big bang (η = 0)', anchor: 'middle' });
  return { d: { lines: L, labels: lab, box: [-0.55, -0.3, H + 0.3, H + 0.2], notes: ['Flat FLRW in conformal time η and comoving distance χ, both squeezed with arctan(·/η₀). The big bang is the bottom edge; with Λ > 0 the future ends on the spacelike curve η = η∞ and there is an event horizon.'] }, e0, einf, age: cosmicTime(c, 1) };
}
