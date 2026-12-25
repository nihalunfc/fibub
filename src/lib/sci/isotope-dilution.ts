// Isotope dilution mass spectrometry (IDMS): the pure part. Single and double IDMS for a two-isotope ratio, the GUM
// partial-derivative uncertainty budget, the error magnification factor and optimum blend, mass-bias (K factor) correction,
// and an isotope-labelled internal-standard calibration. No DOM.
//
// Notation: isotope a is the reference isotope, b the spike isotope. A and B are atom fractions (abundances) of a and b in
// the sample (x), the spike (y) and, for double IDMS, the calibration standard (z). R_B = n(a)/n(b) is the blend ratio.
// Blend of sample and spike: R_B = (n_x A_x + n_y A_y) / (n_x B_x + n_y B_y), so n_x / n_y = (A_y - R_B B_y) / (R_B B_x - A_x).

export class IdError extends Error {}
export type Params = Record<string, number>;
export type Mode = 'single' | 'double';

/** Mole ratio n_x / n_y of sample to spike atoms in a blend with ratio rb. */
export const amountRatio = (rb: number, Ax: number, Bx: number, Ay: number, By: number) => (Ay - rb * By) / (rb * Bx - Ax);

/** Single IDMS: c_x = c_y (m_y / m_x) (A_y - K R B_y) / (K R B_x - A_x), with K the mass-bias factor and R the measured blend ratio. */
export function single(p: Params): number {
  const rb = p.K * p.Rb;
  return p.cy * (p.my / p.mx) * amountRatio(rb, p.Ax, p.Bx, p.Ay, p.By);
}
/** Double IDMS (reverse IDMS with a standard z): the spike concentration cancels. */
export function double(p: Params): number {
  const r1 = p.K * p.Rb1, r2 = p.K * p.Rb2;
  return p.cz * (p.mz / p.mx) * (p.my1 / p.my2) * amountRatio(r1, p.Ax, p.Bx, p.Ay, p.By) / amountRatio(r2, p.Az, p.Bz, p.Ay, p.By);
}
/** Concentration of the spike found by reverse IDMS against the standard z (needed when the spike is not yet calibrated). */
export function spikeConc(p: Params): number {
  return p.cz * (p.mz / p.my2) * amountRatio(p.K * p.Rb2, p.Az, p.Bz, p.Ay, p.By);
}

export type Input = { key: string; label: string; unit: string; value: number; u: number };
export type Contribution = { key: string; label: string; unit: string; value: number; u: number; sens: number; contrib: number; share: number };
export type Budget = { value: number; u: number; U: number; k: number; rel: number; items: Contribution[] };

/** GUM law of propagation for uncorrelated inputs: u_c^2 = sum (df/dx_i)^2 u_i^2, with the sensitivities by central differences. */
export function budget(f: (p: Params) => number, inputs: Input[], k = 2): Budget {
  const p0: Params = {}; for (const i of inputs) p0[i.key] = i.value;
  const value = f(p0);
  if (!Number.isFinite(value)) throw new IdError('The result is not a finite number: check that the blend ratio lies between the sample and spike ratios.');
  const items: Contribution[] = inputs.map((i) => {
    const h = Math.max(Math.abs(i.value), 1e-12) * 1e-6, hi = { ...p0, [i.key]: i.value + h }, lo = { ...p0, [i.key]: i.value - h };
    const sens = (f(hi) - f(lo)) / (2 * h);
    return { key: i.key, label: i.label, unit: i.unit, value: i.value, u: i.u, sens, contrib: Math.abs(sens) * i.u, share: 0 };
  });
  const v = items.reduce((s, c) => s + c.contrib ** 2, 0), u = Math.sqrt(v);
  items.forEach((c) => (c.share = v > 0 ? (100 * c.contrib ** 2) / v : 0));
  return { value, u, U: k * u, k, rel: value !== 0 ? u / Math.abs(value) : NaN, items };
}

/** Error magnification factor |d ln c / d ln R_B| of a blend with ratio rb. The smaller, the less a ratio error matters. */
export function emf(rb: number, Ax: number, Bx: number, Ay: number, By: number): number {
  return Math.abs((rb * (Bx * Ay - Ax * By)) / ((Ay - rb * By) * (rb * Bx - Ax)));
}
/** Blend ratio with the smallest magnification factor: the geometric mean of the sample and spike ratios. */
export const optimumRatio = (Ax: number, Bx: number, Ay: number, By: number) => Math.sqrt((Ax / Bx) * (Ay / By));
/** Blend ratio R_B for a given spike to sample amount ratio n_y / n_x. */
export const blendRatio = (nyOverNx: number, Ax: number, Bx: number, Ay: number, By: number) => (Ax + nyOverNx * Ay) / (Bx + nyOverNx * By);
/** n_y / n_x that gives blend ratio rb (inverse of amountRatio). */
export const spikeToSample = (rb: number, Ax: number, Bx: number, Ay: number, By: number) => 1 / amountRatio(rb, Ax, Bx, Ay, By);

/** Checks the isotopic compositions and blend ratio and says in plain words what is wrong. Returns '' when fine. */
export function problems(rb: number, Ax: number, Bx: number, Ay: number, By: number): string {
  for (const [n, v] of [['A(sample)', Ax], ['B(sample)', Bx], ['A(spike)', Ay], ['B(spike)', By]] as [string, number][]) if (!(v >= 0 && v <= 1)) return `${n} must be an atom fraction between 0 and 1 (or between 0 and 100 %).`;
  const rx = Ax / Bx, ry = Ay / By;
  if (!(rx > 0) || !Number.isFinite(rx) || !Number.isFinite(ry)) return 'The sample needs both isotopes present (A and B above zero).';
  if (Math.abs(Math.log(rx / ry)) < 0.05) return 'The sample and the spike have almost the same isotope ratio, so the blend cannot tell them apart: use a spike enriched in the other isotope.';
  const lo = Math.min(rx, ry), hi = Math.max(rx, ry);
  if (!(rb > lo && rb < hi)) return `The blend ratio ${Number(rb.toPrecision(5))} must lie between the sample ratio ${Number(rx.toPrecision(5))} and the spike ratio ${Number(ry.toPrecision(5))}. A blend outside that range cannot be made from the two materials: check the ratios, the isotope order and the mass-bias factor.`;
  return '';
}
/** Atom fractions of a two-isotope element from the ratio a/b. */
export const fromRatio = (r: number): { A: number; B: number } => ({ A: r / (1 + r), B: 1 / (1 + r) });

/** K = certified ratio / measured ratio of a reference solution, with its standard uncertainty. */
export function kFactor(certified: number, uCert: number, measured: number, uMeas: number): { K: number; u: number } {
  if (!(certified > 0) || !(measured > 0)) throw new IdError('Both ratios must be above zero.');
  const K = certified / measured; return { K, u: K * Math.hypot(uCert / certified, uMeas / measured) };
}
/** Exponential-law factor K = (m_a / m_b)^beta for isotope masses ma and mb (beta from your instrument). */
export const kExponential = (ma: number, mb: number, beta: number) => Math.pow(ma / mb, beta);

// ------------------------------------------------------------- isotope-labelled internal standard

export type CalPoint = { ca: number; cis: number; y: number };
/** Lines of "analyte concentration, internal standard concentration, response ratio (analyte / labelled)". */
export function parseCal(text: string): CalPoint[] {
  const out: CalPoint[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const l = raw.trim(); if (!l || /^#/.test(l)) continue;
    const v = l.split(/[\s,;]+/).map(Number);
    if (v.length >= 3 && v.slice(0, 3).every(Number.isFinite)) out.push({ ca: v[0], cis: v[1], y: v[2] });
  }
  return out;
}
export type IsFit = { slope: number; intercept: number; n: number; r2: number; s: number; sxx: number; xbar: number; ybar: number; zero: boolean; se: [number, number] };
/** Fits response ratio y against amount ratio x = c_analyte / c_standard, with or without an intercept. */
export function isCalibrate(pts: CalPoint[], zero = false): IsFit {
  if (pts.length < 3) throw new IdError('Give at least three calibration lines (analyte concentration, labelled standard concentration, response ratio).');
  const x = pts.map((p) => p.ca / p.cis), y = pts.map((p) => p.y);
  if (pts.some((p) => !(p.cis > 0) || p.ca < 0)) throw new IdError('Concentrations must be positive.');
  const n = x.length, xbar = x.reduce((a, b) => a + b, 0) / n, ybar = y.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, syy = 0, sx2 = 0, sxy0 = 0; for (let i = 0; i < n; i++) { sxx += (x[i] - xbar) ** 2; sxy += (x[i] - xbar) * (y[i] - ybar); syy += (y[i] - ybar) ** 2; sx2 += x[i] ** 2; sxy0 += x[i] * y[i]; }
  if (sxx === 0) throw new IdError('All calibration points have the same amount ratio.');
  let slope: number, intercept: number, ss = 0, df: number;
  if (zero) { slope = sxy0 / sx2; intercept = 0; df = n - 1; } else { slope = sxy / sxx; intercept = ybar - slope * xbar; df = n - 2; }
  for (let i = 0; i < n; i++) ss += (y[i] - intercept - slope * x[i]) ** 2;
  const s = Math.sqrt(ss / df);
  const se: [number, number] = zero ? [s / Math.sqrt(sx2), 0] : [s / Math.sqrt(sxx), s * Math.sqrt(1 / n + (xbar * xbar) / sxx)];
  return { slope, intercept, n, r2: zero ? 1 - ss / (syy + n * ybar * ybar) : syy > 0 ? 1 - ss / syy : 1, s, sxx: zero ? sx2 : sxx, xbar: zero ? 0 : xbar, ybar, zero, se };
}
/** Unknown: response ratio y0 (mean of m replicates) and the concentration of labelled standard added: c = ((y0 - a) / b) c_IS, with the regression standard uncertainty. */
export function isUnknown(f: IsFit, y0: number, m: number, cIs: number, uCis = 0): { x0: number; c: number; uX: number; u: number } {
  if (!(f.slope > 0)) throw new IdError('The calibration slope is not positive, so it cannot be inverted.');
  const x0 = (y0 - f.intercept) / f.slope;
  const q = f.zero ? 1 / m + (y0 * y0) / (f.slope * f.slope * f.sxx) : 1 / m + 1 / f.n + ((y0 - f.ybar) ** 2) / (f.slope * f.slope * f.sxx);
  const uX = (f.s / f.slope) * Math.sqrt(q);
  const c = x0 * cIs, u = Math.sqrt((uX * cIs) ** 2 + (x0 * uCis) ** 2);
  return { x0, c, uX, u };
}

/** The made-up example: natural lead-like two-isotope system (isotope a abundant in the sample, spike enriched in b). */
export const EXAMPLE = {
  Ax: 0.9, Bx: 0.1, Ay: 0.02, By: 0.98,
  cy: 5.0, my: 0.5, mx: 1.0, Rb: 1.05, K: 1.002, Az: 0.9, Bz: 0.1, cz: 10, mz: 1.0, my1: 0.5, my2: 0.5, Rb2: 1.0,
  cal: '0.5, 1.0, 0.52\n1.0, 1.0, 1.01\n2.0, 1.0, 2.05\n4.0, 1.0, 3.98\n8.0, 1.0, 8.10',
};
