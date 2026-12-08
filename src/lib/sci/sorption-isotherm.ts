// Sorption isotherms: gas sorption (BET surface area with the Rouquerol consistency check, Langmuir area, t-plot and
// alpha-s external area and micropore volume, Dubinin-Radushkevich micropore volume, BJH pore sizes from the
// desorption branch, total pore volume) and liquid-phase adsorption models (Langmuir, Freundlich, Temkin, Sips).
// Pure functions, no DOM. Quantities inside are cm3 STP per gram; pressures are relative (p/p0).
import { fitLine, levenbergMarquardt } from './fit.ts';

export const MOLAR_VOLUME = 22414; // cm3 STP per mol
export const AVOGADRO = 6.02214076e23;
export const R_GAS = 8.314462618;

export type Adsorbate = {
  id: string; name: string; T: number; sigma: number /* nm2 per molecule */; liq: number /* cm3 liquid per cm3 STP */;
  kelvin: number /* Angstrom, r_k = kelvin / ln(1/x) */; thickness: 'hj' | 'halsey' | null; beta: number; pores: boolean;
};
export const ADSORBATES: Adsorbate[] = [
  { id: 'N2', name: 'Nitrogen, 77 K', T: 77.35, sigma: 0.162, liq: 0.0015468, kelvin: 9.53, thickness: 'hj', beta: 0.33, pores: true },
  { id: 'Ar', name: 'Argon, 87 K', T: 87.27, sigma: 0.142, liq: 0.0012873, kelvin: 10.5, thickness: 'halsey', beta: 0.35, pores: true },
  { id: 'Kr', name: 'Krypton, 77 K', T: 77.35, sigma: 0.202, liq: 0.0016, kelvin: 0, thickness: null, beta: 0.42, pores: false },
  { id: 'CO2', name: 'Carbon dioxide, 273 K', T: 273.15, sigma: 0.170, liq: 0.00132, kelvin: 0, thickness: null, beta: 0.35, pores: false },
];
export const adsorbate = (id: string) => ADSORBATES.find((a) => a.id === id) ?? ADSORBATES[0];

/** Statistical film thickness in Angstrom at relative pressure x: Harkins-Jura (de Boer) or Halsey. */
export function thickness(x: number, kind: 'hj' | 'halsey' = 'hj'): number {
  return kind === 'hj' ? Math.sqrt(13.99 / (0.034 - Math.log10(x))) : 3.54 * Math.cbrt(5 / Math.log(1 / x));
}

export type Isotherm = { x: number[]; n: number[] };
export type Branches = { ads: Isotherm; des: Isotherm | null; note: string };

/** Quantities to cm3 STP/g. unit: 'cm3' (already) or 'mmol' (per gram). */
export const toCm3 = (n: number[], unit: 'cm3' | 'mmol') => (unit === 'mmol' ? n.map((v) => v * MOLAR_VOLUME / 1000) : n.slice());

export function readIsotherm(rows: number[][]): { x: number[]; n: number[]; dropped: number } {
  const x: number[] = [], n: number[] = []; let dropped = 0;
  for (const r of rows) {
    if (r.length < 2 || !Number.isFinite(r[0]) || !Number.isFinite(r[1])) { dropped++; continue; }
    if (!(r[0] > 0 && r[0] < 1) || !(r[1] >= 0)) { dropped++; continue; }
    x.push(r[0]); n.push(r[1]);
  }
  if (x.length < 5) throw new Error('Need at least 5 points with a relative pressure between 0 and 1 and a quantity of 0 or more.');
  return { x, n, dropped };
}

/** Split at the highest pressure: before it is adsorption, after it (if the pressure falls) is desorption. */
export function splitBranches(x: number[], n: number[]): Branches {
  let imax = 0; x.forEach((v, i) => { if (v > x[imax]) imax = i; });
  const ads = { x: x.slice(0, imax + 1), n: n.slice(0, imax + 1) };
  const dx = x.slice(imax), dn = n.slice(imax);
  const falling = dx.length >= 4 && dx.every((v, i) => i === 0 || v <= dx[i - 1] + 1e-12);
  if (ads.x.length < 5) {
    // everything falls: treat the whole list as adsorption sorted by pressure
    const idx = x.map((_, i) => i).sort((a, b) => x[a] - x[b]);
    return { ads: { x: idx.map((i) => x[i]), n: idx.map((i) => n[i]) }, des: null, note: 'The pressures were sorted from low to high and treated as one adsorption branch.' };
  }
  const increasing = ads.x.every((v, i) => i === 0 || v >= ads.x[i - 1] - 1e-12);
  if (!increasing) {
    const idx = ads.x.map((_, i) => i).sort((a, b) => ads.x[a] - ads.x[b]);
    return { ads: { x: idx.map((i) => ads.x[i]), n: idx.map((i) => ads.n[i]) }, des: falling ? { x: dx, n: dn } : null, note: 'The adsorption pressures were not in order and were sorted.' };
  }
  return { ads, des: falling ? { x: dx, n: dn } : null, note: falling ? '' : 'No desorption branch found (the pressure never comes back down), so BJH uses the adsorption branch.' };
}

const interp = (xs: number[], ys: number[], x: number): number => {
  if (x <= xs[0]) return ys[0]; if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  let i = 1; while (xs[i] < x) i++;
  return ys[i - 1] + ((ys[i] - ys[i - 1]) * (x - xs[i - 1])) / (xs[i] - xs[i - 1]);
};

export const areaFromMonolayer = (nm: number, a: Adsorbate) => (nm / MOLAR_VOLUME) * AVOGADRO * a.sigma * 1e-18; // m2/g

export type BetResult = {
  i0: number; i1: number; points: number; xLo: number; xHi: number; slope: number; intercept: number; seSlope: number; seIntercept: number; r2: number;
  nm: number; C: number; xm: number; area: number; auto: boolean; ok: boolean; messages: string[];
  criteria: { label: string; ok: boolean; detail: string }[];
  rouquerolMax: number; // index of the highest n(1-x)
};

function betFit(x: number[], n: number[], i0: number, i1: number) {
  const xs = x.slice(i0, i1 + 1), ys = xs.map((v, k) => v / (n[i0 + k] * (1 - v)));
  const f = fitLine(xs, ys);
  const nm = 1 / (f.slope + f.intercept), C = 1 + f.slope / f.intercept;
  return { f, nm, C, xm: C > 0 ? 1 / (Math.sqrt(C) + 1) : NaN };
}

/** BET area. With `range` (relative pressures) the fit is over those points; without, the Rouquerol criteria choose the widest valid range. */
export function bet(ads: Isotherm, a: Adsorbate, range?: [number, number]): BetResult {
  const { x, n } = ads, N = x.length;
  const y = x.map((v, i) => n[i] * (1 - v));
  let rmax = 0; y.forEach((v, i) => { if (x[i] < 0.6 && v > y[rmax]) rmax = i; });
  const crit = (i0: number, i1: number) => {
    const { f, nm, C, xm } = betFit(x, n, i0, i1);
    const c1 = C > 0 && f.intercept > 0;
    let inc = true; for (let i = i0 + 1; i <= i1; i++) if (y[i] < y[i - 1] - 1e-12) inc = false;
    const c2 = i1 <= rmax && inc;
    const c3 = c1 && xm >= x[i0] * 0.999 && xm <= x[i1] * 1.001;
    // pressure at which the measured isotherm reaches nm
    let xn = NaN; if (c1) { for (let i = 1; i < N; i++) if (n[i - 1] <= nm && n[i] >= nm) { xn = x[i - 1] + ((nm - n[i - 1]) * (x[i] - x[i - 1])) / (n[i] - n[i - 1]); break; } }
    const c4 = c1 && Number.isFinite(xn) && Math.abs(xn - xm) / xm <= 0.2;
    return { f, nm, C, xm, xn, list: [
      { label: 'C is positive', ok: c1, detail: `C = ${Number.isFinite(C) ? C.toPrecision(4) : 'n/a'}` },
      { label: 'n(1 - p/p0) rises over the range', ok: c2, detail: `highest at p/p0 = ${x[rmax].toPrecision(3)}` },
      { label: 'Monolayer pressure inside the range', ok: c3, detail: `1/(sqrt(C)+1) = ${Number.isFinite(xm) ? xm.toPrecision(3) : 'n/a'}` },
      { label: 'Monolayer pressure agrees with the isotherm (within 20 %)', ok: c4, detail: `isotherm reaches nm at ${Number.isFinite(xn) ? xn.toPrecision(3) : 'n/a'}` },
    ] };
  };
  const messages: string[] = [];
  let i0 = -1, i1 = -1, auto = !range;
  if (range) {
    const idx = x.map((v, i) => i).filter((i) => x[i] >= range[0] - 1e-12 && x[i] <= range[1] + 1e-12);
    if (idx.length < 3) throw new Error('Fewer than 3 points lie in that BET range. Widen it.');
    i0 = idx[0]; i1 = idx[idx.length - 1];
  } else {
    let best: { i0: number; i1: number; pts: number; r2: number } | null = null;
    for (let a = 0; a < N; a++) {
      if (x[a] < 0.003) continue;
      for (let b = Math.min(rmax, N - 1); b >= a + 2; b--) {
        const c = crit(a, b);
        if (!c.list.every((q) => q.ok)) continue;
        const pts = b - a + 1;
        if (!best || pts > best.pts || (pts === best.pts && c.f.r2 > best.r2)) best = { i0: a, i1: b, pts, r2: c.f.r2 };
      }
    }
    if (best) { i0 = best.i0; i1 = best.i1; if (best.pts < 5) messages.push('Only ' + best.pts + ' points satisfy the criteria; more points would make the area steadier.'); }
    else {
      const idx = x.map((v, i) => i).filter((i) => x[i] >= 0.05 && x[i] <= 0.3);
      if (idx.length >= 3) { i0 = idx[0]; i1 = idx[idx.length - 1]; } else { i0 = 0; i1 = Math.min(N - 1, Math.max(2, rmax)); }
      messages.push('No range met all four consistency criteria, so the classic 0.05 to 0.30 range (or the lowest points) is used. Treat the area with care, especially for microporous samples.');
    }
  }
  const c = crit(i0, i1), f = c.f;
  const ok = c.list.every((q) => q.ok);
  if (!ok && range) messages.push('This range fails at least one consistency criterion (see the checks).');
  if (!(c.C > 0)) messages.push('C is not positive here: the BET model does not describe this range.');
  const area = c.nm > 0 && Number.isFinite(c.nm) ? areaFromMonolayer(c.nm, a) : NaN;
  return { i0, i1, points: i1 - i0 + 1, xLo: x[i0], xHi: x[i1], slope: f.slope, intercept: f.intercept, seSlope: f.seSlope, seIntercept: f.seIntercept, r2: f.r2, nm: c.nm, C: c.C, xm: c.xm, area, auto, ok, messages, criteria: c.list, rouquerolMax: rmax };
}

export type LangmuirResult = { nm: number; K: number; area: number; r2: number; points: number; xLo: number; xHi: number; slope: number; intercept: number };
/** Langmuir on relative pressure: x/n = 1/(nm K) + x/nm. */
export function langmuirGas(ads: Isotherm, a: Adsorbate, range: [number, number]): LangmuirResult {
  const idx = ads.x.map((v, i) => i).filter((i) => ads.x[i] >= range[0] - 1e-12 && ads.x[i] <= range[1] + 1e-12 && ads.n[i] > 0);
  if (idx.length < 3) throw new Error('Fewer than 3 points lie in the Langmuir range. Widen it.');
  const xs = idx.map((i) => ads.x[i]), ys = idx.map((i) => ads.x[i] / ads.n[i]), f = fitLine(xs, ys);
  const nm = 1 / f.slope, K = f.slope / f.intercept;
  return { nm, K, area: nm > 0 ? areaFromMonolayer(nm, a) : NaN, r2: f.r2, points: idx.length, xLo: xs[0], xHi: xs[xs.length - 1], slope: f.slope, intercept: f.intercept };
}

export type TPlotResult = { slope: number; intercept: number; seSlope: number; seIntercept: number; r2: number; points: number; tLo: number; tHi: number; sExt: number; vMicro: number; t: number[]; refName: string };
/**
 * t-plot (n against statistical thickness) or alpha-s (n against n_ref/n_ref(0.4), with the reference given as an
 * isotherm). The slope gives the external area, the intercept the micropore volume.
 */
export function tPlot(ads: Isotherm, a: Adsorbate, range: [number, number], ref?: { iso: Isotherm; area: number }): TPlotResult {
  if (!a.thickness && !ref) throw new Error('The t-plot needs a film-thickness curve, which is only built in for nitrogen and argon. Paste a reference isotherm to use the alpha-s method.');
  let ord: number[], scale: number, name: string;
  if (ref) {
    const rn = interp(ref.iso.x, ref.iso.n, 0.4); ord = ads.x.map((v) => interp(ref.iso.x, ref.iso.n, v) / rn); scale = ref.area / rn; name = 'alpha-s (reference isotherm)';
  } else { ord = ads.x.map((v) => thickness(v, a.thickness!)); scale = a.liq * 1e4; name = a.thickness === 'hj' ? 'Harkins-Jura thickness' : 'Halsey thickness'; }
  // slope (cm3 STP/g per unit) to area: with thickness, slope * liq * 1e4 m2/g; with alpha-s, slope * S_ref / n_ref(0.4)
  const idx = ads.x.map((_, i) => i).filter((i) => ord[i] >= range[0] - 1e-12 && ord[i] <= range[1] + 1e-12);
  if (idx.length < 3) throw new Error('Fewer than 3 points lie in that thickness range. Widen it.');
  const f = fitLine(idx.map((i) => ord[i]), idx.map((i) => ads.n[i]));
  return { slope: f.slope, intercept: f.intercept, seSlope: f.seSlope, seIntercept: f.seIntercept, r2: f.r2, points: idx.length, tLo: ord[idx[0]], tHi: ord[idx[idx.length - 1]], sExt: f.slope * scale, vMicro: f.intercept * a.liq, t: ord, refName: name };
}

export type DrResult = { W0: number; E0: number; L: number; D: number; r2: number; points: number; xLo: number; xHi: number; slope: number; intercept: number };
/** Dubinin-Radushkevich: ln W = ln W0 - D ln^2(1/x), E0 = RT / (beta sqrt(D)). */
export function dubininRadushkevich(ads: Isotherm, a: Adsorbate, range: [number, number], beta = a.beta): DrResult {
  const idx = ads.x.map((_, i) => i).filter((i) => ads.x[i] >= range[0] - 1e-15 && ads.x[i] <= range[1] + 1e-15 && ads.n[i] > 0);
  if (idx.length < 3) throw new Error('Fewer than 3 points lie in the Dubinin range. Widen it.');
  const u = idx.map((i) => Math.log(1 / ads.x[i]) ** 2), w = idx.map((i) => Math.log(ads.n[i] * a.liq)), f = fitLine(u, w);
  const D = -f.slope, E0 = D > 0 ? (R_GAS * a.T) / (beta * Math.sqrt(D)) / 1000 : NaN;
  return { W0: Math.exp(f.intercept), E0, L: E0 > 11.4 ? 10.8 / (E0 - 11.4) : NaN, D, r2: f.r2, points: idx.length, xLo: ads.x[idx[0]], xHi: ads.x[idx[idx.length - 1]], slope: f.slope, intercept: f.intercept };
}

export type BjhResult = {
  dia: number[]; // nm, mid pore diameter of each step
  dV: number[]; // pore volume of the step, cm3/g
  dVdD: number[]; // cm3/g/nm
  dVdlogD: number[];
  cumV: number[]; cumA: number[]; // from large to small pores
  totalV: number; totalA: number; peak: number; mean: number; xMin: number; branch: string;
};
/** BJH pore size distribution (cylindrical pores, Kelvin radius plus statistical film thickness), stepped down in pressure. */
export function bjh(iso: Isotherm, a: Adsorbate, branch: string, xMin = 0.35): BjhResult {
  if (!a.pores || !a.thickness) throw new Error('BJH needs the Kelvin and film-thickness constants, which are built in for nitrogen and argon only.');
  const keep = iso.x.map((v, i) => i).filter((i) => iso.x[i] >= xMin);
  if (keep.length < 4) throw new Error('Fewer than 4 points lie above the lowest pressure used for BJH. Lower that limit or add points.');
  const x = keep.map((i) => iso.x[i]), n = keep.map((i) => iso.n[i]);
  const rk = x.map((v) => a.kelvin / Math.log(1 / v)), t = x.map((v) => thickness(v, a.thickness!));
  const dia: number[] = [], dV: number[] = [], dVdD: number[] = [], dVdlogD: number[] = [];
  let sumA = 0; const Ac: number[] = [];
  for (let s = 1; s < x.length; s++) {
    const dv = (n[s - 1] - n[s]) * a.liq, dt = t[s - 1] - t[s];
    const rkm = (rk[s - 1] + rk[s]) / 2, tm = (t[s - 1] + t[s]) / 2, rpm = rkm + tm;
    const thin = dt * sumA * 1e-4;
    let vp = (dv - thin) * (rpm / (rkm + dt / 2)) ** 2; if (!(vp > 0)) vp = 0;
    const ap = (2 * vp / rpm) * 1e4;
    sumA += ap; Ac.push(ap);
    const D0 = 2 * (rk[s - 1] + t[s - 1]) / 10, D1 = 2 * (rk[s] + t[s]) / 10;
    dia.push(2 * rpm / 10); dV.push(vp); dVdD.push(vp / (D0 - D1)); dVdlogD.push(vp / (Math.log10(D0) - Math.log10(D1)));
  }
  const cumV: number[] = [], cumA: number[] = []; let cv = 0, ca = 0;
  dV.forEach((v, i) => { cv += v; ca += Ac[i]; cumV.push(cv); cumA.push(ca); });
  let pk = 0; dVdD.forEach((v, i) => { if (v > dVdD[pk]) pk = i; });
  const mean = cv > 0 ? dV.reduce((s, v, i) => s + v * dia[i], 0) / cv : NaN;
  return { dia, dV, dVdD, dVdlogD, cumV, cumA, totalV: cv, totalA: ca, peak: dia[pk], mean, xMin, branch };
}

/** Total pore volume from the point closest to p/p0 = 0.99 (at least 0.93), cm3 liquid per gram. */
export function totalPoreVolume(ads: Isotherm, a: Adsorbate): { v: number; x: number } | null {
  let best = -1; ads.x.forEach((v, i) => { if (v >= 0.93 && (best < 0 || Math.abs(v - 0.99) < Math.abs(ads.x[best] - 0.99))) best = i; });
  return best < 0 ? null : { v: ads.n[best] * a.liq, x: ads.x[best] };
}

/** A rough IUPAC type from the shape: hysteresis and a high-pressure plateau (type IV), a low-pressure plateau (type I), or a steady rise (II / III). */
export function guessType(b: Branches, bt: BetResult | null): string {
  const { x, n } = b.ads;
  const nAt = (v: number) => interp(x, n, v), top = n[n.length - 1];
  const early = nAt(0.1) / (top || 1);
  let hyst = false;
  if (b.des) { for (const xv of [0.5, 0.6, 0.7, 0.8]) { const dn = interp([...b.des.x].reverse(), [...b.des.n].reverse(), xv); if (dn - nAt(xv) > 0.03 * top) hyst = true; } }
  if (hyst) return 'Type IV with hysteresis: a mesoporous solid (capillary condensation). The desorption branch gives the pore sizes.';
  if (early > 0.8 && x[x.length - 1] > 0.3) return 'Type I: a plateau at low pressure points to micropores. BET may overestimate the area; use the t-plot and the micropore volume.';
  if (bt && bt.C < 20) return 'Low C (under 20): weak adsorbate-surface interaction (type III or V). BET is less reliable.';
  return 'Type II or IV without clear hysteresis: a non-porous, macroporous or open mesoporous solid.';
}

// ---------------------------------------------------------------- liquid-phase adsorption

export type LiquidModel = { id: string; name: string; params: string[]; units: string[]; f: (c: number, p: number[]) => number; start: (c: number[], q: number[]) => number[]; eq: string };
export const LIQUID_MODELS: LiquidModel[] = [
  { id: 'langmuir', name: 'Langmuir', params: ['qm', 'KL'], units: ['same as q', 'per unit of Ce'], f: (c, p) => (p[0] * p[1] * c) / (1 + p[1] * c), eq: 'q = qm KL Ce / (1 + KL Ce)', start: (c, q) => [Math.max(...q) * 1.3, 1 / (c.slice().sort((a, b) => a - b)[Math.floor(c.length / 2)] || 1)] },
  { id: 'freundlich', name: 'Freundlich', params: ['KF', '1/n'], units: ['', ''], f: (c, p) => p[0] * Math.pow(c, p[1]), eq: 'q = KF Ce^(1/n)', start: (c, q) => { const pts = c.map((v, i) => [Math.log(v), Math.log(q[i])]).filter((r) => r.every(Number.isFinite)); if (pts.length < 2) return [1, 0.5]; const f = fitLine(pts.map((r) => r[0]), pts.map((r) => r[1])); return [Math.exp(f.intercept), f.slope]; } },
  { id: 'temkin', name: 'Temkin', params: ['B', 'A'], units: ['same as q', 'per unit of Ce'], f: (c, p) => p[0] * Math.log(p[1] * c), eq: 'q = B ln(A Ce)', start: (c, q) => { const f = fitLine(c.map((v) => Math.log(v)), q); const B = f.slope; return [B, Math.exp(f.intercept / B)]; } },
  { id: 'sips', name: 'Sips', params: ['qm', 'Ks', 'n'], units: ['same as q', 'per unit of Ce', ''], f: (c, p) => { const u = Math.pow(p[1] * c, 1 / p[2]); return (p[0] * u) / (1 + u); }, eq: 'q = qm (Ks Ce)^(1/n) / (1 + (Ks Ce)^(1/n))', start: (c, q) => [Math.max(...q) * 1.3, 1 / (c.slice().sort((a, b) => a - b)[Math.floor(c.length / 2)] || 1), 1] },
];

export type LiquidFit = { model: LiquidModel; p: number[]; se: number[]; sse: number; r2: number; adjR2: number; rmse: number; aic: number; aicc: number; ok: boolean; message: string; fitted: number[] };
export function fitLiquid(c: number[], q: number[], m: LiquidModel): LiquidFit {
  const n = c.length, k = m.params.length;
  const fail = (message: string): LiquidFit => ({ model: m, p: m.params.map(() => NaN), se: m.params.map(() => NaN), sse: NaN, r2: NaN, adjR2: NaN, rmse: NaN, aic: NaN, aicc: NaN, ok: false, message, fitted: c.map(() => NaN) });
  if (n <= k) return fail(`Needs more than ${k} points.`);
  try {
    let best: ReturnType<typeof levenbergMarquardt> | null = null;
    const p0 = m.start(c, q);
    const tries = [p0, p0.map((v, i) => (i === 0 ? v * 0.5 : v * 2)), p0.map((v, i) => (i === 0 ? v * 2 : v * 0.5))];
    for (const s of tries) {
      if (s.some((v) => !Number.isFinite(v))) continue;
      try { const r = levenbergMarquardt(m.f, c, q, s, { maxIter: 400 }); if (Number.isFinite(r.sse) && (!best || r.sse < best.sse)) best = r; } catch { /* try next start */ }
    }
    if (!best) return fail('The fit did not converge. Check the data or try fewer models.');
    const mean = q.reduce((s, v) => s + v, 0) / n, sst = q.reduce((s, v) => s + (v - mean) ** 2, 0);
    const sse = best.sse, r2 = sst > 0 ? 1 - sse / sst : NaN, adj = n - k - 1 > 0 ? 1 - ((1 - r2) * (n - 1)) / (n - k - 1) : NaN;
    const aic = n * Math.log(Math.max(sse, 1e-300) / n) + 2 * k, aicc = n - k - 1 > 0 ? aic + (2 * k * (k + 1)) / (n - k - 1) : NaN;
    const warn = best.converged ? '' : 'The fit stopped before it fully settled: treat the numbers with care.';
    return { model: m, p: best.p, se: best.se, sse, r2, adjR2: adj, rmse: Math.sqrt(sse / n), aic, aicc, ok: true, message: warn, fitted: c.map((v) => m.f(v, best!.p)) };
  } catch (e) { return fail((e as Error).message); }
}

/** Separation factor RL = 1 / (1 + KL C0) for a Langmuir fit. */
export const separationFactor = (KL: number, c0: number) => 1 / (1 + KL * c0);

// ---------------------------------------------------------------- example data (made up, a mesoporous silica-like solid)

export const EXAMPLE_GAS = `p/p0	cm3 STP/g
0.0050	22.3
0.0100	33.2
0.0200	44.2
0.0400	53.9
0.0600	59.2
0.0800	62.9
0.1000	66.2
0.1200	69.2
0.1500	73.0
0.1800	77.0
0.2000	79.9
0.2200	82.6
0.2500	86.7
0.2800	90.9
0.3000	94.1
0.3500	102.4
0.4000	110.9
0.4500	121.0
0.5000	131.5
0.5500	143.5
0.6000	156.3
0.6400	169.4
0.6800	195.8
0.7000	232.3
0.7200	299.8
0.7400	386.8
0.7600	452.3
0.7800	490.2
0.8000	508.2
0.8500	529.1
0.9000	542.5
0.9500	558.1
0.9800	566.0
0.9900	569.0
0.9800	568.4
0.9500	557.8
0.9000	544.1
0.8500	530.3
0.8000	513.7
0.7600	502.1
0.7200	490.0
0.7000	482.6
0.6800	468.4
0.6600	434.8
0.6400	346.9
0.6200	233.2
0.6000	175.9
0.5800	155.7
0.5500	144.1
0.5000	132.5
0.4500	121.3
0.4000	111.0
0.3500	102.3
`;

export const EXAMPLE_LIQUID = `Ce (mg/L)	qe (mg/g)
2	9.6
5	21.4
10	38.9
20	63.1
40	92.6
60	106.8
80	116.9
100	120.6
150	131.7
`;
