// Surface plasmon basics: metal permittivities (Lorentz-Drude fits of Rakic et al. 1998, or your own Drude values), SPP dispersion
// and propagation length, Kretschmann / Otto ATR reflectance by the transfer-matrix (Airy) recursion, SPR sensor angle shifts and
// quasistatic localised plasmon (LSPR) spectra of spheres and spheroids. Plain TypeScript, no DOM.
// Convention: fields go as exp(-i w t), so eps = eps1 + i eps2 with eps2 >= 0 for loss; N = sqrt(eps) = n + i k.
export type C = [number, number];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const csub = (a: C, b: C): C => [a[0] - b[0], a[1] - b[1]];
const csc = (a: C, s: number): C => [a[0] * s, a[1] * s];
const cabs2 = (a: C) => a[0] * a[0] + a[1] * a[1];
const cexp = (a: C): C => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };
/** Square root with Im >= 0 (the decaying or lossy branch used for kz). */
export function csqrtUp(a: C): C {
  const r = Math.hypot(a[0], a[1]); const re = Math.sqrt(Math.max(0, (r + a[0]) / 2)); const im = Math.sqrt(Math.max(0, (r - a[0]) / 2));
  return a[1] < 0 && im > 0 ? [-re, im] : [re, im]; // principal root has Re >= 0; flip when needed so Im >= 0
}
const csqrt = (a: C): C => { const r = Math.hypot(a[0], a[1]); const re = Math.sqrt(Math.max(0, (r + a[0]) / 2)); let im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); if (a[1] < 0) im = -im; return [re, im]; };

/** hc in eV nm. */
export const HC = 1239.841984;
export const eV2nm = (e: number) => HC / e;

// ---------- metals ----------
/** Rakic, Djurisic, Elazar and Majewski, Appl. Opt. 37, 5271 (1998), Lorentz-Drude parameters as tabulated in the Meep materials library. */
export type LD = { name: string; wp: number; f0: number; g0: number; osc: [number, number, number][] };
export const METALS: Record<string, LD> = {
  Au: { name: 'Gold', wp: 9.03, f0: 0.76, g0: 0.053, osc: [[0.024, 0.415, 0.241], [0.01, 0.83, 0.345], [0.071, 2.969, 0.87], [0.601, 4.304, 2.494], [4.384, 13.32, 2.214]] },
  Ag: { name: 'Silver', wp: 9.01, f0: 0.845, g0: 0.048, osc: [[0.065, 0.816, 3.886], [0.124, 4.481, 0.452], [0.011, 8.185, 0.065], [0.84, 9.083, 0.916], [5.646, 20.29, 2.419]] },
  Cu: { name: 'Copper', wp: 10.83, f0: 0.575, g0: 0.03, osc: [[0.061, 0.291, 0.378], [0.104, 2.957, 1.056], [0.723, 5.3, 3.213], [0.638, 11.18, 4.305]] },
  Al: { name: 'Aluminium', wp: 14.98, f0: 0.523, g0: 0.047, osc: [[0.227, 0.162, 0.333], [0.05, 1.544, 0.312], [0.166, 1.808, 1.351], [0.03, 3.473, 3.382]] },
};
export type Drude = { einf: number; wp: number; gamma: number };
export type Metal = { kind: 'ld'; id: string; extraGamma?: number } | { kind: 'drude'; einf: number; wp: number; gamma: number } | { kind: 'const'; eps: C };

/** Lorentz-Drude permittivity at photon energy E (eV). extraGamma (eV) widens the free-electron (Drude) term, e.g. for small particles. */
export function epsLD(m: LD, E: number, extraGamma = 0): C {
  // Drude: 1 - f0 wp^2 / (E (E + i g0)); Lorentz: f_j wp^2 / (E_j^2 - E^2 - i E g_j)
  const wp2 = m.wp * m.wp;
  let e: C = csub([1, 0], cdiv([m.f0 * wp2, 0], cmul([E, 0], [E, m.g0 + extraGamma])));
  for (const [f, Ej, g] of m.osc) e = cadd(e, cdiv([f * wp2, 0], [Ej * Ej - E * E, -E * g]));
  return e;
}
export const epsDrude = (d: Drude, E: number): C => csub([d.einf, 0], cdiv([d.wp * d.wp, 0], cmul([E, 0], [E, d.gamma])));
export function epsMetal(m: Metal, E: number): C {
  if (m.kind === 'ld') return epsLD(METALS[m.id], E, m.extraGamma ?? 0);
  if (m.kind === 'drude') return epsDrude(m, E);
  return m.eps;
}
export const nkOf = (eps: C): C => csqrt(eps);

// ---------- surface plasmon polariton at a flat interface ----------
export type SPP = { kRatio: C; neff: C; lambdaSPP: number; Lprop: number; deltaMetal: number; deltaDiel: number; ok: boolean };
/** SPP on a metal / dielectric interface at vacuum wavelength lam (nm): k_spp = k0 sqrt(em ed / (em + ed)). Lengths in nm. */
export function spp(eps: C, epsD: number, lam: number): SPP {
  const k0 = (2 * Math.PI) / lam;
  const prod = cmul(eps, [epsD, 0]), sum = cadd(eps, [epsD, 0]);
  const ratio = cdiv(prod, sum); const neff = csqrt(ratio);
  const ok = eps[0] < -epsD; // bound (non-radiative) SPP needs Re eps_m < -eps_d
  const kx: C = [k0 * neff[0], k0 * neff[1]];
  const lambdaSPP = lam / neff[0];
  const Lprop = kx[1] > 0 ? 1 / (2 * kx[1]) : Infinity;
  // decay constants: kz_i = k0 sqrt(eps_i - neff^2), field ~ exp(-Im... ) amplitude length 1/Im(kz)
  const n2 = cmul(neff, neff);
  const kzd = csqrtUp(csub([epsD, 0], n2)), kzm = csqrtUp(csub(eps, n2));
  return { kRatio: neff, neff, lambdaSPP, Lprop, deltaDiel: kzd[1] > 0 ? 1 / (k0 * kzd[1]) : Infinity, deltaMetal: kzm[1] > 0 ? 1 / (k0 * kzm[1]) : Infinity, ok };
}
/** Surface plasmon energy of a lossless Drude metal against a dielectric: wp / sqrt(einf + epsD). */
export const omegaSP = (wp: number, einf: number, epsD: number) => wp / Math.sqrt(einf + epsD);

// ---------- layered stack reflectance (transfer matrix / Airy recursion) ----------
export type Layer = { eps: C; d: number }; // d in nm (ignored for first and last)
/** Amplitude reflection coefficient of a stack: layers[0] is the incident medium (lossless), the last is the substrate. pol 'p' or 's'. */
export function stackR(layers: Layer[], lam: number, thetaDeg: number, pol: 'p' | 's'): C {
  const k0 = (2 * Math.PI) / lam;
  const n0 = Math.sqrt(layers[0].eps[0]);
  const kx = n0 * Math.sin((thetaDeg * Math.PI) / 180);
  const kz = layers.map((l) => csqrtUp(csub(l.eps, [kx * kx, 0])));
  const r = (i: number): C => {
    const a = pol === 'p' ? cmul(layers[i + 1].eps, kz[i]) : kz[i];
    const b = pol === 'p' ? cmul(layers[i].eps, kz[i + 1]) : kz[i + 1];
    return cdiv(csub(a, b), cadd(a, b));
  };
  let R: C = r(layers.length - 2);
  for (let i = layers.length - 3; i >= 0; i--) {
    const ph = cexp(cmul([0, 2 * k0 * layers[i + 1].d], kz[i + 1]));
    const num = cadd(r(i), cmul(R, ph));
    const den = cadd([1, 0], cmul(cmul(r(i), R), ph));
    R = cdiv(num, den);
  }
  return R;
}
export const stackRefl = (layers: Layer[], lam: number, thetaDeg: number, pol: 'p' | 's' = 'p') => cabs2(stackR(layers, lam, thetaDeg, pol));

export type Config = { geometry: 'kretschmann' | 'otto'; nPrism: number; metal: C; thickness: number; gap: number; nSample: number; coat?: { n: number; d: number } };
/** The layer stack for a prism-coupled SPR: Kretschmann = prism / metal film / (optional coating) / sample; Otto = prism / gap of sample / thick metal. */
export function buildStack(c: Config): Layer[] {
  const prism: Layer = { eps: [c.nPrism * c.nPrism, 0], d: 0 };
  const samp: Layer = { eps: [c.nSample * c.nSample, 0], d: c.gap };
  if (c.geometry === 'otto') return [prism, samp, { eps: c.metal, d: 0 }];
  const out: Layer[] = [prism, { eps: c.metal, d: c.thickness }];
  if (c.coat && c.coat.d > 0) out.push({ eps: [c.coat.n * c.coat.n, 0], d: c.coat.d });
  out.push({ eps: [c.nSample * c.nSample, 0], d: 0 });
  return out;
}
export const reflectance = (c: Config, lam: number, theta: number, pol: 'p' | 's' = 'p') => stackRefl(buildStack(c), lam, theta, pol);
/** Critical angle (deg) of the prism / sample interface, or NaN when there is none. */
export const criticalAngle = (nPrism: number, nSample: number) => (nSample < nPrism ? (Math.asin(nSample / nPrism) * 180) / Math.PI : NaN);

export type Dip = { angle: number; rmin: number; fwhm: number; found: boolean };
/** Find the resonance dip of the p-polarised reflectance between two angles: minimum by scan + golden section, width at half depth (between Rmin and the plateau on each side). */
export function findDip(f: (theta: number) => number, lo: number, hi: number, n = 600): Dip {
  const th = Array.from({ length: n + 1 }, (_, i) => lo + ((hi - lo) * i) / n); const R = th.map(f);
  let im = 0; for (let i = 1; i <= n; i++) if (R[i] < R[im]) im = i;
  if (im === 0 || im === n) return { angle: th[im], rmin: R[im], fwhm: NaN, found: false };
  let a = th[im - 1], b = th[im + 1]; const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 60; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); } }
  const angle = (a + b) / 2, rmin = f(angle);
  // plateau: the largest reflectance on the scan on each side (for TIR it is near 1)
  const left = Math.max(...R.slice(0, im + 1)), right = Math.max(...R.slice(im));
  const plateau = Math.min(left, right), half = (plateau + rmin) / 2;
  let x1 = NaN, x2 = NaN;
  for (let i = im; i > 0; i--) if (R[i - 1] >= half && R[i] < half) { x1 = th[i - 1] + ((half - R[i - 1]) / (R[i] - R[i - 1])) * (th[i] - th[i - 1]); break; }
  for (let i = im; i < n; i++) if (R[i + 1] >= half && R[i] < half) { x2 = th[i] + ((half - R[i]) / (R[i + 1] - R[i])) * (th[i + 1] - th[i]); break; }
  return { angle, rmin, fwhm: x2 - x1, found: true };
}
/** SPR dip of a configuration between the critical angle (or lo) and hi. */
export function sprDip(c: Config, lam: number, lo?: number, hi = 89): Dip {
  const crit = criticalAngle(c.nPrism, c.nSample); const a = Number.isFinite(lo as number) ? (lo as number) : Number.isFinite(crit) ? crit + 0.01 : 20;
  return findDip((t) => reflectance(c, lam, t), a, hi);
}
/** Angular sensitivity (deg per refractive-index unit) from the dip angle at nSample and nSample + dn. */
export function sprSensitivity(c: Config, lam: number, dn = 0.002) {
  const a = sprDip(c, lam), b = sprDip({ ...c, nSample: c.nSample + dn }, lam, a.angle - 5);
  return { dip0: a, dip1: b, sens: (b.angle - a.angle) / dn };
}
/** Smallest film thickness (nm) giving the deepest dip, by scanning thicknesses. */
export function bestThickness(c: Config, lam: number, from = 20, to = 100, step = 2): { d: number; rmin: number }[] {
  const out: { d: number; rmin: number }[] = []; for (let d = from; d <= to + 1e-9; d += step) out.push({ d, rmin: sprDip({ ...c, thickness: d }, lam).rmin });
  return out;
}

// ---------- localised plasmons in the quasistatic limit ----------
/** Depolarisation factors L1, L2, L3 (sum 1) of an ellipsoid with semi-axes a1, a2, a3, by numerical integration (substitution s = u/(1-u)). */
export function depolarisation(a1: number, a2: number, a3: number): [number, number, number] {
  const as = [a1, a2, a3]; const N = 4000; const out: number[] = [0, 0, 0];
  // integrate over t in (0,1): s = (t/(1-t))^2 * scale to cover the infinite range smoothly
  const scale = Math.max(a1, a2, a3) ** 2;
  for (let i = 0; i < 3; i++) {
    let sum = 0;
    for (let k = 0; k < N; k++) {
      const t = (k + 0.5) / N; const s = (scale * t * t) / ((1 - t) * (1 - t)); const ds = (scale * 2 * t) / Math.pow(1 - t, 3) / N;
      const R = Math.sqrt((s + a1 * a1) * (s + a2 * a2) * (s + a3 * a3));
      sum += ds / ((s + as[i] * as[i]) * R);
    }
    out[i] = (a1 * a2 * a3 / 2) * sum;
  }
  const t = out[0] + out[1] + out[2]; return [out[0] / t, out[1] / t, out[2] / t];
}
export type Shape = { kind: 'sphere' } | { kind: 'rod'; aspect: number } | { kind: 'disc'; aspect: number } | { kind: 'ellipsoid'; b: number; c: number };
/** Semi-axes (nm) and depolarisation factors for a particle of volume-equivalent radius req. For 'rod' (prolate) and 'disc' (oblate), aspect >= 1 is long/short or wide/thick. The polarisation axis is axis 1 (the symmetry axis). */
export function shapeAxes(s: Shape, req: number): { a: [number, number, number]; L: [number, number, number] } {
  let a: [number, number, number];
  if (s.kind === 'sphere') return { a: [req, req, req], L: [1 / 3, 1 / 3, 1 / 3] };
  if (s.kind === 'rod') a = [req * Math.pow(s.aspect, 2 / 3), req * Math.pow(s.aspect, -1 / 3), req * Math.pow(s.aspect, -1 / 3)];
  else if (s.kind === 'disc') a = [req * Math.pow(s.aspect, -2 / 3), req * Math.pow(s.aspect, 1 / 3), req * Math.pow(s.aspect, 1 / 3)];
  else { const f = req / Math.cbrt(req * s.b * s.c); a = [req * f, s.b * f, s.c * f]; }
  return { a, L: depolarisation(...a) };
}
/** Volume polarisability (nm^3) along one axis: V (eps - em) / (em + L (eps - em)), V = (4 pi/3) a1 a2 a3. Divide by 4 pi for the Gaussian alpha. */
export function alphaAxis(eps: C, em: number, L: number, vol: number): C {
  const d = csub(eps, [em, 0]);
  return csc(cdiv(d, cadd([em, 0], csc(d, L))), vol);
}
export type LSPRPoint = { lam: number; E: number; eps: C; cext: number[]; csca: number[]; cabs: number[]; ext: number; sca: number; abs: number };
/** Cross sections (nm^2) of a small particle at vacuum wavelength lam in a medium of index nmed, along each axis and orientation-averaged. */
export function lsprAt(metal: Metal, shape: Shape, req: number, nmed: number, lam: number): LSPRPoint {
  const E = HC / lam; const eps = epsMetal(metal, E); const { a, L } = shapeAxes(shape, req);
  const vol = (4 * Math.PI / 3) * a[0] * a[1] * a[2]; const em = nmed * nmed; const k = (2 * Math.PI * nmed) / lam;
  const cext: number[] = [], csca: number[] = [], cabs: number[] = [];
  for (let i = 0; i < 3; i++) {
    const al = alphaAxis(eps, em, L[i], vol); // volume polarisability V (e - em)/(em + L (e - em))
    const aG: C = [al[0] / (4 * Math.PI), al[1] / (4 * Math.PI)]; // Gaussian alpha, a^3 (e - em)/(e + 2 em) for a sphere
    cext.push(4 * Math.PI * k * aG[1]);
    csca.push((8 * Math.PI / 3) * Math.pow(k, 4) * cabs2(aG));
    cabs.push(cext[i] - csca[i]);
  }
  const avg = (v: number[]) => (v[0] + v[1] + v[2]) / 3;
  return { lam, E, eps, cext, csca, cabs, ext: avg(cext), sca: avg(csca), abs: avg(cabs) };
}
export type LSPRSpec = { lam: number[]; pts: LSPRPoint[] };
export function lsprSpectrum(metal: Metal, shape: Shape, req: number, nmed: number, lo: number, hi: number, n = 400): LSPRSpec {
  const lam = Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1));
  return { lam, pts: lam.map((l) => lsprAt(metal, shape, req, nmed, l)) };
}
/** Peak of a series with parabolic refinement; returns {x, y, i}. Looks only for interior maxima. */
export function peakOf(x: number[], y: number[]): { x: number; y: number; i: number } | null {
  let im = -1; for (let i = 1; i < y.length - 1; i++) if (y[i] >= y[i - 1] && y[i] > y[i + 1] && (im < 0 || y[i] > y[im])) im = i;
  if (im < 0) return null;
  const a = y[im - 1], b = y[im], c = y[im + 1]; const den = a - 2 * b + c; const dx = den !== 0 ? (0.5 * (a - c)) / den : 0;
  const h = x[im + 1] - x[im]; return { x: x[im] + dx * h, y: b - 0.25 * (a - c) * dx, i: im };
}
/** Fröhlich condition: the wavelength (nm) where Re eps = -(1 - L)/L * em for one axis, searched between lo and hi, or NaN. */
export function frohlichWavelength(metal: Metal, L: number, nmed: number, lo: number, hi: number): number {
  const target = -((1 - L) / L) * nmed * nmed; const f = (lam: number) => epsMetal(metal, HC / lam)[0] - target;
  const n = 800; let prev = f(lo), pl = lo;
  for (let i = 1; i <= n; i++) { const l = lo + ((hi - lo) * i) / n; const v = f(l); if (prev * v <= 0) { let a = pl, b = l; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return (a + b) / 2; } prev = v; pl = l; }
  return NaN;
}
export const PRESET_NOTE = 'Lorentz-Drude parameters: Rakic et al. (1998), Appl. Opt. 37, 5271.';
