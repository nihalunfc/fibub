// Plasma waves: cold-plasma dielectric tensor (Stix S, D, P, R, L), the dispersion relation n^2(omega, theta) for any angle, cutoffs and
// resonances, Appleton-Hartree (electrons, with collisions), the CMA diagram boundaries, warm-plasma Bohm-Gross and ion-acoustic waves,
// and kinetic (Landau) roots of the Maxwellian dielectric function through the plasma dispersion function. Plain TypeScript, no DOM. SI units.
import { plasmaZ } from './pic-simulator.ts';

export const C0 = 299792458, E0 = 8.8541878128e-12, QE = 1.602176634e-19, ME = 9.1093837015e-31, AMU = 1.66053906660e-27, MU0 = 1.25663706212e-6;
export type Sp = { name: string; q: number; m: number; n: number; T: number };
export type IonSpec = { A: number; Z: number; frac: number };
export type Cx = [number, number];

/** Electrons plus ions; ion densities share the electron charge density by `frac` (normalised). Temperatures in eV. */
export function makePlasma(ne: number, ions: IonSpec[], TeEV: number, TiEV: number): Sp[] {
  const sp: Sp[] = [{ name: 'electrons', q: -QE, m: ME, n: ne, T: TeEV * QE }];
  const tot = ions.reduce((s, i) => s + i.frac, 0) || 1;
  ions.forEach((i, k) => sp.push({ name: ions.length > 1 ? `ion ${k + 1}` : 'ions', q: i.Z * QE, m: i.A * AMU, n: (ne * i.frac) / tot / i.Z, T: TiEV * QE }));
  return sp;
}
export const omegaP = (s: Sp) => Math.sqrt((s.n * s.q * s.q) / (E0 * s.m));
/** Signed cyclotron frequency q B / m (negative for electrons). */
export const omegaC = (s: Sp, B: number) => (s.q * B) / s.m;
export const alfvenSpeed = (sp: Sp[], B: number) => B / Math.sqrt(MU0 * sp.reduce((a, s) => a + s.n * s.m, 0));

export type Stix = { R: number; L: number; P: number; S: number; D: number };
export function stix(sp: Sp[], B: number, w: number): Stix {
  let R = 1, L = 1, P = 1;
  for (const s of sp) { const wp2 = omegaP(s) ** 2, Oc = omegaC(s, B); R -= wp2 / (w * (w + Oc)); L -= wp2 / (w * (w - Oc)); P -= wp2 / (w * w); }
  return { R, L, P, S: (R + L) / 2, D: (R - L) / 2 };
}

/** The two roots of A n^4 - B n^2 + C = 0 (Stix 1992): "plus" is (B + F)/(2A), "minus" is (B - F)/(2A). Infinite roots come back as Infinity. */
export function nsq(St: Stix, thetaDeg: number): { plus: number; minus: number; A: number; B: number; C: number } {
  const th = (thetaDeg * Math.PI) / 180, s2 = Math.sin(th) ** 2, c2 = Math.cos(th) ** 2, { R, L, P, S, D } = St;
  const A = S * s2 + P * c2, B = R * L * s2 + P * S * (1 + c2), C = P * R * L;
  const F = Math.sqrt(Math.max(0, (R * L - P * S) ** 2 * s2 * s2 + 4 * P * P * D * D * c2));
  const q = (B >= 0 ? B + F : B - F) / 2; // never subtracts nearly equal numbers
  const big = q / A, small = q === 0 ? 0 : C / q;
  const r1 = Number.isFinite(big) ? big : Infinity;
  return B >= 0 ? { plus: r1, minus: small, A, B, C } : { plus: small, minus: r1, A, B, C };
}

// ---------------------------------------------------------------- characteristic frequencies
export type Special = { kind: 'cutoff' | 'resonance' | 'cyclotron' | 'plasma'; name: string; w: number; note: string };
function bisect(f: (w: number) => number, a: number, b: number) {
  let fa = f(a);
  for (let i = 0; i < 200; i++) { const m = Math.sqrt(a * b), fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } if (b / a - 1 < 1e-14) break; }
  return Math.sqrt(a * b);
}
function zeros(f: (w: number) => number, lo: number, hi: number, n = 6000): number[] {
  const out: number[] = [], lr = Math.log(hi / lo), pts: number[] = [];
  for (let i = 0; i <= n; i++) pts.push(lo * Math.exp((lr * i) / n));
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[i + 1], fa = f(a), fb = f(b);
    if (!(Number.isFinite(fa) && Number.isFinite(fb)) || fa * fb > 0) continue;
    const r = bisect(f, a, b); if (Math.abs(f(r)) < 1e-6 * (1 + Math.abs(fa) + Math.abs(fb))) out.push(r);
  }
  return out;
}
export function characteristics(sp: Sp[], B: number): Special[] {
  const out: Special[] = [];
  const wps = sp.map((s) => Math.abs(omegaP(s))), wcs = sp.map((s) => Math.abs(omegaC(s, B)));
  const lo = Math.min(...wcs, ...wps) * 1e-3, hi = Math.max(...wcs, ...wps) * 1e3;
  const cyc = [...new Set(wcs)];
  const poles = cyc;
  const tot = Math.sqrt(sp.reduce((a, s) => a + omegaP(s) ** 2, 0));
  out.push({ kind: 'plasma', name: 'plasma frequency (P = 0 cutoff)', w: tot, note: 'light with this frequency or lower cannot enter a plasma with no magnetic field; the O mode is cut off here' });
  // split the axis at the poles so that no bracket straddles one
  const edges = [lo, ...poles.filter((p) => p > lo && p < hi).sort((a, b) => a - b), hi];
  const collect = (f: (w: number) => number) => { const z: number[] = []; for (let i = 0; i + 1 < edges.length; i++) z.push(...zeros(f, edges[i] * (1 + 1e-9), edges[i + 1] * (1 - 1e-9), 3000)); return z.sort((a, b) => b - a); };
  const Rz = collect((w) => stix(sp, B, w).R), Lz = collect((w) => stix(sp, B, w).L), Sz = collect((w) => stix(sp, B, w).S);
  Rz.forEach((w, i) => out.push({ kind: 'cutoff', name: i === 0 ? 'R cutoff' : `R cutoff (${i + 1})`, w, note: 'R = 0: the right-hand circularly polarised wave is reflected; also an X-mode cutoff' }));
  Lz.forEach((w, i) => out.push({ kind: 'cutoff', name: i === 0 ? 'L cutoff' : `L cutoff (${i + 1})`, w, note: 'L = 0: the left-hand circularly polarised wave is reflected; also an X-mode cutoff' }));
  const ionW = sp.slice(1).map((s) => Math.abs(omegaC(s, B)));
  const ionMax = ionW.length ? Math.max(...ionW) : 0;
  const lhW = Math.min(...Sz.filter((w, i) => i > 0 && w > ionMax));
  Sz.forEach((w, i) => {
    let name = 'hybrid resonance';
    if (i === 0) name = 'upper hybrid resonance'; else if (ionW.length && w === lhW) name = 'lower hybrid resonance'; else if (ionW.length > 1) name = 'ion-ion hybrid resonance';
    out.push({ kind: 'resonance', name, w, note: name.startsWith('upper') ? 'S = 0 at 90 degrees to B: the X mode and the electrostatic upper-hybrid wave meet here' : name.startsWith('lower') ? 'S = 0 at 90 degrees: where electrons and ions both feel the field; used for lower-hybrid heating' : 'S = 0 at 90 degrees' });
  });
  sp.forEach((s) => { const w = Math.abs(omegaC(s, B)); out.push({ kind: 'cyclotron', name: `${s.q < 0 ? 'electron' : s.name === 'ions' ? 'ion' : s.name} cyclotron resonance`, w, note: s.q < 0 ? 'R diverges (along B): the whistler stops here' : 'L diverges (along B): the ion cyclotron wave stops here' }); });
  return out.sort((a, b) => a.w - b.w);
}

// ---------------------------------------------------------------- Appleton-Hartree (electrons only, with collisions)
const cmul = (a: Cx, b: Cx): Cx => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cdiv = (a: Cx, b: Cx): Cx => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
const csqrt = (a: Cx): Cx => { const r = Math.hypot(a[0], a[1]); const re = Math.sqrt(Math.max(0, (r + a[0]) / 2)), im = Math.sqrt(Math.max(0, (r - a[0]) / 2)); return [re, a[1] < 0 ? -im : im]; };
/** Appleton-Hartree n^2 for X = wpe^2/w^2, Y = |Wce|/w, Z = nu/w. Returns the two roots: sign +1 is the O-like and -1 the X-like branch (ordinary / extraordinary at 90 degrees). */
export function appletonHartree(X: number, Y: number, Z: number, thetaDeg: number): { O: Cx; X: Cx } {
  const th = (thetaDeg * Math.PI) / 180, YT = Y * Math.sin(th), YL = Y * Math.cos(th);
  const den: Cx = [1 - X, -Z]; // 1 - X - iZ
  const t1 = cdiv([YT * YT / 2, 0], den); // YT^2 / (2 (1 - X - iZ))
  const rad = csqrt(([cdiv([YT ** 4 / 4, 0], cmul(den, den))[0] + YL * YL, cdiv([YT ** 4 / 4, 0], cmul(den, den))[1]]) as Cx);
  const mk = (sgn: number): Cx => { const d: Cx = [1 - t1[0] + sgn * rad[0], -Z - t1[1] + sgn * rad[1]]; const q = cdiv([X, 0], d); return [1 - q[0], -q[1]]; };
  return { O: mk(1), X: mk(-1) };
}
/** Complex refractive index from n^2. The imaginary part is the damping per unit k0 length; absorption coefficient (power) = 2 k0 Im(n). */
export const cnsqrt = (a: Cx): Cx => csqrt(a);

// ---------------------------------------------------------------- CMA diagram
export type CMA = { a: number[]; b: number[] }; // a_s = wps^2/wpe^2, b_s = Wcs/|Wce| (signed)
export function cmaSetup(sp: Sp[], B: number): CMA {
  const wpe2 = omegaP(sp[0]) ** 2, wce = Math.abs(omegaC(sp[0], B));
  return { a: sp.map((s) => omegaP(s) ** 2 / wpe2), b: sp.map((s) => omegaC(s, B) / wce) };
}
export function cmaStix(c: CMA, X: number, Y: number): Stix {
  let R = 1, L = 1, P = 1;
  c.a.forEach((a, i) => { R -= (X * a) / (1 + Y * c.b[i]); L -= (X * a) / (1 - Y * c.b[i]); P -= X * a; });
  return { R, L, P, S: (R + L) / 2, D: (R - L) / 2 };
}
/** The curves of the CMA diagram as X(Y): P = 0, R = 0, L = 0 (cutoffs) and S = 0 (hybrid resonances), plus the vertical cyclotron resonances at Y = 1/|b|. NaN where no curve exists. */
export function cmaCurves(c: CMA, Ys: number[]) {
  const inv = (g: (Y: number) => number) => Ys.map((Y) => { const s = g(Y); return s > 0 && Number.isFinite(s) ? 1 / s : NaN; });
  const P = Ys.map(() => 1 / c.a.reduce((s, a) => s + a, 0));
  const R = inv((Y) => c.a.reduce((s, a, i) => s + a / (1 + Y * c.b[i]), 0));
  const L = inv((Y) => c.a.reduce((s, a, i) => s + a / (1 - Y * c.b[i]), 0));
  const S = inv((Y) => c.a.reduce((s, a, i) => s + a / (1 - Y * Y * c.b[i] * c.b[i]), 0));
  return { P, R, L, S, cyclotron: [...new Set(c.b.map((b) => 1 / Math.abs(b)))] };
}

// ---------------------------------------------------------------- warm and kinetic
export const debyeLength = (s: Sp) => Math.sqrt((E0 * s.T) / (s.n * s.q * s.q));
export const vth = (s: Sp) => Math.sqrt(s.T / s.m);
/** Bohm-Gross: w^2 = wpe^2 + 3 k^2 vte^2 (adiabatic index 3 for one-dimensional compression). */
export const bohmGross = (se: Sp, k: number) => Math.sqrt(omegaP(se) ** 2 + 3 * k * k * vth(se) ** 2);
/** Fluid ion-acoustic wave: w = k cs / sqrt(1 + k^2 lambdaDe^2), cs^2 = (Z Te + 3 Ti) / mi. */
export function ionAcoustic(se: Sp, si: Sp, k: number) {
  const cs2 = ((si.q / QE) * se.T + 3 * si.T) / si.m;
  return (k * Math.sqrt(cs2)) / Math.sqrt(1 + (k * debyeLength(se)) ** 2);
}
/** Weak-damping Landau rate for Langmuir waves: gamma = -sqrt(pi/8) wpe / (k lD)^3 exp(-1/(2 k^2 lD^2) - 3/2) (a leading-order formula: good for k lD below about 0.2, about 60% too large at 0.3). */
export const landauWeak = (se: Sp, k: number) => { const x = k * debyeLength(se); return -Math.sqrt(Math.PI / 8) * (omegaP(se) / x ** 3) * Math.exp(-1 / (2 * x * x) - 1.5); };

/** ZZ = 1 + zeta Z(zeta) for complex zeta (Z continued analytically into the lower half plane). */
export function onePlusZZ(zr: number, zi: number): Cx {
  const [Zr, Zi] = plasmaZ(zr, zi);
  return [1 + zr * Zr - zi * Zi, zr * Zi + zi * Zr];
}
function epsKin(sp: Sp[], k: number, w: Cx): { e: Cx; d: Cx } {
  let er = 1, ei = 0, dr = 0, di = 0;
  for (const s of sp) {
    const v = vth(s), kd2 = omegaP(s) ** 2 / (k * k * v * v), sc = 1 / (Math.SQRT2 * k * v), zr = w[0] * sc, zi = w[1] * sc;
    const [Zr, Zi] = plasmaZ(zr, zi), zz = onePlusZZ(zr, zi);
    er += kd2 * zz[0]; ei += kd2 * zz[1];
    // d eps / d zeta = kd2 (Z + zeta Z'), Z' = -2 (1 + zeta Z)
    const tr = Zr - 2 * (zr * zz[0] - zi * zz[1]), ti = Zi - 2 * (zr * zz[1] + zi * zz[0]);
    dr += kd2 * tr * sc; di += kd2 * ti * sc;
  }
  return { e: [er, ei], d: [dr, di] };
}
/** Newton iteration for a complex root w of the unmagnetised Maxwellian dielectric function 1 + sum 1/(k lD)^2 (1 + zeta Z(zeta)) = 0 near a starting guess. */
export function kineticRoot(sp: Sp[], k: number, guess: Cx): Cx | null {
  let w: Cx = [guess[0], guess[1]];
  for (let it = 0; it < 200; it++) {
    const { e, d } = epsKin(sp, k, w), den = d[0] * d[0] + d[1] * d[1];
    if (!(den > 0) || !Number.isFinite(den)) return null;
    let sr = (e[0] * d[0] + e[1] * d[1]) / den, si = (e[1] * d[0] - e[0] * d[1]) / den;
    const mag = Math.hypot(sr, si), lim = 0.3 * Math.hypot(w[0], w[1]);
    if (mag > lim) { sr *= lim / mag; si *= lim / mag; }
    w = [w[0] - sr, w[1] - si];
    if (!Number.isFinite(w[0]) || !Number.isFinite(w[1])) return null;
    if (Math.hypot(sr, si) < 1e-13 * Math.hypot(w[0], w[1])) return w[0] > 0 ? w : null;
  }
  return null;
}
/** Kinetic Langmuir root (electrons only; ions give a negligible shift at these frequencies). Returns [Re w, Im w] in rad/s. */
export function langmuirKinetic(se: Sp, k: number): Cx | null {
  const w0 = bohmGross(se, k);
  for (const g of [[w0, landauWeak(se, k)], [w0 * 1.05, -0.2 * w0], [w0 * 1.2, -0.5 * w0]] as Cx[]) { const r = kineticRoot([se], k, [g[0], Math.min(g[1], -1e-6 * w0)]); if (r && r[1] < 0 && r[0] > 0.5 * omegaP(se)) return r; }
  return null;
}
/** Kinetic ion-acoustic root for electrons plus one ion species. */
export function ionAcousticKinetic(se: Sp, si: Sp, k: number): Cx | null {
  const w0 = ionAcoustic(se, si, k);
  for (const g of [[w0, -0.01 * w0], [w0 * 0.8, -0.1 * w0], [w0 * 1.1, -0.3 * w0], [w0 * 0.6, -0.4 * w0]] as Cx[]) { const r = kineticRoot([se, si], k, g); if (r && r[1] < 0 && r[0] > 0.2 * w0 && r[0] < 3 * w0) return r; }
  return null;
}

// ---------------------------------------------------------------- scans for the plots
export function logSpace(a: number, b: number, n: number) { const o: number[] = []; for (let i = 0; i < n; i++) o.push(a * Math.exp((Math.log(b / a) * i) / (n - 1))); return o; }
/** n^2 of both roots over a list of angular frequencies; values beyond +-cap become NaN so a plot breaks the line at resonances. */
export function scanNsq(sp: Sp[], B: number, thetaDeg: number, ws: number[], cap = 1e6) {
  const plus: number[] = [], minus: number[] = [], St = ws.map((w) => stix(sp, B, w));
  St.forEach((s) => { const r = nsq(s, thetaDeg); const f = (v: number) => (Number.isFinite(v) && Math.abs(v) < cap ? v : NaN); plus.push(f(r.plus)); minus.push(f(r.minus)); });
  return { plus, minus, St };
}

// ---------------------------------------------------------------- named waves
/** Textbook estimate of the lower hybrid frequency (Stix): 1/w^2 = 1/(wpi^2 + Wci^2) + 1/(|Wce| Wci), one ion species. */
export function lowerHybridApprox(sp: Sp[], B: number): number {
  const i = sp[1]; if (!i) return NaN;
  const wpi2 = omegaP(i) ** 2, Wi = Math.abs(omegaC(i, B)), We = Math.abs(omegaC(sp[0], B));
  return 1 / Math.sqrt(1 / (wpi2 + Wi * Wi) + 1 / (We * Wi));
}
export const upperHybridApprox = (sp: Sp[], B: number) => Math.hypot(omegaP(sp[0]), omegaC(sp[0], B));
export type Named = { name: string; where: string; formula: string; approx: number; full: number; applies: boolean };
/** The named waves of the cold plasma at one frequency w (rad/s) and angle: the textbook estimate next to the full cold-plasma n^2. */
export function namedWaves(sp: Sp[], B: number, w: number, thetaDeg: number): Named[] {
  const St = stix(sp, B, w), we = Math.abs(omegaC(sp[0], B)), wpe = omegaP(sp[0]), vA = alfvenSpeed(sp, B), th = (thetaDeg * Math.PI) / 180;
  const ion = sp.slice(1), wci = ion.length ? Math.min(...ion.map((s) => Math.abs(omegaC(s, B)))) : 0, wciMax = ion.length ? Math.max(...ion.map((s) => Math.abs(omegaC(s, B)))) : 0;
  const nearest = (r: { plus: number; minus: number }, x: number) => [r.plus, r.minus].filter(Number.isFinite).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0] ?? NaN;
  const r0 = nsq(St, 0), r90 = nsq(St, 90), rT = nsq(St, thetaDeg);
  const whistler = (wpe * wpe) / (w * (we * Math.cos(th) - w));
  const alf = (C0 / vA) ** 2;
  const rows: Named[] = [
    { name: 'O mode', where: 'across B, E parallel to B', formula: 'n² = P = 1 − Σ ωp²/ω²', approx: St.P, full: nearest(r90, St.P), applies: true },
    { name: 'X mode', where: 'across B, E across B', formula: 'n² = RL/S', approx: (St.R * St.L) / St.S, full: nearest(r90, (St.R * St.L) / St.S), applies: true },
    { name: 'R wave', where: 'along B, right-hand circular', formula: 'n² = R', approx: St.R, full: nearest(r0, St.R), applies: true },
    { name: 'L wave', where: 'along B, left-hand circular', formula: 'n² = L', approx: St.L, full: nearest(r0, St.L), applies: true },
    { name: 'Whistler', where: 'f below fce cos θ and well above fci', formula: 'n² ≈ ωpe² / (ω (Ωe cos θ − ω))', approx: whistler, full: nearest(rT, whistler), applies: w < we * Math.cos(th) && w > 10 * wciMax && Math.cos(th) > 0.05 },
    { name: 'Shear Alfvén wave', where: 'f well below fci', formula: 'ω = k∥ vA, n² ≈ c²/(vA² cos² θ)', approx: alf / Math.cos(th) ** 2, full: nearest(rT, alf / Math.cos(th) ** 2), applies: wci > 0 && w < 0.1 * wci && Math.cos(th) > 0.05 },
    { name: 'Fast (compressional) Alfvén wave', where: 'f well below fci', formula: 'ω = k vA, n² ≈ 1 + c²/vA²', approx: 1 + alf, full: nearest(rT, 1 + alf), applies: wci > 0 && w < 0.1 * wci },
  ];
  return rows;
}

// ---------------------------------------------------------------- drifting beams: cold beam-plasma and two-stream dispersion (unmagnetised, electrostatic)
/** One cold electron component: its plasma frequency (rad/s) and drift speed (m/s). The dispersion relation is 1 = sum_j wp_j^2 / (w - k v_j)^2. */
export type Beam = { wp: number; v: number };
const pmul = (a: number[], b: number[]) => { const o = new Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; };

/** Roots of a real polynomial (coefficients from the highest power down) by the Durand-Kerner iteration. */
export function polyRoots(c: number[]): Cx[] {
  const n = c.length - 1, lead = c[0], a = c.map((x) => x / lead), R = 1 + Math.max(...a.slice(1).map(Math.abs));
  const z: Cx[] = Array.from({ length: n }, (_, k) => [0.9 * R * Math.cos((2 * Math.PI * k) / n + 0.4), 0.9 * R * Math.sin((2 * Math.PI * k) / n + 0.4)] as Cx);
  const ev = (x: Cx): Cx => { let r: Cx = [a[0], 0]; for (let i = 1; i <= n; i++) { const t = cmul(r, x); r = [t[0] + a[i], t[1]]; } return r; };
  for (let it = 0; it < 2000; it++) {
    let d = 0;
    for (let i = 0; i < n; i++) { let den: Cx = [1, 0]; for (let j = 0; j < n; j++) if (j !== i) den = cmul(den, [z[i][0] - z[j][0], z[i][1] - z[j][1]]); const st = cdiv(ev(z[i]), den); z[i] = [z[i][0] - st[0], z[i][1] - st[1]]; d = Math.max(d, Math.hypot(st[0], st[1])); }
    if (d < 1e-14 * R) break;
  }
  return z;
}

/** The 2N complex frequencies w(k) of N cold beams. */
export function beamRoots(beams: Beam[], k: number): Cx[] {
  const s = Math.max(...beams.map((b) => b.wp)) || 1, f = beams.map((b) => [(k * b.v) ** 2 / (s * s), (-2 * k * b.v) / s, 1]); // (w - k v)^2 in units of s, low power first
  let all = [1]; f.forEach((p) => { all = pmul(all, p); });
  let poly = all.slice();
  beams.forEach((b, j) => { let rest = [1]; f.forEach((p, i) => { if (i !== j) rest = pmul(rest, p); }); const w2 = (b.wp / s) ** 2; rest.forEach((x, i) => { poly[i] -= w2 * x; }); });
  return polyRoots(poly.slice().reverse()).map((r) => [r[0] * s, r[1] * s] as Cx);
}
/** Growth rate (1/s) of the fastest growing mode at wavenumber k (0 if the beams are stable there). */
export function beamGrowth(beams: Beam[], k: number): number { return Math.max(0, ...beamRoots(beams, k).map((r) => r[1])); }

/** Background electrons at rest (plasma frequency wp, density n0) plus a beam of density nb moving at vb. */
export function beamPlasma(wp: number, nbOverN0: number, vb: number): Beam[] { return [{ wp, v: 0 }, { wp: wp * Math.sqrt(nbOverN0), v: vb }]; }
/** Two equal counter-streaming beams, each carrying half the density, drifting at +-v0 (total plasma frequency wp). */
export function twoStream(wp: number, v0: number): Beam[] { const wb = wp / Math.SQRT2; return [{ wp: wb, v: v0 }, { wp: wb, v: -v0 }]; }

/** Exact growth rate of the symmetric cold two-stream instability: w^2 = k^2 v0^2 + wb^2 - wb sqrt(wb^2 + 4 k^2 v0^2), wb = wp / sqrt 2. */
export function twoStreamGrowthExact(wp: number, v0: number, k: number): number {
  const wb = wp / Math.SQRT2, w2 = k * k * v0 * v0 + wb * wb - wb * Math.sqrt(wb * wb + 4 * k * k * v0 * v0);
  return w2 < 0 ? Math.sqrt(-w2) : 0;
}
/** Maximum growth rate of a weak cold beam, gamma = (sqrt 3 / 2^(4/3)) (nb/n0)^(1/3) wp, near k = wp / vb. */
export const weakBeamGrowthMax = (wp: number, nbOverN0: number) => (Math.sqrt(3) / Math.pow(2, 4 / 3)) * Math.cbrt(nbOverN0) * wp;

export type BeamScan = { k: number[]; gamma: number[]; wr: number[]; kmax: number; gmax: number; kcut: number };
/** Growth rate and real frequency of the most unstable mode over a list of wavenumbers; kcut is the largest unstable k. */
export function beamScan(beams: Beam[], ks: number[]): BeamScan {
  const gamma: number[] = [], wr: number[] = []; let gmax = 0, kmax = NaN, kcut = 0;
  for (const k of ks) { const r = beamRoots(beams, k); let best: Cx = [0, 0]; for (const x of r) if (x[1] > best[1]) best = x; const g = Math.max(0, best[1]); gamma.push(g); wr.push(g > 0 ? best[0] : NaN); if (g > gmax) { gmax = g; kmax = k; } if (g > 1e-9 * Math.max(...beams.map((b) => b.wp))) kcut = k; }
  return { k: ks, gamma, wr, kmax, gmax, kcut };
}
