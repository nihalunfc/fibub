// #T1705 Flow gating: plain TypeScript, no DOM. Reads FCS 2.0, 3.0 and 3.1 files (TEXT keywords, DATA as float, double
// or integer in either byte order, $PnE, $PnG, $PnR, $SPILLOVER and $SPILL), compensates with the inverse of the spillover
// matrix, draws on arcsinh, logicle (Parks, Roederer and Moore; the GatingML 2.0 definition), log or linear scales, and
// evaluates a tree of rectangle, polygon, ellipse and interval gates with counts, percentages, median, mean and CV.
// Also writes FCS 3.1 files (for the built-in synthetic sample).

export type Channel = { name: string; label: string; range: number; bits: number; log: boolean; f1: number; f2: number; gain: number; fluor: boolean; time: boolean };
export type Spill = { names: string[]; m: number[][] };
export type Fcs = {
  version: string; n: number; chans: Channel[]; data: Float32Array[]; keywords: Record<string, string>; spill: Spill | null; notes: string[];
};

// ---------- reading FCS ----------
const ascii = (b: Uint8Array, a: number, e: number) => { let s = ''; for (let i = a; i < e && i < b.length; i++) s += String.fromCharCode(b[i]); return s; };
const hdrInt = (b: Uint8Array, a: number) => { const t = ascii(b, a, a + 8).trim(); return t === '' ? 0 : parseInt(t, 10); };

export function parseFcs(input: ArrayBuffer | Uint8Array): Fcs {
  const b = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (b.length < 58 || ascii(b, 0, 3) !== 'FCS') throw new Error('This does not look like an FCS file (it should start with "FCS3.1" or similar).');
  const version = ascii(b, 0, 6);
  if (!/^FCS[23]\.[01]$/.test(version)) throw new Error(`${version} is not supported. This tool reads FCS 2.0, 3.0 and 3.1.`);
  const tStart = hdrInt(b, 10), tEnd = hdrInt(b, 18);
  let dStart = hdrInt(b, 26), dEnd = hdrInt(b, 34);
  if (!(tEnd > tStart) || tEnd >= b.length + 1) throw new Error('The file header points outside the file: it may be cut short or damaged.');
  const delim = b[tStart];
  const kw: Record<string, string> = {};
  // split TEXT on the delimiter; a doubled delimiter is a literal one
  const parts: string[] = []; let cur = '';
  for (let i = tStart + 1; i <= tEnd && i < b.length; i++) {
    const c = b[i];
    if (c === delim) { if (b[i + 1] === delim && i + 1 <= tEnd) { cur += String.fromCharCode(delim); i++; } else { parts.push(cur); cur = ''; } } else cur += String.fromCharCode(c);
  }
  if (cur !== '') parts.push(cur);
  for (let i = 0; i + 1 < parts.length; i += 2) kw[parts[i].trim().toUpperCase()] = parts[i + 1].trim();
  const get = (k: string) => kw[k.toUpperCase()];
  if (!dStart || !dEnd) { dStart = parseInt(get('$BEGINDATA') ?? '0', 10); dEnd = parseInt(get('$ENDDATA') ?? '0', 10); }
  const par = parseInt(get('$PAR') ?? '', 10);
  if (!(par > 0)) throw new Error('The file does not say how many parameters it has ($PAR).');
  const mode = (get('$MODE') ?? 'L').toUpperCase();
  if (mode !== 'L') throw new Error(`Data mode ${mode} (histogram or correlated) is not supported; only list mode files are.`);
  const type = (get('$DATATYPE') ?? 'F').toUpperCase();
  if (type === 'A') throw new Error('ASCII-coded data is not supported. Re-export the file as FCS with binary data.');
  if (!['F', 'D', 'I'].includes(type)) throw new Error(`Unknown data type ${type}.`);
  const bo = (get('$BYTEORD') ?? '1,2,3,4').replace(/\s/g, '');
  const little = bo === '1,2,3,4' || bo === '1,2' || bo === '1,2,3,4,5,6,7,8';
  const big = bo === '4,3,2,1' || bo === '2,1' || bo === '8,7,6,5,4,3,2,1';
  if (!little && !big) throw new Error(`Byte order ${bo} (mixed) is not supported.`);
  const chans: Channel[] = [];
  for (let i = 1; i <= par; i++) {
    const g = (s: string) => get(`$P${i}${s}`);
    const name = g('N') ?? `P${i}`, label = g('S') ?? '';
    const bits = g('B') === '*' ? 0 : parseInt(g('B') ?? (type === 'D' ? '64' : type === 'F' ? '32' : '16'), 10);
    const e = (g('E') ?? '0,0').split(',').map(Number);
    const range = parseFloat(g('R') ?? '262144') || 262144, gain = parseFloat(g('G') ?? '1') || 1;
    const low = name.toUpperCase();
    const isTime = /^TIME/.test(low), fluor = !isTime && !/^(FSC|SSC)/.test(low);
    chans.push({ name, label, range, bits, log: (e[0] ?? 0) > 0, f1: e[0] ?? 0, f2: e[1] || 1, gain, fluor, time: isTime });
  }
  let n = parseInt(get('$TOT') ?? '', 10);
  const bytesPer = chans.map((c) => (type === 'F' ? 4 : type === 'D' ? 8 : c.bits / 8));
  if (type === 'I' && chans.some((c) => ![8, 16, 32].includes(c.bits))) throw new Error('Integer parameters must be 8, 16 or 32 bits wide in this tool.');
  const rowBytes = bytesPer.reduce((s, v) => s + v, 0);
  if (!(dEnd > dStart)) { if (n > 0) dEnd = dStart + n * rowBytes - 1; else throw new Error('The file does not say where its data are.'); }
  const avail = Math.floor((Math.min(dEnd, b.length - 1) - dStart + 1) / rowBytes);
  const notes: string[] = [];
  if (!(n > 0)) n = avail; else if (avail < n) { notes.push(`The file says it holds ${n.toLocaleString('en')} events but only ${avail.toLocaleString('en')} are there.`); n = avail; }
  if (!(n > 0)) throw new Error('The file holds no events.');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const data = chans.map(() => new Float32Array(n));
  const le = little;
  let p = dStart;
  for (let i = 0; i < n; i++) {
    for (let c = 0; c < par; c++) {
      let x: number;
      if (type === 'F') { x = dv.getFloat32(p, le); p += 4; }
      else if (type === 'D') { x = dv.getFloat64(p, le); p += 8; }
      else {
        const bits = chans[c].bits;
        if (bits === 8) { x = dv.getUint8(p); p += 1; } else if (bits === 16) { x = dv.getUint16(p, le); p += 2; } else { x = dv.getUint32(p, le); p += 4; }
        const r = chans[c].range; if (r > 1 && r < 2 ** bits && (r & (r - 1)) === 0) x = x & (r - 1);
      }
      data[c][i] = x;
    }
  }
  // decode log amplifiers and gain
  chans.forEach((c, k) => {
    const d = data[k];
    if (c.log) { const f1 = c.f1, f2 = c.f2, R = c.range; for (let i = 0; i < n; i++) d[i] = Math.pow(10, (f1 * d[i]) / R) * f2; }
    else if (c.gain !== 1 && c.gain > 0 && type === 'I') for (let i = 0; i < n; i++) d[i] /= c.gain;
  });
  let spill: Spill | null = null;
  const sp = get('$SPILLOVER') ?? get('$SPILL');
  if (sp) {
    const f = sp.split(',').map((s) => s.trim()), m = parseInt(f[0], 10);
    if (m > 0 && f.length >= 1 + m + m * m) {
      const names = f.slice(1, 1 + m), vals = f.slice(1 + m, 1 + m + m * m).map(Number);
      if (vals.every(Number.isFinite)) spill = { names, m: Array.from({ length: m }, (_, i) => vals.slice(i * m, (i + 1) * m)) };
    }
  }
  return { version, n, chans, data, keywords: kw, spill, notes };
}

// ---------- compensation ----------
export function invertMatrix(a: number[][]): number[][] | null {
  const n = a.length, m = a.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    if (Math.abs(m[p][c]) < 1e-12) return null;
    [m[c], m[p]] = [m[p], m[c]];
    const d = m[c][c]; for (let q = 0; q < 2 * n; q++) m[c][q] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = m[r][c]; if (f) for (let q = 0; q < 2 * n; q++) m[r][q] -= f * m[c][q]; }
  }
  return m.map((r) => r.slice(n));
}
/** Compensated copies of the channels in the spillover matrix: true = observed x inverse(S). Other channels are shared, not copied. */
export function compensate(f: Fcs, spill: Spill): { data: Float32Array[]; used: string[]; missing: string[] } | null {
  const idx = spill.names.map((nm) => f.chans.findIndex((c) => c.name === nm || c.label === nm));
  const missing = spill.names.filter((_, i) => idx[i] < 0);
  if (missing.length) return null;
  const inv = invertMatrix(spill.m); if (!inv) return null;
  const k = idx.length, out = f.data.slice();
  const cols = idx.map(() => new Float32Array(f.n));
  const v = new Float64Array(k);
  for (let e = 0; e < f.n; e++) {
    for (let j = 0; j < k; j++) v[j] = f.data[idx[j]][e];
    for (let j = 0; j < k; j++) { let s = 0; for (let i = 0; i < k; i++) s += v[i] * inv[i][j]; cols[j][e] = s; }
  }
  idx.forEach((ci, j) => (out[ci] = cols[j]));
  return { data: out, used: spill.names, missing };
}

// ---------- display scales ----------
export type ScaleSpec = { type: 'lin' | 'log' | 'asinh' | 'logicle'; cofactor: number; t: number; w: number; m: number; a: number };
export const defaultScale = (fluor: boolean, range = 262144): ScaleSpec => ({ type: fluor ? 'logicle' : 'lin', cofactor: 150, t: range, w: 0.5, m: 4.5, a: 0 });

/** The Logicle biexponential (Moore and Parks 2012): x(y) = a e^(b y) - c e^(-d y) + f, inverted for the display position y. */
export function logicleParams(T: number, W: number, M: number, A: number) {
  const w = W / (M + A), x2 = A / (M + A), x1 = x2 + w, x0 = x2 + 2 * w, b = (M + A) * Math.LN10;
  // d solves 2 (ln d - ln b) + w (b + d) = 0
  let lo = 1e-12, hi = b;
  if (w === 0) lo = hi = b;
  else for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (2 * (Math.log(mid) - Math.log(b)) + w * (b + mid) < 0) lo = mid; else hi = mid; }
  const d = (lo + hi) / 2;
  const cA = Math.exp(x0 * (b + d)), mfA = Math.exp(b * x1) - cA / Math.exp(d * x1);
  const a = T / (Math.exp(b) - mfA - cA / Math.exp(d)), c = cA * a, f = -mfA * a;
  return { a, b, c, d, f, x1, w };
}
export function logicleFn(T: number, W: number, M: number, A: number): (x: number) => number {
  const { a, b, c, d, f, x1 } = logicleParams(T, W, M, A);
  const B = (y: number) => a * Math.exp(b * y) - c * Math.exp(-d * y) + f;
  const dB = (y: number) => a * b * Math.exp(b * y) + c * d * Math.exp(-d * y);
  const pos = (x: number) => {
    if (x === 0) return x1;
    let lo = -1, hi = 2;
    while (B(lo) > x && lo > -50) lo -= 1;
    while (B(hi) < x && hi < 50) hi += 1;
    let y = x1 + 0.3 * Math.min(1, x / T * 50);
    if (!(y > lo && y < hi)) y = (lo + hi) / 2;
    for (let i = 0; i < 60; i++) {
      const fy = B(y) - x;
      if (fy > 0) hi = y; else lo = y;
      let ny = y - fy / dB(y);
      if (!(ny > lo && ny < hi)) ny = (lo + hi) / 2;
      if (Math.abs(ny - y) < 1e-13) { y = ny; break; }
      y = ny;
    }
    return y;
  };
  // the negative side is the mirror image about zero (Moore and Parks 2012)
  return (x: number) => (x < 0 ? 2 * x1 - pos(-x) : pos(x));
}
export function scaleFn(s: ScaleSpec): (x: number) => number {
  if (s.type === 'lin') return (x) => x;
  if (s.type === 'log') return (x) => Math.log10(Math.max(x, 1));
  if (s.type === 'asinh') { const c = s.cofactor > 0 ? s.cofactor : 150; return (x) => Math.asinh(x / c); }
  return logicleFn(s.t, s.w, s.m, s.a);
}
/** Ticks for an axis, given in display units, with their labels. */
export function scaleTicks(s: ScaleSpec, f: (x: number) => number, dlo: number, dhi: number): { d: number; label: string; major: boolean }[] {
  const out: { d: number; label: string; major: boolean }[] = [];
  const lab = (v: number) => { const a = Math.abs(v); const sgn = v < 0 ? '−' : ''; if (a === 0) return '0'; const e = Math.round(Math.log10(a)); return Math.abs(a - 10 ** e) / a < 1e-9 && e >= 3 ? `${sgn}10${'⁰¹²³⁴⁵⁶⁷⁸⁹'[e] ?? '^' + e}` : sgn + (a >= 1000 ? `${+(a / 1000).toFixed(1)}k` : String(+a.toPrecision(3))); };
  if (s.type === 'lin') {
    const span = dhi - dlo, raw = span / 5, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((m) => m * mag).find((m) => m >= raw)!;
    for (let v = Math.ceil(dlo / step) * step; v <= dhi + 1e-9; v += step) out.push({ d: v, label: lab(v), major: true });
    return out;
  }
  const cands: [number, boolean][] = [[0, true]];
  for (let k = 1; k <= 7; k++) for (const m of [1, 2, 3, 4, 5, 6, 7, 8, 9]) { { const major = m === 1 && (k >= 2 || s.type === 'log'); cands.push([m * 10 ** k, major]); if (s.type !== 'log') cands.push([-m * 10 ** k, major]); } }
  if (s.type === 'log') cands.push([1, true], [2, false], [5, false]);
  for (const [v, major] of cands) { const d = f(v); if (d >= dlo - 1e-9 && d <= dhi + 1e-9) out.push({ d, label: major ? lab(v) : '', major }); }
  return out.sort((p, q) => p.d - q.d);
}

// ---------- gates ----------
export type GateType = 'rect' | 'poly' | 'ellipse' | 'interval';
export type Gate = {
  id: string; name: string; parent: string | null; type: GateType;
  x: string; y?: string; xs: ScaleSpec; ys?: ScaleSpec;
  /** display-space geometry: rect/ellipse/interval use box; poly uses pts */
  box?: { x0: number; x1: number; y0: number; y1: number }; pts?: [number, number][];
};
export function inPolygon(pts: [number, number][], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
export function inGate(g: Gate, dx: number, dy: number): boolean {
  if (g.type === 'poly') return !!g.pts && g.pts.length >= 3 && inPolygon(g.pts, dx, dy);
  const b = g.box!;
  if (g.type === 'interval') return dx >= b.x0 && dx <= b.x1;
  if (g.type === 'rect') return dx >= Math.min(b.x0, b.x1) && dx <= Math.max(b.x0, b.x1) && dy >= Math.min(b.y0, b.y1) && dy <= Math.max(b.y0, b.y1);
  const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, rx = Math.abs(b.x1 - b.x0) / 2, ry = Math.abs(b.y1 - b.y0) / 2;
  if (!(rx > 0 && ry > 0)) return false;
  return ((dx - cx) / rx) ** 2 + ((dy - cy) / ry) ** 2 <= 1;
}
const chIndex = (f: Fcs, name: string) => f.chans.findIndex((c) => c.name === name);

/** Cache of transformed channel values per (channel, scale). */
export class Display {
  private cache = new Map<string, Float32Array>();
  data: Float32Array[]; chans: Channel[];
  constructor(data: Float32Array[], chans: Channel[]) { this.data = data; this.chans = chans; }
  col(ci: number, s: ScaleSpec): Float32Array {
    const key = `${ci}|${s.type}|${s.cofactor}|${s.t}|${s.w}|${s.m}|${s.a}`;
    let v = this.cache.get(key);
    if (!v) { const f = scaleFn(s), src = this.data[ci]; v = new Float32Array(src.length); for (let i = 0; i < src.length; i++) v[i] = f(src[i]); this.cache.set(key, v); }
    return v;
  }
}
/** Membership masks for every gate (1 = inside the gate and all its parents). Gates are evaluated parent first. */
export function evaluateGates(f: Fcs, data: Float32Array[], gates: Gate[]): Map<string, Uint8Array> {
  const disp = new Display(data, f.chans), masks = new Map<string, Uint8Array>(), n = f.n;
  const done = new Set<string>();
  let progress = true;
  while (done.size < gates.length && progress) {
    progress = false;
    for (const g of gates) {
      if (done.has(g.id) || (g.parent && !done.has(g.parent))) continue;
      const m = new Uint8Array(n), par = g.parent ? masks.get(g.parent)! : null;
      const xi = chIndex(f, g.x), yi = g.y ? chIndex(f, g.y) : -1;
      if (xi >= 0 && (g.type === 'interval' || yi >= 0)) {
        const X = disp.col(xi, g.xs), Y = yi >= 0 ? disp.col(yi, g.ys!) : null;
        for (let i = 0; i < n; i++) if ((!par || par[i]) && inGate(g, X[i], Y ? Y[i] : 0)) m[i] = 1;
      }
      masks.set(g.id, m); done.add(g.id); progress = true;
    }
  }
  return masks;
}
export type Stat = { count: number; median: number; mean: number; cv: number; rsd: number; rcv: number };
export function channelStats(values: Float32Array, mask: Uint8Array | null): Stat {
  const sel: number[] = [];
  for (let i = 0; i < values.length; i++) if (!mask || mask[i]) sel.push(values[i]);
  const n = sel.length; if (!n) return { count: 0, median: NaN, mean: NaN, cv: NaN, rsd: NaN, rcv: NaN };
  let s = 0; for (const v of sel) s += v; const mean = s / n;
  let ss = 0; for (const v of sel) ss += (v - mean) ** 2;
  const sd = n > 1 ? Math.sqrt(ss / (n - 1)) : 0;
  sel.sort((a, b) => a - b);
  const median = n % 2 ? sel[(n - 1) / 2] : (sel[n / 2 - 1] + sel[n / 2]) / 2;
  // robust SD = 0.7413 x (Q3 - Q1), quartiles by linear interpolation (numpy default); robust CV = 100 x rSD / median. Used for the MMI spillover index (Bhowmick et al. 2023).
  const q = (p: number) => { const h = (n - 1) * p, lo = Math.floor(h); return sel[lo] + (h - lo) * ((sel[Math.min(lo + 1, n - 1)]) - sel[lo]); };
  const rsd = 0.7413 * (q(0.75) - q(0.25));
  return { count: n, median, mean, cv: mean !== 0 ? (100 * sd) / Math.abs(mean) : NaN, rsd, rcv: median !== 0 ? (100 * rsd) / Math.abs(median) : NaN };
}
export const countMask = (m: Uint8Array) => { let c = 0; for (let i = 0; i < m.length; i++) c += m[i]; return c; };

// ---------- writing FCS 3.1 (used for the built-in sample and in the checks) ----------
export function buildFcs(chans: { name: string; label?: string; range: number }[], data: Float32Array[], extra: Record<string, string> = {}, opt: { dataType?: 'F' | 'D'; bigEndian?: boolean } = {}): Uint8Array {
  const type = opt.dataType ?? 'F', big = !!opt.bigEndian, n = data[0].length, p = chans.length, size = type === 'D' ? 8 : 4;
  const kw: [string, string][] = [['$BEGINANALYSIS', '0'], ['$ENDANALYSIS', '0'], ['$BEGINSTEXT', '0'], ['$ENDSTEXT', '0'], ['$BYTEORD', big ? '4,3,2,1' : '1,2,3,4'], ['$DATATYPE', type], ['$MODE', 'L'], ['$NEXTDATA', '0'], ['$PAR', String(p)], ['$TOT', String(n)]];
  chans.forEach((c, i) => { kw.push([`$P${i + 1}B`, String(size * 8)], [`$P${i + 1}E`, '0,0'], [`$P${i + 1}N`, c.name], [`$P${i + 1}R`, String(c.range)]); if (c.label) kw.push([`$P${i + 1}S`, c.label]); });
  for (const [k, v] of Object.entries(extra)) kw.push([k, v]);
  const enc = new TextEncoder();
  const textLen = (b: number, e: number) => { kw.push(['$BEGINDATA', String(b)], ['$ENDDATA', String(e)]); };
  // iterate the offsets until the TEXT length is stable
  let dStart = 0, dEnd = 0, textBytes = new Uint8Array(0);
  for (let it = 0; it < 6; it++) {
    const tmp = kw.filter((k) => k[0] !== '$BEGINDATA' && k[0] !== '$ENDDATA');
    tmp.push(['$BEGINDATA', String(dStart)], ['$ENDDATA', String(dEnd)]);
    textBytes = enc.encode('/' + tmp.map(([k, v]) => `${k.replace(/\//g, '//')}/${v.replace(/\//g, '//')}`).join('/') + '/');
    const ns = 58 + textBytes.length; if (ns === dStart) break; dStart = ns; dEnd = dStart + n * p * size - 1;
  }
  void textLen;
  const out = new Uint8Array(dEnd + 1), dv = new DataView(out.buffer);
  const pad = (v: number) => String(v).padStart(8, ' ');
  out.set(enc.encode('FCS3.1    ' + pad(58) + pad(57 + textBytes.length) + pad(dEnd <= 99999999 ? dStart : 0) + pad(dEnd <= 99999999 ? dEnd : 0) + pad(0) + pad(0)));
  out.set(textBytes, 58);
  let o = dStart;
  for (let i = 0; i < n; i++) for (let c = 0; c < p; c++) { if (type === 'D') { dv.setFloat64(o, data[c][i], !big); o += 8; } else { dv.setFloat32(o, data[c][i], !big); o += 4; } }
  return out;
}

// ---------- the synthetic sample ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const SAMPLE_CHANNELS = [
  { name: 'FSC-A', range: 262144 }, { name: 'FSC-H', range: 262144 }, { name: 'SSC-A', range: 262144 },
  { name: 'FITC-A', label: 'CD3', range: 262144 }, { name: 'PE-A', label: 'CD4', range: 262144 }, { name: 'APC-A', label: 'CD8', range: 262144 },
];
// spillover: row = the dye that is spilling, column = the channel it lands in
export const SAMPLE_SPILL: Spill = { names: ['FITC-A', 'PE-A', 'APC-A'], m: [[1, 0.14, 0.0], [0.03, 1, 0.04], [0, 0.01, 1]] };
/** A made-up blood sample: debris, doublets, lymphocytes (T cells with CD4 and CD8), monocytes and granulocytes. Returns an FCS 3.1 file. */
export function makeSampleFcs(seed = 7, n = 30000, shift = 0): Uint8Array {
  const u = rng(seed), g = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  const cols = SAMPLE_CHANNELS.map(() => new Float32Array(n));
  const ln = (med: number, s: number) => med * Math.exp(s * g());
  const clip = (x: number) => Math.max(-3000, Math.min(262143, x));
  const spillMat = SAMPLE_SPILL.m;
  for (let i = 0; i < n; i++) {
    const r = u();
    let fsc: number, ssc: number, doublet = false, tru = [0, 0, 0];
    if (r < 0.08) { fsc = Math.abs(12000 + 9000 * g()) + 1500; ssc = Math.abs(8000 + 6000 * g()) + 500; }
    else if (r < 0.14) { doublet = true; fsc = 60000 * 1.85 + 12000 * g(); ssc = 38000 + 12000 * g(); tru = [Math.abs(g()) * 200, 0, 0]; }
    else if (r < 0.69) { // lymphocytes
      fsc = 62000 + 7000 * g(); ssc = 24000 + 5000 * g();
      const t = u() < 0.64 + shift;
      if (t) { const k = u(); tru[0] = ln(14000, 0.3); if (k < 0.62) { tru[1] = ln(11000, 0.32); tru[2] = 150 * g(); } else if (k < 0.95) { tru[2] = ln(9000, 0.35); tru[1] = 150 * g(); } else { tru[1] = 150 * g(); tru[2] = 150 * g(); } }
      else { tru[0] = 150 * g(); tru[1] = u() < 0.1 ? ln(2500, 0.4) : 150 * g(); tru[2] = u() < 0.15 ? ln(3000, 0.4) : 150 * g(); }
    } else if (r < 0.81) { fsc = 105000 + 14000 * g(); ssc = 52000 + 9000 * g(); tru = [150 * g(), u() < 0.3 ? ln(3000, 0.4) : 150 * g(), 150 * g()]; }
    else { fsc = 84000 + 12000 * g(); ssc = 118000 + 22000 * g(); tru = [150 * g(), 150 * g(), 150 * g()]; }
    const fscH = doublet ? fsc / 1.85 * (1 + 0.04 * g()) : fsc * (0.97 + 0.045 * g()) / 1.0;
    // observed = true x S, plus a little electronic noise
    const obs = [0, 1, 2].map((j) => tru[0] * spillMat[0][j] + tru[1] * spillMat[1][j] + tru[2] * spillMat[2][j] + 60 * g());
    cols[0][i] = clip(fsc); cols[1][i] = clip(fscH); cols[2][i] = clip(ssc); cols[3][i] = clip(obs[0]); cols[4][i] = clip(obs[1]); cols[5][i] = clip(obs[2]);
  }
  const spill = `${SAMPLE_SPILL.names.length},${SAMPLE_SPILL.names.join(',')},${SAMPLE_SPILL.m.flat().join(',')}`;
  return buildFcs(SAMPLE_CHANNELS, cols, { $SPILLOVER: spill, $CYT: 'Synthetic', $FIL: 'synthetic-sample.fcs' });
}
/** The starting gate tree for the synthetic sample, written in raw units and mapped to display units. */
export function sampleGates(): Gate[] {
  const lin = defaultScale(false), fl = defaultScale(true), f = scaleFn(fl);
  const g = (id: string, name: string, parent: string | null, type: GateType, x: string, y: string | undefined, xs: ScaleSpec, ys: ScaleSpec | undefined, geo: Partial<Gate>): Gate => ({ id, name, parent, type, x, y, xs, ys, ...geo });
  return [
    g('g1', 'Singlets', null, 'poly', 'FSC-A', 'FSC-H', lin, lin, { pts: [[5000, 6000], [5000, 5000], [200000, 170000], [200000, 207000]] }),
    g('g2', 'Lymphocytes', 'g1', 'ellipse', 'FSC-A', 'SSC-A', lin, lin, { box: { x0: 38000, x1: 88000, y0: 6000, y1: 44000 } }),
    g('g3', 'CD3+ T cells', 'g2', 'interval', 'CD3', undefined, fl, undefined, {}),
    g('g4', 'CD4+', 'g3', 'rect', 'PE-A', 'APC-A', fl, fl, { box: { x0: f(2500), x1: f(150000), y0: f(-3000), y1: f(1800) } }),
    g('g5', 'CD8+', 'g3', 'rect', 'PE-A', 'APC-A', fl, fl, { box: { x0: f(-3000), x1: f(1800), y0: f(2500), y1: f(150000) } }),
  ].map((q) => {
    if (q.type === 'interval') { q.x = 'FITC-A'; q.box = { x0: f(2200), x1: f(262144), y0: 0, y1: 0 }; }
    return q;
  });
}
