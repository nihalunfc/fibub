// Micromagnetics basics: Stoner-Wohlfarth hysteresis and astroid, macrospin Landau-Lifshitz-Gilbert dynamics, ferromagnetic resonance
// (Smit-Beljers / Kittel) for any ellipsoid with uniaxial anisotropy, and 1D domain walls. SI units. Plain TypeScript, no DOM.
export const MU0 = 4e-7 * Math.PI;
export const G_FREE = 2.00231930436; // free-electron g factor (CODATA)
const GAMMA_FREE = 1.760859630e11; // electron gyromagnetic ratio |gamma_e| in rad s^-1 T^-1 at g = G_FREE
export let GAMMA = GAMMA_FREE; // module DEFAULT gamma = g mu_B / hbar, rad s^-1 T^-1 (changed only by the deprecated setGFactor)
export let GAMMA0 = MU0 * GAMMA; // in m A^-1 s^-1
/**
 * DEPRECATED, and GLOBAL: sets the module-wide default g factor (gamma = g mu_B / hbar), so every later call in the session that does not carry
 * its own `Cfg.g` is affected until you call it again. The safe way is the per-config field `Cfg.g` (and the optional `g` argument of `kittel.*` and
 * `linewidthFWHM`), which never touches the module default. Returns false for a bad g.
 */
export function setGFactor(g: number): boolean {
  if (!(g > 0.5 && g < 10)) return false;
  GAMMA = (GAMMA_FREE * g) / G_FREE; GAMMA0 = MU0 * GAMMA; return true;
}
export const gFactor = () => (GAMMA * G_FREE) / GAMMA_FREE;
const validG = (g: unknown): g is number => typeof g === 'number' && g > 0.5 && g < 10;
/** gamma in rad s^-1 T^-1 for a config: its own g if it has one, else the module default */
const gammaOf = (c?: { g?: number }): number => (c && validG(c.g) ? (GAMMA_FREE * c.g) / G_FREE : GAMMA);
const gamma0Of = (c?: { g?: number }): number => (c && validG(c.g) ? MU0 * gammaOf(c) : GAMMA0);

export type V3 = [number, number, number];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: V3): V3 => { const n = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

export type Material = { name: string; Ms: number; K1: number; A: number; alpha: number; note?: string };
/** typical room-temperature values (Ms in A/m, K1 uniaxial in J/m^3, exchange stiffness A in J/m, Gilbert damping) */
export const MATERIALS: Material[] = [
  { name: 'Cobalt (hcp)', Ms: 1.42e6, K1: 4.1e5, A: 1.3e-11, alpha: 0.01 },
  { name: 'Permalloy (Ni80Fe20)', Ms: 8.0e5, K1: 0, A: 1.3e-11, alpha: 0.008 },
  { name: 'Nickel', Ms: 4.9e5, K1: 0, A: 0.9e-11, alpha: 0.03 },
  { name: 'Iron (K1 set to zero: cubic)', Ms: 1.71e6, K1: 0, A: 2.1e-11, alpha: 0.002 },
  { name: 'CoFeB (thin-film electrode)', Ms: 1.1e6, K1: 0, A: 1.5e-11, alpha: 0.005 },
  { name: 'Nd2Fe14B (hard magnet)', Ms: 1.28e6, K1: 4.9e6, A: 0.77e-11, alpha: 0.05 },
  { name: 'FePt (L10, recording media)', Ms: 1.1e6, K1: 6.6e6, A: 1.0e-11, alpha: 0.05 },
  { name: 'YIG (yttrium iron garnet)', Ms: 0.176 / MU0, // mu0 Ms = 0.176 T, the textbook room-temperature value, so Ms = 140 056 A/m (this was typed as 1.4e5 until 2026-12-08)
     K1: 0, A: 0.4e-11, alpha: 3e-4 },
];

// ---------------------------------------------------------------- demagnetising factors
/** Demagnetising factors (Nx, Ny, Nz) of an ellipsoid with semi-axes a, b, c, by the Osborn integral, N_i = (abc/2) int ds / ((s + a_i^2) sqrt((s+a^2)(s+b^2)(s+c^2))). */
export function demagEllipsoid(a: number, b: number, c: number): V3 {
  const ax = [a, b, c], k = a * b * c / 2;
  const f = (i: number) => {
    // substitute s = t / (1 - t) over t in [0, 1): ds = dt / (1 - t)^2; Simpson with endpoint handling via s = u^3 spread
    const N = 4000; let sum = 0;
    for (let n = 0; n <= N; n++) {
      const t = n / N, w = n === 0 || n === N ? 1 : n % 2 ? 4 : 2;
      if (t >= 1) { // limit: integrand * ds/dt ~ (1-t)^-2 * s^{-5/2} -> 0
        continue;
      }
      const s = t / (1 - t), g = 1 / ((s + ax[i] * ax[i]) * Math.sqrt((s + a * a) * (s + b * b) * (s + c * c))) / ((1 - t) * (1 - t));
      sum += w * g;
    }
    return (k * sum) / (3 * N);
  };
  const r: V3 = [f(0), f(1), f(2)], t = r[0] + r[1] + r[2];
  return [r[0] / t, r[1] / t, r[2] / t];
}

/** Closed forms for a spheroid with symmetry axis z: ratio = c / a (>1 prolate, <1 oblate). Returns [Nxy, Nxy, Nz]. */
export function demagSpheroid(ratio: number): V3 {
  if (Math.abs(ratio - 1) < 1e-9) return [1 / 3, 1 / 3, 1 / 3];
  let Nz: number;
  if (ratio > 1) { const m = ratio, s = Math.sqrt(m * m - 1); Nz = (1 / (m * m - 1)) * ((m / (2 * s)) * Math.log((m + s) / (m - s)) - 1); }
  else { const m = ratio, s = Math.sqrt(1 - m * m); Nz = (1 / (1 - m * m)) * (1 - (m / s) * Math.asin(s)); }
  return [(1 - Nz) / 2, (1 - Nz) / 2, Nz];
}

export type Shape = { id: string; name: string; N: V3; note: string };
export const SHAPES: Shape[] = [
  { id: 'sphere', name: 'Sphere', N: [1 / 3, 1 / 3, 1 / 3], note: 'no shape anisotropy' },
  { id: 'filmip', name: 'Thin film, field in the plane (film plane is x-z, normal is y)', N: [0, 1, 0], note: 'N = 1 along the film normal (y)' },
  { id: 'filmoop', name: 'Thin film, normal along z (z is out of plane)', N: [0, 0, 1], note: 'N = 1 along z, the film normal' },
  { id: 'needle', name: 'Long needle along z', N: [0.5, 0.5, 0], note: 'N = 1/2 across, 0 along the axis' },
  { id: 'prolate', name: 'Prolate spheroid, length : width = 3 : 1 (axis z)', N: [...demagSpheroid(3).slice(0, 3)] as V3, note: 'computed from the spheroid formula' },
  { id: 'custom', name: 'Custom (Nx, Ny, Nz)', N: [0, 0, 1], note: 'N values add up to 1' },
];

// ---------------------------------------------------------------- Stoner-Wohlfarth
/** reduced energy density e = E / (2K) = (1/2) sin^2(phi) - h cos(phi - psi), h = mu0 Ms H / (2K), angles from the easy axis */
export const swEnergy = (phi: number, h: number, psi: number) => 0.5 * Math.sin(phi) ** 2 - h * Math.cos(phi - psi);
export const swSwitching = (psi: number) => { const c = Math.abs(Math.cos(psi)), s = Math.abs(Math.sin(psi)); return 1 / Math.pow(Math.pow(c, 2 / 3) + Math.pow(s, 2 / 3), 1.5); };
export const swAnisotropyField = (Ms: number, K: number) => (2 * K) / (MU0 * Ms); // H_K in A/m

export type Loop = { h: number[]; mH: number[]; mPar: number[]; phi: number[]; hc: number; hSwitch: number; mr: number; jumps: number[] };

/** Hysteresis loop: field magnitude from +hmax down to -hmax and back (h in units of H_K), magnetisation tracked as the local energy minimum. */
export function swLoop(psi: number, hmax: number, n = 400): Loop {
  const hs: number[] = [];
  for (let i = 0; i <= n; i++) hs.push(hmax - (2 * hmax * i) / n);
  for (let i = 1; i <= n; i++) hs.push(-hmax + (2 * hmax * i) / n);
  let phi = psi * 0.2 + 1e-6; // start near the field direction (positive saturation), nudged off exact symmetry
  const relax = (h: number) => {
    const dEdphi = (p: number) => 0.5 * Math.sin(2 * p) + h * Math.sin(p - psi), d2 = (p: number) => Math.cos(2 * p) + h * Math.cos(p - psi);
    const eta = 0.4 / (1 + Math.abs(h));
    for (let it = 0; it < 60000; it++) { const g = dEdphi(phi); if (Math.abs(g) < 1e-9 && d2(phi) < 0) { phi += 1e-4; continue; } if (Math.abs(g) < 1e-13) break; if (Math.abs(g) < 1e-4 && d2(phi) > 1e-3) { phi -= g / d2(phi); } else phi -= eta * g; }
  };
  relax(hs[0]);
  const out: Loop = { h: [], mH: [], mPar: [], phi: [], hc: NaN, hSwitch: NaN, mr: NaN, jumps: [] };
  let prev = phi, prevH = hs[0];
  for (let i = 0; i < hs.length; i++) {
    relax(hs[i]);
    out.h.push(hs[i]); out.phi.push(phi); out.mPar.push(Math.cos(phi)); out.mH.push(Math.cos(phi - psi));
    if (i > 0 && Math.abs(phi - prev) > 0.5) out.jumps.push(i);
    prev = phi; prevH = hs[i];
  }
  void prevH;
  // descending branch is the first half: coercivity = field where m_H crosses zero, switching field = where the jump happened
  const half = n;
  for (let i = 1; i <= half; i++) if (out.mH[i - 1] > 0 && out.mH[i] <= 0) { const t = out.mH[i - 1] / (out.mH[i - 1] - out.mH[i]); out.hc = Math.abs(out.h[i - 1] + t * (out.h[i] - out.h[i - 1])); break; }
  for (let i = 1; i <= half; i++) if (Math.abs(out.phi[i] - out.phi[i - 1]) > 0.5) { out.hSwitch = Math.abs(out.h[i]); break; }
  const i0 = out.h.findIndex((v, k) => k > 0 && v <= 0 && out.h[k - 1] > 0); out.mr = i0 >= 0 ? Math.abs(out.mH[i0]) : NaN;
  return out;
}

/** The astroid: (h_par, h_perp) = (-cos^3 t, sin^3 t); inside it there are two stable states, outside one. */
export function swAstroid(n = 200): { hpar: number[]; hperp: number[] } {
  const hpar: number[] = [], hperp: number[] = [];
  for (let i = 0; i <= n; i++) { const t = (2 * Math.PI * i) / n; hpar.push(-(Math.cos(t) ** 3)); hperp.push(Math.sin(t) ** 3); }
  return { hpar, hperp };
}
/** number of stable states at reduced field (h_par, h_perp): 2 inside the astroid, 1 outside */
export const swStates = (hpar: number, hperp: number) => (Math.abs(hpar) ** (2 / 3) + Math.abs(hperp) ** (2 / 3) < 1 ? 2 : 1);

// ---------------------------------------------------------------- macrospin dynamics
/**
 * Macrospin configuration (SI). Ms in A/m, K1 uniaxial anisotropy in J/m^3 (easy axis +z when K1 > 0), N the demagnetising factors along x, y, z.
 * Optional `K1c`: cubic anisotropy constant in J/m^3, energy density K1c (mx^2 my^2 + my^2 mz^2 + mz^2 mx^2) with the crystal axes along the lab x, y, z.
 * K1c > 0 makes the <100> directions easy (iron), K1c < 0 makes <111> easy (nickel). Absent or 0: the uniaxial path is unchanged.
 * Optional `g`: this config's g factor (default: the module default, free-electron g). Unlike setGFactor it leaks nowhere.
 */
export type Cfg = { Ms: number; K1: number; N: V3; alpha: number; K1c?: number; g?: number };

/** gradient of the cubic energy density K1c (mx^2 my^2 + my^2 mz^2 + mz^2 mx^2) with respect to m (J/m^3) */
function cubGrad(m: V3, K: number): V3 {
  const x2 = m[0] * m[0], y2 = m[1] * m[1], z2 = m[2] * m[2];
  return [2 * K * m[0] * (y2 + z2), 2 * K * m[1] * (x2 + z2), 2 * K * m[2] * (x2 + y2)];
}
/** bilinear form a . Hessian(cubic energy at m) . b (J/m^3) */
function cubHess(a: V3, b: V3, m: V3, K: number): number {
  const x2 = m[0] * m[0], y2 = m[1] * m[1], z2 = m[2] * m[2];
  return 2 * K * ((y2 + z2) * a[0] * b[0] + (x2 + z2) * a[1] * b[1] + (x2 + y2) * a[2] * b[2] + 2 * m[0] * m[1] * (a[0] * b[1] + a[1] * b[0]) + 2 * m[0] * m[2] * (a[0] * b[2] + a[2] * b[0]) + 2 * m[1] * m[2] * (a[1] * b[2] + a[2] * b[1]));
}
const cubEnergy = (m: V3, K: number) => K * (m[0] ** 2 * m[1] ** 2 + m[1] ** 2 * m[2] ** 2 + m[2] ** 2 * m[0] ** 2);

/** Effective field (A/m) on the unit magnetisation m: applied + uniaxial anisotropy (easy axis z) + demagnetising field. */
export function heff(m: V3, c: Cfg, H: V3): V3 {
  const hk = (2 * c.K1) / (MU0 * c.Ms);
  if (c.K1c) { const g = cubGrad(m, c.K1c), f = -1 / (MU0 * c.Ms); return [H[0] - c.N[0] * c.Ms * m[0] + f * g[0], H[1] - c.N[1] * c.Ms * m[1] + f * g[1], H[2] + hk * m[2] - c.N[2] * c.Ms * m[2] + f * g[2]]; }
  return [H[0] - c.N[0] * c.Ms * m[0], H[1] - c.N[1] * c.Ms * m[1], H[2] + hk * m[2] - c.N[2] * c.Ms * m[2]];
}
/** energy density in J/m^3, measured so that it is zero for m along the easy axis with no field and no demagnetising energy */
export function energy(m: V3, c: Cfg, H: V3): number {
  if (c.K1c) return c.K1 * (1 - m[2] * m[2]) + cubEnergy(m, c.K1c) + 0.5 * MU0 * c.Ms * c.Ms * (c.N[0] * m[0] ** 2 + c.N[1] * m[1] ** 2 + c.N[2] * m[2] ** 2) - MU0 * c.Ms * dot(m, H);
  return c.K1 * (1 - m[2] * m[2]) + 0.5 * MU0 * c.Ms * c.Ms * (c.N[0] * m[0] ** 2 + c.N[1] * m[1] ** 2 + c.N[2] * m[2] ** 2) - MU0 * c.Ms * dot(m, H);
}
function llg(m: V3, c: Cfg, H: V3): V3 {
  const he = heff(m, c, H), mxh = cross(m, he), mxmxh = cross(m, mxh), f = -gamma0Of(c) / (1 + c.alpha * c.alpha);
  return [f * (mxh[0] + c.alpha * mxmxh[0]), f * (mxh[1] + c.alpha * mxmxh[1]), f * (mxh[2] + c.alpha * mxmxh[2])];
}
export type Trace = { t: number[]; m: V3[]; e: number[]; steps: number; dt: number };

/** Integrate the Landau-Lifshitz-Gilbert equation with RK4 (renormalising m each step). Field vector H in A/m, constant after t = 0. */
export function llgTimestep(c: Cfg, H: V3): number {
  const hk = (2 * Math.abs(c.K1) + 4 * Math.abs(c.K1c ?? 0)) / (MU0 * c.Ms), hmag = Math.hypot(...H), nmax = c.Ms * Math.max(...c.N, 0);
  return (2 * Math.PI) / (gamma0Of(c) * (hmag + hk + nmax + 1)) / 60;
}
export function simulateLLG(m0: V3, c: Cfg, H: V3, tEnd: number, nOut = 600, dtMax?: number): Trace {
  const hk = (2 * Math.abs(c.K1) + 4 * Math.abs(c.K1c ?? 0)) / (MU0 * c.Ms), hmag = Math.hypot(...H), nmax = c.Ms * Math.max(...c.N, 0);
  const wmax = gamma0Of(c) * (hmag + hk + nmax + 1);
  let dt = Math.min(dtMax ?? Infinity, (2 * Math.PI) / wmax / 60);
  const total = Math.ceil(tEnd / dt);
  if (total > 4e6) dt = tEnd / 4e6;
  const nsteps = Math.ceil(tEnd / dt); dt = tEnd / nsteps;
  let m = norm(m0);
  const t: number[] = [0], ms: V3[] = [m], es: number[] = [energy(m, c, H)], every = Math.max(1, Math.floor(nsteps / nOut));
  const add = (a: V3, b: V3, s: number): V3 => [a[0] + s * b[0], a[1] + s * b[1], a[2] + s * b[2]];
  for (let i = 1; i <= nsteps; i++) {
    const k1 = llg(m, c, H), k2 = llg(add(m, k1, dt / 2), c, H), k3 = llg(add(m, k2, dt / 2), c, H), k4 = llg(add(m, k3, dt), c, H);
    m = norm([m[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]), m[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]), m[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])]);
    if (i % every === 0 || i === nsteps) { t.push(i * dt); ms.push(m); es.push(energy(m, c, H)); }
  }
  return { t, m: ms, e: es, steps: nsteps, dt };
}

/** First time the z-component of m crosses zero going from + to -, or NaN. */
export function switchingTime(tr: Trace): number {
  for (let i = 1; i < tr.t.length; i++) if (tr.m[i - 1][2] > 0 && tr.m[i][2] <= 0) { const f = tr.m[i - 1][2] / (tr.m[i - 1][2] - tr.m[i][2]); return tr.t[i - 1] + f * (tr.t[i] - tr.t[i - 1]); }
  return NaN;
}

// ---------------------------------------------------------------- equilibrium and ferromagnetic resonance (Smit-Beljers)
/** Local minimum of the energy on the unit sphere by projected gradient descent from a given start. */
export function relaxM(c: Cfg, H: V3, start: V3): V3 {
  let m = norm(start);
  const scale = Math.max(1, MU0 * c.Ms * Math.hypot(...H), Math.abs(c.K1) + 2 * Math.abs(c.K1c ?? 0), 0.5 * MU0 * c.Ms * c.Ms * Math.max(...c.N));
  const grad = (v: V3): V3 => { // dE/dm projected on the tangent plane
    const g: V3 = [MU0 * c.Ms * c.Ms * c.N[0] * v[0] - MU0 * c.Ms * H[0], MU0 * c.Ms * c.Ms * c.N[1] * v[1] - MU0 * c.Ms * H[1], MU0 * c.Ms * c.Ms * c.N[2] * v[2] - 2 * c.K1 * v[2] - MU0 * c.Ms * H[2]];
    if (c.K1c) { const cg = cubGrad(v, c.K1c); g[0] += cg[0]; g[1] += cg[1]; g[2] += cg[2]; }
    const gn = dot(g, v); return [g[0] - gn * v[0], g[1] - gn * v[1], g[2] - gn * v[2]];
  };
  let step = 0.5 / scale;
  const eps = 1e-13 * scale;
  for (let it = 0; it < 20000; it++) {
    const g = grad(m), gn = Math.hypot(...g); if (gn < 1e-8 * scale) break;
    const cand = norm([m[0] - step * g[0], m[1] - step * g[1], m[2] - step * g[2]]);
    if (energy(cand, c, H) <= energy(m, c, H) + eps) { m = cand; step *= 1.2; } else step *= 0.5;
    if (step < 1e-18 / scale) break;
  }
  // Newton polish in the tangent plane (exact for this quadratic energy up to the sphere constraint)
  for (let k = 0; k < 6; k++) {
    const g = grad(m), t = Math.abs(m[2]) < 0.9 ? ([0, 0, 1] as V3) : ([1, 0, 0] as V3), e1 = norm(cross(t, m)), e2 = cross(m, e1);
    const Q = (a: V3, b: V3) => MU0 * c.Ms * c.Ms * (c.N[0] * a[0] * b[0] + c.N[1] * a[1] * b[1] + c.N[2] * a[2] * b[2]) - 2 * c.K1 * a[2] * b[2];
    const kc = c.K1c ?? 0, lam = Q(m, m) - MU0 * c.Ms * dot(H, m) + (kc ? 4 * cubEnergy(m, kc) : 0); // m . grad(E_cubic) = 4 E_cubic (homogeneous, degree 4)
    const h11 = Q(e1, e1) + (kc ? cubHess(e1, e1, m, kc) : 0) - lam, h22 = Q(e2, e2) + (kc ? cubHess(e2, e2, m, kc) : 0) - lam, h12 = Q(e1, e2) + (kc ? cubHess(e1, e2, m, kc) : 0), det = h11 * h22 - h12 * h12;
    if (!(h11 > 0 && det > 0)) break;
    const g1 = dot(g, e1), g2 = dot(g, e2), d1 = -(h22 * g1 - h12 * g2) / det, d2 = -(h11 * g2 - h12 * g1) / det;
    const cand = norm([m[0] + d1 * e1[0] + d2 * e2[0], m[1] + d1 * e1[1] + d2 * e2[1], m[2] + d1 * e1[2] + d2 * e2[2]]);
    if (energy(cand, c, H) > energy(m, c, H) + eps) break; m = cand;
  }
  return m;
}

export type Resonance = { f: number; omega: number; m0: V3; stable: boolean; Euu: number; Evv: number; Euv: number };
/** FMR frequency from the second derivatives of the energy at equilibrium: omega = gamma / Ms sqrt(E_uu E_vv - E_uv^2) in a frame tangent to m0. */
export function resonance(c: Cfg, H: V3, starts?: V3[]): Resonance {
  const Hn = Math.hypot(...H), cand: V3[] = starts ?? [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], Hn > 0 ? [H[0] / Hn, H[1] / Hn, H[2] / Hn] : [0, 0, 1], [0.6, 0.1, 0.8]];
  let best: V3 = [0, 0, 1], be = Infinity;
  for (const s of cand) { const m = relaxM(c, H, s), e = energy(m, c, H); if (!Number.isFinite(be) || e < be - 1e-9 * Math.max(1, Math.abs(be))) { be = e; best = m; } }
  const m0 = best, e3 = m0;
  const t = Math.abs(e3[2]) < 0.9 ? ([0, 0, 1] as V3) : ([1, 0, 0] as V3);
  const e1 = norm(cross(t, e3)), e2 = cross(e3, e1);
  const q = (a: V3, b: V3) => MU0 * c.Ms * c.Ms * (c.N[0] * a[0] * b[0] + c.N[1] * a[1] * b[1] + c.N[2] * a[2] * b[2]) - 2 * c.K1 * a[2] * b[2];
  const kc = c.K1c ?? 0, lam = q(e3, e3) - MU0 * c.Ms * dot(H, e3) + (kc ? 4 * cubEnergy(e3, kc) : 0);
  const Euu = q(e1, e1) + (kc ? cubHess(e1, e1, m0, kc) : 0) - lam, Evv = q(e2, e2) + (kc ? cubHess(e2, e2, m0, kc) : 0) - lam, Euv = q(e1, e2) + (kc ? cubHess(e1, e2, m0, kc) : 0);
  const det = Euu * Evv - Euv * Euv, stable = Euu > 0 && Evv > 0 && det > 0;
  const omega = stable ? (gammaOf(c) / c.Ms) * Math.sqrt(det) : 0;
  return { f: omega / (2 * Math.PI), omega, m0, stable, Euu, Evv, Euv };
}

/** Field along the unit direction d (angle thetaH from the easy axis z, in the x-z plane) for a resonance at frequency f (Hz): scans mu0 H from 0 to bmax tesla. */
export function resonanceField(c: Cfg, f: number, thetaH: number, bmax = 5): number {
  const d: V3 = [Math.sin(thetaH), 0, Math.cos(thetaH)]; let prevM: V3 | undefined;
  const F = (b: number) => { const r = resonance(c, [d[0] * b / MU0, d[1] * b / MU0, d[2] * b / MU0], prevM ? [prevM, d] : undefined); prevM = r.m0; return r.stable ? r.f - f : -f; };
  const N = 200; let prev = F(0), pb = 0;
  for (let i = 1; i <= N; i++) { const b = (bmax * i) / N, v = F(b); if (prev < 0 && v >= 0) { let lo = pb, hi = b; for (let k = 0; k < 50; k++) { const mid = 0.5 * (lo + hi); if (F(mid) < 0) lo = mid; else hi = mid; } return 0.5 * (lo + hi); } prev = v; pb = b; }
  return NaN;
}

/** Textbook Kittel frequencies in Hz for B = mu0 H (tesla) and mu0 Ms (tesla). */
export const kittel = {
  filmInPlane: (B: number, mu0Ms: number, g?: number) => (gammaOf({ g }) / (2 * Math.PI)) * Math.sqrt(B * (B + mu0Ms)),
  filmPerpendicular: (B: number, mu0Ms: number, g?: number) => (gammaOf({ g }) / (2 * Math.PI)) * (B - mu0Ms),
  sphere: (B: number, g?: number) => (gammaOf({ g }) / (2 * Math.PI)) * B,
};
/** Gilbert-damping linewidth: full width at half maximum of the absorption in mu0 H (tesla), and peak-to-peak of the derivative */
export const linewidthFWHM = (f: number, alpha: number, g?: number) => (2 * alpha * 2 * Math.PI * f) / gammaOf({ g });
export const linewidthPP = (f: number, alpha: number, g?: number) => linewidthFWHM(f, alpha, g) / Math.sqrt(3);

// ---------------------------------------------------------------- domain walls
export type Wall = { exchangeLength: number; delta: number; width: number; sigma: number; lex: number; Q: number; rc: number; hk: number };
/** Bloch wall in a uniaxial material: E = int [A theta'^2 + K sin^2 theta] dx. delta = sqrt(A/K), width pi delta (Lilley), sigma = 4 sqrt(A K). */
export function wallParams(A: number, K: number, Ms: number): Wall {
  const delta = Math.sqrt(A / K), sigma = 4 * Math.sqrt(A * K), mu0Ms2 = MU0 * Ms * Ms;
  return { exchangeLength: Math.sqrt((2 * A) / mu0Ms2), delta, width: Math.PI * delta, sigma, lex: Math.sqrt((2 * A) / mu0Ms2), Q: (2 * K) / mu0Ms2, rc: (9 * sigma) / mu0Ms2, hk: (2 * K) / (MU0 * Ms) };
}
export const wallProfile = (x: number, delta: number) => 2 * Math.atan(Math.exp(x / delta));

/** Relax a 1D chain of n spins (spacing dx) from theta = 0 on the left to pi on the right: Newton on the discrete energy, tridiagonal solve. */
export function relaxWall(A: number, K: number, L: number, n: number, D = 0): { x: number[]; theta: number[]; energy: number; iterations: number } {
  const dx = L / (n - 1), x = Array.from({ length: n }, (_, i) => -L / 2 + i * dx);
  let th = x.map((xx) => wallProfile(xx, Math.max(dx * 2, Math.sqrt(A / K))) );
  th[0] = 0; th[n - 1] = Math.PI;
  const E = (t: number[]) => { let e = 0; for (let i = 0; i < n - 1; i++) { e += (A * (t[i + 1] - t[i]) ** 2) / dx - D * Math.sin(t[i + 1] - t[i]); } for (let i = 0; i < n; i++) e += K * Math.sin(t[i]) ** 2 * dx * (i === 0 || i === n - 1 ? 0.5 : 1); return e; };
  let it = 0;
  for (; it < 100; it++) {
    // gradient g_i = dE/dtheta_i, tridiagonal Hessian
    const g = new Array(n).fill(0), a = new Array(n).fill(0), b = new Array(n).fill(0), cc = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      const w = dx;
      const sa = Math.sin(th[i] - th[i - 1]), sb = Math.sin(th[i + 1] - th[i]);
      g[i] = (2 * A * (2 * th[i] - th[i - 1] - th[i + 1])) / dx + K * Math.sin(2 * th[i]) * w - D * (Math.cos(th[i] - th[i - 1]) - Math.cos(th[i + 1] - th[i]));
      a[i] = (-2 * A) / dx - D * sa; cc[i] = (-2 * A) / dx - D * sb; b[i] = (4 * A) / dx + 2 * K * Math.cos(2 * th[i]) * w + D * (sa + sb);
    }
    let gmax = 0; for (let i = 1; i < n - 1; i++) gmax = Math.max(gmax, Math.abs(g[i]));
    if (gmax < 1e-12 * (A / dx + K * dx)) break;
    // Thomas algorithm for H d = -g on interior nodes; add a diagonal shift if the Hessian is not positive
    const shift = 0;
    const cp = new Array(n).fill(0), dp = new Array(n).fill(0);
    cp[1] = cc[1] / (b[1] + shift); dp[1] = -g[1] / (b[1] + shift);
    for (let i = 2; i < n - 1; i++) { const den = b[i] + shift - a[i] * cp[i - 1]; cp[i] = cc[i] / den; dp[i] = (-g[i] - a[i] * dp[i - 1]) / den; }
    const d = new Array(n).fill(0); d[n - 2] = dp[n - 2]; for (let i = n - 3; i >= 1; i--) d[i] = dp[i] - cp[i] * d[i + 1];
    let s = 1; const e0 = E(th);
    for (let k = 0; k < 30; k++) { const cand = th.map((v, i) => v + s * d[i]); if (E(cand) <= e0 + 1e-18) { th = cand; break; } s *= 0.5; if (k === 29) th = th.map((v, i) => v + s * d[i]); }
  }
  return { x, theta: th, energy: E(th), iterations: it };
}

/** wall width from the numerical profile: pi / max slope (Lilley definition, 1 / max(d theta/dx) times pi... uses the tangent at the centre) */
export function profileWidth(x: number[], th: number[]): number {
  let smax = 0; for (let i = 1; i < x.length; i++) smax = Math.max(smax, (th[i] - th[i - 1]) / (x[i] - x[i - 1]));
  return Math.PI / smax;
}

// ---------------------------------------------------------------- Neel wall with interfacial DMI
export type WallDMI = { Keff: number; delta: number; width: number; sigmaBloch: number; sigmaNeel: number; Dc: number; spiral: boolean; chirality: 'none' | 'positive D' | 'negative D'; favoured: 'Bloch' | 'Neel' };
/** Wall energy per area with interfacial DMI D (J/m^2): the DMI term -D theta' integrates to -pi D for a Neel wall of the favoured chirality and 0 for a Bloch wall,
 *  so sigma_Neel = 4 sqrt(A K) - pi |D| and the profile (width pi sqrt(A/K)) is unchanged; the wall costs nothing at D_c = 4 sqrt(A K) / pi. K is the effective anisotropy
 *  (crystal plus thin-film demagnetising term). The wall's own stray-field energy, which favours Bloch walls in thicker films, is not included. */
export function wallDMI(A: number, Keff: number, D: number): WallDMI {
  const s0 = 4 * Math.sqrt(A * Keff), Dc = s0 / Math.PI, sN = s0 - Math.PI * Math.abs(D);
  return { Keff, delta: Math.sqrt(A / Keff), width: Math.PI * Math.sqrt(A / Keff), sigmaBloch: s0, sigmaNeel: sN, Dc, spiral: Math.abs(D) >= Dc, chirality: D > 0 ? 'positive D' : D < 0 ? 'negative D' : 'none', favoured: D === 0 ? 'Bloch' : 'Neel' };
}
