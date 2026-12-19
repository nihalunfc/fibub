// Maths for YouTube chapters (#T2335): read, check, fix and write a chapter list.
// YouTube Help, "Add chapters to your videos" (checked 2026-12-19): the first timestamp must be 0:00, there must be at
// least three timestamps in ascending order, and each chapter must be at least 10 seconds long.
export const MIN_CHAPTERS = 3, MIN_LEN = 10;
export type Chapter = { t: number; title: string };

/** "1:02:03", "02:03" or "2:03" to seconds; null when it is not a time. */
export function parseTime(s: string): number | null {
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{2})(?:\.\d+)?$/.exec(s.trim());
  if (!m) return null;
  const h = m[1] ? +m[1] : 0, mi = +m[2], se = +m[3];
  if (se > 59 || (m[1] && mi > 59)) return null;
  return h * 3600 + mi * 60 + se;
}
/** Seconds to m:ss, or h:mm:ss from one hour; YouTube accepts both. */
export function fmtTime(t: number): string {
  const s = Math.max(0, Math.floor(t + 1e-9)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
}
/** Chapters from pasted lines like "0:00 Intro", "1:02 - Setup" or "(2:30) Results". Lines without a time are skipped. */
export function parseList(text: string): Chapter[] {
  const out: Chapter[] = [];
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*[\[(]?((?:\d{1,2}:)?\d{1,3}:\d{2})[\])]?\s*[-–—:|]*\s*(.*)$/.exec(line);
    if (!m) continue;
    const t = parseTime(m[1]);
    if (t !== null) out.push({ t, title: m[2].trim() });
  }
  return out;
}
export const toText = (list: Chapter[]) => list.map((c) => `${fmtTime(c.t)} ${c.title}`.trimEnd()).join('\n');

export type Problem = { code: 'first' | 'count' | 'order' | 'short' | 'title' | 'beyond'; text: string; at?: number };
/** Every rule that is broken, in plain words. */
export function validate(list: Chapter[], duration?: number): Problem[] {
  const p: Problem[] = [];
  if (!list.length) return [{ code: 'count', text: `Add at least ${MIN_CHAPTERS} chapters.` }];
  if (list[0].t !== 0) p.push({ code: 'first', text: `The first chapter must start at 0:00 (yours starts at ${fmtTime(list[0].t)}).` });
  if (list.length < MIN_CHAPTERS) p.push({ code: 'count', text: `YouTube needs at least ${MIN_CHAPTERS} chapters (you have ${list.length}).` });
  for (let i = 1; i < list.length; i++) if (list[i].t <= list[i - 1].t) p.push({ code: 'order', text: `${fmtTime(list[i].t)} is not after ${fmtTime(list[i - 1].t)}: the times must go up.`, at: i });
  for (let i = 0; i < list.length - 1; i++) {
    const len = list[i + 1].t - list[i].t;
    if (len > 0 && len < MIN_LEN) p.push({ code: 'short', text: `The chapter at ${fmtTime(list[i].t)} is only ${Math.round(len)} s long. Each must be at least ${MIN_LEN} s.`, at: i });
  }
  if (duration !== undefined && duration > 0) {
    const last = list[list.length - 1];
    if (last.t > duration) p.push({ code: 'beyond', text: `The last chapter (${fmtTime(last.t)}) is after the end of the video (${fmtTime(duration)}).`, at: list.length - 1 });
    else if (duration - last.t < MIN_LEN) p.push({ code: 'short', text: `The last chapter is only ${Math.round(duration - last.t)} s long. Each must be at least ${MIN_LEN} s.`, at: list.length - 1 });
  }
  list.forEach((c, i) => { if (!c.title.trim()) p.push({ code: 'title', text: `The chapter at ${fmtTime(c.t)} has no name.`, at: i }); });
  return p;
}
/** Sort, start at 0:00, drop repeated times and merge chapters that would be shorter than 10 s into the one before. */
export function autoFix(list: Chapter[], duration?: number): { list: Chapter[]; notes: string[] } {
  const notes: string[] = [];
  let s = list.map((c) => ({ t: Math.max(0, Math.floor(c.t)), title: c.title.trim() })).sort((a, b) => a.t - b.t);
  if (duration) { const n = s.length; s = s.filter((c) => c.t < duration - MIN_LEN + 1e-9 || c === s[0]); if (s.length < n) notes.push('Removed chapters that start too close to the end.'); }
  if (s.length && s[0].t !== 0) { notes.push(`Moved the first chapter from ${fmtTime(s[0].t)} to 0:00.`); s[0] = { ...s[0], t: 0 }; }
  const out: Chapter[] = [];
  for (const c of s) {
    const prev = out[out.length - 1];
    if (prev && c.t - prev.t < MIN_LEN) { notes.push(`Dropped "${c.title || fmtTime(c.t)}" (${fmtTime(c.t)}): less than ${MIN_LEN} s after the one before.`); continue; }
    out.push(c);
  }
  if (out.length < MIN_CHAPTERS) notes.push(`There are only ${out.length} chapters: YouTube needs ${MIN_CHAPTERS}.`);
  return { list: out, notes };
}
