// Animated text: how each letter moves in each effect, and the timeline. Plain TypeScript, no DOM, so Node can check it.
export type Effect = 'typewriter' | 'pop' | 'bounce' | 'wave' | 'fadeup' | 'highlighter';
export const EFFECTS: { id: Effect; name: string; line: string; loops: boolean }[] = [
  { id: 'typewriter', name: 'Typewriter', line: 'Letters appear one by one with a blinking cursor.', loops: false },
  { id: 'pop', name: 'Pop', line: 'Each letter pops in with a little overshoot.', loops: false },
  { id: 'bounce', name: 'Bounce', line: 'Letters drop in and bounce on the line.', loops: false },
  { id: 'wave', name: 'Wave', line: 'Letters roll up and down in a wave. Loops smoothly.', loops: true },
  { id: 'fadeup', name: 'Fade up', line: 'Letters slide up while fading in.', loops: false },
  { id: 'highlighter', name: 'Highlighter', line: 'A marker pen swipes behind the words.', loops: false },
];
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const easeOutBack = (t: number) => { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeOutBounce = (t: number) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };

export type CharState = { alpha: number; dx: number; dy: number; scale: number; visible: boolean };
/**
 * State of letter `i` of `n` at progress `p` (0 = start, 1 = the animation-in has finished), font size `size`.
 * For the wave, `t` (seconds into the loop) and `loop` (length of the loop in seconds) drive a smooth cycle instead.
 */
export function charState(effect: Effect, i: number, n: number, p: number, size: number, t = 0, loop = 2): CharState {
  const stag = 0.65, start = n > 1 ? (i / (n - 1)) * stag : 0, local = clamp01((p - start) / (1 - stag));
  switch (effect) {
    case 'typewriter': return { alpha: 1, dx: 0, dy: 0, scale: 1, visible: i < Math.floor(p * n + 1e-9) };
    case 'pop': { const s = local <= 0 ? 0 : easeOutBack(local); return { alpha: clamp01(local * 4), dx: 0, dy: 0, scale: s, visible: local > 0 }; }
    case 'bounce': return { alpha: local > 0 ? 1 : 0, dx: 0, dy: -(1 - easeOutBounce(local)) * size * 1.6, scale: 1, visible: local > 0 };
    case 'fadeup': { const e = easeOutCubic(local); return { alpha: e, dx: 0, dy: (1 - e) * size * 0.7, scale: 1, visible: local > 0 }; }
    case 'wave': return { alpha: 1, dx: 0, dy: Math.sin(2 * Math.PI * (t / loop - (n > 1 ? i / n : 0))) * size * 0.18, scale: 1, visible: true };
    case 'highlighter': return { alpha: 1, dx: 0, dy: 0, scale: 1, visible: true };
  }
}
/** How far the marker has swiped (0..1) at progress p. */
export const markerProgress = (p: number) => easeOutCubic(clamp01(p / 0.8));
/** Is the typewriter cursor shown at time t (blinks twice a second)? */
export const cursorOn = (t: number) => Math.floor(t * 2) % 2 === 0;

export type Timeline = { total: number; animIn: number };
/** `seconds` = length of the clip. The animation-in takes `animIn` seconds and then the text holds (the wave loops for the whole clip). */
export function timeline(effect: Effect, seconds: number, nChars: number): Timeline {
  const total = Math.max(0.5, seconds);
  const animIn = effect === 'wave' ? total : effect === 'typewriter' ? Math.min(total * 0.75, Math.max(0.6, nChars * 0.07)) : Math.min(total * 0.6, 0.8 + nChars * 0.03);
  return { total, animIn };
}
export const progressAt = (tl: Timeline, t: number) => clamp01(t / tl.animIn);
export const frameCount = (seconds: number, fps: number) => Math.max(1, Math.round(seconds * fps));

export type Format = { id: string; name: string; w: number; h: number };
export const FORMATS: Format[] = [
  { id: '9x16', name: '9:16 (stories, Reels, Shorts, TikTok)', w: 1080, h: 1920 },
  { id: '1x1', name: 'Square (1:1)', w: 1080, h: 1080 },
  { id: '16x9', name: 'Wide (16:9)', w: 1920, h: 1080 },
];
/** Even-numbered size (video encoders need it) with the longest side at most `maxSide`. */
export function outSize(f: Format, maxSide: number) { const s = Math.min(1, maxSide / Math.max(f.w, f.h)); return { w: Math.max(2, Math.round((f.w * s) / 2) * 2), h: Math.max(2, Math.round((f.h * s) / 2) * 2) }; }

/** Make a transparent-background WebM or a normal MP4/WebM from a canvas drawer. Loads mediabunny when called. */
export async function encodeVideo(draw: (t: number) => void, canvas: OffscreenCanvas | HTMLCanvasElement, seconds: number, fps: number, o: { transparent: boolean; onProgress?: (p: number) => void; cancelled?: () => boolean }) {
  const M = await import('mediabunny');
  let ext: 'mp4' | 'webm' = 'mp4', codec: 'avc' | 'vp9' | 'vp8' = 'avc';
  if (o.transparent || !(await M.canEncodeVideo('avc'))) { ext = 'webm'; codec = (await M.canEncodeVideo('vp9')) ? 'vp9' : 'vp8'; }
  const output = new M.Output({ format: ext === 'mp4' ? new M.Mp4OutputFormat({ fastStart: 'in-memory' }) : new M.WebMOutputFormat(), target: new M.BufferTarget() });
  const src = new M.CanvasSource(canvas, { codec, bitrate: new M.Quality(0.9), keyFrameInterval: 1, alpha: o.transparent ? 'keep' : 'discard' });
  output.addVideoTrack(src);
  await output.start();
  const n = frameCount(seconds, fps);
  try {
    for (let i = 0; i < n; i++) {
      if (o.cancelled?.()) throw new Error('cancelled');
      draw(i / fps); await src.add(i / fps, 1 / fps); o.onProgress?.((i + 1) / n);
    }
  } catch (e) { await output.cancel(); throw e; }
  src.close(); await output.finalize();
  const bytes = new Uint8Array((output.target as InstanceType<typeof M.BufferTarget>).buffer!);
  return { bytes, ext, codec, mime: ext === 'mp4' ? 'video/mp4' : 'video/webm' };
}
