// Aperture photometry maths: exact circle/pixel overlap, sigma-clipped sky, centroids, FWHM from the curve of growth,
// the CCD equation for the signal-to-noise ratio, star detection, frame shifts, differential photometry with an ensemble of
// comparison stars, detrending and a synthetic demo data set. Plain TypeScript, no DOM. Pixel (i, j) has its centre at (i, j),
// j counted from the bottom row as in FITS (add 1 for FITS coordinates).

export type Img = { w: number; h: number; data: Float32Array };

// ---------- small statistics ----------
export function median(a: ArrayLike<number>): number {
  const n = a.length; if (!n) return NaN;
  const s = Array.from(a as ArrayLike<number>).sort((x, y) => x - y);
  return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}
/** Sigma-clipped statistics: repeatedly drop values more than nsig standard deviations from the median. */
export function sigmaClip(values: ArrayLike<number>, nsig = 3, maxIter = 10): { median: number; mean: number; std: number; n: number } {
  let v = Array.from(values as ArrayLike<number>).filter(Number.isFinite);
  for (let it = 0; it < maxIter && v.length > 2; it++) {
    const m = median(v); let mu = 0; for (const x of v) mu += x; mu /= v.length; let s = 0; for (const x of v) s += (x - mu) ** 2; const sd = Math.sqrt(s / v.length);
    const keep = v.filter((x) => Math.abs(x - m) <= nsig * sd);
    if (keep.length === v.length || keep.length < 3) { if (keep.length >= 3) v = keep; break; }
    v = keep;
  }
  const m = median(v); let mean = 0; for (const x of v) mean += x; mean /= v.length || 1; let s = 0; for (const x of v) s += (x - mean) ** 2;
  return { median: m, mean, std: Math.sqrt(s / Math.max(1, v.length - 1)), n: v.length };
}

// ---------- exact circle/square overlap ----------
/** Area of the circle of radius r centred at the origin that lies inside the rectangle [x0,x1] x [y0,y1]. */
export function circleRectArea(x0: number, x1: number, y0: number, y1: number, r: number): number {
  if (r <= 0) return 0;
  const lo = Math.max(x0, -r), hi = Math.min(x1, r); if (!(hi > lo)) return 0;
  const bp = [lo, hi];
  for (const y of [y0, y1]) if (Math.abs(y) <= r) { const x = Math.sqrt(r * r - y * y); for (const b of [x, -x]) if (b > lo && b < hi) bp.push(b); }
  bp.sort((a, b) => a - b);
  const F = (x: number) => 0.5 * (x * Math.sqrt(Math.max(0, r * r - x * x)) + r * r * Math.asin(Math.max(-1, Math.min(1, x / r))));
  let area = 0;
  for (let i = 0; i + 1 < bp.length; i++) {
    const a = bp[i], b = bp[i + 1]; if (b - a < 1e-15) continue;
    const xm = (a + b) / 2, s = Math.sqrt(Math.max(0, r * r - xm * xm));
    const upS = s < y1, loS = -s > y0; // upper edge is the circle (else y1); lower edge is the circle (else y0)
    const up = upS ? s : y1, low = loS ? -s : y0; if (up <= low) continue;
    area += (upS ? F(b) - F(a) : y1 * (b - a)) - (loS ? -(F(b) - F(a)) : y0 * (b - a));
  }
  return area;
}
/** Fraction of pixel (centre dx, dy from the circle centre) inside the circle of radius r. */
export const pixelFraction = (dx: number, dy: number, r: number) => {
  const d = Math.hypot(dx, dy);
  if (d + 0.7072 <= r) return 1; if (d - 0.7072 >= r) return 0;
  return circleRectArea(dx - 0.5, dx + 0.5, dy - 0.5, dy + 0.5, r);
};
/** Sum of the pixels weighted by their exact overlap with a circle, plus the overlap area, the peak and the bad-pixel count. */
export function apertureSum(img: Img, x: number, y: number, r: number): { sum: number; area: number; peak: number; nbad: number } {
  const { w, h, data } = img; let sum = 0, area = 0, peak = -Infinity, nbad = 0;
  const i0 = Math.max(0, Math.floor(x - r - 1)), i1 = Math.min(w - 1, Math.ceil(x + r + 1)), j0 = Math.max(0, Math.floor(y - r - 1)), j1 = Math.min(h - 1, Math.ceil(y + r + 1));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const f = pixelFraction(i - x, j - y, r); if (f <= 0) continue;
    const v = data[j * w + i]; if (!Number.isFinite(v)) { nbad++; continue; }
    sum += f * v; area += f; if (f > 0.5 && v > peak) peak = v;
  }
  return { sum, area, peak, nbad };
}
/** Values of the pixels whose centres lie in the annulus rin < r <= rout. */
export function annulusValues(img: Img, x: number, y: number, rin: number, rout: number): number[] {
  const { w, h, data } = img, out: number[] = [];
  const i0 = Math.max(0, Math.floor(x - rout - 1)), i1 = Math.min(w - 1, Math.ceil(x + rout + 1)), j0 = Math.max(0, Math.floor(y - rout - 1)), j1 = Math.min(h - 1, Math.ceil(y + rout + 1));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i - x, j - y); if (d > rin && d <= rout) { const v = data[j * w + i]; if (Number.isFinite(v)) out.push(v); } }
  return out;
}

// ---------- the measurement ----------
export type Params = { r: number; rin: number; rout: number; gain: number; readNoise: number; dark: number; exptime: number; zeroPoint: number; saturation: number; clipSigma?: number };
export type Measurement = {
  x: number; y: number; flux: number; fluxErr: number; snr: number; mag: number; magErr: number; sky: number; skyStd: number; nsky: number; npix: number;
  peak: number; saturated: boolean; nearSaturation: boolean; edge: boolean; ok: boolean; note: string; rawSum: number;
};
/** Aperture photometry of one star: sky from the sigma-clipped median of an annulus, flux = sum - npix*sky, CCD-equation SNR (Howell 2006). */
export function measure(img: Img, x: number, y: number, p: Params): Measurement {
  const edge = x - p.rout < -0.5 || y - p.rout < -0.5 || x + p.rout > img.w - 0.5 || y + p.rout > img.h - 0.5;
  const base = { x, y, flux: NaN, fluxErr: NaN, snr: NaN, mag: NaN, magErr: NaN, sky: NaN, skyStd: NaN, nsky: 0, npix: 0, peak: NaN, saturated: false, nearSaturation: false, edge, ok: false, note: '', rawSum: NaN };
  if (!(p.r > 0) || !(p.rin >= p.r) || !(p.rout > p.rin)) return { ...base, note: 'Sizes must satisfy aperture < sky inner < sky outer.' };
  const vals = annulusValues(img, x, y, p.rin, p.rout);
  if (vals.length < 10) return { ...base, note: 'Too few sky pixels in the annulus (star near the edge?).' };
  const sk = sigmaClip(vals, p.clipSigma ?? 3);
  const ap = apertureSum(img, x, y, p.r);
  const flux = ap.sum - ap.area * sk.median;
  const N = flux * p.gain, skyE = sk.median * p.gain, nb = sk.n;
  const noise2 = Math.max(N, 0) + ap.area * (1 + ap.area / nb) * (Math.max(skyE, 0) + p.dark * p.exptime + p.readNoise ** 2);
  const snr = N / Math.sqrt(noise2), t = p.exptime > 0 ? p.exptime : 1;
  const mag = flux > 0 ? p.zeroPoint - 2.5 * Math.log10(flux / t) : NaN;
  const saturated = ap.peak >= p.saturation, near = !saturated && ap.peak >= 0.85 * p.saturation;
  return { x, y, flux, fluxErr: Math.sqrt(noise2) / p.gain, snr, mag, magErr: flux > 0 ? 1.0857 / snr : NaN, sky: sk.median, skyStd: sk.std, nsky: nb, npix: ap.area, peak: ap.peak, saturated, nearSaturation: near, edge, ok: flux > 0 && Number.isFinite(snr) && ap.nbad === 0 && !edge,
    note: saturated ? 'Saturated: the peak pixel is at or above the saturation level, so the flux is too low.' : near ? 'Near saturation (peak above 85 % of the limit): the response may be nonlinear.' : edge ? 'The sky annulus runs off the image.' : ap.nbad ? 'Bad pixels (NaN) inside the aperture.' : flux <= 0 ? 'No flux above the sky.' : '', rawSum: ap.sum };
}

// ---------- centroid and FWHM ----------
/** Iterated, Gaussian-windowed centre of mass of the light above the local sky. Returns the new position and how far it moved. */
export function centroid(img: Img, x0: number, y0: number, opts: { box?: number; fwhm?: number; sky?: number; iterations?: number; maxShift?: number } = {}): { x: number; y: number; moved: number; ok: boolean } {
  const half = opts.box ?? 5, sig = (opts.fwhm ?? 4) / 2.3548, { w, h, data } = img, maxShift = opts.maxShift ?? half;
  let x = x0, y = y0;
  let sky = opts.sky;
  if (sky === undefined) sky = sigmaClip(annulusValues(img, x0, y0, half + 1, half + 5)).median;
  for (let it = 0; it < (opts.iterations ?? 12); it++) {
    let sw = 0, sx = 0, sy = 0;
    const i0 = Math.max(0, Math.round(x) - half), i1 = Math.min(w - 1, Math.round(x) + half), j0 = Math.max(0, Math.round(y) - half), j1 = Math.min(h - 1, Math.round(y) + half);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const v = data[j * w + i] - sky; if (!(v > 0)) continue;
      const g = Math.exp(-((i - x) ** 2 + (j - y) ** 2) / (2 * sig * sig * 2)); // window sigma = sqrt(2) x PSF sigma
      const wt = v * g; sw += wt; sx += wt * i; sy += wt * j;
    }
    if (!(sw > 0)) return { x: x0, y: y0, moved: 0, ok: false };
    const nx = sx / sw, ny = sy / sw, d = Math.hypot(nx - x, ny - y); x = nx; y = ny;
    if (d < 1e-3) break;
  }
  const moved = Math.hypot(x - x0, y - y0);
  return { x, y, moved, ok: moved <= maxShift };
}
/** FWHM from the curve of growth: twice the radius that holds half of the (background-subtracted) light within `rmax`. For a Gaussian, FWHM = 2 r50. */
export function fwhmFromGrowth(img: Img, x: number, y: number, sky: number, rmax: number): number {
  const step = 0.25, n = Math.ceil(rmax / step); let total = 0; const cum: number[] = [];
  for (let k = 1; k <= n; k++) { cum.push(apertureSum(img, x, y, k * step).sum - sky * Math.PI * (k * step) ** 2); }
  // Use the largest value as the total (curve of growth levels off), robust to a noisy tail.
  total = Math.max(...cum); if (!(total > 0)) return NaN;
  for (let k = 0; k < cum.length; k++) if (cum[k] >= total / 2) { const a = k ? cum[k - 1] : 0, f = (total / 2 - a) / (cum[k] - a || 1); return 2 * ((k + f) * step); }
  return NaN;
}

// ---------- detection ----------
export type Star = { x: number; y: number; peak: number; flux: number; fwhm: number };
function gaussSmooth(img: Img, sigma: number): Float32Array {
  const { w, h, data } = img, rad = Math.max(1, Math.ceil(3 * sigma)), k = new Float32Array(2 * rad + 1); let s = 0;
  for (let i = -rad; i <= rad; i++) { k[i + rad] = Math.exp(-(i * i) / (2 * sigma * sigma)); s += k[i + rad]; } for (let i = 0; i < k.length; i++) k[i] /= s;
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let a = 0; for (let d = -rad; d <= rad; d++) { const ii = Math.min(w - 1, Math.max(0, i + d)); a += k[d + rad] * data[j * w + ii]; } tmp[j * w + i] = a; }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let a = 0; for (let d = -rad; d <= rad; d++) { const jj = Math.min(h - 1, Math.max(0, j + d)); a += k[d + rad] * tmp[jj * w + i]; } out[j * w + i] = a; }
  return out;
}
/** Background on a coarse mesh of sigma-clipped medians, bilinearly interpolated. */
export function backgroundMesh(img: Img, mesh = 32): Float32Array {
  const { w, h, data } = img, nx = Math.max(1, Math.ceil(w / mesh)), ny = Math.max(1, Math.ceil(h / mesh)), grid = new Float64Array(nx * ny);
  for (let by = 0; by < ny; by++) for (let bx = 0; bx < nx; bx++) {
    const vals: number[] = [], step = Math.max(1, Math.floor(mesh / 16));
    for (let j = by * mesh; j < Math.min(h, (by + 1) * mesh); j += step) for (let i = bx * mesh; i < Math.min(w, (bx + 1) * mesh); i += step) { const v = data[j * w + i]; if (Number.isFinite(v)) vals.push(v); }
    grid[by * nx + bx] = vals.length ? sigmaClip(vals, 3, 5).median : 0;
  }
  const out = new Float32Array(w * h);
  for (let j = 0; j < h; j++) { const fy = Math.min(ny - 1, Math.max(0, (j + 0.5) / mesh - 0.5)), y0 = Math.floor(fy), y1 = Math.min(ny - 1, y0 + 1), ty = fy - y0;
    for (let i = 0; i < w; i++) { const fx = Math.min(nx - 1, Math.max(0, (i + 0.5) / mesh - 0.5)), x0 = Math.floor(fx), x1 = Math.min(nx - 1, x0 + 1), tx = fx - x0;
      out[j * w + i] = (1 - ty) * ((1 - tx) * grid[y0 * nx + x0] + tx * grid[y0 * nx + x1]) + ty * ((1 - tx) * grid[y1 * nx + x0] + tx * grid[y1 * nx + x1]); } }
  return out;
}
/** Find stars: background-subtract, smooth with a Gaussian matched to the FWHM, keep local maxima above nsigma noise, then centroid. */
export function detectStars(img: Img, opts: { nsigma?: number; fwhm?: number; saturation?: number; border?: number; maxStars?: number; measureFwhm?: boolean } = {}): Star[] {
  const { w, h } = img, nsig = opts.nsigma ?? 5, fwhm = opts.fwhm ?? 4, border = opts.border ?? Math.ceil(fwhm * 2), sat = opts.saturation ?? Infinity;
  const bg = backgroundMesh(img), sub: Img = { w, h, data: new Float32Array(w * h) };
  for (let i = 0; i < sub.data.length; i++) sub.data[i] = img.data[i] - bg[i];
  const sm = gaussSmooth(sub, fwhm / 2.3548);
  const sample: number[] = []; const st = Math.max(1, Math.floor(sm.length / 40000)); for (let i = 0; i < sm.length; i += st) sample.push(sm[i]);
  const noise = sigmaClip(sample, 3, 8).std, thr = nsig * noise, rad = Math.max(2, Math.round(fwhm));
  const cands: { i: number; j: number; v: number }[] = [];
  for (let j = border; j < h - border; j++) for (let i = border; i < w - border; i++) {
    const v = sm[j * w + i]; if (!(v > thr)) continue;
    let isMax = true;
    for (let dj = -rad; dj <= rad && isMax; dj++) for (let di = -rad; di <= rad; di++) { if ((di || dj) && sm[(j + dj) * w + i + di] > v) { isMax = false; break; } }
    if (isMax) cands.push({ i, j, v });
  }
  cands.sort((a, b) => b.v - a.v);
  const out: Star[] = [];
  for (const c of cands) {
    if (out.length >= (opts.maxStars ?? 60)) break;
    const sky = bg[c.j * w + c.i], cen = centroid(img, c.i, c.j, { box: Math.ceil(fwhm * 1.2), fwhm, sky, maxShift: fwhm });
    if (!cen.ok) continue;
    if (out.some((s) => Math.hypot(s.x - cen.x, s.y - cen.y) < fwhm * 1.5)) continue;
    const ap = apertureSum(img, cen.x, cen.y, fwhm * 1.5), peak = ap.peak;
    if (peak >= sat) continue;
    const fw = opts.measureFwhm === false ? NaN : fwhmFromGrowth(img, cen.x, cen.y, sky, fwhm * 3);
    out.push({ x: cen.x, y: cen.y, peak, flux: ap.sum - ap.area * sky, fwhm: fw });
  }
  return out;
}
/** Translation between two star lists: the offset (dx, dy) such that cur = ref + offset, by voting over all pairs. */
export function estimateShift(ref: { x: number; y: number }[], cur: { x: number; y: number }[], maxShift = 40): { dx: number; dy: number; n: number } | null {
  if (ref.length < 1 || cur.length < 1) return null;
  const bins = new Map<string, number>(), key = (a: number, b: number) => a + ',' + b;
  for (const a of ref) for (const b of cur) { const dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > maxShift || Math.abs(dy) > maxShift) continue; const k = key(Math.round(dx), Math.round(dy)); bins.set(k, (bins.get(k) ?? 0) + 1); }
  let best = '', bv = 0;
  for (const [k, v] of bins) { const [a, b] = k.split(',').map(Number); let s = 0; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s += bins.get(key(a + i, b + j)) ?? 0; if (s > bv) { bv = s; best = k; } }
  if (!best) return null;
  const [cx, cy] = best.split(',').map(Number); let sx = 0, sy = 0, n = 0;
  for (const a of ref) { let bd = 2.5, bb: { x: number; y: number } | null = null; for (const b of cur) { const d = Math.hypot(b.x - a.x - cx, b.y - a.y - cy); if (d < bd) { bd = d; bb = b; } } if (bb) { sx += bb.x - a.x; sy += bb.y - a.y; n++; } }
  return n ? { dx: sx / n, dy: sy / n, n } : null;
}

// ---------- time ----------
export function isoToJd(s: string): number {
  const m = s.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}):(\d{2}(?:\.\d+)?))?/);
  if (!m) return NaN;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0, m[6] ? 0 : 0) / 86400000 + 2440587.5 + (m[6] ? +m[6] / 86400 : 0);
}
export type HeaderLike = { get: (k: string) => string | undefined; num: (k: string) => number | undefined };
export type FrameInfo = { jd: number; timeSource: string; exptime?: number; gain?: number; rdnoise?: number; sat?: number; airmass?: number; filter?: string; object?: string; dateObs?: string };
/** Mid-exposure JD from the header: JD or MJD-OBS keys, else DATE-OBS (start of exposure, plus half the exposure time). */
export function frameInfo(h: HeaderLike, bitpix?: number, bzero?: number): FrameInfo {
  const exptime = h.num('EXPTIME') ?? h.num('EXPOSURE') ?? h.num('EXPTIM'), half = exptime ? exptime / 2 / 86400 : 0;
  let jd = NaN, src = 'none';
  const bj = h.num('BJD_TDB') ?? h.num('BJD'), j = h.num('JD'), j2 = h.num('JD-OBS'), mj = h.num('MJD-OBS'), mj2 = h.num('MJD');
  if (bj !== undefined) { jd = bj; src = 'BJD in header'; }
  else if (j !== undefined) { jd = j + half; src = 'JD in header (start) + half exposure'; }
  else if (j2 !== undefined) { jd = j2 + half; src = 'JD-OBS + half exposure'; }
  else if (mj !== undefined) { jd = mj + 2400000.5 + half; src = 'MJD-OBS + half exposure'; }
  else if (mj2 !== undefined) { jd = mj2 + 2400000.5 + half; src = 'MJD + half exposure'; }
  else {
    let d = h.get('DATE-OBS') ?? h.get('DATE_OBS') ?? ''; const t = h.get('TIME-OBS') ?? h.get('UT') ?? '';
    if (d && !/[T ]\d/.test(d) && t) d = d + 'T' + t;
    const v = d ? isoToJd(d) : NaN; if (Number.isFinite(v)) { jd = v + half; src = 'DATE-OBS (UTC) + half exposure'; }
  }
  let sat = h.num('SATURATE') ?? h.num('SATLEVEL') ?? h.num('MAXLIN');
  if (sat === undefined && bitpix === 16 && bzero === 32768) sat = 65535; else if (sat === undefined && bitpix === 8) sat = 255;
  return { jd, timeSource: src, exptime, gain: h.num('GAIN') ?? h.num('EGAIN') ?? h.num('CCDGAIN'), rdnoise: h.num('RDNOISE') ?? h.num('RON') ?? h.num('READNOIS'), sat, airmass: h.num('AIRMASS') ?? h.num('SECZ'), filter: h.get('FILTER'), object: h.get('OBJECT'), dateObs: h.get('DATE-OBS') };
}

// ---------- differential photometry ----------
export type FrameFluxes = { target: Measurement; comps: Measurement[] };
export type DiffPoint = { rel: number; relErr: number; dmag: number; dmagErr: number; compSum: number; compErr: number; ok: boolean };
/** Target flux divided by the summed flux of the comparison ensemble (as AstroImageJ does), with propagated errors. */
export function differential(f: FrameFluxes): DiffPoint {
  const bad = { rel: NaN, relErr: NaN, dmag: NaN, dmagErr: NaN, compSum: NaN, compErr: NaN, ok: false };
  if (!f.comps.length || !f.target.ok || f.comps.some((c) => !c.ok)) return bad;
  const S = f.comps.reduce((a, c) => a + c.flux, 0), eS = Math.sqrt(f.comps.reduce((a, c) => a + c.fluxErr ** 2, 0));
  if (!(S > 0) || !(f.target.flux > 0)) return bad;
  const rel = f.target.flux / S, relErr = rel * Math.hypot(f.target.fluxErr / f.target.flux, eS / S);
  return { rel, relErr, dmag: -2.5 * Math.log10(rel), dmagErr: 1.0857 * relErr / rel, compSum: S, compErr: eS, ok: true };
}
/** For each comparison star, the scatter of its flux divided by the sum of the others: a flat line means a steady star. */
export function checkStars(frames: FrameFluxes[]): { index: number; rms: number; expected: number }[] {
  const nc = frames[0]?.comps.length ?? 0; if (nc < 2) return [];
  const out: { index: number; rms: number; expected: number }[] = [];
  for (let c = 0; c < nc; c++) {
    const r: number[] = [], e: number[] = [];
    for (const f of frames) { if (f.comps.some((x) => !x.ok)) continue; const others = f.comps.filter((_, k) => k !== c); const S = others.reduce((a, x) => a + x.flux, 0); r.push(f.comps[c].flux / S); e.push((f.comps[c].fluxErr / f.comps[c].flux)); }
    if (r.length < 3) continue;
    const m = r.reduce((a, b) => a + b, 0) / r.length; out.push({ index: c, rms: Math.sqrt(r.reduce((a, b) => a + (b - m) ** 2, 0) / (r.length - 1)) / m, expected: e.reduce((a, b) => a + b, 0) / e.length });
  }
  return out;
}
/** Remove a polynomial trend (in x) from y, fitting only the points where `use` is true; the series is divided by it (order 0 only rescales to 1). */
export function detrend(x: number[], y: number[], order: number, use?: boolean[]): { y: number[]; coef: number[] } {
  const idx = x.map((_, i) => i).filter((i) => Number.isFinite(y[i]) && (!use || use[i]));
  const n = idx.length, m = order + 1; if (n <= m) return { y: y.slice(), coef: [] };
  const x0 = (Math.min(...idx.map((i) => x[i])) + Math.max(...idx.map((i) => x[i]))) / 2, sc = (Math.max(...idx.map((i) => x[i])) - Math.min(...idx.map((i) => x[i]))) / 2 || 1;
  const A: number[][] = Array.from({ length: m }, () => Array(m).fill(0)), b = Array(m).fill(0);
  for (const i of idx) { const t = (x[i] - x0) / sc; const pw = Array.from({ length: m }, (_, k) => t ** k); for (let a = 0; a < m; a++) { b[a] += pw[a] * y[i]; for (let c = 0; c < m; c++) A[a][c] += pw[a] * pw[c]; } }
  for (let c = 0; c < m; c++) { let p = c; for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]]; for (let r = c + 1; r < m; r++) { const f = A[r][c] / A[c][c]; for (let k = c; k < m; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; } }
  const coef = Array(m).fill(0); for (let r = m - 1; r >= 0; r--) { let s = b[r]; for (let k = r + 1; k < m; k++) s -= A[r][k] * coef[k]; coef[r] = s / A[r][r]; }
  return { y: y.map((v, i) => { const t = (x[i] - x0) / sc; let f = 0; for (let k = 0; k < m; k++) f += coef[k] * t ** k; return v / f; }), coef };
}

// ---------- synthetic data ----------
export function rng(seed: number) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let spare: number | null = null;
  const n = () => { if (spare !== null) { const v = spare; spare = null; return v; } let a = 0; while (a === 0) a = u(); const b = u(), r = Math.sqrt(-2 * Math.log(a)); spare = r * Math.sin(2 * Math.PI * b); return r * Math.cos(2 * Math.PI * b); };
  return { u, n };
}
function erf(x: number): number { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
/** Add a Gaussian star to an image in electrons... in the image's own units, integrating the Gaussian over each pixel (so the total flux is exact). */
export function addGaussianStar(img: Img, x0: number, y0: number, flux: number, fwhm: number) {
  const s = fwhm / 2.3548, R = Math.ceil(5 * s), { w, h, data } = img, c = 1 / (s * Math.SQRT2);
  for (let j = Math.max(0, Math.floor(y0) - R); j <= Math.min(h - 1, Math.floor(y0) + R); j++) {
    const fy = 0.5 * (erf((j + 0.5 - y0) * c) - erf((j - 0.5 - y0) * c));
    for (let i = Math.max(0, Math.floor(x0) - R); i <= Math.min(w - 1, Math.floor(x0) + R); i++) data[j * w + i] += flux * fy * 0.5 * (erf((i + 0.5 - x0) * c) - erf((i - 0.5 - x0) * c));
  }
}
export type DemoFrame = { img: Img; info: FrameInfo; header: Record<string, string | number>; truth: { x: number; y: number }[] };
/** A made-up observing run: 9 stars (the first dims by 2 % during a transit), shifting pointing, changing seeing and sky transparency. */
export function makeDemo(seed = 11, nFrames = 80, size = 192): { frames: DemoFrame[]; truth: { depth: number; tIngress: number; tEgress: number; stars: { x: number; y: number; flux: number }[]; gain: number; readNoise: number } } {
  const R = rng(seed), gain = 1.5, rn = 6, sky0 = 180, depth = 0.02;
  const stars = [{ x: 96.3, y: 101.7, flux: 70000 }, { x: 44.6, y: 63.2, flux: 61000 }, { x: 148.9, y: 130.4, flux: 52000 }, { x: 70.2, y: 150.8, flux: 36000 }, { x: 133.5, y: 52.1, flux: 28000 }, { x: 28.4, y: 142.9, flux: 18000 }, { x: 158.2, y: 85.7, flux: 12000 }, { x: 112.8, y: 22.3, flux: 9000 }, { x: 52.6, y: 108.1, flux: 7000 }];
  const t0 = Date.UTC(2026, 10, 14, 1, 30, 0) / 86400000 + 2440587.5, dt = 90 / 86400, tI = 0.42, tE = 0.62; let ox = 0, oy = 0;
  const frames: DemoFrame[] = [];
  for (let f = 0; f < nFrames; f++) {
    const ph = f / (nFrames - 1); ox += 0.25 + 0.35 * R.n(); oy += -0.12 + 0.35 * R.n(); const seeing = 3.6 * (1 + 0.12 * Math.sin(ph * 5) + 0.04 * R.n());
    const trans = 1 - 0.07 * ph * ph - (ph > 0.15 && ph < 0.22 ? 0.05 * Math.sin(((ph - 0.15) / 0.07) * Math.PI) : 0), am = 1.25 + 0.55 * ph;
    const e: Img = { w: size, h: size, data: new Float32Array(size * size) };
    for (let i = 0; i < e.data.length; i++) e.data[i] = sky0 + 14 * (((i % size) / size) - 0.5) * 2; // a faint gradient
    const pos = stars.map((s) => ({ x: s.x + ox, y: s.y + oy }));
    stars.forEach((s, k) => { let fl = s.flux * trans; if (k === 0) { const u = (ph - tI) / (tE - tI), edge = 0.08 / (tE - tI); fl *= 1 - depth * (u <= 0 || u >= 1 ? 0 : Math.min(1, u / edge, (1 - u) / edge)); } addGaussianStar(e, pos[k].x, pos[k].y, fl, seeing); });
    // noise: Poisson (as Gaussian) in electrons plus read noise, then back to ADU
    for (let i = 0; i < e.data.length; i++) { const el = Math.max(0, e.data[i]) * gain; e.data[i] = (el + Math.sqrt(el + rn * rn) * R.n()) / gain ; } // calibrated frames (bias and dark removed)
    const header = { 'DATE-OBS': new Date((t0 + f * dt - 2440587.5) * 86400000).toISOString().slice(0, 23), EXPTIME: 60, GAIN: gain, RDNOISE: rn, SATURATE: 60000, AIRMASS: +am.toFixed(3), FILTER: 'R', OBJECT: 'demo' } as Record<string, string | number>;
    const hl: HeaderLike = { get: (k) => (k in header ? String(header[k]) : undefined), num: (k) => (typeof header[k] === 'number' ? (header[k] as number) : undefined) };
    frames.push({ img: e, info: frameInfo(hl), header, truth: pos });
  }
  return { frames, truth: { depth, tIngress: tI, tEgress: tE, stars, gain, readNoise: rn } };
}
