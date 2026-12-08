// #T1660 Galactic orbits: axisymmetric Milky Way potentials, orbit integration, rotation curves, epicycle frequencies and
// approximate actions. Units: kpc, km/s, so the time unit is kpc/(km/s) = 0.977792 Gyr. Plain TypeScript, no DOM.
//
// Potentials (all axisymmetric, so Lz is conserved):
//  - mw14: a Milky-Way-like sum of a power-law bulge with an exponential cutoff (alpha 1.8, cutoff 1.9 kpc), a
//    Miyamoto-Nagai disc and an NFW halo, scaled so the three parts contribute 5 %, 60 % and 35 % of v0^2 at R0
//    (the proportions of the well-known "MWPotential2014" model of Bovy 2015, ApJS 216, 29, rebuilt here from the formulas);
//  - mn: a single Miyamoto-Nagai disc; nfw; plummer; isochrone; kepler (point mass); log (flattened logarithmic halo).
// Every potential is scaled so the circular speed at R0 is v0.
import { gammaP, gammaQ } from './cfu.ts';
import { lgamma } from './special-functions.ts';

export const G_KPC = 4.300917270e-6; // kpc (km/s)^2 / Msun
export const GYR_PER_UNIT = 0.9777922216807891; // 1 kpc/(km/s) in Gyr
export const KMS_PER_MASYR_KPC = 4.740470463533348; // km/s for 1 mas/yr at 1 kpc

export type PotentialId = 'mw14' | 'mn' | 'nfw' | 'plummer' | 'isochrone' | 'kepler' | 'log';
export interface PotentialInfo { id: PotentialId; name: string; p1: string; p1def: number; p2?: string; p2def?: number; note: string }
export const POTENTIALS: PotentialInfo[] = [
  { id: 'mw14', name: 'Milky Way (bulge + disc + halo)', p1: 'Disc scale length a (kpc)', p1def: 3, p2: 'Disc thickness b (kpc)', p2def: 0.28, note: 'Power-law bulge with cutoff, Miyamoto-Nagai disc and NFW halo (halo scale 16 kpc), 5 %, 60 % and 35 % of v0² at R0.' },
  { id: 'mn', name: 'Miyamoto-Nagai disc', p1: 'Scale length a (kpc)', p1def: 3, p2: 'Thickness b (kpc)', p2def: 0.28, note: 'A flattened disc with a rising then falling rotation curve.' },
  { id: 'nfw', name: 'NFW halo', p1: 'Scale radius a (kpc)', p1def: 16, note: 'The dark-matter halo shape seen in simulations.' },
  { id: 'plummer', name: 'Plummer sphere', p1: 'Core radius b (kpc)', p1def: 4, note: 'A round cluster-like core.' },
  { id: 'isochrone', name: 'Isochrone', p1: 'Scale b (kpc)', p1def: 4, note: 'A round potential whose orbits are known exactly.' },
  { id: 'kepler', name: 'Point mass (Kepler)', p1: 'Not used', p1def: 1, note: 'All the mass in the centre; closed ellipses.' },
  { id: 'log', name: 'Logarithmic halo (flat rotation curve)', p1: 'Core radius (kpc)', p1def: 0.5, p2: 'Flattening q (z/R)', p2def: 0.9, note: 'A flat rotation curve at every radius, squashed by q along z.' },
];

export interface Potential {
  id: PotentialId; v0: number; R0: number;
  /** Potential energy per unit mass, (km/s)^2, at cylindrical R and height z (kpc). */
  phi(R: number, z: number): number;
  /** Radial and vertical acceleration, (km/s)^2/kpc. */
  force(R: number, z: number): [number, number];
  /** Circular speed at R in the plane, km/s, and its parts. */
  vc(R: number): number;
  parts?: { name: string; vc2: (R: number) => number }[];
  /** Escape speed from (R, z), km/s, or Infinity if the potential never levels off. */
  vesc(R: number, z: number): number;
}

type Part = { phi: (R: number, z: number) => number; force: (R: number, z: number) => [number, number] };
const sph = (f: (r: number) => number, df: (r: number) => number): Part => ({
  phi: (R, z) => f(Math.hypot(R, z)),
  force: (R, z) => { const r = Math.hypot(R, z) || 1e-300, g = -df(r); return [g * R / r, g * z / r]; },
});
const circ2 = (p: Part, R: number) => -R * p.force(R, 0)[0];

function mnPart(a: number, b: number, GM = 1): Part {
  return {
    phi: (R, z) => -GM / Math.sqrt(R * R + (a + Math.sqrt(z * z + b * b)) ** 2),
    force: (R, z) => { const B = Math.sqrt(z * z + b * b), D = Math.sqrt(R * R + (a + B) ** 2), D3 = D * D * D; return [-GM * R / D3, -GM * z * (a + B) / (B * D3)]; },
  };
}
function nfwPart(a: number, A = 1): Part {
  return sph((r) => (r < 1e-12 ? -A / a : -A * Math.log1p(r / a) / r), (r) => (r < 1e-9 ? A / (2 * a * a) * r / 1 * 0 + A / (2 * a * a) : A * Math.log1p(r / a) / (r * r) - A / (r * (r + a))));
}
const BULGE_ALPHA = 1.8, BULGE_RC = 1.9;
function bulgePart(K = 1, alpha = BULGE_ALPHA, rc = BULGE_RC): Part {
  const s = 1.5 - alpha / 2, s2 = 1 - alpha / 2, g1 = Math.exp(lgamma(s)), g2 = Math.exp(lgamma(s2));
  // G M(<r) = K g1 P(s, (r/rc)^2); potential = -K [g1 P / r + g2 Q(s2, (r/rc)^2) / rc]
  return sph(
    (r) => { const x = (r / rc) ** 2; return -K * ((r < 1e-12 ? 0 : g1 * gammaP(s, x) / r) + g2 * gammaQ(s2, x) / rc); },
    (r) => { const x = (r / rc) ** 2; return K * g1 * gammaP(s, x) / (r * r); },
  );
}
const plummerPart = (b: number, GM = 1): Part => sph((r) => -GM / Math.sqrt(r * r + b * b), (r) => GM * r / (r * r + b * b) ** 1.5);
const isoPart = (b: number, GM = 1): Part => sph((r) => -GM / (b + Math.sqrt(b * b + r * r)), (r) => { const s = Math.sqrt(b * b + r * r); return GM * r / (s * (b + s) ** 2); });
const keplerPart = (GM = 1): Part => sph((r) => -GM / (r || 1e-300), (r) => GM / (r * r || 1e-300));

/** Build a potential scaled so its circular speed at R0 is v0 (log: v0 at large R scaled to v0 at R0). */
export function makePotential(id: PotentialId, v0: number, R0: number, p1: number, p2?: number): Potential {
  const mk = (parts: { name: string; part: Part; frac?: number }[]): Potential => {
    // scale each part so its vc^2 at R0 is frac * v0^2 (single part: 1).
    const sc = parts.map((p) => ((p.frac ?? 1) * v0 * v0) / circ2(p.part, R0));
    const f = (R: number, z: number): [number, number] => { let a = 0, b = 0; parts.forEach((p, i) => { const q = p.part.force(R, z); a += sc[i] * q[0]; b += sc[i] * q[1]; }); return [a, b]; };
    const phi = (R: number, z: number) => parts.reduce((s, p, i) => s + sc[i] * p.part.phi(R, z), 0);
    return {
      id, v0, R0, phi, force: f,
      vc: (R) => Math.sqrt(Math.max(0, -R * f(R, 0)[0])),
      parts: parts.length > 1 ? parts.map((p, i) => ({ name: p.name, vc2: (R: number) => Math.max(0, -R * sc[i] * p.part.force(R, 0)[0]) })) : undefined,
      vesc: (R, z) => { const p = phi(R, z); return p < 0 ? Math.sqrt(-2 * p) : Infinity; },
    };
  };
  switch (id) {
    case 'mw14': return mk([{ name: 'Bulge', part: bulgePart(), frac: 0.05 }, { name: 'Disc', part: mnPart(p1, p2 ?? 0.28), frac: 0.6 }, { name: 'Halo', part: nfwPart(16), frac: 0.35 }]);
    case 'mn': return mk([{ name: 'Disc', part: mnPart(p1, p2 ?? 0.28) }]);
    case 'nfw': return mk([{ name: 'Halo', part: nfwPart(p1) }]);
    case 'plummer': return mk([{ name: 'Plummer', part: plummerPart(p1) }]);
    case 'isochrone': return mk([{ name: 'Isochrone', part: isoPart(p1) }]);
    case 'kepler': return mk([{ name: 'Point mass', part: keplerPart() }]);
    case 'log': {
      const rc2 = p1 * p1, q = p2 ?? 1;
      // Phi = (A/2) ln(rc^2 + R^2 + z^2/q^2); circular speed^2 at R0 = A R0^2 / (rc^2 + R0^2) = v0^2.
      const A = (v0 * v0 * (rc2 + R0 * R0)) / (R0 * R0);
      const phi = (R: number, z: number) => 0.5 * A * Math.log(rc2 + R * R + (z * z) / (q * q));
      const force = (R: number, z: number): [number, number] => { const d = rc2 + R * R + (z * z) / (q * q); return [-A * R / d, -A * z / (q * q * d)]; };
      return { id, v0, R0, phi, force, vc: (R) => Math.sqrt(A * R * R / (rc2 + R * R)), vesc: () => Infinity };
    }
  }
}

// ------------------------------------------------------------------ epicycle frequencies

export interface Epicycle { R: number; vc: number; Omega: number; kappa: number; nu: number; /** all in km/s/kpc */ ratio: number; Rg?: number }
/** Angular, radial (kappa) and vertical (nu) frequencies of a circular orbit in the plane at radius R, km/s/kpc. */
export function epicycle(P: Potential, R: number): Epicycle {
  const h = Math.max(1e-5, R * 1e-4), vc = P.vc(R), Om = vc / R;
  const fr = (x: number) => P.force(x, 0)[0];
  const dFdR = (fr(R + h) - fr(R - h)) / (2 * h);
  const k2 = -dFdR + 3 * Om * Om; // kappa^2 = d2Phi/dR2 + 3 Omega^2
  const zh = Math.max(1e-5, 1e-3);
  const nu2 = -(P.force(R, zh)[1] - P.force(R, -zh)[1]) / (2 * zh);
  const kappa = Math.sqrt(Math.max(0, k2)), nu = Math.sqrt(Math.max(0, nu2));
  return { R, vc, Omega: Om, kappa, nu, ratio: Om > 0 ? kappa / Om : NaN };
}
/** Guiding-centre radius Rg with vc(Rg) Rg = Lz (bisection), in kpc. */
export function guidingRadius(P: Potential, Lz: number): number {
  const L = Math.abs(Lz); if (L < 1e-9) return 0;
  let lo = 1e-6, hi = 1;
  while (P.vc(hi) * hi < L && hi < 1e5) hi *= 2;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (P.vc(m) * m < L) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

// ------------------------------------------------------------------ orbit integration (Cartesian, Dormand-Prince 5(4))

export type State = [number, number, number, number, number, number]; // x y z vx vy vz (kpc, km/s)
const accel = (P: Potential, s: State): [number, number, number] => {
  const R = Math.hypot(s[0], s[1]) || 1e-300, f = P.force(R, s[2]);
  return [f[0] * s[0] / R, f[0] * s[1] / R, f[1]];
};
const deriv = (P: Potential, s: State): State => { const a = accel(P, s); return [s[3], s[4], s[5], a[0], a[1], a[2]]; };

const DP = {
  c: [0, 1 / 5, 3 / 10, 4 / 5, 8 / 9, 1, 1],
  a: [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]],
  b5: [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84, 0],
  b4: [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40],
};

export interface OrbitResult {
  t: number[]; // time units kpc/(km/s)
  x: number[]; y: number[]; z: number[]; vx: number[]; vy: number[]; vz: number[];
  E: number[]; Lz: number[];
  steps: number; truncated: boolean;
}
/** Integrate for tEnd time units (negative: backwards). Adaptive steps, step never larger than tEnd/minPoints. */
export function integrate(P: Potential, s0: State, tEnd: number, opts: { rtol?: number; minPoints?: number; maxSteps?: number } = {}): OrbitResult {
  const rtol = opts.rtol ?? 1e-10, maxSteps = opts.maxSteps ?? 400000, minPts = opts.minPoints ?? 3000;
  const dir = tEnd < 0 ? -1 : 1, T = Math.abs(tEnd), hmax = T / minPts;
  const out: OrbitResult = { t: [0], x: [s0[0]], y: [s0[1]], z: [s0[2]], vx: [s0[3]], vy: [s0[4]], vz: [s0[5]], E: [], Lz: [], steps: 0, truncated: false };
  const energy = (s: State) => 0.5 * (s[3] * s[3] + s[4] * s[4] + s[5] * s[5]) + P.phi(Math.hypot(s[0], s[1]), s[2]);
  out.E.push(energy(s0)); out.Lz.push(s0[0] * s0[4] - s0[1] * s0[3]);
  let s: State = [...s0] as State, t = 0;
  const speed = Math.hypot(s0[3], s0[4], s0[5]) || 1, r0 = Math.hypot(s0[0], s0[1], s0[2]) || 1;
  let h = Math.min(hmax, 1e-3 * r0 / speed);
  let k1 = deriv(P, s);
  while (t < T - 1e-14 * T) {
    if (out.steps >= maxSteps) { out.truncated = true; break; }
    if (t + h > T) h = T - t;
    const ks: State[] = [k1];
    const stage = (i: number): State => { const y = [...s] as State; for (let j = 0; j < i; j++) { const aj = DP.a[i][j]; if (aj) for (let m = 0; m < 6; m++) y[m] += dir * h * aj * ks[j][m]; } return y; };
    for (let i = 1; i < 7; i++) ks.push(deriv(P, stage(i)));
    const y5 = [...s] as State; let errN = 0;
    for (let m = 0; m < 6; m++) {
      let d5 = 0, d4 = 0; for (let i = 0; i < 7; i++) { d5 += DP.b5[i] * ks[i][m]; d4 += DP.b4[i] * ks[i][m]; }
      y5[m] = s[m] + dir * h * d5;
      const sc = 1e-13 + rtol * Math.max(Math.abs(s[m]), Math.abs(y5[m]), m < 3 ? 0.01 : 1);
      errN = Math.max(errN, Math.abs(h * (d5 - d4)) / sc);
    }
    if (errN <= 1 || h < 1e-12) {
      t += h; s = y5; out.steps++;
      out.t.push(dir * t); out.x.push(s[0]); out.y.push(s[1]); out.z.push(s[2]); out.vx.push(s[3]); out.vy.push(s[4]); out.vz.push(s[5]);
      out.E.push(energy(s)); out.Lz.push(s[0] * s[4] - s[1] * s[3]);
      k1 = ks[6];
    }
    h = Math.min(hmax, h * Math.min(5, Math.max(0.2, 0.9 * Math.pow(Math.max(errN, 1e-10), -0.2))));
  }
  return out;
}

export interface OrbitSummary { rperi: number; rapo: number; zmax: number; e: number; Rperi: number; Rapo: number; maxdE: number; maxdLz: number }
export function summarise(o: OrbitResult): OrbitSummary {
  let rp = Infinity, ra = 0, zm = 0, Rp = Infinity, Ra = 0, dE = 0, dL = 0;
  const E0 = o.E[0], L0 = o.Lz[0];
  for (let i = 0; i < o.t.length; i++) {
    const R = Math.hypot(o.x[i], o.y[i]), r = Math.hypot(R, o.z[i]);
    rp = Math.min(rp, r); ra = Math.max(ra, r); zm = Math.max(zm, Math.abs(o.z[i])); Rp = Math.min(Rp, R); Ra = Math.max(Ra, R);
    dE = Math.max(dE, Math.abs(o.E[i] - E0) / Math.abs(E0 || 1)); dL = Math.max(dL, Math.abs(o.Lz[i] - L0) / Math.max(Math.abs(L0), 1e-9));
  }
  return { rperi: rp, rapo: ra, zmax: zm, e: ra + rp > 0 ? (ra - rp) / (ra + rp) : 0, Rperi: Rp, Rapo: Ra, maxdE: dE, maxdLz: dL };
}

// ------------------------------------------------------------------ actions (adiabatic approximation, Binney 2010)

export interface Actions { JR: number; Lz: number; Jz: number; Rperi: number; Rapo: number; zmax: number; ok: boolean }
const GL_X: number[] = [], GL_W: number[] = [];
(() => { // 48-point Gauss-Legendre on [-1, 1]
  const n = 48;
  for (let i = 0; i < n; i++) {
    let x = Math.cos(Math.PI * (i + 0.75) / (n + 0.5)), dp = 1;
    for (let it = 0; it < 100; it++) {
      let p0 = 1, p1 = x; for (let k = 2; k <= n; k++) { const p2 = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k; p0 = p1; p1 = p2; }
      dp = n * (x * p1 - p0) / (x * x - 1); const dx = p1 / dp; x -= dx; if (Math.abs(dx) < 1e-15) break;
    }
    GL_X.push(x); GL_W.push(2 / ((1 - x * x) * dp * dp));
  }
})();
/** (1/pi) integral of sqrt(2 (E - V(x))) dx between the turning points lo and hi (substitution removes the end singularities). */
function actionIntegral(V: (x: number) => number, E: number, lo: number, hi: number): number {
  if (!(hi > lo)) return 0;
  const c = (lo + hi) / 2, d = (hi - lo) / 2; let s = 0;
  for (let i = 0; i < GL_X.length; i++) { // x = c + d sin(psi), psi in [-pi/2, pi/2]
    const psi = (Math.PI / 2) * GL_X[i], x = c + d * Math.sin(psi), f = 2 * (E - V(x));
    s += GL_W[i] * Math.sqrt(Math.max(0, f)) * d * Math.cos(psi) * (Math.PI / 2);
  }
  return s / Math.PI;
}
/** Turning points around x0 where V(x) = E, searching outwards (x0 must have V(x0) <= E). */
function turning(V: (x: number) => number, E: number, x0: number, xmin: number, xmax: number): [number, number] {
  const f = (x: number) => E - V(x);
  const find = (dir: number): number => {
    let a = x0, step = Math.max(1e-4, Math.abs(x0) * 0.01), b = a;
    for (let i = 0; i < 200; i++) { b = a + dir * step; if (b < xmin) { b = xmin; if (f(b) >= 0) return b; break; } if (b > xmax) { b = xmax; if (f(b) >= 0) return b; break; } if (f(b) < 0) break; a = b; step *= 1.5; }
    let lo = a, hi = b; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(m) >= 0) lo = m; else hi = m; } return (lo + hi) / 2;
  };
  return [find(-1), find(1)];
}
export function actions(P: Potential, s: State): Actions {
  const R = Math.hypot(s[0], s[1]), z = s[2];
  const vR = (s[0] * s[3] + s[1] * s[4]) / R, Lz = s[0] * s[4] - s[1] * s[3], vz = s[5];
  const Phi0 = (x: number) => P.phi(x, 0), Phi = (x: number, y: number) => P.phi(x, y);
  const Ez = 0.5 * vz * vz + Phi(R, z) - Phi0(R); // vertical energy at this R
  const ER = 0.5 * vR * vR + Phi0(R) + 0.5 * Lz * Lz / (R * R); // planar (radial + effective potential) energy
  if (!(Ez >= -1e-9) || !Number.isFinite(ER)) return { JR: NaN, Lz, Jz: NaN, Rperi: NaN, Rapo: NaN, zmax: NaN, ok: false };
  const Veff = (x: number) => Phi0(x) + 0.5 * Lz * Lz / (x * x);
  const [Rp, Ra] = turning(Veff, ER, R, 1e-6, 1e4);
  const JR = actionIntegral(Veff, ER, Rp, Ra);
  const Vz = (y: number) => Phi(R, y) - Phi0(R);
  const [z1, z2] = turning(Vz, Math.max(Ez, 0), 0, -1e3, 1e3);
  const Jz = Ez <= 1e-14 ? 0 : actionIntegral(Vz, Ez, z1, z2);
  return { JR, Lz, Jz, Rperi: Rp, Rapo: Ra, zmax: Math.max(Math.abs(z1), Math.abs(z2)), ok: true };
}

// ------------------------------------------------------------------ from the sky to Galactocentric

export interface SkyStar { l: number; b: number; d: number; vlos: number; pml: number; pmb: number }
export interface SunFrame { R0: number; z0: number; U: number; V: number; W: number; v0: number }
/** Galactic longitude/latitude (deg), distance (kpc), line-of-sight velocity (km/s) and proper motions (mas/yr, pm_l includes cos b)
 *  to Galactocentric x, y, z, vx, vy, vz in a frame where the Sun is at x = +R0 and the disc turns towards +phi (so vT > 0).
 *  U is toward the centre; V and W are the Sun's motion relative to the local standard of rest; v0 is the rotation speed there. */
export function skyToGalactocentric(st: SkyStar, sun: SunFrame): State {
  const D = Math.PI / 180, l = st.l * D, b = st.b * D, cl = Math.cos(l), sl = Math.sin(l), cb = Math.cos(b), sb = Math.sin(b);
  const vl = KMS_PER_MASYR_KPC * st.pml * st.d, vb = KMS_PER_MASYR_KPC * st.pmb * st.d;
  const U = st.vlos * cb * cl - vl * sl - vb * sb * cl + sun.U;
  const V = st.vlos * cb * sl + vl * cl - vb * sb * sl + sun.V + sun.v0;
  const W = st.vlos * sb + vb * cb + sun.W;
  // heliocentric position (X toward the centre); the Sun sits sun.z0 above the plane
  const x = sun.R0 - st.d * cb * cl, y = st.d * cb * sl, z = st.d * sb + sun.z0;
  return [x, y, z, -U, V, W];
}

export const cyl = (s: State) => {
  const R = Math.hypot(s[0], s[1]);
  return { R, z: s[2], vR: (s[0] * s[3] + s[1] * s[4]) / R, vT: (s[0] * s[4] - s[1] * s[3]) / R, vz: s[5] };
};
export const fromCyl = (R: number, z: number, vR: number, vT: number, vz: number): State => [R, 0, z, vR, vT, vz];
