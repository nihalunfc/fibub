// Spectral (linear) unmixing: the pure part. Each pixel (or each spectrum) y over m channels is modelled as y = A x with
// the reference spectra as the columns of A; x is found by least squares, optionally non-negative (Lawson-Hanson).
// Also: condition number, noise amplification, spectral similarity, crosstalk matrix, a spectra-only fit with standard
// errors, a reader for pasted spectra, a made-up example image and a multi-page float TIFF writer. No DOM.

export class UnmixError extends Error {}

export type Spectra = { axis: number[] | null; axisName: string; names: string[]; cols: number[][]; rows: number };

/** Reads a pasted table: optional header row, optional first column of wavelengths or channel numbers, then one column per spectrum. */
export function parseSpectra(text: string, axisMode: 'auto' | 'axis' | 'data' = 'auto'): Spectra {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  if (!lines.length) throw new UnmixError('Paste a table with one row per channel and one column per spectrum.');
  const split = (l: string) => (l.includes('\t') ? l.split('\t') : /[,;]/.test(l) ? l.split(/\s*[,;]\s*/) : l.split(/\s+/)).map((s) => s.trim()).filter((s) => s !== '');
  let head: string[] | null = null; let body = lines;
  const f0 = split(lines[0]);
  if (f0.some((c) => !Number.isFinite(Number(c)))) { head = f0; body = lines.slice(1); }
  const rows = body.map((l) => split(l).map(Number));
  if (!rows.length) throw new UnmixError('The table has a header but no numbers.');
  const nc = rows[0].length;
  if (rows.some((r) => r.length !== nc || r.some((v) => !Number.isFinite(v)))) throw new UnmixError('Every row needs the same number of numeric columns, with no empty or text cells.');
  const axisRe = /^(wave\w*|lambda|λ|nm|channel|ch|band|index|x|energy|shift|raman.*|time)$/i;
  const hasAxis = axisMode === 'axis' ? true : axisMode === 'data' ? false : !!head && head.length === nc && axisRe.test(head[0]);
  const first = hasAxis ? 1 : 0;
  if (nc - first < 1) throw new UnmixError('No spectrum columns found after the wavelength column.');
  const names = (head ? head.slice(head.length - (nc - first)) : []).map((n, i) => n || `S${i + 1}`);
  while (names.length < nc - first) names.push(`S${names.length + 1}`);
  return { axis: hasAxis ? rows.map((r) => r[0]) : null, axisName: hasAxis && head ? head[0] : '', names, cols: Array.from({ length: nc - first }, (_, j) => rows.map((r) => r[first + j])), rows: rows.length };
}

/** Normalises every column of A (channels x spectra, given as columns) to unit sum, so a coefficient is the total signal of that component. */
export function normaliseColumns(cols: number[][], how: 'sum' | 'max' | 'none'): number[][] {
  return cols.map((c) => {
    if (how === 'none') return c.slice();
    const d = how === 'sum' ? c.reduce((s, v) => s + v, 0) : Math.max(...c);
    if (!(d > 0)) throw new UnmixError('A reference spectrum is all zero or has a negative total: check its column.');
    return c.map((v) => v / d);
  });
}

// ----- small dense linear algebra (k is the number of components, a handful)
const mat = (r: number, c: number) => Array.from({ length: r }, () => new Array<number>(c).fill(0));
export function gram(cols: number[][]): number[][] { const k = cols.length, G = mat(k, k); for (let i = 0; i < k; i++) for (let j = i; j < k; j++) { let s = 0; for (let t = 0; t < cols[i].length; t++) s += cols[i][t] * cols[j][t]; G[i][j] = G[j][i] = s; } return G; }
/** Inverse of a small symmetric positive matrix by Gauss-Jordan with partial pivoting; throws when singular. */
export function invert(M: number[][]): number[][] {
  const n = M.length, a = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
    if (Math.abs(a[p][c]) < 1e-14 * (1 + Math.abs(M[c][c]))) throw new UnmixError('Two or more reference spectra are (nearly) the same shape or one is a mix of the others, so they cannot be separated. Remove or replace one.');
    [a[c], a[p]] = [a[p], a[c]];
    const d = a[c][c]; for (let j = 0; j < 2 * n; j++) a[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c]; if (f) for (let j = 0; j < 2 * n; j++) a[r][j] -= f * a[c][j]; }
  }
  return a.map((r) => r.slice(n));
}
/** Eigenvalues of a small symmetric matrix (Jacobi rotations), ascending. */
export function eigenvalues(M: number[][]): number[] {
  const n = M.length, a = M.map((r) => r.slice());
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += a[i][j] ** 2;
    if (off < 1e-30) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = c * x - s * y; a[k][q] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = c * x - s * y; a[q][k] = s * x + c * y; }
    }
  }
  return a.map((r, i) => r[i]).sort((x, y) => x - y);
}

export type Design = { cols: number[][]; m: number; k: number; G: number[][]; Ginv: number[][]; P: number[][]; cond: number; amp: number[]; cos: number[][]; sv: number[] };
/** Everything that depends only on the reference spectra: pseudo-inverse P = (A'A)^-1 A', condition number, noise amplification and cosine similarity. */
export function design(cols: number[][]): Design {
  const k = cols.length, m = cols[0]?.length ?? 0;
  if (k < 1) throw new UnmixError('Add at least one reference spectrum.');
  if (cols.some((c) => c.length !== m)) throw new UnmixError('All reference spectra need the same number of channels.');
  if (k > m) throw new UnmixError(`There are ${k} reference spectra but only ${m} channels. You need at least as many channels as components (more is better).`);
  const G = gram(cols), Ginv = invert(G), ev = eigenvalues(G), sv = ev.map((v) => Math.sqrt(Math.max(v, 0)));
  const P = mat(k, m); for (let i = 0; i < k; i++) for (let t = 0; t < m; t++) { let s = 0; for (let j = 0; j < k; j++) s += Ginv[i][j] * cols[j][t]; P[i][t] = s; }
  const nrm = cols.map((c) => Math.sqrt(c.reduce((s, v) => s + v * v, 0)));
  const cos = mat(k, k); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) cos[i][j] = G[i][j] / (nrm[i] * nrm[j]);
  return { cols, m, k, G, Ginv, P, cond: sv[0] > 0 ? sv[k - 1] / sv[0] : Infinity, amp: Ginv.map((r, i) => Math.sqrt(r[i])), cos, sv };
}

/** Lawson-Hanson non-negative least squares for min |A x - y|, x >= 0 (A given as columns). */
export function nnls(cols: number[][], y: number[], maxIter = 200): number[] {
  const k = cols.length, m = y.length, x = new Array<number>(k).fill(0), passive = new Array<boolean>(k).fill(false);
  const resid = () => y.map((v, t) => v - cols.reduce((s, c, j) => s + c[t] * x[j], 0));
  const grad = (r: number[]) => cols.map((c) => c.reduce((s, v, t) => s + v * r[t], 0));
  const solveP = (): number[] => { const idx = [...Array(k).keys()].filter((j) => passive[j]), sub = idx.map((j) => cols[j]), z = new Array<number>(k).fill(0); if (!idx.length) return z; const G = gram(sub), b = sub.map((c) => c.reduce((s, v, t) => s + v * y[t], 0)); let Gi: number[][]; try { Gi = invert(G); } catch { return x.slice(); } idx.forEach((j, a) => { z[j] = Gi[a].reduce((s, g, b2) => s + g * b[b2], 0); }); return z; };
  for (let it = 0; it < maxIter; it++) {
    const w = grad(resid()); let best = -1, bw = 1e-12 * (1 + Math.max(...y.map(Math.abs), 0)) * m;
    for (let j = 0; j < k; j++) if (!passive[j] && w[j] > bw) { bw = w[j]; best = j; }
    if (best < 0) break;
    passive[best] = true;
    for (let inner = 0; inner < 200; inner++) {
      const z = solveP(); let neg = false; for (let j = 0; j < k; j++) if (passive[j] && z[j] <= 0) neg = true;
      if (!neg) { for (let j = 0; j < k; j++) x[j] = passive[j] ? z[j] : 0; break; }
      let alpha = Infinity; for (let j = 0; j < k; j++) if (passive[j] && z[j] <= 0) alpha = Math.min(alpha, x[j] / (x[j] - z[j]));
      for (let j = 0; j < k; j++) x[j] += alpha * (z[j] - x[j]);
      for (let j = 0; j < k; j++) if (passive[j] && Math.abs(x[j]) < 1e-12) { passive[j] = false; x[j] = 0; }
    }
  }
  return x;
}

export type SpectrumFit = { coef: number[]; se: number[]; fitted: number[]; resid: number[]; r2: number; rmse: number; df: number; nonneg: boolean; active: boolean[] };
/** Unmixes one spectrum: coefficients with standard errors from s^2 (A'A)^-1 (unconstrained fit), R squared and residual. */
export function fitSpectrum(cols: number[][], y: number[], nonneg: boolean): SpectrumFit {
  const d = design(cols), k = d.k, m = d.m; if (y.length !== m) throw new UnmixError(`The mixed spectrum has ${y.length} points but the references have ${m}.`);
  let coef = d.P.map((row) => row.reduce((s, p, t) => s + p * y[t], 0)), active = coef.map(() => true);
  if (nonneg && coef.some((c) => c < 0)) { coef = nnls(cols, y); active = coef.map((c) => c > 0); }
  const fitted = y.map((_, t) => cols.reduce((s, c, j) => s + c[t] * coef[j], 0)), resid = y.map((v, t) => v - fitted[t]);
  const ss = resid.reduce((s, r) => s + r * r, 0), ybar = y.reduce((s, v) => s + v, 0) / m, tot = y.reduce((s, v) => s + (v - ybar) ** 2, 0), df = m - k;
  const s2 = df > 0 ? ss / df : NaN;
  return { coef, se: d.Ginv.map((r, i) => Math.sqrt(s2 * r[i])), fitted, resid, r2: tot > 0 ? 1 - ss / tot : 1, rmse: Math.sqrt(ss / m), df, nonneg, active };
}

export type Verdict = { level: 'good' | 'warn' | 'bad'; text: string };
/** Plain-words verdict on how separable the references are. */
export function judge(d: Design, names: string[]): Verdict[] {
  const out: Verdict[] = [];
  if (d.cond > 100) out.push({ level: 'bad', text: `Condition number ${d.cond.toFixed(0)}: the references are very similar in shape; noise will be amplified a lot and the unmixed channels will be unreliable.` });
  else if (d.cond > 30) out.push({ level: 'warn', text: `Condition number ${d.cond.toFixed(1)}: the references overlap strongly; expect noticeably more noise in the unmixed channels.` });
  else out.push({ level: 'good', text: `Condition number ${d.cond.toFixed(1)}: the references are well separated.` });
  for (let i = 0; i < d.k; i++) for (let j = i + 1; j < d.k; j++) if (d.cos[i][j] > 0.95) out.push({ level: d.cos[i][j] > 0.99 ? 'bad' : 'warn', text: `${names[i]} and ${names[j]} are ${(100 * d.cos[i][j]).toFixed(1)} % similar (cosine of their spectra): they are hard to tell apart.` });
  if (d.m - d.k < 2 && d.k > 1) out.push({ level: 'warn', text: `Only ${d.m - d.k} channel${d.m - d.k === 1 ? '' : 's'} more than components: the fit has almost no spare channels to check itself against (the residual will look very small).` });
  return out;
}

/** Crosstalk: row i, column j = signal of component j in the channel where component i peaks, as a percentage of j's own peak signal. */
export function crosstalk(cols: number[][]): { peak: number[]; X: number[][] } {
  const peak = cols.map((c) => c.indexOf(Math.max(...c)));
  return { peak, X: cols.map((_, i) => cols.map((c, j) => (c[peak[j]] > 0 ? (100 * c[peak[i]]) / c[peak[j]] : 0))) };
}

export type PixelResult = { abund: Float32Array[]; resid: Float32Array; negative: number };
/** Unmixes pixels [from, to) of a stack (one Float32Array per channel). `out` is created on first use and filled in place. */
export function unmixPixels(planes: Float32Array[], d: Design, nonneg: boolean, from: number, to: number, out?: PixelResult): PixelResult {
  const n = planes[0].length, k = d.k, m = d.m;
  const r: PixelResult = out ?? { abund: Array.from({ length: k }, () => new Float32Array(n)), resid: new Float32Array(n), negative: 0 };
  const y = new Array<number>(m), x = new Array<number>(k);
  for (let p = from; p < to; p++) {
    for (let t = 0; t < m; t++) y[t] = planes[t][p];
    let neg = false;
    for (let i = 0; i < k; i++) { let s = 0; const row = d.P[i]; for (let t = 0; t < m; t++) s += row[t] * y[t]; x[i] = s; if (s < 0) neg = true; }
    if (neg) { r.negative++; if (nonneg) { const z = nnls(d.cols, y); for (let i = 0; i < k; i++) x[i] = z[i]; } }
    let ss = 0; for (let t = 0; t < m; t++) { let f = 0; for (let i = 0; i < k; i++) f += d.cols[i][t] * x[i]; ss += (y[t] - f) ** 2; }
    for (let i = 0; i < k; i++) r.abund[i][p] = x[i];
    r.resid[p] = Math.sqrt(ss / m);
  }
  return r;
}

/** Mean spectrum (per channel) inside a disc of radius r pixels around (cx, cy). */
export function discSpectrum(planes: Float32Array[], w: number, h: number, cx: number, cy: number, r: number): number[] {
  const out = planes.map(() => 0); let n = 0;
  for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(h - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(w - 1, Math.ceil(cx + r)); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 0.5) { n++; planes.forEach((p, t) => { out[t] += p[y * w + x]; }); }
  if (!n) throw new UnmixError('The chosen spot is outside the image.');
  return out.map((v) => v / n);
}

/** A seeded random generator (mulberry32) so the example is the same every time. */
export function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** Made-up example: three fluorophores with overlapping emission in four detection channels, structures of known shape, and noise. */
export const EXAMPLE_NAMES = ['Dye A', 'Dye B', 'Dye C'];
export const EXAMPLE_SPECTRA = [[0.62, 0.30, 0.07, 0.01], [0.12, 0.55, 0.28, 0.05], [0.01, 0.10, 0.45, 0.44]];
export function exampleStack(w = 96, h = 96, seed = 7, noise = 0.02): { planes: Float32Array[]; truth: Float32Array[] } {
  const rnd = rng(seed), truth = EXAMPLE_NAMES.map(() => new Float32Array(w * h));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, u = x / w, v = y / h;
    truth[0][i] = 800 * Math.exp(-(((u - 0.3) ** 2 + (v - 0.35) ** 2) / 0.018)) + 500 * (Math.abs(v - 0.8) < 0.05 && u > 0.1 && u < 0.6 ? 1 : 0);
    truth[1][i] = 700 * Math.exp(-(((u - 0.62) ** 2 + (v - 0.4) ** 2) / 0.03)) * (Math.sin(18 * u) > -0.3 ? 1 : 0.4);
    truth[2][i] = 650 * (Math.abs(Math.hypot(u - 0.5, v - 0.7) - 0.18) < 0.04 ? 1 : 0) + 300 * Math.exp(-(((u - 0.2) ** 2 + (v - 0.75) ** 2) / 0.01));
  }
  const planes = EXAMPLE_SPECTRA[0].map((_, t) => { const p = new Float32Array(w * h); for (let i = 0; i < p.length; i++) { let s = 0; for (let j = 0; j < truth.length; j++) s += truth[j][i] * EXAMPLE_SPECTRA[j][t]; const g = Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd()); p[i] = Math.max(0, s + 4 + g * (noise * 60 + Math.sqrt(s) * 0.6)); } return p; });
  return { planes, truth };
}
export const exampleSpectraText = () => ['channel\t' + EXAMPLE_NAMES.join('\t'), ...EXAMPLE_SPECTRA[0].map((_, t) => `${t + 1}\t${EXAMPLE_SPECTRA.map((s) => s[t]).join('\t')}`)].join('\n');
export const exampleSpectrumTable = () => {
  // a made-up absorbance-style mix of three Gaussian bands, 12 wavelength points
  const wl = Array.from({ length: 13 }, (_, i) => 400 + i * 25), band = (c: number, s: number, x: number) => Math.exp(-((x - c) ** 2) / (2 * s * s));
  const A = wl.map((x) => band(450, 30, x)), B = wl.map((x) => band(560, 40, x)), C = wl.map((x) => band(650, 35, x));
  const mix = wl.map((_, i) => 0.8 * A[i] + 0.3 * B[i] + 0.5 * C[i] + [0.004, -0.003, 0.002, 0.001, -0.002, 0.003, -0.001, 0.002, -0.004, 0.001, 0.002, -0.002, 0.003][i]);
  return ['wavelength\tmixed\tA\tB\tC', ...wl.map((x, i) => `${x}\t${mix[i].toFixed(4)}\t${A[i].toFixed(4)}\t${B[i].toFixed(4)}\t${C[i].toFixed(4)}`)].join('\n');
};

/** Multi-page uncompressed little-endian float32 TIFF. Pixel data of all pages come first (contiguous, as ImageJ expects), then the page directories. */
export function writeStackTiff(w: number, h: number, planes: Float32Array[]): Uint8Array {
  const n = planes.length, size = w * h * 4, desc = new TextEncoder().encode(`ImageJ=1.53t\nimages=${n}\nslices=${n}\n\0`);
  const nEnt = 11, ifdLen = 2 + nEnt * 12 + 4, dataStart = 8, ifdStart = dataStart + n * size + (desc.length + (desc.length & 1));
  const out = new Uint8Array(ifdStart + n * ifdLen), dv = new DataView(out.buffer);
  out[0] = out[1] = 0x49; dv.setUint16(2, 42, true); dv.setUint32(4, ifdStart, true);
  planes.forEach((p, i) => { for (let j = 0; j < w * h; j++) dv.setFloat32(dataStart + i * size + j * 4, p[j], true); });
  const descOff = dataStart + n * size; out.set(desc, descOff);
  for (let i = 0; i < n; i++) {
    const at = ifdStart + i * ifdLen; dv.setUint16(at, nEnt, true); let k = 0;
    const put = (id: number, type: number, count: number, val: number) => { const a = at + 2 + k++ * 12; dv.setUint16(a, id, true); dv.setUint16(a + 2, type, true); dv.setUint32(a + 4, count, true); if (type === 3) dv.setUint16(a + 8, val, true); else dv.setUint32(a + 8, val, true); };
    put(256, 4, 1, w); put(257, 4, 1, h); put(258, 3, 1, 32); put(262, 3, 1, 1);
    if (i === 0) put(270, 2, desc.length, descOff); else put(266, 3, 1, 1);
    put(273, 4, 1, dataStart + i * size); put(277, 3, 1, 1); put(278, 4, 1, h); put(279, 4, 1, size); put(284, 3, 1, 1); put(339, 3, 1, 3);
    dv.setUint32(at + 2 + nEnt * 12, i + 1 < n ? at + ifdLen : 0, true);
  }
  return out;
}

// ---------- spectra library: reading wavelength tables, resampling to detection channels, similarity ----------
export type LibSpectrum = { name: string; x: number[]; y: number[] };
/** Reads reference spectra from a CSV or pasted table: (1) wide, a wavelength column then one column per spectrum, as FPbase exports (blank cells where a spectrum has no data); (2) long, three columns name, wavelength, value; (3) two columns wavelength and value (one spectrum). */
export function parseLibrary(text: string, fallbackName = 'Spectrum'): LibSpectrum[] {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  if (!lines.length) throw new UnmixError('Paste or open a table of wavelength and value columns, one column per fluorophore.');
  const split = (l: string) => (l.includes('\t') ? l.split('\t') : l.includes(';') ? l.split(';') : l.includes(',') ? l.split(',') : l.trim().split(/\s+/)).map((s) => s.trim().replace(/^"(.*)"$/, '$1'));
  const rows = lines.map(split), isNum = (s: string) => s !== '' && Number.isFinite(Number(s));
  const hasHead = rows[0].some((c) => !isNum(c)), head = hasHead ? rows[0] : null, body = hasHead ? rows.slice(1) : rows;
  if (!body.length) throw new UnmixError('The table has a header but no numbers.');
  const nc = Math.max(...body.map((r) => r.length));
  const out: LibSpectrum[] = [];
  if (nc === 3 && body.some((r) => r[0] !== '' && !isNum(r[0]))) {
    const m = new Map<string, LibSpectrum>();
    for (const r of body) { if (r.length < 3 || !isNum(r[1]) || !isNum(r[2])) continue; const s = m.get(r[0]) ?? { name: r[0], x: [], y: [] }; s.x.push(Number(r[1])); s.y.push(Number(r[2])); m.set(r[0], s); }
    out.push(...m.values());
  } else {
    if (nc < 2) throw new UnmixError('I need at least two columns: wavelength, then the value of each spectrum.');
    for (let j = 1; j < nc; j++) {
      const s: LibSpectrum = { name: (head?.[j] || (nc === 2 ? fallbackName : `${fallbackName} ${j}`)).trim(), x: [], y: [] };
      for (const r of body) { if (!isNum(r[0] ?? '') || !isNum(r[j] ?? '')) continue; s.x.push(Number(r[0])); s.y.push(Number(r[j])); }
      out.push(s);
    }
  }
  const good = out.filter((s) => s.x.length >= 2).map((s) => { const o = s.x.map((_, i) => i).sort((a, b) => s.x[a] - s.x[b]); return { name: s.name, x: o.map((i) => s.x[i]), y: o.map((i) => s.y[i]) }; });
  if (!good.length) throw new UnmixError('No spectrum had two or more numeric points. Check the columns: wavelength first, then values.');
  return good;
}
/** Linear interpolation of a spectrum at wavelength w (NaN outside its range). */
export function interp(s: LibSpectrum, w: number): number {
  const x = s.x, n = x.length; if (w < x[0] || w > x[n - 1]) return NaN;
  let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (x[m] <= w) lo = m; else hi = m; }
  const d = x[hi] - x[lo]; return d > 0 ? s.y[lo] + ((s.y[hi] - s.y[lo]) * (w - x[lo])) / d : s.y[lo];
}
/** Mean of the spectrum over each detection band [centre - width/2, centre + width/2] (1 nm steps, or 5 points at least). A band outside the spectrum's range counts as 0 where the spectrum has no data and is reported in `gaps`. */
export function toChannels(s: LibSpectrum, centres: number[], width: number): { values: number[]; gaps: number } {
  let gaps = 0;
  const values = centres.map((c) => {
    const n = Math.max(5, Math.round(width) + 1); let sum = 0, cnt = 0;
    for (let i = 0; i < n; i++) { const w = width > 0 ? c - width / 2 + (width * i) / (n - 1) : c, v = interp(s, w); if (Number.isFinite(v)) { sum += v; cnt++; } if (width <= 0) break; }
    if (cnt === 0) { gaps++; return 0; }
    return sum / cnt;
  });
  return { values, gaps };
}
/** Evenly spaced channel centres. */
export const channelCentres = (first: number, step: number, n: number) => Array.from({ length: n }, (_, i) => first + i * step);
/** Cosine similarity between every pair of library spectra over the wavelengths they all cover (1 nm grid), negative values clipped to 0. */
export function librarySimilarity(specs: LibSpectrum[]): { cos: number[][]; from: number; to: number } {
  if (specs.length < 2) throw new UnmixError('Select at least two spectra to compare.');
  const from = Math.ceil(Math.max(...specs.map((s) => s.x[0]))), to = Math.floor(Math.min(...specs.map((s) => s.x[s.x.length - 1])));
  if (!(to - from >= 2)) throw new UnmixError('The selected spectra share no wavelength range, so they cannot be compared.');
  const v = specs.map((s) => Array.from({ length: to - from + 1 }, (_, i) => Math.max(0, interp(s, from + i))));
  const dot = (a: number[], b: number[]) => a.reduce((t, x, i) => t + x * b[i], 0), nr = v.map((a) => Math.sqrt(dot(a, a)));
  return { cos: v.map((a, i) => v.map((b, j) => (nr[i] > 0 && nr[j] > 0 ? dot(a, b) / (nr[i] * nr[j]) : NaN))), from, to };
}
/** A reference table in the format the page reads: header row of names, then channel number (or centre wavelength) and one column per fluorophore. */
export function referenceTable(names: string[], centres: number[], cols: number[][]): string {
  return ['wavelength\t' + names.join('\t'), ...centres.map((c, t) => `${+c.toFixed(3)}\t${cols.map((k) => +k[t].toPrecision(6)).join('\t')}`)].join('\n');
}
