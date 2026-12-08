// Nonlinear optics maths (plain TypeScript, no DOM): Sellmeier indices of BBO, KDP, LBO and congruent LiNbO3, birefringent
// phase matching in a principal plane (SHG, SFG, OPA/DFG, SPDC), walk-off, acceptance bandwidths and quasi-phase-matching periods.
// Wavelengths are in micrometres, angles in degrees unless a name says rad.
export type Axis = 'o' | 'e' | 'x' | 'y' | 'z';
export type Pol = 'c' | 'v'; // c: index fixed by the plane (ordinary-like); v: index changes with angle (extraordinary-like)
export type Mode = 'shg' | 'sfg' | 'opa' | 'spdc';
export type Crystal = {
  id: string; name: string; biaxial: boolean; sign: string; range: [number, number]; hasT: boolean; source: string;
  idx: (a: Axis, lam: number, T: number) => number;
};
const sq = (x: number) => x * x;
const sell = (A: number, terms: [number, number][], ir: [number, number] | null, B: number, l2: number) => {
  let s = A; for (const [b, c] of terms) s += b / (l2 - c); s -= B * l2; if (ir) s += ir[0] * l2 / (l2 - ir[1]); return Math.sqrt(s);
};
// Published Sellmeier equations (see the guide for sources). Each is a short formula, re-typed here, not a table copied from a paper.
const bbo = (a: Axis, l: number) => { const l2 = l * l; return a === 'o' ? sell(2.7359, [[0.01878, 0.01822]], null, 0.01354, l2) : sell(2.3753, [[0.01224, 0.01667]], null, 0.01516, l2); };
const kdp = (a: Axis, l: number) => { const l2 = l * l; return a === 'o' ? sell(2.259276, [[0.01008956, 0.012942625]], [13.00522, 400], 0, l2) : sell(2.132668, [[0.008637494, 0.012281043]], [3.2279924, 400], 0, l2); };
const lbo = (a: Axis, l: number) => { const l2 = l * l; return a === 'x' ? sell(2.4542, [[0.01125, 0.01135]], null, 0.01388, l2) : a === 'y' ? sell(2.539, [[0.01277, 0.01189]], null, 0.01849, l2) : sell(2.5865, [[0.0131, 0.01223]], null, 0.01861, l2); };
const lnO = (l: number) => { const l2 = l * l; return Math.sqrt(1 + 2.6734 * l2 / (l2 - 0.01764) + 1.229 * l2 / (l2 - 0.05914) + 12.614 * l2 / (l2 - 474.6)); };
const lnE = (l: number, T: number) => { const l2 = l * l, f = (T - 24.5) * (T + 570.82);
  return Math.sqrt(5.35583 + 4.629e-7 * f + (0.100473 + 3.862e-8 * f) / (l2 - sq(0.20692 - 0.89e-8 * f)) + (100 + 2.657e-5 * f) / (l2 - sq(11.34927)) - 1.5334e-2 * l2); };

export const CRYSTALS: Crystal[] = [
  { id: 'bbo', name: 'BBO (beta-barium borate)', biaxial: false, sign: 'negative uniaxial', range: [0.2, 1.1], hasT: false, source: 'Eimerl et al. 1987', idx: (a, l) => bbo(a, l) },
  { id: 'kdp', name: 'KDP (potassium dihydrogen phosphate)', biaxial: false, sign: 'negative uniaxial', range: [0.2, 1.5], hasT: false, source: 'Zernike 1964', idx: (a, l) => kdp(a, l) },
  { id: 'lbo', name: 'LBO (lithium triborate)', biaxial: true, sign: 'negative biaxial', range: [0.25, 1.3], hasT: false, source: 'Chen et al. 1989', idx: (a, l) => lbo(a, l) },
  { id: 'lno', name: 'LiNbO3 (congruent lithium niobate)', biaxial: false, sign: 'negative uniaxial', range: [0.4, 4.0], hasT: true, source: 'Zelmon, Small and Jundt 1997 (o); Jundt 1997 (e, temperature)', idx: (a, l, T) => (a === 'o' ? lnO(l) : lnE(l, T)) },
];
export const crystalById = (id: string) => CRYSTALS.find((c) => c.id === id) ?? CRYSTALS[0];
export const planesOf = (c: Crystal) => (c.biaxial ? ['xy', 'xz', 'yz'] : ['z']);
export const planeLabel = (p: string) => ({ z: 'plane containing the optic axis', xy: 'xy plane (angle phi from x)', xz: 'xz plane (angle theta from z)', yz: 'yz plane (angle theta from z)' }[p] ?? p);

/** In a principal plane: nc is the constant index, na the variable wave's index at angle 0, nb at 90 degrees. */
export function planeN(c: Crystal, plane: string, lam: number, T: number) {
  if (!c.biaxial) return { nc: c.idx('o', lam, T), na: c.idx('o', lam, T), nb: c.idx('e', lam, T) };
  const x = c.idx('x', lam, T), y = c.idx('y', lam, T), z = c.idx('z', lam, T);
  if (plane === 'xy') return { nc: z, na: y, nb: x };
  if (plane === 'yz') return { nc: x, na: y, nb: z };
  return { nc: y, na: x, nb: z };
}
const rad = Math.PI / 180;
export function nVar(n: { na: number; nb: number }, ang: number) { const t = ang * rad; return 1 / Math.sqrt(sq(Math.cos(t)) / sq(n.na) + sq(Math.sin(t)) / sq(n.nb)); }
/** Walk-off angle of the variable wave, in radians. */
export function walkoff(n: { na: number; nb: number }, ang: number) { const nn = nVar(n, ang), t = ang * rad; return Math.atan(0.5 * nn * nn * Math.abs(1 / sq(n.nb) - 1 / sq(n.na)) * Math.sin(2 * t)); }

export type Setup = { crystal: Crystal; plane: string; mode: Mode; pol: [Pol, Pol, Pol]; T: number };
/** Three wavelengths (wave 1, wave 2, wave 3) with 1/l3 = 1/l1 + 1/l2. For OPA and SPDC wave 1 is the signal, wave 2 the idler, wave 3 the pump. */
export function wavelengths(mode: Mode, a: number, b: number): [number, number, number] | null {
  if (!(a > 0)) return null;
  if (mode === 'shg') return [a, a, a / 2];
  if (!(b > 0)) return null;
  if (mode === 'sfg') return [a, b, 1 / (1 / a + 1 / b)];
  if (!(b > a)) return null; // signal must be longer than the pump
  return [b, 1 / (1 / a - 1 / b), a];
}
/** Phase mismatch dk (rad per micrometre) for the three waves at the given angle. */
export function dk(S: Setup, l: [number, number, number], ang: number, T = S.T) {
  let s = 0;
  for (let i = 0; i < 3; i++) { const n = planeN(S.crystal, S.plane, l[i], T), ni = S.pol[i] === 'c' ? n.nc : nVar(n, ang); s += (i === 2 ? 1 : -1) * ni / l[i]; }
  return 2 * Math.PI * s;
}
function bisect(f: (x: number) => number, a: number, b: number, fa: number) {
  for (let i = 0; i < 70; i++) { const m = 0.5 * (a + b), fm = f(m); if ((fm < 0) === (fa < 0)) { a = m; fa = fm; } else b = m; if (b - a < 1e-13 * Math.max(1, Math.abs(a))) break; }
  return 0.5 * (a + b);
}
/** All angles in [0, 90] where dk = 0. */
export function phaseMatchAngles(S: Setup, l: [number, number, number], T = S.T): number[] {
  const out: number[] = [], N = 900, f = (a: number) => dk(S, l, a, T); let prev = f(0);
  if (Math.abs(prev) < 1e-7) out.push(0);
  for (let i = 1; i <= N; i++) { const a0 = ((i - 1) * 90) / N, a1 = (i * 90) / N, v = f(a1); if (prev !== 0 && v !== 0 && (prev < 0) !== (v < 0)) out.push(bisect(f, a0, a1, prev)); prev = v; }
  if (Math.abs(prev) < 1e-7 && !out.some((x) => Math.abs(x - 90) < 1e-6)) out.push(90);
  return out;
}
/** Width (FWHM of sinc^2) of a phase-matching curve in the parameter p, found by walking out from p0 until |dk| L / 2 = 1.39156. L in micrometres. */
export const SINC_HALF = 1.39156;
export function fwhm(g: (p: number) => number, p0: number, L: number, lo: number, hi: number, step0: number): { width: number; lo: number; hi: number } | null {
  const g0 = g(p0), side = (dir: number) => {
    let s = step0, p = p0, last = p0;
    for (let i = 0; i < 80; i++) {
      const q = p + dir * s; if (q < lo || q > hi) return null;
      if (Math.abs(g(q) - g0) * L / 2 >= SINC_HALF) { let a = last, b = q; for (let k = 0; k < 60; k++) { const m = 0.5 * (a + b); if (Math.abs(g(m) - g0) * L / 2 >= SINC_HALF) b = m; else a = m; } return 0.5 * (a + b); }
      last = q; p = q; s *= 1.5;
    }
    return null;
  };
  const a = side(-1), b = side(1); if (a === null || b === null) return null; return { width: b - a, lo: a, hi: b };
}
export type WaveInfo = { name: string; lam: number; pol: Pol; n: number; walk: number };
export type Result = {
  l: [number, number, number]; angles: number[]; waves: WaveInfo[][]; outOfRange: string[];
};
const names = (mode: Mode) => (mode === 'opa' || mode === 'spdc' ? ['Signal', 'Idler', 'Pump'] : mode === 'shg' ? ['Fundamental', 'Fundamental', 'Second harmonic'] : ['Input 1', 'Input 2', 'Sum']);
export function waveTable(S: Setup, l: [number, number, number], ang: number): WaveInfo[] {
  const nm = names(S.mode);
  return [0, 1, 2].map((i) => { const n = planeN(S.crystal, S.plane, l[i], S.T), v = S.pol[i] === 'v'; return { name: nm[i], lam: l[i], pol: S.pol[i], n: v ? nVar(n, ang) : n.nc, walk: v ? walkoff(n, ang) : 0 }; });
}
export function rangeWarnings(S: Setup, l: [number, number, number]) {
  const [lo, hi] = S.crystal.range, o: string[] = [];
  l.forEach((x, i) => { const t = `${names(S.mode)[i]} ${(x * 1000).toFixed(1)} nm`; if ((x < lo || x > hi) && !o.includes(t)) o.push(t); });
  return o;
}
export function solve(S: Setup, l: [number, number, number]): Result {
  const angles = phaseMatchAngles(S, l);
  return { l, angles, waves: angles.map((a) => waveTable(S, l, a)), outOfRange: rangeWarnings(S, l) };
}
/** The wavelength that is varied for an acceptance bandwidth: SHG both inputs together, SFG input 1, OPA/SPDC the signal (pump fixed). */
export function lamsVaried(S: Setup, l: [number, number, number], x: number): [number, number, number] {
  if (S.mode === 'shg') return [x, x, x / 2];
  if (S.mode === 'sfg') return [x, l[1], 1 / (1 / x + 1 / l[1])];
  return [x, 1 / (1 / l[2] - 1 / x), l[2]];
}
export type Acceptance = { angle: { width: number; order: number } | null; lam: { width: number; order: number } | null; temp: { width: number } | null };
/** Acceptance FWHM for crystal length L (micrometres): angle in rad (internal), wavelength in micrometres, temperature in kelvin. */
export function acceptance(S: Setup, l: [number, number, number], ang: number, L: number): Acceptance {
  const first = (g: (p: number) => number, p0: number, d: number) => Math.abs((g(p0 + d) - g(p0 - d)) / (2 * d));
  const a0 = ang * rad, ga2 = (a: number) => dk(S, l, a / rad, S.T);
  const aw = fwhm(ga2, a0, L, a0 - 0.6, a0 + 0.6, 1e-5);
  const slopeA = first(ga2, a0, 1e-5);
  const angle = aw ? { width: aw.width, order: slopeA * L < 1e-3 ? 2 : 1 } : null;
  const gl = (x: number) => dk(S, lamsVaried(S, l, x), ang, S.T), x0 = l[0];
  const lw = fwhm(gl, x0, L, x0 * 0.5, x0 * 1.9, x0 * 1e-6);
  const slopeL = first(gl, x0, x0 * 1e-5);
  const lam = lw ? { width: lw.width, order: slopeL * L < 1e-3 ? 2 : 1 } : null;
  let temp: Acceptance['temp'] = null;
  if (S.crystal.hasT) { const gt = (T: number) => dk(S, l, ang, T), tw = fwhm(gt, S.T, L, S.T - 400, S.T + 600, 0.01); if (tw) temp = { width: tw.width }; }
  return { angle, lam, temp };
}
/** sinc^2 curve of the phase-matching efficiency versus a parameter offset. */
export const sinc2 = (x: number) => (Math.abs(x) < 1e-9 ? 1 : sq(Math.sin(x) / x));
export function angleCurve(S: Setup, l: [number, number, number], ang: number, L: number, span: number, n = 241) {
  const x: number[] = [], y: number[] = [];
  for (let i = 0; i < n; i++) { const d = -span + (2 * span * i) / (n - 1), a = ang + d / rad; if (a < 0 || a > 90) continue; x.push(d); y.push(sinc2(dk(S, l, a) * L / 2)); }
  return { x, y };
}
/** Phase-matching angle against the wavelength of wave 1 (the others follow as for acceptance). One point per root. */
export function tuningCurve(S: Setup, l: [number, number, number], lo: number, hi: number, n = 120) {
  const x: number[] = [], y: number[] = [];
  for (let i = 0; i < n; i++) {
    const w = lo + ((hi - lo) * i) / (n - 1), ll = lamsVaried(S, l, w);
    if (!(ll[1] > 0) || !(ll[2] > 0) || ll[1] > 12) continue; for (const a of phaseMatchAngles(S, ll)) { x.push(w); y.push(a); }
  }
  return { x, y };
}
/** SPDC and OPA: signal wavelengths (and idlers) that phase-match collinearly at a fixed crystal angle for pump lp. */
export function pairsAtAngle(S: Setup, lp: number, ang: number, lmax: number) {
  const f = (s: number) => { const li = 1 / (1 / lp - 1 / s); return dk(S, [s, li, lp], ang); };
  const out: { s: number; i: number }[] = [], N = 1500, lo = lp * 1.0005;
  let prev = f(lo), ps = lo;
  for (let k = 1; k <= N; k++) { const s = lo + ((lmax - lo) * k) / N, v = f(s); if (prev !== 0 && v !== 0 && (prev < 0) !== (v < 0)) { const r = bisect(f, ps, s, prev), i = 1 / (1 / lp - 1 / r); if (i <= lmax && !(S.pol[0] === S.pol[1] && r > i + 1e-9)) out.push({ s: r, i }); } prev = v; ps = s; }
  return out;
}
/** Quasi phase matching, all three waves polarised along the optic (z) axis. Period of order m, in micrometres. */
export function nZ(c: Crystal, lam: number, T: number) { return c.biaxial ? c.idx('z', lam, T) : c.idx('e', lam, T); }
export function qpmDk(c: Crystal, l: [number, number, number], T: number, period: number, m = 1) {
  return 2 * Math.PI * (nZ(c, l[2], T) / l[2] - nZ(c, l[0], T) / l[0] - nZ(c, l[1], T) / l[1] - m / period);
}
export function qpmPeriod(c: Crystal, l: [number, number, number], T: number, m = 1) {
  const d = nZ(c, l[2], T) / l[2] - nZ(c, l[0], T) / l[0] - nZ(c, l[1], T) / l[1]; return d > 0 ? m / d : NaN;
}
export function qpmAcceptance(S: Setup, l: [number, number, number], period: number, m: number, L: number) {
  const gT = (T: number) => qpmDk(S.crystal, l, T, period, m), gl = (x: number) => qpmDk(S.crystal, lamsVaried(S, l, x), S.T, period, m);
  const t = S.crystal.hasT ? fwhm(gT, S.T, L, S.T - 400, S.T + 600, 0.01) : null, w = fwhm(gl, l[0], L, l[0] * 0.5, l[0] * 1.9, l[0] * 1e-6);
  return { temp: t ? t.width : null, lam: w ? w.width : null };
}
/** Wavelength of wave 1 that is phase matched at temperature T for a fixed period (the temperature tuning curve). */
export function qpmTuning(S: Setup, l: [number, number, number], period: number, m: number, T0: number, T1: number, n = 60) {
  const x: number[] = [], y: number[] = [];
  for (let i = 0; i < n; i++) {
    const T = T0 + ((T1 - T0) * i) / (n - 1), f = (w: number) => qpmDk(S.crystal, lamsVaried(S, l, w), T, period, m);
    const a = l[0] * 0.9, b = l[0] * 1.1, fa = f(a), fb = f(b); if ((fa < 0) === (fb < 0)) continue; x.push(T); y.push(bisect(f, a, b, fa));
  }
  return { x, y };
}
