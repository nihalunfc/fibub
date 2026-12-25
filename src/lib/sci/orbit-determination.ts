// Orbit determination from angles-only (astrometric) observations: Gauss's method with light-time and
// exact f,g iteration, Laplace's method, differential correction by least squares, orbital elements with
// uncertainties, ephemeris prediction, MPC 80-column parsing, and synthetic observations of a known orbit.
// Two-body motion about the Sun in J2000 equatorial coordinates (AU, days). Earth's position and the time
// scales come from astronomy-engine. Plain TypeScript, no DOM.
import * as A from 'astronomy-engine';

export const K_GAUSS = 0.01720209895; // Gaussian gravitational constant, AU^1.5 / day
export const MU = K_GAUSS * K_GAUSS;
export const C_AUD = 173.1446326846693; // speed of light, AU/day
export const OBLIQ = (84381.406 / 3600) * Math.PI / 180; // J2000 mean obliquity (IAU 2006)
const D2R = Math.PI / 180, R2D = 180 / Math.PI, ARC = 3600 * R2D;
export const JD_J2000 = 2451545;

export type V3 = [number, number, number];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const norm = (a: V3) => Math.hypot(a[0], a[1], a[2]);
const lin = (...p: [number, V3][]): V3 => p.reduce((s, [c, v]) => [s[0] + c * v[0], s[1] + c * v[1], s[2] + c * v[2]] as V3, [0, 0, 0] as V3);

export const eclToEq = (v: V3): V3 => [v[0], v[1] * Math.cos(OBLIQ) - v[2] * Math.sin(OBLIQ), v[1] * Math.sin(OBLIQ) + v[2] * Math.cos(OBLIQ)];
export const eqToEcl = (v: V3): V3 => [v[0], v[1] * Math.cos(OBLIQ) + v[2] * Math.sin(OBLIQ), -v[1] * Math.sin(OBLIQ) + v[2] * Math.cos(OBLIQ)];

// ---------- Kepler propagation (universal variables) ----------
const stumpC = (z: number) => (Math.abs(z) < 1e-8 ? 0.5 - z / 24 : z > 0 ? (1 - Math.cos(Math.sqrt(z))) / z : (Math.cosh(Math.sqrt(-z)) - 1) / -z);
const stumpS = (z: number) => (Math.abs(z) < 1e-8 ? 1 / 6 - z / 120 : z > 0 ? (Math.sqrt(z) - Math.sin(Math.sqrt(z))) / Math.sqrt(z) ** 3 : (Math.sinh(Math.sqrt(-z)) - Math.sqrt(-z)) / Math.sqrt(-z) ** 3);

/** Lagrange f, g and the new state after time dt (days) of two-body motion. */
export function propagate(r0: V3, v0: V3, dt: number, mu = MU): { r: V3; v: V3; f: number; g: number } {
  if (dt === 0) return { r: [...r0], v: [...v0], f: 1, g: 0 };
  const r0n = norm(r0), v2 = dot(v0, v0), vr0 = dot(r0, v0) / Math.sqrt(mu), alpha = 2 / r0n - v2 / mu, sm = Math.sqrt(mu);
  let x = alpha > 1e-12 ? sm * dt * alpha : Math.sign(dt) * Math.sqrt(1 / Math.max(Math.abs(alpha), 1e-12)) * Math.log(Math.max(1e-300, (-2 * mu * Math.abs(alpha) * dt) / (dot(r0, v0) + Math.sign(dt) * Math.sqrt(-mu / alpha) * (1 - r0n * alpha))));
  if (!Number.isFinite(x) || alpha <= 1e-12) x = sm * dt / r0n;
  let lo = -Infinity, hi = Infinity;
  for (let i = 0; i < 200; i++) {
    const z = alpha * x * x, C = stumpC(z), S = stumpS(z);
    const fx = vr0 * x * x * C + (1 - alpha * r0n) * x ** 3 * S + r0n * x - sm * dt;
    const rr = vr0 * x * (1 - z * S) + (1 - alpha * r0n) * x * x * C + r0n;
    if (fx > 0) hi = Math.min(hi, x); else lo = Math.max(lo, x);
    let nx = x - fx / rr;
    if (!(nx > lo && nx < hi) || !Number.isFinite(nx)) nx = Number.isFinite(lo) && Number.isFinite(hi) ? (lo + hi) / 2 : x - fx / Math.max(rr, 1e-3);
    if (Math.abs(nx - x) < 1e-14 * (1 + Math.abs(x))) { x = nx; break; }
    x = nx;
  }
  const z = alpha * x * x, C = stumpC(z), S = stumpS(z);
  const f = 1 - (x * x / r0n) * C, g = dt - (x ** 3 / sm) * S;
  const r = lin([f, r0], [g, v0]), rn = norm(r);
  const gd = 1 - (x * x / rn) * C, fdot = (sm / (rn * r0n)) * (z * S * x - x);
  return { r, v: lin([fdot, r0], [gd, v0]), f, g };
}

// ---------- elements ----------
export interface Elements { a: number; e: number; i: number; Om: number; w: number; M: number; q: number; Q: number; P: number; n: number; Tp?: number }
const wrap360 = (x: number) => ((x % 360) + 360) % 360;
const wrap180 = (x: number) => ((x + 540) % 360) - 180;

/** Orbital elements (ecliptic J2000; angles in degrees; P in years, n in deg/day) from an equatorial state. */
export function stateToElements(rEq: V3, vEq: V3, mu = MU): Elements {
  const r = eqToEcl(rEq), v = eqToEcl(vEq), rn = norm(r), h = cross(r, v), hn = norm(h);
  const i = Math.acos(Math.max(-1, Math.min(1, h[2] / hn)));
  const ev = sub(mul(cross(v, h), 1 / mu), mul(r, 1 / rn)), e = norm(ev);
  const en = dot(v, v) / 2 - mu / rn, a = -mu / (2 * en);
  const N: V3 = [-h[1], h[0], 0], Nn = norm(N);
  let Om = Nn > 1e-12 * hn ? Math.atan2(N[1], N[0]) : 0, w: number;
  if (Nn > 1e-12 * hn) w = Math.atan2(dot(ev, cross(h, N)) / (hn * Nn), dot(ev, N) / Nn); else w = Math.atan2(ev[1], ev[0]) * (h[2] >= 0 ? 1 : -1);
  const nu = Math.atan2(dot(cross(ev, r), h) / hn, dot(ev, r));
  let M: number;
  if (e < 1) { const E = 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2)); M = E - e * Math.sin(E); }
  else { const H = 2 * Math.atanh(Math.sqrt((e - 1) / (e + 1)) * Math.tan(nu / 2)); M = e * Math.sinh(H) - H; }
  const q = a * (1 - e), n = Math.sqrt(mu / Math.abs(a) ** 3);
  return { a, e, i: i * R2D, Om: wrap360(Om * R2D), w: wrap360(w * R2D), M: e < 1 ? wrap360(M * R2D) : M * R2D, q, Q: e < 1 ? a * (1 + e) : Infinity, P: e < 1 ? (2 * Math.PI / n) / 365.25 : Infinity, n: n * R2D };
}

/** Equatorial (r, v) from ecliptic elements at the epoch the mean anomaly refers to. */
export function elementsToState(el: { a: number; e: number; i: number; Om: number; w: number; M: number }, mu = MU): { r: V3; v: V3 } {
  const { a, e } = el, M = el.M * D2R;
  let px: number, py: number, vx: number, vy: number;
  if (e < 1) {
    let E = e < 0.8 ? M : Math.PI;
    for (let k = 0; k < 100; k++) { const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= d; if (Math.abs(d) < 1e-15) break; }
    const r = a * (1 - e * Math.cos(E)), s = Math.sqrt(mu * a) / r;
    px = a * (Math.cos(E) - e); py = a * Math.sqrt(1 - e * e) * Math.sin(E); vx = -s * Math.sin(E); vy = s * Math.sqrt(1 - e * e) * Math.cos(E);
  } else {
    const aa = Math.abs(a); let H = Math.asinh(M / e);
    for (let k = 0; k < 100; k++) { const d = (e * Math.sinh(H) - H - M) / (e * Math.cosh(H) - 1); H -= d; if (Math.abs(d) < 1e-15) break; }
    const den = e * Math.cosh(H) - 1, nn = Math.sqrt(mu / aa ** 3);
    px = aa * (e - Math.cosh(H)); py = aa * Math.sqrt(e * e - 1) * Math.sinh(H); vx = -aa * Math.sinh(H) * nn / den; vy = aa * Math.sqrt(e * e - 1) * Math.cosh(H) * nn / den;
  }
  const i = el.i * D2R, Om = el.Om * D2R, w = el.w * D2R, cO = Math.cos(Om), sO = Math.sin(Om), ci = Math.cos(i), si = Math.sin(i), cw = Math.cos(w), sw = Math.sin(w);
  const rot = (x: number, y: number): V3 => [(cO * cw - sO * sw * ci) * x + (-cO * sw - sO * cw * ci) * y, (sO * cw + cO * sw * ci) * x + (-sO * sw + cO * cw * ci) * y, sw * si * x + cw * si * y];
  return { r: eclToEq(rot(px, py)), v: eclToEq(rot(vx, vy)) };
}

// ---------- observations ----------
export interface Site { lat: number; lon: number; h: number }
export interface Obs { jd: number; ra: number; dec: number; site: Site | null; code?: string; line?: string }
export interface Prep { jd: number; t: number; ra: number; dec: number; R: V3; Rv: V3; Ro: V3; Rov: V3; L: V3; site: Site | null }

export const radec2vec = (ra: number, dec: number): V3 => [Math.cos(dec * D2R) * Math.cos(ra * D2R), Math.cos(dec * D2R) * Math.sin(ra * D2R), Math.sin(dec * D2R)];
export function vec2radec(v: V3): { ra: number; dec: number } { const n = norm(v); return { ra: wrap360(Math.atan2(v[1], v[0]) * R2D), dec: Math.asin(Math.max(-1, Math.min(1, v[2] / n))) * R2D }; }

const timeOf = (jd: number) => A.MakeTime(new Date(Math.round((jd - 2440587.5) * 864e5)));
/** Sun-to-observer position and velocity (equatorial J2000, AU and AU/day) at a UTC Julian date. */
export function observerAt(jd: number, site: Site | null) {
  const time = timeOf(jd), e = A.HelioState(A.Body.Earth, time);
  const Ro: V3 = [0, 0, 0], Rov: V3 = [0, 0, 0];
  let R: V3 = [e.x, e.y, e.z], Rv: V3 = [e.vx, e.vy, e.vz];
  if (site) { const s = A.ObserverState(time, new A.Observer(site.lat, site.lon, site.h), false); Ro[0] = s.x; Ro[1] = s.y; Ro[2] = s.z; Rov[0] = s.vx; Rov[1] = s.vy; Rov[2] = s.vz; R = add(R, Ro); Rv = add(Rv, Rov); }
  return { t: time.tt, R, Rv, Ro, Rov, Re: [e.x, e.y, e.z] as V3, Rev: [e.vx, e.vy, e.vz] as V3 };
}
export function prepare(o: Obs): Prep {
  const s = observerAt(o.jd, o.site);
  return { jd: o.jd, t: s.t, ra: o.ra, dec: o.dec, R: s.R, Rv: s.Rv, Ro: s.Ro, Rov: s.Rov, L: radec2vec(o.ra, o.dec), site: o.site };
}

// ---------- optional planetary perturbations (Cowell integration, planets from astronomy-engine) ----------
export type PertMode = 'none' | 'jupiter-saturn' | 'all';
/** Sun-to-planet mass ratios (IAU 2012 / DE430 values); the Earth entry is the Earth-Moon barycentre with both masses. */
const PLANETS: { body: A.Body; ratio: number; name: string }[] = [
  { body: A.Body.Mercury, ratio: 6023657.9, name: 'Mercury' }, { body: A.Body.Venus, ratio: 408523.72, name: 'Venus' }, { body: A.Body.EMB, ratio: 328900.56, name: 'Earth and Moon' },
  { body: A.Body.Mars, ratio: 3098703.59, name: 'Mars' }, { body: A.Body.Jupiter, ratio: 1047.348644, name: 'Jupiter' }, { body: A.Body.Saturn, ratio: 3497.9018, name: 'Saturn' },
  { body: A.Body.Uranus, ratio: 22902.98, name: 'Uranus' }, { body: A.Body.Neptune, ratio: 19412.26, name: 'Neptune' },
];
export const PERT_NAMES: Record<PertMode, string> = { none: 'Sun only (two-body)', 'jupiter-saturn': 'Sun, Jupiter and Saturn', all: 'Sun and all eight planets' };
let PERT: PertMode = 'none';
/** Choose the force model used by every propagation from now on (solve() sets it from its options). */
export function setPerturbations(m: PertMode) { PERT = m; }
export const getPerturbations = () => PERT;
const activePlanets = () => (PERT === 'all' ? PLANETS : PERT === 'jupiter-saturn' ? PLANETS.filter((p) => p.body === A.Body.Jupiter || p.body === A.Body.Saturn) : []);
const GRID = 0.5; // days between stored planet positions
const grid = new Map<string, V3>();
const gridPos = (b: A.Body, k: number): V3 => { const key = `${b}:${k}`; let v = grid.get(key); if (!v) { const h = A.HelioVector(b, A.AstroTime.FromTerrestrialTime(k * GRID)); v = [h.x, h.y, h.z]; if (grid.size > 60000) grid.clear(); grid.set(key, v); } return v; };
/** Heliocentric equatorial J2000 position (AU) of a planet at tt days since J2000 (TT), cubic Lagrange interpolation of a 0.5-day table. */
export function planetPosition(b: A.Body, tt: number): V3 {
  const u = tt / GRID, k = Math.floor(u), f = u - k;
  const w = [-f * (f - 1) * (f - 2) / 6, (f + 1) * (f - 1) * (f - 2) / 2, -(f + 1) * f * (f - 2) / 2, (f + 1) * f * (f - 1) / 6];
  const out: V3 = [0, 0, 0];
  for (let j = 0; j < 4; j++) { const p = gridPos(b, k - 1 + j); out[0] += w[j] * p[0]; out[1] += w[j] * p[1]; out[2] += w[j] * p[2]; }
  return out;
}
/** Acceleration (AU/day^2) at heliocentric r and time tt: Sun plus the chosen planets (direct and indirect terms). */
export function acceleration(r: V3, tt: number, mode: PertMode = PERT): V3 {
  const rn = norm(r); let a: V3 = mul(r, -MU / (rn * rn * rn));
  const list = mode === 'all' ? PLANETS : mode === 'jupiter-saturn' ? PLANETS.filter((p) => p.body === A.Body.Jupiter || p.body === A.Body.Saturn) : [];
  for (const pl of list) {
    const rp = planetPosition(pl.body, tt), d = sub(rp, r), dn = norm(d), pn = norm(rp), m = MU / pl.ratio;
    a = add(a, lin([m / (dn * dn * dn), d], [-m / (pn * pn * pn), rp]));
  }
  return a;
}
const DPc = [[], [1 / 5], [3 / 40, 9 / 40], [44 / 45, -56 / 15, 32 / 9], [19372 / 6561, -25360 / 2187, 64448 / 6561, -212 / 729], [9017 / 3168, -355 / 33, 46732 / 5247, 49 / 176, -5103 / 18656], [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84]];
const DPb5 = [35 / 384, 0, 500 / 1113, 125 / 192, -2187 / 6784, 11 / 84, 0], DPb4 = [5179 / 57600, 0, 7571 / 16695, 393 / 640, -92097 / 339200, 187 / 2100, 1 / 40];
/** Integrate r'' = a(r, t) from tStart to tEnd (TT days since J2000) with an adaptive Dormand-Prince 5(4) step (relative tolerance 1e-12). */
export function integratePert(r0: V3, v0: V3, tStart: number, tEnd: number, mode: PertMode = PERT): { r: V3; v: V3 } {
  if (tEnd === tStart) return { r: [...r0], v: [...v0] };
  const dir = tEnd > tStart ? 1 : -1, T = Math.abs(tEnd - tStart);
  let y = [...r0, ...v0], t = 0, h = Math.min(T, 0.5);
  const f = (yy: number[], tt: number) => { const a = acceleration([yy[0], yy[1], yy[2]], tt, mode); return [yy[3], yy[4], yy[5], a[0], a[1], a[2]]; };
  let k1 = f(y, tStart);
  for (let guard = 0; t < T && guard < 200000; guard++) {
    if (t + h > T) h = T - t;
    const ks = [k1];
    for (let i = 1; i < 7; i++) { const z = y.slice(); for (let j = 0; j < i; j++) for (let m = 0; m < 6; m++) z[m] += dir * h * DPc[i][j] * ks[j][m]; ks.push(f(z, tStart + dir * (t + h * [0, 0.2, 0.3, 0.8, 8 / 9, 1, 1][i]))); }
    const y5 = y.slice(); let err = 0;
    for (let m = 0; m < 6; m++) { let d5 = 0, d4 = 0; for (let i = 0; i < 7; i++) { d5 += DPb5[i] * ks[i][m]; d4 += DPb4[i] * ks[i][m]; } y5[m] = y[m] + dir * h * d5; err = Math.max(err, Math.abs(h * (d5 - d4)) / (1e-15 + 1e-12 * Math.max(Math.abs(y[m]), Math.abs(y5[m]), m < 3 ? 1e-3 : 1e-5))); }
    if (err <= 1 || h < 1e-9) { y = y5; t += h; k1 = ks[6]; }
    h = Math.min(4, h * Math.min(4, Math.max(0.2, 0.9 * Math.pow(Math.max(err, 1e-10), -0.2))));
  }
  return { r: [y[0], y[1], y[2]], v: [y[3], y[4], y[5]] };
}
/** State at tEnd from the state (r0, v0) at tStart (both TT days since J2000) under the current force model. */
export function prop(r0: V3, v0: V3, tStart: number, tEnd: number): { r: V3; v: V3 } {
  if (PERT === 'none') { const s = propagate(r0, v0, tEnd - tStart); return { r: s.r, v: s.v }; }
  return integratePert(r0, v0, tStart, tEnd);
}

/** Predicted direction from an observer at state (r0, v0 at time t0, TT days since J2000), with light-time. */
export function modelDir(r0: V3, v0: V3, t0: number, t: number, R: V3) {
  let rho = norm(sub(r0, R)), r: V3 = r0;
  for (let k = 0; k < 8; k++) { const te = t - rho / C_AUD; r = propagate(r0, v0, te - t0).r; const nr = norm(sub(r, R)); if (Math.abs(nr - rho) < 1e-13) { rho = nr; break; } rho = nr; }
  if (PERT !== 'none') { // two-body light-time first, then two passes with the perturbed motion
    for (let k = 0; k < 2; k++) { r = prop(r0, v0, t0, t - rho / C_AUD).r; rho = norm(sub(r, R)); }
  }
  const d = sub(r, R), { ra, dec } = vec2radec(d);
  return { ra, dec, rho, r };
}
/** Residuals observed minus computed in arcseconds: (RA cos Dec, Dec) per observation. */
export function residualsOf(state: number[], t0: number, P: Prep[]): number[] {
  const r0: V3 = [state[0], state[1], state[2]], v0: V3 = [state[3], state[4], state[5]], out: number[] = [];
  for (const p of P) { const m = modelDir(r0, v0, t0, p.t, p.R); out.push(wrap180(p.ra - m.ra) * Math.cos(p.dec * D2R) * 3600, (p.dec - m.dec) * 3600); }
  return out;
}

// ---------- linear algebra ----------
function solveSym(A_: number[][], b: number[]): number[] | null {
  const n = b.length, M = A_.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null; [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) { let s = M[r][n]; for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k]; x[r] = s / M[r][r]; }
  return x;
}
export function invert(A_: number[][]): number[][] | null {
  const n = A_.length, cols: number[][] = [];
  for (let j = 0; j < n; j++) { const e = new Array(n).fill(0); e[j] = 1; const x = solveSym(A_, e); if (!x) return null; cols.push(x); }
  return A_.map((_, i) => cols.map((c) => c[i]));
}

// ---------- Gauss's method ----------
export interface Prelim { ok: boolean; why?: string; r: V3; v: V3; t: number; rho?: number[]; iterations?: number }

function realRoots8(a: number, b: number, c: number): number[] {
  const f = (x: number) => x ** 8 + a * x ** 6 + b * x ** 3 + c, roots: number[] = [];
  let x0 = 0.02, f0 = f(x0);
  for (let k = 1; k <= 4000; k++) {
    const x1 = 0.02 * Math.exp((k / 4000) * Math.log(3000 / 0.02)), f1 = f(x1);
    if (f0 === 0) roots.push(x0); else if (f0 * f1 < 0) { let lo = x0, hi = x1; for (let j = 0; j < 200; j++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } roots.push((lo + hi) / 2); }
    x0 = x1; f0 = f1;
  }
  return roots;
}

/** Gauss's method on three observations; returns every physical candidate (sorted by root), each refined with light time and exact f, g. */
export function gaussCandidates(p1: Prep, p2: Prep, p3: Prep): Prelim[] {
  const mu = MU, tau1 = p1.t - p2.t, tau3 = p3.t - p2.t, tau = tau3 - tau1;
  const [L1, L2, L3] = [p1.L, p2.L, p3.L], [R1, R2, R3] = [p1.R, p2.R, p3.R];
  const q1 = cross(L2, L3), q2 = cross(L1, L3), q3 = cross(L1, L2), D0 = dot(L1, q1);
  if (Math.abs(D0) < 1e-12) return [];
  const Dm = [[dot(R1, q1), dot(R1, q2), dot(R1, q3)], [dot(R2, q1), dot(R2, q2), dot(R2, q3)], [dot(R3, q1), dot(R3, q2), dot(R3, q3)]]; // Dm[i-1][j-1] = D_ij
  const A1 = (-Dm[0][1] * tau3 / tau + Dm[1][1] + Dm[2][1] * tau1 / tau) / D0;
  const B1 = (Dm[0][1] * (tau3 * tau3 - tau * tau) * tau3 / tau + Dm[2][1] * (tau * tau - tau1 * tau1) * tau1 / tau) / (6 * D0);
  const E = dot(R2, L2), R2sq = dot(R2, R2);
  const a = -(A1 * A1 + 2 * A1 * E + R2sq), b = -2 * mu * B1 * (A1 + E), c = -mu * mu * B1 * B1;
  const out: Prelim[] = [];
  for (const x of realRoots8(a, b, c)) {
    const r23 = x ** 3;
    const rho2 = A1 + mu * B1 / r23;
    const rho1 = ((6 * (Dm[2][0] * tau1 / tau3 + Dm[1][0] * tau / tau3) * r23 + mu * Dm[2][0] * (tau * tau - tau1 * tau1) * tau1 / tau3) / (6 * r23 + mu * (tau * tau - tau3 * tau3)) - Dm[0][0]) / D0;
    const rho3 = ((6 * (Dm[0][2] * tau3 / tau1 - Dm[1][2] * tau / tau1) * r23 + mu * Dm[0][2] * (tau * tau - tau3 * tau3) * tau3 / tau1) / (6 * r23 + mu * (tau * tau - tau1 * tau1)) - Dm[2][2]) / D0;
    if (!(rho1 > 0 && rho2 > 0 && rho3 > 0)) continue;
    // f,g series first guess, then exact f,g with light time
    let rho = [rho1, rho2, rho3];
    let r1 = add(R1, mul(L1, rho1)), r2 = add(R2, mul(L2, rho2)), r3 = add(R3, mul(L3, rho3));
    let t1 = p1.t, t2 = p2.t, t3 = p3.t;
    const f1 = 1 - mu * tau1 * tau1 / (2 * r23), f3 = 1 - mu * tau3 * tau3 / (2 * r23), g1 = tau1 - mu * tau1 ** 3 / (6 * r23), g3 = tau3 - mu * tau3 ** 3 / (6 * r23);
    let v2 = mul(sub(mul(r3, f1), mul(r1, f3)), 1 / (f1 * g3 - f3 * g1));
    let ok = true, it = 0;
    for (; it < 100; it++) {
      t1 = p1.t - rho[0] / C_AUD; t2 = p2.t - rho[1] / C_AUD; t3 = p3.t - rho[2] / C_AUD;
      const s1 = propagate(r2, v2, t1 - t2), s3 = propagate(r2, v2, t3 - t2);
      const det = s1.f * s3.g - s3.f * s1.g;
      if (!Number.isFinite(det) || Math.abs(det) < 1e-14) { ok = false; break; }
      const c1 = s3.g / det, c3 = -s1.g / det;
      const n1 = (Dm[1][0] - c1 * Dm[0][0] - c3 * Dm[2][0]) / (c1 * D0), n2 = (Dm[1][1] - c1 * Dm[0][1] - c3 * Dm[2][1]) / D0, n3 = (Dm[1][2] - c1 * Dm[0][2] - c3 * Dm[2][2]) / (c3 * D0);
      const d = Math.max(Math.abs(n1 - rho[0]), Math.abs(n2 - rho[1]), Math.abs(n3 - rho[2]));
      rho = [n1, n2, n3];
      r1 = add(R1, mul(L1, n1)); r2 = add(R2, mul(L2, n2)); r3 = add(R3, mul(L3, n3));
      v2 = mul(sub(mul(r3, s1.f), mul(r1, s3.f)), 1 / det);
      if (!(n1 > 0 && n2 > 0 && n3 > 0) || !Number.isFinite(d)) { ok = false; break; }
      if (d < 1e-12) break;
    }
    if (!ok || !Number.isFinite(norm(v2)) || norm(r2) < 0.02) continue;
    out.push({ ok: true, r: r2, v: v2, t: p2.t - rho[1] / C_AUD, rho, iterations: it });
  }
  return out;
}

// ---------- Laplace's method ----------
function polyFit(ts: number[], ys: number[], deg: number): number[] {
  const n = deg + 1, M = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
  ts.forEach((t, k) => { for (let i = 0; i < n; i++) { b[i] += ys[k] * t ** i; for (let j = 0; j < n; j++) M[i][j] += t ** (i + j); } });
  return solveSym(M, b) ?? new Array(n).fill(NaN);
}
/**
 * Laplace's method: fit the line of sight (RA and Dec) with a quadratic in time about the middle observation,
 * then solve the equation of motion for the range, its rate and so the position and velocity. The observer's
 * own acceleration (Earth's orbit and rotation) is taken from the ephemeris, so no reduction to the Earth's
 * centre is needed. Returns every physical root of the range equation.
 */
export function laplaceCandidates(P: Prep[]): Prelim[] {
  const n = P.length; if (n < 3) return [];
  const mid = Math.floor((n - 1) / 2), t0 = P[mid].t, R = P[mid].R, Rv = P[mid].Rv, Rn = norm(R);
  const dlt = 0.05, up = observerAt(P[mid].jd + dlt, null), dn = observerAt(P[mid].jd - dlt, null), Ro = P[mid].Ro, W = 6.300387486;
  const Racc = add(mul(sub(up.Rv, dn.Rv), 1 / (up.t - dn.t)), [-W * W * Ro[0], -W * W * Ro[1], 0]); // Earth's centre from the ephemeris, plus the observer's rotation about the polar axis
  const ras = P.map((p) => P[mid].ra + wrap180(p.ra - P[mid].ra)), decs = P.map((p) => p.dec);
  const out: Prelim[] = []; let lt = 0, rhoPrev = 1;
  for (let pass = 0; pass < 8; pass++) {
    const ts = P.map((p) => p.t - t0 - lt), deg = Math.min(2, n - 1), ca = polyFit(ts, ras, deg), cd = polyFit(ts, decs, deg);
    const a0 = ca[0] * D2R, a1 = (ca[1] ?? 0) * D2R, a2 = 2 * (ca[2] ?? 0) * D2R, d0 = cd[0] * D2R, d1 = (cd[1] ?? 0) * D2R, d2 = 2 * (cd[2] ?? 0) * D2R;
    const sa = Math.sin(a0), caa = Math.cos(a0), sd = Math.sin(d0), cdd = Math.cos(d0);
    const L: V3 = [cdd * caa, cdd * sa, sd], ea: V3 = [-sa, caa, 0], ed: V3 = [-sd * caa, -sd * sa, cdd];
    const Ld = lin([a1 * cdd, ea], [d1, ed]);
    const Ldd = lin([-(a1 * a1 * cdd * cdd + d1 * d1), L], [a2 * cdd - 2 * a1 * d1 * sd, ea], [d2 + a1 * a1 * sd * cdd, ed]);
    const Dn = dot(L, cross(Ld, Ldd));
    if (!Number.isFinite(Dn) || Math.abs(Dn) < 1e-22) return [];
    const Aa = -dot(L, cross(Ld, Racc)) / Dn, Bb = MU * dot(L, cross(Ld, R)) / Dn, RL = dot(R, L);
    const g = (x: number) => x - Aa + Bb / Math.pow(x * x + 2 * x * RL + Rn * Rn, 1.5);
    const roots: number[] = []; let x0 = 0.002, g0 = g(x0);
    for (let k = 1; k <= 3000; k++) { const x1 = 0.002 * Math.exp((k / 3000) * Math.log(3000 / 0.002)), g1 = g(x1); if (g0 * g1 < 0) { let lo = x0, hi = x1; for (let j = 0; j < 100; j++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; } roots.push((lo + hi) / 2); } x0 = x1; g0 = g1; }
    out.length = 0;
    for (const rho of roots) {
      const rr = Math.pow(rho * rho + 2 * rho * RL + Rn * Rn, 1.5), F = sub(mul(R, -MU / rr), Racc), M = add(Ldd, mul(L, MU / rr));
      const rhoDot = dot(L, cross(F, M)) / (2 * dot(L, cross(Ld, M)));
      const v = add(Rv, add(mul(L, rhoDot), mul(Ld, rho)));
      if (Number.isFinite(norm(v))) out.push({ ok: true, r: add(R, mul(L, rho)), v, t: t0 - rho / C_AUD, rho: [rho] });
    }
    const best = out.length ? out.reduce((b, c) => (Math.abs(Math.log(c.rho![0] / rhoPrev)) < Math.abs(Math.log(b.rho![0] / rhoPrev)) ? c : b)) : null;
    if (!best) return [];
    const nl = best.rho![0] / C_AUD; rhoPrev = best.rho![0]; const done = Math.abs(nl - lt) < 1e-13; lt = nl; if (done) break;
  }
  return out;
}
export function laplace(P: Prep[]): Prelim {
  const c = laplaceCandidates(P);
  if (!c.length) return { ok: false, why: P.length < 3 ? 'Laplace needs at least 3 observations.' : 'Laplace found no physical range for this arc (it needs a short arc with clear curvature in the sky path).', r: [0, 0, 0], v: [0, 0, 0], t: 0 };
  return c[0];
}

// ---------- differential correction ----------
export interface DCResult { ok: boolean; why?: string; state: number[]; t0: number; cov: number[][] | null; chi2: number; dof: number; rms: number; iterations: number; converged: boolean; residuals: number[]; sigma: number[] }
export function differentialCorrection(start: { r: V3; v: V3; t: number }, P: Prep[], sig: number[], t0: number, maxIter = 60): DCResult {
  const m = P.length * 2, w = sig.flatMap((s) => [1 / s, 1 / s]);
  const s0 = propagate(start.r, start.v, t0 - start.t);
  let state = [...s0.r, ...s0.v];
  const H = [1e-6, 1e-6, 1e-6, 1e-8, 1e-8, 1e-8];
  const resid = (s: number[]) => residualsOf(s, t0, P).map((x, k) => x * w[k]);
  const jac = (s: number[]) => {
    const J: number[][] = Array.from({ length: m }, () => new Array(6).fill(0));
    for (let j = 0; j < 6; j++) { const sp = [...s], sm = [...s]; sp[j] += H[j]; sm[j] -= H[j]; const rp = residualsOf(sp, t0, P), rm = residualsOf(sm, t0, P); for (let i = 0; i < m; i++) J[i][j] = ((rp[i] - rm[i]) / (2 * H[j])) * w[i]; }
    return J; // d(residual)/d(parameter), residual = observed - computed
  };
  let r = resid(state), chi2 = r.reduce((s, x) => s + x * x, 0), lam = 1e-3, it = 0, conv = false;
  if (!Number.isFinite(chi2)) return { ok: false, why: 'The starting orbit could not be evaluated.', state, t0, cov: null, chi2: NaN, dof: m - 6, rms: NaN, iterations: 0, converged: false, residuals: [], sigma: sig };
  for (; it < maxIter; it++) {
    const J = jac(state);
    const N = Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => J.reduce((s, row) => s + row[i] * row[j], 0)));
    const g = Array.from({ length: 6 }, (_, i) => J.reduce((s, row, k) => s + row[i] * r[k], 0));
    let improved = false;
    for (let tries = 0; tries < 30; tries++) {
      const Nd = N.map((row, i) => row.map((v, j) => v + (i === j ? lam * (N[i][i] || 1) : 0)));
      const d = solveSym(Nd, g.map((x) => -x));
      if (d) { const ns = state.map((v, i) => v + d[i]), nr = resid(ns), nc = nr.reduce((s, x) => s + x * x, 0); if (Number.isFinite(nc) && nc <= chi2) { const rel = (chi2 - nc) / (1 + chi2); state = ns; r = nr; chi2 = nc; lam = Math.max(lam / 10, 1e-12); improved = true; if (rel < 1e-12 || Math.max(...d.map((x, i) => Math.abs(x) / (i < 3 ? 1 : 0.02))) < 1e-13) conv = true; break; } }
      lam *= 10;
    }
    if (!improved) { conv = true; break; }
    if (conv) break;
  }
  const J = jac(state), N = Array.from({ length: 6 }, (_, i) => Array.from({ length: 6 }, (_, j) => J.reduce((s, row) => s + row[i] * row[j], 0)));
  const cov = invert(N), dof = m - 6, res = residualsOf(state, t0, P);
  const rms = Math.sqrt(res.reduce((s, x) => s + x * x, 0) / m);
  return { ok: true, state, t0, cov, chi2, dof, rms, iterations: it, converged: conv, residuals: res, sigma: sig };
}

/** Elements at epoch tE (TT days) with 1-sigma uncertainties from the state covariance. */
export function elementsWithErrors(state: number[], t0: number, tE: number, cov: number[][] | null, scale = 1) {
  const el = (s: number[]) => { const p = prop([s[0], s[1], s[2]], [s[3], s[4], s[5]], t0, tE); return stateToElements(p.r, p.v); };
  const base = el(state);
  const keys: (keyof Elements)[] = ['a', 'e', 'i', 'Om', 'w', 'M', 'q', 'Q', 'P', 'n'];
  const sigma: Partial<Record<keyof Elements, number>> = {};
  if (cov) {
    const H = [1e-6, 1e-6, 1e-6, 1e-8, 1e-8, 1e-8], Jc: Record<string, number[]> = {};
    for (const k of keys) Jc[k] = new Array(6).fill(0);
    for (let j = 0; j < 6; j++) { const sp = [...state], sm = [...state]; sp[j] += H[j]; sm[j] -= H[j]; const ep = el(sp), em = el(sm); for (const k of keys) { let d = (ep[k] as number) - (em[k] as number); if (k === 'Om' || k === 'w' || k === 'M') d = wrap180(d); Jc[k][j] = d / (2 * H[j]); } }
    for (const k of keys) { let s = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) s += Jc[k][i] * cov[i][j] * Jc[k][j]; sigma[k] = Math.sqrt(Math.max(0, s) * scale); }
  }
  return { el: base, sigma };
}

// ---------- ephemeris ----------
export function ephemeris(state: number[], t0: number, jds: number[], site: Site | null) {
  return jds.map((jd) => {
    const o = observerAt(jd, site), m = modelDir([state[0], state[1], state[2]], [state[3], state[4], state[5]], t0, o.t, o.R);
    const L = radec2vec(m.ra, m.dec), sunDir = mul(o.R, -1), elong = Math.acos(Math.max(-1, Math.min(1, dot(L, sunDir) / norm(sunDir)))) * R2D;
    return { jd, ra: m.ra, dec: m.dec, delta: m.rho, r: norm(m.r), elong };
  });
}

/** rms residual (arcsec) of a preliminary orbit over all the observations. */
export function prelimRms(c: Prelim, P: Prep[]): number { const t0 = P[Math.floor((P.length - 1) / 2)].t, s = propagate(c.r, c.v, t0 - c.t), r = residualsOf([...s.r, ...s.v], t0, P); return Math.sqrt(r.reduce((a, x) => a + x * x, 0) / r.length); }

// ---------- the whole job ----------
export interface SolveOpts { sigma?: number; epochJd?: number | null; scale?: boolean; /** force model for the least-squares fit and everything after it (default: Sun only) */ perturb?: PertMode }
export interface Solution { gaussTriple?: [number, number, number]; laplaceIdx?: number[]; ok: boolean; why?: string; prep: Prep[]; gauss: Prelim | null; laplace: Prelim | null; gaussEl?: Elements; laplaceEl?: Elements; dc?: DCResult; el?: Elements; sigma?: Partial<Record<keyof Elements, number>>; epochTT?: number; used?: number[]; gaussRms?: number }

export function solve(obs: Obs[], opt: SolveOpts = {}): Solution {
  setPerturbations('none'); // Gauss and Laplace are two-body methods
  const sorted = [...obs].sort((a, b) => a.jd - b.jd);
  if (sorted.length < 3) return { ok: false, why: 'Need at least 3 observations.', prep: [], gauss: null, laplace: null };
  const sg = opt.sigma ?? 1;
  const P = sorted.map(prepare), n = P.length;
  if (P[n - 1].jd - P[0].jd < 1e-3) return { ok: false, why: 'The observations must span some time (at least a few minutes, better hours or days).', prep: P, gauss: null, laplace: null };
  const ib = Math.floor((n - 1) / 2), sig = P.map(() => sg);
  // triples to try: first-middle-last, an even spread, and the three closest consecutive observations
  const tri = new Map<string, [number, number, number]>(); const addT = (a: number, b: number, c: number) => { if (a < b && b < c) tri.set(`${a},${b},${c}`, [a, b, c]); };
  addT(0, ib, n - 1); addT(0, Math.round((n - 1) / 3), Math.round((2 * (n - 1)) / 3)); addT(0, Math.floor(n / 2), n - 1);
  const close = Array.from({ length: Math.max(0, n - 2) }, (_, i) => i).sort((x, y) => (P[x + 2].t - P[x].t) - (P[y + 2].t - P[y].t));
  for (const i of close.slice(0, 3)) addT(i, i + 1, i + 2);
  const rmsOf = (c: Prelim) => { const s = propagate(c.r, c.v, P[ib].t - c.t); const r = residualsOf([...s.r, ...s.v], P[ib].t, P); return Math.sqrt(r.reduce((a, x) => a + x * x, 0) / r.length); };
  const scored: { c: Prelim; rms: number; tri: [number, number, number] }[] = [];
  for (const T of tri.values()) for (const c of gaussCandidates(P[T[0]], P[T[1]], P[T[2]])) { const rms = rmsOf(c); if (Number.isFinite(rms)) scored.push({ c, rms, tri: T }); }
  scored.sort((a, b) => a.rms - b.rms);
  const gauss = scored[0]?.c ?? null, gaussTriple = scored[0]?.tri;
  // Laplace on the shortest run of three consecutive observations
  let lap: Prelim | null = null, lapIdx: number[] | undefined;
  if (close.length) { const i = close[0]; lapIdx = [i, i + 1, i + 2]; try { const sub3 = [P[i], P[i + 1], P[i + 2]], cs = laplaceCandidates(sub3).map((c) => { const s = propagate(c.r, c.v, sub3[1].t - c.t); const rr = residualsOf([...s.r, ...s.v], sub3[1].t, sub3); return { c, e: Math.sqrt(rr.reduce((a, x) => a + x * x, 0) / rr.length) }; }).filter((x) => Number.isFinite(x.e)).sort((a, b) => a.e - b.e); lap = cs[0]?.c ?? null; } catch { lap = null; } }
  const toEl = (c: Prelim | null) => { if (!c) return undefined; const s = propagate(c.r, c.v, P[ib].t - c.t); return stateToElements(s.r, s.v); };
  const starts = [...scored.slice(0, 6).map((x) => x.c), ...(lap ? [lap] : [])];
  if (!starts.length) return { ok: false, why: 'Neither Gauss nor Laplace found a physical orbit. Check that the observations are of one object and in time order, or add observations spread over a longer arc.', prep: P, gauss: null, laplace: null };
  setPerturbations(opt.perturb ?? 'none');
  let best: DCResult | null = null;
  for (const s of starts.slice(0, 8)) { const dc = differentialCorrection(s, P, sig, P[ib].t); if (dc.ok && Number.isFinite(dc.rms) && (!best || dc.chi2 < best.chi2 - 1e-9)) best = dc; if (best && best.rms < 50 && best.converged) break; }
  if (!best) return { ok: false, why: 'The least-squares fit did not work from any starting orbit.', prep: P, gauss, laplace: lap };
  const tE = opt.epochJd ? opt.epochJd - JD_J2000 : P[ib].t;
  const sc = opt.scale && best.dof > 0 ? Math.max(1, best.chi2 / best.dof) : 1;
  const { el, sigma } = elementsWithErrors(best.state, best.t0, tE, best.cov, sc);
  return { ok: true, prep: P, gauss, laplace: lap, gaussEl: toEl(gauss), laplaceEl: toEl(lap), gaussTriple, laplaceIdx: lapIdx, dc: best, el, sigma, epochTT: tE, gaussRms: scored[0]?.rms };
}

// ---------- synthetic observations ----------
export function mulberry32(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/** Observations of an object with the given ecliptic elements (epoch = the TT Julian date `epochTT`), with Gaussian noise in arcseconds. */
export function synthesize(el: { a: number; e: number; i: number; Om: number; w: number; M: number }, epochJdTT: number, jds: number[], site: Site | null, noiseArcsec = 0, seed = 1, perturb: PertMode = 'none'): Obs[] {
  const keep = PERT; PERT = perturb;
  try { return synthesizeNow(el, epochJdTT, jds, site, noiseArcsec, seed); } finally { PERT = keep; }
}
function synthesizeNow(el: { a: number; e: number; i: number; Om: number; w: number; M: number }, epochJdTT: number, jds: number[], site: Site | null, noiseArcsec: number, seed: number): Obs[] {
  const st = elementsToState(el), t0 = epochJdTT - JD_J2000, rng = mulberry32(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());
  return jds.map((jd) => {
    const o = observerAt(jd, site), m = modelDir(st.r, st.v, t0, o.t, o.R);
    let ra = m.ra, dec = m.dec;
    if (noiseArcsec > 0) { ra += gauss() * noiseArcsec / 3600 / Math.cos(dec * D2R); dec += gauss() * noiseArcsec / 3600; }
    return { jd, ra: wrap360(ra), dec, site };
  });
}

// ---------- reading and writing text ----------
/** Approximate geodetic positions of common observatory codes (a few km; type your own site for exact work). */
export const STATIONS: Record<string, { name: string; lat: number; lon: number; h: number } | null> = {
  '500': null,
  '568': { name: 'Mauna Kea', lat: 19.826, lon: -155.472, h: 4205 },
  '691': { name: 'Steward Observatory, Kitt Peak-Spacewatch', lat: 31.9533, lon: -111.6, h: 2064 },
  '695': { name: 'Kitt Peak', lat: 31.9583, lon: -111.5967, h: 2096 },
  '703': { name: 'Catalina Station', lat: 32.4167, lon: -110.7319, h: 2510 },
  'G96': { name: 'Mt. Lemmon Survey', lat: 32.4425, lon: -110.7889, h: 2790 },
  'F51': { name: 'Pan-STARRS 1, Haleakala', lat: 20.7072, lon: -156.2569, h: 3055 },
  'F52': { name: 'Pan-STARRS 2, Haleakala', lat: 20.7072, lon: -156.2569, h: 3055 },
  '675': { name: 'Palomar Mountain', lat: 33.3563, lon: -116.8650, h: 1706 },
  'I41': { name: 'Palomar Mountain, ZTF', lat: 33.3563, lon: -116.8650, h: 1706 },
  '807': { name: 'Cerro Tololo', lat: -30.1697, lon: -70.8064, h: 2207 },
  'W84': { name: 'Cerro Tololo-DECam', lat: -30.1697, lon: -70.8064, h: 2207 },
  '809': { name: 'ESO, La Silla', lat: -29.2567, lon: -70.7300, h: 2400 },
  'X05': { name: 'Rubin Observatory, Cerro Pachon', lat: -30.2446, lon: -70.7494, h: 2663 },
  '413': { name: 'Siding Spring', lat: -31.2731, lon: 149.0644, h: 1165 },
  'E12': { name: 'Siding Spring Survey', lat: -31.2731, lon: 149.0644, h: 1165 },
  '950': { name: 'La Palma', lat: 28.7603, lon: -17.8792, h: 2332 },
  '000': { name: 'Greenwich', lat: 51.4779, lon: 0, h: 62 },
  '645': { name: 'Apache Point', lat: 32.7803, lon: -105.8203, h: 2788 },
  'T05': { name: 'ATLAS-HKO, Haleakala', lat: 20.7075, lon: -156.2575, h: 3055 },
  'T08': { name: 'ATLAS-MLO, Mauna Loa', lat: 19.5362, lon: -155.5763, h: 3400 },
  '704': { name: 'Lincoln Laboratory ETS, Socorro', lat: 33.8172, lon: -106.6597, h: 1624 },
};

const hms = (s: string, isRa: boolean): number => {
  const t = s.trim(); if (/^[+-]?\d+(\.\d+)?$/.test(t)) return Number(t);
  const sign = t.startsWith('-') ? -1 : 1, parts = t.replace(/^[+-]/, '').split(/[:\s]+/).filter(Boolean).map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some((x) => !Number.isFinite(x))) throw new Error(`Cannot read the angle "${s}". Use degrees (12.5), hh:mm:ss or hh mm ss.`);
  const v = parts[0] + parts[1] / 60 + (parts[2] ?? 0) / 3600;
  return sign * v * (isRa ? 15 : 1);
};
export function parseDate(s: string): number {
  const t = s.trim();
  if (/^\d{7}(\.\d+)?$/.test(t)) return Number(t);
  const m = /^(\d{4})[-/ ](\d{1,2})[-/ ](\d{1,2})(?:[T ]+(\d{1,2}):(\d{2})(?::(\d{2}(?:\.\d+)?))?)?Z?$/.exec(t);
  if (!m) throw new Error(`Cannot read the date "${s}". Use YYYY-MM-DD hh:mm:ss (UTC) or a Julian date.`);
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0), 0) + Number(m[6] ?? 0) * 1000;
  return ms / 864e5 + 2440587.5;
}
export function parseMpcLine(line: string): Obs | null {
  if (line.length < 80 && !(line.length >= 77 && /^.{15}\d{4} \d\d \d\d\.\d+/.test(line))) return null;
  const m = /^.{15}(\d{4}) (\d\d) (\d\d)\.(\d+)\s+(\d\d) (\d\d) (\d\d(?:\.\d+)?)\s*([+-]\d\d) (\d\d) (\d\d(?:\.\d+)?)/.exec(line);
  if (!m) return null;
  const day = Number(`${m[3]}.${m[4]}`), jd = Date.UTC(+m[1], +m[2] - 1, 1) / 864e5 + 2440587.5 + (day - 1);
  const ra = (+m[5] + +m[6] / 60 + +m[7] / 3600) * 15, sgn = m[8].startsWith('-') ? -1 : 1, dec = sgn * (Math.abs(+m[8]) + +m[9] / 60 + +m[10] / 3600);
  const code = line.slice(77, 80).trim();
  return { jd, ra, dec, site: null, code, line };
}
/** Read pasted lines: MPC 80-column reports, or "date, RA, Dec[, code | lat, lon, height]" with commas or tabs. */
export function parseObservations(text: string, defaultSite: Site | null): { obs: Obs[]; errors: string[] } {
  const obs: Obs[] = [], errors: string[] = [];
  text.split(/\r?\n/).forEach((raw, idx) => {
    let line = raw.replace(/\s+$/, ''); if (!line.trim() || /^\s*(#|\/\/)/.test(line)) return;
    // a site typed as "lon=-155.47 lat=19.82 alt=4205" (any order, alt in metres) at the end of a line
    let typed: Site | null = null;
    const kv = [...line.matchAll(/\b(lon|lat|alt)(?:itude|gitude)?\s*[:=]\s*([+-]?\d+(?:\.\d+)?)/gi)];
    if (kv.length) {
      const g: Record<string, number> = {}; for (const m of kv) g[m[1].toLowerCase()] = Number(m[2]);
      if (!('lon' in g) || !('lat' in g)) { errors.push(`Line ${idx + 1}: a typed site needs lon= and lat= (alt= in metres is optional), for example "lon=-155.47 lat=19.82 alt=4205".`); return; }
      typed = { lat: g.lat, lon: g.lon, h: g.alt ?? 0 }; line = line.replace(/[,;\s]*\b(lon|lat|alt)(?:itude|gitude)?\s*[:=]\s*[+-]?\d+(?:\.\d+)?/gi, '').trim();
    }
    try {
      const mpc = parseMpcLine(line);
      let o: Obs;
      if (mpc) {
        const code = mpc.code ?? ''; const st = STATIONS[code];
        if (!(code in STATIONS)) throw new Error(`Observatory code "${code}" is not in the built-in list. Type the site as "date, RA, Dec, lat, lon, height" instead, or set the default site.`);
        o = { ...mpc, site: st ? { lat: st.lat, lon: st.lon, h: st.h } : null };
      } else {
        const f = line.split(/[,\t;]/).map((x) => x.trim()); if (f.length < 3) throw new Error('Expected "date, RA, Dec" separated by commas or tabs, or an 80-column MPC line.');
        const jd = parseDate(f[0]), ra = hms(f[1], true), dec = hms(f[2], false);
        let site = defaultSite, code: string | undefined;
        if (f.length >= 6 && f.slice(3, 6).every((x) => Number.isFinite(Number(x)))) site = { lat: +f[3], lon: +f[4], h: +f[5] };
        else if (f[3]) { code = f[3].toUpperCase(); if (!(code in STATIONS)) throw new Error(`Observatory code "${f[3]}" is not in the built-in list.`); const st = STATIONS[code]; site = st ? { lat: st.lat, lon: st.lon, h: st.h } : null; }
        o = { jd, ra, dec, site, code };
      }
      if (!(o.ra >= 0 && o.ra < 360 + 1e-9)) throw new Error('RA must be between 0 and 24 hours (0 to 360 degrees).');
      if (!(Math.abs(o.dec) <= 90)) throw new Error('Dec must be between -90 and +90 degrees.');
      if (typed) o = { ...o, site: typed };
      if (o.site && !(Math.abs(o.site.lat) <= 90 && Math.abs(o.site.lon) <= 360)) throw new Error('The site latitude or longitude is out of range.');
      obs.push(o);
    } catch (e) { errors.push(`Line ${idx + 1}: ${(e as Error).message}`); }
  });
  return { obs, errors };
}
export const fmtDate = (jd: number) => { const d = new Date(Math.round((jd - 2440587.5) * 864e5)); return d.toISOString().replace('T', ' ').replace('Z', ''); };
export const fmtRA = (deg: number, dp = 3) => { const h = wrap360(deg) / 15; let hh = Math.floor(h), mm = Math.floor((h - hh) * 60), ss = ((h - hh) * 60 - mm) * 60; if (+ss.toFixed(dp) >= 60) { ss = 0; mm++; } if (mm >= 60) { mm = 0; hh = (hh + 1) % 24; } return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${ss.toFixed(dp).padStart(3 + dp, '0')}`; };
export const fmtDec = (deg: number, dp = 2) => { const s = deg < 0 ? '-' : '+', a = Math.abs(deg); let dd = Math.floor(a), mm = Math.floor((a - dd) * 60), ss = ((a - dd) * 60 - mm) * 60; if (+ss.toFixed(dp) >= 60) { ss = 0; mm++; } if (mm >= 60) { mm = 0; dd++; } return `${s}${String(dd).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${ss.toFixed(dp).padStart(3 + dp, '0')}`; };
export const obsLine = (o: Obs, code: string) => `${fmtDate(o.jd)}, ${fmtRA(o.ra, 4)}, ${fmtDec(o.dec, 3)}, ${code}`;

// ---------- presets: known orbits observed from a named site ----------
export interface Preset { id: string; name: string; note: string; el: { a: number; e: number; i: number; Om: number; w: number; M: number }; epochJd: number; code: string; startJd: number; offsets: number[]; noise: number; seed: number }
const d0 = Date.UTC(2026, 11, 8, 4, 0, 0) / 864e5 + 2440587.5; // 2026-12-08 04:00 UTC
export const PRESETS: Preset[] = [
  { id: 'neo', name: 'Near-Earth asteroid (Apollo type), 8 nights', note: 'a = 1.35 AU, e = 0.42, a small asteroid that comes inside Earth\'s orbit. Three positions an hour apart on the first night, then five more nights over eleven days from Mt. Lemmon, noise-free.', el: { a: 1.35, e: 0.42, i: 8.5, Om: 300, w: 40, M: 42.2 }, epochJd: d0, code: 'G96', startJd: d0, offsets: [0, 0.04, 0.08, 1.02, 2.01, 3.03, 6.02, 11.02], noise: 0, seed: 1 },
  { id: 'neo-noisy', name: 'Same asteroid with 0.5 arcsec noise', note: 'The same orbit with random errors of 0.5 arcsec on every position (seed 7). Residuals now scatter around 0.5 arcsec and the elements get error bars.', el: { a: 1.35, e: 0.42, i: 8.5, Om: 300, w: 40, M: 42.2 }, epochJd: d0, code: 'G96', startJd: d0, offsets: [0, 0.04, 0.08, 1.02, 2.01, 3.03, 6.02, 11.02], noise: 0.5, seed: 7 },
  { id: 'mba', name: 'Main-belt asteroid, 22-day arc', note: 'a = 2.65 AU, e = 0.15, i = 10 degrees. Three positions in the first hour, then one about ten days later and one about twenty days later; Gauss uses first, middle and last.', el: { a: 2.65, e: 0.15, i: 10.2, Om: 80, w: 250, M: 150 }, epochJd: d0, code: 'F51', startJd: d0 + 0.1, offsets: [0, 0.04, 0.08, 11.02, 22.01], noise: 0, seed: 3 },
  { id: 'comet', name: 'Long-period comet near perihelion', note: 'q = 1.1 AU, e = 0.97 (a = 36.7 AU), seen over 40 days. Shows a very eccentric fit.', el: { a: 36.7, e: 0.97, i: 62, Om: 200, w: 30, M: 359.2 }, epochJd: d0, code: '703', startJd: d0 + 0.2, offsets: [0, 0.03, 0.06, 5.01, 10.02, 20.01, 30.02, 40.01], noise: 0.3, seed: 11 },
  { id: 'centaur', name: 'Distant object (Centaur), 2 months', note: 'a = 18 AU, e = 0.25. Slow-moving, parallax from Earth\'s motion carries most of the information.', el: { a: 18, e: 0.25, i: 15, Om: 300, w: 110, M: 200 }, epochJd: d0, code: '568', startJd: d0, offsets: [0, 0.05, 0.1, 14.01, 29.02, 45.0, 60.01], noise: 0.2, seed: 5 },
];
export function presetObs(p: Preset): Obs[] { return synthesize(p.el, p.epochJd, p.offsets.map((o) => p.startJd + o), siteOf(p.code), p.noise, p.seed); }
export function siteOf(code: string): Site | null { const s = STATIONS[code]; return s ? { lat: s.lat, lon: s.lon, h: s.h } : null; }
export function presetText(p: Preset): string { return presetObs(p).map((o) => obsLine(o, p.code)).join('\n'); }

// ---------- orbit drawing ----------
/** Points along the orbit in ecliptic coordinates (AU), from the state at t0. */
export function orbitPath(state: number[], t0: number, n = 360): V3[] {
  const r0: V3 = [state[0], state[1], state[2]], v0: V3 = [state[3], state[4], state[5]], el = stateToElements(r0, v0), pts: V3[] = [];
  if (el.e < 1) { const P = 2 * Math.PI / (el.n * D2R); for (let k = 0; k <= n; k++) pts.push(eqToEcl(propagate(r0, v0, (k / n) * P - P / 2).r)); }
  else { const tq = el.M * D2R / (el.n * D2R); const span = Math.min(3000, 4 * Math.abs(tq) + 400); for (let k = 0; k <= n; k++) pts.push(eqToEcl(propagate(r0, v0, -tq + (k / n - 0.5) * 2 * span).r)); }
  return pts;
}
export function earthPath(jd: number, n = 180): V3[] { const pts: V3[] = []; for (let k = 0; k <= n; k++) { const o = observerAt(jd + (k / n) * 365.25 - 182.6, null); pts.push(eqToEcl(o.R)); } return pts; }
