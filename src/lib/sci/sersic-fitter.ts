// Sersic profile fitting: b_n, 1D profiles (Sersic, exponential, de Vaucouleurs, bulge + disc) and 2D images with an
// elliptical Sersic model convolved with a Gaussian PSF, fitted by Levenberg-Marquardt, in the spirit of the everyday
// jobs people open GALFIT for. Plain TypeScript, no DOM.
//
// Sersic law: I(R) = Ie exp(-b_n [(R/re)^(1/n) - 1]), with b_n chosen so that re holds half the light:
// gamma(2n, b_n) = Gamma(2n)/2 (Ciotti and Bertin 1999). For an ellipse of axis ratio q the radius R is measured along
// the major axis: R^2 = x'^2 + (y'/q)^2, and the total flux is 2 pi n e^(b) b^(-2n) Gamma(2n) Ie re^2 q.
import { gammaInc } from './special-functions-more.ts';
import { logGamma } from './stats.ts';
import { invert } from './rvfit.ts';

/** b_n from gamma(2n, b) = Gamma(2n)/2: Newton's method on the regularised incomplete gamma P(2n, b) = 1/2. */
export function bn(n: number): number {
  if (!(n > 0)) return NaN;
  const a = 2 * n; let b = bnApprox(n);
  for (let k = 0; k < 60; k++) {
    const P = gammaInc(a, b).P - 0.5, dens = Math.exp((a - 1) * Math.log(b) - b - logGamma(a)); // dP/db
    const step = P / dens; let nb = b - step; if (!(nb > 0)) nb = b / 2;
    if (Math.abs(nb - b) < 1e-14 * b) { b = nb; break; } b = nb;
  }
  return b;
}
/** The asymptotic form b_n = 2n - 1/3 + 4/(405 n) + 46/(25515 n^2) (Ciotti and Bertin 1999), good for n above about 0.36. */
export const bnApprox = (n: number) => 2 * n - 1 / 3 + 4 / (405 * n) + 46 / (25515 * n * n);

/** Sersic intensity at radius R. */
export const sersic = (R: number, Ie: number, re: number, n: number) => Ie * Math.exp(-bn(n) * ((R / re) ** (1 / n) - 1));
/** Total flux of an elliptical Sersic component (q = 1 for a circle). */
export function sersicFlux(Ie: number, re: number, n: number, q = 1): number {
  const b = bn(n); return 2 * Math.PI * n * Math.exp(b + logGamma(2 * n) - 2 * n * Math.log(b)) * Ie * re * re * q;
}
/** Exponential disc: central intensity I0 and scale length h from Ie and re: re = 1.678 h (b_1 = 1.67835). */
export const expFromSersic = (Ie: number, re: number) => { const b = bn(1); return { I0: Ie * Math.exp(b), h: re / b }; };
export const sersicFromExp = (I0: number, h: number) => { const b = bn(1); return { Ie: I0 * Math.exp(-b), re: h * b }; };

// ------------------------------------------------------------------ Levenberg-Marquardt
export type PSpec = { name: string; init: number; kind: 'free' | 'pos' | { lo: number; hi: number }; fixed?: boolean };
export type LmResult = { values: Record<string, number>; errors: Record<string, number>; chi2: number; dof: number; redChi2: number; iterations: number; converged: boolean; free: string[]; ok: boolean };

const toU = (s: PSpec, x: number) => (s.kind === 'free' ? x : s.kind === 'pos' ? Math.log(Math.max(x, 1e-300)) : Math.asin(Math.sqrt(Math.min(1, Math.max(0, (x - s.kind.lo) / (s.kind.hi - s.kind.lo))))));
const fromU = (s: PSpec, u: number) => (s.kind === 'free' ? u : s.kind === 'pos' ? Math.exp(u) : s.kind.lo + (s.kind.hi - s.kind.lo) * Math.sin(u) ** 2);
const dxdu = (s: PSpec, u: number) => (s.kind === 'free' ? 1 : s.kind === 'pos' ? Math.exp(u) : (s.kind.hi - s.kind.lo) * Math.sin(2 * u));

function solveSym(A: number[][], b: number[]): number[] | null {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) < 1e-300) return null; [M[c], M[p]] = [M[p], M[c]];
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map((r, i) => r[n] / r[i]);
}

/** Generator form of the fit: yields after each iteration (so a caller can draw progress or stop), returns the result. */
export function* lmSteps(specs: PSpec[], residuals: (v: Record<string, number>) => Float64Array | number[], opts: { maxIter?: number; tol?: number } = {}): Generator<{ iter: number; chi2: number }, LmResult, boolean | undefined> {
  const free = specs.filter((s) => !s.fixed), nf = free.length;
  const values = (u: number[]) => { const v: Record<string, number> = {}; for (const s of specs) v[s.name] = s.fixed ? s.init : NaN; free.forEach((s, j) => (v[s.name] = fromU(s, u[j]))); return v; };
  let u = free.map((s) => toU(s, s.init)), r = residuals(values(u)), chi = sumsq(r), lambda = 1e-3, converged = false, it = 0;
  const maxIter = opts.maxIter ?? 60, tol = opts.tol ?? 1e-9;
  let JTJ: number[][] = [], bad = !Number.isFinite(chi);
  for (; it < maxIter && !bad; it++) {
    const J: Float64Array[] = [];
    for (let j = 0; j < nf; j++) {
      const h = Math.max(Math.abs(u[j]) * 1e-6, 1e-7), up = u.slice(), dn = u.slice(); up[j] += h; dn[j] -= h;
      const a = residuals(values(up)), b = residuals(values(dn)), col = new Float64Array(r.length); for (let i = 0; i < r.length; i++) col[i] = (a[i] - b[i]) / (2 * h); J.push(col);
    }
    JTJ = J.map((ci) => J.map((cj) => { let s = 0; for (let i = 0; i < r.length; i++) s += ci[i] * cj[i]; return s; }));
    const g = J.map((ci) => { let s = 0; for (let i = 0; i < r.length; i++) s += ci[i] * r[i]; return s; });
    let improved = false;
    for (let tries = 0; tries < 12; tries++) {
      const A = JTJ.map((row, i) => row.map((x, j) => (i === j ? x * (1 + lambda) + 1e-30 : x)));
      const d = solveSym(A, g.map((x) => -x));
      if (!d) { lambda *= 10; continue; }
      const un = u.map((x, j) => x + d[j]), rn = residuals(values(un)), cn = sumsq(rn);
      if (Number.isFinite(cn) && cn < chi) { const rel = (chi - cn) / Math.max(chi, 1e-300); u = un; r = rn; chi = cn; lambda = Math.max(lambda / 5, 1e-12); improved = true; if (rel < tol) converged = true; break; }
      lambda *= 8;
    }
    const stop = yield { iter: it + 1, chi2: chi };
    if (!improved) { converged = true; break; }
    if (converged || stop === true) break;
  }
  const dof = r.length - nf, v = values(u), errors: Record<string, number> = {};
  for (const s of specs) errors[s.name] = 0;
  let ok = !bad;
  if (!bad) {
    const J: Float64Array[] = [];
    for (let j = 0; j < nf; j++) { const h = Math.max(Math.abs(u[j]) * 1e-6, 1e-7), up = u.slice(), dn = u.slice(); up[j] += h; dn[j] -= h; const a = residuals(values(up)), b = residuals(values(dn)), col = new Float64Array(r.length); for (let i = 0; i < r.length; i++) col[i] = (a[i] - b[i]) / (2 * h); J.push(col); }
    JTJ = J.map((ci) => J.map((cj) => { let s = 0; for (let i = 0; i < r.length; i++) s += ci[i] * cj[i]; return s; }));
    const cov = invert(JTJ), sc = dof > 0 ? chi / dof : 1;
    if (cov) free.forEach((s, j) => (errors[s.name] = Math.abs(dxdu(s, u[j])) * Math.sqrt(Math.max(0, cov[j][j] * Math.max(sc, 1)))));
    else ok = false;
  }
  return { values: v, errors, chi2: chi, dof, redChi2: dof > 0 ? chi / dof : NaN, iterations: it, converged, free: free.map((s) => s.name), ok };
}
const sumsq = (r: ArrayLike<number>) => { let s = 0; for (let i = 0; i < r.length; i++) s += r[i] * r[i]; return s; };
export function lmSync(specs: PSpec[], residuals: (v: Record<string, number>) => Float64Array | number[], opts: { maxIter?: number } = {}): LmResult {
  const g = lmSteps(specs, residuals, opts); let s = g.next(); while (!s.done) s = g.next(); return s.value;
}
/** The same fit, giving the page a breath after each iteration. onIter may return true to stop. */
export async function lmAsync(specs: PSpec[], residuals: (v: Record<string, number>) => Float64Array | number[], opts: { maxIter?: number; onIter?: (iter: number, chi2: number) => boolean | void } = {}): Promise<LmResult> {
  const g = lmSteps(specs, residuals, opts); let stop = false, s = g.next();
  while (!s.done) { stop = !!opts.onIter?.(s.value.iter, s.value.chi2); await new Promise((r) => setTimeout(r, 0)); s = g.next(stop); }
  return s.value;
}

// ------------------------------------------------------------------ 1D profiles
export type ProfileKind = 'sersic' | 'exp' | 'devauc' | 'bd';
export type ProfileFit = LmResult & { kind: ProfileKind; model: (r: number) => number; comps: { name: string; f: (r: number) => number }[]; summary: ProfileSummary };
export type ProfileSummary = { bn?: number; bulgeFlux?: number; diskFlux?: number; totalFlux: number; BT?: number; rHalf: number; bulge?: { Ie: number; re: number; n: number }; disk?: { Ie: number; re: number; I0: number; h: number }; single?: { Ie: number; re: number; n: number } };

/** Half-light radius of a circularly symmetric profile by integrating 2 pi r I(r) to a large radius (as many bisection steps as needed). */
export function halfLightRadius(f: (r: number) => number, rmax: number): { total: number; rHalf: number } {
  // Radii crowd towards the centre (r = rmax (k/N)^3) so a steep core is integrated well; Simpson's rule on each piece.
  const N = 3000, rs: number[] = []; for (let k = 0; k <= N; k++) rs.push(rmax * (k / N) ** 3);
  const cum = new Float64Array(N + 1);
  for (let k = 1; k <= N; k++) { const r0 = rs[k - 1], r1 = rs[k], rm = 0.5 * (r0 + r1); cum[k] = cum[k - 1] + ((r1 - r0) / 6) * (2 * Math.PI) * (r0 * f(r0) + 4 * rm * f(rm) + r1 * f(r1)); }
  const tot = cum[N]; let k = 1; while (k < N && cum[k] < tot / 2) k++;
  const frac = (tot / 2 - cum[k - 1]) / Math.max(1e-300, cum[k] - cum[k - 1]);
  return { total: tot, rHalf: rs[k - 1] + frac * (rs[k] - rs[k - 1]) };
}

/** Fit a 1D surface-brightness profile (intensity against major-axis radius, with errors). q is the axis ratio used for fluxes. */
export function fitProfile(r: number[], I: number[], sig: number[], kind: ProfileKind, opts: { q?: number; nBulgeFixed?: number; rMin?: number; nFixed?: number } = {}): ProfileFit {
  const keep = r.map((x, i) => i).filter((i) => r[i] >= (opts.rMin ?? 0) && r[i] > 0 && Number.isFinite(I[i]) && sig[i] > 0);
  if (keep.length < 5) throw new Error('Need at least 5 points (above the smallest radius you set).');
  const R = keep.map((i) => r[i]), Y = keep.map((i) => I[i]), S = keep.map((i) => sig[i]);
  const q = opts.q ?? 1, rmax = Math.max(...R), Ymax = Math.max(...Y);
  const ie0 = Y[Math.floor(Y.length / 3)] ?? Ymax; // the intensity a third of the way out, a rough start
  const make = (v: Record<string, number>) => {
    if (kind === 'sersic') return { f: (x: number) => sersic(x, v.Ie, v.re, v.n), comps: [] as { name: string; f: (x: number) => number }[] };
    if (kind === 'devauc') return { f: (x: number) => sersic(x, v.Ie, v.re, 4), comps: [] };
    if (kind === 'exp') return { f: (x: number) => v.I0 * Math.exp(-x / v.h), comps: [] };
    const nb = opts.nBulgeFixed ?? v.n, bulge = (x: number) => sersic(x, v.Ie, v.re, nb), disk = (x: number) => v.I0 * Math.exp(-x / v.h);
    return { f: (x: number) => bulge(x) + disk(x), comps: [{ name: 'Bulge', f: bulge }, { name: 'Disc', f: disk }] };
  };
  const resid = (v: Record<string, number>) => { const m = make(v).f; return R.map((x, i) => (m(x) - Y[i]) / S[i]); };
  const starts: PSpec[][] = [];
  const free = (name: string, init: number, kind2: PSpec['kind'], fixed = false): PSpec => ({ name, init, kind: kind2, fixed });
  if (kind === 'sersic') for (const n0 of [1, 2.5, 4, 6]) for (const rf of [0.15, 0.4]) starts.push([free('Ie', ie0 * 0.5, 'pos'), free('re', rmax * rf, 'pos'), free('n', opts.nFixed ?? n0, { lo: 0.2, hi: 10 }, opts.nFixed !== undefined)]);
  else if (kind === 'devauc') for (const rf of [0.1, 0.25, 0.5]) starts.push([free('Ie', ie0 * 0.5, 'pos'), free('re', rmax * rf, 'pos')]);
  else if (kind === 'exp') { // straight line in ln I against r
    let sx = 0, sy = 0, sxx = 0, sxy = 0; const w = R.length; R.forEach((x, i) => { const y = Math.log(Math.max(Y[i], 1e-300)); sx += x; sy += y; sxx += x * x; sxy += x * y; });
    const sl = (w * sxy - sx * sy) / (w * sxx - sx * sx), ic = (sy - sl * sx) / w; starts.push([free('I0', Math.exp(ic), 'pos'), free('h', Math.max(-1 / sl, rmax * 0.05) || rmax * 0.2, 'pos')]);
  } else {
    // disc from the outer third, bulge from what is left in the middle
    const o = R.map((_, i) => i).filter((i) => R[i] > rmax * 0.4);
    let h0 = rmax * 0.2, I00 = Ymax;
    if (o.length >= 3) { let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const i of o) { const y = Math.log(Math.max(Y[i], 1e-300)); sx += R[i]; sy += y; sxx += R[i] ** 2; sxy += R[i] * y; } const w = o.length, sl = (w * sxy - sx * sy) / (w * sxx - sx * sx), ic = (sy - sl * sx) / w; if (sl < 0) { h0 = -1 / sl; I00 = Math.exp(ic); } }
    for (const rf of [0.1, 0.25, 0.5]) for (const n0 of opts.nBulgeFixed !== undefined ? [opts.nBulgeFixed] : [1.5, 3, 4]) starts.push([free('Ie', Math.max(Y[0] - I00, Ymax * 0.05) * 0.3, 'pos'), free('re', h0 * rf, 'pos'), free('n', n0, { lo: 0.2, hi: 10 }, opts.nBulgeFixed !== undefined), free('I0', I00, 'pos'), free('h', h0, 'pos')]);
  }
  let best: LmResult | null = null;
  for (const sp of starts) { try { const res = lmSync(sp, resid, { maxIter: 80 }); if (Number.isFinite(res.chi2) && (!best || res.chi2 < best.chi2)) best = res; } catch { /* next start */ } }
  if (!best) throw new Error('The fit did not converge. Try a different model or a smaller radius range.');
  const v = best.values, mdl = make(v), rr = rmax * 40;
  const summary: ProfileSummary = { totalFlux: 0, rHalf: 0 };
  if (kind === 'sersic' || kind === 'devauc') { const n = kind === 'devauc' ? 4 : v.n; summary.single = { Ie: v.Ie, re: v.re, n }; summary.bn = bn(n); summary.totalFlux = sersicFlux(v.Ie, v.re, n, q); summary.rHalf = v.re; }
  else if (kind === 'exp') { const s = sersicFromExp(v.I0, v.h); summary.disk = { ...s, I0: v.I0, h: v.h }; summary.totalFlux = 2 * Math.PI * v.I0 * v.h * v.h * q; summary.rHalf = s.re; }
  else {
    const nb = opts.nBulgeFixed ?? v.n, s = sersicFromExp(v.I0, v.h), fb = sersicFlux(v.Ie, v.re, nb, q), fd = 2 * Math.PI * v.I0 * v.h * v.h * q;
    summary.bulge = { Ie: v.Ie, re: v.re, n: nb }; summary.disk = { ...s, I0: v.I0, h: v.h }; summary.bulgeFlux = fb; summary.diskFlux = fd; summary.totalFlux = fb + fd; summary.BT = fb / (fb + fd);
    summary.rHalf = halfLightRadius(mdl.f, Math.max(rr, 40 * v.h)).rHalf; summary.bn = bn(nb);
  }
  return { ...best, kind, model: mdl.f, comps: mdl.comps, summary };
}

// ------------------------------------------------------------------ 2D images
export type Comp = { Ie: number; re: number; n: number; q: number; pa: number };
export type Model2D = { x0: number; y0: number; sky: number; comps: Comp[]; psf: number };
const DEG = Math.PI / 180;

/** Model image on a w x h grid (pixel centres at integer + 0, x to the right, y up). Central pixels are sub-sampled 5 x 5 so a steep core is integrated, then the image is convolved with a Gaussian PSF (FWHM in pixels). */
export function modelImage(m: Model2D, w: number, h: number, withSky = true): Float32Array {
  const pad = m.psf > 0 ? Math.ceil((4 * m.psf) / 2.3548) : 0, W = w + 2 * pad, Hh = h + 2 * pad, raw = new Float32Array(W * Hh);
  const pre = m.comps.map((c) => { const b = bn(c.n), t = c.pa * DEG; return { c, b, cs: Math.cos(t), sn: Math.sin(t), inv: 1 / c.n }; });
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) {
    const px = i - pad, py = j - pad, dx = px - m.x0, dy = py - m.y0; let tot = 0;
    const near = dx * dx + dy * dy < 16, sub = near ? 5 : 1;
    for (const p of pre) {
      let s = 0;
      for (let a = 0; a < sub; a++) for (let b2 = 0; b2 < sub; b2++) {
        const ox = dx + (sub > 1 ? (a + 0.5) / sub - 0.5 : 0), oy = dy + (sub > 1 ? (b2 + 0.5) / sub - 0.5 : 0);
        const xr = ox * p.cs + oy * p.sn, yr = -ox * p.sn + oy * p.cs, R = Math.sqrt(xr * xr + (yr / p.c.q) ** 2);
        s += p.c.Ie * Math.exp(-p.b * ((R / p.c.re) ** p.inv - 1));
      }
      tot += s / (sub * sub);
    }
    raw[j * W + i] = tot;
  }
  let img = raw;
  if (pad > 0) img = gaussConvolve(raw, W, Hh, m.psf / 2.3548);
  const out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out[j * w + i] = img[(j + pad) * W + i + pad] + (withSky ? m.sky : 0);
  return out;
}
export function gaussConvolve(a: Float32Array, w: number, h: number, sigma: number): Float32Array {
  const R = Math.ceil(4 * sigma), k = new Float32Array(2 * R + 1); let s = 0; for (let i = -R; i <= R; i++) { k[i + R] = Math.exp(-0.5 * (i / sigma) ** 2); s += k[i + R]; } for (let i = 0; i < k.length; i++) k[i] /= s;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let t = 0; for (let d = -R; d <= R; d++) { const ii = Math.min(w - 1, Math.max(0, i + d)); t += k[d + R] * a[j * w + ii]; } tmp[j * w + i] = t; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let t = 0; for (let d = -R; d <= R; d++) { const jj = Math.min(h - 1, Math.max(0, j + d)); t += k[d + R] * tmp[jj * w + i]; } out[j * w + i] = t; }
  return out;
}

export type Img2 = { w: number; h: number; data: Float32Array };
/** Cut a box of half-size hs around (cx, cy) (pixels, 0-based). The cutout's origin offset is returned so positions can be mapped back. */
export function cutout(img: Img2, cx: number, cy: number, hs: number): Img2 & { x0: number; y0: number } {
  const x0 = Math.max(0, Math.round(cx) - hs), y0 = Math.max(0, Math.round(cy) - hs), x1 = Math.min(img.w, Math.round(cx) + hs + 1), y1 = Math.min(img.h, Math.round(cy) + hs + 1), w = x1 - x0, h = y1 - y0, data = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) data[j * w + i] = img.data[(y0 + j) * img.w + x0 + i];
  return { w, h, data, x0, y0 };
}
const medianOf = (a: number[]) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : 0.5 * (s[n / 2 - 1] + s[n / 2])) : NaN; };
/** Sky level and its scatter from the border pixels of a cutout (median and 1.4826 x MAD, after clipping the brightest). */
export function borderSky(img: Img2): { sky: number; rms: number } {
  const v: number[] = [], b = Math.max(2, Math.round(Math.min(img.w, img.h) * 0.08));
  for (let j = 0; j < img.h; j++) for (let i = 0; i < img.w; i++) if ((i < b || j < b || i >= img.w - b || j >= img.h - b) && Number.isFinite(img.data[j * img.w + i])) v.push(img.data[j * img.w + i]);
  let med = medianOf(v), mad = 1.4826 * medianOf(v.map((x) => Math.abs(x - med)));
  const c = v.filter((x) => Math.abs(x - med) < 3 * mad); if (c.length > 10) { med = medianOf(c); mad = 1.4826 * medianOf(c.map((x) => Math.abs(x - med))); }
  return { sky: med, rms: mad };
}
/** Brightest smoothed pixel of the whole image, as a place to centre the cutout. */
export function brightest(img: Img2): { x: number; y: number } {
  const s = gaussConvolve(img.data.map((v) => (Number.isFinite(v) ? v : 0)) as Float32Array, img.w, img.h, 2); let b = -Infinity, bi = 0; for (let i = 0; i < s.length; i++) if (s[i] > b) { b = s[i]; bi = i; } return { x: bi % img.w, y: Math.floor(bi / img.w) };
}
/** Starting values: centre by flux-weighted centroid, shape from second moments of the pixels above the sky, size from the radius holding half the light. */
export function guess(img: Img2, sky: number, rms: number) {
  let sw = 0, sx = 0, sy = 0; const T = sky + 3 * rms;
  for (let j = 0; j < img.h; j++) for (let i = 0; i < img.w; i++) { const v = img.data[j * img.w + i] - sky; if (img.data[j * img.w + i] > T && Number.isFinite(v)) { sw += v; sx += v * i; sy += v * j; } }
  if (!(sw > 0)) throw new Error('No pixels stand out above the sky in this cutout. Check the position or enlarge the box.');
  const x0 = sx / sw, y0 = sy / sw; let mxx = 0, myy = 0, mxy = 0, wsum = 0;
  const rr: { r: number; v: number }[] = [];
  for (let j = 0; j < img.h; j++) for (let i = 0; i < img.w; i++) { const v = img.data[j * img.w + i] - sky; if (!Number.isFinite(v) || v <= 0) continue; const dx = i - x0, dy = j - y0; rr.push({ r: Math.hypot(dx, dy), v }); if (img.data[j * img.w + i] > T) { mxx += v * dx * dx; myy += v * dy * dy; mxy += v * dx * dy; wsum += v; } }
  mxx /= wsum; myy /= wsum; mxy /= wsum;
  const tr = mxx + myy, det = mxx * myy - mxy * mxy, disc = Math.sqrt(Math.max(0, tr * tr / 4 - det)), l1 = tr / 2 + disc, l2 = Math.max(tr / 2 - disc, 1e-6);
  const q = Math.min(1, Math.max(0.15, Math.sqrt(l2 / l1))), pa = 0.5 * Math.atan2(2 * mxy, mxx - myy) / DEG;
  rr.sort((a, b) => a.r - b.r); const tot = rr.reduce((s, p) => s + p.v, 0); let c = 0, rh = 3; for (const p of rr) { c += p.v; if (c >= tot / 2) { rh = p.r; break; } }
  return { x0, y0, q, pa, rHalf: Math.max(rh, 1.5), flux: tot };
}

export type Fit2DOptions = { model: 'sersic' | 'devauc' | 'exp' | 'bd'; psf: number; fixSky?: boolean; gain?: number; nBulgeFixed?: number; maxIter?: number; onIter?: (iter: number, chi2: number) => boolean | void; mask?: Uint8Array };
export type Fit2D = LmResult & { model: Model2D; names: string[]; comps: Comp[]; fluxes: number[]; BT?: number; image: Float32Array; resid: Float32Array; rHalf: number; npix: number; labels: string[] };

/** Fit a 2D model to a cutout. rms is the sky scatter in the image's units; gain (e-/ADU, 0 for none) adds the source's Poisson noise. */
export async function fitImage(cut: Img2, sky0: number, rms: number, o: Fit2DOptions): Promise<Fit2D> {
  const w = cut.w, h = cut.h, g = guess(cut, sky0, rms);
  const mask = o.mask ?? new Uint8Array(w * h).fill(1); const idx: number[] = [];
  for (let i = 0; i < w * h; i++) if (mask[i] && Number.isFinite(cut.data[i])) idx.push(i);
  if (idx.length < 40) throw new Error('Too few good pixels in the cutout.');
  const sigma = new Float64Array(idx.length); idx.forEach((p, k) => { const src = Math.max(cut.data[p] - sky0, 0); sigma[k] = Math.sqrt(rms * rms + (o.gain && o.gain > 0 ? src / o.gain : 0)); });
  const comps: { prefix: string; n: PSpec }[] = [];
  const Ie0 = (g.flux / (2 * Math.PI * g.rHalf * g.rHalf * g.q)) / 3;
  const specs: PSpec[] = [
    { name: 'x0', init: g.x0, kind: 'free' }, { name: 'y0', init: g.y0, kind: 'free' }, { name: 'sky', init: sky0, kind: 'free', fixed: !!o.fixSky },
  ];
  const addComp = (p: string, n: number | 'free', fixedN: boolean, scaleRe: number, scaleIe: number, qq: number, pa: number) => {
    specs.push({ name: p + 'Ie', init: Ie0 * scaleIe, kind: 'pos' }, { name: p + 're', init: g.rHalf * scaleRe, kind: 'pos' }, { name: p + 'n', init: n === 'free' ? 2.5 : n, kind: { lo: 0.2, hi: 10 }, fixed: fixedN }, { name: p + 'q', init: qq, kind: { lo: 0.05, hi: 1 } }, { name: p + 'pa', init: pa, kind: 'free' });
    comps.push({ prefix: p, n: specs[specs.length - 3] });
  };
  const qc = Math.min(0.98, Math.max(0.1, g.q));
  if (o.model === 'sersic') addComp('a_', 'free', false, 1, 1, qc, g.pa);
  else if (o.model === 'devauc') addComp('a_', 4, true, 1, 1, qc, g.pa);
  else if (o.model === 'exp') addComp('a_', 1, true, 1, 1, qc, g.pa);
  else { addComp('a_', o.nBulgeFixed ?? 'free', o.nBulgeFixed !== undefined, 0.3, 2, Math.min(0.95, qc + 0.15), g.pa); addComp('b_', 1, true, 1.7, 0.6, qc, g.pa); }
  const build = (v: Record<string, number>): Model2D => ({ x0: v.x0, y0: v.y0, sky: v.sky, psf: o.psf, comps: comps.map((c) => ({ Ie: v[c.prefix + 'Ie'], re: v[c.prefix + 're'], n: v[c.prefix + 'n'], q: v[c.prefix + 'q'], pa: v[c.prefix + 'pa'] })) });
  const resid = (v: Record<string, number>) => { const m = modelImage(build(v), w, h), r = new Float64Array(idx.length); for (let k = 0; k < idx.length; k++) r[k] = (m[idx[k]] - cut.data[idx[k]]) / sigma[k]; return r; };
  const res = await lmAsync(specs, resid, { maxIter: o.maxIter ?? 40, onIter: o.onIter });
  const model = build(res.values), image = modelImage(model, w, h), r = new Float32Array(w * h); for (let i = 0; i < w * h; i++) r[i] = cut.data[i] - image[i];
  const fluxes = model.comps.map((c) => sersicFlux(c.Ie, c.re, c.n, c.q));
  const total = fluxes.reduce((a, b) => a + b, 0);
  // Half-light radius of the whole (unconvolved) model by circular apertures.
  const rHalf = modelHalfLight(model);
  const labels = o.model === 'bd' ? ['Bulge', 'Disc'] : [o.model === 'sersic' ? 'Sersic' : o.model === 'devauc' ? 'de Vaucouleurs' : 'Exponential disc'];
  return { ...res, model, names: comps.map((c) => c.prefix), comps: model.comps, fluxes, BT: o.model === 'bd' ? fluxes[0] / total : undefined, image, resid: r, rHalf, npix: idx.length, labels };
}
/** Radius of the circle (about the centre) holding half the total flux of the unconvolved model, from polar integration. */
export function modelHalfLight(m: Model2D): number {
  const pre = m.comps.map((c) => ({ c, b: bn(c.n), cs: Math.cos(c.pa * DEG), sn: Math.sin(c.pa * DEG) }));
  const tot = pre.reduce((s, p) => s + sersicFlux(p.c.Ie, p.c.re, p.c.n, p.c.q), 0), rmaxC = Math.max(...m.comps.map((c) => c.re * (c.n > 2 ? 60 : 12 + 4 * c.n))), NR = 1500, NA = 48, dr = rmaxC / NR;
  const f = (r: number) => { let s = 0; for (let a = 0; a < NA; a++) { const t = ((a + 0.5) / NA) * 2 * Math.PI, x = r * Math.cos(t), y = r * Math.sin(t); for (const p of pre) { const xr = x * p.cs + y * p.sn, yr = -x * p.sn + y * p.cs, R = Math.sqrt(xr * xr + (yr / p.c.q) ** 2); s += p.c.Ie * Math.exp(-p.b * ((R / p.c.re) ** (1 / p.c.n) - 1)); } } return (s / NA) * 2 * Math.PI * r; };
  let cum = 0, prev = 0;
  for (let k = 1; k <= NR; k++) { const r = k * dr, step = 0.5 * (prev + f(r)) * dr; if (cum + step >= tot / 2) return (k - 1) * dr + dr * ((tot / 2 - cum) / step); cum += step; prev = f(r); }
  return rmaxC;
}

/** Azimuthal average in elliptical annuli (major-axis radius) about the model's centre, for a profile plot. */
export function ellipticalProfile(data: Float32Array, w: number, h: number, x0: number, y0: number, q: number, pa: number, sky: number, rmax: number, nb = 24) {
  const edges: number[] = []; for (let k = 0; k <= nb; k++) edges.push(k === 0 ? 0 : 0.7 * (rmax / 0.7) ** (k / nb)); // roughly log spaced from 0.7 px
  const sum = new Float64Array(nb), sq = new Float64Array(nb), cnt = new Float64Array(nb), cs = Math.cos(pa * DEG), sn = Math.sin(pa * DEG);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = data[j * w + i]; if (!Number.isFinite(v)) continue; const dx = i - x0, dy = j - y0, xr = dx * cs + dy * sn, yr = -dx * sn + dy * cs, R = Math.sqrt(xr * xr + (yr / q) ** 2);
    if (R >= rmax) continue; let k = 0; while (k < nb - 1 && R >= edges[k + 1]) k++; sum[k] += v - sky; sq[k] += (v - sky) ** 2; cnt[k]++;
  }
  const out: { r: number; I: number; err: number }[] = [];
  for (let k = 0; k < nb; k++) if (cnt[k] > 2) { const m = sum[k] / cnt[k], sd = Math.sqrt(Math.max(0, sq[k] / cnt[k] - m * m)); out.push({ r: 0.5 * (edges[k] + edges[k + 1]), I: m, err: sd / Math.sqrt(cnt[k]) }); }
  return out;
}

// ------------------------------------------------------------------ simulation (for the examples)
export function mulberry(seed: number) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const n = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  const pois = (lam: number) => { if (lam > 50) return Math.max(0, Math.round(lam + Math.sqrt(lam) * n())); const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= u(); } while (p > L); return k - 1; };
  return { u, n, pois };
}
/** A simulated galaxy: the model plus Poisson noise (gain 1 e-/count) and Gaussian read noise. */
export function simulateGalaxy(m: Model2D, w: number, h: number, readNoise: number, seed: number): Float32Array {
  const clean = modelImage(m, w, h), R = mulberry(seed), out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = R.pois(Math.max(clean[i], 0)) + readNoise * R.n();
  return out;
}
/** A simulated 1D profile with Gaussian errors of relative size rel plus an absolute floor. */
export function simulateProfile(f: (r: number) => number, radii: number[], rel: number, floor: number, seed: number) {
  const R = mulberry(seed); return radii.map((r) => { const v = f(r), s = Math.hypot(rel * v, floor); return { r, I: v + s * R.n(), s }; });
}

/** Magnitude from a flux, with a zero point. */
export const magFromFlux = (flux: number, zp: number) => (flux > 0 ? zp - 2.5 * Math.log10(flux) : NaN);
/** Surface brightness in mag per square arcsec from an intensity per pixel and a pixel scale in arcsec. */
export const muFromI = (I: number, zp: number, scale: number) => (I > 0 ? zp - 2.5 * Math.log10(I / (scale * scale)) : NaN);
