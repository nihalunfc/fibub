// A general "draw every frame" video pipeline for the creator tools (#T2300-#T2366). Each output frame is drawn by the
// tool's own draw() from the matching frames of any number of source videos (or none: pictures only), then encoded
// with the browser's WebCodecs encoder through Mediabunny (MPL-2.0, credited in NOTICE). Sound can be kept, mixed,
// changed or replaced. Loaded with import() so pages stay light. Nothing is uploaded.
import { RATE, even, finish, fitLen, pushPcm, trackPcm, writer, type Cancel, type Made, type Progress } from './compose.ts';

export type { Made, Progress, Cancel };
/** A frame to draw: a canvas from the decoder (render) or a <video> element (live preview). null = no frame at this time. */
export type Frame = CanvasImageSource | null;
export type DrawInfo = { k: number; width: number; height: number; scale: number; fps: number; duration: number };
export type Draw = (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, frames: Frame[], t: number, info: DrawInfo) => void | Promise<void>;

export type SourceSpec = {
  file: Blob;
  /** Source time (seconds) to show at output time t; null = nothing. Default: start + t, while inside the source. */
  time?: (t: number) => number | null;
  /** Play this source backwards (from its end to its start). Decoded in short chunks so it stays fast. */
  reverse?: boolean;
  start?: number; end?: number;
  /** Cap the decoded size (longest side) to save memory. Default 1920. */
  maxSide?: number;
};

export type AudioPlan =
  | 'none'
  /** The sound of `source` (default 0) from its start to end, cut or padded to the output length. */
  | { keep: number; gain?: number }
  /** The sounds of several sources added together, each with its own gain and output offset. */
  | { mix: { source: number; gain?: number; at?: number }[] }
  /** Stereo 48 kHz samples made by the tool. */
  | { pcm: Float32Array[] };

export type RenderOptions = {
  width: number; height: number; fps?: number;
  /** Output length in seconds. Default: the first source's length (start to end). */
  duration?: number;
  draw: Draw;
  audio?: AudioPlan;
  /** Change the sound before it is written (48 kHz stereo in and out). */
  audioFx?: (pcm: Float32Array[], rate: number) => Float32Array[];
  quality?: number; prefer?: 'mp4' | 'webm';
  /** Background for transparent pixels (default black). */
  background?: string;
};

export type Opened = { spec: SourceSpec; input: import('mediabunny').Input; v: import('mediabunny').InputVideoTrack; a: import('mediabunny').InputAudioTrack | null; first: number; start: number; end: number; width: number; height: number; fps: number };

const mb = () => import('mediabunny');
const stopIf = (sig?: Cancel) => { if (sig?.cancelled) throw new Error('cancelled'); };

/** Open a source video: its tracks, length, shown size and frame rate. */
export async function openSource(spec: SourceSpec | Blob): Promise<Opened> {
  const s: SourceSpec = spec instanceof Blob ? { file: spec } : spec;
  const M = await mb();
  const input = new M.Input({ source: new M.BlobSource(s.file), formats: M.ALL_FORMATS });
  const v = await input.getPrimaryVideoTrack();
  if (!v) throw new Error('no-video');
  const [a, dur, first, st] = await Promise.all([input.getPrimaryAudioTrack(), input.computeDuration(), v.getFirstTimestamp(), v.computePacketStats(120)]);
  const start = Math.max(first, s.start ?? first), end = Math.min(dur, s.end ?? dur);
  const k = Math.min(1, (s.maxSide ?? 1920) / Math.max(v.displayWidth, v.displayHeight));
  return { spec: s, input, v, a, first, start, end: Math.max(start + 0.04, end), width: even(v.displayWidth * k), height: even(v.displayHeight * k), fps: st.averagePacketRate || 30 };
}

/** Default time map: start + t while inside [start, end), else null. Reverse: end - t. */
export const sourceTime = (o: Pick<Opened, 'start' | 'end' | 'spec'>, t: number): number | null => {
  if (o.spec.time) return o.spec.time(t);
  const len = o.end - o.start;
  if (t < 0 || t >= len) return null;
  return o.spec.reverse ? o.end - t - 1e-4 : o.start + t;
};

/** Output frame times for n frames at fps. */
export const frameTimes = (n: number, fps: number) => Array.from({ length: n }, (_, k) => k / fps);

/** Frames of one source, one per output time, in order. Reverse sources are decoded in chunks of `chunk` seconds. */
async function* framesFor(M: typeof import('mediabunny'), o: Opened, times: (number | null)[], sig?: Cancel): AsyncGenerator<CanvasImageSource | null> {
  const sink = new M.CanvasSink(o.v, { width: o.width, height: o.height, fit: 'fill', poolSize: 3 });
  if (!o.spec.reverse) {
    const ts = times.map((x) => (x == null ? o.start : Math.min(o.end - 1e-4, Math.max(o.first, x))));
    let k = 0;
    for await (const fr of sink.canvasesAtTimestamps(ts)) { yield times[k++] == null ? null : fr?.canvas ?? null; }
    return;
  }
  // Backwards: walk chunks from the end; inside each chunk decode forwards once, keep bitmaps, hand them out backwards.
  const chunk = 0.5;
  let k = 0;
  while (k < times.length) {
    stopIf(sig);
    const t0 = times[k];
    if (t0 == null) { yield null; k++; continue; }
    const hi = t0 + 1e-3, lo = Math.max(o.first, hi - chunk);
    const got: { ts: number; bmp: ImageBitmap }[] = [];
    for await (const fr of sink.canvases(Math.max(o.first, lo - 0.1), hi)) got.push({ ts: fr.timestamp, bmp: await createImageBitmap(fr.canvas) });
    if (!got.length) { yield null; k++; continue; }
    while (k < times.length) {
      const t = times[k];
      if (t == null) { yield null; k++; continue; }
      if (t < lo && lo > o.first) break;
      let pick = got[0];
      for (const g of got) if (g.ts <= t + 1e-6) pick = g;
      yield pick.bmp; k++;
    }
    for (const g of got) g.bmp.close();
  }
}

/** Sound for the output: 48 kHz stereo of length `len` seconds. */
async function planAudio(M: typeof import('mediabunny'), srcs: Opened[], plan: AudioPlan, len: number): Promise<Float32Array[] | null> {
  const n = Math.round(len * RATE);
  if (plan === 'none') return null;
  if ('pcm' in plan) return plan.pcm.slice(0, 2).map((c) => fitLen(c, n)).concat(plan.pcm.length === 1 ? [fitLen(plan.pcm[0], n)] : []);
  const parts = 'keep' in plan ? [{ source: plan.keep, gain: plan.gain ?? 1, at: 0 }] : plan.mix;
  const out = [new Float32Array(n), new Float32Array(n)];
  let any = false;
  for (const p of parts) {
    const o = srcs[p.source];
    if (!o?.a) continue;
    any = true;
    const pcm = await trackPcm(M, o.a, o.start, o.end);
    if (o.spec.reverse) pcm.forEach((c) => c.reverse());
    const at = Math.round((p.at ?? 0) * RATE), g = p.gain ?? 1;
    for (let c = 0; c < 2; c++) for (let j = 0; j < pcm[c].length && at + j < n; j++) if (at + j >= 0) out[c][at + j] += pcm[c][j] * g;
  }
  return any ? out : null;
}

/** Keep samples inside ±1 by turning the whole mix down if it would clip. Returns the dB it was turned down. */
export function limit(pcm: Float32Array[]): number {
  let peak = 0;
  for (const c of pcm) for (let j = 0; j < c.length; j++) peak = Math.max(peak, Math.abs(c[j]));
  if (peak <= 1) return 0;
  for (const c of pcm) for (let j = 0; j < c.length; j++) c[j] /= peak;
  return 20 * Math.log10(peak);
}

/** Render a new video frame by frame. `sources` may be empty when the tool draws pictures only (then give duration). */
export async function renderVideo(sources: (SourceSpec | Blob)[], o: RenderOptions, onProgress?: Progress, sig?: Cancel): Promise<Made> {
  const M = await mb();
  const srcs = await Promise.all(sources.map(openSource));
  const fps = Math.min(60, Math.max(1, Math.round(o.fps ?? srcs[0]?.fps ?? 30)));
  const duration = o.duration ?? (srcs[0] ? srcs[0].end - srcs[0].start : 0);
  if (!(duration > 0)) throw new Error('no-length');
  const n = Math.max(1, Math.round(duration * fps));
  const width = even(o.width), height = even(o.height);
  // Sources are read whole (so audioFx can loop or reverse them), then cut or padded to the video's length.
  const outN = Math.round((n / fps) * RATE), longest = Math.max(n / fps, ...srcs.map((s) => s.end - s.start));
  let pcm = await planAudio(M, srcs, o.audio ?? 'none', o.audioFx ? longest : n / fps);
  if (pcm && o.audioFx) pcm = o.audioFx(pcm, RATE);
  if (pcm) pcm = pcm.map((c) => fitLen(c, outN));
  const note: string[] = [];
  if (pcm) { const db = limit(pcm); if (db > 0.05) note.push(`The sound was turned down ${db.toFixed(1)} dB so it does not clip.`); }
  // background 'transparent': keep see-through parts (WebM with VP9 alpha; many apps show it as black).
  const clear = o.background === 'transparent';
  const w = await writer({ video: true, audio: !!pcm, quality: o.quality, prefer: clear ? 'webm' : o.prefer });
  const canvas = new OffscreenCanvas(width, height), ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  const vs = new M.CanvasSource(canvas, { codec: w.vcodec, bitrate: w.quality, keyFrameInterval: 2, ...(clear ? { alpha: 'keep' as const } : {}) });
  w.output.addVideoTrack(vs, { frameRate: fps });
  const as = pcm ? new M.AudioSampleSource({ codec: w.acodec, bitrate: new M.Quality(0.75) }) : null;
  if (as) w.output.addAudioTrack(as);
  await w.output.start();
  if (sig) sig.cancel = () => { sig.cancelled = true; };
  const outT = frameTimes(n, fps);
  const iters = srcs.map((s) => framesFor(M, s, outT.map((t) => sourceTime(s, t)), sig));
  const info: DrawInfo = { k: 0, width, height, scale: 1, fps, duration: n / fps };
  try {
    const video = (async () => {
      for (let k = 0; k < n; k++) {
        stopIf(sig);
        const frames: Frame[] = [];
        for (const it of iters) frames.push((await it.next()).value ?? null);
        ctx.save();
        if (clear) ctx.clearRect(0, 0, width, height); else { ctx.fillStyle = o.background ?? '#000'; ctx.fillRect(0, 0, width, height); }
        info.k = k;
        await o.draw(ctx, frames, outT[k], info);
        ctx.restore();
        await vs.add(k / fps, 1 / fps);
        onProgress?.(Math.min(0.999, (k + 1) / n));
      }
    })();
    const audio = as && pcm ? pushPcm(M, as, pcm, 0) : Promise.resolve();
    await Promise.all([video, audio]);
  } catch (e) { await w.output.cancel(); throw e; }
  for (const it of iters) await it.return(undefined);
  vs.close(); as?.close();
  return finish(w, note, { width, height, duration: n / fps });
}

/** Width and height of anything drawable. */
export const sizeOf = (f: CanvasImageSource): { w: number; h: number } => {
  const x = f as any;
  if (x.videoWidth != null) return { w: x.videoWidth, h: x.videoHeight };
  if (x.naturalWidth != null) return { w: x.naturalWidth, h: x.naturalHeight };
  return { w: x.width ?? 0, h: x.height ?? 0 };
};

/** Where a picture of size sw×sh lands inside a box: 'contain' fits all of it, 'cover' fills the box (fx, fy = focus 0..1). */
export function fitRect(sw: number, sh: number, bw: number, bh: number, fit: 'contain' | 'cover' = 'contain', fx = 0.5, fy = 0.5) {
  if (!sw || !sh) return { x: 0, y: 0, w: bw, h: bh };
  const k = fit === 'cover' ? Math.max(bw / sw, bh / sh) : Math.min(bw / sw, bh / sh);
  const w = sw * k, h = sh * k;
  return { x: (bw - w) * fx, y: (bh - h) * fy, w, h };
}

/** Draw a frame into a box (x, y, w, h) with contain or cover fitting. */
export function drawFit(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, f: Frame, x: number, y: number, w: number, h: number, fit: 'contain' | 'cover' = 'cover', fx = 0.5, fy = 0.5) {
  if (!f) return;
  const { w: sw, h: sh } = sizeOf(f);
  if (!sw || !sh) return;
  const r = fitRect(sw, sh, w, h, fit, fx, fy);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.drawImage(f, x + r.x, y + r.y, r.w, r.h);
  ctx.restore();
}

/** Common output shapes for short videos. */
export const SHAPES: Record<string, { w: number; h: number; label: string }> = {
  '9:16': { w: 1080, h: 1920, label: 'Tall 9:16 (Reels, Shorts, TikTok)' },
  '4:5': { w: 1080, h: 1350, label: 'Portrait 4:5 (Instagram feed)' },
  '1:1': { w: 1080, h: 1080, label: 'Square 1:1' },
  '16:9': { w: 1920, h: 1080, label: 'Wide 16:9 (YouTube)' },
};
