// Scalar Fourier optics in plain TypeScript (no DOM): a complex field on an N by N grid, sources (plane, Gaussian, Laguerre-Gauss,
// Hermite-Gauss, image), elements (apertures, slits, gratings, lenses, axicon, spiral plate, Zernike aberrations, random phase screen,
// obstacle) and propagation by angular spectrum, Fresnel (transfer function, one FFT, two steps) and Fraunhofer, with sampling checks.
// References: Goodman, Introduction to Fourier Optics (2017); Voelz, Computational Fourier Optics (2011); Matsushima and Shimobaba (2009)
// Optics Express 17, 19662 (band-limited angular spectrum); Schmidt, Numerical Simulation of Optical Wave Propagation (2010).

export interface Field { n: number; dx: number; lambda: number; re: Float64Array; im: Float64Array }
export const newField = (n: number, dx: number, lambda: number): Field => ({ n, dx, lambda, re: new Float64Array(n * n), im: new Float64Array(n * n) });
export const cloneField = (f: Field): Field => ({ ...f, re: Float64Array.from(f.re), im: Float64Array.from(f.im) });
export const isPow2 = (n: number) => n >= 4 && (n & (n - 1)) === 0;

// ---------------------------------------------------------------- FFT
const twCache = new Map<number, { c: Float64Array; s: Float64Array; rev: Uint32Array }>();
function tables(n: number) {
  let t = twCache.get(n); if (t) return t;
  const c = new Float64Array(n / 2), s = new Float64Array(n / 2), rev = new Uint32Array(n);
  for (let i = 0; i < n / 2; i++) { c[i] = Math.cos((2 * Math.PI * i) / n); s[i] = Math.sin((2 * Math.PI * i) / n); }
  const bits = Math.log2(n); for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); rev[i] = r; }
  t = { c, s, rev }; twCache.set(n, t); return t;
}
/** In-place FFT of one line of length n at offset `o` (stride 1). Forward uses exp(-i...), inverse exp(+i...) without scaling. */
function fft1(re: Float64Array, im: Float64Array, o: number, n: number, inv: boolean) {
  const { c, s, rev } = tables(n);
  for (let i = 0; i < n; i++) { const j = rev[i]; if (j > i) { let t = re[o + i]; re[o + i] = re[o + j]; re[o + j] = t; t = im[o + i]; im[o + i] = im[o + j]; im[o + j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, step = n / len;
    for (let i = 0; i < n; i += len) for (let k = 0; k < half; k++) {
      const wr = c[k * step], wi = inv ? s[k * step] : -s[k * step], a = o + i + k, b = a + half;
      const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
}
function transpose(a: Float64Array, n: number) { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const t = a[i * n + j]; a[i * n + j] = a[j * n + i]; a[j * n + i] = t; } }
/** 2D FFT in place. inverse = true scales by 1/n^2. */
export function fft2(re: Float64Array, im: Float64Array, n: number, inverse = false) {
  for (let r = 0; r < n; r++) fft1(re, im, r * n, n, inverse);
  transpose(re, n); transpose(im, n);
  for (let r = 0; r < n; r++) fft1(re, im, r * n, n, inverse);
  transpose(re, n); transpose(im, n);
  if (inverse) { const k = 1 / (n * n); for (let i = 0; i < re.length; i++) { re[i] *= k; im[i] *= k; } }
}

// ---------------------------------------------------------------- random numbers
export function rng(seed: number) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() || 1e-300)) * Math.cos(2 * Math.PI * r());

// ---------------------------------------------------------------- sources
export type Source =
  | { type: 'plane'; amp?: number }
  | { type: 'gaussian'; w0: number; x?: number; y?: number }
  | { type: 'lg'; p: number; l: number; w0: number }
  | { type: 'hg'; m: number; n: number; w0: number }
  | { type: 'image'; data: Float32Array; as: 'amplitude' | 'phase'; size: number };       // size = grid size of data (square)
const fact = (n: number) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
function laguerre(p: number, a: number, x: number): number { // generalized Laguerre L_p^a(x)
  if (p === 0) return 1; let l0 = 1, l1 = 1 + a - x;
  for (let k = 2; k <= p; k++) { const l2 = ((2 * k - 1 + a - x) * l1 - (k - 1 + a) * l0) / k; l0 = l1; l1 = l2; } return l1;
}
function hermite(m: number, x: number): number { if (m === 0) return 1; let h0 = 1, h1 = 2 * x; for (let k = 2; k <= m; k++) { const h2 = 2 * x * h1 - 2 * (k - 1) * h0; h0 = h1; h1 = h2; } return h1; }
export function makeSource(n: number, dx: number, lambda: number, s: Source): Field {
  const f = newField(n, dx, lambda), c = n / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i - c) * dx, y = (j - c) * dx, o = j * n + i; let a = 0, ph = 0;
    if (s.type === 'plane') a = s.amp ?? 1;
    else if (s.type === 'gaussian') { const X = x - (s.x ?? 0), Y = y - (s.y ?? 0); a = Math.exp(-(X * X + Y * Y) / (s.w0 * s.w0)); }
    else if (s.type === 'lg') { const r2 = x * x + y * y, l = Math.abs(s.l), u = (2 * r2) / (s.w0 * s.w0); a = Math.pow(Math.sqrt(2 * r2) / s.w0, l) * laguerre(s.p, l, u) * Math.exp(-r2 / (s.w0 * s.w0)); ph = s.l * Math.atan2(y, x); }
    else if (s.type === 'hg') a = hermite(s.m, (Math.SQRT2 * x) / s.w0) * hermite(s.n, (Math.SQRT2 * y) / s.w0) * Math.exp(-(x * x + y * y) / (s.w0 * s.w0));
    else { const sz = s.size, ix = Math.min(sz - 1, Math.floor((i / n) * sz)), iy = Math.min(sz - 1, Math.floor((j / n) * sz)), v = s.data[iy * sz + ix]; if (s.as === 'amplitude') a = v; else { a = 1; ph = 2 * Math.PI * v; } }
    f.re[o] = a * Math.cos(ph); f.im[o] = a * Math.sin(ph);
  }
  if (s.type === 'lg' || s.type === 'hg') { let mx = 0; for (let i = 0; i < f.re.length; i++) mx = Math.max(mx, Math.hypot(f.re[i], f.im[i])); if (mx > 0) for (let i = 0; i < f.re.length; i++) { f.re[i] /= mx; f.im[i] /= mx; } }
  void fact;
  return f;
}

// ---------------------------------------------------------------- elements
export type Element =
  | { type: 'circ'; r: number; x?: number; y?: number }
  | { type: 'rect'; wx: number; wy: number; x?: number; y?: number }
  | { type: 'slit'; width: number; vertical?: boolean }
  | { type: 'grating'; pitch: number; duty?: number; kind: 'amplitude' | 'phase' | 'sine'; depth?: number; angle?: number }
  | { type: 'lens'; f: number; x?: number; y?: number }
  | { type: 'axicon'; alpha: number }
  | { type: 'spiral'; l: number }
  | { type: 'zernike'; j: number; c: number; r: number }
  | { type: 'screen'; r0: number; L0?: number; seed?: number }
  | { type: 'obstacle'; r: number; x?: number; y?: number }
  | { type: 'apodise'; w: number };
/** Noll index j (1 based) to radial order n and azimuthal order m (signed: cos for m >= 0 when j is even). */
export function nollToNM(j: number): { n: number; m: number } {
  let n = 0, k = j - 1; while (k > n) { n++; k -= n; }
  // k now runs 0..n inside radial order n; Noll ordering: m = |m| with parity rules
  const mAbs = n % 2 === 0 ? 2 * Math.floor((k + 1) / 2) : 2 * Math.floor(k / 2) + 1;
  return { n, m: j % 2 === 0 ? mAbs : -mAbs };
}
const radialPoly = (n: number, m: number, r: number) => { let s = 0; for (let k = 0; k <= (n - m) / 2; k++) s += ((k % 2 ? -1 : 1) * fact(n - k)) / (fact(k) * fact((n + m) / 2 - k) * fact((n - m) / 2 - k)) * Math.pow(r, n - 2 * k); return s; };
/** Noll-normalised Zernike polynomial (unit RMS over the unit disk). rho in [0, 1]. */
export function zernike(j: number, rho: number, theta: number): number {
  const { n, m } = nollToNM(j), am = Math.abs(m), R = radialPoly(n, am, rho), nrm = am === 0 ? Math.sqrt(n + 1) : Math.sqrt(2 * (n + 1));
  return m === 0 ? nrm * R : m > 0 ? nrm * R * Math.cos(am * theta) : nrm * R * Math.sin(am * theta);
}
export interface ApplyNote { warn?: string }
export function applyElement(f: Field, e: Element): ApplyNote {
  const { n, dx, re, im } = f, c = n / 2, k = (2 * Math.PI) / f.lambda; let note: ApplyNote = {};
  const mulPhase = (o: number, ph: number) => { const cr = Math.cos(ph), ci = Math.sin(ph), a = re[o], b = im[o]; re[o] = a * cr - b * ci; im[o] = a * ci + b * cr; };
  const scale = (o: number, t: number) => { re[o] *= t; im[o] *= t; };
  if (e.type === 'screen') {
    const rnd = rng(e.seed ?? 1), df = 1 / (n * dx), r0 = e.r0, L0 = e.L0 && e.L0 > 0 ? e.L0 : Infinity, sr = new Float64Array(n * n), si = new Float64Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const fx = (i < n / 2 ? i : i - n) * df, fy = (j < n / 2 ? j : j - n) * df, f2 = fx * fx + fy * fy, o = j * n + i;
      if (f2 === 0) continue;
      const psd = 0.023 * Math.pow(r0, -5 / 3) * Math.pow(f2 + (L0 === Infinity ? 0 : 1 / (L0 * L0)), -11 / 6), a = Math.sqrt(psd) * df;
      sr[o] = gauss(rnd) * a; si[o] = gauss(rnd) * a;
    }
    fft2(sr, si, n, true); const sc = n * n; // inverse above divided by n^2; the screen is the plain sum
    for (let o = 0; o < n * n; o++) mulPhase(o, sr[o] * sc);
    if (n * dx < 3 * r0) note = { warn: 'The window is only a few times r0, so the screen has little turbulence strength at low spatial frequencies (no sub-harmonics added).' };
    return note;
  }
  let maxFreq = 0; // local spatial frequency of an applied phase, to warn about undersampling
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i - c) * dx, y = (j - c) * dx, o = j * n + i;
    switch (e.type) {
      case 'circ': { const X = x - (e.x ?? 0), Y = y - (e.y ?? 0); if (X * X + Y * Y > e.r * e.r) scale(o, 0); break; }
      case 'obstacle': { const X = x - (e.x ?? 0), Y = y - (e.y ?? 0); if (X * X + Y * Y <= e.r * e.r) scale(o, 0); break; }
      case 'rect': { if (Math.abs(x - (e.x ?? 0)) > e.wx / 2 || Math.abs(y - (e.y ?? 0)) > e.wy / 2) scale(o, 0); break; }
      case 'slit': { if (Math.abs(e.vertical === false ? y : x) > e.width / 2) scale(o, 0); break; }
      case 'grating': {
        const ang = e.angle ?? 0, u = x * Math.cos(ang) + y * Math.sin(ang), ph = u / e.pitch - Math.floor(u / e.pitch), duty = e.duty ?? 0.5;
        if (e.kind === 'amplitude') { if (ph >= duty) scale(o, 0); }
        else if (e.kind === 'sine') scale(o, 0.5 * (1 + Math.cos((2 * Math.PI * u) / e.pitch)));
        else mulPhase(o, ph < duty ? e.depth ?? Math.PI : 0);
        break;
      }
      case 'lens': { const X = x - (e.x ?? 0), Y = y - (e.y ?? 0); mulPhase(o, (-k * (X * X + Y * Y)) / (2 * e.f)); break; }
      case 'axicon': { const r = Math.hypot(x, y); mulPhase(o, -k * e.alpha * r); break; }
      case 'spiral': mulPhase(o, e.l * Math.atan2(y, x)); break;
      case 'zernike': { const r = Math.hypot(x, y) / e.r; if (r <= 1) mulPhase(o, 2 * Math.PI * e.c * zernike(e.j, r, Math.atan2(y, x))); break; }
      case 'apodise': scale(o, Math.exp(-(x * x + y * y) / (e.w * e.w))); break;
    }
  }
  if (e.type === 'lens') { const R = (n * dx) / 2; maxFreq = R / (f.lambda * Math.abs(e.f)); }
  if (e.type === 'axicon') maxFreq = Math.abs(e.alpha) / f.lambda;
  if (maxFreq > 1 / (2 * dx)) note = { warn: `This element's phase changes faster than the grid can show (${(maxFreq * dx).toFixed(2)} cycles per pixel, limit 0.5). Make the window smaller, use more pixels, or a longer focal length. The result would be aliased.` };
  return note;
}

// ---------------------------------------------------------------- propagation
export type Method = 'as' | 'fresnel-tf' | 'fresnel-fft' | 'two-step' | 'fraunhofer';
export interface Propagate { type: 'propagate'; method: Method; z: number; bandlimit?: boolean; pitch?: number }
const power = (f: Field) => { let s = 0; for (let i = 0; i < f.re.length; i++) s += f.re[i] * f.re[i] + f.im[i] * f.im[i]; return s * f.dx * f.dx; };
export { power };
/** Distance at which the Fresnel transfer function stops being sampled well: N dx^2 / lambda. */
export const criticalDistance = (n: number, dx: number, lambda: number) => (n * dx * dx) / lambda;
const freq = (i: number, n: number, dx: number) => (i < n / 2 ? i : i - n) / (n * dx);

/** Angular spectrum or Fresnel transfer-function propagation by z (negative z propagates backwards). */
export function propagateTF(f: Field, z: number, method: 'as' | 'fresnel-tf', bandlimit = true) {
  const { n, dx, lambda } = f; fft2(f.re, f.im, n);
  const az = Math.abs(z), df = 1 / (n * dx), lim = bandlimit ? 1 / (lambda * Math.sqrt((2 * df * az) ** 2 + 1)) : Infinity, k = (2 * Math.PI) / lambda;
  for (let j = 0; j < n; j++) {
    const fy = freq(j, n, dx);
    for (let i = 0; i < n; i++) {
      const fx = freq(i, n, dx), o = j * n + i; let ph: number;
      if (method === 'as') { const q = 1 / (lambda * lambda) - fx * fx - fy * fy; if (q <= 0 || Math.abs(fx) > lim || Math.abs(fy) > lim) { f.re[o] = 0; f.im[o] = 0; continue; } ph = 2 * Math.PI * z * Math.sqrt(q); }
      else { if (Math.abs(fx) > lim || Math.abs(fy) > lim) { f.re[o] = 0; f.im[o] = 0; continue; } ph = k * z - Math.PI * lambda * z * (fx * fx + fy * fy); }
      const cr = Math.cos(ph), ci = Math.sin(ph), a = f.re[o], b = f.im[o]; f.re[o] = a * cr - b * ci; f.im[o] = a * ci + b * cr;
    }
  }
  fft2(f.re, f.im, n, true);
}
/** Single-FFT Fresnel (or Fraunhofer with chirps = false). The grid pitch changes to lambda z / (N dx). Returns the new field. */
export function propagateFFT(f: Field, z: number, chirps = true): Field {
  const { n, dx, lambda } = f, c = n / 2, az = Math.abs(z), dx2 = (lambda * az) / (n * dx), re = Float64Array.from(f.re), im = Float64Array.from(f.im);
  const sgn = z >= 0 ? 1 : -1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const o = j * n + i, x = (i - c) * dx, y = (j - c) * dx; let ph = chirps ? (sgn * Math.PI * (x * x + y * y)) / (lambda * az) : 0;
    if ((i + j) & 1) ph += Math.PI; const cr = Math.cos(ph), ci = Math.sin(ph), a = re[o], b = im[o]; re[o] = a * cr - b * ci; im[o] = a * ci + b * cr;
  }
  fft2(re, im, n, sgn < 0); if (sgn < 0) { const s = n * n; for (let i = 0; i < re.length; i++) { re[i] *= s; im[i] *= s; } }
  const out = newField(n, dx2, lambda), k = (2 * Math.PI) / lambda, amp = (dx * dx) / (lambda * az);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const o = j * n + i, x = (i - c) * dx2, y = (j - c) * dx2; let ph = (chirps ? (sgn * Math.PI * (x * x + y * y)) / (lambda * az) : 0) + sgn * (k * az - Math.PI / 2);
    if ((i + j) & 1) ph += Math.PI; const cr = Math.cos(ph), ci = Math.sin(ph), a = re[o] * amp, b = im[o] * amp; out.re[o] = a * cr - b * ci; out.im[o] = a * ci + b * cr;
  }
  return out;
}
export interface PropResult { field: Field; warnings: string[] }
export function propagate(f: Field, p: Propagate): PropResult {
  const warnings: string[] = [], { n, dx, lambda } = f, az = Math.abs(p.z), zc = criticalDistance(n, dx, lambda);
  if (!(az > 0)) return { field: f, warnings: ['Distance 0: nothing to propagate.'] };
  let field = f;
  if (p.method === 'as' || p.method === 'fresnel-tf') {
    field = cloneField(f); propagateTF(field, p.z, p.method, p.bandlimit !== false);
    if (p.method === 'fresnel-tf' && az > zc * 1.05) warnings.push(`The transfer function is undersampled at this distance (${(az / zc).toFixed(1)} times N dx²/λ = ${zc.toPrecision(3)} m). Use Fresnel (one FFT) or the angular spectrum with band limit, or enlarge the window.`);
    if (p.method === 'as' && az > 4 * zc && p.bandlimit === false) warnings.push('Without the band limit the angular spectrum picks up ringing at this distance. Tick "band limit".');
    if (p.method === 'as' && az > zc * 8) warnings.push(`The band limit now cuts the field to a fraction of its frequencies (distance ${(az / zc).toFixed(1)} times N dx²/λ): fine detail is lost. Use Fresnel (one FFT).`);
  } else if (p.method === 'fresnel-fft' || p.method === 'fraunhofer') {
    field = propagateFFT(f, p.z, p.method === 'fresnel-fft');
    if (p.method === 'fresnel-fft' && az < zc * 0.95) warnings.push(`One-FFT Fresnel is meant for distances beyond N dx²/λ = ${zc.toPrecision(3)} m; closer than that the input chirp is undersampled. Use the angular spectrum.`);
    if (p.method === 'fraunhofer') { const zf = (n * dx / 2) ** 2 / lambda; if (az < 10 * zf) warnings.push(`The far-field approximation needs a distance much larger than the aperture size squared over λ (D²/λ about ${zf.toPrecision(3)} m for this window, but use your actual aperture); closer, use Fresnel.`); }
  } else {
    // two-step: first an exact Fresnel (transfer function) step by z1, then a one-FFT step by z2 so that the output pitch is p.pitch
    const want = p.pitch && p.pitch > 0 ? p.pitch : dx, z2 = Math.min(az, (want * n * dx) / lambda), z1 = az - z2, sg = p.z >= 0 ? 1 : -1;
    field = cloneField(f);
    if (z1 > 0) { if (z1 > zc * 1.05) warnings.push('The first step of the two-step method is beyond N dx²/λ; its transfer function is undersampled. Use a larger output pitch (smaller window zoom) or a larger window.'); propagateTF(field, sg * z1, 'fresnel-tf', true); }
    field = propagateFFT(field, sg * z2, true);
    if (Math.abs(field.dx - want) > 1e-3 * want) warnings.push(`The requested output pitch ${(want * 1e6).toPrecision(3)} µm is larger than a single FFT step allows; the output pitch is ${(field.dx * 1e6).toPrecision(3)} µm.`);
  }
  const e = edgeFraction(field); if (e > 1e-3) warnings.push(`${(e * 100).toPrecision(2)} percent of the power sits in the outer 5 percent frame of the window: the field is reaching the edge and wraps around. Use a larger window or a smaller distance.`);
  return { field, warnings };
}
/** Fraction of the power in the outer frame (5 percent of the width). */
export function edgeFraction(f: Field): number {
  const n = f.n, w = Math.max(1, Math.floor(0.05 * n)); let edge = 0, tot = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = f.re[j * n + i] ** 2 + f.im[j * n + i] ** 2; tot += p; if (i < w || j < w || i >= n - w || j >= n - w) edge += p; }
  return tot > 0 ? edge / tot : 0;
}
/** Share of lit pixels whose phase jumps by more than 0.9 pi between neighbours (phase undersampling). */
export function phaseJumpFraction(f: Field): number {
  const n = f.n; let mx = 0; for (let i = 0; i < f.re.length; i++) mx = Math.max(mx, f.re[i] ** 2 + f.im[i] ** 2); const thr = mx * 1e-4; let bad = 0, lit = 0;
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const o = j * n + i, p = f.re[o] ** 2 + f.im[o] ** 2; if (p < thr) continue; lit++;
    for (const d of [1, n]) { const a = f.re[o], b = f.im[o], c = f.re[o + d], e = f.im[o + d]; const dp = Math.atan2(b * c - a * e, a * c + b * e); if (Math.abs(dp) > 0.9 * Math.PI) { bad++; break; } }
  }
  return lit ? bad / lit : 0;
}

// ---------------------------------------------------------------- pipeline
export type Step = Element | Propagate;
export interface RunOut { field: Field; warnings: string[]; powers: number[]; labels: string[] }
export function stepLabel(s: Step): string {
  switch (s.type) {
    case 'propagate': return `propagate ${s.method} ${+(s.z * 1000).toPrecision(4)} mm`;
    case 'circ': return `circular aperture r = ${+(s.r * 1000).toPrecision(3)} mm`;
    case 'rect': return 'rectangular aperture'; case 'slit': return `slit ${+(s.width * 1e6).toPrecision(3)} µm`;
    case 'grating': return 'grating'; case 'lens': return `lens f = ${+(s.f * 1000).toPrecision(4)} mm`; case 'axicon': return 'axicon'; case 'spiral': return `spiral phase plate l = ${s.l}`;
    case 'zernike': return `Zernike ${s.j}`; case 'screen': return 'phase screen'; case 'obstacle': return 'opaque disk'; case 'apodise': return 'Gaussian apodiser';
  }
}
export function runPipeline(n: number, window: number, lambda: number, source: Source, steps: Step[], upto = steps.length): RunOut | string {
  if (!isPow2(n) || n > 2048) return 'The grid size must be a power of two (64, 128, 256, 512, 1024).';
  if (!(window > 0) || !(lambda > 0)) return 'Window size and wavelength must be above 0.';
  let field = makeSource(n, window / n, lambda, source); const warnings: string[] = [], powers = [power(field)], labels: string[] = ['source'];
  for (let i = 0; i < Math.min(upto, steps.length); i++) {
    const s = steps[i]; let note: string[] = [];
    if (s.type === 'propagate') { const r = propagate(field, s); field = r.field; note = r.warnings; }
    else { const a = applyElement(field, s); if (a.warn) note = [a.warn]; }
    if (s.type !== 'propagate' && s.type !== 'screen') { /* phase check only for phase-like elements applied to lit pixels */ }
    for (const w of note) warnings.push(`Step ${i + 1} (${stepLabel(s)}): ${w}`);
    powers.push(power(field)); labels.push(stepLabel(s));
  }
  return { field, warnings, powers, labels };
}

// ---------------------------------------------------------------- measurements
export const intensity = (f: Field): Float64Array => { const o = new Float64Array(f.re.length); for (let i = 0; i < o.length; i++) o[i] = f.re[i] * f.re[i] + f.im[i] * f.im[i]; return o; };
export const phaseOf = (f: Field): Float64Array => { const o = new Float64Array(f.re.length); for (let i = 0; i < o.length; i++) o[i] = Math.atan2(f.im[i], f.re[i]); return o; };
/** Second-moment beam widths (D4 sigma radius w = 2 sigma) and centroid of an intensity image. */
export function moments(I: Float64Array, n: number, dx: number) {
  let s = 0, mx = 0, my = 0; const c = n / 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = I[j * n + i]; s += v; mx += v * (i - c); my += v * (j - c); }
  if (!(s > 0)) return { x: 0, y: 0, wx: NaN, wy: NaN, power: 0 }; mx /= s; my /= s; let sx = 0, sy = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = I[j * n + i]; sx += v * (i - c - mx) ** 2; sy += v * (j - c - my) ** 2; }
  return { x: mx * dx, y: my * dx, wx: 2 * Math.sqrt(sx / s) * dx, wy: 2 * Math.sqrt(sy / s) * dx, power: s * dx * dx };
}
/** Intensity along x through row index j (or along y through column i). */
export function section(I: Float64Array, n: number, dx: number, axis: 'x' | 'y', index: number) {
  const x: number[] = [], v: number[] = []; for (let k = 0; k < n; k++) { x.push((k - n / 2) * dx); v.push(axis === 'x' ? I[index * n + k] : I[k * n + index]); } return { x, v };
}
/** Peak position (pixel indices) of an image. */
export function peak(I: Float64Array, n: number) { let b = -1, bi = 0; for (let i = 0; i < I.length; i++) if (I[i] > b) { b = I[i]; bi = i; } return { i: bi % n, j: Math.floor(bi / n), value: b }; }

/** Side view: intensity along the row y = 0 (or the maximum over y) of the field propagated to many distances by the angular spectrum. */
export function zScan(f: Field, z0: number, z1: number, steps: number, mode: 'slice' | 'max' = 'slice') {
  const n = f.n, spec = cloneField(f); fft2(spec.re, spec.im, n);
  const out = new Float32Array(steps * n), zs: number[] = [], k = n / 2, df = 1 / (n * f.dx), lambda = f.lambda;
  const tmp = newField(n, f.dx, lambda);
  for (let s = 0; s < steps; s++) {
    const z = steps === 1 ? z0 : z0 + ((z1 - z0) * s) / (steps - 1); zs.push(z); const az = Math.abs(z), lim = 1 / (lambda * Math.sqrt((2 * df * az) ** 2 + 1));
    for (let j = 0; j < n; j++) { const fy = freq(j, n, f.dx); for (let i = 0; i < n; i++) { const fx = freq(i, n, f.dx), o = j * n + i, q = 1 / (lambda * lambda) - fx * fx - fy * fy;
      if (q <= 0 || Math.abs(fx) > lim || Math.abs(fy) > lim) { tmp.re[o] = 0; tmp.im[o] = 0; continue; } const ph = 2 * Math.PI * z * Math.sqrt(q), cr = Math.cos(ph), ci = Math.sin(ph); tmp.re[o] = spec.re[o] * cr - spec.im[o] * ci; tmp.im[o] = spec.re[o] * ci + spec.im[o] * cr; } }
    fft2(tmp.re, tmp.im, n, true);
    for (let i = 0; i < n; i++) { if (mode === 'slice') out[s * n + i] = tmp.re[k * n + i] ** 2 + tmp.im[k * n + i] ** 2; else { let m = 0; for (let j = 0; j < n; j++) m = Math.max(m, tmp.re[j * n + i] ** 2 + tmp.im[j * n + i] ** 2); out[s * n + i] = m; } }
  }
  return { z: zs, data: out, n, dx: f.dx };
}

/** Point spread function (intensity of the Fourier transform of the pupil field) normalised so the sum is 1. */
export function psf(pupil: Field): { I: Float64Array; n: number } {
  const n = pupil.n, re = Float64Array.from(pupil.re), im = Float64Array.from(pupil.im); fft2(re, im, n);
  const I = new Float64Array(n * n); let s = 0; for (let i = 0; i < I.length; i++) { I[i] = re[i] * re[i] + im[i] * im[i]; s += I[i]; }
  for (let i = 0; i < I.length; i++) I[i] /= s; return { I, n };
}
/** Strehl ratio of a pupil field: on-axis intensity relative to the same amplitudes with flat phase: |sum E|^2 / (sum |E|)^2. */
export function strehl(pupil: Field): number {
  let sr = 0, si = 0, sa = 0; for (let i = 0; i < pupil.re.length; i++) { sr += pupil.re[i]; si += pupil.im[i]; sa += Math.hypot(pupil.re[i], pupil.im[i]); }
  return sa > 0 ? (sr * sr + si * si) / (sa * sa) : NaN;
}
/** MTF along the x frequency axis from a PSF (FFT of the PSF), normalised to 1 at zero; frequency in cycles per pixel of the PSF grid (index / N). */
export function mtfX(P: Float64Array, n: number): { k: number[]; m: number[] } {
  const re = Float64Array.from(P), im = new Float64Array(n * n); fft2(re, im, n); const d = Math.hypot(re[0], im[0]) || 1, k: number[] = [], m: number[] = [];
  for (let i = 0; i < n / 2; i++) { k.push(i); m.push(Math.hypot(re[i], im[i]) / d); } return { k, m };
}
/** Encircled energy: cumulative share of the power inside radius r (pixels around the centroid or peak), sampled every `step` pixels. */
export function encircled(I: Float64Array, n: number, around: 'centroid' | 'peak' = 'centroid') {
  let cx: number, cy: number; if (around === 'peak') { const p = peak(I, n); cx = p.i; cy = p.j; } else { const m = moments(I, n, 1); cx = m.x + n / 2; cy = m.y + n / 2; }
  const rmax = Math.floor(n / 2), bins = new Float64Array(rmax + 2); let tot = 0, wrap = around === 'peak';
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = I[j * n + i]; tot += v; let ddx = Math.abs(i - cx), ddy = Math.abs(j - cy); if (wrap) { ddx = Math.min(ddx, n - ddx); ddy = Math.min(ddy, n - ddy); } const r = Math.hypot(ddx, ddy); if (r <= rmax) bins[Math.floor(r)] += v * (1 - (r - Math.floor(r))), bins[Math.floor(r) + 1] += v * (r - Math.floor(r)); else bins[rmax + 1] += v; }
  const r: number[] = [], ee: number[] = []; let acc = 0; for (let b = 0; b <= rmax; b++) { acc += bins[b]; r.push(b + 0.5); ee.push(tot ? acc / tot : 0); } return { r, ee };
}
/** Radius where the encircled-energy curve reaches a fraction (linear interpolation), in pixels. */
export function radiusAt(r: number[], ee: number[], frac: number): number { for (let i = 1; i < ee.length; i++) if (ee[i] >= frac) return r[i - 1] + ((frac - ee[i - 1]) / (ee[i] - ee[i - 1])) * (r[i] - r[i - 1]); return NaN; }

/** M² from the second-moment widths at several distances: fit w(z)² = a + b z + c z² and M² = pi w0 theta / lambda (ISO 11146). */
export function m2Fit(f: Field, zspan: number, count = 11) {
  const zs: number[] = [], wx: number[] = [], wy: number[] = [];
  for (let s = 0; s < count; s++) { const z = -zspan + (2 * zspan * s) / (count - 1), g = cloneField(f); if (Math.abs(z) > 0) propagateTF(g, z, 'as', true); const m = moments(intensity(g), g.n, g.dx); zs.push(z); wx.push(m.wx); wy.push(m.wy); }
  const fit = (w: number[]) => {
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], B = [0, 0, 0]; for (let i = 0; i < zs.length; i++) { const v = [1, zs[i], zs[i] * zs[i]], y = w[i] * w[i]; for (let a = 0; a < 3; a++) { B[a] += v[a] * y; for (let b = 0; b < 3; b++) A[a][b] += v[a] * v[b]; } }
    // solve 3x3 by Gaussian elimination with scaling
    const sc = [1, zspan, zspan * zspan]; const M = A.map((r, a) => r.map((v, b) => v / (sc[a] * sc[b]))), R = B.map((v, a) => v / sc[a]);
    for (let p = 0; p < 3; p++) { let m = p; for (let r = p + 1; r < 3; r++) if (Math.abs(M[r][p]) > Math.abs(M[m][p])) m = r; [M[p], M[m]] = [M[m], M[p]]; [R[p], R[m]] = [R[m], R[p]]; for (let r = p + 1; r < 3; r++) { const q = M[r][p] / M[p][p]; for (let c = p; c < 3; c++) M[r][c] -= q * M[p][c]; R[r] -= q * R[p]; } }
    const x = [0, 0, 0]; for (let p = 2; p >= 0; p--) { let s = R[p]; for (let c = p + 1; c < 3; c++) s -= M[p][c] * x[c]; x[p] = s / M[p][p]; }
    const a = x[0] / sc[0], b = x[1] / sc[1], c = x[2] / sc[2], d = a * c - (b * b) / 4;
    if (!(c > 0) || !(d > 0)) return { m2: NaN, w0: NaN, z0: NaN, theta: NaN };
    const w0 = Math.sqrt(a - (b * b) / (4 * c)), theta = Math.sqrt(c); return { m2: (Math.PI * w0 * theta) / f.lambda, w0, z0: -b / (2 * c), theta };
  };
  return { z: zs, wx, wy, x: fit(wx), y: fit(wy) };
}

/** Phase structure function D(r) = <(phi(x + r) - phi(x))^2> of unit-amplitude fields at a lag in pixels (differences taken from the field ratio, so they do not wrap). */
export function phaseStructure(fields: Field[], lag: number): number {
  let s = 0, c = 0; for (const f of fields) { const n = f.n; for (let j = 0; j < n; j++) for (let i = 0; i + lag < n; i++) { const o = j * n + i, p = o + lag, d = Math.atan2(f.im[p] * f.re[o] - f.re[p] * f.im[o], f.re[p] * f.re[o] + f.im[p] * f.im[o]); s += d * d; c++; } } return s / c;
}

// ---------------------------------------------------------------- display helpers
/** Intensity image bytes (0..255) with an optional gamma and log scale. */
export function toGrey(I: Float64Array, mode: 'linear' | 'sqrt' | 'log' = 'linear', max?: number): Uint8ClampedArray {
  let m = max ?? 0; if (!max) for (let i = 0; i < I.length; i++) if (I[i] > m) m = I[i]; const o = new Uint8ClampedArray(I.length); if (!(m > 0)) return o;
  for (let i = 0; i < I.length; i++) { const v = I[i] / m; o[i] = 255 * (mode === 'linear' ? v : mode === 'sqrt' ? Math.sqrt(v) : Math.max(0, 1 + Math.log10(Math.max(v, 1e-6)) / 4)); }
  return o;
}
/** Zernike name for a Noll index (first 15). */
export const ZERNIKE_NAMES: Record<number, string> = { 1: 'piston', 2: 'tilt x', 3: 'tilt y', 4: 'defocus', 5: 'astigmatism 45°', 6: 'astigmatism 0°', 7: 'coma y', 8: 'coma x', 9: 'trefoil y', 10: 'trefoil x', 11: 'spherical aberration', 12: 'secondary astigmatism', 13: 'secondary astigmatism', 14: 'tetrafoil', 15: 'tetrafoil' };
