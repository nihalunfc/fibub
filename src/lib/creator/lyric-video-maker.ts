// Lyric timing maths for the Lyric video maker (#T2333): read and write LRC files, tap-to-time lines, which line is
// showing and how far through it the singer is (karaoke word times). Pure functions, checked in tests/creator-b9.mjs.

export type Line = { text: string; start: number | null };

/** "[mm:ss.xx]" for a time in seconds. */
export const lrcStamp = (t: number) => { const m = Math.floor(t / 60), s = t - m * 60; return `[${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}]`; };

/** Lines to an LRC file (only timed lines, in time order). */
export function toLrc(lines: Line[], title = ''): string {
  const timed = lines.filter((l) => l.start != null && l.text.trim()).sort((a, b) => a.start! - b.start!);
  return (title ? `[ti:${title}]\n` : '') + timed.map((l) => `${lrcStamp(l.start!)}${l.text.trim()}`).join('\n') + '\n';
}

/** Read an LRC file. Lines with several stamps repeat; tags like [ti:..] and word-level <mm:ss.xx> marks are dropped. [offset:ms] is applied. */
export function parseLrc(text: string): Line[] {
  const out: Line[] = [];
  let offset = 0;
  for (const raw of text.split(/\r?\n/)) {
    const off = /^\[offset:\s*(-?\d+)\]/i.exec(raw.trim());
    if (off) { offset = +off[1] / 1000; continue; }
    const stamps = [...raw.matchAll(/\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g)];
    if (!stamps.length) continue;
    const body = raw.replace(/\[[^\]]*\]/g, '').replace(/<\d+:\d+(?:[.:]\d+)?>/g, '').trim();
    for (const m of stamps) {
      const frac = m[3] ? +('0.' + m[3]) : 0;
      out.push({ text: body, start: Math.max(0, +m[1] * 60 + +m[2] + frac - offset) });
    }
  }
  return out.sort((a, b) => a.start! - b.start!);
}

/** One line per row from pasted text (blank rows are kept out). */
export const linesFromText = (s: string): Line[] => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).map((text) => ({ text, start: null }));

/** End times: each line lasts until the next starts (at most `maxLen` s, at least 0.5), the last until `total`. Untimed lines get null. */
export function cues(lines: Line[], total: number, maxLen = 8) {
  const timed = lines.map((l, i) => ({ l, i })).filter((x) => x.l.start != null).sort((a, b) => a.l.start! - b.l.start!);
  return timed.map((x, k) => {
    const next = timed[k + 1]?.l.start ?? total, start = x.l.start!;
    return { index: x.i, text: x.l.text, start, end: Math.max(start + 0.5, Math.min(next, start + maxLen, total)) };
  });
}

/** The cue showing at time t, or null (a gap shows nothing; `hold` keeps a line up until the next one starts). */
export function cueAt<T extends { start: number; end: number }>(cs: T[], t: number, hold = false): T | null {
  let hit: T | null = null;
  for (const c of cs) { if (t >= c.start && (t < c.end || (hold && c === cs[cs.length - 1]))) hit = c; }
  return hit;
}

/** Start time of each word of a line, spread by the number of letters (longer words take longer), over `len` seconds. */
export function wordStarts(text: string, len: number): number[] {
  const w = text.split(/\s+/).filter(Boolean), weights = w.map((x) => x.length + 1), sum = weights.reduce((a, b) => a + b, 0) || 1;
  let acc = 0;
  return w.map((_, i) => { const s = (acc / sum) * len * 0.92; acc += weights[i]; return s; });
}

/** Tap to time: set the start of line `i` to t, enforcing order (later lines keep their times only if still after it). Returns a new array. */
export function tapLine(lines: Line[], i: number, t: number): Line[] {
  return lines.map((l, k) => (k === i ? { ...l, start: t } : k > i && l.start != null && l.start <= t ? { ...l, start: null } : l));
}
