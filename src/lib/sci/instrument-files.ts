// Readers for the files a patch-clamp rig writes: Axon ABF 2 (pCLAMP 10/11), ABF 1 (pCLAMP 9 and older), Axon text (ATF) and
// HEKA ASCII exports. Written from the documented header layouts (Axon "ABF file format guide": a 512-byte header with a section map
// for ABF 2, a fixed 6144-byte header for ABF 1), with plain DataView reads: nothing is uploaded, and a feature that is not supported
// stops with a message that names it instead of giving wrong numbers. No DOM, so it runs in node for the checks.
import type { Recording } from './patch-clamp-analyser';

export type EpochRow = { letter: string; type: number; typeName: string; level: number; levelInc: number; dur: number; durInc: number; period: number; width: number };
export type DacTable = { dac: number; name: string; units: string; enabled: boolean; fromFile: boolean; holding: number | null; keepLast: boolean; epochs: EpochRow[] };
export type ChannelInfo = { index: number; name: string; units: string; scale: string };
export type InstrumentFile = {
  kind: 'abf2' | 'abf1' | 'atf' | 'heka'; label: string; fileName: string; mode: string; gapFree: boolean;
  creator: string; comment: string; protocolPath: string; started: string; sweepIntervalS: number;
  rateHz: number; dtMs: number; sweeps: number; points: number; channels: ChannelInfo[]; dacs: DacTable[]; notes: string[];
  /** Scaled samples of one channel and sweep, in the channel's own units; `from`/`to` are sample numbers inside the sweep. */
  sweep: (ch: number, sw: number, from?: number, to?: number) => Float64Array;
};

const EPOCH_TYPES: Record<number, string> = { 0: 'Off', 1: 'Step', 2: 'Ramp', 3: 'Pulse train', 4: 'Triangle train', 5: 'Cosine train', 7: 'Biphasic train' };
const MODES: Record<number, string> = { 1: 'variable-length event-driven', 2: 'fixed-length event-driven', 3: 'gap-free', 4: 'high-speed oscilloscope', 5: 'episodic stimulation' };
const MAX_FILE = 400e6;
const latin1 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return s; };
const cleanStr = (s: string) => s.replace(/\0.*$/s, '').trim();
const letter = (n: number) => { let s = ''; for (let k = n; k >= 0; k = Math.floor(k / 26) - 1) s = String.fromCharCode(65 + (k % 26)) + s; return s; };
const dateStr = (ymd: number, secs: number) => { const y = Math.floor(ymd / 10000), m = Math.floor(ymd / 100) % 100, d = ymd % 100; if (y < 1980 || y > 2200 || m < 1 || m > 12 || d < 1 || d > 31) return ''; const p = (n: number) => String(Math.floor(n)).padStart(2, '0'); return `${y}-${p(m)}-${p(d)} ${p(secs / 3600)}:${p((secs % 3600) / 60)}:${p(secs % 60)}`; };

/** What a file looks like from its first bytes. */
export function sniff(b: Uint8Array): 'abf2' | 'abf1' | 'atf' | 'text' | 'binary' {
  const h = latin1(b.subarray(0, 4));
  if (h === 'ABF2') return 'abf2';
  if (h === 'ABF ') return 'abf1';
  if (latin1(b.subarray(0, 3)) === 'ATF') return 'atf';
  const n = Math.min(b.length, 2000); for (let i = 0; i < n; i++) if (b[i] === 0) return 'binary';
  return 'text';
}

// ---------------------------------------------------------------- units
/** Factor that turns a channel's units into pA (currents) or mV (voltages), the units the analysis works in. */
export function analysisUnit(u: string): { dim: 'current' | 'voltage' | 'other'; unit: string; factor: number } {
  const s = u.trim().replace(/[µμ]/g, 'u'), l = s.toLowerCase();
  const cur: Record<string, number> = { fa: 1e-3, pa: 1, na: 1e3, ua: 1e6, ma: 1e9, a: 1e12 }, vol: Record<string, number> = { nv: 1e-6, uv: 1e-3, mv: 1, v: 1e3 };
  if (l in cur) return { dim: 'current', unit: 'pA', factor: cur[l] };
  if (l in vol) return { dim: 'voltage', unit: 'mV', factor: vol[l] };
  return { dim: 'other', unit: u.trim() || '?', factor: 1 };
}

// ---------------------------------------------------------------- the epoch (protocol) table
export type Span = { letter: string; type: number; typeName: string; start: number; end: number; level: number; levelBefore: number };
/** The command waveform's pieces for one sweep (sample numbers per channel). The first epoch starts 1/64 of the way into the sweep, as in Clampex. */
export function epochSpans(t: DacTable, sweep: number, points: number): Span[] {
  const spans: Span[] = [], pre = Math.floor(points / 64), hold = t.holding ?? 0;
  const first = t.keepLast && sweep > 0 ? lastLevel(t, sweep - 1, points) : hold;
  spans.push({ letter: '', type: 1, typeName: 'Hold', start: 0, end: pre, level: first, levelBefore: first });
  let pos = pre, before = first;
  for (const e of t.epochs) {
    if (e.type === 0 && e.dur === 0) continue;
    const dur = e.dur + e.durInc * sweep, level = e.level + e.levelInc * sweep;
    spans.push({ letter: e.letter, type: e.type, typeName: e.typeName, start: pos, end: pos + dur, level, levelBefore: before }); pos += dur; before = level;
  }
  spans.push({ letter: '', type: 1, typeName: 'Hold', start: pos, end: Math.max(points, pos), level: t.keepLast ? before : hold, levelBefore: before });
  return spans;
}
function lastLevel(t: DacTable, sweep: number, points: number): number { const s = epochSpans(t, sweep, points); return s[s.length - 2].level; }
/** The command voltage or current of one sweep as a waveform (steps and ramps only; other epoch types give NaN). */
export function epochWaveform(t: DacTable, sweep: number, points: number): Float64Array {
  const w = new Float64Array(points).fill(NaN);
  for (const s of epochSpans(t, sweep, points)) {
    const a = Math.min(Math.max(s.start, 0), points), b = Math.min(Math.max(s.end, 0), points), n = s.end - s.start;
    for (let i = a; i < b; i++) {
      if (s.type === 1) w[i] = s.level;
      else if (s.type === 2) w[i] = n > 1 ? s.levelBefore + ((s.level - s.levelBefore) * (i - s.start)) / (n - 1) : s.level;
    }
  }
  return w;
}
/** The epoch table as readable rows for the page. */
export function protocolLines(f: InstrumentFile, sweep = 0): string[] {
  const out: string[] = [];
  for (const d of f.dacs) {
    if (!d.enabled) continue;
    if (d.fromFile) { out.push(`DAC ${d.dac}${d.name ? ' (' + d.name + ')' : ''}: the command comes from a stimulus file, which is not stored in the recording.`); continue; }
    for (const s of epochSpans(d, sweep, f.points)) {
      if (!s.letter) continue; const ms = (n: number) => +((n * f.dtMs)).toFixed(3);
      out.push(`DAC ${d.dac} epoch ${s.letter}: ${s.typeName}${s.type === 1 || s.type === 2 ? ` to ${+s.level.toFixed(4)}${d.units ? ' ' + d.units : ''}` : ''}, ${ms(s.end - s.start)} ms, starts at ${ms(s.start)} ms` + (() => { const e = d.epochs.find((x) => x.letter === s.letter); return e && e.levelInc ? `; level changes by ${+e.levelInc.toFixed(4)} each sweep` : ''; })());
    }
  }
  return out;
}

export type StepInfo = { epoch: string; tsMs: number; teMs: number; preStartMs: number; levels: number[]; unit: string; dac: number; varies: boolean };
/** Finds the step that varies from sweep to sweep (or else the first step away from holding) and gives its command in every chosen sweep. */
export function stepProtocol(f: InstrumentFile, sweeps: number[]): StepInfo | null {
  if (!sweeps.length) return null;
  for (const d of f.dacs) {
    if (!d.enabled || d.fromFile) continue;
    const real = d.epochs.filter((e) => !(e.type === 0 && e.dur === 0));
    const vary = real.findIndex((e) => e.type === 1 && e.levelInc !== 0), any = real.findIndex((e) => e.type === 1 && e.dur > 0);
    const k = vary >= 0 ? vary : any; if (k < 0) continue;
    const e = real[k], u = analysisUnit(d.units), s0 = sweeps[0], spans = epochSpans(d, s0, f.points).filter((s) => s.letter), sp = spans[k];
    return { epoch: e.letter, tsMs: sp.start * f.dtMs, teMs: sp.end * f.dtMs, preStartMs: k > 0 ? spans[k - 1].start * f.dtMs : 0, levels: sweeps.map((s) => (e.level + e.levelInc * s) * u.factor), unit: u.dim === 'other' ? d.units : u.unit, dac: d.dac, varies: vary >= 0 };
  }
  return null;
}

/** Analysis windows (ms) from the step epoch: baseline in the stretch before it, the step itself, then skip, peak and steady-state windows scaled to its length. */
export function windowsFromStep(st: StepInfo, base: { b0: number; b1: number; ts: number; te: number; skip: number; peakLen: number; ssLen: number }) {
  const gap = st.tsMs - st.preStartMs, d = st.teMs - st.tsMs;
  return { ...base, ts: st.tsMs, te: st.teMs, b0: gap > 0 ? st.preStartMs + 0.1 * gap : 0, b1: gap > 0 ? st.tsMs - 0.1 * gap : st.tsMs * 0.5, skip: Math.min(0.5, 0.1 * d), peakLen: d / 2, ssLen: d / 6 };
}
/** Evenly spaced commands become a first value and a step; anything else stays a list. */
export function evenSteps(levels: number[]): { first: number; step: number; even: boolean } {
  const df = levels.length > 1 ? levels[1] - levels[0] : 0;
  return { first: levels[0], step: df, even: levels.every((x, i) => Math.abs(x - (levels[0] + i * df)) <= 1e-6 * (1 + Math.abs(df) * levels.length)) };
}

// ---------------------------------------------------------------- picking sweeps
/** "1-5, 8" (1-based) to a list of sweep indices; empty means all. */
export function parseSweepList(text: string, n: number): number[] {
  const t = text.trim(); if (!t) return Array.from({ length: n }, (_, i) => i);
  const out: number[] = [];
  for (const part of t.split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:\s*[-–:]\s*(\d+))?$/); if (!m) throw new Error(`"${part}" is not a sweep number or a range like 3-8.`);
    const a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b < a || b > n) throw new Error(`Sweep ${m[2] ? `range ${a}-${b}` : a} is outside the file, which has sweeps 1 to ${n}.`);
    for (let i = a; i <= b; i++) if (!out.includes(i - 1)) out.push(i - 1);
  }
  return out;
}

/** Turns one channel of an opened file into the table the analysis reads (milliseconds, pA or mV). */
export function toRecording(f: InstrumentFile, ch: number, sweeps: number[], o: { fromMs?: number; toMs?: number } = {}): { rec: Recording; unit: string; factor: number; fromUnit: string; note: string } {
  if (ch < 0 || ch >= f.channels.length) throw new Error('That channel is not in the file.');
  if (!sweeps.length) throw new Error('No sweeps chosen.');
  const c = f.channels[ch], u = analysisUnit(c.units);
  const i0 = Math.max(0, Math.floor((o.fromMs ?? 0) / f.dtMs)), i1 = Math.min(f.points, o.toMs !== undefined && o.toMs > 0 ? Math.ceil(o.toMs / f.dtMs) : f.points);
  if (i1 - i0 < 5) throw new Error('That part of the recording is shorter than 5 samples.');
  if ((i1 - i0) * sweeps.length > 24e6) throw new Error(`That is ${((i1 - i0) * sweeps.length / 1e6).toFixed(1)} million samples, more than a phone browser can hold for analysis. Pick fewer sweeps or a shorter part of the recording.`);
  const data = sweeps.map((s) => { const y = f.sweep(ch, s, i0, i1); if (u.factor !== 1) for (let i = 0; i < y.length; i++) y[i] *= u.factor; return y; });
  const t = Array.from({ length: i1 - i0 }, (_, i) => (i0 + i) * f.dtMs);
  const rec: Recording = { t, sweeps: data, names: sweeps.map((s) => `Sweep ${s + 1}`), unitHint: u.unit, tHint: 'ms', dt: f.dtMs };
  const fromUnit = c.units.trim();
  return { rec, unit: u.unit, factor: u.factor, fromUnit, note: u.factor !== 1 ? `Converted from ${fromUnit} to ${u.unit} (x ${u.factor >= 1e6 ? u.factor.toExponential().replace('e+', 'e') : u.factor}).` : '' };
}

// ---------------------------------------------------------------- ABF (binary)
type Sec = { byte: number; size: number; count: number };
function strTable(u8: Uint8Array, s: Sec): string[] {
  if (s.count < 1 || s.byte + s.size > u8.length) return [];
  const txt = latin1(u8.subarray(s.byte, s.byte + s.size)).replace(/\0+$/, '');
  let start = -1;
  for (const m of ['clampex', 'Clampex', 'EDR3', 'Digidata', 'DigiData', 'axoscope', 'Axoscope', 'clampfit', 'Clampfit', 'pCLAMP', 'AxoGraph']) { const i = txt.indexOf(m); if (i >= 0 && (start < 0 || i < start)) start = i; }
  if (start < 0) { const i = txt.lastIndexOf('\0\0'); start = i >= 0 ? i + 2 : 0; }
  return txt.slice(start).split('\0').map((x) => x.replace(/µ/g, 'µ').trim());
}
const sIdx = (tab: string[], i: number) => (i >= 1 && i <= tab.length ? tab[i - 1] : '');

type Core = { fileName: string; label: string; kind: 'abf1' | 'abf2'; mode: number; fmt: number; dataByte: number; samplesAvail: number; totalDeclared: number; nch: number; episodes: number; seqUs: number; gains: { g: number; off: number }[]; names: string[]; units: string[]; scales: string[]; synch: { start: number; len: number }[] | null; perEpisode: number };
function layout(f: Core, buf: ArrayBuffer): { sweeps: number; points: number; notes: string[]; gapFree: boolean } {
  const notes: string[] = [], nch = f.nch, gapFree = f.mode === 3;
  if (gapFree) { const points = Math.floor(f.samplesAvail / nch); if (points < 5) throw new Error('The file holds fewer than 5 samples per channel.'); if (f.samplesAvail < f.totalDeclared) notes.push(`The file ends early: ${f.samplesAvail} of the ${f.totalDeclared} samples the header promises are there (a recording that was stopped or cut). The available part is shown.`); return { sweeps: 1, points, notes, gapFree }; }
  let sweeps = f.episodes, per = 0;
  if (f.synch && f.synch.length) {
    const lens = new Set(f.synch.map((s) => s.len));
    if (lens.size > 1) throw new Error(`This recording has sweeps of different lengths (${[...lens].slice(0, 3).join(', ')} samples ...), as variable-length event-driven recordings do. This tool needs equal sweeps. Cut the file into equal sweeps in Clampfit first.`);
    per = f.synch[0].len / nch; sweeps = f.synch.length;
  } else {
    if (sweeps < 1) sweeps = 1;
    per = f.totalDeclared / sweeps / nch;
  }
  if (!Number.isInteger(per) || per < 5) { per = Math.floor(per); if (per < 5) throw new Error('The sweep length in the header is not usable (fewer than 5 samples per sweep).'); }
  const have = Math.floor(f.samplesAvail / (per * nch));
  if (have < sweeps) { if (have < 1) throw new Error('The file holds less than one complete sweep.'); notes.push(`The file ends early: ${have} of the ${sweeps} sweeps the header promises are there (a recording that was stopped or cut). The complete sweeps are shown.`); sweeps = have; }
  void buf; return { sweeps, points: per, notes, gapFree };
}

function makeSweepReader(buf: ArrayBuffer, c: Core, sweeps: number, points: number) {
  const dv = new DataView(buf), size = c.fmt === 1 ? 4 : 2;
  return (ch: number, sw: number, from = 0, to = points): Float64Array => {
    if (ch < 0 || ch >= c.nch || sw < 0 || sw >= sweeps) throw new Error('That channel or sweep is not in the file.');
    const a = Math.max(0, from), b = Math.min(points, to), out = new Float64Array(Math.max(0, b - a)), g = c.gains[ch];
    const base = c.dataByte + (sw * points * c.nch + a * c.nch + ch) * size, stride = c.nch * size;
    if (c.fmt === 1) for (let i = 0; i < out.length; i++) out[i] = dv.getFloat32(base + i * stride, true);
    else for (let i = 0; i < out.length; i++) out[i] = dv.getInt16(base + i * stride, true) * g.g + g.off;
    return out;
  };
}

function scaleOf(range: number, res: number, isf: number, sg: number, pg: number, tel: number, tg: number, io: number, so: number, name: string) {
  if (!(res > 0) || !(range > 0)) throw new Error('The header gives an ADC range or resolution of zero, so the samples cannot be turned into volts or amps.');
  if (!isf || !sg || !pg || (tel === 1 && !tg)) throw new Error(`Channel "${name}" has a scale factor of zero in the header (instrument scale ${isf}, signal gain ${sg}, programmable gain ${pg}${tel === 1 ? `, telegraph gain ${tg}` : ''}), so its samples cannot be scaled.`);
  const g = range / res / (isf * sg * pg * (tel === 1 ? tg : 1));
  return { g, off: io - so, text: `x ${(+g.toPrecision(6))} ${io - so ? `+ ${+(io - so).toPrecision(6)}` : ''}`.trim() };
}

function readAbf2(buf: ArrayBuffer, fileName: string): InstrumentFile {
  const dv = new DataView(buf), u8 = new Uint8Array(buf);
  if (buf.byteLength < 512) throw new Error('The file is shorter than an ABF header (512 bytes), so it is cut off or not an ABF file.');
  const sec = (off: number): Sec => ({ byte: dv.getUint32(off, true) * 512, size: dv.getUint32(off + 4, true), count: Number(dv.getBigInt64(off + 8, true)) });
  const ver = [u8[7], u8[6], u8[5], u8[4]].join('.');
  const P = sec(76), A = sec(92), D = sec(108), EP = sec(156), S = sec(220), DA = sec(236), SY = sec(316);
  if (P.count < 1 || P.byte + 512 > buf.byteLength) throw new Error('The protocol section of the header is missing or lies outside the file, so the file is damaged or cut off.');
  const fmt = dv.getUint16(30, true); if (fmt !== 0 && fmt !== 1) throw new Error(`The data format code ${fmt} is not one this tool knows (0 = 16-bit integers, 1 = 32-bit floats).`);
  if (u8[P.byte + 6] !== 0) throw new Error('This file uses ABF data compression (a feature of some Clampex versions). It is not supported: re-save it from Clampfit as an uncompressed ABF, or export it as text.');
  const mode = dv.getInt16(P.byte, true); if (!MODES[mode]) throw new Error(`The operation mode ${mode} in the header is not one this tool knows.`);
  const seqUs = dv.getFloat32(P.byte + 2, true), episodesHdr = dv.getInt32(P.byte + 30, true), range = dv.getFloat32(P.byte + 110, true), res = dv.getInt32(P.byte + 118, true);
  if (A.count < 1 || A.count > 16 || A.byte + A.count * A.size > buf.byteLength) throw new Error('The channel (ADC) section of the header is missing or lies outside the file.');
  if (!(seqUs > 0)) throw new Error('The header gives a sample interval of zero.');
  const strs = strTable(u8, S);
  const names: string[] = [], units: string[] = [], gains: { g: number; off: number }[] = [], scales: string[] = [];
  for (let i = 0; i < A.count; i++) {
    const o = A.byte + i * A.size, nm = sIdx(strs, dv.getInt32(o + 74, true)) || `Channel ${i + 1}`, un = sIdx(strs, dv.getInt32(o + 78, true));
    const sc = scaleOf(range, res, dv.getFloat32(o + 40, true), dv.getFloat32(o + 48, true), dv.getFloat32(o + 28, true), dv.getInt16(o + 2, true), dv.getFloat32(o + 6, true), dv.getFloat32(o + 44, true), dv.getFloat32(o + 52, true), nm);
    names.push(nm); units.push(un || '?'); gains.push(sc); scales.push(fmt === 1 ? 'float samples, no scaling' : sc.text);
  }
  const synch = SY.count > 0 && SY.byte + SY.count * 8 <= buf.byteLength ? Array.from({ length: SY.count }, (_, i) => ({ start: dv.getInt32(SY.byte + i * 8, true), len: dv.getInt32(SY.byte + i * 8 + 4, true) })) : null;
  const size = fmt === 1 ? 4 : 2, avail = Math.max(0, Math.floor((buf.byteLength - DA.byte) / size));
  if (DA.count < 1 || DA.byte >= buf.byteLength) throw new Error('The data section is empty or lies outside the file: there are no samples to read.');
  const core: Core = { fileName, label: 'ABF ' + ver, kind: 'abf2', mode, fmt, dataByte: DA.byte, samplesAvail: Math.min(DA.count, avail), totalDeclared: DA.count, nch: A.count, episodes: episodesHdr, seqUs, gains, names, units, scales, synch, perEpisode: dv.getInt32(P.byte + 22, true) };
  const L = layout(core, buf);
  const dacs: DacTable[] = [];
  for (let d = 0; d < Math.max(D.count, 0) && D.byte + (d + 1) * D.size <= buf.byteLength; d++) {
    const o = D.byte + d * D.size, num = dv.getInt16(o, true), en = dv.getInt16(o + 40, true), src = dv.getInt16(o + 42, true);
    const epochs: EpochRow[] = [];
    for (let i = 0; i < EP.count && EP.byte + (i + 1) * EP.size <= buf.byteLength; i++) {
      const e = EP.byte + i * EP.size; if (dv.getInt16(e + 2, true) !== num) continue;
      const type = dv.getInt16(e + 4, true), n = dv.getInt16(e, true);
      epochs.push({ letter: letter(n), type, typeName: EPOCH_TYPES[type] ?? `type ${type}`, level: dv.getFloat32(e + 6, true), levelInc: dv.getFloat32(e + 10, true), dur: dv.getInt32(e + 14, true), durInc: dv.getInt32(e + 18, true), period: dv.getInt32(e + 22, true), width: dv.getInt32(e + 26, true) });
    }
    const hold = dv.getFloat32(o + 12, true);
    dacs.push({ dac: num, name: sIdx(strs, dv.getInt32(o + 24, true)), units: sIdx(strs, dv.getInt32(o + 28, true)), enabled: en !== 0 && (src === 1 || src === 2), fromFile: src === 2, holding: Number.isFinite(hold) && Math.abs(hold) < 1e6 ? hold : null, keepLast: dv.getInt16(o + 44, true) !== 0, epochs });
  }
  const interval = dv.getFloat32(P.byte + 62, true), d0 = dv.getUint32(16, true), t0 = dv.getUint32(20, true);
  const notes = L.notes.slice(); if (fmt === 1) notes.push('The samples are stored as 32-bit floats, so they are shown as stored.');
  if (!(strs.length)) notes.push('The names and units of the channels could not be found in the file, so they are shown as Channel 1, 2 ... with unit "?".');
  return {
    kind: 'abf2', label: core.label, fileName, mode: MODES[mode], gapFree: L.gapFree, creator: sIdx(strs, dv.getInt32(60, true)), comment: sIdx(strs, dv.getInt32(P.byte + 132, true)), protocolPath: sIdx(strs, dv.getInt32(72, true)),
    started: dateStr(d0, t0 / 1000), sweepIntervalS: interval > 0 ? interval : (L.points * seqUs) / 1e6, rateHz: 1e6 / seqUs, dtMs: seqUs / 1000, sweeps: L.sweeps, points: L.points,
    channels: names.map((n, i) => ({ index: i, name: n, units: units[i], scale: scales[i] })), dacs, notes, sweep: makeSweepReader(buf, core, L.sweeps, L.points),
  };
}

function readAbf1(buf: ArrayBuffer, fileName: string): InstrumentFile {
  const dv = new DataView(buf), u8 = new Uint8Array(buf);
  if (buf.byteLength < 6144) throw new Error('The file is shorter than an ABF 1 header (6144 bytes), so it is cut off or not an ABF file.');
  const version = dv.getFloat32(4, true), mode = dv.getInt16(8, true), fmt = dv.getInt16(100, true);
  if (!MODES[mode]) throw new Error(`The operation mode ${mode} in the header is not one this tool knows.`);
  if (fmt !== 0 && fmt !== 1) throw new Error(`The data format code ${fmt} is not one this tool knows (0 = 16-bit integers, 1 = 32-bit floats).`);
  if (dv.getInt16(14, true) !== 0) throw new Error('This file has "points ignored" at the start of its data section. That header field is not supported, so the numbers could be shifted: export the file as text from Clampfit instead.');
  const total = dv.getInt32(10, true), episodes = dv.getInt32(16, true), nch = dv.getInt16(120, true), interval = dv.getFloat32(122, true), range = dv.getFloat32(244, true), res = dv.getInt32(252, true);
  if (nch < 1 || nch > 16) throw new Error(`The header says ${nch} channels, which is not possible (1 to 16): the file is damaged.`);
  if (!(interval > 0)) throw new Error('The header gives a sample interval of zero.');
  const dataByte = dv.getInt32(40, true) * 512; if (dataByte < 6144 || dataByte >= buf.byteLength) throw new Error('The data section is empty or lies outside the file: there are no samples to read.');
  const names: string[] = [], units: string[] = [], gains: { g: number; off: number }[] = [], scales: string[] = [];
  for (let i = 0; i < nch; i++) {
    const adc = dv.getInt16(410 + 2 * i, true); if (adc < 0 || adc > 15) throw new Error(`The sampling sequence names ADC channel ${adc}, which does not exist (0 to 15): the header is damaged.`);
    const nm = cleanStr(latin1(u8.subarray(442 + 10 * adc, 452 + 10 * adc))) || `Channel ${i + 1}`, un = cleanStr(latin1(u8.subarray(602 + 8 * adc, 610 + 8 * adc))) || '?';
    const tel = version >= 1.6 ? dv.getInt16(4512 + 2 * adc, true) : 0;
    const sc = scaleOf(range, res, dv.getFloat32(922 + 4 * adc, true), dv.getFloat32(1050 + 4 * adc, true), dv.getFloat32(730 + 4 * adc, true), tel, tel === 1 ? dv.getFloat32(4576 + 4 * adc, true) : 1, dv.getFloat32(986 + 4 * adc, true), dv.getFloat32(1114 + 4 * adc, true), nm);
    names.push(nm); units.push(un); gains.push(sc); scales.push(fmt === 1 ? 'float samples, no scaling' : sc.text);
  }
  const size = fmt === 1 ? 4 : 2, avail = Math.floor((buf.byteLength - dataByte) / size), seqUs = interval * nch;
  const core: Core = { fileName, label: 'ABF ' + (Math.round(version * 100) / 100), kind: 'abf1', mode, fmt, dataByte, samplesAvail: Math.min(total, avail), totalDeclared: total, nch, episodes, seqUs, gains, names, units, scales, synch: null, perEpisode: dv.getInt32(138, true) };
  const L = layout(core, buf);
  const dacs: DacTable[] = [];
  for (let d = 0; d < 2; d++) {
    const enable = dv.getInt16(2296 + 2 * d, true), src = dv.getInt16(2300 + 2 * d, true), epochs: EpochRow[] = [];
    for (let k = 0; k < 10; k++) {
      const i = d * 10 + k, type = dv.getInt16(2308 + 2 * i, true);
      epochs.push({ letter: letter(k), type, typeName: EPOCH_TYPES[type] ?? `type ${type}`, level: dv.getFloat32(2348 + 4 * i, true), levelInc: dv.getFloat32(2428 + 4 * i, true), dur: dv.getInt32(2508 + 4 * i, true), durInc: dv.getInt32(2588 + 4 * i, true), period: 0, width: 0 });
    }
    const real = epochs.filter((e) => e.type !== 0 || e.dur !== 0);
    if (!enable && !real.some((e) => e.type !== 0)) continue;
    dacs.push({ dac: d, name: cleanStr(latin1(u8.subarray(1306 + 10 * d, 1316 + 10 * d))), units: cleanStr(latin1(u8.subarray(1346 + 8 * d, 1354 + 8 * d))), enabled: enable !== 0 && (src === 1 || src === 2), fromFile: src === 2, holding: null, keepLast: dv.getInt16(2304 + 2 * d, true) !== 0, epochs: real.filter((e) => e.type !== 0) });
  }
  const notes = L.notes.slice(); if (fmt === 1) notes.push('The samples are stored as 32-bit floats, so they are shown as stored.');
  if (dacs.some((d) => d.enabled)) notes.push('The holding level before the first epoch is not stored in a place this tool reads for ABF 1 files, so only the epochs themselves are listed.');
  return {
    kind: 'abf1', label: core.label, fileName, mode: MODES[mode], gapFree: L.gapFree, creator: cleanStr(latin1(u8.subarray(294, 310))), comment: cleanStr(latin1(u8.subarray(version >= 1.6 ? 5154 : 310, version >= 1.6 ? 5282 : 366))) || cleanStr(latin1(u8.subarray(310, 366))), protocolPath: version >= 1.6 ? cleanStr(latin1(u8.subarray(4898, 5154))) : '',
    started: dateStr(dv.getInt32(20, true), dv.getInt32(24, true)), sweepIntervalS: (L.points * seqUs) / 1e6, rateHz: 1e6 / seqUs, dtMs: seqUs / 1000, sweeps: L.sweeps, points: L.points,
    channels: names.map((n, i) => ({ index: i, name: n, units: units[i], scale: scales[i] })), dacs, notes, sweep: makeSweepReader(buf, core, L.sweeps, L.points),
  };
}

// ---------------------------------------------------------------- text: Axon ATF and HEKA ASCII
function textFile(kind: 'atf' | 'heka', fileName: string, label: string, header: Record<string, string>, tMs: number[], columns: Float64Array[], colUnits: string[], chOf: number[], chNames: string[], extra: string[]): InstrumentFile {
  const n = tMs.length; if (n < 5) throw new Error('Fewer than 5 rows of numbers were found.');
  const dts: number[] = []; for (let i = 1; i < n; i++) dts.push(tMs[i] - tMs[i - 1]);
  const dt = (tMs[n - 1] - tMs[0]) / (n - 1); if (!(dt > 0)) throw new Error('Time must increase from one row to the next.');
  const bad = dts.some((d) => Math.abs(d - dt) > 0.01 * dt + 1e-9); if (bad) throw new Error('The time column is not evenly spaced (the steps differ by more than 1 %), so it is not a regularly sampled recording. Fixed-interval sweeps are needed.');
  const nChan = Math.max(...chOf) + 1, perCh: number[][] = Array.from({ length: nChan }, () => []);
  columns.forEach((_, j) => perCh[chOf[j]].push(j));
  const sweeps = Math.min(...perCh.map((a) => a.length)); if (!sweeps) throw new Error('No data columns were found.');
  const channels = perCh.map((cols, i) => ({ index: i, name: chNames[i] || `Channel ${i + 1}`, units: colUnits[cols[0]] || '?', scale: 'as written in the file' }));
  return {
    kind, label, fileName, mode: sweeps > 1 ? 'sweeps as columns' : 'one trace', gapFree: sweeps === 1, creator: header.creator ?? '', comment: header.Comment ?? header.comment ?? '', protocolPath: '', started: '', sweepIntervalS: 0,
    rateHz: 1000 / dt, dtMs: dt, sweeps, points: n, channels, dacs: [], notes: extra,
    sweep: (ch, sw, from = 0, to = n) => { if (ch < 0 || ch >= nChan || sw < 0 || sw >= sweeps) throw new Error('That channel or sweep is not in the file.'); return columns[perCh[ch][sw]].slice(Math.max(0, from), Math.min(n, to)); },
  };
}
const numRe = /^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/;
const unquote = (s: string) => s.trim().replace(/^"(.*)"$/, '$1').trim();
const unitInLabel = (s: string) => (s.match(/\(\s*([^)]*?)\s*\)\s*$/)?.[1] ?? s.match(/\[\s*([^\]]*?)\s*\]\s*$/)?.[1] ?? '').trim();
const baseOfLabel = (s: string) => s.replace(/\s*[(\[][^)\]]*[)\]]\s*$/, '').trim();
const timeFactor = (u: string, fallback: number) => { const l = u.toLowerCase().replace(/[µμ]/g, 'u'); return l === 's' ? 1000 : l === 'ms' ? 1 : l === 'us' ? 0.001 : fallback; };
function decodeText(buf: ArrayBuffer): string { let t = new TextDecoder('utf-8').decode(buf); if (t.charCodeAt(0) === 0xfeff) t = t.slice(1); return t.replace(/\r\n?/g, '\n'); }

function readAtf(buf: ArrayBuffer, fileName: string): InstrumentFile {
  const lines = decodeText(buf).split('\n');
  const sig = (lines[0] ?? '').trim().split(/\s+/); if (sig[0] !== 'ATF') throw new Error('This does not start with "ATF", so it is not an Axon text file.');
  const cnt = (lines[1] ?? '').trim().split(/\s+/).map(Number); if (cnt.length < 2 || !Number.isInteger(cnt[0]) || !Number.isInteger(cnt[1]) || cnt[0] < 0 || cnt[1] < 2) throw new Error('The second line of an ATF file must give the number of header lines and the number of columns; this one does not.');
  const [nHead, nCols] = cnt, header: Record<string, string> = {}; let signals: string[] = [];
  for (let i = 0; i < nHead; i++) {
    const line = (lines[2 + i] ?? '').trim(); if (!line) continue;
    if ((line.match(/"/g) ?? []).length === 2 && line.includes('=')) { const [k, ...v] = line.replace(/"/g, '').split('='); header[k.trim()] = v.join('=').trim(); }
    else { const it = line.split('\t').map(unquote); const k = it[0].replace(/=$/, '').trim(); header[k] = it.slice(1).join('\t'); if (k === 'Signals') signals = it.slice(1).filter(Boolean); }
  }
  const labels = (lines[2 + nHead] ?? '').split('\t').map(unquote); if (labels.length < nCols) throw new Error(`The header says ${nCols} columns but the column-name line has ${labels.length}.`);
  const rows: number[][] = [];
  for (let i = 3 + nHead; i < lines.length; i++) { const l = lines[i].trim(); if (!l) continue; const c = l.split('\t').map((x) => x.trim()); if (c.length < nCols || !c.slice(0, nCols).every((x) => numRe.test(x))) throw new Error(`Line ${i + 1} is not ${nCols} numbers separated by tabs.`); rows.push(c.slice(0, nCols).map(Number)); }
  const tf = timeFactor(unitInLabel(labels[0]), 1000), tMs = rows.map((r) => r[0] * tf);
  const uniq = [...new Set(signals)], nCh = uniq.length || 1;
  if ((nCols - 1) % nCh !== 0) throw new Error(`There are ${nCols - 1} data columns but ${nCh} signal names, so the columns cannot be shared out between channels.`);
  const cols = Array.from({ length: nCols - 1 }, (_, j) => Float64Array.from(rows, (r) => r[j + 1]));
  const chOf = cols.map((_, j) => j % nCh), units = labels.slice(1).map(unitInLabel);
  const notes = [`Time was read as ${tf === 1000 ? 'seconds' : tf === 1 ? 'milliseconds' : 'microseconds'} from the column name "${labels[0]}".`];
  if (!units.some(Boolean)) notes.push('The column names carry no units, so the signal is shown as "?"; the tool assumes pA for current clamp or mV for voltage clamp only when units say so.');
  return textFile('atf', fileName, 'ATF ' + (sig[1] ?? ''), header, tMs, cols, units, chOf, uniq, notes);
}

function readHeka(buf: ArrayBuffer, fileName: string): InstrumentFile {
  const lines = decodeText(buf).split('\n').filter((l) => l.trim());
  const delim = (l: string) => (l.includes(';') ? ';' : l.includes('\t') ? '\t' : l.includes(',') ? ',' : /\s{2,}| /.test(l.trim()) ? ' ' : ';');
  const hi = lines.findIndex((l) => /\[[^\]]*\]/.test(l) && !/^[-+\d.eE;,\s\t]+$/.test(l)); if (hi < 0) throw new Error('No column names with units in square brackets (like Time[s] and Imon-1[A]) were found in the first lines, which is how a HEKA ASCII export names its columns.');
  const d = delim(lines[hi]), split = (l: string) => (d === ' ' ? l.trim().split(/\s+/) : l.split(d)).map(unquote);
  const labels = split(lines[hi]), rows: number[][] = [];
  for (let i = hi + 1; i < lines.length; i++) { const c = split(lines[i]); if (c.length < labels.length) { if (c.every((x) => !x)) continue; throw new Error(`Line ${i + 1} has ${c.length} values but the column-name line has ${labels.length}.`); } const cc = c.slice(0, labels.length).map((x) => x.replace(',', '.')); if (!cc.every((x) => numRe.test(x))) throw new Error(`Line ${i + 1} has something that is not a number.`); rows.push(cc.map(Number)); }
  if (rows.length < 5) throw new Error('Fewer than 5 rows of numbers were found.');
  const isIdx = (l: string) => /^(index|point|sample|nr|no\.?)$/i.test(baseOfLabel(l)), isTime = (l: string) => /^time/i.test(baseOfLabel(l));
  const dataIdx = labels.map((l, j) => j).filter((j) => !isIdx(labels[j]) && !isTime(labels[j])), timeIdx = labels.map((l, j) => j).filter((j) => isTime(labels[j]));
  if (!timeIdx.length) throw new Error('No time column (a name starting with "Time", like Time[s]) was found.');
  if (!dataIdx.length) throw new Error('No data columns were found next to the time column.');
  const tf = timeFactor(unitInLabel(labels[timeIdx[0]]), 1000), tMs = rows.map((r) => r[timeIdx[0]] * tf);
  if (timeIdx.length > 1) { const t2 = rows.map((r) => r[timeIdx[1]] * timeFactor(unitInLabel(labels[timeIdx[1]]), 1000)); if (t2.some((v, i) => Math.abs(v - tMs[i]) > 1e-6 * (1 + Math.abs(v)))) throw new Error('The sweeps in this export have different time columns, so they are not aligned. Export them on one time base.'); }
  const bases = [...new Set(dataIdx.map((j) => baseOfLabel(labels[j])))], colUnits = dataIdx.map((j) => unitInLabel(labels[j]));
  const cols = dataIdx.map((j) => Float64Array.from(rows, (r) => r[j])), chOf = dataIdx.map((j) => bases.indexOf(baseOfLabel(labels[j])));
  const notes = [`Time was read as ${tf === 1000 ? 'seconds' : tf === 1 ? 'milliseconds' : 'microseconds'} from "${labels[timeIdx[0]]}". HEKA exports write currents in amperes and voltages in volts; they are converted to pA and mV for the analysis.`, 'Columns with the same name are read as the sweeps of one channel, in the order they appear.'];
  return textFile('heka', fileName, 'HEKA ASCII', {}, tMs, cols, colUnits, chOf, bases, notes);
}

/** Opens a recording file from its bytes. Throws an Error with a plain message when the file is not usable. */
export function readInstrumentFile(buf: ArrayBuffer, fileName = ''): InstrumentFile {
  if (buf.byteLength > MAX_FILE) throw new Error(`This file is ${(buf.byteLength / 1e6).toFixed(0)} MB. A browser tab cannot hold that much: cut it in Clampfit or export part of it.`);
  if (buf.byteLength < 8) throw new Error('The file is empty or far too short to be a recording.');
  const k = sniff(new Uint8Array(buf, 0, Math.min(buf.byteLength, 4096)));
  if (k === 'abf2') return readAbf2(buf, fileName);
  if (k === 'abf1') return readAbf1(buf, fileName);
  if (k === 'atf') return readAtf(buf, fileName);
  if (k === 'text') return readHeka(buf, fileName);
  throw new Error('This is a binary file that is not an ABF file (it does not start with "ABF2" or "ABF "). Files from other programs, such as HEKA .dat, WinWCP .wcp, Igor .pxp or NWB, are not supported yet: export them as text first.');
}
