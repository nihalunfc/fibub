// Specular X-ray and neutron reflectometry: Parratt recursion with Nevot-Croce roughness, resolution smearing,
// SLD profile, SLD from a chemical formula, a thickness scan of the fringes, and layer fitting.
// Plain TypeScript, no DOM. Q in 1/Angstrom, lengths in Angstrom, SLD in 1e-6/Angstrom^2.
import { lmFit, type LmResult } from './small-angle-scattering.ts';

export type Layer = { name: string; d: number; rho: number; irho: number; sigma: number };
/** stack[0] is the first layer below the ambient; the substrate is separate. `sigma` of a layer is the roughness of its TOP interface. */
export type Stack = { ambient: { rho: number; irho: number }; layers: Layer[]; substrate: { rho: number; irho: number; sigma: number } };
export type Instrument = { scale: number; bkg: number; dq: number };

type C = [number, number];
const cadd = (a: C, b: C): C => [a[0] + b[0], a[1] + b[1]];
const cmul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: C, b: C): C => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
function csqrt(a: C): C { const m = Math.hypot(a[0], a[1]); const re = Math.sqrt(Math.max((m + a[0]) / 2, 0)); let im = Math.sqrt(Math.max((m - a[0]) / 2, 0)); if (a[1] < 0) im = -im; return [re, im]; }
const cexp = (a: C): C => { const e = Math.exp(a[0]); return [e * Math.cos(a[1]), e * Math.sin(a[1])]; };

/** Reflectivity |r|^2 at one Q from the Parratt recursion. */
export function parratt(Q: number, s: Stack): number {
  const n = s.layers.length, rho: [number, number][] = [[s.ambient.rho, s.ambient.irho], ...s.layers.map((l) => [l.rho, l.irho] as [number, number]), [s.substrate.rho, s.substrate.irho]];
  const sig = [...s.layers.map((l) => l.sigma), s.substrate.sigma], d = s.layers.map((l) => l.d);
  const kz = Q / 2, k: C[] = rho.map(([re, im]) => csqrt([kz * kz - 4 * Math.PI * (re - s.ambient.rho) * 1e-6, 4 * Math.PI * (im - s.ambient.irho) * 1e-6]));
  // R_j with the interface j | j+1, working up from the substrate
  let R: C = [0, 0];
  for (let j = n; j >= 0; j--) {
    const a = k[j], b = k[j + 1], r0 = cdiv([a[0] - b[0], a[1] - b[1]], [a[0] + b[0], a[1] + b[1]]), ab = cmul(a, b), rough = Math.exp(-2 * ab[0] * sig[j] * sig[j]);
    // Nevot-Croce factor exp(-2 k_j k_j+1 sigma^2); its imaginary part is kept for complex k
    const f = cexp([-2 * sig[j] * sig[j] * ab[0], -2 * sig[j] * sig[j] * ab[1]]); void rough;
    const r = cmul(r0, f);
    if (j === n) R = r;
    else { const ph = cexp([-2 * (k[j + 1][1]) * d[j], 2 * k[j + 1][0] * d[j]]), t = cmul(R, ph); R = cdiv(cadd(r, t), cadd([1, 0], cmul(r, t))); }
  }
  return R[0] * R[0] + R[1] * R[1];
}

/** Reflectivity at each Q with constant relative Gaussian resolution dq (= sigma_Q / Q), scale and flat background. */
export function reflectivity(Qs: number[], s: Stack, ins: Instrument): number[] {
  return Qs.map((Q) => {
    let r: number;
    if (!(ins.dq > 1e-6)) r = parratt(Q, s);
    else {
      const sq = ins.dq * Q, n = 25; let sw = 0, sr = 0;
      for (let i = 0; i < n; i++) { const t = -3 + (6 * i) / (n - 1), qq = Math.max(Q + t * sq, 1e-6), w = Math.exp(-0.5 * t * t); sw += w; sr += w * parratt(qq, s); }
      r = sr / sw;
    }
    return ins.scale * r + ins.bkg;
  });
}

/** Critical wavevector 4 sqrt(pi (rho_sub - rho_amb)) in 1/Angstrom; NaN when the substrate is not denser than the ambient. */
export const criticalQ = (s: Stack) => { const d = (s.substrate.rho - s.ambient.rho) * 1e-6; return d > 0 ? 4 * Math.sqrt(Math.PI * d) : NaN; };

// ---------- SLD profile ----------
export function erf(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return x >= 0 ? y : -y;
}
/** SLD (real and imaginary) against depth z (z = 0 at the first interface, positive into the sample) built from error-function interfaces. */
export function profile(s: Stack, nz = 400, pad = 40): { z: number[]; rho: number[]; irho: number[] } {
  const total = s.layers.reduce((a, l) => a + l.d, 0), maxS = Math.max(5, ...s.layers.map((l) => l.sigma), s.substrate.sigma), z0 = -Math.max(pad, 4 * maxS), z1 = total + Math.max(pad, 4 * maxS);
  const pos: number[] = []; let acc = 0; for (const l of s.layers) { pos.push(acc); acc += l.d; } pos.push(acc);
  const all = [s.ambient, ...s.layers, s.substrate], sg = [...s.layers.map((l) => l.sigma), s.substrate.sigma];
  const z: number[] = [], rho: number[] = [], irho: number[] = [];
  for (let i = 0; i < nz; i++) {
    const zz = z0 + ((z1 - z0) * i) / (nz - 1); let a = all[0].rho, b = all[0].irho;
    for (let j = 1; j < all.length; j++) { const f = sg[j - 1] > 1e-9 ? 0.5 * (1 + erf((zz - pos[j - 1]) / (Math.SQRT2 * sg[j - 1]))) : zz >= pos[j - 1] ? 1 : 0; a += (all[j].rho - all[j - 1].rho) * f; b += (all[j].irho - all[j - 1].irho) * f; }
    z.push(zz); rho.push(a); irho.push(b);
  }
  return { z, rho, irho };
}

// ---------- Q conversions ----------
export type QMode = 'q' | 'qnm' | 'tth' | 'th';
/** Converts a pasted x column to Q in 1/Angstrom. For angles the wavelength (Angstrom) is needed. */
export function toQ(x: number, mode: QMode, wavelength: number): number {
  if (mode === 'q') return x; if (mode === 'qnm') return x / 10;
  const th = ((mode === 'tth' ? x / 2 : x) * Math.PI) / 180; return (4 * Math.PI * Math.sin(th)) / wavelength;
}

// ---------- SLD from a formula ----------
// Z, atomic mass, coherent neutron scattering length b_c (fm; standard tables, natural abundance, absorption ignored)
export const ELEMENTS: Record<string, { Z: number; m: number; b: number }> = {
  H: { Z: 1, m: 1.008, b: -3.739 }, D: { Z: 1, m: 2.014, b: 6.671 }, Li: { Z: 3, m: 6.94, b: -1.9 }, B: { Z: 5, m: 10.81, b: 5.3 }, C: { Z: 6, m: 12.011, b: 6.646 }, N: { Z: 7, m: 14.007, b: 9.36 }, O: { Z: 8, m: 15.999, b: 5.803 }, F: { Z: 9, m: 18.998, b: 5.654 },
  Na: { Z: 11, m: 22.99, b: 3.63 }, Mg: { Z: 12, m: 24.305, b: 5.375 }, Al: { Z: 13, m: 26.982, b: 3.449 }, Si: { Z: 14, m: 28.086, b: 4.1491 }, P: { Z: 15, m: 30.974, b: 5.13 }, S: { Z: 16, m: 32.06, b: 2.847 }, Cl: { Z: 17, m: 35.45, b: 9.577 },
  K: { Z: 19, m: 39.098, b: 3.67 }, Ca: { Z: 20, m: 40.078, b: 4.7 }, Ti: { Z: 22, m: 47.867, b: -3.438 }, V: { Z: 23, m: 50.942, b: -0.3824 }, Cr: { Z: 24, m: 51.996, b: 3.635 }, Mn: { Z: 25, m: 54.938, b: -3.73 }, Fe: { Z: 26, m: 55.845, b: 9.45 }, Co: { Z: 27, m: 58.933, b: 2.49 }, Ni: { Z: 28, m: 58.693, b: 10.3 },
  Cu: { Z: 29, m: 63.546, b: 7.718 }, Zn: { Z: 30, m: 65.38, b: 5.68 }, Ga: { Z: 31, m: 69.723, b: 7.288 }, Ge: { Z: 32, m: 72.63, b: 8.185 }, As: { Z: 33, m: 74.922, b: 6.58 }, Br: { Z: 35, m: 79.904, b: 6.795 }, Ag: { Z: 47, m: 107.868, b: 5.922 }, Ta: { Z: 73, m: 180.948, b: 6.91 }, W: { Z: 74, m: 183.84, b: 4.86 }, Pt: { Z: 78, m: 195.084, b: 9.6 }, Au: { Z: 79, m: 196.967, b: 7.63 }, Pb: { Z: 82, m: 207.2, b: 9.405 },
};
/** Parses a formula such as SiO2, C8H8, Ca(OH)2 or D2O into element counts. */
export function parseFormula(f: string): Record<string, number> | { error: string } {
  const s = f.replace(/\s+/g, ''); if (!s) return { error: 'Type a formula such as SiO2, C8H8 or D2O.' };
  let i = 0;
  const group = (): Record<string, number> | string => {
    const out: Record<string, number> = {};
    while (i < s.length && s[i] !== ')') {
      if (s[i] === '(') { i++; const g = group(); if (typeof g === 'string') return g; if (s[i] !== ')') return 'Missing a closing bracket.'; i++; const m = /^\d+(\.\d+)?/.exec(s.slice(i)); const k = m ? +m[0] : 1; i += m ? m[0].length : 0; for (const [e, c] of Object.entries(g)) out[e] = (out[e] ?? 0) + c * k; }
      else { const m = /^[A-Z][a-z]?/.exec(s.slice(i)); if (!m) return `Unexpected "${s[i]}" in the formula.`; let el = m[0]; if (!ELEMENTS[el] && el.length === 2 && ELEMENTS[el[0]]) el = el[0]; if (!ELEMENTS[el]) return `Element "${m[0]}" is not in the table (it covers H, D, Li, B, C, N, O, F, Na to Cl, K, Ca, Ti to Zn (including V), Ga, Ge, As, Br, Ag, Ta, W, Pt, Au, Pb).`; i += el.length; const n = /^\d+(\.\d+)?/.exec(s.slice(i)); const k = n ? +n[0] : 1; i += n ? n[0].length : 0; out[el] = (out[el] ?? 0) + k; }
    }
    return out;
  };
  const g = group(); if (typeof g === 'string') return { error: g }; if (i < s.length) return { error: 'There is a closing bracket without an opening one.' };
  return g;
}
/** Neutron and X-ray SLD (1e-6/Angstrom^2) of a compound of mass density rho (g/cm^3). X-ray: electrons times the classical electron radius, far from absorption edges. */
export function sldFromFormula(formula: string, density: number): { neutron: number; xray: number; mass: number } | { error: string } {
  const c = parseFormula(formula); if ('error' in c) return c;
  if (!(density > 0)) return { error: 'Density must be above 0 g/cm³.' };
  let M = 0, B = 0, Z = 0; for (const [e, k] of Object.entries(c)) { M += ELEMENTS[e].m * k; B += ELEMENTS[e].b * k; Z += ELEMENTS[e].Z * k; }
  const NA = 6.02214076e23, re = 2.8179403262e-5;
  return { neutron: (NA * density * 1e-24 * B * 1e-5 / M) * 1e6, xray: (NA * density * 1e-24 * re * Z / M) * 1e6, mass: M };
}

// ---------- thickness scan ----------
/** Strength of each thickness d in the fringes of R*Q^4 (a windowed Fourier scan); returns the strongest peaks, in Angstrom. */
export function thicknessScan(Q: number[], R: number[], dmax = 4000): { d: number[]; amp: number[]; peaks: { d: number; rel: number }[] } | { error: string } {
  const idx = Q.map((_, i) => i).filter((i) => Q[i] > 0 && R[i] > 0).sort((a, b) => Q[a] - Q[b]);
  if (idx.length < 12) return { error: 'Need at least 12 points with positive Q and reflectivity for a thickness scan.' };
  const n = 400, q0 = Q[idx[0]], q1 = Q[idx[idx.length - 1]]; if (!(q1 > q0)) return { error: 'The Q values are all the same.' };
  const qs: number[] = [], ys: number[] = []; let j = 0;
  for (let i = 0; i < n; i++) { const q = q0 + ((q1 - q0) * i) / (n - 1); while (j < idx.length - 2 && Q[idx[j + 1]] < q) j++; const a = idx[j], b = idx[j + 1], f = (q - Q[a]) / (Q[b] - Q[a] || 1), lr = Math.log(R[a]) + (Math.log(R[b]) - Math.log(R[a])) * Math.min(1, Math.max(0, f)); qs.push(q); ys.push(Math.exp(lr) * q ** 4); }
  const lg = ys.map((y) => Math.log(y)), tr: number[] = [], m = 15; // remove the slow trend with a moving average in log space
  for (let i = 0; i < n; i++) { let s = 0, c = 0; for (let k = Math.max(0, i - m); k <= Math.min(n - 1, i + m); k++) { s += lg[k]; c++; } tr.push(s / c); }
  const y = lg.map((v, i) => (v - tr[i]) * 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1))));
  const d: number[] = [], amp: number[] = [];
  for (let t = 4; t <= dmax; t += 1) { let c = 0, s = 0; for (let i = 0; i < n; i++) { c += y[i] * Math.cos(qs[i] * t); s += y[i] * Math.sin(qs[i] * t); } d.push(t); amp.push(Math.hypot(c, s)); }
  const mx = Math.max(...amp), peaks: { d: number; rel: number }[] = [], minD = (2 * Math.PI) / (q1 - q0) * 1.2;
  for (let i = 1; i < d.length - 1; i++) if (amp[i] > amp[i - 1] && amp[i] >= amp[i + 1] && amp[i] > 0.25 * mx && d[i] > minD) peaks.push({ d: d[i], rel: amp[i] / mx });
  peaks.sort((a, b) => b.rel - a.rel);
  return { d, amp, peaks: peaks.slice(0, 4) };
}

// ---------- fitting ----------
export type FitSpec = { Q: number[]; R: number[]; sigma?: number[]; relative: number; stack: Stack; ins: Instrument; free: { kind: 'd' | 'rho' | 'irho' | 'sigma'; layer: number }[]; freeIns: ('scale' | 'bkg' | 'dq')[]; freeSub: ('rho' | 'sigma' | 'irho')[] };
export type FitResult = { stack: Stack; ins: Instrument; chi2: number; redChi2: number; dof: number; labels: string[]; values: number[]; se: number[]; iterations: number; converged: boolean; stopped: boolean };
export const cloneStack = (s: Stack): Stack => ({ ambient: { ...s.ambient }, layers: s.layers.map((l) => ({ ...l })), substrate: { ...s.substrate } });
/** Fits the chosen parameters by Levenberg-Marquardt on relative residuals (ln R data - ln R model) / (sigma / R). */
export function fitStack(f: FitSpec, shouldStop?: () => boolean, onIter?: (it: number, chi2: number) => void): FitResult | { error: string } {
  const labels: string[] = [], p0: number[] = [], lo: number[] = [], hi: number[] = [];
  const nm = (i: number) => f.stack.layers[i].name || `Layer ${i + 1}`;
  f.free.forEach((x) => { const L = f.stack.layers[x.layer]; if (x.kind === 'd') { labels.push(`${nm(x.layer)} thickness`); p0.push(L.d); lo.push(0.1); hi.push(1e5); } else if (x.kind === 'rho') { labels.push(`${nm(x.layer)} SLD`); p0.push(L.rho); lo.push(-10); hi.push(300); } else if (x.kind === 'irho') { labels.push(`${nm(x.layer)} imaginary SLD`); p0.push(L.irho); lo.push(0); hi.push(100); } else { labels.push(`${nm(x.layer)} roughness`); p0.push(L.sigma); lo.push(0); hi.push(1e3); } });
  f.freeSub.forEach((k) => { labels.push(k === 'rho' ? 'Substrate SLD' : k === 'irho' ? 'Substrate imaginary SLD' : 'Substrate roughness'); p0.push(k === 'rho' ? f.stack.substrate.rho : k === 'irho' ? f.stack.substrate.irho : f.stack.substrate.sigma); lo.push(k === 'rho' ? -10 : 0); hi.push(k === 'rho' ? 300 : k === 'irho' ? 100 : 1e3); });
  f.freeIns.forEach((k) => { labels.push(k === 'scale' ? 'Scale' : k === 'bkg' ? 'Background' : 'Resolution dQ/Q'); p0.push(f.ins[k]); lo.push(k === 'scale' ? 1e-6 : 0); hi.push(k === 'scale' ? 1e3 : k === 'bkg' ? 1 : 0.3); });
  if (!p0.length) return { error: 'Tick at least one parameter to fit.' };
  const Q: number[] = [], R: number[] = [], S: number[] = [];
  f.Q.forEach((q, i) => { const r = f.R[i], s = f.sigma ? f.sigma[i] : f.relative * r; if (q > 0 && r > 0 && s > 0) { Q.push(q); R.push(r); S.push(s); } });
  if (Q.length < p0.length + 2) return { error: `Need at least ${p0.length + 2} usable points to fit ${p0.length} parameters (found ${Q.length}). Points need Q > 0, R > 0 and a positive uncertainty.` };
  const build = (p: number[]) => { const st = cloneStack(f.stack), ins = { ...f.ins }; let k = 0; for (const x of f.free) { const v = p[k++]; if (x.kind === 'd') st.layers[x.layer].d = v; else if (x.kind === 'rho') st.layers[x.layer].rho = v; else if (x.kind === 'irho') st.layers[x.layer].irho = v; else st.layers[x.layer].sigma = v; } for (const x of f.freeSub) { const v = p[k++]; st.substrate[x] = v; } for (const x of f.freeIns) ins[x] = p[k++]; return { st, ins }; };
  const res: LmResult = lmFit((p) => { const { st, ins } = build(p), m = reflectivity(Q, st, ins); return m.map((v, i) => (Math.log(R[i]) - Math.log(Math.max(v, 1e-300))) / (S[i] / R[i])); }, p0, lo, hi, p0.map(() => true), { maxIter: 100, shouldStop, onIter });
  const { st, ins } = build(res.p), red = res.chi2 / Math.max(res.dof, 1), sc = f.sigma ? 1 : red;
  return { stack: st, ins, chi2: res.chi2, redChi2: red, dof: res.dof, labels, values: res.p, se: res.se.map((x) => x * Math.sqrt(sc)), iterations: res.iterations, converged: res.converged, stopped: res.stopped };
}

// ---------- examples ----------
export const AIR = { rho: 0, irho: 0 };
export type Preset = { id: string; name: string; note: string; stack: Stack; ins: Instrument; qmin: number; qmax: number; radiation: 'X-ray (Cu Kα, 1.5406 Å)' | 'Neutron' };
const L = (name: string, d: number, rho: number, sigma: number, irho = 0): Layer => ({ name, d, rho, irho, sigma });
export const PRESETS: Preset[] = [
  { id: 'film', name: 'X-ray: polymer film on silicon', note: 'a 300 Å polymer film on a native oxide on silicon', radiation: 'X-ray (Cu Kα, 1.5406 Å)', qmin: 0.01, qmax: 0.35, ins: { scale: 1, bkg: 1e-7, dq: 0.01 }, stack: { ambient: AIR, layers: [L('Polymer', 300, 9.5, 5), L('SiO2', 15, 18.8, 3)], substrate: { rho: 20.07, irho: 0, sigma: 3 } } },
  { id: 'nits', name: 'Neutron: Ni/Ti multilayer on silicon', note: 'five Ni/Ti bilayers whose repeat gives a Bragg peak', radiation: 'Neutron', qmin: 0.006, qmax: 0.2, ins: { scale: 1, bkg: 1e-7, dq: 0.03 }, stack: { ambient: AIR, layers: Array.from({ length: 5 }, (_, i) => [L(`Ni ${i + 1}`, 100, 9.4, 6), L(`Ti ${i + 1}`, 100, -1.95, 6)]).flat(), substrate: { rho: 2.07, irho: 0, sigma: 3 } } },
  { id: 'si', name: 'Neutron: bare silicon in air', note: 'total reflection below the critical edge, then Q⁻⁴ decay', radiation: 'Neutron', qmin: 0.004, qmax: 0.1, ins: { scale: 1, bkg: 1e-8, dq: 0.02 }, stack: { ambient: AIR, layers: [], substrate: { rho: 2.07, irho: 0, sigma: 3 } } },
  { id: 'au', name: 'X-ray: gold film on glass', note: 'a 400 Å gold film (absorbing) on glass', radiation: 'X-ray (Cu Kα, 1.5406 Å)', qmin: 0.015, qmax: 0.5, ins: { scale: 1, bkg: 1e-7, dq: 0.01 }, stack: { ambient: AIR, layers: [L('Au', 400, 124.6, 8, 12.8)], substrate: { rho: 18.9, irho: 0.2, sigma: 4 } } },
];
function gauss(r: () => number) { return Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r()); }
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Synthetic measurement for the first preset: a polymer film slightly different from the starting values, with 6 % noise. Made up. */
export function exampleData(n = 150): { Q: number[]; R: number[]; sigma: number[] } {
  const p = PRESETS[0], st = cloneStack(p.stack); st.layers[0].d = 312; st.layers[0].rho = 9.7; st.layers[0].sigma = 6.5; st.layers[1].d = 18; st.substrate.sigma = 2.5;
  const Q = Array.from({ length: n }, (_, i) => 0.012 + (0.34 * i) / (n - 1)), clean = reflectivity(Q, st, { scale: 1, bkg: 2e-7, dq: 0.01 }), r = rng(8122026);
  const sigma = clean.map((v) => 0.06 * v), R = clean.map((v, i) => Math.max(v + sigma[i] * gauss(r), v * 0.05));
  return { Q, R, sigma };
}
