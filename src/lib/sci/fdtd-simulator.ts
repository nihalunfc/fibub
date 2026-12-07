// Finite-difference time-domain (FDTD) electromagnetics, the basics people open Meep or Lumerical for.
//  - 1D: a layered dielectric stack with a Gaussian pulse, matched-layer (PML) or Mur boundaries, reflection and
//    transmission spectra from the FFT of the recorded fields, and the exact transfer-matrix result to compare.
//  - 2D TMz (Ez, Hx, Hy): shapes on a grid, convolutional PML, point / line / Gaussian-beam sources, a flux monitor.
// Units: the length unit is the vacuum wavelength lambda0 and c = 1, so frequency is in units of c / lambda0
// (f = 1 is wavelength 1) and time in lambda0 / c. Plain TypeScript, no DOM.

// ---------- exact result: transfer matrix at normal incidence ----------
export type Layer = { n: number; d: number }; // d in wavelengths of the unit
export type RT = { R: number; T: number };
/** Normal-incidence R and T of a lossless stack between an incident medium nIn and a substrate nSub, at frequency f (1/wavelength). */
export function tmm(layers: Layer[], nIn: number, nSub: number, f: number): RT {
  // characteristic matrix product, complex entries as [re, im]
  let m00 = [1, 0], m01 = [0, 0], m10 = [0, 0], m11 = [1, 0];
  const mul = (a: number[], b: number[]) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const add = (a: number[], b: number[]) => [a[0] + b[0], a[1] + b[1]];
  for (const L of layers) {
    const dl = 2 * Math.PI * L.n * L.d * f, c = Math.cos(dl), s = Math.sin(dl);
    const a00 = [c, 0], a01 = [0, s / L.n], a10 = [0, s * L.n], a11 = [c, 0];
    const n00 = add(mul(m00, a00), mul(m01, a10)), n01 = add(mul(m00, a01), mul(m01, a11));
    const n10 = add(mul(m10, a00), mul(m11, a10)), n11 = add(mul(m10, a01), mul(m11, a11));
    m00 = n00; m01 = n01; m10 = n10; m11 = n11;
  }
  const B = add(m00, mul(m01, [nSub, 0])), C = add(m10, mul(m11, [nSub, 0]));
  const den = [nIn * B[0] + C[0], nIn * B[1] + C[1]], dd = den[0] * den[0] + den[1] * den[1];
  const num = [nIn * B[0] - C[0], nIn * B[1] - C[1]];
  const R = (num[0] * num[0] + num[1] * num[1]) / dd, T = (4 * nIn * nSub) / dd;
  return { R, T };
}
/** Single interface, normal incidence: R = ((n1 - n2) / (n1 + n2))^2 */
export const fresnelR = (n1: number, n2: number) => ((n1 - n2) / (n1 + n2)) ** 2;

// ---------- 1D FDTD ----------
export type Spec1 = { nIn: number; nSub: number; layers: Layer[]; ppw: number; S: number; bc: 'pml' | 'mur'; fmin: number; fmax: number; nf: number; maxSteps?: number };
export type Result1 = {
  f: number[]; R: number[]; T: number[]; Rexact: number[]; Texact: number[]; incident: number[]; valid: boolean[];
  steps: number; dx: number; dt: number; cells: number; layerCells: number[]; eps: number[]; xStack: [number, number];
  frames: { step: number; ez: Float32Array }[]; maxErrR: number; maxErrT: number; maxSumDev: number; stable: boolean; clipped: boolean;
};
export function validate1(s: Spec1) {
  if (!(s.ppw >= 10 && s.ppw <= 400)) throw new Error('Use between 10 and 400 cells per wavelength.');
  if (!(s.S > 0 && s.S <= 1)) throw new Error('The Courant number must be above 0 and at most 1 in one dimension.');
  if (!(s.nIn >= 1 && s.nSub >= 1)) throw new Error('Refractive indices must be at least 1.');
  if (!s.layers.length) throw new Error('Add at least one layer.');
  if (s.layers.length > 60) throw new Error('Up to 60 layers.');
  for (const L of s.layers) { if (!(L.n >= 1 && L.n <= 20)) throw new Error('Each layer needs a refractive index between 1 and 20.'); if (!(L.d > 0 && L.d <= 20)) throw new Error('Each layer thickness must be above 0 and at most 20 wavelengths.'); }
  if (!(s.fmin > 0 && s.fmax > s.fmin)) throw new Error('The highest frequency must be above the lowest, and both above 0.');
  if (!(s.nf >= 10 && s.nf <= 1000)) throw new Error('Use between 10 and 1000 frequency points.');
}
function simulate1(s: Spec1, withStack: boolean, record: boolean) {
  const dx = 1 / s.ppw, S = s.S, npml = s.bc === 'pml' ? 24 : 0;
  const cellsOf = s.layers.map((L) => Math.max(1, Math.round(L.d / dx)));
  const Ls = withStack ? cellsOf.reduce((a, b) => a + b, 0) : 0;
  const srcI = npml + 4, monA = srcI + 12, stackStart = monA + 12, stackEnd = stackStart + Ls, monB = stackEnd + 12, N = monB + 24 + npml;
  const eps = new Float64Array(N + 1).fill(s.nIn * s.nIn);
  let pos = stackStart;
  if (withStack) { s.layers.forEach((L, k) => { for (let c = 0; c < cellsOf[k]; c++) eps[pos++] = L.n * L.n; }); }
  for (let i = withStack ? stackEnd : stackStart; i <= N; i++) eps[i] = (withStack ? s.nSub : s.nIn) ** 2;
  const sE = new Float64Array(N + 1), sH = new Float64Array(N + 1);
  if (npml) { const m = 3, smax = (-(m + 1) * Math.log(1e-7)) / (2 * npml * dx); for (let i = 0; i < npml; i++) { const d = (npml - i) / npml, dh = (npml - i - 0.5) / npml; for (const [a, dd] of [[i, d], [N - i, d]] as const) sE[a] = smax * Math.pow(dd, m); for (const [a, dd] of [[i, dh], [N - 1 - i, dh]] as const) sH[a] = smax * Math.pow(Math.max(dd, 0), m); } }
  const dt = S * dx, caE = new Float64Array(N + 1), cbE = new Float64Array(N + 1), caH = new Float64Array(N + 1), cbH = new Float64Array(N + 1);
  for (let i = 0; i <= N; i++) { const e = (sE[i] * dt) / 2, h = (sH[i] * dt) / 2; caE[i] = (1 - e) / (1 + e); cbE[i] = S / eps[i] / (1 + e); caH[i] = (1 - h) / (1 + h); cbH[i] = S / (1 + h); }
  const ez = new Float64Array(N + 1), hy = new Float64Array(N + 1);
  const f0 = 1, bw = 0.7, tau = 1 / (Math.PI * bw), t0 = 4 * tau;
  const maxSteps = s.maxSteps ?? 90000, A: number[] = [], B: number[] = [], frames: { step: number; ez: Float32Array }[] = [];
  const nIn = s.nIn;
  // Mur boundary state
  const kL = (S / nIn - 1) / (S / nIn + 1), nOut = withStack ? s.nSub : nIn, kR = (S / nOut - 1) / (S / nOut + 1);
  let peak = 0, stable = true, step = 0, quiet = 0, frameEvery = 40;
  for (step = 0; step < maxSteps; step++) {
    const t = step * dt;
    for (let i = 0; i < N; i++) hy[i] = caH[i] * hy[i] + cbH[i] * (ez[i + 1] - ez[i]);
    const e0 = ez[0], e1old = ez[1], eNm1 = ez[N - 1], eN = ez[N];
    for (let i = 1; i < N; i++) ez[i] = caE[i] * ez[i] + cbE[i] * (hy[i] - hy[i - 1]);
    if (!npml) { ez[0] = e1old + kL * (ez[1] - e0); ez[N] = eNm1 + kR * (ez[N - 1] - eN); }
    ez[srcI] += Math.exp(-(((t - t0) / tau) ** 2)) * Math.cos(2 * Math.PI * f0 * (t - t0));
    if (record) { A.push(ez[monA]); B.push(ez[monB]); }
    const a = Math.abs(ez[monA]) + Math.abs(ez[monB]);
    if (!Number.isFinite(a) || a > 1e6) { stable = false; break; }
    peak = Math.max(peak, a);
    if (withStack && record && step % frameEvery === 0 && frames.length < 160) frames.push({ step, ez: Float32Array.from(ez) });
    if (t > 2 * t0) { let m = 0; for (let i = 0; i <= N; i++) m = Math.max(m, Math.abs(ez[i])); quiet = m < 1e-7 * Math.max(peak, 1e-30) ? quiet + 1 : 0; if (quiet > 50) break; }
  }
  return { A, B, steps: step, N, dt, dx, cellsOf, eps: Array.from(eps), stackStart, stackEnd, stable, frames, clipped: step >= maxSteps };
}
function dft(x: number[], dt: number, freqs: number[]): { re: number[]; im: number[] } {
  const re: number[] = [], im: number[] = [];
  for (const f of freqs) { const w = 2 * Math.PI * f * dt; let cr = 0, ci = 0; const dc = Math.cos(w), ds = Math.sin(w); let c = 1, s = 0; for (let n = 0; n < x.length; n++) { cr += x[n] * c; ci -= x[n] * s; const nc = c * dc - s * ds; s = s * dc + c * ds; c = nc; } re.push(cr); im.push(ci); }
  return { re, im };
}
export function run1d(spec: Spec1): Result1 {
  validate1(spec);
  const freqs = Array.from({ length: spec.nf }, (_, i) => spec.fmin + ((spec.fmax - spec.fmin) * i) / (spec.nf - 1));
  const ref = simulate1(spec, false, true), tot = simulate1(spec, true, true);
  const dt = tot.dt, rA = dft(ref.A, dt, freqs), rB = dft(ref.B, dt, freqs), tA = dft(tot.A, dt, freqs), tB = dft(tot.B, dt, freqs);
  const R: number[] = [], T: number[] = [], inc: number[] = [], valid: boolean[] = [], Re: number[] = [], Te: number[] = [];
  const dEff = tot.cellsOf.map((c) => c * tot.dx), layersEff = spec.layers.map((L, k) => ({ n: L.n, d: dEff[k] }));
  let maxPow = 0; for (let i = 0; i < freqs.length; i++) maxPow = Math.max(maxPow, rA.re[i] ** 2 + rA.im[i] ** 2);
  let mR = 0, mT = 0, mS = 0;
  freqs.forEach((f, i) => {
    const pin = rA.re[i] ** 2 + rA.im[i] ** 2, pB = rB.re[i] ** 2 + rB.im[i] ** 2;
    const rr = (tA.re[i] - rA.re[i]) ** 2 + (tA.im[i] - rA.im[i]) ** 2, tt = tB.re[i] ** 2 + tB.im[i] ** 2;
    const ok = pin > 1e-3 * maxPow;
    valid.push(ok); inc.push(Math.sqrt(pin / (maxPow || 1)));
    R.push(ok ? rr / pin : NaN); T.push(ok ? ((spec.nSub / spec.nIn) * tt) / pB : NaN);
    const ex = tmm(layersEff, spec.nIn, spec.nSub, f); Re.push(ex.R); Te.push(ex.T);
    if (ok) { mR = Math.max(mR, Math.abs(R[i] - ex.R)); mT = Math.max(mT, Math.abs(T[i] - ex.T)); mS = Math.max(mS, Math.abs(R[i] + T[i] - 1)); }
  });
  return { f: freqs, R, T, Rexact: Re, Texact: Te, incident: inc, valid, steps: tot.steps, dx: tot.dx, dt, cells: tot.N + 1, layerCells: tot.cellsOf, eps: tot.eps, xStack: [tot.stackStart, tot.stackEnd], frames: tot.frames, maxErrR: mR, maxErrT: mT, maxSumDev: mS, stable: tot.stable && ref.stable, clipped: tot.clipped };
}

// ---------- 2D scene ----------
export type Material = number | 'metal';
export type Shape = { kind: string; n: Material; p: Record<string, number>; line: number };
const KEYS: Record<string, string[]> = {
  rect: ['x', 'y', 'w', 'h'], circle: ['x', 'y', 'r'], slab: ['x', 'w'], doubleslit: ['x', 'w', 'd', 'a'], wire: ['x1', 'y1', 'x2', 'y2', 'w'],
  tri: ['x1', 'y1', 'x2', 'y2', 'x3', 'y3'], crystal: ['x', 'y', 'r', 'a', 'cols', 'rows'], lens: ['x', 'y', 'h', 't'],
};
export const SHAPE_HELP: Record<string, string> = {
  rect: 'rect n=2 x=5 y=4 w=2 h=1: a rectangle centred at (x, y)', circle: 'circle n=1.5 x=5 y=4 r=1: a disk', slab: 'slab n=2 x=6 w=1: a full-height slab of thickness w centred at x',
  doubleslit: 'doubleslit x=4 w=0.2 d=1.5 a=0.3 [y=…]: a metal wall with two slits d apart, each a wide', wire: 'wire n=3 x1=… y1=… x2=… y2=… w=0.4: a straight guide of width w (chain several to bend it)',
  tri: 'tri n=1.5 x1= y1= x2= y2= x3= y3=: a triangle (a prism)', crystal: 'crystal n=3.4 x=… y=… r=0.2 a=0.6 cols=8 rows=8: a square lattice of rods with spacing a',
  lens: 'lens n=1.6 x=4 y=3 h=3 t=0.8: a biconvex lens of height h and centre thickness t',
};
/** Read a scene: one shape per line, "kind n=1.5 x=3 y=2 ...". n is a number (refractive index) or "metal" (a perfect conductor). */
export function parseScene(text: string): Shape[] {
  const out: Shape[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const s = raw.replace(/#.*$/, '').trim(); if (!s) return;
    const [kind, ...rest] = s.split(/\s+/);
    const k = kind.toLowerCase();
    if (k === 'metal' || !KEYS[k]) throw new Error(`Line ${i + 1}: "${kind}" is not a shape. Use ${Object.keys(KEYS).join(', ')}.`);
    const kv: Record<string, string> = {};
    for (const t of rest) { const m = /^([a-z0-9]+)=(.+)$/i.exec(t); if (!m) throw new Error(`Line ${i + 1}: "${t}" should look like x=3.`); kv[m[1].toLowerCase()] = m[2]; }
    let n: Material = 1;
    const nv = kv.n ?? (k === 'doubleslit' ? 'metal' : undefined);
    if (nv === undefined) throw new Error(`Line ${i + 1}: add n=1.5 (a refractive index) or n=metal.`);
    if (nv.toLowerCase() === 'metal') n = 'metal'; else { n = Number(nv); if (!(n >= 1 && n <= 30)) throw new Error(`Line ${i + 1}: n must be a number from 1 to 30, or metal.`); }
    const p: Record<string, number> = {};
    for (const key of KEYS[k]) { const v = Number(kv[key]); if (kv[key] === undefined || !Number.isFinite(v)) throw new Error(`Line ${i + 1}: ${k} needs ${key}=… (see ${SHAPE_HELP[k].split(':')[0]}).`); p[key] = v; }
    if (kv.y !== undefined && k === 'doubleslit') p.y = Number(kv.y);
    for (const key of ['w', 'h', 'r', 'a', 't']) if (key in p && !(p[key] > 0)) throw new Error(`Line ${i + 1}: ${key} must be above 0.`);
    out.push({ kind: k, n, p, line: i + 1 });
  });
  if (out.length > 200) throw new Error('Up to 200 shapes.');
  return out;
}
function inShape(s: Shape, x: number, y: number, H: number): boolean {
  const p = s.p;
  switch (s.kind) {
    case 'rect': return Math.abs(x - p.x) <= p.w / 2 && Math.abs(y - p.y) <= p.h / 2;
    case 'circle': return (x - p.x) ** 2 + (y - p.y) ** 2 <= p.r ** 2;
    case 'slab': return Math.abs(x - p.x) <= p.w / 2;
    case 'doubleslit': { if (Math.abs(x - p.x) > p.w / 2) return false; const yc = p.y ?? H / 2; return !(Math.abs(y - (yc + p.d / 2)) <= p.a / 2 || Math.abs(y - (yc - p.d / 2)) <= p.a / 2); }
    case 'wire': { const dx = p.x2 - p.x1, dy = p.y2 - p.y1, L2 = dx * dx + dy * dy; let t = L2 ? ((x - p.x1) * dx + (y - p.y1) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t)); return (x - (p.x1 + t * dx)) ** 2 + (y - (p.y1 + t * dy)) ** 2 <= (p.w / 2) ** 2; }
    case 'tri': { const sg = (ax: number, ay: number, bx: number, by: number) => (x - bx) * (ay - by) - (ax - bx) * (y - by); const d1 = sg(p.x1, p.y1, p.x2, p.y2), d2 = sg(p.x2, p.y2, p.x3, p.y3), d3 = sg(p.x3, p.y3, p.x1, p.y1); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); }
    case 'crystal': { const c = Math.round((x - p.x) / p.a + (p.cols - 1) / 2), r = Math.round((y - p.y) / p.a + (p.rows - 1) / 2); if (c < 0 || r < 0 || c >= p.cols || r >= p.rows) return false; const cx = p.x + (c - (p.cols - 1) / 2) * p.a, cy = p.y + (r - (p.rows - 1) / 2) * p.a; return (x - cx) ** 2 + (y - cy) ** 2 <= p.r ** 2; }
    case 'lens': { const R = ((p.h / 2) ** 2 + (p.t / 2) ** 2) / p.t, off = R - p.t / 2; return (x - (p.x - off)) ** 2 + (y - p.y) ** 2 <= R * R && (x - (p.x + off)) ** 2 + (y - p.y) ** 2 <= R * R; }
  }
  return false;
}
/** Relative permittivity on the grid (index j * nx + i, y up) and a mask of perfect-conductor cells. */
export function rasterize(shapes: Shape[], nx: number, ny: number, dx: number) {
  const eps = new Float64Array(nx * ny).fill(1), metal = new Uint8Array(nx * ny), H = ny * dx;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * dx, y = j * dx;
    for (const s of shapes) if (inShape(s, x, y, H)) { if (s.n === 'metal') { metal[j * nx + i] = 1; eps[j * nx + i] = 1; } else { metal[j * nx + i] = 0; eps[j * nx + i] = s.n * s.n; } }
  }
  return { eps, metal };
}

// ---------- 2D FDTD (TMz) with CPML ----------
export type Source2 = { kind: 'point' | 'line' | 'beam'; x: number; y: number; length: number; f0: number; cw: boolean; bw: number };
export type Monitor2 = { x: number; y0: number; y1: number; fmin: number; fmax: number; nf: number };
export type Opts2 = { nx: number; ny: number; ppw: number; S: number; npml: number; eps: Float64Array; metal: Uint8Array; source: Source2; monitor?: Monitor2 };
export class Sim2D {
  nx: number; ny: number; dx: number; dt: number; S: number; npml: number; steps = 0; t = 0;
  ez: Float64Array; hx: Float64Array; hy: Float64Array; avg: Float64Array; avgN = 0;
  src: Source2; mon?: Monitor2;
  flux = 0; fluxN = 0; fluxAcc = 0; peak = 0; unstable = false;
  monFreqs: number[] = []; private mEr: Float64Array = new Float64Array(0); private mEi = new Float64Array(0); private mHr = new Float64Array(0); private mHi = new Float64Array(0);
  private cb: Float64Array; private ca: Float64Array;
  private bxE: Float64Array; private axE: Float64Array; private bxH: Float64Array; private axH: Float64Array; private byE: Float64Array; private ayE: Float64Array; private byH: Float64Array; private ayH: Float64Array;
  private pHyx: Float64Array; private pHxy: Float64Array; private pEzx: Float64Array; private pEzy: Float64Array;
  private metal: Uint8Array; private jlo = 0; private jhi = 0; private i0 = 0; private i0m = 0; private mj0 = 0; private mj1 = 0;
  constructor(o: Opts2) {
    const { nx, ny } = o; if (nx < 20 || ny < 20 || nx > 400 || ny > 400) throw new Error('The grid must be between 20 and 400 cells each way.');
    if (!(o.S > 0 && o.S <= Math.SQRT1_2 + 1e-9)) throw new Error('In two dimensions the Courant number must be at most 1/√2 = 0.707 or the simulation blows up.');
    this.nx = nx; this.ny = ny; this.dx = 1 / o.ppw; this.S = o.S; this.dt = o.S * this.dx; this.npml = o.npml; this.src = o.source; this.mon = o.monitor; this.metal = o.metal;
    const N = nx * ny; this.ez = new Float64Array(N); this.hx = new Float64Array(N); this.hy = new Float64Array(N); this.avg = new Float64Array(N);
    this.ca = new Float64Array(N); this.cb = new Float64Array(N);
    for (let k = 0; k < N; k++) { this.ca[k] = 1; this.cb[k] = o.metal[k] ? 0 : o.S / o.eps[k]; if (o.metal[k]) this.ca[k] = 0; }
    this.pHyx = new Float64Array(N); this.pHxy = new Float64Array(N); this.pEzx = new Float64Array(N); this.pEzy = new Float64Array(N);
    const prof = (n: number, half: boolean) => { // b and a per index along one axis
      const b = new Float64Array(n).fill(1), a = new Float64Array(n), m = 3, np = o.npml, smax = (0.8 * (m + 1)) / this.dx, amax = 0.2;
      if (np > 0) for (let i = 0; i < n; i++) { const u = i + (half ? 0.5 : 0), dist = Math.max(np - u, u - (n - 1 - np), 0); const d = Math.min(1, dist / np); if (d <= 0) continue; const sg = smax * Math.pow(d, m), al = amax * (1 - d); b[i] = Math.exp(-(sg + al) * this.dt); a[i] = (sg * (b[i] - 1)) / (sg + al); }
      return [b, a] as const;
    };
    [this.bxE, this.axE] = prof(nx, false); [this.bxH, this.axH] = prof(nx, true); [this.byE, this.ayE] = prof(ny, false); [this.byH, this.ayH] = prof(ny, true);
    const s = o.source, dx = this.dx;
    this.i0 = Math.max(1, Math.min(nx - 2, Math.round(s.x / dx)));
    const jc = Math.round(s.y / dx), half = Math.round(s.length / 2 / dx);
    this.jlo = Math.max(1, jc - half); this.jhi = Math.min(ny - 2, jc + half);
    if (o.monitor) {
      const m = o.monitor; this.i0m = Math.max(1, Math.min(nx - 2, Math.round(m.x / dx))); this.mj0 = Math.max(1, Math.round(m.y0 / dx)); this.mj1 = Math.min(ny - 2, Math.round(m.y1 / dx));
      this.monFreqs = Array.from({ length: m.nf }, (_, i) => m.fmin + ((m.fmax - m.fmin) * i) / Math.max(1, m.nf - 1));
      const np = (this.mj1 - this.mj0 + 1) * m.nf; this.mEr = new Float64Array(np); this.mEi = new Float64Array(np); this.mHr = new Float64Array(np); this.mHi = new Float64Array(np);
    }
  }
  private amp(t: number): number {
    const s = this.src;
    if (s.cw) { const ramp = Math.min(1, t * s.f0 / 3); return Math.sin(2 * Math.PI * s.f0 * t) * Math.sin((Math.PI / 2) * ramp) ** 2; }
    const tau = 1 / (Math.PI * s.bw), t0 = 4 * tau;
    return Math.exp(-(((t - t0) / tau) ** 2)) * Math.cos(2 * Math.PI * s.f0 * (t - t0));
  }
  step(count = 1) {
    const { nx, ny, S } = this, ez = this.ez, hx = this.hx, hy = this.hy;
    for (let c = 0; c < count; c++) {
      // magnetic fields
      for (let j = 0; j < ny - 1; j++) { const r = j * nx; for (let i = 0; i < nx; i++) hx[r + i] -= S * (ez[r + nx + i] - ez[r + i]); }
      for (let j = 0; j < ny; j++) { const r = j * nx; for (let i = 0; i < nx - 1; i++) hy[r + i] += S * (ez[r + i + 1] - ez[r + i]); }
      const np = this.npml;
      if (np > 0) {
        for (let j = 0; j < ny - 1; j++) { const r = j * nx, b = this.byH[j], a = this.ayH[j]; if (a === 0) continue; for (let i = 0; i < nx; i++) { const k = r + i; this.pHxy[k] = b * this.pHxy[k] + a * (ez[k + nx] - ez[k]); hx[k] -= S * this.pHxy[k]; } }
        for (let j = 0; j < ny; j++) { const r = j * nx; for (let i = 0; i < np; i++) this.cpHy(r + i, i); for (let i = nx - 1 - np; i < nx - 1; i++) this.cpHy(r + i, i); }
      }
      // electric field
      for (let j = 1; j < ny; j++) { const r = j * nx; for (let i = 1; i < nx; i++) { const k = r + i; ez[k] = this.ca[k] * ez[k] + this.cb[k] * ((hy[k] - hy[k - 1]) - (hx[k] - hx[k - nx])); } }
      if (np > 0) {
        for (let j = 1; j < ny; j++) { const r = j * nx; for (let i = 1; i < nx; i++) { const ax = this.axE[i], ay = this.ayE[j]; if (ax === 0 && ay === 0) continue; const k = r + i; let add = 0; if (ax !== 0) { this.pEzx[k] = this.bxE[i] * this.pEzx[k] + ax * (hy[k] - hy[k - 1]); add += this.pEzx[k]; } if (ay !== 0) { this.pEzy[k] = this.byE[j] * this.pEzy[k] + ay * (hx[k] - hx[k - nx]); add -= this.pEzy[k]; } ez[k] += this.cb[k] * add; } }
      }
      // source
      const sv = this.amp(this.t), s = this.src;
      if (s.kind === 'point') { const k = Math.round(s.y / this.dx) * nx + this.i0; ez[k] += sv; }
      else { const w = s.length / 2; for (let j = this.jlo; j <= this.jhi; j++) { let g = 1; if (s.kind === 'beam') { const y = (j * this.dx - s.y) / (w / 1.8); g = Math.exp(-y * y); } ez[j * nx + this.i0] += sv * g; } }
      this.t += this.dt; this.steps++;
      // averages and monitor
      if (this.t > 6 / Math.max(this.src.f0, 0.2)) { for (let k = 0; k < ez.length; k++) this.avg[k] += ez[k] * ez[k]; this.avgN++; }
      if (this.mon) this.record();
    }
    let pk = 0; for (let k = 0; k < ez.length; k += 7) pk = Math.max(pk, Math.abs(ez[k]));
    this.peak = pk; if (!Number.isFinite(pk) || pk > 1e8) this.unstable = true;
  }
  private cpHy(k: number, i: number) { const a = this.axH[i]; if (a === 0) return; this.pHyx[k] = this.bxH[i] * this.pHyx[k] + a * (this.ez[k + 1] - this.ez[k]); this.hy[k] += this.S * this.pHyx[k]; }
  private record() {
    const m = this.mon!, nf = m.nf, n = this.nx, i = this.i0m, tE = this.t, tH = this.t - this.dt / 2;
    const cE = new Float64Array(nf), sE = new Float64Array(nf), cH = new Float64Array(nf), sH = new Float64Array(nf);
    for (let q = 0; q < nf; q++) { const w = 2 * Math.PI * this.monFreqs[q]; cE[q] = Math.cos(w * tE); sE[q] = Math.sin(w * tE); cH[q] = Math.cos(w * tH); sH[q] = Math.sin(w * tH); }
    let sx = 0;
    for (let j = this.mj0; j <= this.mj1; j++) {
      const e = this.ez[j * n + i], h = this.hy[j * n + i], base = (j - this.mj0) * nf; sx += -e * h;
      for (let q = 0; q < nf; q++) { this.mEr[base + q] += e * cE[q]; this.mEi[base + q] -= e * sE[q]; this.mHr[base + q] += h * cH[q]; this.mHi[base + q] -= h * sH[q]; }
    }
    this.fluxAcc += sx * this.dx; this.fluxN++; this.flux = this.fluxAcc / this.fluxN;
  }
  /** Flux through the monitor line at each frequency (up to a constant that cancels when two runs are divided): integral of Re(-E conj(H)) dy. */
  fluxSpectrum(): number[] {
    const m = this.mon; if (!m) return [];
    const out = new Array(m.nf).fill(0);
    for (let j = 0; j <= this.mj1 - this.mj0; j++) for (let q = 0; q < m.nf; q++) { const k = j * m.nf + q; out[q] += -(this.mEr[k] * this.mHr[k] + this.mEi[k] * this.mHi[k]) * this.dx * this.dt * this.dt; }
    return out;
  }
  /** Sum of Ez^2 + Hx^2 + Hy^2 over the grid: used to see that a pulse has left the box. */
  energy(): number { let s = 0; for (let k = 0; k < this.ez.length; k++) s += this.ez[k] ** 2 + this.hx[k] ** 2 + this.hy[k] ** 2; return s; }
  resetAverage() { this.avg.fill(0); this.avgN = 0; this.fluxAcc = 0; this.fluxN = 0; this.flux = 0; }
}
