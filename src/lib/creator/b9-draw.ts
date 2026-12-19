// Drawing and media helpers shared by builder 9's video tools (video editor, slideshow, beat sync, lyric video,
// stabiliser): fit a picture or frame into the output (fill, whole with bars, whole over a blurred copy), cover with
// optional zoom/pan, text boxes by position, and reading files into small records. Browser only. Nothing is uploaded.
import { drawFit, sizeOf } from '../video/frames.ts';
import { drawBlurFill } from '../video/fx.ts';
import { drawText, PRESETS, ANIMS, type Anim } from '../video/textfx.ts';

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
export type FitMode = 'cover' | 'contain' | 'blur';
export const FIT_LABELS: Record<FitMode, string> = { cover: 'Fill the screen (edges cut)', contain: 'Show all of it (black bars)', blur: 'Show all of it (blurred background)' };

/** Draw a frame into the whole W×H picture. zoom > 1 and (px, py) in -1..1 move a window over the picture (Ken Burns). */
export function drawFrame(ctx: Ctx, f: CanvasImageSource | null, W: number, H: number, fit: FitMode, zoom = 1, px = 0, py = 0) {
  if (!f) return;
  const { w: sw, h: sh } = sizeOf(f);
  if (!sw || !sh) return;
  if (fit === 'blur') drawBlurFill(ctx, f, sw, sh, W, H);
  ctx.save();
  if (zoom !== 1 || px || py) {
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    // Scale about the centre, then shift by up to the spare margin.
    const sx = (zoom - 1) * W / 2 * px, sy = (zoom - 1) * H / 2 * py;
    ctx.translate(W / 2 - sx, H / 2 - sy); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  }
  drawFit(ctx, f, 0, 0, W, H, fit === 'cover' ? 'cover' : 'contain');
  ctx.restore();
}

export const POS = { top: { y: 0.12, a: 'top' as const }, middle: { y: 0.5, a: 'middle' as const }, bottom: { y: 0.86, a: 'bottom' as const } };

/** Draw one timed text with a preset look and an animation. size = % of the picture width. */
export function drawCaption(ctx: Ctx, text: string, preset: string, anim: string, pos: keyof typeof POS, sizePct: number, W: number, H: number, local: number, len: number, wordStarts?: number[]) {
  const st = (PRESETS[preset] ?? PRESETS.bold).style, p = POS[pos] ?? POS.bottom;
  drawText(ctx, text, { ...st, size: (W * sizePct) / 100 }, { x: W * 0.06, y: H * p.y, w: W * 0.88, anchor: p.a }, (anim in ANIMS ? anim : 'none') as Anim, local, len, wordStarts);
}

export const presetOptions = () => Object.entries(PRESETS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
export const animOptions = () => Object.entries(ANIMS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');

/** What kind of media a file is. */
export const kindOf = (f: File): 'video' | 'image' | 'audio' | null => {
  if (/^video\//.test(f.type) || /\.(mp4|mov|m4v|webm|mkv)$/i.test(f.name)) return 'video';
  if (/^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(f.name)) return 'image';
  if (/^audio\//.test(f.type) || /\.(mp3|wav|m4a|aac|ogg|opus|flac)$/i.test(f.name)) return 'audio';
  return null;
};

/** Wait for a seek on a <video>. */
export const seekTo = (v: HTMLVideoElement, t: number) => new Promise<void>((res) => {
  const tt = Math.max(0, Math.min((v.duration || 0) - 0.01, t));
  if (Math.abs(v.currentTime - tt) < 0.004 && v.readyState >= 2) return res();
  const done = () => { v.removeEventListener('seeked', done); res(); };
  v.addEventListener('seeked', done); v.currentTime = tt;
  setTimeout(done, 1500);
});

/** Open a video file as a <video> element plus a small thumbnail. */
export async function openVideoEl(f: Blob): Promise<{ v: HTMLVideoElement; thumb: string }> {
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  await new Promise<void>((res, rej) => { v.onloadeddata = () => res(); v.onerror = () => rej(new Error('This browser cannot open this video. Try an MP4, or Chrome or Edge.')); v.src = URL.createObjectURL(f); });
  await seekTo(v, Math.min(0.2, (v.duration || 1) / 4));
  return { v, thumb: thumbOf(v, v.videoWidth, v.videoHeight) };
}
export function thumbOf(src: CanvasImageSource, w: number, h: number, size = 96) {
  const c = document.createElement('canvas'), k = size / Math.max(w, h, 1);
  c.width = Math.max(2, Math.round(w * k)); c.height = Math.max(2, Math.round(h * k));
  c.getContext('2d')!.drawImage(src, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.7);
}

export const mmss = (s: number) => { const t = Math.max(0, s), m = Math.floor(t / 60); return `${m}:${(t - m * 60).toFixed(1).padStart(4, '0')}`; };

/** 48 kHz stereo planar from a decoded sound (any rate, mono or more). */
export async function sound48(s: { rate: number; chans: Float32Array[] }): Promise<Float32Array[]> {
  const { resample } = await import('../audio/pcm.ts');
  const ch = s.chans.length === 1 ? [s.chans[0], s.chans[0]] : s.chans.slice(0, 2);
  return ch.map((c) => (s.rate === 48000 ? c : resample(c, s.rate, 48000)));
}
