// Words with times (from on-device Whisper, src/lib/ai/hf.ts) turned into subtitle files and into cuts.
// Pure functions with no DOM; checked in tests/creator-speech.mjs. Used by #T2300 auto-captions and #T2303 filler-word-remover.

export type Word = { text: string; start: number; end: number };
export type Cut = { start: number; end: number };

const pad = (n: number, w = 2) => String(Math.floor(n)).padStart(w, '0');
/** 00:01:02,345 (SRT) or 00:01:02.345 (WebVTT). */
export function stamp(s: number, sep = ','): string {
  const ms = Math.max(0, Math.round(s * 1000));
  return `${pad(ms / 3600000)}:${pad((ms / 60000) % 60)}:${pad((ms / 1000) % 60)}${sep}${pad(ms % 1000, 3)}`;
}

/**
 * Words grouped into caption cues: at most `maxWords` words or `maxChars` letters per cue, and a new cue after a
 * pause longer than `gap` seconds or after a full stop, question or exclamation mark. Each cue lasts from its first
 * word's start to its last word's end (at least `minLen` seconds when there is room before the next cue).
 */
export function cues(words: Word[], o: { maxWords?: number; maxChars?: number; gap?: number; minLen?: number } = {}): Word[] {
  const maxWords = o.maxWords ?? 7, maxChars = o.maxChars ?? 42, gap = o.gap ?? 0.8, minLen = o.minLen ?? 0.7;
  const out: Word[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (!cur.length) return;
    out.push({ text: cur.map((w) => w.text).join(' '), start: cur[0].start, end: cur[cur.length - 1].end });
    cur = [];
  };
  for (const w of words) {
    const t = w.text.trim();
    if (!t) continue;
    const prev = cur[cur.length - 1];
    const len = cur.reduce((s, x) => s + x.text.length + 1, 0) + t.length;
    if (prev && (cur.length >= maxWords || len > maxChars || w.start - prev.end > gap)) flush();
    cur.push({ text: t, start: w.start, end: Math.max(w.end, w.start) });
    if (/[.!?]["')\]]?$/.test(t)) flush();
  }
  flush();
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1]?.start ?? Infinity;
    if (out[i].end - out[i].start < minLen) out[i].end = Math.min(out[i].start + minLen, next);
    if (out[i].end > next) out[i].end = next;
  }
  return out;
}

export const toSrt = (list: Word[]) => list.map((c, i) => `${i + 1}\n${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n');
export const toVtt = (list: Word[]) => 'WEBVTT\n\n' + list.map((c) => `${stamp(c.start, '.')} --> ${stamp(c.end, '.')}\n${c.text}\n`).join('\n');
/** Plain transcript with a [m:ss] time at the start of each cue. */
export const toText = (list: Word[]) => list.map((c) => `[${Math.floor(c.start / 60)}:${pad(c.start % 60)}] ${c.text}`).join('\n');

/** Filler sounds and phrases. `sure` ones are almost never meaningful; the rest depend on the sentence, so start unticked. */
export const FILLERS: { words: string[]; sure: boolean; label: string }[] = [
  { words: ['um', 'umm', 'ummm', 'uh', 'uhh', 'uhm', 'er', 'erm', 'ah', 'eh', 'hmm', 'mm', 'mhm'], sure: true, label: 'um, uh, er, hmm' },
  { words: ['like'], sure: false, label: 'like' },
  { words: ['you know'], sure: false, label: 'you know' },
  { words: ['i mean'], sure: false, label: 'I mean' },
  { words: ['basically'], sure: false, label: 'basically' },
  { words: ['actually'], sure: false, label: 'actually' },
  { words: ['literally'], sure: false, label: 'literally' },
  { words: ['so'], sure: false, label: 'so (at the start of a sentence)' },
  { words: ['kind of', 'sort of'], sure: false, label: 'kind of, sort of' },
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, '').trim();

export type Hit = { kind: string; text: string; start: number; end: number; first: number; last: number };

/**
 * Filler words and repeated words ("I I think", "the the") in a word list. `kinds` are the FILLERS labels to look for;
 * "repeats" adds stutters. "so" only counts at the start of a sentence.
 */
export function findFillers(words: Word[], kinds: Set<string>): Hit[] {
  const out: Hit[] = [];
  const n = words.map((w) => norm(w.text));
  for (let i = 0; i < words.length; i++) {
    let hit: Hit | null = null;
    for (const f of FILLERS) {
      if (!kinds.has(f.label)) continue;
      for (const phrase of f.words) {
        const parts = phrase.split(' ');
        if (parts.every((p, k) => n[i + k] === p)) {
          if (phrase === 'so' && i > 0 && !/[.!?,]$/.test(words[i - 1].text.trim()) && words[i].start - words[i - 1].end < 0.6) continue;
          const last = i + parts.length - 1;
          hit = { kind: f.label, text: words.slice(i, last + 1).map((w) => w.text).join(' '), start: words[i].start, end: words[last].end, first: i, last };
          break;
        }
      }
      if (hit) break;
    }
    if (!hit && kinds.has('repeats') && n[i] && n[i] === n[i + 1]) {
      hit = { kind: 'repeats', text: words[i].text, start: words[i].start, end: words[i + 1].start, first: i, last: i };
    }
    if (hit) { out.push(hit); i = hit.last; }
  }
  return out;
}

/** Long gaps between words (seconds), each trimmed to leave `keep` seconds of pause. */
export function findGaps(words: Word[], minGap: number, keep: number): Hit[] {
  const out: Hit[] = [];
  for (let i = 1; i < words.length; i++) {
    const a = words[i - 1].end, b = words[i].start;
    if (b - a >= minGap && b - a > 2 * keep) out.push({ kind: 'pause', text: `${(b - a).toFixed(1)} s pause`, start: a + keep, end: b - keep, first: i, last: i - 1 });
  }
  return out;
}

/** Cuts in time order with overlaps joined; `pad` widens each by that much on both sides (clamped to 0..total). */
export function mergeCuts(list: Cut[], pad: number, total: number): Cut[] {
  const s = list.map((c) => ({ start: Math.max(0, c.start - pad), end: Math.min(total, c.end + pad) })).filter((c) => c.end > c.start).sort((a, b) => a.start - b.start);
  const out: Cut[] = [];
  for (const c of s) {
    const last = out[out.length - 1];
    if (last && c.start <= last.end) last.end = Math.max(last.end, c.end);
    else out.push({ ...c });
  }
  return out;
}
