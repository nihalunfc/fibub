// Spectrum viewer: a small JCAMP-DX reader (XYDATA with the ASDF compressed forms SQZ, DIF and DUP, PEAK TABLE,
// XYPOINTS, DATA TABLE and simple NTUPLES), two-column text spectra, unit conversion and peak picking by prominence.
// Plain maths, no DOM. Written from the JCAMP-DX 4.24 specification (McDonald and Wilks 1988; Lampen et al. 1994).
import { numericColumns } from './num.ts';

export type Spectrum = {
  title: string; dataType: string; xUnits: string; yUnits: string; x: number[]; y: number[];
  /** line = a continuous trace; sticks = a peak table drawn as vertical lines. */
  kind: 'line' | 'sticks'; meta: [string, string][]; warnings: string[];
};

const norm = (s: string) => s.toUpperCase().replace(/[\s_\-/]/g, '');
const SQZ = '@ABCDEFGHIabcdefghi', DIF = '%JKLMNOPQRjklmnopqr', DUP = 'STUVWXYZs';
const sqzVal = (c: string) => (c === '@' ? 0 : c >= 'A' && c <= 'I' ? c.charCodeAt(0) - 64 : -(c.charCodeAt(0) - 96));
const difVal = (c: string) => (c === '%' ? 0 : c >= 'J' && c <= 'R' ? c.charCodeAt(0) - 73 : -(c.charCodeAt(0) - 105));
const dupVal = (c: string) => (c === 's' ? 9 : c.charCodeAt(0) - 82);

type Tok = { t: 'n' | 'sqz' | 'dif' | 'dup'; v: number };
/** Split one line of data into numbers and ASDF-coded numbers. */
function tokens(line: string): Tok[] {
  const out: Tok[] = []; let i = 0;
  const digits = (): string => { let j = i; while (j < line.length && /[\d.]/.test(line[j])) j++; const s = line.slice(i, j); i = j; return s; };
  while (i < line.length) {
    const c = line[i];
    if (/[\s,;]/.test(c)) { i++; continue; }
    if (SQZ.includes(c) || DIF.includes(c)) {
      i++; const d = digits(); const isDif = DIF.includes(c), lead = isDif ? difVal(c) : sqzVal(c), neg = lead < 0;
      const v = Number(String(Math.abs(lead)) + d) * (neg ? -1 : 1);
      out.push({ t: isDif ? 'dif' : 'sqz', v: Object.is(v, -0) ? 0 : v }); continue;
    }
    if (DUP.includes(c)) { i++; const d = digits(); out.push({ t: 'dup', v: Number(String(dupVal(c)) + d) }); continue; }
    if (/[+\-\d.]/.test(c)) {
      let j = i; if (line[j] === '+' || line[j] === '-') j++;
      while (j < line.length && /[\d.]/.test(line[j])) j++;
      if (/[Ee]/.test(line[j] ?? '') && /^[+-]?\d/.test(line.slice(j + 1)) && /^[Ee][+-]\d/.test(line.slice(j, j + 3))) { j++; if (/[+-]/.test(line[j])) j++; while (j < line.length && /\d/.test(line[j])) j++; }
      const s = line.slice(i, j); i = j; const v = Number(s);
      if (!Number.isFinite(v)) throw new Error(`Cannot read "${s}" in the data table.`);
      out.push({ t: 'n', v }); continue;
    }
    throw new Error(`Unexpected character "${c}" in the data table.`);
  }
  return out;
}

/** Decode the lines of an (X++(Y..Y)) table to its Y values (raw, before YFACTOR) and the first X of each line. */
export function decodeXyData(lines: string[]): { y: number[]; lineX: number[]; difChecks: number } {
  const y: number[] = [], lineX: number[] = []; let lastWasDif = false, difChecks = 0;
  for (const raw of lines) {
    const line = raw.replace(/\$\$.*$/, '').trim(); if (!line) continue;
    const tk = tokens(line); if (!tk.length) continue;
    if (tk[0].t !== 'n') throw new Error('A data line should start with its X value.');
    lineX.push(tk[0].v);
    let first = true, prevDiff = 0, prevKind: 'abs' | 'dif' = 'abs';
    for (const t of tk.slice(1)) {
      if (t.t === 'dup') {
        for (let k = 1; k < t.v; k++) {
          if (prevKind === 'dif') y.push(y[y.length - 1] + prevDiff); else y.push(y[y.length - 1]);
        }
        continue;
      }
      if (t.t === 'dif') { y.push(y[y.length - 1] + t.v); prevDiff = t.v; prevKind = 'dif'; first = false; continue; }
      // absolute value (plain or SQZ)
      if (first && lastWasDif) { first = false; difChecks++; prevKind = 'abs'; continue; }   // Y check: repeats the last point of the line before
      first = false; y.push(t.v); prevKind = 'abs';
    }
    lastWasDif = prevKind === 'dif';
  }
  return { y, lineX, difChecks };
}

type Ldr = { label: string; raw: string; value: string; body: string[] };
function readLdrs(text: string): Ldr[] {
  const lines = text.replace(/\r\n?/g, '\n').split('\n'), out: Ldr[] = [];
  let cur: Ldr | null = null;
  for (const l of lines) {
    if (l.startsWith('##')) {
      const k = l.indexOf('='); if (k < 0) continue;
      const raw = l.slice(2, k).trim(), value = l.slice(k + 1).replace(/\$\$.*$/, '').trim();
      cur = { label: norm(raw), raw, value, body: [] }; out.push(cur);
    } else if (cur) cur.body.push(l);
  }
  return out;
}

const numOr = (s: string | undefined, d: number) => { const v = Number((s ?? '').trim()); return Number.isFinite(v) && (s ?? '').trim() !== '' ? v : d; };
const DATA_LABELS = ['XYDATA', 'PEAKTABLE', 'XYPOINTS', 'DATATABLE', 'RADATA'];

function blockToSpectrum(ldrs: Ldr[], index: number): Spectrum | null {
  const get = (l: string) => ldrs.find((x) => x.label === l)?.value;
  const warnings: string[] = [];
  const title = get('TITLE') || `Spectrum ${index + 1}`;
  const meta: [string, string][] = [];
  const skip = new Set([...DATA_LABELS, 'END', 'PEAKASSIGNMENTS', 'NTUPLES', 'PAGE', 'ENDNTUPLES', 'XYPOINTS']);
  for (const l of ldrs) if (!skip.has(l.label) && l.value && !l.label.startsWith('$')) meta.push([l.raw, l.value + (l.body.filter((b) => b.trim() && !b.startsWith('##')).length && !DATA_LABELS.includes(l.label) ? ' ' + l.body.map((b) => b.trim()).filter(Boolean).join(' ') : '')]);
  const dataType = get('DATATYPE') ?? '', xUnits = get('XUNITS') ?? '', yUnits = get('YUNITS') ?? '';
  const xf = numOr(get('XFACTOR'), 1), yf = numOr(get('YFACTOR'), 1);
  const nt = ldrs.some((l) => l.label === 'NTUPLES');
  let x: number[] = [], y: number[] = [], kind: 'line' | 'sticks' = 'line', xu = xUnits, yu = yUnits;
  if (nt) {
    // NTUPLES: take the first page whose table is (X++(R..R)) and the real part.
    const sym = (get('SYMBOL') ?? '').split(',').map((s) => s.trim().toUpperCase()), arr = (l: string) => (get(l) ?? '').split(',').map((s) => s.trim());
    const fac = arr('FACTOR').map((s) => numOr(s, 1)), first = arr('FIRST').map((s) => numOr(s, NaN)), last = arr('LAST').map((s) => numOr(s, NaN)), units = arr('UNITS');
    const xi = sym.indexOf('X'), yi = sym.indexOf('R') >= 0 ? sym.indexOf('R') : sym.findIndex((s, i) => i !== xi && s !== 'I' && s !== 'M');
    const dt = ldrs.find((l) => l.label === 'DATATABLE' && /\(X\+\+\(R\.\.R\)\)/i.test(l.value)) ?? ldrs.find((l) => l.label === 'DATATABLE' && /\(X\+\+/i.test(l.value));
    if (!dt || xi < 0 || yi < 0) return null;
    const d = decodeXyData(dt.body.filter((b) => !b.startsWith('##')));
    const n = d.y.length; if (!n) return null;
    const x0 = first[xi] ?? NaN, x1 = last[xi] ?? NaN;
    if (!Number.isFinite(x0) || !Number.isFinite(x1)) return null;
    x = Array.from({ length: n }, (_, i) => x0 + ((x1 - x0) * i) / Math.max(1, n - 1));
    y = d.y.map((v) => v * (fac[yi] ?? 1)); xu = units[xi] ?? xu; yu = units[yi] ?? yu;
  } else {
    const xy = ldrs.find((l) => l.label === 'XYDATA'), pk = ldrs.find((l) => l.label === 'PEAKTABLE' || l.label === 'XYPOINTS' || (l.label === 'DATATABLE' && /\(XY\.\.XY\)/i.test(l.value)));
    if (xy && /\(X\+\+/i.test(xy.value)) {
      const d = decodeXyData(xy.body);
      const n = d.y.length; if (!n) return null;
      const fx = get('FIRSTX'), lx = get('LASTX'), np = get('NPOINTS');
      const x0 = fx !== undefined ? numOr(fx, NaN) : d.lineX[0] * xf;
      let x1 = lx !== undefined ? numOr(lx, NaN) : NaN;
      if (!Number.isFinite(x1)) { const dx = numOr(get('DELTAX'), NaN); x1 = Number.isFinite(dx) ? x0 + dx * (n - 1) : d.lineX[d.lineX.length - 1] * xf; }
      if (!Number.isFinite(x0) || !Number.isFinite(x1)) throw new Error('This file has no usable FIRSTX and LASTX for its data table.');
      if (np && numOr(np, n) !== n) warnings.push(`The header says ${numOr(np, n)} points but ${n} were read.`);
      x = Array.from({ length: n }, (_, i) => x0 + ((x1 - x0) * i) / Math.max(1, n - 1));
      y = d.y.map((v) => v * yf);
    } else if (pk) {
      const body = pk.body.filter((b) => !b.startsWith('##')).join(' ').replace(/\$\$[^\n]*/g, ' ');
      const triple = /\(XYW\.\.XYW\)|\(XYM\.\.XYM\)|\(XYA\.\.XYA\)/i.test(pk.value) ? 3 : 2;
      const groups = body.split(/[;\n]|(?<=\d)\s+(?=[-\d.]+\s*,)/).join(' ').match(/-?\d+\.?\d*(?:[eE][+-]?\d+)?/g) ?? [];
      const nums = groups.map(Number);
      for (let i = 0; i + triple - 1 < nums.length; i += triple) { x.push(nums[i] * xf); y.push(nums[i + 1] * yf); }
      kind = 'sticks';
      if (!x.length) return null;
    } else return null;
  }
  const cleaned = x.map((v, i) => [v, y[i]] as const).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
  if (cleaned.length < 1) return null;
  return { title, dataType, xUnits: xu, yUnits: yu, x: cleaned.map((c) => c[0]), y: cleaned.map((c) => c[1]), kind, meta, warnings };
}

/** Read every spectrum in a JCAMP-DX file (compound LINK files hold several). Throws a plain message when there is none. */
export function parseJcamp(text: string): Spectrum[] {
  const all = readLdrs(text), blocks: Ldr[][] = []; let cur: Ldr[] = [];
  const hasData = (b: Ldr[]) => b.some((l) => DATA_LABELS.includes(l.label));
  for (const l of all) {
    if (l.label === 'TITLE' && cur.some((c) => c.label === 'TITLE')) { if (hasData(cur)) blocks.push(cur); cur = []; }
    cur.push(l);
    if (l.label === 'END') { if (hasData(cur)) blocks.push(cur); cur = []; }
  }
  if (hasData(cur)) blocks.push(cur);
  if (!all.length || !blocks.length) throw new Error('No spectrum data found. A JCAMP-DX file needs ##XYDATA=, ##PEAK TABLE= or ##XYPOINTS=.');
  const out = blocks.map((b, i) => blockToSpectrum(b, i)).filter((s): s is Spectrum => !!s);
  if (!out.length) throw new Error('This JCAMP-DX file has data in a form this viewer does not read yet (for example complex NMR time signals). Export a processed spectrum as CSV or JCAMP XYDATA.');
  return out;
}

/** Two- or more-column text: first column x, every other column a spectrum. */
export function parseColumns(text: string, name: string): Spectrum[] {
  const t = numericColumns(text);
  if (t.cols.length < 2 || t.rows < 2) throw new Error('Paste or open at least two columns: x, then intensity.');
  const out: Spectrum[] = [];
  for (let c = 1; c < t.cols.length; c++) {
    const x: number[] = [], y: number[] = [];
    t.cols[0].forEach((v, i) => { if (Number.isFinite(v) && Number.isFinite(t.cols[c][i])) { x.push(v); y.push(t.cols[c][i]); } });
    if (x.length < 2) continue;
    // sort by x so lines draw left to right
    const o = x.map((_, i) => i).sort((a, b) => x[a] - x[b]);
    out.push({ title: t.cols.length > 2 ? `${name}: ${t.headers[c]}` : name, dataType: '', xUnits: /^col(umn)? ?\d+$/i.test(t.headers[0]) ? '' : t.headers[0], yUnits: /^col(umn)? ?\d+$/i.test(t.headers[c]) ? '' : t.headers[c], x: o.map((i) => x[i]), y: o.map((i) => y[i]), kind: 'line', meta: [], warnings: [] });
  }
  if (!out.length) throw new Error('No row had numbers in both the x column and an intensity column.');
  return out;
}

const mxOf = (a: number[]) => { let m = -Infinity; for (const v of a) if (v > m) m = v; return m; };
const mnOf = (a: number[]) => { let m = Infinity; for (const v of a) if (v < m) m = v; return m; };
export type YKind = 'absorbance' | 'transmittance-pct' | 'transmittance' | 'other';
/** Guess what the y values are from the header text and, for transmittance, their size. */
export function guessYKind(s: Pick<Spectrum, 'yUnits' | 'dataType' | 'y'>): YKind {
  const u = `${s.yUnits} ${s.dataType}`.toUpperCase();
  if (/ABSORB/.test(u)) return 'absorbance';
  if (/TRANSMIT/.test(u)) return mxOf(s.y.filter(Number.isFinite)) > 1.5 ? 'transmittance-pct' : 'transmittance';
  return 'other';
}
export function convertY(y: number[], from: YKind, to: 'absorbance' | 'transmittance'): number[] {
  if (from === 'other' || (from === 'absorbance' && to === 'absorbance') || ((from === 'transmittance' || from === 'transmittance-pct') && to === 'transmittance')) return y.slice();
  if (from === 'absorbance') return y.map((a) => 10 ** -a);   // fraction
  const f = from === 'transmittance-pct' ? 100 : 1;
  return y.map((t) => (t > 0 ? -Math.log10(t / f) : NaN));
}

/** Peaks by prominence, like scipy.signal.find_peaks(prominence=): index, height and prominence of each local maximum. */
export function findPeaks(y: number[], minProm: number): { i: number; y: number; prom: number }[] {
  const n = y.length, out: { i: number; y: number; prom: number }[] = [];
  let i = 1;
  while (i < n - 1) {
    if (y[i - 1] < y[i]) {
      let a = i + 1; while (a < n - 1 && y[a] === y[i]) a++;
      if (y[a] < y[i]) {
        const mid = Math.floor((i + a - 1) / 2); const h = y[mid];
        let lo = mid, lmin = h; while (lo >= 0 && y[lo] <= h) { lmin = Math.min(lmin, y[lo]); lo--; }
        let hi = mid, rmin = h; while (hi < n && y[hi] <= h) { rmin = Math.min(rmin, y[hi]); hi++; }
        const prom = h - Math.max(lmin, rmin);
        if (prom >= minProm) out.push({ i: mid, y: h, prom });
        i = a;
      }
    }
    i++;
  }
  return out;
}

/** Normalise a trace: max = 1 (largest absolute value), area = 1 or min-max; 'none' leaves it. */
export function normaliseTrace(x: number[], y: number[], how: 'none' | 'max' | 'minmax' | 'area'): number[] {
  const ok = y.filter(Number.isFinite); if (how === 'none' || !ok.length) return y.slice();
  if (how === 'max') { const m = Math.max(Math.abs(mxOf(ok)), Math.abs(mnOf(ok))); return m ? y.map((v) => v / m) : y.slice(); }
  if (how === 'minmax') { const lo = mnOf(ok), hi = mxOf(ok); return hi > lo ? y.map((v) => (v - lo) / (hi - lo)) : y.slice(); }
  let a = 0; for (let i = 0; i < x.length - 1; i++) a += Math.abs(((y[i] + y[i + 1]) / 2) * (x[i + 1] - x[i]));
  return a ? y.map((v) => v / a) : y.slice();
}

/** Should the x axis run right to left? IR in wavenumbers and NMR in ppm or Hz are drawn that way. */
export function reverseX(s: Pick<Spectrum, 'xUnits' | 'dataType'>): boolean {
  const u = `${s.xUnits} ${s.dataType}`.toUpperCase();
  return /1\/CM|CM-1|CM\^-1|WAVENUMBER|PPM|HZ|NMR|INFRARED/.test(u) && !/MICRO|NANO|NM\b/.test(s.xUnits.toUpperCase());
}

/** Spectrum as two-column CSV text. */
export function toCsv(s: { x: number[]; y: number[] }, xName = 'x', yName = 'y'): string {
  return [`${xName},${yName}`, ...s.x.map((v, i) => `${+v.toPrecision(12)},${Number.isFinite(s.y[i]) ? +s.y[i].toPrecision(12) : ''}`)].join('\n');
}

/** A made-up infrared-like spectrum for the example (peaks with Lorentzian shapes on a flat baseline); absorbance. */
export function exampleSpectrum(kind: 'ir' | 'ir2' | 'uv' = 'ir'): { x: number[]; y: number[] } {
  const peaks = kind === 'ir' ? [[3300, 0.35, 90], [2960, 0.55, 30], [1715, 0.9, 18], [1450, 0.3, 25], [1170, 0.45, 22]] : kind === 'ir2' ? [[3400, 0.6, 120], [2930, 0.35, 28], [1640, 0.25, 30], [1050, 0.8, 40]] : [[280, 0.6, 12], [350, 0.3, 20]];
  const x: number[] = [], y: number[] = [];
  const lo = kind === 'uv' ? 220 : 650, hi = kind === 'uv' ? 450 : 4000, step = kind === 'uv' ? 1 : 4;
  for (let v = lo; v <= hi; v += step) { x.push(v); y.push(+(0.02 + peaks.reduce((s, [c, a, w]) => s + a / (1 + ((v - c) / (w / 2)) ** 2), 0)).toFixed(5)); }
  return { x, y };
}
