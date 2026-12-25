// Hamiltonian chaos explorer in plain TypeScript (no DOM): Poincare sections of two-degree-of-freedom Hamiltonians H(q1, q2, p1, p2)
// at fixed energy, plus the standard (Chirikov) map. Symplectic integrators (Yoshida 6th order for H = T(p) + V(q), 3-stage Gauss-Legendre
// 6th order for anything else) with the crossing located to machine precision, and the chaos indicators people use: the largest Lyapunov
// exponent (Benettin), the smallest alignment index SALI (Skokos 2001) and GALI of order 2 (Skokos, Bountis and Antonopoulos 2007).
// References: Henon and Heiles (1964) Astron. J. 69, 73; Yoshida (1990) Phys. Lett. A 150, 262; Chirikov (1979) Phys. Rep. 52, 263;
// Skokos (2001) J. Phys. A 34, 10029; Benettin et al. (1980) Meccanica 15, 9.
import { parse, compile } from './expr.ts';

export type Vec4 = Float64Array;
export interface FlowSystem {
  kind: 'flow'; id: string; name: string; H: (z: Vec4) => number; grad: (z: Vec4, out: Vec4) => void;
  /** For H = (p1² + p2²)/2 + V(q): the gradient of V only (enables the Yoshida integrator). */
  dV?: (q1: number, q2: number, out: Float64Array) => void;
  cut: 1 | 2; cutValue: number; names: [string, string]; wrap: boolean; view: [number, number, number, number]; fd: boolean;
  energyRange: [number, number, number]; energyLabel: string; toDisplay?: (E: number) => number; fromDisplay?: (c: number) => number;
}
export interface MapSystem { kind: 'map'; id: string; name: string; K: number }
export type System = FlowSystem | MapSystem;

// ---------------------------------------------------------------- systems
const fdGrad = (H: (z: Vec4) => number, scale = 1) => {
  const t = new Float64Array(4), h = 1e-3 * scale;
  return (z: Vec4, out: Vec4) => {
    for (let i = 0; i < 4; i++) {
      t.set(z); const hh = h * (1 + Math.abs(z[i]) * 0.0);
      t[i] = z[i] + hh; const a = H(t); t[i] = z[i] - hh; const b = H(t); t[i] = z[i] + 2 * hh; const c = H(t); t[i] = z[i] - 2 * hh; const d = H(t);
      out[i] = (8 * (a - b) - (c - d)) / (12 * hh);
    }
  };
};
function fromH(id: string, name: string, H: (z: Vec4) => number, extra: Partial<FlowSystem>): FlowSystem {
  const g = fdGrad(H), grad = (z: Vec4, out: Vec4) => { g(z, out); };
  return { kind: 'flow', id, name, H, grad, cut: 1, cutValue: 0, names: ['q2', 'p2'], wrap: false, view: [-1, 1, -1, 1], fd: true, energyRange: [0, 1, 0.5], energyLabel: 'Energy E', ...extra };
}
export interface Params { [k: string]: number }
export const BUILTIN: Record<string, { name: string; params: { k: string; label: string; d: number; step: number }[]; note: string }> = {
  hh: { name: 'Hénon-Heiles', params: [], note: 'H = (px² + py²)/2 + (x² + y²)/2 + x² y - y³/3. Bound for E < 1/6. Section x = 0 with px > 0, plotted in (y, py).' },
  quartic: { name: 'Coupled quartic oscillators', params: [{ k: 'a', label: 'Coupling a', d: 0.5, step: 0.1 }], note: 'H = (px² + py²)/2 + (x⁴ + y⁴)/4 + a x² y² / 2. With a = 0 the motion separates (regular). Section x = 0 with px > 0, plotted in (y, py).' },
  pendulum: { name: 'Double pendulum', params: [{ k: 'm1', label: 'Mass m1', d: 1, step: 0.1 }, { k: 'm2', label: 'Mass m2', d: 1, step: 0.1 }, { k: 'l1', label: 'Length l1', d: 1, step: 0.1 }, { k: 'l2', label: 'Length l2', d: 1, step: 0.1 }], note: 'Two rods in a gravitational field g = 1, angles θ1, θ2 from the downward vertical and their canonical momenta. Section θ1 = 0 going forward, plotted in (θ2, p2) with θ2 wrapped to ±π. The energy is from -(m1+m2) l1 - m2 l2 (rest) upward.' },
  crtbp: { name: 'Restricted three-body problem', params: [{ k: 'mu', label: 'Mass ratio μ', d: 0.01, step: 0.005 }], note: 'A small mass in the rotating frame of two bodies with masses 1-μ and μ at (-μ, 0) and (1-μ, 0). The energy is shown as the Jacobi constant C = -2H. Section y = 0 with a positive y velocity, plotted in (x, px).' },
};
export function makeFlow(id: string, p: Params = {}): FlowSystem {
  if (id === 'hh') {
    const H = (z: Vec4) => 0.5 * (z[2] * z[2] + z[3] * z[3]) + 0.5 * (z[0] * z[0] + z[1] * z[1]) + z[0] * z[0] * z[1] - (z[1] * z[1] * z[1]) / 3;
    const dV = (x: number, y: number, o: Float64Array) => { o[0] = x + 2 * x * y; o[1] = y + x * x - y * y; };
    return { kind: 'flow', id, name: 'Hénon-Heiles', H, grad: (z, o) => { o[0] = z[0] + 2 * z[0] * z[1]; o[1] = z[1] + z[0] * z[0] - z[1] * z[1]; o[2] = z[2]; o[3] = z[3]; }, dV, cut: 1, cutValue: 0, names: ['y', 'py'], wrap: false, view: [-0.5, 0.8, -0.6, 0.6], fd: false, energyRange: [0.01, 1 / 6, 1 / 12], energyLabel: 'Energy E (bound below 1/6)' };
  }
  if (id === 'quartic') {
    const a = p.a ?? 0.5, H = (z: Vec4) => 0.5 * (z[2] * z[2] + z[3] * z[3]) + 0.25 * (z[0] ** 4 + z[1] ** 4) + 0.5 * a * z[0] * z[0] * z[1] * z[1];
    const dV = (x: number, y: number, o: Float64Array) => { o[0] = x ** 3 + a * x * y * y; o[1] = y ** 3 + a * x * x * y; };
    return { kind: 'flow', id, name: 'Coupled quartic oscillators', H, grad: (z, o) => { o[0] = z[0] ** 3 + a * z[0] * z[1] * z[1]; o[1] = z[1] ** 3 + a * z[0] * z[0] * z[1]; o[2] = z[2]; o[3] = z[3]; }, dV, cut: 1, cutValue: 0, names: ['y', 'py'], wrap: false, view: [-1.5, 1.5, -1.5, 1.5], fd: false, energyRange: [0.05, 2, 0.5], energyLabel: 'Energy E' };
  }
  if (id === 'pendulum') {
    const m1 = p.m1 ?? 1, m2 = p.m2 ?? 1, l1 = p.l1 ?? 1, l2 = p.l2 ?? 1, g = 1;
    const H = (z: Vec4) => { const d = z[0] - z[1], c = Math.cos(d), s = Math.sin(d), den = 2 * m2 * l1 * l1 * l2 * l2 * (m1 + m2 * s * s); return (m2 * l2 * l2 * z[2] * z[2] + (m1 + m2) * l1 * l1 * z[3] * z[3] - 2 * m2 * l1 * l2 * z[2] * z[3] * c) / den - (m1 + m2) * g * l1 * Math.cos(z[0]) - m2 * g * l2 * Math.cos(z[1]); };
    const lo = -(m1 + m2) * g * l1 - m2 * g * l2;
    return fromH(id, 'Double pendulum', H, { cut: 1, cutValue: 0, names: ['θ2', 'p2'], wrap: true, view: [-Math.PI, Math.PI, -6, 6], energyRange: [lo + 0.05, -lo, lo + 0.6 * (-2 * lo)], energyLabel: 'Energy E' });
  }
  if (id === 'crtbp') {
    const mu = p.mu ?? 0.01;
    const H = (z: Vec4) => { const x = z[0], y = z[1], r1 = Math.hypot(x + mu, y), r2 = Math.hypot(x - 1 + mu, y); return 0.5 * (z[2] * z[2] + z[3] * z[3]) + y * z[2] - x * z[3] - (1 - mu) / r1 - mu / r2; };
    const sys = fromH(id, 'Restricted three-body problem', H, { cut: 2, cutValue: 0, names: ['x', 'px'], view: [-1.6, 1.6, -2.5, 2.5], energyRange: [-2.2, -1.2, -1.6], energyLabel: 'Jacobi constant C', toDisplay: (E) => -2 * E, fromDisplay: (c) => -c / 2 });
    return sys;
  }
  throw new Error('unknown system ' + id);
}
/** A Hamiltonian typed by the user in q1, q2, p1, p2. Returns a message when it cannot be used. */
export function customFlow(src: string, cut: 1 | 2, cutValue: number): FlowSystem | string {
  let f: (v: ArrayLike<number>) => number;
  try { f = compile(parse(src), ['q1', 'q2', 'p1', 'p2']); } catch (e) { return `The Hamiltonian is not a formula I can read (${(e as Error).message}). Use q1, q2, p1, p2, numbers, + - * / ^, sin, cos, exp, sqrt.`; }
  const H = (z: Vec4) => f(z);
  for (const z of [[0.1, 0.2, 0.3, 0.4], [0.5, -0.3, 0.2, 0.1]]) if (!Number.isFinite(H(Float64Array.from(z)))) return 'The Hamiltonian does not give a number at a test point. Check it for divisions by zero or square roots of negatives.';
  return fromH('custom', 'Typed Hamiltonian', H, { cut, cutValue, names: cut === 1 ? ['q2', 'p2'] : ['q1', 'p1'], view: [-2, 2, -2, 2], energyRange: [-1, 2, 0.5], energyLabel: 'Energy E' });
}
export const energyOf = (s: FlowSystem, z: Vec4) => s.H(z);

// ---------------------------------------------------------------- initial conditions on the section
/** Finds the momentum of the cut degree of freedom for energy E at the section point (q_o, p_o), taking the side with positive velocity. Null outside the energy surface. */
export function initialOnSection(s: FlowSystem, E: number, qo: number, po: number): Vec4 | null {
  const c = s.cut, ic = c === 1 ? 0 : 1, io = 1 - ic, pc = c === 1 ? 2 : 3, po_i = c === 1 ? 3 : 2, z = new Float64Array(4);
  z[ic] = s.cutValue; z[io] = qo; z[po_i] = po;
  const Hp = (v: number) => { z[pc] = v; return s.H(z); };
  // minimum of H over the cut momentum (H is convex in p for mechanical systems): golden-section search on a wide range
  let lo = -50, hi = 50; for (let i = 0; i < 120; i++) { const a = lo + (hi - lo) * 0.381966, b = lo + (hi - lo) * 0.618034; if (Hp(a) < Hp(b)) hi = b; else lo = a; }
  const pmin = 0.5 * (lo + hi), hmin = Hp(pmin); if (!(hmin <= E) || !Number.isFinite(hmin)) return null;
  let a = pmin, b = pmin + 0.5; for (let i = 0; i < 60 && Hp(b) < E; i++) { a = b; b = pmin + (b - pmin) * 2; } if (Hp(b) < E) return null;
  for (let i = 0; i < 200; i++) { const m = 0.5 * (a + b); if (Hp(m) < E) a = m; else b = m; if (b - a < 1e-15 * (1 + Math.abs(b))) break; }
  z[pc] = 0.5 * (a + b); return Float64Array.from(z);
}
/** Section-plane bounds of the energy surface: coordinates of the accessible region found on a grid over a generous box. */
export function sectionRegion(s: FlowSystem, E: number, box = s.view, nn = 60) {
  const pts: [number, number][] = []; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let j = 0; j < nn; j++) for (let i = 0; i < nn; i++) { const q = box[0] + ((box[1] - box[0]) * (i + 0.5)) / nn, p = box[2] + ((box[3] - box[2]) * (j + 0.5)) / nn; if (initialOnSection(s, E, q, p)) { pts.push([q, p]); x0 = Math.min(x0, q); x1 = Math.max(x1, q); y0 = Math.min(y0, p); y1 = Math.max(y1, p); } }
  return { pts, bounds: pts.length ? ([x0, x1, y0, y1] as [number, number, number, number]) : null, dx: (box[1] - box[0]) / nn, dy: (box[3] - box[2]) / nn };
}

// ---------------------------------------------------------------- integrators
const SQ15 = Math.sqrt(15), GA = [[5 / 36, 2 / 9 - SQ15 / 15, 5 / 36 - SQ15 / 30], [5 / 36 + SQ15 / 24, 2 / 9, 5 / 36 - SQ15 / 24], [5 / 36 + SQ15 / 30, 2 / 9 + SQ15 / 15, 5 / 36]], GB = [5 / 18, 4 / 9, 5 / 18];
const Y1 = -1.17767998417887, Y2 = 0.235573213359357, Y3 = 0.78451361047756, Y0 = 1 - 2 * (Y1 + Y2 + Y3);
const YD = [Y3, Y2, Y1, Y0, Y1, Y2, Y3], YC = [Y3 / 2, (Y3 + Y2) / 2, (Y2 + Y1) / 2, (Y1 + Y0) / 2, (Y0 + Y1) / 2, (Y1 + Y2) / 2, (Y2 + Y3) / 2, Y3 / 2];
export type Method = 'auto' | 'gl6' | 'yoshida6';
export function makeStepper(s: FlowSystem, method: Method = 'auto') {
  const useY = (method === 'yoshida6' || method === 'auto') && !!s.dV, g = new Float64Array(2), f = new Float64Array(4);
  const K = [new Float64Array(4), new Float64Array(4), new Float64Array(4)], Z = new Float64Array(4), Kn = new Float64Array(4), tmp = new Float64Array(4);
  const rhs = (z: Vec4, out: Vec4) => { s.grad(z, tmp); out[0] = tmp[2]; out[1] = tmp[3]; out[2] = -tmp[0]; out[3] = -tmp[1]; };
  void f;
  if (useY) return { name: 'Yoshida 6th order', step: (z: Vec4, h: number) => {
    for (let i = 0; i < 7; i++) { z[0] += YC[i] * h * z[2]; z[1] += YC[i] * h * z[3]; s.dV!(z[0], z[1], g); z[2] -= YD[i] * h * g[0]; z[3] -= YD[i] * h * g[1]; }
    z[0] += YC[7] * h * z[2]; z[1] += YC[7] * h * z[3];
  } };
  return { name: 'Gauss-Legendre 6th order', step: (z: Vec4, h: number) => {
    rhs(z, K[0]); K[1].set(K[0]); K[2].set(K[0]);
    for (let it = 0; it < 16; it++) {
      let diff = 0;
      for (let i = 0; i < 3; i++) { for (let c = 0; c < 4; c++) Z[c] = z[c] + h * (GA[i][0] * K[0][c] + GA[i][1] * K[1][c] + GA[i][2] * K[2][c]); rhs(Z, Kn); for (let c = 0; c < 4; c++) { diff = Math.max(diff, Math.abs(Kn[c] - K[i][c])); K[i][c] = Kn[c]; } }
      if (diff < 1e-15 * (1 + Math.abs(K[0][0]) + Math.abs(K[0][2]))) break;
    }
    for (let c = 0; c < 4; c++) z[c] += h * (GB[0] * K[0][c] + GB[1] * K[1][c] + GB[2] * K[2][c]);
  } };
}

// ---------------------------------------------------------------- orbits
export interface OrbitOpts { h?: number; maxCross?: number; tMax?: number; method?: Method; indicators?: boolean; shouldStop?: () => boolean }
export interface OrbitResult {
  pts: Float64Array; n: number; time: number; steps: number; energyErr: number; lyap: number; sali: number; gali2: number; escaped: boolean;
  saliT: Float64Array; saliV: Float64Array; method: string; h: number; z0: Float64Array; chaotic: boolean | null;
}
const norm4 = (a: Vec4) => Math.hypot(a[0], a[1], a[2], a[3]);
export function runFlowOrbit(s: FlowSystem, z0: Vec4, o: OrbitOpts = {}): OrbitResult {
  const h = o.h ?? 0.05, maxCross = o.maxCross ?? 500, tMax = o.tMax ?? 3000, st = makeStepper(s, o.method), ic = s.cut === 1 ? 0 : 1, io = 1 - ic, pi_o = s.cut === 1 ? 3 : 2;
  const z = Float64Array.from(z0), zp = new Float64Array(4), zt = new Float64Array(4), E0 = s.H(z0), pts: number[] = [];
  const ind = o.indicators !== false, d0 = s.fd ? 1e-6 : 1e-7, nr = Math.max(1, Math.round(1 / h));
  // two shadow orbits for the deviation vectors (unit vectors w1, w2 in phase space)
  const sa = Float64Array.from(z0), sb = Float64Array.from(z0); const w1 = new Float64Array([1, 0, 1, 0]), w2 = new Float64Array([0, 1, 0, -1]);
  const unit = (w: Vec4) => { const n = norm4(w); for (let i = 0; i < 4; i++) w[i] /= n; };
  unit(w1); unit(w2); for (let i = 0; i < 4; i++) { sa[i] = z[i] + d0 * w1[i]; sb[i] = z[i] + d0 * w2[i]; }
  let lsum = 0, tlast = 0, steps = 0, t = 0, saliMin = 1, sali = 1, gali = 1, maxErr = 0, escaped = false; const saliT: number[] = [], saliV: number[] = [];
  const nSteps = Math.ceil(tMax / h);
  while (steps < nSteps && pts.length / 2 < maxCross) {
    zp.set(z); st.step(z, h); steps++; t += h;
    if (!Number.isFinite(z[0] + z[1] + z[2] + z[3]) || Math.abs(z[0]) > 1e4 || Math.abs(z[1]) > 1e4) { escaped = true; break; }
    if (zp[ic] < s.cutValue && z[ic] >= s.cutValue) {
      // locate the crossing: Newton on the step size tau starting from the linear estimate
      let tau = (h * (s.cutValue - zp[ic])) / (z[ic] - zp[ic]);
      for (let k = 0; k < 8; k++) { zt.set(zp); st.step(zt, tau); s.grad(zt, f4); const vel = f4[2 + ic], r = zt[ic] - s.cutValue; if (Math.abs(r) < 1e-15 || !(vel > 0)) break; tau -= r / vel; }
      zt.set(zp); st.step(zt, tau); pts.push(zt[io], zt[pi_o]);
    }
    if (steps % 50 === 0) { const e = Math.abs(s.H(z) - E0); if (e > maxErr) maxErr = e; }
    if (ind) {
      st.step(sa, h); st.step(sb, h);
      if (steps % nr === 0) {
        let d1 = 0; for (let i = 0; i < 4; i++) { w1[i] = sa[i] - z[i]; w2[i] = sb[i] - z[i]; }
        d1 = norm4(w1); const d2 = norm4(w2); if (!(d1 > 0) || !(d2 > 0)) break; lsum += Math.log(d1 / d0); tlast = t;
        for (let i = 0; i < 4; i++) { w1[i] /= d1; w2[i] /= d2; }
        let p = 0, m = 0; for (let i = 0; i < 4; i++) { p += (w1[i] + w2[i]) ** 2; m += (w1[i] - w2[i]) ** 2; }
        sali = Math.min(Math.sqrt(p), Math.sqrt(m)); let dot = 0; for (let i = 0; i < 4; i++) dot += w1[i] * w2[i]; gali = Math.sqrt(Math.max(0, 1 - dot * dot));
        saliMin = Math.min(saliMin, sali); if (saliT.length < 400 || steps % (nr * 4) === 0) { saliT.push(t); saliV.push(Math.max(sali, 1e-20)); }
        for (let i = 0; i < 4; i++) { sa[i] = z[i] + d0 * w1[i]; sb[i] = z[i] + d0 * w2[i]; }
        if (o.shouldStop && o.shouldStop()) break;
      }
    }
  }
  const lyap = ind && tlast > 0 ? lsum / tlast : NaN;
  void saliMin;
  return { pts: Float64Array.from(pts), n: pts.length / 2, time: t, steps, energyErr: Math.max(maxErr, Math.abs(s.H(z) - E0)), lyap, sali: ind ? sali : NaN, gali2: ind ? gali : NaN, escaped, saliT: Float64Array.from(saliT), saliV: Float64Array.from(saliV), method: st.name, h, z0: Float64Array.from(z0), chaotic: ind ? classify(sali, lyap, t) : null };
}
const f4 = new Float64Array(4);
/** Chaotic or regular from SALI (below 1e-6 after a long run) with the Lyapunov exponent as a second opinion. */
export function classify(sali: number, lyap: number, T: number): boolean | null {
  if (!(T > 50)) return null;
  if (sali < 1e-6) return true; if (sali > 1e-2 && !(lyap > 0.05)) return false; return lyap > 0.02 && sali < 1e-3 ? true : sali > 1e-3 ? false : null;
}

// ---------------------------------------------------------------- the standard map
export interface MapOrbit { pts: Float64Array; n: number; lyap: number; sali: number; gali2: number; chaotic: boolean | null; time: number }
/** p' = p + K sin q, q' = q + p' (both taken modulo 2 pi). Exact tangent map for the indicators. In a 2D map even regular orbits have SALI falling like 1/n², so the verdict uses the Lyapunov exponent against the regular-orbit level ln(n)/n. */
export function runStandardMap(K: number, q0: number, p0: number, n = 2000, record = 1000): MapOrbit {
  const TWO = 2 * Math.PI; let q = q0, p = p0; const pts: number[] = []; let v1 = [1, 0], v2 = [0, 1], lsum = 0, sali = 1, gali = 1;
  for (let i = 0; i < n; i++) {
    const c = K * Math.cos(q), pn = p + K * Math.sin(q), qn = q + pn;
    const mv = (v: number[]) => // tangent map: dp' = K cos q dq + dp, dq' = dq + dp'
       { const dp = c * v[0] + v[1], dq = v[0] + dp; return [dq, dp]; };
    v1 = mv(v1); v2 = mv(v2);
    const n1 = Math.hypot(v1[0], v1[1]), n2 = Math.hypot(v2[0], v2[1]); lsum += Math.log(n1); v1 = [v1[0] / n1, v1[1] / n1]; v2 = [v2[0] / n2, v2[1] / n2];
    sali = Math.min(Math.hypot(v1[0] + v2[0], v1[1] + v2[1]), Math.hypot(v1[0] - v2[0], v1[1] - v2[1])); gali = Math.abs(v1[0] * v2[1] - v1[1] * v2[0]);
    q = ((qn % TWO) + TWO) % TWO; p = ((pn % TWO) + TWO) % TWO; if (i < record) pts.push(q, p);
  }
  const lyap = lsum / n;
  return { pts: Float64Array.from(pts), n: pts.length / 2, lyap, sali, gali2: gali, chaotic: n >= 200 ? (lyap > (4 * Math.log(n)) / n ? true : lyap < (2 * Math.log(n)) / n ? false : null) : null, time: n };
}

// ---------------------------------------------------------------- how much of the section is chaotic
export interface SweepPoint { E: number; fraction: number; chaotic: number; regular: number; unsure: number; total: number }
/** Fraction of a grid of section points that are chaotic at energy E (the share of the energy surface's section area that is chaotic, to the accuracy of the grid). */
export function chaoticFraction(s: FlowSystem, E: number, grid = 10, opts: OrbitOpts = {}, progress?: () => boolean): SweepPoint {
  const reg = sectionRegion(s, E, s.view, 80); let ch = 0, rg = 0, un = 0, tot = 0;
  if (!reg.bounds) return { E, fraction: NaN, chaotic: 0, regular: 0, unsure: 0, total: 0 };
  const [x0, x1, y0, y1] = reg.bounds; let cnt = 0;
  for (let j = 0; j < grid; j++) for (let i = 0; i < grid; i++) {
    const q = x0 + ((x1 - x0) * (i + 0.5)) / grid, p = y0 + ((y1 - y0) * (j + 0.5)) / grid, z = initialOnSection(s, E, q, p); if (!z) continue; cnt++;
    const r = runFlowOrbit(s, z, { h: 0.1, tMax: 1200, maxCross: 1e9, ...opts }); tot++; if (r.escaped) { un++; continue; } if (r.chaotic === true) ch++; else if (r.chaotic === false) rg++; else un++;
    if (progress && progress()) break;
  }
  void cnt; return { E, fraction: tot ? ch / (ch + rg + un) : NaN, chaotic: ch, regular: rg, unsure: un, total: tot };
}
export function mapChaoticFraction(K: number, grid = 24, n = 3000): SweepPoint {
  let ch = 0, rg = 0, un = 0; for (let j = 0; j < grid; j++) for (let i = 0; i < grid; i++) { const r = runStandardMap(K, ((i + 0.37) / grid) * 2 * Math.PI, ((j + 0.61) / grid) * 2 * Math.PI, n, 0); if (r.chaotic === true) ch++; else if (r.chaotic === false) rg++; else un++; }
  const tot = grid * grid; return { E: K, fraction: ch / tot, chaotic: ch, regular: rg, unsure: un, total: tot };
}
