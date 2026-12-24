// Course progress as a short code (nihal, 2026-12-24), so learners can move it between devices with no server:
// the same code goes into a "progress code", a QR code, a restore link (/learn/progress/#r=...) or a share.
// Plain TypeScript with no DOM; checks in tests/progress.mjs. The page is src/pages/learn/progress/index.astro.
//
// A lesson is kept as 3 bytes made from its slug (not its position), so old codes and bookmarked links keep
// working when lessons are added or moved; a lesson that no longer exists is skipped. The names come back from
// /learn/progress/lessons.json. A checksum catches codes that were cut short or mistyped.
// Never change the layout of version 1: people keep these links. Add a version 2 beside it instead.
export type Progress = { v: 1; course: string; done: Record<string, string>; quiz: Record<string, [number, number]>; last?: [string, string, string?] };
export type Courses = Record<string, Progress>;
/** /learn/progress/lessons.json: course id -> [name, lessons as [number, slug, title]]. */
export type LessonIndex = Record<string, [name: string, lessons: [n: string, slug: string, title: string][]]>;
export type Decoded = { courses: Courses; saved: string; part: number; parts: number; skipped: number };

const VERSION = 1, DAY = 86400000, START = Date.UTC(2026, 0, 1);
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-.'; // no _ or ~, which chat apps read as formatting
const END = 'Z'; // so a code never ends in - or ., which some apps leave out of a link

export const emptyProgress = (course: string): Progress => ({ v: 1, course, done: {}, quiz: {} });
export const countDone = (p?: Progress | null) => (p ? Object.keys(p.done).length : 0);
export const hasWork = (p?: Progress | null) => !!p && Object.keys(p.done).length + Object.keys(p.quiz).length > 0;

const toDay = (date?: string) => { const t = Date.parse(date ?? ''); return Number.isFinite(t) ? Math.max(1, Math.round((t - START) / DAY) + 1) : 1; };
const fromDay = (d: number) => new Date(START + (Math.min(d, 60000) - 1) * DAY).toISOString().slice(0, 10);

/** 24-bit FNV-1a of a lesson slug; 0 means "none". */
export function slugHash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return ((h >>> 24) ^ (h & 0xffffff)) || 1;
}
function crc16(b: ArrayLike<number>, n: number) {
  let c = 0xffff;
  for (let i = 0; i < n; i++) { c ^= b[i] << 8; for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
  return c;
}
function toText(b: number[]) {
  let s = '';
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0), left = b.length - i;
    s += ABC[n >> 18] + ABC[(n >> 12) & 63] + (left > 1 ? ABC[(n >> 6) & 63] : '') + (left > 2 ? ABC[n & 63] : '');
  }
  return s + END;
}
function toBytes(s: string): number[] | null {
  if (!s.endsWith(END)) return null;
  const out: number[] = [];
  let acc = 0, bits = 0;
  for (const ch of s.slice(0, -1)) {
    const v = ABC.indexOf(ch); if (v < 0) return null;
    acc = ((acc << 6) | v) & 0xffffff; bits += 6;
    if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); }
  }
  return out;
}

/** Pack courses into one code. `part` of `parts` is for a set of QR codes; each one also works alone. */
export function encodeProgress(courses: Courses, today: string, part = 1, parts = 1): string {
  const b: number[] = [VERSION, part, parts];
  const num = (n: number) => { while (n > 127) { b.push((n & 127) | 128); n = Math.floor(n / 128); } b.push(n); };
  const hash = (s?: string) => { const h = s ? slugHash(s) : 0; b.push(h >> 16, (h >> 8) & 255, h & 255); };
  num(toDay(today));
  for (const [id, p] of Object.entries(courses)) {
    b.push(id.length, ...[...id].map((c) => c.charCodeAt(0)));
    hash(p.last?.[0]); num(p.last ? toDay(p.last[2]) : 0);
    // Lessons grouped by the day they were done (0 = quiz tried, lesson not ticked).
    const days = new Map<number, string[]>();
    for (const slug of new Set([...Object.keys(p.done), ...Object.keys(p.quiz)])) {
      const d = p.done[slug] ? toDay(p.done[slug]) : 0;
      days.set(d, [...(days.get(d) ?? []), slug]);
    }
    num(days.size);
    for (const [d, slugs] of days) {
      num(d); num(slugs.length);
      for (const slug of slugs) {
        hash(slug);
        const q = p.quiz[slug];
        if (!q || !q[1]) b.push(0);
        else if (q[1] < 15 && q[0] <= q[1]) b.push((q[1] << 4) | q[0]);
        else b.push(255, Math.min(255, q[0]), Math.min(255, q[1]));
      }
    }
  }
  const c = crc16(b, b.length); b.push(c >> 8, c & 255);
  return toText(b);
}

/** Read a code back. Null when it is not a complete progress code. */
export function decodeProgress(code: string, index: LessonIndex): Decoded | null {
  const b = toBytes(code);
  if (!b || b.length < 6 || b[0] !== VERSION) return null;
  const end = b.length - 2;
  if (crc16(b, end) !== ((b[end] << 8) | b[end + 1])) return null;
  let i = 1, skipped = 0;
  const byte = () => { if (i >= end) throw new Error('short'); return b[i++]; };
  const num = () => { let n = 0, m = 1, v: number; do { v = byte(); n += (v & 127) * m; m *= 128; } while (v & 128); return n; };
  const hash = () => (byte() << 16) | (byte() << 8) | byte();
  try {
    const part = byte(), parts = byte(), saved = fromDay(num()), courses: Courses = {};
    while (i < end) {
      const len = byte(); let id = ''; for (let k = 0; k < len; k++) id += String.fromCharCode(byte());
      const known = Object.hasOwn(index, id) ? new Map(index[id][1].map((l) => [slugHash(l[1]), l])) : null;
      const p = emptyProgress(id), lastHash = hash(), lastDay = num(), last = known?.get(lastHash);
      if (last) p.last = [last[1], `${last[0]} ${last[2]}`, fromDay(lastDay || 1)];
      for (let g = num(); g > 0; g--) {
        const day = num();
        for (let n = num(); n > 0; n--) {
          const l = known?.get(hash()); let q = byte(), score: [number, number] | null = null;
          if (q === 255) score = [byte(), byte()]; else if (q) score = [q & 15, q >> 4];
          if (!l) { skipped++; continue; }
          if (day) p.done[l[1]] = fromDay(day);
          if (score) p.quiz[l[1]] = score;
        }
      }
      if (known) courses[id] = p;
    }
    return { courses, saved, part, parts, skipped };
  } catch { return null; }
}

/** Split into pieces of about `max` lessons, so each QR code stays easy to scan. */
export function splitProgress(courses: Courses, max = 90): Courses[] {
  const out: Courses[] = [{}]; let used = 0;
  for (const [id, p] of Object.entries(courses)) {
    let first = true;
    const slugs = [...new Set([...Object.keys(p.done), ...Object.keys(p.quiz)])];
    for (const slug of slugs.length ? slugs : ['']) {
      const cur = () => out[out.length - 1];
      if (used >= max) { out.push({}); used = 0; }
      if (!cur()[id]) { cur()[id] = emptyProgress(id); used += 6; if (first && p.last) cur()[id].last = p.last; first = false; }
      if (!slug) continue;
      if (p.done[slug]) cur()[id].done[slug] = p.done[slug];
      if (p.quiz[slug]) cur()[id].quiz[slug] = p.quiz[slug];
      used++;
    }
  }
  return out;
}

export const PAGE = '/learn/progress/';
export const linkFor = (code: string, origin: string) => `${origin}${PAGE}#r=${code}`;
export const textCode = (code: string) => `fibub:${code}`;
/** Find codes in whatever was pasted or scanned: a code, a restore link, or a whole message around either. */
export function findCodes(text: string): string[] {
  const grab = (t: string) => [...t.matchAll(/(?:#r=|fibub:)([A-Za-z0-9.-]+)/g)].map((m) => m[1]);
  const direct = grab(text), joined = grab(text.replace(/\s+/g, '')); // some apps break long lines
  const bare = text.trim();
  return [...new Set([...direct, ...joined, ...(/^[A-Za-z0-9.-]{12,}$/.test(bare) ? [bare] : [])])];
}

const SLUG = /^[a-z0-9][a-z0-9-]{0,119}$/, DATE = /^\d{4}-\d\d-\d\d$/;
/** Clean copy of a course's progress from a file or storage: only the expected fields and shapes. Null if it is not one. */
export function cleanProgress(x: unknown): Progress | null {
  const p = x as Progress;
  if (!p || typeof p !== 'object' || p.v !== 1 || typeof p.course !== 'string' || !SLUG.test(p.course) || !p.done || typeof p.done !== 'object') return null;
  const out = emptyProgress(p.course);
  for (const [k, d] of Object.entries(p.done)) if (SLUG.test(k)) out.done[k] = DATE.test(String(d)) ? String(d) : '2026-01-01';
  for (const [k, q] of Object.entries(p.quiz ?? {})) if (SLUG.test(k) && Array.isArray(q) && q.length === 2 && q.every((n) => Number.isInteger(n) && n >= 0 && n < 1000)) out.quiz[k] = [q[0], q[1]];
  if (Array.isArray(p.last) && SLUG.test(String(p.last[0]))) out.last = [p.last[0], String(p.last[1] ?? '').slice(0, 200), DATE.test(String(p.last[2])) ? p.last[2] : '2026-01-01'];
  return out;
}

/** Add `b` to `a`: nothing already done is lost, the better quiz score and the newest place are kept. */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const out: Progress = { ...a, done: { ...a.done }, quiz: { ...a.quiz } };
  for (const [k, d] of Object.entries(b.done)) if (!out.done[k] || d < out.done[k]) out.done[k] = d;
  for (const [k, q] of Object.entries(b.quiz)) { const o = out.quiz[k]; if (!o || q[0] * o[1] > o[0] * q[1]) out.quiz[k] = q; }
  if (b.last && (!a.last || (b.last[2] ?? '') > (a.last[2] ?? '') || !hasWork(a))) out.last = b.last;
  return out;
}
/** How many lessons and quiz scores in `b` are not in `a` yet. */
export function newIn(a: Progress | null | undefined, b: Progress) {
  return Object.keys(b.done).filter((k) => !a?.done[k]).length + Object.keys(b.quiz).filter((k) => !a?.quiz[k]).length;
}
