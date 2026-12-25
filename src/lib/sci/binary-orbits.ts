// Visual binary orbits: Thiele-Innes constants, Campbell elements, a fit of (epoch, separation, position angle) data
// (optionally with radial velocities and a parallax), the dynamical mass and an ephemeris. Plain TypeScript, no DOM.
//
// Conventions (the usual ones for visual binaries): the primary is at the origin; the companion's offset is X to the
// north and Y to the east; theta is the position angle, measured from north through east; i is the inclination (0 to
// 180 degrees; above 90 the companion moves clockwise on the sky, as seen with north up and east to the left); Omega is
// the position angle of the ascending node, the node where the companion moves away from us; omega is measured from that
// node to periastron along the orbit. Without radial velocities Omega and omega are only known up to 180 degrees, so the
// fit reports Omega between 0 and 180.
import { keplerE } from './kepler-equation.ts';
import { nelderMead, solve, invert } from './rvfit.ts';

const D2R = Math.PI / 180, TAU = 2 * Math.PI;
const wrap360 = (d: number) => ((d % 360) + 360) % 360;
const wrap180 = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/** Julian years per day, and the astronomical unit (IAU 2012 exact value, metres). */
export const DAYS_PER_YEAR = 365.25;
export const AU_KM = 149597870.7;
/** Mass from a^3 / P^2 (AU, years): the Kepler's-third-law form in solar masses (a tiny difference from G M_sun in SI is ignored). */
export const massSun = (aAU: number, Pyr: number) => aAU ** 3 / Pyr ** 2;

export type Elements = { P: number; T: number; e: number; a: number; i: number; Om: number; w: number };
export type TI = { A: number; B: number; F: number; G: number };

/** Thiele-Innes constants (same unit as a) from a, i, Omega, omega (degrees). */
export function thieleInnes(a: number, i: number, Om: number, w: number): TI {
  const ci = Math.cos(i * D2R), cw = Math.cos(w * D2R), sw = Math.sin(w * D2R), cO = Math.cos(Om * D2R), sO = Math.sin(Om * D2R);
  return { A: a * (cw * cO - sw * sO * ci), B: a * (cw * sO + sw * cO * ci), F: a * (-sw * cO - cw * sO * ci), G: a * (-sw * sO + cw * cO * ci) };
}

/** Campbell elements from the Thiele-Innes constants. Omega is returned between 0 and 180 degrees (the sign of the radial velocity decides the other branch). */
export function campbell(ti: TI): { a: number; i: number; Om: number; w: number } {
  const { A, B, F, G } = ti;
  const u = (A * A + B * B + F * F + G * G) / 2, v = A * G - B * F;
  const a2 = u + Math.sqrt(Math.max(0, u * u - v * v)), a = Math.sqrt(a2);
  const i = Math.acos(Math.max(-1, Math.min(1, v / a2))) / D2R;
  const sum = Math.atan2(B - F, A + G) / D2R, dif = Math.atan2(B + F, A - G) / D2R; // Omega + omega and Omega - omega
  let Om = wrap360((sum + dif) / 2), w = wrap360((sum - dif) / 2);
  if (Om >= 180) { Om -= 180; w = wrap360(w + 180); }
  return { a, i, Om, w };
}

/** Position of the companion (X north, Y east, in the unit of the constants) from the Thiele-Innes constants. */
export function position(ti: TI, e: number, P: number, T: number, t: number): { X: number; Y: number } {
  const E = keplerE((TAU * (t - T)) / P, e), x = Math.cos(E) - e, y = Math.sqrt(1 - e * e) * Math.sin(E);
  return { X: ti.A * x + ti.F * y, Y: ti.B * x + ti.G * y };
}

/** Separation and position angle (degrees, 0 to 360). */
export function rhoTheta(X: number, Y: number) { return { rho: Math.hypot(X, Y), theta: wrap360(Math.atan2(Y, X) / D2R) }; }

/** Radial-velocity shape g(t) = cos(nu + omega) + e cos(omega) of the relative orbit (positive when the companion recedes). */
export function rvShape(e: number, wDeg: number, P: number, T: number, t: number): number {
  const E = keplerE((TAU * (t - T)) / P, e), nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2)), w = wDeg * D2R;
  return Math.cos(nu + w) + e * Math.cos(w);
}

/** Semi-amplitude of the relative radial velocity (km/s) from a (AU), i (deg), P (years) and e. */
export const relativeK = (aAU: number, iDeg: number, Pyr: number, e: number) => (TAU * aAU * AU_KM * Math.sin(iDeg * D2R)) / (Pyr * DAYS_PER_YEAR * 86400 * Math.sqrt(1 - e * e));

export type Epoch = { t: number; rho: number; theta: number; sRho?: number; sTheta?: number };
export type RvPoint = { t: number; v: number; s?: number; star?: 1 | 2 };
export type FitOptions = { Pguess?: number; Pmin?: number; Pmax?: number; fixE?: number; rv?: RvPoint[]; plx?: number; plxErr?: number };
export type Fit = {
  el: Elements; err: Record<keyof Elements, number>; ti: TI; chi2: number; dof: number; redChi2: number; unweighted: boolean;
  rmsRho: number; rmsTheta: number; rmsRv: number; gamma?: number; K1?: number; K2?: number; errK1?: number; errK2?: number; errGamma?: number;
  residuals: { dRho: number; dTheta: number }[]; rvResiduals: number[];
  aAU?: number; mass?: { total: number; err: number; m1?: number; m2?: number; err1?: number; err2?: number; fromK2?: boolean }; orbitalPlx?: number;
  resolvedBranch: boolean; periastronTimes: number[];
};

type Row = { x: number; y: number; wRad: number; wTan: number; c: number; s: number; rho: number };
function prepEpochs(d: Epoch[]) {
  const given = d.some((p) => p.sRho !== undefined || p.sTheta !== undefined);
  const rows: Row[] = d.map((p) => {
    const sr = p.sRho ?? (p.sTheta !== undefined ? p.rho * p.sTheta * D2R : 1), st = p.sTheta !== undefined ? p.rho * p.sTheta * D2R : (p.sRho ?? 1);
    return { x: 0, y: 0, wRad: 1 / Math.max(sr, 1e-12), wTan: 1 / Math.max(st, 1e-12), c: Math.cos(p.theta * D2R), s: Math.sin(p.theta * D2R), rho: p.rho };
  });
  return { rows, unweighted: !given };
}

/** For fixed P, e and T the sky positions are linear in (A, F, B, G): solve them. Rows are radial and tangential residuals, each a unit-weighted equation. */
function linearTI(rows: Row[], t: number[], P: number, e: number, T: number) {
  const N = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], R = [0, 0, 0, 0], k = Math.sqrt(1 - e * e);
  const cols: number[][] = [];
  for (let j = 0; j < rows.length; j++) {
    const r = rows[j], E = keplerE((TAU * (t[j] - T)) / P, e), x = Math.cos(E) - e, y = k * Math.sin(E);
    // parameters (A, F, B, G): radial = c (A x + F y) + s (B x + G y); tangential = -s (A x + F y) + c (B x + G y)
    const rad = [r.c * x * r.wRad, r.c * y * r.wRad, r.s * x * r.wRad, r.s * y * r.wRad], tan = [-r.s * x * r.wTan, -r.s * y * r.wTan, r.c * x * r.wTan, r.c * y * r.wTan];
    cols.push(rad, tan);
    for (let a = 0; a < 4; a++) { R[a] += rad[a] * r.rho * r.wRad; for (let b = 0; b < 4; b++) N[a][b] += rad[a] * rad[b] + tan[a] * tan[b]; }
  }
  const p = solve(N, R); if (!p) return null;
  let chi = 0;
  for (let j = 0; j < rows.length; j++) { const rad = cols[2 * j], tan = cols[2 * j + 1], rr = rad[0] * p[0] + rad[1] * p[1] + rad[2] * p[2] + rad[3] * p[3] - rows[j].rho * rows[j].wRad, tt = tan[0] * p[0] + tan[1] * p[1] + tan[2] * p[2] + tan[3] * p[3]; chi += rr * rr + tt * tt; }
  return { ti: { A: p[0], F: p[1], B: p[2], G: p[3] } as TI, chi };
}

/** Linear radial-velocity fit for gamma, K1 (primary) and K2 (companion) with the shape g from omega. */
function linearRv(rv: RvPoint[], P: number, e: number, T: number, w: number) {
  const has2 = rv.some((p) => p.star === 2), has1 = rv.some((p) => p.star !== 2), np = 1 + (has1 ? 1 : 0) + (has2 ? 1 : 0);
  const N: number[][] = Array.from({ length: np }, () => new Array(np).fill(0)), R = new Array(np).fill(0);
  const cols = rv.map((p) => { const g = rvShape(e, w, P, T, p.t), wt = 1 / (p.s ?? 1); const row = [wt]; if (has1) row.push(p.star === 2 ? 0 : -g * wt); if (has2) row.push(p.star === 2 ? g * wt : 0); return row; });
  rv.forEach((p, j) => { const wt = 1 / (p.s ?? 1); for (let a = 0; a < np; a++) { R[a] += cols[j][a] * p.v * wt; for (let b = 0; b < np; b++) N[a][b] += cols[j][a] * cols[j][b]; } });
  const x = solve(N, R); if (!x) return null;
  let chi = 0; rv.forEach((p, j) => { let m = 0; for (let a = 0; a < np; a++) m += cols[j][a] * x[a]; const r = m - p.v / (p.s ?? 1); chi += r * r; });
  let k = 1; const gamma = x[0]; const K1 = has1 ? x[k++] : undefined, K2 = has2 ? x[k++] : undefined;
  return { chi, gamma, K1, K2 };
}

/** Pick the Omega/omega branch (a 180 degree turn of both) whose relative radial velocities fit best. */
function bestBranch(rv: RvPoint[] | undefined, ti: TI, P: number, e: number, T: number) {
  const c = campbell(ti);
  if (!rv || !rv.length) return { c, flip: false, chiRv: 0, lin: null as ReturnType<typeof linearRv> };
  const l0 = linearRv(rv, P, e, T, c.w), l1 = linearRv(rv, P, e, T, wrap360(c.w + 180));
  const flipped = { ...c, Om: c.Om + 180, w: wrap360(c.w + 180) };
  if (!l0 && !l1) return { c, flip: false, chiRv: Infinity, lin: null };
  if (!l1) return { c, flip: false, chiRv: l0!.chi, lin: l0 };
  if (!l0) return { c: flipped, flip: true, chiRv: l1.chi, lin: l1 };
  // Turning both angles by 180 degrees flips the sign of the velocity shape. With one star the signs of K1 (primary, must be
  // positive) or K2 (companion, must be positive) decide; with both stars the chi-squared decides.
  const tie = Math.abs(l0.chi - l1.chi) < 1e-9 * (1 + l0.chi);
  const sign = (l: NonNullable<typeof l0>) => (l.K1 !== undefined ? l.K1 : l.K2!);
  const useFirst = tie ? sign(l0) >= sign(l1) : l0.chi < l1.chi;
  return useFirst ? { c, flip: false, chiRv: l0.chi, lin: l0 } : { c: flipped, flip: true, chiRv: l1.chi, lin: l1 };
}

function objective(rows: Row[], t: number[], opts: FitOptions, x: number[], eFix: number | undefined) {
  const P = Math.exp(x[0]), e = eFix ?? 0.98 * Math.sin(x[1]) ** 2, T = x[2];
  if (!(P > 0) || !Number.isFinite(P)) return Infinity;
  const l = linearTI(rows, t, P, e, T); if (!l) return Infinity;
  if (!opts.rv?.length) return l.chi;
  const b = bestBranch(opts.rv, l.ti, P, e, T);
  return l.chi + b.chiRv;
}

const median = (a: number[]) => { const s = [...a].sort((p, q) => p - q), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

/** Fit an orbit to the astrometry (and, optionally, radial velocities and a parallax). */
export function fitBinary(data: Epoch[], opts: FitOptions = {}): Fit {
  const d = [...data].sort((a, b) => a.t - b.t), n = d.length;
  if (n < 4) throw new Error('Need at least 4 epochs of separation and position angle (an orbit has 7 numbers and each epoch gives 2).');
  const { rows, unweighted } = prepEpochs(d), t = d.map((p) => p.t), span = t[n - 1] - t[0];
  if (!(span > 0)) throw new Error('The epochs must not all be the same.');
  if (d.some((p) => !(p.rho > 0))) throw new Error('Every separation must be above 0.');
  const eFix = opts.fixE;
  const lo = opts.Pguess ? opts.Pguess / 1.5 : (opts.Pmin ?? span / 15), hi = opts.Pguess ? opts.Pguess * 1.5 : (opts.Pmax ?? span * 20);
  if (!(lo > 0 && hi > lo)) throw new Error('The period range must be positive, with the smallest below the largest.');
  // Grid over P, e and the periastron phase; the four geometric numbers are solved exactly at each grid point.
  const steps = opts.Pguess ? 40 : 140, es = eFix !== undefined ? [eFix] : [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9], nph = 18;
  const cands: { chi: number; P: number; e: number; T: number }[] = [];
  for (let k = 0; k < steps; k++) {
    const P = lo * (hi / lo) ** (k / (steps - 1));
    let best: { chi: number; P: number; e: number; T: number } | null = null;
    for (const e of es) for (let m = 0; m < nph; m++) {
      const T = t[0] + (P * m) / nph, l = linearTI(rows, t, P, e, T); if (!l) continue;
      let chi = l.chi; if (opts.rv?.length) chi += bestBranch(opts.rv, l.ti, P, e, T).chiRv;
      if (!best || chi < best.chi) best = { chi, P, e, T };
    }
    if (best) cands.push(best);
  }
  if (!cands.length) throw new Error('Could not fit an orbit to these numbers.');
  // keep the best few that are not neighbours of each other
  cands.sort((a, b) => a.chi - b.chi);
  const picks: typeof cands = [];
  for (const c of cands) if (picks.length < 6 && picks.every((p) => Math.abs(Math.log(p.P / c.P)) > 0.12)) picks.push(c);
  const eInv = (e: number) => Math.asin(Math.sqrt(Math.min(0.98, Math.max(0, e)) / 0.98));
  let bestX: number[] | null = null, bestF = Infinity;
  for (const c of picks) {
    const f = (x: number[]) => objective(rows, t, opts, x, eFix);
    let x = nelderMead(f, [Math.log(c.P), eInv(c.e) + 0.05, c.T], [0.04, 0.12, c.P * 0.04], 500);
    x = nelderMead(f, x, [0.004, 0.03, x[0] ? Math.exp(x[0]) * 0.01 : 0.1], 500);
    x = nelderMead(f, x, [0.0004, 0.005, Math.exp(x[0]) * 0.002], 500);
    const v = f(x); if (v < bestF) { bestF = v; bestX = x; }
  }
  if (!bestX) throw new Error('Could not fit an orbit to these numbers.');
  const P = Math.exp(bestX[0]), e0 = eFix ?? 0.98 * Math.sin(bestX[1]) ** 2, T0 = bestX[2];
  const lin = linearTI(rows, t, P, e0, T0)!, br = bestBranch(opts.rv, lin.ti, P, e0, T0);
  const eOut = e0 < 1e-4 ? 0 : e0;

  // Covariance by a numerical Jacobian of the unit-weight residuals in (P, T, e, A, F, B, G, gamma, K1, K2).
  const has1 = !!opts.rv?.some((p) => p.star !== 2), has2 = !!opts.rv?.some((p) => p.star === 2), haveRv = !!opts.rv?.length;
  const names: string[] = ['P', 'T', ...(eFix === undefined ? ['e'] : []), 'A', 'F', 'B', 'G', ...(haveRv ? ['gamma'] : []), ...(has1 ? ['K1'] : []), ...(has2 ? ['K2'] : [])];
  const q0: number[] = [P, T0, ...(eFix === undefined ? [eOut] : []), lin.ti.A, lin.ti.F, lin.ti.B, lin.ti.G, ...(haveRv ? [br.lin!.gamma] : []), ...(has1 ? [br.lin!.K1!] : []), ...(has2 ? [br.lin!.K2!] : [])];
  const wBranch = br.c.w;
  const unpack = (q: number[]) => { const o: Record<string, number> = {}; names.forEach((nm, j) => (o[nm] = q[j])); if (eFix !== undefined) o.e = eFix; return o; };
  const resid = (q: number[]) => {
    const o = unpack(q), ti = { A: o.A, F: o.F, B: o.B, G: o.G } as TI, out: number[] = [];
    for (let j = 0; j < n; j++) {
      const pos = position(ti, o.e, o.P, o.T, t[j]), r = rows[j], rad = (pos.X * r.c + pos.Y * r.s - r.rho) * r.wRad, tan = (-pos.X * r.s + pos.Y * r.c) * r.wTan; out.push(rad, tan);
    }
    if (haveRv) for (const p of opts.rv!) { const g = rvShape(o.e, wBranch, o.P, o.T, p.t); const m = o.gamma + (p.star === 2 ? o.K2 * g : -o.K1 * g); out.push((m - p.v) / (p.s ?? 1)); }
    return out;
  };
  const r0 = resid(q0), chi2 = r0.reduce((s, r) => s + r * r, 0), npar = names.length, dof = r0.length - npar;
  const J = q0.map((v, j) => { const h = Math.max(Math.abs(v) * 1e-6, names[j] === 'e' ? 1e-6 : 1e-9); const up = q0.slice(), dn = q0.slice(); up[j] += h; dn[j] -= h; const a = resid(up), b = resid(dn); return a.map((x, k) => (x - b[k]) / (2 * h)); });
  const JTJ = J.map((ri) => J.map((rj) => ri.reduce((s, x, k) => s + x * rj[k], 0)));
  const cov = invert(JTJ), redChi2 = dof > 0 ? chi2 / dof : NaN;
  const scale = unweighted && dof > 0 ? redChi2 : 1;
  const C = cov ? cov.map((row) => row.map((x) => x * scale)) : null;
  // Propagate to the Campbell elements.
  const tiIdx = ['A', 'F', 'B', 'G'].map((k) => names.indexOf(k));
  const elOf = (q: number[], ref?: { Om: number; w: number }) => {
    const o = unpack(q), c = campbell({ A: o.A, F: o.F, B: o.B, G: o.G });
    let Om = c.Om, w = c.w; const target = ref ?? { Om: br.c.Om, w: br.c.w };
    if (Math.abs(wrap180(Om - target.Om)) > 90) { Om += 180; w += 180; }
    return { P: o.P, T: o.T, e: o.e, a: c.a, i: c.i, Om: wrap360(Om), w: wrap360(w) };
  };
  const el = elOf(q0), keys: (keyof Elements)[] = ['P', 'T', 'e', 'a', 'i', 'Om', 'w'];
  const angular = new Set(['i', 'Om', 'w']);
  const err = { P: NaN, T: NaN, e: 0, a: NaN, i: NaN, Om: NaN, w: NaN } as Record<keyof Elements, number>;
  let gradLnM: number[] | null = null;
  if (C) {
    const jac = q0.map((v, j) => { const h = Math.max(Math.abs(v) * 1e-6, 1e-9); const up = q0.slice(), dn = q0.slice(); up[j] += h; dn[j] -= h; const a = elOf(up, el), b = elOf(dn, el); return keys.map((k) => (angular.has(k) && k !== 'i' ? wrap180(a[k] - b[k]) : a[k] - b[k]) / (2 * h)); });
    keys.forEach((k, m) => { let s = 0; for (let a = 0; a < npar; a++) for (let b = 0; b < npar; b++) s += jac[a][m] * C[a][b] * jac[b][m]; err[k] = Math.sqrt(Math.max(0, s)); });
    if (eFix !== undefined) err.e = 0;
    const lnM = (q: number[]) => { const o = elOf(q, el); return 3 * Math.log(o.a) - 2 * Math.log(o.P); };
    gradLnM = q0.map((v, j) => { const h = Math.max(Math.abs(v) * 1e-6, 1e-9); const up = q0.slice(), dn = q0.slice(); up[j] += h; dn[j] -= h; return (lnM(up) - lnM(dn)) / (2 * h); });
  }
  void tiIdx;
  const res = r0; void res;
  // Residuals in separation and angle, and rms values.
  const ti = lin.ti, residuals = d.map((p) => { const pos = position(ti, eOut, P, T0, p.t), m = rhoTheta(pos.X, pos.Y); return { dRho: p.rho - m.rho, dTheta: wrap180(p.theta - m.theta) }; });
  const rmsRho = Math.sqrt(residuals.reduce((s, r) => s + r.dRho ** 2, 0) / n), rmsTheta = Math.sqrt(residuals.reduce((s, r) => s + r.dTheta ** 2, 0) / n);
  const rvResiduals = haveRv ? opts.rv!.map((p) => { const g = rvShape(eOut, wBranch, P, T0, p.t); return p.v - (br.lin!.gamma + (p.star === 2 ? br.lin!.K2! * g : -br.lin!.K1! * g)); }) : [];
  const rmsRv = rvResiduals.length ? Math.sqrt(rvResiduals.reduce((s, r) => s + r * r, 0) / rvResiduals.length) : 0;
  const fit: Fit = {
    el: { ...el, e: eOut }, err, ti, chi2, dof, redChi2, unweighted, rmsRho, rmsTheta, rmsRv, residuals, rvResiduals, resolvedBranch: haveRv,
    gamma: br.lin?.gamma, K1: br.lin?.K1, K2: br.lin?.K2, periastronTimes: [],
  };
  if (haveRv && C) { const iK1 = names.indexOf('K1'), iK2 = names.indexOf('K2'), iG = names.indexOf('gamma'); fit.errGamma = Math.sqrt(C[iG][iG]); if (iK1 >= 0) fit.errK1 = Math.sqrt(C[iK1][iK1]); if (iK2 >= 0) fit.errK2 = Math.sqrt(C[iK2][iK2]); }
  fit.periastronTimes = periastrons(fit.el.T, fit.el.P, t[0], t[n - 1] + fit.el.P);
  // Masses with a parallax.
  if (opts.plx && opts.plx > 0) {
    const plx = opts.plx / 1000, aAU = el.a / plx; fit.aAU = aAU;
    const M = massSun(aAU, el.P), pe = opts.plxErr ?? 0;
    let v = (3 * pe / opts.plx) ** 2;
    if (C && gradLnM) { let s = 0; for (let a = 0; a < npar; a++) for (let b = 0; b < npar; b++) s += gradLnM[a] * C[a][b] * gradLnM[b]; v += s; }
    fit.mass = { total: M, err: M * Math.sqrt(v) };
    const Krel = relativeK(aAU, el.i, el.P, el.e);
    if (fit.K1 !== undefined && fit.K2 === undefined) { const f2 = fit.K1 / Krel; fit.mass.m2 = M * f2; fit.mass.m1 = M * (1 - f2); const rel = fit.errK1 && fit.K1 ? fit.errK1 / fit.K1 : 0, tot = fit.mass.err / M; const e2 = M * f2 * Math.hypot(rel, tot); fit.mass.err2 = e2; fit.mass.err1 = Math.hypot(fit.mass.err, e2); }
    if (fit.K1 !== undefined && fit.K2 !== undefined) { const f2 = fit.K1 / (fit.K1 + fit.K2); fit.mass.m2 = M * f2; fit.mass.m1 = M * (1 - f2); fit.mass.fromK2 = true; const rel = Math.hypot((fit.errK1 ?? 0) / fit.K1, (fit.errK2 ?? 0) / (fit.K1 + fit.K2)), tot = fit.mass.err / M; fit.mass.err2 = M * f2 * Math.hypot(rel, tot); fit.mass.err1 = Math.hypot(fit.mass.err, fit.mass.err2); }
  }
  if (fit.K1 !== undefined && fit.K2 !== undefined) fit.orbitalPlx = orbitalParallax(el.a, el.i, el.P, el.e, fit.K1 + fit.K2);
  return fit;
}

/** Orbital (dynamical) parallax in mas from the angular a (arcsec) and the radial-velocity semi-amplitude of the relative orbit (km/s): a_AU sin i = K P sqrt(1 - e^2) / (2 pi). */
export function orbitalParallax(aArcsec: number, iDeg: number, Pyr: number, e: number, Krel: number): number {
  const aAU = (Krel * Pyr * DAYS_PER_YEAR * 86400 * Math.sqrt(1 - e * e)) / (TAU * AU_KM * Math.sin(iDeg * D2R));
  return (aArcsec / aAU) * 1000;
}

/** Times of periastron between t0 and t1. */
export function periastrons(T: number, P: number, t0: number, t1: number): number[] {
  const out: number[] = []; for (let k = Math.ceil((t0 - T) / P); T + k * P <= t1 && out.length < 50; k++) out.push(T + k * P); return out;
}

/** Predicted separation and position angle at the given epochs. */
export function ephemeris(el: Elements, times: number[]) {
  const ti = thieleInnes(el.a, el.i, el.Om, el.w);
  return times.map((t) => { const p = position(ti, el.e, el.P, el.T, t), r = rhoTheta(p.X, p.Y); return { t, X: p.X, Y: p.Y, rho: r.rho, theta: r.theta }; });
}

/** Closest approach and widest separation over one orbit (arcsec): from the orbit itself. */
export function separationRange(el: Elements): { min: number; max: number; tMin: number; tMax: number } {
  const ti = thieleInnes(el.a, el.i, el.Om, el.w); let min = Infinity, max = 0, tMin = el.T, tMax = el.T;
  for (let k = 0; k < 720; k++) { const t = el.T + (el.P * k) / 720, p = position(ti, el.e, el.P, el.T, t), r = Math.hypot(p.X, p.Y); if (r < min) { min = r; tMin = t; } if (r > max) { max = r; tMax = t; } }
  return { min, max, tMin, tMax };
}

/** Mulberry32 random numbers with a Box-Muller normal, for simulated example data. */
export function mulberry(seed: number) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const n = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(TAU * u());
  return { u, n };
}

/** Make example astrometry (and radial velocities of the primary) from known elements with Gaussian noise. */
export function simulate(el: Elements, times: number[], sRho: number, sTheta: number, seed: number, rvTimes: number[] = [], K1 = 0, gamma = 0, sRv = 0.3) {
  const R = mulberry(seed), eph = ephemeris(el, times);
  const astrometry: Epoch[] = eph.map((p) => ({ t: p.t, rho: p.rho + sRho * R.n(), theta: wrap360(p.theta + sTheta * R.n()), sRho, sTheta }));
  const rv: RvPoint[] = rvTimes.map((t) => ({ t, v: gamma - K1 * rvShape(el.e, el.w, el.P, el.T, t) + sRv * R.n(), s: sRv, star: 1 as const }));
  return { astrometry, rv };
}

/** Epoch conversions: decimal years, Julian date or modified Julian date to decimal years (Julian years, J2000.0 = JD 2451545.0). */
export const toYears = (t: number, unit: 'year' | 'jd' | 'mjd') => (unit === 'year' ? t : unit === 'jd' ? 2000 + (t - 2451545.0) / DAYS_PER_YEAR : 2000 + (t + 2400000.5 - 2451545.0) / DAYS_PER_YEAR);
export const fromYears = (y: number, unit: 'year' | 'jd' | 'mjd') => (unit === 'year' ? y : unit === 'jd' ? 2451545.0 + (y - 2000) * DAYS_PER_YEAR : 2451545.0 + (y - 2000) * DAYS_PER_YEAR - 2400000.5);
