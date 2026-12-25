// Liquid crystal physics: Maier-Saupe and Landau-de Gennes nematic-isotropic transitions, Freedericksz thresholds and director profiles,
// Jones calculus for twisted nematic and ECB cells, and 2D director relaxation with defect detection. Pure TypeScript, no DOM.
export const EPS0 = 8.8541878128e-12; // F/m
export const MU0 = 1.25663706212e-6; // N/A^2

// ------------------------------------------------------------------ Maier-Saupe
const P2 = (x: number) => 0.5 * (3 * x * x - 1);
/** Gauss-Legendre nodes and weights on [0, 1]. */
function gauss01(n: number) {
  const x: number[] = [], w: number[] = [];
  for (let i = 0; i < n; i++) {
    let z = Math.cos((Math.PI * (i + 0.75)) / (n + 0.5)), pp = 1;
    for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 0; j < n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j + 1) * z * p2 - j * p3) / (j + 1); } pp = (n * (z * p1 - p2)) / (z * z - 1); const dz = p1 / pp; z -= dz; if (Math.abs(dz) < 1e-15) break; }
    x.push(0.5 * (z + 1)); w.push(1 / ((1 - z * z) * pp * pp));
  }
  return { x, w };
}
const GL = gauss01(64);
/** <P2> in the mean field exp(eta P2(cos theta)), eta = S U / kT. */
export function p2Average(eta: number) {
  let z = 0, s = 0; for (let i = 0; i < GL.x.length; i++) { const p = P2(GL.x[i]), e = Math.exp(eta * p - Math.max(eta, -eta / 2)) * GL.w[i]; z += e; s += p * e; } return s / z;
}
/** ln of the single-molecule partition function integral over x = cos(theta) in [0, 1] of exp(eta P2). */
export function lnZ(eta: number) { let z = 0; const m = Math.max(eta, -eta / 2); for (let i = 0; i < GL.x.length; i++) z += Math.exp(eta * P2(GL.x[i]) - m) * GL.w[i]; return Math.log(z) + m; }
/** Mean-field free energy per molecule in units of U: f(S; t) = S^2/2 - t ln Z(S/t), t = kT/U. */
export const msFree = (S: number, t: number) => 0.5 * S * S - t * lnZ(S / t);
/** Self-consistent nematic order S(t) for t = kT/U on the ordered branch (starting from `guess`), NaN where it does not exist. */
export function msOrder(t: number, guess = 0.9): number {
  let S = guess; for (let it = 0; it < 2000; it++) { const n = p2Average(S / t); if (Math.abs(n - S) < 1e-13) return n > 0.05 ? n : NaN; S = n; if (S < 0.05) return NaN; }
  return NaN;
}
/** Maier-Saupe characteristic numbers (t in units of U/k): isotropic instability t* = 1/5, nematic limit, and the first-order transition. */
export function maierSaupe() {
  // transition: free energy of the nematic branch equals the isotropic value 0
  const f = (t: number) => msFree(msOrder(t), t);
  let lo = 0.2, hi = 0.2228; // f < 0 below the transition
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2, S = msOrder(m); if (!Number.isFinite(S) || f(m) > 0) hi = m; else lo = m; if (f(lo) > 0) lo = lo - 1e-3; }
  const tNI = (lo + hi) / 2, S = msOrder(tNI);
  // upper end of the nematic branch: largest t where a nonzero solution exists
  let a = tNI, b = 0.25; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Number.isFinite(msOrder(m, 0.6))) a = m; else b = m; }
  return { tStar: 0.2, tNI, sNI: S, tUpper: a, entropyJump: (S * S) / (2 * tNI) };
}
export function msCurve(n = 120, tMax = 0.24) {
  const t: number[] = [], S: number[] = [], Sm: number[] = [], F: number[] = [];
  for (let i = 0; i < n; i++) { const tt = 0.04 + ((tMax - 0.04) * i) / (n - 1); t.push(tt); const s = msOrder(tt); S.push(s); Sm.push(NaN); F.push(Number.isFinite(s) ? msFree(s, tt) : NaN); }
  return { t, S, F };
}

// ------------------------------------------------------------------ Landau-de Gennes (uniaxial)
export type LdG = { a: number; B: number; C: number; Tstar: number };
/** Nematic order S(T) from f = (1/2) a (T - T*) S^2 - (B/3) S^3 + (C/4) S^4. NaN above the nematic limit T**. */
export function ldgOrder(p: LdG, T: number) { const d = p.B * p.B - 4 * p.a * p.C * (T - p.Tstar); return d < 0 ? NaN : (p.B + Math.sqrt(d)) / (2 * p.C); }
export const ldgFree = (p: LdG, S: number, T: number) => 0.5 * p.a * (T - p.Tstar) * S * S - (p.B / 3) * S ** 3 + (p.C / 4) * S ** 4;
export function ldgTransition(p: LdG) {
  const dT = (2 * p.B * p.B) / (9 * p.a * p.C), TNI = p.Tstar + dT, SNI = (2 * p.B) / (3 * p.C);
  return { TNI, SNI, Tss: p.Tstar + (p.B * p.B) / (4 * p.a * p.C), Tstar: p.Tstar, latentHeat: 0.5 * p.a * TNI * SNI * SNI, entropyJump: 0.5 * p.a * SNI * SNI };
}

// ------------------------------------------------------------------ Frank elasticity: Freedericksz transition
export type Cell = { K11: number; K33: number; epsPerp: number; dEps: number; d: number };
export const thresholdSplay = (K11: number, dEps: number) => Math.PI * Math.sqrt(K11 / (EPS0 * dEps));
export const thresholdBend = (K33: number, dEps: number) => Math.PI * Math.sqrt(K33 / (EPS0 * Math.abs(dEps)));
/** Threshold of a 90-degree twisted nematic (Deuling 1972): V = pi sqrt((K11 + (K33 - 2 K22) / 4) / (eps0 d_eps)). */
export const thresholdTwisted = (K11: number, K22: number, K33: number, dEps: number) => Math.PI * Math.sqrt((K11 + (K33 - 2 * K22) / 4) / (EPS0 * dEps));
/** Magnetic threshold field B_c = (pi / d) sqrt(mu0 K / chi_a) in tesla (chi_a dimensionless, SI). */
export const thresholdMagnetic = (K: number, chiA: number, d: number) => (Math.PI / d) * Math.sqrt((MU0 * K) / chiA);

const NQ = 800;
/** Integrals along the distortion from the surface to the midplane for midplane tilt thm (radians): returns V and the half-thickness integral I1. */
function integrals(c: Cell, thm: number, upto = thm) {
  const em = c.epsPerp + c.dEps * Math.sin(thm) ** 2, K11 = c.K11, K33 = c.K33;
  let i1 = 0, i2 = 0; const h = (Math.PI / 2) / NQ;
  for (let i = 0; i < NQ; i++) {
    const ph = (i + 0.5) * h; if (thm * Math.sin(ph) > upto) break; const th = thm * Math.sin(ph), s = Math.sin(th), co = Math.cos(th), eps = c.epsPerp + c.dEps * s * s, k = K11 * co * co + K33 * s * s;
    // 1/eps - 1/em = (em - eps)/(eps em); em - eps = dEps (sin^2 thm - sin^2 th); sin^2 thm - sin^2 th = (thm^2 - th^2) * sinc-like factor
    const diff = c.dEps * (Math.sin(thm) ** 2 - s * s), g = diff / (eps * em), dth = thm * Math.cos(ph) * h;
    // avoid 0/0 at the midplane: use the limit g ~ dEps sin(2 thm) (thm - th) / (eps em) and (thm - th) = thm (1 - sin ph)
    const gg = g > 1e-300 ? g : 1e-300; const f = Math.sqrt(k / gg); i1 += f * dth; i2 += (f / eps) * dth;
  }
  return { I1: i1, V: (2 / Math.sqrt(EPS0)) * i2 };
}
export function freedericksz(c: Cell, V: number) {
  const Vth = thresholdSplay(c.K11, c.dEps);
  if (!(c.dEps > 0)) return { Vth: NaN, thm: 0, z: [] as number[], theta: [] as number[], retardPhase: 0, distorted: false, message: 'This calculation needs positive dielectric anisotropy (the director turns toward the field).' };
  if (!(V > Vth * (1 + 1e-6))) return { Vth, thm: 0, z: [-c.d / 2, c.d / 2], theta: [0, 0], retardPhase: 0, distorted: false, message: '' };
  // solve V(thm) = V by bisection on thm in (0, pi/2)
  let lo = 1e-4, hi = Math.PI / 2 - 1e-6; if (integrals(c, lo).V > V) return { Vth, thm: 0, z: [-c.d / 2, c.d / 2], theta: [0, 0], retardPhase: 0, distorted: false, message: '' };
  for (let i = 0; i < 70; i++) { const m = (lo + hi) / 2; if (integrals(c, m).V < V) lo = m; else hi = m; }
  const thm = (lo + hi) / 2, tot = integrals(c, thm).I1, n = 241, zs: number[] = [], th: number[] = [];
  // z(theta) = (d/2) I1(theta)/I1(thm), tabulated on a grid of theta
  const nodes = 160, tab: [number, number][] = [[0, 0]]; for (let i = 1; i <= nodes; i++) { const t = (thm * i) / nodes; const part = partialI1(c, thm, t); tab.push([t, part / tot]); }
  const zOf = (t: number) => { let j = 1; while (j < tab.length - 1 && tab[j][0] < t) j++; const [t0, z0] = tab[j - 1], [t1, z1] = tab[j]; return z0 + ((t - t0) / (t1 - t0)) * (z1 - z0); };
  // invert: for each depth fraction find theta
  const fr = (u: number) => { let a = 0, b = thm; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (zOf(m) < u) a = m; else b = m; } return (a + b) / 2; };
  for (let i = 0; i < n; i++) zs.push(-c.d / 2 + (c.d * i) / (n - 1));
  // the director is tilted most at the midplane, so the tilt falls toward the surfaces
  const theta = zs.map((z) => { const u = 1 - Math.abs(z) / (c.d / 2); return fr(Math.min(1, Math.max(0, u))); });
  return { Vth, thm, z: zs, theta, retardPhase: 0, distorted: true, message: '' };
}
function partialI1(c: Cell, thm: number, upto: number) {
  const em = c.epsPerp + c.dEps * Math.sin(thm) ** 2; const n = 400, ph1 = Math.asin(Math.min(1, upto / thm)); let s = 0; const h = ph1 / n;
  for (let i = 0; i < n; i++) { const ph = (i + 0.5) * h, th = thm * Math.sin(ph), sn = Math.sin(th), co = Math.cos(th), eps = c.epsPerp + c.dEps * sn * sn, k = c.K11 * co * co + c.K33 * sn * sn, g = (c.dEps * (Math.sin(thm) ** 2 - sn * sn)) / (eps * em); s += Math.sqrt(k / Math.max(g, 1e-300)) * thm * Math.cos(ph) * h; }
  return s;
}
/** Voltage-tilt curve: midplane tilt against voltage from the threshold to many times the threshold. */
export function tiltCurve(c: Cell, nPoints = 60, maxRatio = 6) {
  const Vth = thresholdSplay(c.K11, c.dEps), out: { V: number; thm: number }[] = [{ V: 0, thm: 0 }, { V: Vth, thm: 0 }];
  for (let i = 1; i <= nPoints; i++) { const thm = (Math.PI / 2 - 0.01) * Math.pow(i / nPoints, 1.6); const V = integrals(c, thm).V; if (V / Vth <= maxRatio) out.push({ V, thm }); }
  return out;
}
/** Switching times of a splay cell: relaxation (voltage off) and rise (voltage on, small distortion approximation). */
export function switchingTimes(c: Cell, gamma1: number, V: number) { const Vth = thresholdSplay(c.K11, c.dEps), off = (gamma1 * c.d * c.d) / (Math.PI * Math.PI * c.K11); const r = (V / Vth) ** 2 - 1; return { off, on: r > 0 ? off / r : NaN, Vth }; }

// ------------------------------------------------------------------ Jones calculus
export type Cx = [number, number]; // re, im
type M2 = [[Cx, Cx], [Cx, Cx]];
const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a: Cx, b: Cx): Cx => [a[0] + b[0], a[1] + b[1]];
const mmul = (A: M2, B: M2): M2 => [[cadd(cmul(A[0][0], B[0][0]), cmul(A[0][1], B[1][0])), cadd(cmul(A[0][0], B[0][1]), cmul(A[0][1], B[1][1]))], [cadd(cmul(A[1][0], B[0][0]), cmul(A[1][1], B[1][0])), cadd(cmul(A[1][0], B[0][1]), cmul(A[1][1], B[1][1]))]];
/** Jones matrix of a thin birefringent layer: extraordinary axis at azimuth phi, phases (pe, po). */
function plate(phi: number, pe: number, po: number): M2 {
  const c = Math.cos(phi), s = Math.sin(phi), ee: Cx = [Math.cos(pe), -Math.sin(pe)], eo: Cx = [Math.cos(po), -Math.sin(po)];
  // R(-phi) diag(ee, eo) R(phi) with R(phi) = [[c, s], [-s, c]]: components along e and o
  const a: Cx = [c * c * ee[0] + s * s * eo[0], c * c * ee[1] + s * s * eo[1]], b: Cx = [c * s * (ee[0] - eo[0]), c * s * (ee[1] - eo[1])], d: Cx = [s * s * ee[0] + c * c * eo[0], s * s * ee[1] + c * c * eo[1]];
  return [[a, b], [b, d]];
}
/** Effective extraordinary index at normal incidence when the director is tilted theta out of the cell plane. */
export const nEff = (no: number, ne: number, theta: number) => 1 / Math.sqrt(Math.sin(theta) ** 2 / (no * no) + Math.cos(theta) ** 2 / (ne * ne));
export type Layer = { phi: number; theta: number };
/** Transmission of polariser (angle alpha) - stack of layers - analyser (angle beta). Angles in radians, thickness d and wavelength lambda in the same unit. */
export function transmission(layers: Layer[], d: number, no: number, ne: number, lambda: number, alpha: number, beta: number) {
  const dz = d / layers.length; let J: M2 = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]];
  for (const l of layers) { const pe = ((2 * Math.PI) / lambda) * nEff(no, ne, l.theta) * dz, po = ((2 * Math.PI) / lambda) * no * dz; J = mmul(plate(l.phi, pe, po), J); }
  const pin: Cx[] = [[Math.cos(alpha), 0], [Math.sin(alpha), 0]], out: Cx[] = [cadd(cmul(J[0][0], pin[0]), cmul(J[0][1], pin[1])), cadd(cmul(J[1][0], pin[0]), cmul(J[1][1], pin[1]))];
  const a: Cx = cadd(cmul([Math.cos(beta), 0], out[0]), cmul([Math.sin(beta), 0], out[1])); return a[0] * a[0] + a[1] * a[1];
}
/** Twisted nematic cell: director azimuth turns by `twist` radians from the input to the output surface (in the plane). Input polariser along the input director. */
export function twistedNematic(d: number, dn: number, no: number, lambda: number, twist: number, parallel: boolean, n = 400) {
  const layers: Layer[] = Array.from({ length: n }, (_, i) => ({ phi: (twist * (i + 0.5)) / n, theta: 0 })), alpha = 0;
  return transmission(layers, d, no, no + dn, lambda, alpha, parallel ? alpha : alpha + Math.PI / 2);
}
/** Gooch-Tarry (1975) closed form for a 90-degree twist, polariser along the input director, analyser parallel to the polariser; u = 2 d dn / lambda. */
export const goochTarry = (d: number, dn: number, lambda: number) => { const u = (2 * d * dn) / lambda; return Math.sin((Math.PI / 2) * Math.sqrt(1 + u * u)) ** 2 / (1 + u * u); };
/** ECB / Freedericksz cell between crossed polarisers at 45 degrees to the director plane. */
export function ecbTransmission(c: Cell, V: number, no: number, ne: number, lambda: number) {
  const r = freedericksz(c, V), th = r.theta, layers: Layer[] = th.slice(0, -1).map((t, i) => ({ phi: 0, theta: 0.5 * (t + th[i + 1]) }));
  return { T: transmission(layers, c.d, no, ne, lambda, Math.PI / 4, -Math.PI / 4), thm: r.thm, Vth: r.Vth };
}
/** Retardation (in waves) of the cell d * (n_eff - no) averaged over the director profile. */
export function retardance(theta: number[], z: number[], no: number, ne: number, lambda: number) { let s = 0; for (let i = 0; i < theta.length - 1; i++) s += (nEff(no, ne, 0.5 * (theta[i] + theta[i + 1])) - no) * (z[i + 1] - z[i]); return s / lambda; }

// ------------------------------------------------------------------ 2D director relaxation and defects
export type DirectorField = { n: number; phi: Float64Array; fixed: Uint8Array; inside: Uint8Array; R: number };
const wrapHalf = (x: number) => { let y = x % Math.PI; if (y > Math.PI / 2) y -= Math.PI; if (y <= -Math.PI / 2) y += Math.PI; return y; };
export type Seed = { x: number; y: number; s: number };
/** A disc of n x n sites. The boundary director is phi = s_total * theta + phi0 (fixed). The inside starts from the sum of the seed defects. */
export function createDirector(n: number, sTotal: number, phi0: number, seeds: Seed[], noise = 0.0, seed = 3): DirectorField {
  const phi = new Float64Array(n * n), fixed = new Uint8Array(n * n), inside = new Uint8Array(n * n), c = (n - 1) / 2, R = c; let a = seed >>> 0 || 1;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i - c) / R, y = (j - c) / R, r = Math.hypot(x, y), id = j * n + i; if (r > 1.0001) continue; inside[id] = 1;
    let p = phi0; if (seeds.length) for (const sd of seeds) p += sd.s * Math.atan2(y - sd.y, x - sd.x); else p += sTotal * Math.atan2(y, x);
    p += noise * (rnd() - 0.5); phi[id] = p;
    const edge = r > 1 - 1.2 / R * 1.0; // outermost ring of sites is held fixed
    if (edge) { fixed[id] = 1; phi[id] = sTotal * Math.atan2(y, x) + phi0; }
  }
  return { n, phi, fixed, inside, R };
}
/** Local energy minimisation (Lebwohl-Lasher, one Frank constant): each free site takes the director that best fits its four neighbours. */
export function relaxDirector(f: DirectorField, sweeps: number) {
  const n = f.n; let maxChange = 0;
  for (let s = 0; s < sweeps; s++) {
    maxChange = 0;
    for (let colour = 0; colour < 2; colour++) for (let j = 1; j < n - 1; j++) for (let i = 1; i < n - 1; i++) {
      if (((i + j) & 1) !== colour) continue; const id = j * n + i; if (!f.inside[id] || f.fixed[id]) continue;
      let sc = 0, ss = 0; for (const k of [id - 1, id + 1, id - n, id + n]) { if (!f.inside[k]) continue; sc += Math.cos(2 * f.phi[k]); ss += Math.sin(2 * f.phi[k]); }
      if (sc === 0 && ss === 0) continue; const np = 0.5 * Math.atan2(ss, sc); const d = Math.abs(wrapHalf(np - f.phi[id])); if (d > maxChange) maxChange = d; f.phi[id] = np;
    }
  }
  return maxChange;
}
/** Simulated annealing: random kicks that shrink to zero, each followed by a few relaxation sweeps. Lets defects hop over the lattice pinning barriers. */
export function annealDirector(f: DirectorField, cycles: number, amplitude: number, seed = 11) {
  let a = seed >>> 0 || 1; const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let c = 0; c < cycles; c++) { const amp = amplitude * (1 - c / cycles); for (let id = 0; id < f.phi.length; id++) if (f.inside[id] && !f.fixed[id]) f.phi[id] += amp * (rnd() - 0.5); relaxDirector(f, 4); }
  relaxDirector(f, 200);
}
/** Energy in units of the Frank constant K: sum over bonds of (1 - cos 2 dphi) / 4 (equals (1/2) K integral |grad phi|^2 for smooth fields). */
export function directorEnergy(f: DirectorField) {
  const n = f.n; let e = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const id = j * n + i; if (!f.inside[id]) continue; if (i + 1 < n && f.inside[id + 1]) e += (1 - Math.cos(2 * (f.phi[id] - f.phi[id + 1]))) / 4; if (j + 1 < n && f.inside[id + n]) e += (1 - Math.cos(2 * (f.phi[id] - f.phi[id + n]))) / 4; }
  return e;
}
export type Defect = { x: number; y: number; charge: number };
/** Winding of the director around each 2 x 2 plaquette inside the disc; neighbouring plaquettes with the same sign are merged. Coordinates are in units of the disc radius. */
export function findDefects(f: DirectorField): Defect[] {
  const n = f.n, c = (n - 1) / 2, raw: Defect[] = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = a + 1, d = a + n, e = d + 1; if (!(f.inside[a] && f.inside[b] && f.inside[d] && f.inside[e])) continue;
    const w = wrapHalf(f.phi[b] - f.phi[a]) + wrapHalf(f.phi[e] - f.phi[b]) + wrapHalf(f.phi[d] - f.phi[e]) + wrapHalf(f.phi[a] - f.phi[d]), q = w / (2 * Math.PI);
    if (Math.abs(q) > 0.25) raw.push({ x: i + 0.5, y: j + 0.5, charge: Math.round(q * 2) / 2 });
  }
  const used = new Array(raw.length).fill(false), out: Defect[] = [];
  for (let i = 0; i < raw.length; i++) { if (used[i]) continue; used[i] = true; let sx = raw[i].x, sy = raw[i].y, sq = raw[i].charge, cnt = 1; for (let k = i + 1; k < raw.length; k++) if (!used[k] && Math.hypot(raw[k].x - raw[i].x, raw[k].y - raw[i].y) < 2.5) { used[k] = true; sx += raw[k].x; sy += raw[k].y; sq += raw[k].charge; cnt++; } out.push({ x: (sx / cnt - c) / c, y: (sy / cnt - c) / c, charge: sq }); }
  return out;
}
/** Boundary winding (total topological charge) from the director on the outermost fixed ring. */
export function boundaryCharge(f: DirectorField) {
  const n = f.n, c = (n - 1) / 2, pts: { a: number; p: number }[] = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (f.fixed[j * n + i]) pts.push({ a: Math.atan2(j - c, i - c), p: f.phi[j * n + i] });
  pts.sort((u, v) => u.a - v.a); let w = 0; for (let k = 0; k < pts.length; k++) w += wrapHalf(pts[(k + 1) % pts.length].p - pts[k].p); return w / (2 * Math.PI);
}
/** Crossed-polariser intensity of the director field: I = sin^2(2 (phi - alpha)), polariser at alpha. */
export const crossedIntensity = (phi: number, alpha: number) => Math.sin(2 * (phi - alpha)) ** 2;
