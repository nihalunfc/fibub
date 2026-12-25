// Timeline maths for the Video editor (#T2306): clips in order, trims, split, speed, fades, text times, a music track,
// project files. Pure functions with no DOM, checked in tests/creator-b9.mjs. Used by src/tools/video-editor/.

export type Clip = {
  id: number; kind: 'video' | 'image'; file: number;
  /** Video: source seconds kept (in..out). Pictures: unused (0..dur). */
  in: number; out: number;
  /** 0.5 to 2. Video only. */
  speed: number; /** 0 to 2 (1 = as recorded). */ vol: number;
  /** Seconds a picture stays. */ dur: number;
};
export type TextItem = { id: number; text: string; start: number; end: number; preset: string; anim: string; pos: 'top' | 'middle' | 'bottom'; size: number };
export type Music = { file: number | null; vol: number; fadeIn: number; fadeOut: number };
export type Settings = { shape: string; fit: 'contain' | 'cover' | 'blur'; fade: number; res: number };
export type Project = { clips: Clip[]; texts: TextItem[]; music: Music; set: Settings };

export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2];
export const MIN_CLIP = 0.2;
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** How long a clip lasts on the timeline. */
export const clipLen = (c: Clip) => (c.kind === 'image' ? Math.max(MIN_CLIP, c.dur) : Math.max(MIN_CLIP / 2, (c.out - c.in) / clamp(c.speed, 0.25, 4)));

/** Start time and length of every clip, and the total. */
export function layout(clips: Clip[]) {
  let t = 0;
  const rows = clips.map((c) => { const len = clipLen(c), r = { start: t, len }; t += len; return r; });
  return { rows, total: t };
}

/** Which clip shows at timeline time t: its index, seconds into it and the matching source time. -1 when past the end. */
export function locate(clips: Clip[], t: number) {
  const { rows, total } = layout(clips);
  if (!clips.length) return { i: -1, local: 0, src: 0 };
  const tt = clamp(t, 0, Math.max(0, total - 1e-6));
  let i = rows.findIndex((r) => tt >= r.start && tt < r.start + r.len);
  if (i < 0) i = clips.length - 1;
  const local = tt - rows[i].start, c = clips[i];
  return { i, local, src: c.kind === 'image' ? 0 : Math.min(c.out - 1e-3, c.in + local * clamp(c.speed, 0.25, 4)) };
}

/** Fade multiplier 0..1 for a clip: ramps up over the first `fade` seconds and down over the last (the very first clip does not fade in and the last does not fade out, so the video starts and ends on a picture). */
export function fadeAmount(local: number, len: number, fade: number, fadeIn = true, fadeOut = true) {
  const f = Math.min(Math.max(0, fade), len / 2);
  if (f <= 0) return 1;
  return clamp(Math.min(fadeIn ? local / f : 1, fadeOut ? (len - local) / f : 1), 0, 1);
}

/** Split a clip `local` seconds (timeline time inside it) from its start. Returns null when a piece would be too short. */
export function splitClip(c: Clip, local: number, nextId: number): [Clip, Clip] | null {
  const len = clipLen(c);
  if (local < MIN_CLIP || len - local < MIN_CLIP) return null;
  if (c.kind === 'image') return [{ ...c, dur: local }, { ...c, id: nextId, dur: len - local }];
  const cut = c.in + local * c.speed;
  return [{ ...c, out: cut }, { ...c, id: nextId, in: cut }];
}

/** Move the item at `from` so it ends at index `to` (new array). */
export function move<T>(a: T[], from: number, to: number): T[] {
  if (from < 0 || from >= a.length) return a.slice();
  const out = a.slice(), [x] = out.splice(from, 1);
  out.splice(clamp(to, 0, out.length), 0, x);
  return out;
}

/** Trim a video clip's start or end to source seconds, keeping at least MIN_CLIP of picture. `max` = the file's length. */
export function trimClip(c: Clip, which: 'in' | 'out', v: number, max: number): Clip {
  const minSrc = MIN_CLIP * c.speed;
  if (which === 'in') return { ...c, in: clamp(v, 0, c.out - minSrc) };
  return { ...c, out: clamp(v, c.in + minSrc, max) };
}

/** Output sizes. `res` is the short side in pixels (720 or 1080). */
export const SHAPES: Record<string, { w: number; h: number; label: string }> = {
  '9:16': { w: 9, h: 16, label: 'Tall 9:16 (Reels, Shorts, TikTok)' },
  '16:9': { w: 16, h: 9, label: 'Wide 16:9 (YouTube)' },
  '1:1': { w: 1, h: 1, label: 'Square 1:1' },
  '4:5': { w: 4, h: 5, label: 'Portrait 4:5 (Instagram feed)' },
};
export function outSize(shape: string, res = 1080) {
  const s = SHAPES[shape] ?? SHAPES['9:16'], k = res / Math.min(s.w, s.h);
  const ev = (n: number) => Math.max(2, Math.round(n / 2) * 2);
  return { width: ev(s.w * k), height: ev(s.h * k) };
}

/** Text items showing at time t. */
export const textsAt = (texts: TextItem[], t: number) => texts.filter((x) => t >= x.start && t < x.end);

/** Keep a text item inside the video: start >= 0, at least 0.3 s long. */
export function fixText(x: TextItem, total: number): TextItem {
  const start = clamp(x.start, 0, Math.max(0, total - 0.3));
  return { ...x, start, end: clamp(x.end, start + 0.3, Math.max(start + 0.3, total)) };
}

/** Gain for the music at time t: fade in at the start, fade out at the end of `total`. */
export function musicGain(m: Pick<Music, 'vol' | 'fadeIn' | 'fadeOut'>, t: number, total: number) {
  const fi = m.fadeIn > 0 ? clamp(t / m.fadeIn, 0, 1) : 1, fo = m.fadeOut > 0 ? clamp((total - t) / m.fadeOut, 0, 1) : 1;
  return m.vol * Math.min(fi, fo);
}

/** Add `pcm` (planar, 48 kHz) into `out` from sample `at`, times `gain`, with a short fade at both ends (default 8 ms) so cuts do not click. */
export function placePcm(out: Float32Array[], pcm: Float32Array[], at: number, gain: number, ramp = 384) {
  const n = pcm[0]?.length ?? 0;
  for (let c = 0; c < out.length; c++) {
    const src = pcm[Math.min(c, pcm.length - 1)];
    for (let j = 0; j < n; j++) {
      const k = at + j; if (k < 0 || k >= out[c].length) continue;
      const e = Math.min(1, j / ramp, (n - 1 - j) / ramp);
      out[c][k] += src[j] * gain * e;
    }
  }
}

/** Multiply a stretch of samples by a gain curve g(t seconds). */
export function applyCurve(pcm: Float32Array[], rate: number, g: (t: number) => number) {
  for (const ch of pcm) for (let j = 0; j < ch.length; j++) ch[j] *= g(j / rate);
}

/** A project as a small JSON text: settings and edits only, never the media. `files` are names to match later. */
export function saveProject(p: Project, files: { name: string; size: number }[]): string {
  return JSON.stringify({ app: 'fibub-video-editor', v: 1, files, ...p }, null, 1);
}
export function loadProject(text: string): { p: Project; files: { name: string; size: number }[] } {
  const j = JSON.parse(text);
  if (j?.app !== 'fibub-video-editor' || !Array.isArray(j.clips)) throw new Error('This is not a fibub video project file.');
  const num = (x: any, d: number) => (Number.isFinite(+x) ? +x : d);
  const clips: Clip[] = j.clips.map((c: any, k: number) => ({ id: num(c.id, k + 1), kind: c.kind === 'image' ? 'image' : 'video', file: num(c.file, 0), in: num(c.in, 0), out: num(c.out, 1), speed: clamp(num(c.speed, 1), 0.25, 4), vol: clamp(num(c.vol, 1), 0, 2), dur: num(c.dur, 3) }));
  const texts: TextItem[] = (j.texts ?? []).map((x: any, k: number) => ({ id: num(x.id, 1000 + k), text: String(x.text ?? ''), start: num(x.start, 0), end: num(x.end, 2), preset: String(x.preset ?? 'bold'), anim: String(x.anim ?? 'pop'), pos: ['top', 'middle', 'bottom'].includes(x.pos) ? x.pos : 'bottom', size: clamp(num(x.size, 7), 2, 20) }));
  const m = j.music ?? {}, s = j.set ?? {};
  return {
    p: { clips, texts, music: { file: m.file == null ? null : num(m.file, 0), vol: clamp(num(m.vol, 0.6), 0, 2), fadeIn: Math.max(0, num(m.fadeIn, 0)), fadeOut: Math.max(0, num(m.fadeOut, 1.5)) }, set: { shape: String(s.shape ?? '9:16'), fit: s.fit === 'contain' || s.fit === 'blur' ? s.fit : 'cover', fade: Math.max(0, num(s.fade, 0.3)), res: s.res === 720 ? 720 : 1080 } },
    files: Array.isArray(j.files) ? j.files.map((f: any) => ({ name: String(f.name), size: num(f.size, 0) })) : [],
  };
}
