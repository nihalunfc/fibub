// NMR processor: 1D FID processing in plain TypeScript (no DOM). Readers for JCAMP-DX NTUPLES FIDs, two or three
// column text and Bruker fid + acqus; exponential and Gaussian apodisation, zero filling, FFT, phase correction
// (manual, ACME and negative-area), polynomial baseline, referencing, peak picking and integration.
// FFT is a plain radix-2 transform; ACME follows Chen et al., J. Magn. Reson. 158 (2002) 164.
import { decodeXyData } from './spectrum-viewer.ts';

export type Fid = { re: number[]; im: number[]; sf: number; sw: number; carrier: number; title: string; flip: boolean; grpdly: number; warnings: string[] };

const L = (s: string) => s.toUpperCase().replace(/[\s_\-]/g, '');

/** JCAMP-DX NTUPLES (or a pair of XYDATA pages) holding a real and an imaginary FID. */
export function parseJcampFid(text: string): Fid {
  const lines = text.split(/\r?\n/);
  const hdr = new Map<string, string>();
  const pages: { kind: string; lines: string[] }[] = [];
  let cur: { kind: string; lines: string[] } | null = null;
  for (const raw of lines) {
    const l = raw.trim();
    const m = /^##\s*([^=]+?)\s*=\s*(.*)$/.exec(l);
    if (m) {
      const key = L(m[1]), val = m[2].replace(/\$\$.*$/, '').trim();
      if (key === 'DATATABLE' || key === 'XYDATA') { const k = /\(X\+\+\(\s*([A-Z])\s*\.\.\s*[A-Z]\s*\)\)/i.exec(val); cur = { kind: k ? k[1].toUpperCase() : '?', lines: [] }; pages.push(cur); continue; }
      cur = null;
      if (!hdr.has(key)) hdr.set(key, val);
      else if (key === 'FACTOR' || key === 'SYMBOL' || key === 'FIRST' || key === 'LAST') hdr.set(key + '#' + hdr.size, val);
      continue;
    }
    if (cur && l && !l.startsWith('$$')) cur.lines.push(l);
  }
  const w: string[] = [];
  const symbols = (hdr.get('SYMBOL') ?? '').split(/[,\s]+/).filter(Boolean).map((s) => s.replace(/[^A-Za-z]/g, '').toUpperCase());
  const factors = (hdr.get('FACTOR') ?? '').split(/[,\s]+/).map(Number);
  const firsts = (hdr.get('FIRST') ?? '').split(/[,\s]+/).map(Number), lasts = (hdr.get('LAST') ?? '').split(/[,\s]+/).map(Number);
  const dims = (hdr.get('VARDIM') ?? hdr.get('VAR_DIM') ?? '').split(/[,\s]+/).map(Number);
  const fac = (sym: string) => { const i = symbols.indexOf(sym); const f = i >= 0 ? factors[i] : 1; return Number.isFinite(f) && f !== 0 ? f : 1; };
  const pR = pages.find((p) => p.kind === 'R'), pI = pages.find((p) => p.kind === 'I');
  if (!pR || !pI) throw new Error('This JCAMP-DX file has no real and imaginary data tables (X++(R..R) and X++(I..I)). Is it a processed spectrum? Open it in the Spectrum viewer instead.');
  const fR = fac('R'), fI = fac('I');
  const re = decodeXyData(pR.lines).y.map((v) => v * fR), im = decodeXyData(pI.lines).y.map((v) => v * fI);
  const n = Math.min(re.length, im.length);
  if (re.length !== im.length) w.push(`The real part has ${re.length} points and the imaginary part ${im.length}; the shorter length is used.`);
  re.length = n; im.length = n;
  const xi = symbols.indexOf('X');
  const t0 = xi >= 0 ? firsts[xi] : NaN, t1 = xi >= 0 ? lasts[xi] : NaN;
  let sw = NaN;
  const raw = (k: string) => { for (const [a, b] of hdr) if (a.endsWith(k)) return Number(b.split(/[,\s]+/)[0]); return NaN; };
  sw = raw('SWH'); if (!(sw > 0)) { const swp = raw('SW'); if (swp > 0) sw = swp; }
  if (!(sw > 0) && Number.isFinite(t0) && Number.isFinite(t1) && t1 !== t0 && n > 1) { const dw = Math.abs(t1 - t0) / ((dims[xi] || n) - 1); sw = 1 / dw; w.push('The sweep width was worked out from the time axis of the file; check it.'); }
  let sf = Number(hdr.get('.OBSERVEFREQUENCY') ?? hdr.get('OBSERVEFREQUENCY'));
  if (!(sf > 0)) sf = raw('SFO1');
  if (!(sf > 0)) { sf = 400; w.push('The file gives no spectrometer frequency; 400 MHz is assumed. Change it before you read the ppm axis.'); }
  if (!(sw > 0)) { sw = 8000; w.push('The file gives no sweep width; 8000 Hz is assumed. Change it before you read the ppm axis.'); }
  const o1 = raw('O1'), carrier = Number.isFinite(o1) ? o1 / sf : NaN;
  return { re, im, sf, sw, carrier: Number.isFinite(carrier) ? carrier : 4.7, title: hdr.get('TITLE') ?? 'FID', flip: false, grpdly: 0, warnings: w };
}

/** Two columns (real, imaginary) or three (time, real, imaginary). Header lines are skipped. */
export function parseFidColumns(text: string): { re: number[]; im: number[] } {
  const re: number[] = [], im: number[] = []; let cols = 0;
  for (const raw of text.split(/\r?\n/)) {
    const t = raw.trim(); if (!t || /^[#;%]/.test(t)) continue;
    const p = t.split(/[\s,;\t]+/).map(Number);
    if (p.some((v) => !Number.isFinite(v))) { if (re.length) throw new Error(`Cannot read the line "${t.slice(0, 40)}".`); continue; }
    if (!cols) cols = p.length >= 3 ? 3 : p.length;
    if (cols < 2) throw new Error('A FID needs two columns: real and imaginary.');
    const k = cols === 3 ? 1 : 0; re.push(p[k]); im.push(p[k + 1]);
  }
  if (re.length < 4) throw new Error('Found fewer than 4 data lines. Paste or open two columns: real and imaginary.');
  return { re, im };
}

/** Bruker acqus text: the values this tool needs. */
export function parseAcqus(text: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const m of text.matchAll(/##\$([A-Za-z0-9_]+)=\s*([-+0-9.eE]+)\s*(?:$|\n)/gm)) out[m[1]] = Number(m[2]);
  return out;
}

/** Bruker fid (32-bit integers, or doubles when DTYPA = 2) with its acqus file. */
export function parseBrukerFid(buf: ArrayBuffer, acqus: string): Fid {
  const a = parseAcqus(acqus), w: string[] = [];
  const le = a.BYTORDA === 1 ? false : true, dbl = a.DTYPA === 2, size = dbl ? 8 : 4;
  const dv = new DataView(buf), total = Math.floor(buf.byteLength / size);
  let td = Number.isFinite(a.TD) ? a.TD : total;
  if (td > total) { w.push(`The acqus file says ${td} points but the fid holds ${total}.`); td = total; }
  const n = Math.floor(td / 2), re: number[] = [], im: number[] = [];
  for (let i = 0; i < n; i++) {
    const g = (k: number) => (dbl ? dv.getFloat64(k * 8, le) : dv.getInt32(k * 4, le));
    re.push(g(2 * i)); im.push(g(2 * i + 1));
  }
  const sf = a.SFO1 > 0 ? a.SFO1 : 400, sw = a.SW_h > 0 ? a.SW_h : 8000;
  if (!(a.SFO1 > 0)) w.push('No SFO1 in the acqus file; 400 MHz is assumed.');
  if (!(a.SW_h > 0)) w.push('No SW_h in the acqus file; 8000 Hz is assumed.');
  const bf = a.BF1 > 0 ? a.BF1 : sf;
  return { re, im, sf, sw, carrier: a.O1 !== undefined ? a.O1 / bf : 4.7, title: 'Bruker fid', flip: true, grpdly: a.GRPDLY > 0 ? a.GRPDLY : 0, warnings: w };
}

/** In-place radix-2 complex FFT (forward, e^{-i...}); length must be a power of two. */
export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len, wr = Math.cos(ang), wi = Math.sin(ang), half = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < half; k++) {
        const a = i + k, b = a + half, tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

export const nextPow2 = (n: number) => { let s = 1; while (s < n) s <<= 1; return s; };

export type Apod = { lb: number; gw: number };
/** Window value at time t (s): exp(-pi LB t) times a Gaussian whose FWHM in the spectrum is GW Hz. */
export const windowAt = (t: number, o: Apod) => Math.exp(-Math.PI * o.lb * t - ((Math.PI * o.gw * t) ** 2) / (4 * Math.LN2));

export type Spec = { re: Float64Array; im: Float64Array; sf: number; sw: number; n: number };
/**
 * FID -> complex spectrum. Time runs 0, 1/sw, ...; the first point is halved (so a flat baseline stays flat);
 * the spectrum is shifted so index k is at frequency (k - n/2) sw / n from the carrier, rising with k.
 */
export function transform(f: { re: number[]; im: number[]; sf: number; sw: number; flip?: boolean }, a: Apod, zf: number, points = 0): Spec {
  const m = points > 0 ? Math.min(points, f.re.length) : f.re.length, size = nextPow2(Math.max(2, Math.round(m * Math.max(1, zf))));
  const re = new Float64Array(size), im = new Float64Array(size), dt = 1 / f.sw, s = f.flip ? -1 : 1;
  for (let i = 0; i < m && i < size; i++) { const w = windowAt(i * dt, a) * (i === 0 ? 0.5 : 1); re[i] = f.re[i] * w; im[i] = s * f.im[i] * w; }
  fft(re, im);
  const h = size >> 1, r2 = new Float64Array(size), i2 = new Float64Array(size);
  for (let k = 0; k < size; k++) { const j = (k + h) % size; r2[k] = re[j]; i2[k] = im[j]; }
  return { re: r2, im: i2, sf: f.sf, sw: f.sw, n: size };
}

/** Frequency of index k from the carrier, in Hz. */
export const hzAt = (S: { n: number; sw: number }, k: number) => ((k - S.n / 2) * S.sw) / S.n;

/** Real part after phase phi(k) = ph0 + ph1 (k - kp)/n (degrees); also the imaginary part when asked. */
export function phased(S: { re: Float64Array; im: Float64Array; n: number }, ph0: number, ph1: number, kp: number, withIm = false) {
  const n = S.n, r = new Float64Array(n), i = withIm ? new Float64Array(n) : null, d = Math.PI / 180;
  for (let k = 0; k < n; k++) {
    const p = (ph0 + (ph1 * (k - kp)) / n) * d, c = Math.cos(p), s = Math.sin(p);
    r[k] = S.re[k] * c - S.im[k] * s; if (i) i[k] = S.re[k] * s + S.im[k] * c;
  }
  return withIm ? { re: r, im: i! } : { re: r };
}

/** ACME score of a real spectrum: entropy of the normalised first derivative plus a penalty on negative values. */
export function acmeScore(R: ArrayLike<number>, gamma = 5e-3): number {
  const n = R.length; let max = 0; for (let k = 0; k < n; k++) max = Math.max(max, Math.abs(R[k]));
  if (!max) return 0;
  let sum = 0; const d = new Float64Array(n - 1);
  for (let k = 0; k < n - 1; k++) { d[k] = Math.abs(R[k + 1] - R[k]) / max; sum += d[k]; }
  let h = 0; if (sum > 0) for (let k = 0; k < n - 1; k++) { const p = d[k] / sum; if (p > 0) h -= p * Math.log(p); }
  let pen = 0; for (let k = 0; k < n; k++) { const v = R[k] / max; if (v < 0) pen += v * v; }
  return h + gamma * pen * 1e3;
}
/** Area of the negative part of a real spectrum relative to the tallest value (smaller is better phased). */
export function negScore(R: ArrayLike<number>): number {
  let max = 0, neg = 0; for (let k = 0; k < R.length; k++) { max = Math.max(max, Math.abs(R[k])); if (R[k] < 0) neg -= R[k]; }
  return max ? neg / max : 0;
}

function nelderMead(f: (p: number[]) => number, x0: number[], step: number[], iters = 200): number[] {
  const n = x0.length; let pts = [x0, ...x0.map((_, i) => x0.map((v, j) => (i === j ? v + step[i] : v)))].map((p) => ({ p, v: f(p) }));
  for (let it = 0; it < iters; it++) {
    pts.sort((a, b) => a.v - b.v);
    if (Math.abs(pts[n].v - pts[0].v) < 1e-10 && it > 10) break;
    const c = x0.map((_, j) => pts.slice(0, n).reduce((s, q) => s + q.p[j], 0) / n), w = pts[n];
    const mv = (t: number) => c.map((v, j) => v + t * (w.p[j] - v));
    const r = mv(-1), fr = f(r);
    if (fr < pts[0].v) { const e = mv(-2), fe = f(e); pts[n] = fe < fr ? { p: e, v: fe } : { p: r, v: fr }; }
    else if (fr < pts[n - 1].v) pts[n] = { p: r, v: fr };
    else { const k = mv(fr < w.v ? -0.5 : 0.5), fk = f(k); if (fk < Math.min(fr, w.v)) pts[n] = { p: k, v: fk }; else { const b = pts[0].p; pts = pts.map((q, i) => (i ? { p: q.p.map((v, j) => b[j] + 0.5 * (v - b[j])), v: NaN } : q)); pts.forEach((q) => { if (Number.isNaN(q.v)) q.v = f(q.p); }); } }
  }
  pts.sort((a, b) => a.v - b.v); return pts[0].p;
}

function golden(f: (x: number) => number, lo: number, hi: number): number {
  const g = (Math.sqrt(5) - 1) / 2; let a = lo, b = hi, c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
  for (let i = 0; i < 40; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); } }
  return (a + b) / 2;
}
/**
 * Automatic phase in degrees. Only points near signals (where the magnitude spectrum is clearly above the noise)
 * are scored, so noise does not decide the answer. The zero-order term is found first with the first-order term
 * at 0; the first-order term is then allowed to move, and kept only if it improves the score by at least 2 %.
 */
export function autoPhase(S: { re: Float64Array; im: Float64Array; n: number }, method: 'acme' | 'neg', kp: number, fixPh1 = false): { ph0: number; ph1: number } {
  const st = Math.max(1, Math.floor(S.n / 16384)), m = Math.floor(S.n / st);
  const sub = { re: new Float64Array(m), im: new Float64Array(m), n: m }, mag = new Float64Array(m);
  for (let k = 0; k < m; k++) { sub.re[k] = S.re[k * st]; sub.im[k] = S.im[k * st]; mag[k] = Math.hypot(sub.re[k], sub.im[k]); }
  const nz = noiseLevel(mag), keep = new Uint8Array(m);
  for (let k = 0; k < m; k++) if (mag[k] > 5 * nz) for (let j = Math.max(0, k - 6); j <= Math.min(m - 1, k + 6); j++) keep[j] = 1;
  let idx = Array.from(keep, (v, k) => (v ? k : -1)).filter((k) => k >= 0);
  if (idx.length < 8) idx = Array.from({ length: m }, (_, k) => k);
  const score = (a: number, b: number) => {
    const R = phased(sub, a, b, kp / st).re, sel = new Float64Array(idx.length);
    for (let j = 0; j < idx.length; j++) sel[j] = R[idx[j]];
    return method === 'acme' ? acmeScore(sel) : negScore(sel);
  };
  let best = 0, bv = Infinity;
  for (let a = -180; a < 180; a += 10) { const v = score(a, 0); if (v < bv) { bv = v; best = a; } }
  const p0 = golden((a) => score(a, 0), best - 10, best + 10);
  let ph0 = p0, ph1 = 0;
  if (!fixPh1) {
    const q = nelderMead((x) => score(x[0], x[1]), [p0, 0], [5, 30], 250);
    if (score(q[0], q[1]) < 0.98 * score(p0, 0)) { ph0 = q[0]; ph1 = q[1]; }
  }
  const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
  return { ph0: wrap(ph0), ph1 };
}

/** Solve A x = b by Gaussian elimination with partial pivoting. */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length; for (let i = 0; i < n; i++) A[i].push(b[i]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]];
    if (Math.abs(A[c][c]) < 1e-14) continue;
    for (let r = c + 1; r < n; r++) { const f = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= f * A[c][k]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let k = i + 1; k < n; k++) s -= A[i][k] * x[k]; x[i] = Math.abs(A[i][i]) < 1e-14 ? 0 : s / A[i][i]; }
  return x;
}
function polyFit(y: ArrayLike<number>, order: number, wt?: Uint8Array): Float64Array {
  const n = y.length, m = order + 1, G = Array.from({ length: m }, () => new Array(m).fill(0)), r = new Array(m).fill(0), T = new Float64Array(m);
  const basis = (k: number) => { const x = (2 * k) / (n - 1) - 1; T[0] = 1; if (m > 1) T[1] = x; for (let j = 2; j < m; j++) T[j] = 2 * x * T[j - 1] - T[j - 2]; };
  for (let k = 0; k < n; k++) {
    if (wt && !wt[k]) continue;
    basis(k);
    for (let i = 0; i < m; i++) { r[i] += T[i] * y[k]; for (let j = 0; j < m; j++) G[i][j] += T[i] * T[j]; }
  }
  const c = solve(G, r), out = new Float64Array(n);
  for (let k = 0; k < n; k++) { basis(k); let s = 0; for (let j = 0; j < m; j++) s += c[j] * T[j]; out[k] = s; }
  return out;
}
/**
 * Polynomial baseline that ignores peaks: fit, mark every point more than 2.5 noise-widths from the fit (and its
 * neighbours) as signal, refit on the rest, and repeat until the mask stops changing.
 */
export function polyBaseline(y: ArrayLike<number>, order: number, iters = 20): Float64Array {
  const n = y.length; if (n < order + 2) return new Float64Array(n);
  let wt = new Uint8Array(n).fill(1), fit = polyFit(y, order, wt);
  for (let it = 0; it < iters; it++) {
    const res = Float64Array.from({ length: n }, (_, k) => y[k] - fit[k]);
    const used = Array.from(res).filter((_, k) => wt[k]), mean = used.reduce((a, b) => a + b, 0) / used.length;
    const sd = Math.sqrt(used.reduce((a, b) => a + (b - mean) ** 2, 0) / used.length) || 1;
    const nw = new Uint8Array(n).fill(1), rad = Math.max(2, Math.round(n / 2000));
    for (let k = 0; k < n; k++) if (Math.abs(res[k] - mean) > 2.5 * sd) for (let j = Math.max(0, k - rad); j <= Math.min(n - 1, k + rad); j++) nw[j] = 0;
    if (nw.every((v, k) => v === wt[k])) break;
    if (nw.reduce((a, b) => a + b, 0) < order + 3) break;
    wt = nw; fit = polyFit(y, order, wt);
  }
  return fit;
}

/** Noise level: 1.4826 times the median absolute deviation of the lowest-amplitude 60 % of the points. */
export function noiseLevel(y: ArrayLike<number>): number {
  const a = Array.from(y, (v) => Math.abs(v)).sort((p, q) => p - q), cut = a.slice(0, Math.max(8, Math.floor(a.length * 0.6)));
  return (cut[Math.floor(cut.length / 2)] || 0) * 1.4826;
}

export type NPeak = { k: number; ppm: number; hz: number; height: number; fwhmHz: number };
/** Peak picking: local maxima above `thr` (absolute), parabolic interpolation, width at half height. ppm(k) maps index to ppm. */
export function pickPeaks(y: ArrayLike<number>, ppmOf: (k: number) => number, hzPerPt: number, thr: number, sf: number): NPeak[] {
  const out: NPeak[] = [];
  for (let k = 1; k < y.length - 1; k++) {
    if (y[k] < thr || !(y[k] > y[k - 1]) || !(y[k] >= y[k + 1])) continue;
    const a = y[k - 1], b = y[k], c = y[k + 1], den = a - 2 * b + c, off = den ? (0.5 * (a - c)) / den : 0, h = b - 0.25 * (a - c) * off;
    let l = k, r = k; while (l > 0 && y[l] > h / 2) l--; while (r < y.length - 1 && y[r] > h / 2) r++;
    const fl = l + (h / 2 - y[l]) / (y[l + 1] - y[l] || 1), fr = r - (h / 2 - y[r]) / (y[r - 1] - y[r] || 1);
    const kk = k + off; out.push({ k: kk, ppm: ppmOf(kk), hz: ppmOf(kk) * sf, height: h, fwhmHz: Math.max(0, (fr - fl) * hzPerPt) });
  }
  return out;
}

/** Integral of y over [i0, i1] indices (trapezoid), in y units times ppm; ppm spacing dppm. */
export function integrate(y: ArrayLike<number>, i0: number, i1: number, dppm: number): number {
  const a = Math.max(0, Math.min(i0, i1)), b = Math.min(y.length - 1, Math.max(i0, i1)); let s = 0;
  for (let k = a; k < b; k++) s += 0.5 * (y[k] + y[k + 1]);
  return s * dppm;
}

/** Regions where the spectrum stays above `thr`, merged when closer than `gap` points; each widened by `pad` points. */
export function autoRegions(y: ArrayLike<number>, thr: number, gap: number, pad: number): [number, number][] {
  const out: [number, number][] = []; let s = -1, last = -1;
  for (let k = 0; k < y.length; k++) if (y[k] > thr) { if (s < 0) s = k; else if (k - last > gap) { out.push([s, last]); s = k; } last = k; }
  if (s >= 0) out.push([s, last]);
  return out.map(([a, b]) => [Math.max(0, a - pad), Math.min(y.length - 1, b + pad)] as [number, number]);
}

/** A made-up 400 MHz proton FID: ethyl-acetate-like quartet, singlet and triplet, 2 : 3 : 3, with a phase error and noise. */
export function exampleFid(): { re: number[]; im: number[]; sf: number; sw: number; carrier: number; lines: { ppm: number; area: number; lw: number }[] } {
  const sf = 400, sw = 6000, n = 8192, J = 7.1, T2 = 0.35, ph = (35 * Math.PI) / 180;
  const lines: { ppm: number; area: number; lw: number }[] = [];
  const mult = (ppm: number, nn: number, tot: number) => { const bin = Array.from({ length: nn }, (_, i) => { let c = 1; for (let k = 0; k < i; k++) c = (c * (nn - 1 - k)) / (k + 1); return c; }); const s = bin.reduce((a, b) => a + b, 0); bin.forEach((b, i) => lines.push({ ppm: ppm + ((i - (nn - 1) / 2) * J) / sf, area: (tot * b) / s, lw: 1 / (Math.PI * T2) })); };
  mult(4.12, 4, 2); lines.push({ ppm: 2.05, area: 3, lw: 1 / (Math.PI * T2) }); mult(1.26, 3, 3);
  const carrier = 3.0, re: number[] = [], im: number[] = []; let seed = 12345; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296 - 0.5);
  for (let i = 0; i < n; i++) {
    const t = i / sw; let a = 0, b = 0;
    for (const l of lines) { const f = (l.ppm - carrier) * sf, d = Math.exp(-t / T2) * l.area; a += d * Math.cos(2 * Math.PI * f * t + ph); b += d * Math.sin(2 * Math.PI * f * t + ph); }
    re.push(a * 100 + 0.3 * rnd() * 100); im.push(b * 100 + 0.3 * rnd() * 100);
  }
  return { re, im, sf, sw, carrier, lines };
}
