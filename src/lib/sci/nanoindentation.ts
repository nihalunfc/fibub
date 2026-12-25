// #T1894 Nanoindentation: Oliver-Pharr analysis of a load-displacement curve. Plain TypeScript, no DOM.
// Units inside this file: load in mN, depth in nm, time in s, stiffness in mN/nm, area in nm², modulus and hardness in GPa
// (1 mN/nm² = 1e6 GPa). Method: Oliver WC, Pharr GM (1992) J. Mater. Res. 7:1564 and (2004) J. Mater. Res. 19:3;
// Nix WD, Gao H (1998) J. Mech. Phys. Solids 46:411 (indentation size effect).
import { levenbergMarquardt, fitLine, type NlFit } from './fit.ts';

const GPA = 1e6; // mN/nm² to GPa

export type Tip = 'berkovich' | 'vickers' | 'cube' | 'custom';
export const TIPS: Record<Tip, { name: string; c0: number; beta: number; note: string }> = {
  berkovich: { name: 'Berkovich (A = 24.5 hc²)', c0: 24.494, beta: 1.034, note: 'Ideal three-sided pyramid, 65.27° half-angle to the axis.' },
  vickers: { name: 'Vickers (A = 24.5 hc²)', c0: 24.504, beta: 1.012, note: 'Ideal four-sided pyramid, 68° half-angle.' },
  cube: { name: 'Cube corner (A = 2.598 hc²)', c0: 2.598, beta: 1.034, note: 'Ideal cube corner, 35.26° half-angle.' },
  custom: { name: 'Your own area function', c0: 24.5, beta: 1.034, note: 'A = C0 hc² + C1 hc + C2 hc^1/2 + C3 hc^1/4 + C4 hc^1/8 + C5 hc^1/16 (the usual calibrated form).' },
};
/** Contact area (nm²) at contact depth hc (nm): coefficients C0..C5 of A = C0 hc² + C1 hc + C2 hc^(1/2) + C3 hc^(1/4) + C4 hc^(1/8) + C5 hc^(1/16). */
export function area(hc: number, C: number[]): number {
  if (!(hc > 0)) return NaN;
  const e = [2, 1, 0.5, 0.25, 0.125, 0.0625];
  return C.reduce((s, c, i) => s + c * Math.pow(hc, e[i]), 0);
}
export const tipCoeffs = (t: Tip, custom: number[]): number[] => (t === 'custom' ? custom : [TIPS[t].c0]);

export type Curve = { h: number[]; P: number[]; t?: number[] };
/** Columns in the order given (e.g. 'hP' = depth then load, 'hPt' with time). Header lines and blank lines are skipped. */
export function parseCurve(text: string, order: 'hP' | 'Ph' | 'hPt' | 'Pht' | 'tPh' | 'thP', hScale = 1, PScale = 1): { curve: Curve; skipped: number } {
  const h: number[] = [], P: number[] = [], t: number[] = []; let skipped = 0;
  const pos = (c: string) => order.indexOf(c);
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    const cells = line.split(/[\t;, ]+/).filter(Boolean).map((s) => Number(s.replace(/[−–]/g, '-')));
    if (cells.length < order.length || cells.slice(0, order.length).some((v) => !Number.isFinite(v))) { skipped++; continue; }
    h.push(cells[pos('h')] * hScale); P.push(cells[pos('P')] * PScale); if (order.includes('t')) t.push(cells[pos('t')]);
  }
  return { curve: { h, P, t: order.includes('t') ? t : undefined }, skipped: skipped };
}

export type Segments = { iMax: number; iA: number; iB: number; Pmax: number };
/** Loading ends at iA, the hold (if any) runs iA..iB, unloading starts at iB. Points within `tol` of the maximum load count as the hold. */
export function segments(P: number[], tol = 0.01): Segments {
  let iMax = 0; P.forEach((v, i) => { if (v > P[iMax]) iMax = i; });
  const Pmax = P[iMax]; let iA = iMax, iB = iMax;
  while (iA > 0 && P[iA - 1] >= Pmax * (1 - tol)) iA--;
  while (iB < P.length - 1 && P[iB + 1] >= Pmax * (1 - tol)) iB++;
  return { iMax, iA, iB, Pmax };
}

/** Zero-point correction: sqrt(P) is linear in h for a self-similar tip, so extrapolate the loading curve (30 % to 95 % of Pmax) to zero load. Returns the depth to subtract. */
export function contactOffset(h: number[], P: number[], seg: Segments): number {
  const x: number[] = [], y: number[] = [];
  for (let i = 0; i <= seg.iA; i++) if (P[i] >= 0.3 * seg.Pmax && P[i] <= 0.95 * seg.Pmax) { x.push(h[i]); y.push(Math.sqrt(P[i])); }
  if (x.length < 4) return NaN;
  const f = fitLine(x, y);
  return -f.intercept / f.slope;
}

export type Opts = {
  tip: Tip; C: number[]; beta: number; eps: number; nu: number; nuI: number; Ei: number;
  fracLo: number; fracHi: number; zero: boolean; drift: number; compliance: number;
};
export const defaults = (): Opts => ({ tip: 'berkovich', C: [24.494], beta: 1.034, eps: 0.75, nu: 0.17, nuI: 0.07, Ei: 1141, fracLo: 0.2, fracHi: 0.98, zero: true, drift: 0, compliance: 0 });

export type Unload = { B: number; hf: number; m: number; fit: NlFit; n: number; lo: number; hi: number };
/** P = B (h - hf)^m on the unloading points between fracLo and fracHi of Pmax: start from a scan of hf, then Levenberg-Marquardt. */
export function fitUnloading(h: number[], P: number[], seg: Segments, fracLo: number, fracHi: number): Unload {
  const x: number[] = [], y: number[] = [];
  for (let i = seg.iB; i < h.length; i++) if (P[i] >= fracLo * seg.Pmax && P[i] <= fracHi * seg.Pmax) { x.push(h[i]); y.push(P[i]); }
  if (x.length < 6) throw new Error('Fewer than 6 unloading points lie in that load range. Widen the range or check that the unloading curve is in the data.');
  const hmin = Math.min(...x), hmax = Math.max(...x);
  let best = { sse: Infinity, hf: 0, m: 1.5, B: 1 };
  for (let k = 0; k <= 200; k++) {
    const hf = hmin - (k / 200) * (hmax - hmin) * 3 - 1e-9; // below the lowest depth used
    if (k === 0 && hf >= hmin) continue;
    const lx = x.map((v) => Math.log(v - hf)), ly = y.map(Math.log), L = fitLine(lx, ly);
    if (!Number.isFinite(L.slope)) continue;
    const m = L.slope, B = Math.exp(L.intercept), sse = x.reduce((s, v, i) => s + (y[i] - B * Math.pow(v - hf, m)) ** 2, 0);
    if (Number.isFinite(sse) && m > 0.8 && m < 5 && sse < best.sse) best = { sse, hf, m, B };
  }
  if (!Number.isFinite(best.sse)) throw new Error('The unloading curve could not be fitted with a power law. Is the load going down after the maximum?');
  const f = (xv: number, p: number[]) => (xv > p[1] ? p[0] * Math.pow(xv - p[1], p[2]) : 1e6);
  // scale B so the optimiser sees comparable numbers
  let fit: NlFit;
  try { fit = levenbergMarquardt(f, x, y, [best.B, best.hf, best.m], { maxIter: 400 }); } catch { fit = levenbergMarquardt(f, x, y, [best.B, best.hf, best.m], { maxIter: 5 }); }
  if (!(fit.p[2] > 0) || !(fit.p[1] < hmin)) fit = { ...fit, p: [best.B, best.hf, best.m] };
  return { B: fit.p[0], hf: fit.p[1], m: fit.p[2], fit, n: x.length, lo: Math.min(...y), hi: Math.max(...y) };
}

export type Result = {
  h: number[]; P: number[]; seg: Segments; offset: number; hmax: number; Pmax: number;
  un: Unload; S: number; Sse: number; hc: number; A: number; Er: number; E: number; H: number; HEr: number; H3E2: number;
  Wt: number; We: number; Wp: number; eta: number; creep: Creep | null; warnings: string[];
};
export type Creep = { dh: number; pct: number; dur: number; rate: number; logSlope: number };

function trapz(x: number[], y: number[], a: number, b: number): number { let s = 0; for (let i = a + 1; i <= b; i++) s += 0.5 * (x[i] - x[i - 1]) * (y[i] + y[i - 1]); return s; }

/** Full analysis of one curve. Throws an Error with a plain message when the curve cannot be analysed. */
export function analyse(curve: Curve, o: Opts): Result {
  const n = curve.h.length; if (n < 12) throw new Error('I need at least 12 points of a load-displacement curve (loading, then unloading).');
  const warnings: string[] = [];
  let h = curve.h.slice(); let P = curve.P.slice();
  if (o.drift && curve.t) { const t0 = curve.t[0]; h = h.map((v, i) => v - o.drift * (curve.t![i] - t0)); } else if (o.drift) warnings.push('A drift rate was typed but the data have no time column, so no drift correction was applied.');
  if (o.compliance) h = h.map((v, i) => v - o.compliance * P[i]);
  let seg = segments(P);
  if (seg.Pmax <= 0) throw new Error('The load never rises above zero. Check the column order and units.');
  if (seg.iB >= n - 6) throw new Error('There are too few points after the maximum load. The unloading curve is needed for Oliver-Pharr.');
  let offset = 0;
  if (o.zero) { const z = contactOffset(h, P, seg); if (Number.isFinite(z)) { offset = z; h = h.map((v) => v - z); if (Math.abs(z) > 0.2 * Math.max(...h)) warnings.push(`The zero-point shift of ${z.toFixed(1)} nm is large. Check the first points of the curve.`); } else warnings.push('The zero point could not be found from the loading curve, so none was applied.'); }
  seg = segments(P);
  const hmax = h[seg.iB], Pmax = seg.Pmax;
  const un = fitUnloading(h, P, seg, o.fracLo, o.fracHi);
  const Sraw = un.B * un.m * Math.pow(hmax - un.hf, un.m - 1); // slope at hmax
  // frame compliance was removed from h above, so S is already the specimen stiffness
  const S = Sraw;
  if (!(S > 0)) throw new Error('The contact stiffness came out as zero or negative: the fit of the unloading curve is not usable.');
  // standard error of S (delta method with the fit covariance)
  const g = (p: number[]) => p[0] * p[2] * Math.pow(hmax - p[1], p[2] - 1);
  let Sse = NaN; try { const p = un.fit.p, grad = p.map((v, j) => { const d = 1e-6 * Math.max(Math.abs(v), 1e-3), a = p.slice(), b = p.slice(); a[j] += d; b[j] -= d; return (g(a) - g(b)) / (2 * d); }); let v = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) v += grad[i] * un.fit.cov[i][j] * grad[j]; Sse = v >= 0 ? Math.sqrt(v) : NaN; } catch { /* leave NaN */ }
  const hc = hmax - o.eps * Pmax / S;
  if (!(hc > 0)) throw new Error('The contact depth came out negative. The stiffness is too low for this load: check the units of load and depth.');
  if (hc > hmax) warnings.push('The contact depth is larger than the maximum depth: sink-in correction is not sensible here.');
  const A = area(hc, o.C);
  if (!(A > 0)) throw new Error('The area function gave a non-positive contact area at this depth. Check its coefficients.');
  const Er = (Math.sqrt(Math.PI) / (2 * o.beta)) * S / Math.sqrt(A) * GPA;
  const inv = 1 / Er - (1 - o.nuI * o.nuI) / o.Ei; // 1/Er = (1-nu²)/E + (1-nui²)/Ei
  let E = NaN;
  if (inv > 0) E = (1 - o.nu * o.nu) / inv; else warnings.push('The indenter is not stiffer than the sample at these settings, so the sample modulus cannot be separated from the reduced modulus.');
  const H = (Pmax / A) * GPA;
  // work: loading from the start to the end of the hold, unloading back to the last point
  const Wt = trapz(h, P, 0, seg.iB), Wu = -trapz(h, P, seg.iB, n - 1), We = Wu, Wp = Wt - We;
  let creep: Creep | null = null;
  if (seg.iB > seg.iA) {
    const dh = h[seg.iB] - h[seg.iA];
    if (curve.t) { const t = curve.t, dur = t[seg.iB] - t[seg.iA]; const xs: number[] = [], ys: number[] = []; for (let i = seg.iA; i <= seg.iB; i++) { xs.push(Math.log(1 + t[i] - t[seg.iA])); ys.push(h[i]); } const L = xs.length > 3 ? fitLine(xs, ys) : null; creep = { dh, pct: (100 * dh) / hmax, dur, rate: dur > 0 ? dh / dur : NaN, logSlope: L ? L.slope : NaN }; }
    else creep = { dh, pct: (100 * dh) / hmax, dur: NaN, rate: NaN, logSlope: NaN };
  }
  return { h, P, seg, offset, hmax, Pmax, un, S, Sse, hc, A, Er, E, H, HEr: H / Er, H3E2: H * Math.pow(H / Er, 2), Wt, We, Wp, eta: We / Wt, creep, warnings };
}

/** Nix-Gao: H² = H0² (1 + h_star / hc). Rows of contact depth hc (nm) and hardness H (GPa). */
export function nixGao(hc: number[], H: number[]): { H0: number; hStar: number; slope: number; intercept: number; r2: number; n: number; seH0: number } {
  const n = hc.length; if (n < 3) throw new Error('The size-effect fit needs at least 3 depths.');
  const x = hc.map((v) => 1 / v), y = H.map((v) => v * v), L = fitLine(x, y);
  if (!(L.intercept > 0)) throw new Error('The fit gives a negative H0². The hardness does not rise as the depth falls in this data, so the Nix-Gao model does not apply.');
  const H0 = Math.sqrt(L.intercept);
  return { H0, hStar: L.slope / L.intercept, slope: L.slope, intercept: L.intercept, r2: L.r2, n, seH0: (L.seIntercept ?? NaN) / (2 * H0) };
}

/** Points of the fitted unloading curve for plotting. */
export function unloadCurve(r: Result, n = 80): { h: number[]; P: number[] } {
  const hs: number[] = [], Ps: number[] = []; const a = r.un.hf + 1e-9 + (r.hmax - r.un.hf) * 0;
  for (let i = 0; i <= n; i++) { const hh = a + ((r.hmax - a) * i) / n; hs.push(hh); Ps.push(r.un.B * Math.pow(hh - r.un.hf, r.un.m)); }
  return { h: hs, P: Ps };
}

/** A made-up fused-silica-like curve (Berkovich, 10 mN max) with a 10 s hold and a little noise; deterministic. */
export function exampleCurve(): Curve {
  let s = 12345; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 - 0.5; };
  const h: number[] = [], P: number[] = [], t: number[] = [];
  const Pmax = 10, hmax = 400, k = Pmax / (hmax * hmax);
  let time = 0;
  for (let i = 0; i <= 40; i++) { const hh = (hmax * i) / 40; h.push(hh + 0.3 * rnd()); P.push(k * hh * hh + 0.0004 * rnd()); t.push(time); time += 0.25; }
  for (let i = 1; i <= 10; i++) { h.push(hmax + 0.6 * i + 0.3 * rnd()); P.push(Pmax + 0.0004 * rnd()); t.push(time); time += 1; }
  const hh0 = hmax + 6, hf = 330, m = 1.35, B = Pmax / Math.pow(hh0 - hf, m);
  for (let i = 1; i <= 50; i++) { const f = 1 - i / 50, hh = hf + (hh0 - hf) * Math.pow(f, 1 / m); h.push(hh + 0.3 * rnd()); P.push(Math.max(0, B * Math.pow(Math.max(hh - hf, 0), m)) + 0.0004 * rnd()); t.push(time); time += 0.4; }
  return { h, P, t };
}

export const BETAS: { value: number; label: string }[] = [
  { value: 1, label: '1.000 (original 1992 convention, axisymmetric)' },
  { value: 1.034, label: '1.034 (Berkovich, King 1987)' },
  { value: 1.012, label: '1.012 (Vickers, Hay et al.)' },
];
export type Direct = { S: number; hc?: number; A?: number; Pmax?: number };
export type DirectResult = { S: number; hc: number; A: number; Er: number; E: number; H: number; ErByBeta: { beta: number; Er: number; E: number }[]; warnings: string[] };
/** Reduced modulus (GPa) from stiffness (mN/nm), area (nm²) and beta: Er = sqrt(pi) S / (2 beta sqrt(A)). */
export const reducedModulus = (S: number, A: number, beta: number): number => (Math.sqrt(Math.PI) / (2 * beta)) * S / Math.sqrt(A) * GPA;
/** Sample modulus from Er by removing the indenter: 1/Er = (1-nu²)/E + (1-nui²)/Ei. NaN when the indenter is not stiffer. */
export const sampleModulus = (Er: number, nu: number, nuI: number, Ei: number): number => { const inv = 1 / Er - (1 - nuI * nuI) / Ei; return inv > 0 ? (1 - nu * nu) / inv : NaN; };
/** "S and hc in, Er and H out": a reported contact stiffness (mN/nm) with either the contact depth hc (nm; area from the tip function) or the contact area A (nm²), and optionally Pmax (mN) for the hardness. Uses o.C, o.beta, o.nu, o.nuI and o.Ei. */
export function fromStiffness(d: Direct, o: Opts): DirectResult {
  const warnings: string[] = [];
  if (!(d.S > 0)) throw new Error('The contact stiffness S must be above zero.');
  let A = d.A, hc = d.hc;
  if (A === undefined || !Number.isFinite(A)) {
    if (!(hc !== undefined && hc > 0)) throw new Error('Give either the contact depth hc or the contact area A.');
    A = area(hc, o.C);
  } else if (!(A > 0)) throw new Error('The contact area must be above zero.');
  else if (hc === undefined || !Number.isFinite(hc)) { // invert the area function for hc by bisection (A rises with hc)
    let lo = 1e-6, hi = 1e6; for (let i = 0; i < 200; i++) { const mid = Math.sqrt(lo * hi); if (area(mid, o.C) < A) lo = mid; else hi = mid; } hc = Math.sqrt(lo * hi);
  }
  if (!(A > 0)) throw new Error('The area function gave a non-positive contact area at this depth. Check its coefficients.');
  const Er = reducedModulus(d.S, A, o.beta), E = sampleModulus(Er, o.nu, o.nuI, o.Ei);
  if (!Number.isFinite(E)) warnings.push('The indenter is not stiffer than the sample at these settings, so the sample modulus cannot be separated from the reduced modulus.');
  const H = d.Pmax !== undefined && d.Pmax > 0 ? (d.Pmax / A) * GPA : NaN;
  const ErByBeta = BETAS.map((b) => { const e = reducedModulus(d.S, A!, b.value); return { beta: b.value, Er: e, E: sampleModulus(e, o.nu, o.nuI, o.Ei) }; });
  return { S: d.S, hc: hc ?? NaN, A, Er, E, H, ErByBeta, warnings };
}
