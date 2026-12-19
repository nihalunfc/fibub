// Maths for Script timer (#T2336): how long a script takes to say, and where the 15 / 30 / 60 / 90 s marks fall.
// Typical English speaking rates quoted for presenting and narration are about 120 to 180 words a minute (Toastmasters
// advice is 125 to 150; audiobook narration about 150 to 160); creators speak faster for short videos. These are the
// defaults and the visitor can change them.
export const RATES = { slow: 120, normal: 150, fast: 180 };
export const MARKS = [15, 30, 60, 90];

/** Words as people count them: runs of letters, digits, apostrophes and hyphens. */
export function words(text: string): string[] { return text.match(/[\p{L}\p{N}][\p{L}\p{N}'’\-]*/gu) ?? []; }

/** Seconds to say `n` words at `wpm`, plus a pause for each blank-line break. */
export const secondsFor = (n: number, wpm: number) => (wpm > 0 ? (n / wpm) * 60 : 0);
export function speakTime(text: string, wpm: number, pausePerBreak = 0.5): { words: number; seconds: number; breaks: number } {
  const n = words(text).length, breaks = Math.max(0, text.trim().split(/\n\s*\n/).filter((x) => x.trim()).length - 1);
  return { words: n, seconds: secondsFor(n, wpm) + breaks * pausePerBreak, breaks };
}
export function fmtSecs(s: number): string {
  if (!isFinite(s)) return '0 s';
  const r = Math.round(s * 10) / 10;
  return r >= 60 ? `${Math.floor(r / 60)} min ${Math.round(r % 60)} s` : `${r} s`;
}
/** Where each mark falls: the word number at that second and the few words around it. Only marks inside the script. */
export function markers(text: string, wpm: number, marks = MARKS): { mark: number; wordIndex: number; context: string }[] {
  const w = words(text), out: { mark: number; wordIndex: number; context: string }[] = [];
  for (const m of marks) {
    const idx = Math.round((wpm * m) / 60);
    if (idx > 0 && idx < w.length) out.push({ mark: m, wordIndex: idx, context: `${w.slice(Math.max(0, idx - 4), idx).join(' ')} | ${w.slice(idx, idx + 4).join(' ')}` });
  }
  return out;
}
/** The first sentence, and how long it takes to say. */
export function hook(text: string, wpm: number, limitSec = 3): { sentence: string; words: number; seconds: number; ok: boolean } {
  const t = text.trim(), m = /^[\s\S]*?[.!?…](?=\s|$)|^[^\n]+/.exec(t), s = (m ? m[0] : t).trim(), n = words(s).length, sec = secondsFor(n, wpm);
  return { sentence: s, words: n, seconds: sec, ok: sec <= limitSec + 1e-9 };
}
/** The most words that fit in a length at a pace. */
export const wordsFitting = (seconds: number, wpm: number) => Math.floor((wpm * seconds) / 60);
