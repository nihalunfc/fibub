// Vlasov solver: 1D-1V Vlasov-Poisson for electrons with a fixed neutralising ion background, in plasma units
// (omega_p = 1 for the total density, lengths in thermal Debye lengths if the thermal speed is 1, f normalised so that mean density = 1).
// Strang splitting (half step in x, full step in v, half step in x) with semi-Lagrangian Lagrange interpolation, Poisson by FFT.
// Pure TypeScript, no DOM.
import { fft, isPow2, theoryRoots, type Species } from './pic-simulator.ts';
export { fitRate, isPow2 } from './pic-simulator.ts';

export type Comp = { frac: number; u: number; vt: number }; // a Maxwellian: fraction of the density, drift speed, thermal speed
export type VCfg = { k: number; alpha: number; comps: Comp[]; Nx: number; Nv: number; vmax: number; dt: number; order: 1 | 3 | 5 };
export type Hist = { t: number[]; wE: number[]; wK: number[]; wTot: number[]; mass: number[]; mom: number[]; l2: number[]; ent: number[]; e1r: number[]; e1i: number[]; e2: number[]; e3: number[]; fmin: number[] };

/** Check a setup and return a plain message, or '' if it is fine. */
export function validate(c: VCfg): string {
  if (!(c.k > 0)) return 'The wave number k must be above 0.';
  if (!Number.isFinite(c.alpha) || Math.abs(c.alpha) >= 1) return 'The perturbation size must be between -1 and 1 (the density must stay positive).';
  if (!isPow2(c.Nx) || c.Nx < 8 || c.Nx > 512) return 'Use 8 to 512 grid points in x, a power of 2.';
  if (!(c.Nv >= 16 && c.Nv <= 1024)) return 'Use 16 to 1024 grid points in v.';
  if (!(c.vmax > 0)) return 'The velocity box half-width must be above 0.';
  if (!(c.dt > 0 && c.dt <= 1)) return 'The time step must be above 0 and at most 1 (in 1/omega_p).';
  if (!c.comps.length || c.comps.some((m) => !(m.frac >= 0) || !(m.vt > 0) || !Number.isFinite(m.u))) return 'Each Maxwellian needs a fraction of 0 or more, a thermal speed above 0 and a drift speed.';
  if (!(c.comps.reduce((a, m) => a + m.frac, 0) > 0)) return 'At least one Maxwellian needs a fraction above 0.';
  const reach = Math.max(...c.comps.filter((m) => m.frac > 0).map((m) => Math.abs(m.u) + 4 * m.vt));
  if (reach > c.vmax * 1.0001) return `The velocity box (±${c.vmax}) is too small for the beams: they reach about ±${(+reach.toPrecision(3))}. Raise v max.`;
  return '';
}
/** Grid, recurrence time and other things worth a warning. */
export function warnings(c: VCfg, tEnd: number): string[] {
  const w: string[] = [], dv = (2 * c.vmax) / c.Nv, L = (2 * Math.PI) / c.k, rec = (2 * Math.PI) / (c.k * dv);
  if (tEnd > rec) w.push(`The run is longer than the recurrence time 2π/(k Δv) = ${+rec.toPrecision(3)}: the grid in v is too coarse, so the free-streaming signal comes back and the damping looks like it reverses. Use more v points or a shorter run.`);
  const dx = L / c.Nx; if (c.vmax * c.dt > 4 * dx) w.push('The fastest particles cross more than 4 cells per step; the scheme still works but is less accurate. Use a smaller time step.');
  return w;
}

function lagW(t: number, m: number): Float64Array { // weights for offsets -m+1..m at fractional position t in [0,1)
  const n = 2 * m, w = new Float64Array(n);
  for (let a = 0; a < n; a++) { let v = 1; const ao = a - m + 1; for (let b = 0; b < n; b++) if (b !== a) { const bo = b - m + 1; v *= (t - bo) / (ao - bo); } w[a] = v; }
  return w;
}

export class Vlasov {
  cfg: VCfg; L: number; dx: number; dv: number; x: Float64Array; v: Float64Array; f: Float64Array; E: Float64Array; t = 0; n0 = 1; hist: Hist;
  private tmp: Float64Array; private m: number; private nbar = 1;
  constructor(cfg: VCfg) {
    this.cfg = cfg; const { Nx, Nv, vmax, k, alpha } = cfg; this.L = (2 * Math.PI) / k; this.dx = this.L / Nx; this.dv = (2 * vmax) / Nv;
    this.x = Float64Array.from({ length: Nx }, (_, i) => i * this.dx); this.v = Float64Array.from({ length: Nv }, (_, j) => -vmax + (j + 0.5) * this.dv);
    this.f = new Float64Array(Nx * Nv); this.tmp = new Float64Array(Math.max(Nx, Nv) + 16); this.m = cfg.order === 1 ? 1 : cfg.order === 3 ? 2 : 3;
    const tot = cfg.comps.reduce((a, c) => a + c.frac, 0), f0 = new Float64Array(Nv);
    for (let j = 0; j < Nv; j++) for (const c of cfg.comps) f0[j] += (c.frac / tot) * Math.exp(-0.5 * ((this.v[j] - c.u) / c.vt) ** 2) / (c.vt * Math.sqrt(2 * Math.PI));
    for (let j = 0; j < Nv; j++) for (let i = 0; i < Nx; i++) this.f[j * Nx + i] = f0[j] * (1 + alpha * Math.cos(k * this.x[i]));
    let s = 0; for (let j = 0; j < Nv; j++) for (let i = 0; i < Nx; i++) s += this.f[j * Nx + i]; this.nbar = (s * this.dv) / Nx; // keeps the box neutral on a truncated v grid
    this.E = new Float64Array(Nx); this.poisson();
    this.hist = { t: [], wE: [], wK: [], wTot: [], mass: [], mom: [], l2: [], ent: [], e1r: [], e1i: [], e2: [], e3: [], fmin: [] }; this.record();
  }
  /** Electron density n(x) = integral of f dv. */
  density(): Float64Array { const { Nx, Nv } = this.cfg, n = new Float64Array(Nx); for (let j = 0; j < Nv; j++) for (let i = 0; i < Nx; i++) n[i] += this.f[j * Nx + i]; for (let i = 0; i < Nx; i++) n[i] *= this.dv; return n; }
  private poisson() {
    const { Nx } = this.cfg, n = this.density(), re = new Float64Array(Nx), im = new Float64Array(Nx);
    for (let i = 0; i < Nx; i++) re[i] = this.nbar - n[i]; // rho = n_ion - n_e
    fft(re, im); re[0] = 0; im[0] = 0;
    for (let q = 1; q < Nx; q++) { const kk = (2 * Math.PI * (q <= Nx / 2 ? q : q - Nx)) / this.L; if (q === Nx / 2) { re[q] = 0; im[q] = 0; continue; } const a = re[q], b = im[q]; re[q] = b / kk; im[q] = -a / kk; } // E_k = rho_k / (i k)
    fft(re, im, true); this.E.set(re);
  }
  private shiftRow(buf: Float64Array, off: number, stride: number, n: number, s: number, periodic: boolean) {
    // new[i] = old(i - s), old accessed as buf[off + idx*stride]; uses this.tmp as scratch
    const m = this.m, tmp = this.tmp, y0 = Math.floor(-s), t = -s - y0, w = lagW(t, m);
    for (let i = 0; i < n; i++) {
      let acc = 0; const base = i + y0;
      for (let a = 0; a < 2 * m; a++) {
        let idx = base + a - m + 1;
        if (periodic) { idx %= n; if (idx < 0) idx += n; } else if (idx < 0 || idx >= n) continue;
        acc += w[a] * buf[off + idx * stride];
      }
      tmp[i] = acc;
    }
    for (let i = 0; i < n; i++) buf[off + i * stride] = tmp[i];
  }
  private advX(dt: number) { const { Nx, Nv } = this.cfg; for (let j = 0; j < Nv; j++) this.shiftRow(this.f, j * Nx, 1, Nx, (this.v[j] * dt) / this.dx, true); }
  private advV(dt: number) { const { Nx, Nv } = this.cfg; for (let i = 0; i < Nx; i++) this.shiftRow(this.f, i, Nx, Nv, (-this.E[i] * dt) / this.dv, false); }
  step() {
    const dt = this.cfg.dt; this.advX(dt / 2); this.poisson(); this.advV(dt); this.advX(dt / 2); this.poisson(); this.t += dt; this.record();
  }
  record() {
    const { Nx, Nv } = this.cfg, h = this.hist, dxv = this.dx * this.dv;
    let mass = 0, mom = 0, ke = 0, l2 = 0, ent = 0, fmin = Infinity;
    for (let j = 0; j < Nv; j++) { const v = this.v[j]; let s = 0, s2 = 0, se = 0; for (let i = 0; i < Nx; i++) { const f = this.f[j * Nx + i]; s += f; s2 += f * f; if (f > 0) se -= f * Math.log(f); if (f < fmin) fmin = f; } mass += s; mom += v * s; ke += 0.5 * v * v * s; l2 += s2; ent += se; }
    let we = 0; for (let i = 0; i < Nx; i++) we += 0.5 * this.E[i] * this.E[i];
    const re = Float64Array.from(this.E), im = new Float64Array(Nx); fft(re, im);
    const amp = (q: number) => (2 / Nx) * Math.hypot(re[q], im[q]);
    h.t.push(this.t); h.wE.push(we * this.dx); h.wK.push(ke * dxv); h.wTot.push(we * this.dx + ke * dxv); h.mass.push(mass * dxv); h.mom.push(mom * dxv); h.l2.push(l2 * dxv); h.ent.push(ent * dxv); h.e1r.push((2 / Nx) * re[1]); h.e1i.push((2 / Nx) * im[1]); h.e2.push(amp(2)); h.e3.push(amp(3)); h.fmin.push(fmin);
  }
  /** f averaged over x, as a function of v. */
  fv(): Float64Array { const { Nx, Nv } = this.cfg, o = new Float64Array(Nv); for (let j = 0; j < Nv; j++) { let s = 0; for (let i = 0; i < Nx; i++) s += this.f[j * Nx + i]; o[j] = s / Nx; } return o; }
}

/** Linear theory of the Maxwellian mixture for the box mode k: roots of D(k, w) = 0, most unstable (or least damped) first. */
export function theory(cfg: Pick<VCfg, 'k' | 'comps'>, guess?: [number, number][]) {
  const tot = cfg.comps.reduce((a, c) => a + c.frac, 0), sp: Species[] = cfg.comps.filter((c) => c.frac > 0).map((c) => ({ q: -1, m: 1, n: c.frac / tot, vth: c.vt, v0: c.u, N: 0 }));
  return theoryRoots(sp, cfg.k, guess ?? []);
}
/** Pick the mode people mean: the fastest-growing root if any, else the least-damped root with the highest frequency among the weakly damped ones (Langmuir). */
export function mainRoot(roots: { wr: number; gamma: number }[]): { wr: number; gamma: number } | null {
  if (!roots.length) return null; const gr = roots.filter((r) => r.gamma > 1e-6); if (gr.length) return gr[0];
  const pos = roots.filter((r) => r.wr > 1e-3); return pos.length ? pos.sort((a, b) => b.gamma - a.gamma)[0] : roots[0];
}

export type Preset = { id: string; name: string; note: string; cfg: VCfg; tEnd: number };
const M = (frac: number, u: number, vt: number): Comp => ({ frac, u, vt });
export const PRESETS: Preset[] = [
  { id: 'landau', name: 'Landau damping, k = 0.5', note: 'A small ripple in a Maxwellian plasma dies away without any collisions: the classic Landau result, rate 0.1533 per plasma period.', cfg: { k: 0.5, alpha: 0.01, comps: [M(1, 0, 1)], Nx: 32, Nv: 256, vmax: 8, dt: 0.1, order: 3 }, tEnd: 40 },
  { id: 'landau-strong', name: 'Strong Landau damping, amplitude 0.5', note: 'A big ripple (50%) is damped faster at first, then the particles trapped in the wave make the field oscillate and grow again: beyond linear theory.', cfg: { k: 0.5, alpha: 0.5, comps: [M(1, 0, 1)], Nx: 64, Nv: 256, vmax: 8, dt: 0.1, order: 3 }, tEnd: 40 },
  { id: 'landau-k1', name: 'Landau damping, k = 1', note: 'A shorter wave is damped much faster (the wave speed is nearer the thermal speed): rate 0.5.', cfg: { k: 1, alpha: 0.01, comps: [M(1, 0, 1)], Nx: 32, Nv: 256, vmax: 8, dt: 0.1, order: 3 }, tEnd: 20 },
  { id: 'two-stream', name: 'Two-stream instability', note: 'Two equal beams moving at ±3 thermal speeds: the field grows exponentially, then traps particles and the phase space rolls up into a vortex.', cfg: { k: 0.2, alpha: 0.001, comps: [M(0.5, 3, 1), M(0.5, -3, 1)], Nx: 64, Nv: 256, vmax: 9, dt: 0.1, order: 3 }, tEnd: 60 },
  { id: 'bump', name: 'Bump-on-tail', note: 'A small fast beam (10% of the electrons at 4.5 thermal speeds) feeds a growing plasma wave until it flattens the bump.', cfg: { k: 0.3, alpha: 0.001, comps: [M(0.9, 0, 1), M(0.1, 4.5, 0.5)], Nx: 64, Nv: 256, vmax: 9, dt: 0.1, order: 3 }, tEnd: 80 },
];
/** Exponential growth rate of the mode amplitude by a straight-line fit of ln|E_k| (automatic window: from 3 times the early minimum to a tenth of the peak). */
export function fitGrowth(t: number[], re: number[], im: number[], lo?: number, hi?: number): { gamma: number; t0: number; t1: number; n: number; r2: number } | null {
  const a = t.map((_, i) => Math.hypot(re[i], im[i])), n = t.length; if (n < 8) return null;
  let i0 = 0, i1 = n - 1;
  if (lo === undefined && hi === undefined) {
    let imax = 0; for (let i = 0; i < n; i++) if (a[i] > a[imax]) imax = i;
    let imin = 0; for (let i = 0; i <= imax; i++) if (a[i] < a[imin]) imin = i;
    i1 = imax; while (i1 > imin && a[i1] > a[imax] / 10) i1--; i0 = imin; while (i0 < i1 && a[i0] < 3 * a[imin]) i0++;
  } else { i0 = t.findIndex((x) => x >= (lo ?? -Infinity)); i1 = n - 1; while (i1 > 0 && t[i1] > (hi ?? Infinity)) i1--; }
  if (i0 < 0 || i1 - i0 < 4) return null;
  let sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0, N = 0;
  for (let i = i0; i <= i1; i++) { if (!(a[i] > 0)) continue; const x = t[i], y = Math.log(a[i]); sx += x; sy += y; sxx += x * x; sxy += x * y; syy += y * y; N++; }
  const den = N * sxx - sx * sx; if (N < 5 || !(den > 0)) return null;
  const slope = (N * sxy - sx * sy) / den, r2 = ((N * sxy - sx * sy) ** 2) / (den * (N * syy - sy * sy) || 1);
  return { gamma: slope, t0: t[i0], t1: t[i1], n: N, r2 };
}
export const CAVEATS = 'Electrons only, ions fixed, one space and one velocity dimension, periodic box, no collisions, no magnetic field.';
