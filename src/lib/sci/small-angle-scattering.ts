// Small-angle scattering basics: form factors (sphere, core-shell sphere, cylinder, ellipsoid, Gaussian coil),
// size polydispersity, Percus-Yevick hard-sphere structure factor, Guinier and Porod analysis, and a
// Levenberg-Marquardt fitter (also used by the reflectometry tool). Plain TypeScript, no DOM.
// Units: q in 1/Angstrom, lengths in Angstrom, SLD in 1e-6/Angstrom^2, intensity in 1/cm.

// ---------- special functions ----------
/** Bessel function J1: power series for small x, Hankel asymptotic series for large x. */
export function besselJ1(x: number): number {
  const ax = Math.abs(x);
  if (ax < 1e-8) return x / 2;
  let r: number;
  if (ax <= 14) {
    const h = ax / 2, h2 = h * h; let term = h, sum = h;
    for (let k = 1; k < 80; k++) { term *= -h2 / (k * (k + 1)); sum += term; if (Math.abs(term) < 1e-18 * Math.abs(sum)) break; }
    r = sum;
  } else {
    // J1(x) = sqrt(2/(pi x)) (P cos(chi) - Q sin(chi)), chi = x - 3 pi/4
    const mu = 4, z = 8 * ax; let P = 1, Q = 0, t = 1;
    for (let k = 1; k < 30; k++) {
      const nt = (t * (mu - (2 * k - 1) ** 2)) / (k * z);
      if (Math.abs(nt) > Math.abs(t) && k > 2) break;
      t = nt;
      if (k % 2 === 1) Q += (k % 4 === 1 ? 1 : -1) * t; else P += (k % 4 === 2 ? -1 : 1) * t;
      if (Math.abs(t) < 1e-17) break;
    }
    const chi = ax - (3 * Math.PI) / 4;
    r = Math.sqrt(2 / (Math.PI * ax)) * (P * Math.cos(chi) - Q * Math.sin(chi));
  }
  return x < 0 ? -r : r;
}

const glCache = new Map<number, [number[], number[]]>();
/** Gauss-Legendre nodes and weights on [-1, 1]. */
export function gaussLegendre(n: number): [number[], number[]] {
  const hit = glCache.get(n); if (hit) return hit;
  const x: number[] = [], w: number[] = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), dp = 1;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      dp = (n * (z * p1 - p2)) / (z * z - 1);
      const dz = p1 / dp; z -= dz; if (Math.abs(dz) < 1e-15) break;
    }
    x[i] = z; w[i] = 2 / ((1 - z * z) * dp * dp);
  }
  const out: [number[], number[]] = [x, w]; glCache.set(n, out); return out;
}
/** Integral over [0, 1] of g(u), with `panels` equal panels of an n-point Gauss-Legendre rule. */
function integrate01(g: (u: number) => number, panels: number, n = 12): number {
  const [x, w] = gaussLegendre(n); let s = 0;
  for (let p = 0; p < panels; p++) { const a = p / panels, h = 1 / panels / 2; for (let i = 0; i < n; i++) s += w[i] * h * g(a + h + h * x[i]); }
  return s;
}

// ---------- form factor amplitudes ----------
/** Sphere amplitude 3 (sin x - x cos x) / x^3, equal to 1 at x = 0. */
export function sphereAmp(x: number): number {
  if (x < 1e-3) { const x2 = x * x; return 1 - x2 / 10 + (x2 * x2) / 280; }
  return (3 * (Math.sin(x) - x * Math.cos(x))) / (x * x * x);
}
const sphereV = (r: number) => (4 / 3) * Math.PI * r ** 3;

export type Params = Record<string, number>;
export type ModelId = 'sphere' | 'coreshell' | 'cylinder' | 'coreshellcyl' | 'ellipsoid' | 'coil';
export type ParamDef = { id: string; label: string; unit: string; def: number; min: number; max: number; fit: boolean; help: string };
export type ModelDef = {
  id: ModelId; name: string; size: string; params: ParamDef[];
  /** Orientation-averaged squared amplitude |A(q)|^2, in (Angstrom^3 x 1e-6/Angstrom^2)^2. */
  a2: (q: number, p: Params) => number;
  vol: (p: Params) => number;
  /** Radius of gyration about the centre of scattering length, Angstrom. */
  rg: (p: Params) => number;
  /** Radius of the sphere with the same volume (used for the hard-sphere interaction). */
  reff: (p: Params) => number;
};
const P = (id: string, label: string, unit: string, def: number, min: number, max: number, fit: boolean, help: string): ParamDef => ({ id, label, unit, def, min, max, fit, help });
const COMMON = (rhoDef: number): ParamDef[] => [
  P('phi', 'Volume fraction', '', 0.01, 1e-8, 0.64, false, 'share of the sample volume taken by the particles; it also sets the overall intensity'),
  P('rho', 'Particle SLD', '1e-6/Å²', rhoDef, -10, 20, false, 'scattering length density of the particle'),
  P('rhos', 'Solvent SLD', '1e-6/Å²', 6.36, -10, 20, false, 'scattering length density of the solvent (D2O is 6.36)'),
];
const sphereA2 = (q: number, r: number, drho: number) => { const a = drho * sphereV(r) * sphereAmp(q * r); return a * a; };

export const MODELS: ModelDef[] = [
  { id: 'sphere', name: 'Sphere', size: 'radius',
    params: [P('radius', 'Radius', 'Å', 50, 1, 1e5, true, 'radius of the sphere'), ...COMMON(1.41)],
    a2: (q, p) => sphereA2(q, p.radius, p.rho - p.rhos), vol: (p) => sphereV(p.radius), rg: (p) => Math.sqrt(0.6) * p.radius, reff: (p) => p.radius },
  { id: 'coreshell', name: 'Core-shell sphere', size: 'core_radius',
    params: [P('core_radius', 'Core radius', 'Å', 40, 1, 1e5, true, 'radius of the core'), P('thickness', 'Shell thickness', 'Å', 10, 0.1, 1e4, true, 'thickness of the shell'), P('phi', 'Volume fraction', '', 0.01, 1e-8, 0.64, false, 'share of the sample volume taken by the particles (core plus shell)'), P('rho_core', 'Core SLD', '1e-6/Å²', 1.0, -10, 20, false, 'scattering length density of the core'), P('rho_shell', 'Shell SLD', '1e-6/Å²', 2.5, -10, 20, false, 'scattering length density of the shell'), P('rhos', 'Solvent SLD', '1e-6/Å²', 6.36, -10, 20, false, 'scattering length density of the solvent')],
    a2: (q, p) => { const rc = p.core_radius, R = rc + p.thickness, a = sphereV(rc) * (p.rho_core - p.rho_shell) * sphereAmp(q * rc) + sphereV(R) * (p.rho_shell - p.rhos) * sphereAmp(q * R); return a * a; },
    vol: (p) => sphereV(p.core_radius + p.thickness),
    rg: (p) => { const rc = p.core_radius, R = rc + p.thickness, num = p.rho_core - p.rhos, d1 = p.rho_core - p.rhos, d2 = p.rho_shell - p.rhos; void num; const n = d1 * rc ** 5 + d2 * (R ** 5 - rc ** 5), d = d1 * rc ** 3 + d2 * (R ** 3 - rc ** 3); return Math.sqrt(Math.abs((3 / 5) * (n / d))); },
    reff: (p) => p.core_radius + p.thickness },
  { id: 'cylinder', name: 'Cylinder', size: 'radius',
    params: [P('radius', 'Radius', 'Å', 20, 1, 1e5, true, 'radius of the circular cross-section'), P('length', 'Length', 'Å', 400, 1, 1e6, true, 'length of the cylinder'), ...COMMON(1.41)],
    a2: (q, p) => { const R = p.radius, L = p.length, V = Math.PI * R * R * L, d = p.rho - p.rhos, panels = Math.max(1, Math.min(120, Math.ceil((q * L / 2 + q * R) / 4)));
      const I = integrate01((u) => { const s = Math.sqrt(Math.max(0, 1 - u * u)), a = q * R * s, b = (q * L * u) / 2, j = a < 1e-6 ? 1 : (2 * besselJ1(a)) / a, c = b < 1e-6 ? 1 : Math.sin(b) / b; return (j * c) ** 2; }, panels);
      return (d * V) ** 2 * I; },
    vol: (p) => Math.PI * p.radius ** 2 * p.length, rg: (p) => Math.sqrt(p.radius ** 2 / 2 + p.length ** 2 / 12), reff: (p) => Math.cbrt((3 * Math.PI * p.radius ** 2 * p.length) / (4 * Math.PI)) },
  { id: 'coreshellcyl', name: 'Core-shell cylinder', size: 'core_radius',
    params: [P('core_radius', 'Core radius', 'Å', 20, 1, 1e5, true, 'radius of the core'), P('thickness', 'Shell thickness', 'Å', 20, 0.1, 1e4, true, 'shell thickness, on the side and on both ends'), P('length', 'Core length', 'Å', 360, 1, 1e6, true, 'length of the core (the whole particle is longer by two shell thicknesses)'), P('phi', 'Volume fraction', '', 0.01, 1e-8, 0.64, false, 'share of the sample volume taken by the particles (core plus shell)'), P('rho_core', 'Core SLD', '1e-6/Å²', 1.0, -10, 20, false, 'scattering length density of the core'), P('rho_shell', 'Shell SLD', '1e-6/Å²', 3.0, -10, 20, false, 'scattering length density of the shell'), P('rhos', 'Solvent SLD', '1e-6/Å²', 6.36, -10, 20, false, 'scattering length density of the solvent')],
    a2: (q, p) => { const rc = p.core_radius, R = rc + p.thickness, L = p.length, Lt = L + 2 * p.thickness, Vc = Math.PI * rc * rc * L, Vt = Math.PI * R * R * Lt, d1 = p.rho_core - p.rho_shell, d2 = p.rho_shell - p.rhos, panels = Math.max(1, Math.min(120, Math.ceil((q * Lt / 2 + q * R) / 4)));
      const g = (r: number, l: number, u: number) => { const s = Math.sqrt(Math.max(0, 1 - u * u)), a = q * r * s, b = (q * l * u) / 2; return (a < 1e-6 ? 1 : (2 * besselJ1(a)) / a) * (b < 1e-6 ? 1 : Math.sin(b) / b); };
      return integrate01((u) => (Vc * d1 * g(rc, L, u) + Vt * d2 * g(R, Lt, u)) ** 2, panels); },
    vol: (p) => Math.PI * (p.core_radius + p.thickness) ** 2 * (p.length + 2 * p.thickness),
    rg: (p) => { const rc = p.core_radius, R = rc + p.thickness, L = p.length, Lt = L + 2 * p.thickness, d1 = p.rho_core - p.rho_shell, d2 = p.rho_shell - p.rhos, Vc = Math.PI * rc * rc * L, Vt = Math.PI * R * R * Lt, m = (V: number, r: number, l: number) => V * (r * r / 2 + l * l / 12); return Math.sqrt(Math.abs((d1 * m(Vc, rc, L) + d2 * m(Vt, R, Lt)) / (d1 * Vc + d2 * Vt))); },
    reff: (p) => Math.cbrt(((p.core_radius + p.thickness) ** 2 * (p.length + 2 * p.thickness)) * 0.75) },
  { id: 'ellipsoid', name: 'Ellipsoid of revolution', size: 'r_equatorial',
    params: [P('r_polar', 'Polar radius', 'Å', 100, 1, 1e5, true, 'semi-axis along the symmetry axis; larger than the equatorial radius gives a prolate (cigar) shape'), P('r_equatorial', 'Equatorial radius', 'Å', 30, 1, 1e5, true, 'semi-axis perpendicular to the symmetry axis'), ...COMMON(1.41)],
    a2: (q, p) => { const Rp = p.r_polar, Re = p.r_equatorial, V = (4 / 3) * Math.PI * Rp * Re * Re, d = p.rho - p.rhos, panels = Math.max(1, Math.min(120, Math.ceil((q * Math.max(Rp, Re)) / 4)));
      const I = integrate01((u) => sphereAmp(q * Math.sqrt(Re * Re * (1 - u * u) + Rp * Rp * u * u)) ** 2, panels); return (d * V) ** 2 * I; },
    vol: (p) => (4 / 3) * Math.PI * p.r_polar * p.r_equatorial ** 2, rg: (p) => Math.sqrt((2 * p.r_equatorial ** 2 + p.r_polar ** 2) / 5), reff: (p) => Math.cbrt(p.r_polar * p.r_equatorial ** 2) },
  { id: 'coil', name: 'Gaussian coil (polymer)', size: 'rg',
    params: [P('rg', 'Radius of gyration', 'Å', 40, 1, 1e4, true, 'size of the polymer coil'), P('vchain', 'Volume per chain', 'Å³', 1e5, 1, 1e9, false, 'volume of one polymer chain (molar volume / Avogadro)'), ...COMMON(1.41)],
    a2: (q, p) => { const x = q * q * p.rg * p.rg, D = x < 1e-4 ? 1 - x / 3 + (x * x) / 12 : (2 * (Math.exp(-x) + x - 1)) / (x * x), a = (p.rho - p.rhos) * p.vchain; return a * a * D; },
    vol: (p) => p.vchain, rg: (p) => p.rg, reff: (p) => Math.cbrt((3 * p.vchain) / (4 * Math.PI)) },
];
export const modelOf = (id: string) => MODELS.find((m) => m.id === id)!;
export const defaults = (m: ModelDef): Params => Object.fromEntries(m.params.map((d) => [d.id, d.def]));

// ---------- hard-sphere structure factor (Percus-Yevick) ----------
const SC1 = [1 / 3, -1 / 30, 1 / 840, -1 / 45360, 1 / 3991680, -1 / 518918400, 1 / 93405312000];
const SC2 = [1 / 4, -1 / 36, 1 / 960, -1 / 50400, 1 / 4354560, -1 / 558835200, 1 / 99632332800];
const SC3 = [1 / 6, -1 / 48, 1 / 1200, -1 / 60480, 1 / 5080320, -1 / 638668800, 1 / 112086835200];
const poly = (c: number[], x2: number) => c.reduceRight((s, v) => s * x2 + v, 0);
/** Percus-Yevick hard-sphere structure factor for sphere radius R and volume fraction eta. */
export function hardSphere(q: number, R: number, eta: number): number {
  const A = 2 * q * R, om = 1 - eta, a = (1 + 2 * eta) ** 2 / om ** 4, b = (-6 * eta * (1 + eta / 2) ** 2) / om ** 4, g = (eta * a) / 2;
  let GA: number; // G(A)/A
  if (A < 0.5) { const A2 = A * A; GA = a * poly(SC1, A2) + b * poly(SC2, A2) + g * poly(SC3, A2); }
  else { const s = Math.sin(A), c = Math.cos(A);
    GA = (a * (s - A * c)) / (A * A * A) + (b * (2 * A * s + (2 - A * A) * c - 2)) / A ** 4 + (g * (-(A ** 4) * c + 4 * ((3 * A * A - 6) * c + (A ** 3 - 6 * A) * s + 6))) / A ** 6; }
  return 1 / (1 + 24 * eta * GA);
}
// ---------- polydispersity ----------
export type Dist = 'gaussian' | 'lognormal' | 'schulz';
/** Grid of sizes and probabilities (sum 1) for a mean size r0 and relative width p = sigma / r0. */
export function sizeGrid(r0: number, p: number, dist: Dist, n = 25): { r: number[]; w: number[] } {
  if (!(p > 1e-4)) return { r: [r0], w: [1] };
  const r: number[] = [], w: number[] = [];
  if (dist === 'gaussian') {
    const lo = Math.max(r0 * 1e-3, r0 * (1 - 3.5 * p)), hi = r0 * (1 + 3.5 * p);
    for (let i = 0; i < n; i++) { const x = lo + ((hi - lo) * i) / (n - 1); r.push(x); w.push(Math.exp(-0.5 * ((x - r0) / (p * r0)) ** 2)); }
  } else if (dist === 'lognormal') {
    for (let i = 0; i < n; i++) { const t = -3.5 + (7 * i) / (n - 1); r.push(r0 * Math.exp(p * t)); w.push(Math.exp(-0.5 * t * t)); }
  } else {
    const k = 1 / (p * p), th = r0 / k, sd = p * r0, lo = Math.max(r0 * 1e-3, r0 - 4 * sd), hi = r0 + 6 * sd + 1e-9;
    for (let i = 0; i < n; i++) { const x = lo + ((hi - lo) * i) / (n - 1); r.push(x); w.push(Math.exp((k - 1) * Math.log(x / th) - x / th)); }
  }
  const s = w.reduce((a, b) => a + b, 0);
  return { r, w: w.map((x) => x / s) };
}

export type Setup = { model: ModelId; p: Params; pd: number; dist: Dist; bkg: number; hs: boolean; rhs?: number; npts?: number };
export const UNIT = 1e-4; // (1e-6/Å²)² x Å³ / Å³  ->  1/Å, times 1e8 to 1/cm
/** Intensity in 1/cm at each q. Dilute particles unless hs is on (then P(q) S(q) with the decoupling approximation). */
export function intensity(qs: number[], s: Setup): number[] {
  const m = modelOf(s.model), r0 = s.p[m.size], g = sizeGrid(r0, s.pd, s.dist, s.npts ?? 25);
  const ps = g.r.map((r) => ({ ...s.p, [m.size]: r }));
  const vavg = ps.reduce((t, p, i) => t + g.w[i] * m.vol(p), 0);
  const rhs = s.hs ? (s.rhs && s.rhs > 0 ? s.rhs : m.reff(s.p)) : 0;
  return qs.map((q) => {
    let a = 0; for (let i = 0; i < ps.length; i++) a += g.w[i] * m.a2(q, ps[i]);
    const S = s.hs ? hardSphere(q, rhs, s.p.phi) : 1;
    return UNIT * s.p.phi * (a / vavg) * S + s.bkg;
  });
}

// ---------- Guinier and Porod ----------
export type Guinier = { rg: number; rgErr: number; i0: number; i0Err: number; n: number; qRgMax: number; slope: number; r2: number };
export type GuinierMode = 'globular' | 'rod' | 'sheet';
/** Straight-line fit of ln(I), ln(qI) or ln(q^2 I) against q^2; the slope gives Rg, the cross-section radius or the thickness. */
export function guinier(q: number[], I: number[], sig: (number | undefined)[], qmin: number, qmax: number, mode: GuinierMode = 'globular'): Guinier | { error: string } {
  const x: number[] = [], y: number[] = [], w: number[] = [];
  q.forEach((qq, i) => { if (qq >= qmin && qq <= qmax && I[i] > 0) { const f = mode === 'globular' ? 1 : mode === 'rod' ? qq : qq * qq; x.push(qq * qq); y.push(Math.log(f * I[i])); const s = sig[i]; w.push(s && s > 0 ? (I[i] / s) ** 2 : 1); } });
  if (x.length < 3) return { error: 'Fewer than 3 points with positive intensity lie in the Guinier range. Widen the range.' };
  const S = w.reduce((a, b) => a + b, 0), Sx = x.reduce((a, v, i) => a + w[i] * v, 0), Sy = y.reduce((a, v, i) => a + w[i] * v, 0), Sxx = x.reduce((a, v, i) => a + w[i] * v * v, 0), Sxy = x.reduce((a, v, i) => a + w[i] * v * y[i], 0);
  const D = S * Sxx - Sx * Sx; if (Math.abs(D) < 1e-300) return { error: 'The points in the range all have the same q.' };
  const slope = (S * Sxy - Sx * Sy) / D, icpt = (Sy * Sxx - Sx * Sxy) / D;
  const res = y.map((v, i) => v - icpt - slope * x[i]), chi = res.reduce((a, r, i) => a + w[i] * r * r, 0), dof = x.length - 2;
  const hasSig = sig.some((s) => s && s > 0), sc = hasSig ? 1 : dof > 0 ? chi / dof / (w[0] || 1) : 0;
  const varS = (hasSig ? 1 : sc) * (S / D), varI = (hasSig ? 1 : sc) * (Sxx / D);
  const ym = Sy / S, tot = y.reduce((a, v, i) => a + w[i] * (v - ym) ** 2, 0), r2 = tot > 0 ? 1 - chi / tot : 1;
  if (!(slope < 0)) return { error: 'The line in this range does not fall with q², so there is no Guinier region here. Choose a lower q range.' };
  const k = mode === 'globular' ? 3 : mode === 'rod' ? 2 : 12, rg = Math.sqrt(-k * slope), rgErr = (k * Math.sqrt(varS)) / (2 * rg);
  const i0 = Math.exp(icpt), qm = Math.sqrt(Math.max(...x));
  return { rg, rgErr, i0, i0Err: i0 * Math.sqrt(Math.max(varI, 0)), n: x.length, qRgMax: mode === 'globular' ? qm * rg : qm * rg, slope, r2 };
}
/** Picks the largest q range starting at the lowest q with q_max x Rg <= 1.3, iterating Rg (globular particles). */
export function autoGuinier(q: number[], I: number[], sig: (number | undefined)[], limit = 1.3): { qmin: number; qmax: number; g: Guinier } | { error: string } {
  const idx = q.map((_, i) => i).filter((i) => I[i] > 0).sort((a, b) => q[a] - q[b]); if (idx.length < 4) return { error: 'Need at least 4 points with positive intensity.' };
  let qmax = q[idx[Math.min(idx.length - 1, Math.max(5, Math.floor(idx.length / 4)))]], g: Guinier | { error: string } = { error: 'x' };
  for (let it = 0; it < 12; it++) {
    g = guinier(q, I, sig, q[idx[0]], qmax); if ('error' in g) return g;
    const nq = Math.max(q[idx[2]], limit / g.rg); if (Math.abs(nq - qmax) < 1e-6 * qmax) break; qmax = nq;
  }
  return { qmin: q[idx[0]], qmax, g: g as Guinier };
}
export type Porod = { exponent: number; err: number; n: number; K: number };
/** Log-log slope at high q (exponent P in I ~ q^-P) and the Porod constant K = mean of I q^4. */
export function porod(q: number[], I: number[], qmin: number, qmax: number): Porod | { error: string } {
  const x: number[] = [], y: number[] = [];
  q.forEach((qq, i) => { if (qq >= qmin && qq <= qmax && I[i] > 0 && qq > 0) { x.push(Math.log(qq)); y.push(Math.log(I[i])); } });
  if (x.length < 3) return { error: 'Fewer than 3 points with positive intensity lie in the Porod range.' };
  const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n, sxx = x.reduce((a, v) => a + (v - mx) ** 2, 0), sxy = x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0);
  if (sxx <= 0) return { error: 'The points in the range all have the same q.' };
  const slope = sxy / sxx, res = y.reduce((a, v, i) => a + (v - my - slope * (x[i] - mx)) ** 2, 0), err = n > 2 ? Math.sqrt(res / (n - 2) / sxx) : NaN;
  let K = 0, c = 0; q.forEach((qq, i) => { if (qq >= qmin && qq <= qmax && I[i] > 0) { K += I[i] * qq ** 4; c++; } });
  return { exponent: -slope, err, n, K: K / c };
}
/** Scattering invariant Q* = integral of q^2 I(q) dq (1/Angstrom^3 x 1/cm), with a flat low-q and a Porod q^-4 high-q extension. */
export function invariant(q: number[], I: number[]): number {
  const idx = q.map((_, i) => i).filter((i) => I[i] > 0 && q[i] > 0).sort((a, b) => q[a] - q[b]); if (idx.length < 3) return NaN;
  let s = (I[idx[0]] * q[idx[0]] ** 3) / 3;
  for (let k = 1; k < idx.length; k++) { const a = idx[k - 1], b = idx[k]; s += 0.5 * (q[b] - q[a]) * (q[a] ** 2 * I[a] + q[b] ** 2 * I[b]); }
  const l = idx[idx.length - 1]; s += (I[l] * q[l] ** 4) / q[l];
  return s;
}
/** Specific surface (Angstrom^2 per Angstrom^3 of sample, i.e. 1/Angstrom) of a two-phase sample: pi phi (1-phi) K / Q* in consistent units. K in 1/(cm A^4), Q* in 1/(cm A^3). */
export function specificSurface(K: number, Qstar: number, phi: number): number { return (Math.PI * phi * (1 - phi) * K) / Qstar; }

// ---------- Levenberg-Marquardt ----------
export type LmResult = { p: number[]; chi2: number; dof: number; iterations: number; cov: number[][] | null; se: number[]; converged: boolean; stopped: boolean };
/** Minimises the sum of squares of resid(p) with box limits. Free parameters are the entries of `free`. Jacobian by finite differences. */
export function lmFit(resid: (p: number[]) => number[], p0: number[], lo: number[], hi: number[], free: boolean[], opt: { maxIter?: number; shouldStop?: () => boolean; onIter?: (it: number, chi2: number) => void } = {}): LmResult {
  const n = p0.length, idx = free.map((f, i) => (f ? i : -1)).filter((i) => i >= 0), m = idx.length;
  let p = p0.slice(), r = resid(p), chi2 = r.reduce((a, b) => a + b * b, 0), lam = 1e-3, it = 0, converged = false, stopped = false;
  const jac = (pp: number[], r0: number[]) => {
    const J: number[][] = r0.map(() => new Array(m).fill(0));
    idx.forEach((k, c) => { const h = Math.max(Math.abs(pp[k]) * 1e-6, 1e-12), q = pp.slice(); q[k] = pp[k] + h * (pp[k] + h > hi[k] ? -1 : 1); const d = q[k] - pp[k], r1 = resid(q); for (let i = 0; i < r0.length; i++) J[i][c] = (r1[i] - r0[i]) / d; });
    return J;
  };
  const solve = (A: number[][], b: number[]): number[] | null => {
    const N = b.length, M = A.map((row, i) => [...row, b[i]]);
    for (let c = 0; c < N; c++) { let pv = c; for (let i = c + 1; i < N; i++) if (Math.abs(M[i][c]) > Math.abs(M[pv][c])) pv = i; if (Math.abs(M[pv][c]) < 1e-300) return null; [M[c], M[pv]] = [M[pv], M[c]]; for (let i = c + 1; i < N; i++) { const f = M[i][c] / M[c][c]; for (let j = c; j <= N; j++) M[i][j] -= f * M[c][j]; } }
    const x = new Array(N).fill(0); for (let i = N - 1; i >= 0; i--) { let s = M[i][N]; for (let j = i + 1; j < N; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; } return x;
  };
  if (m === 0) return { p, chi2, dof: r.length, iterations: 0, cov: null, se: p.map(() => 0), converged: true, stopped: false };
  const maxIter = opt.maxIter ?? 60;
  for (; it < maxIter; it++) {
    if (opt.shouldStop?.()) { stopped = true; break; }
    const J = jac(p, r), JTJ = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => J.reduce((s, row) => s + row[a] * row[b], 0))), g = Array.from({ length: m }, (_, a) => J.reduce((s, row, i) => s + row[a] * r[i], 0));
    let improved = false;
    for (let tries = 0; tries < 12; tries++) {
      const A = JTJ.map((row, a) => row.map((v, b) => (a === b ? v * (1 + lam) + 1e-300 : v)));
      const d = solve(A, g.map((v) => -v)); if (!d) { lam *= 10; continue; }
      const q = p.slice(); idx.forEach((k, c) => { let v = p[k] + d[c]; const lim = Math.abs(p[k]) * 0.5 + 1e-12; v = Math.min(p[k] + lim, Math.max(p[k] - lim, v)); q[k] = Math.min(hi[k], Math.max(lo[k], v)); });
      const r1 = resid(q), c1 = r1.reduce((a, b) => a + b * b, 0);
      if (Number.isFinite(c1) && c1 < chi2) { const rel = (chi2 - c1) / chi2; p = q; r = r1; chi2 = c1; lam = Math.max(lam / 5, 1e-12); improved = true; if (rel < 1e-10) converged = true; break; }
      lam *= 5;
    }
    opt.onIter?.(it + 1, chi2);
    if (!improved) { converged = true; break; }
    if (converged) break;
  }
  const J = jac(p, r), JTJ = Array.from({ length: m }, (_, a) => Array.from({ length: m }, (_, b) => J.reduce((s, row) => s + row[a] * row[b], 0)));
  const inv = invertSym(JTJ), cov: number[][] = Array.from({ length: n }, () => new Array(n).fill(NaN)), se = new Array(n).fill(0);
  if (inv) idx.forEach((a, i) => idx.forEach((b, j) => { cov[a][b] = inv[i][j]; })), idx.forEach((a, i) => { se[a] = Math.sqrt(Math.max(inv[i][i], 0)); });
  else idx.forEach((a) => { se[a] = NaN; });
  return { p, chi2, dof: r.length - m, iterations: it, cov: inv ? cov : null, se, converged, stopped };
}
function invertSym(M: number[][]): number[][] | null {
  const n = M.length, A = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; if (Math.abs(A[p][c]) < 1e-300) return null; [A[c], A[p]] = [A[p], A[c]]; const d = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c]; if (f) for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; } }
  return A.map((r) => r.slice(n));
}

// ---------- fitting data with a model ----------
export type FitInput = { q: number[]; I: number[]; sigma?: number[]; setup: Setup; fitIds: string[]; fitPd: boolean; fitBkg: boolean; relative: number };
export type FitOutput = { setup: Setup; chi2: number; redChi2: number; dof: number; names: string[]; values: number[]; se: number[]; iterations: number; converged: boolean; stopped: boolean; weighting: string };
export function fitData(inp: FitInput, shouldStop?: () => boolean, onIter?: (it: number, chi2: number) => void): FitOutput | { error: string } {
  const m = modelOf(inp.setup.model), names = [...inp.fitIds, ...(inp.fitPd ? ['pd'] : []), ...(inp.fitBkg ? ['bkg'] : [])];
  const q: number[] = [], I: number[] = [], sg: number[] = [];
  inp.q.forEach((qq, i) => { const s = inp.sigma ? inp.sigma[i] : inp.relative * Math.abs(inp.I[i]); if (qq > 0 && Number.isFinite(inp.I[i]) && s > 0) { q.push(qq); I.push(inp.I[i]); sg.push(s); } });
  if (q.length < names.length + 2) return { error: `Need at least ${names.length + 2} usable points to fit ${names.length} parameters (found ${q.length}). Points need q > 0 and a positive uncertainty.` };
  const get = (p: number[]): Setup => { const s: Setup = { ...inp.setup, p: { ...inp.setup.p } }; let k = 0; for (const id of inp.fitIds) s.p[id] = p[k++]; if (inp.fitPd) s.pd = p[k++]; if (inp.fitBkg) s.bkg = p[k++]; return s; };
  const p0 = names.map((n) => (n === 'pd' ? inp.setup.pd : n === 'bkg' ? inp.setup.bkg : inp.setup.p[n]));
  const lo = names.map((n) => (n === 'pd' ? 0 : n === 'bkg' ? -1e9 : m.params.find((d) => d.id === n)!.min)), hi = names.map((n) => (n === 'pd' ? 0.6 : n === 'bkg' ? 1e9 : m.params.find((d) => d.id === n)!.max));
  const res = lmFit((p) => { const mod = intensity(q, get(p)); return mod.map((v, i) => (I[i] - v) / sg[i]); }, p0, lo, hi, names.map(() => true), { maxIter: 80, shouldStop, onIter });
  const redChi2 = res.chi2 / Math.max(res.dof, 1), scale = inp.sigma ? 1 : redChi2;
  return { setup: get(res.p), chi2: res.chi2, redChi2, dof: res.dof, names, values: res.p, se: res.se.map((s) => s * Math.sqrt(scale)), iterations: res.iterations, converged: res.converged, stopped: res.stopped, weighting: inp.sigma ? 'from the uncertainty column' : `${+(inp.relative * 100).toPrecision(3)} % of each intensity (errors scaled by the fit)` };
}

// ---------- example data ----------
/** Deterministic pseudo-random numbers (mulberry32) so the built-in example is the same every time. */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
/** Synthetic measurement: polydisperse spheres, radius 50 Å, 12 % width, phi 0.01, contrast 1.41 vs 6.36, with 4 % noise. Made up for the example. */
export function exampleData(n = 70): { q: number[]; I: number[]; sigma: number[] } {
  const q = Array.from({ length: n }, (_, i) => 0.006 * Math.pow(0.4 / 0.006, i / (n - 1)));
  const clean = intensity(q, { model: 'sphere', p: { ...defaults(modelOf('sphere')), radius: 50, phi: 0.01, rho: 1.41, rhos: 6.36 }, pd: 0.12, dist: 'gaussian', bkg: 0.02, hs: false });
  const r = rng(20261208), sigma = clean.map((v) => 0.04 * v + 0.001), I = clean.map((v, i) => v + sigma[i] * gauss(r));
  return { q, I, sigma };
}
