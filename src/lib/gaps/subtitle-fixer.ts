// Subtitle fixer: parse, shift, stretch, convert and check SRT and WebVTT. Plain TypeScript, no DOM.
export type Cue = { start: number; end: number; text: string };
export type Parsed = { cues: Cue[]; format: 'srt' | 'vtt' };
export type Issue = { cue: number; kind: 'fast' | 'veryfast' | 'long' | 'overlap' | 'short' | 'order'; msg: string };

const TS = /(?:(\d{1,3}):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/;

/** "00:01:02,500", "01:02.5" or a plain number of milliseconds. Returns null if it is not a time. */
export function parseTime(s: string): number | null {
  s = s.trim();
  if (/^-?\d+(\.\d+)?$/.test(s)) return Math.round(parseFloat(s));
  const m = TS.exec(s);
  if (!m || m.index !== 0 || m[0].length !== s.length) return null;
  const ms = parseInt((m[4] + '00').slice(0, 3), 10);
  return ((m[1] ? parseInt(m[1], 10) : 0) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10)) * 1000 + ms;
}

export function formatTime(ms: number, fmt: 'srt' | 'vtt'): string {
  ms = Math.max(0, Math.round(ms));
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, r = ms % 1000;
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  return `${p(h)}:${p(m)}:${p(s)}${fmt === 'srt' ? ',' : '.'}${p(r, 3)}`;
}

export function parseSubs(input: string): Parsed {
  const text = input.replace(/^﻿/, '').replace(/\r\n?/g, '\n').trim();
  const format: 'srt' | 'vtt' = /^WEBVTT/.test(text) ? 'vtt' : 'srt';
  const cues: Cue[] = [];
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split('\n');
    const ti = lines.findIndex((l) => l.includes('-->'));
    if (ti < 0 || ti > 1) continue; // header, NOTE, STYLE or junk
    if (/^(NOTE|STYLE|REGION)\b/.test(lines[0])) continue;
    const [a, b] = lines[ti].split('-->');
    const start = parseTime(a), end = parseTime((b || '').trim().split(/\s+/)[0] || '');
    if (start === null || end === null) continue;
    cues.push({ start, end, text: lines.slice(ti + 1).join('\n') });
  }
  return { cues, format };
}

export function shift(cues: Cue[], ms: number): Cue[] {
  return cues.map((c) => ({ ...c, start: Math.max(0, c.start + ms), end: Math.max(0, c.end + ms) }));
}

/** Two sync points: the time a1 in the file should be b1, and a2 should be b2. Everything between is scaled evenly. */
export function stretch(cues: Cue[], a1: number, b1: number, a2: number, b2: number): Cue[] {
  if (a2 === a1) return cues;
  const k = (b2 - b1) / (a2 - a1);
  const f = (t: number) => Math.max(0, Math.round(b1 + (t - a1) * k));
  return cues.map((c) => ({ ...c, start: f(c.start), end: f(c.end) }));
}

export function sortCues(cues: Cue[]): Cue[] {
  return cues.map((c, i) => ({ c, i })).sort((x, y) => x.c.start - y.c.start || x.i - y.i).map((x) => x.c);
}

export function write(cues: Cue[], fmt: 'srt' | 'vtt', renumber = true): string {
  const body = cues.map((c, i) => `${renumber || fmt === 'srt' ? (i + 1) + '\n' : ''}${formatTime(c.start, fmt)} --> ${formatTime(c.end, fmt)}\n${c.text}`).join('\n\n');
  return (fmt === 'vtt' ? 'WEBVTT\n\n' : '') + body + '\n';
}

const plain = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\{\\[^}]*\}/g, '');
export const charsPerSecond = (c: Cue) => { const d = (c.end - c.start) / 1000; return d > 0 ? plain(c.text).replace(/\n/g, '').length / d : Infinity; };

export function check(cues: Cue[], o = { warn: 17, error: 20, line: 42, minMs: 700 }): Issue[] {
  const out: Issue[] = [];
  cues.forEach((c, i) => {
    const n = i + 1, dur = c.end - c.start;
    if (dur <= 0) out.push({ cue: n, kind: 'short', msg: 'ends before or when it starts' });
    else if (dur < o.minMs) out.push({ cue: n, kind: 'short', msg: `shows for only ${dur} ms (under ${o.minMs} ms)` });
    const cps = charsPerSecond(c);
    if (dur > 0 && cps > o.error) out.push({ cue: n, kind: 'veryfast', msg: `reads at ${cps.toFixed(1)} characters a second (over ${o.error})` });
    else if (dur > 0 && cps > o.warn) out.push({ cue: n, kind: 'fast', msg: `reads at ${cps.toFixed(1)} characters a second (over ${o.warn})` });
    for (const l of plain(c.text).split('\n')) if (l.length > o.line) { out.push({ cue: n, kind: 'long', msg: `has a line of ${l.length} characters (over ${o.line})` }); break; }
    if (i > 0) {
      const p = cues[i - 1];
      if (c.start < p.start) out.push({ cue: n, kind: 'order', msg: 'starts before the cue above it' });
      else if (c.start < p.end) out.push({ cue: n, kind: 'overlap', msg: `starts ${p.end - c.start} ms before the cue above it ends` });
    }
  });
  return out;
}
