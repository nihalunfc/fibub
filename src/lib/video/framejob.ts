// Page side of the shared FrameJob tools (src/components/video/FrameJob.astro): open files, live preview on a canvas
// using the same draw() as the final render, render with progress and Cancel, play the result and download it.
// Each tool passes a FrameSpec. Nothing is uploaded.
import type { Draw, Frame, SourceSpec, AudioPlan, Made } from './frames.ts';
import { sizeText, saveBytes } from '../audio/browser.ts';

export type InputKind = 'video' | 'image' | 'audio';
export type InputSpec = { key: string; label: string; kind: InputKind; optional?: boolean; multiple?: boolean };
export type Sound = { rate: number; chans: Float32Array[] };
export type JobState = {
  root: HTMLElement;
  files: Record<string, File | undefined>;
  videos: Record<string, HTMLVideoElement | undefined>;
  images: Record<string, ImageBitmap | undefined>;
  sounds: Record<string, Sound | undefined>;
  /** Values of every [data-k] control inside the tool's settings, by name. */
  v: Record<string, string>;
  checked: Record<string, boolean>;
};
export type PlanSource = { key: string; time?: (t: number) => number | null; reverse?: boolean; start?: number; end?: number };
export type Plan = {
  width: number; height: number; fps?: number; duration: number;
  sources: PlanSource[]; draw: Draw;
  audio?: AudioPlan; audioFx?: (pcm: Float32Array[], rate: number) => Float32Array[];
  background?: string;
};
export type FrameSpec = {
  inputs: InputSpec[];
  plan: (s: JobState) => Plan | null;
  /** One plain line under the settings. */
  describe?: (s: JobState, p: Plan | null) => string;
  /** File name ending, e.g. "vertical". */
  suffix: string | ((s: JobState) => string);
  /** Called when a file is opened (e.g. to guess a key colour); may change settings. */
  onOpen?: (s: JobState, key: string) => void | Promise<void>;
  /** Make the result some other way (e.g. copy the picture and only change the sound). */
  render?: (s: JobState, onProgress: (p: number) => void, sig: { cancel?: () => void; cancelled?: boolean }) => Promise<Made>;
  previewMax?: number;
};

const seek = (v: HTMLVideoElement, t: number) => new Promise<void>((res) => {
  const tt = Math.max(0, Math.min((v.duration || 0) - 0.01, t));
  if (Math.abs(v.currentTime - tt) < 0.005 && v.readyState >= 2) return res();
  const done = () => { v.removeEventListener('seeked', done); res(); };
  v.addEventListener('seeked', done); v.currentTime = tt;
  setTimeout(done, 1500);
});

export function setupFrameJob(root: HTMLElement, spec: FrameSpec) {
  const $ = <T extends Element>(s: string) => root.querySelector(s) as T;
  const st: JobState = { root, files: {}, videos: {}, images: {}, sounds: {}, v: {}, checked: {} };
  const canvas = $<HTMLCanvasElement>('.fj-canvas'), ctx = canvas.getContext('2d')!;
  const scrub = $<HTMLInputElement>('.fj-scrub'), err = $<HTMLElement>('.fj-err'), planEl = $<HTMLElement>('.fj-plan');
  const go = $<HTMLButtonElement>('.fj-go'), cancelB = $<HTMLButtonElement>('.fj-cancel'), prog = $<HTMLProgressElement>('.fj-prog');
  const playB = $<HTMLButtonElement>('.fj-play');
  if (typeof (window as any).VideoEncoder === 'undefined' && !spec.render) $<HTMLElement>('.fj-none').hidden = false;
  let result: Made | null = null, outUrl = '', playing = false, raf = 0, busy = false, again = false;
  const readCtl = () => {
    root.querySelectorAll<HTMLInputElement>('[data-k]').forEach((el) => {
      const k = el.dataset.k!;
      if (el.type === 'checkbox') st.checked[k] = el.checked;
      else if (el.type === 'radio') { if (el.checked) st.v[k] = el.value; }
      else st.v[k] = el.value;
    });
  };
  const ready = () => spec.inputs.every((i) => i.optional || st.files[i.key]);
  const plan = () => { readCtl(); return ready() ? spec.plan(st) : null; };
  const showErr = (m: string) => { err.textContent = m; err.hidden = !m; };

  const snaps: OffscreenCanvas[] = [];
  async function framesAt(p: Plan, t: number, seekIt: boolean): Promise<Frame[]> {
    const out: Frame[] = [];
    // The same video used twice (loops, boomerangs) needs a still copy of each frame, as one <video> shows one time.
    const dup = new Set(p.sources.map((s) => s.key)).size < p.sources.length;
    for (const [i, s] of p.sources.entries()) {
      const v = st.videos[s.key];
      if (!v) { out.push(null); continue; }
      const start = s.start ?? 0, end = s.end ?? v.duration;
      let tt: number | null = s.time ? s.time(t) : s.reverse ? end - t - 0.02 : start + t;
      if (!s.time && (t < 0 || t >= end - start)) tt = null;
      if (tt == null) { out.push(null); continue; }
      if (seekIt || dup) await seek(v, tt);
      if (dup) {
        const c = (snaps[i] ??= new OffscreenCanvas(2, 2));
        if (c.width !== v.videoWidth || c.height !== v.videoHeight) { c.width = v.videoWidth || 2; c.height = v.videoHeight || 2; }
        c.getContext('2d')!.drawImage(v, 0, 0); out.push(c);
      } else out.push(v);
    }
    return out;
  }
  async function drawAt(t: number, seekIt = true) {
    const p = plan();
    if (!p) return;
    const max = spec.previewMax ?? 540, sc = Math.min(1, max / Math.max(p.width, p.height));
    const w = Math.max(2, Math.round(p.width * sc)), h = Math.max(2, Math.round(p.height * sc));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const frames = await framesAt(p, t, seekIt);
    ctx.save(); ctx.setTransform(sc, 0, 0, sc, 0, 0);
    if (p.background === 'transparent') ctx.clearRect(0, 0, p.width, p.height); else { ctx.fillStyle = p.background ?? '#000'; ctx.fillRect(0, 0, p.width, p.height); }
    try { await p.draw(ctx, frames, t, { k: Math.round(t * (p.fps ?? 30)), width: p.width, height: p.height, scale: sc, fps: p.fps ?? 30, duration: p.duration }); }
    catch (e) { console.warn(e); }
    ctx.restore();
  }
  // One preview draw at a time; changes that arrive meanwhile are folded into one more draw.
  async function refresh() {
    if (playing) return;
    if (busy) { again = true; return; }
    busy = true;
    const p = plan();
    $<HTMLElement>('.fj-set').hidden = !p;
    if (p) {
      scrub.max = String(Math.max(0.01, p.duration)); if (+scrub.value > p.duration) scrub.value = '0';
      planEl.textContent = spec.describe ? spec.describe(st, p) : `${p.width} × ${p.height}, ${p.duration.toFixed(1)} s.`;
      await drawAt(+scrub.value);
      $<HTMLElement>('.fj-time').textContent = `${(+scrub.value).toFixed(1)} s / ${p.duration.toFixed(1)} s`;
    }
    busy = false;
    if (again) { again = false; refresh(); }
  }
  function stopPlay() {
    playing = false; cancelAnimationFrame(raf); playB.textContent = 'Play preview';
    Object.values(st.videos).forEach((v) => v?.pause());
  }
  playB.addEventListener('click', async () => {
    if (playing) { stopPlay(); return; }
    const p = plan(); if (!p) return;
    playing = true; playB.textContent = 'Stop';
    let t0 = +scrub.value; if (t0 >= p.duration - 0.05) t0 = 0;
    // Start each forward source playing at its mapped time; reverse or remapped sources are seeked per frame.
    const live = p.sources.map((s) => !s.reverse && !s.time);
    await framesAt(p, t0, true);
    p.sources.forEach((s, i) => { const v = st.videos[s.key]; if (v && live[i]) { v.muted = true; v.play().catch(() => {}); } });
    const startClock = performance.now() - t0 * 1000;
    const tick = async () => {
      if (!playing) return;
      const t = (performance.now() - startClock) / 1000;
      if (t >= p.duration) { stopPlay(); scrub.value = '0'; refresh(); return; }
      scrub.value = String(t); $<HTMLElement>('.fj-time').textContent = `${t.toFixed(1)} s / ${p.duration.toFixed(1)} s`;
      const any = p.sources.some((s, i) => !live[i]);
      if (any) for (const [i, s] of p.sources.entries()) { if (!live[i] && st.videos[s.key]) await framesAt({ ...p, sources: [s] }, t, true); }
      await drawAt(t, false);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  });
  scrub.addEventListener('input', () => { stopPlay(); refresh(); });
  root.addEventListener('input', (e) => { if ((e.target as HTMLElement).closest('.fj-settings')) refresh(); });
  root.addEventListener('change', (e) => { if ((e.target as HTMLElement).closest('.fj-settings')) refresh(); });

  async function openFile(inp: InputSpec, f: File) {
    showErr('');
    const name = root.querySelector(`[data-name="${inp.key}"]`) as HTMLElement;
    try {
      if (inp.kind === 'video') {
        if (f.size > 2e9) throw new Error('Too big: videos up to 2 GB.');
        const old = st.videos[inp.key]; if (old?.src) URL.revokeObjectURL(old.src);
        const v = old ?? document.createElement('video');
        v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
        await new Promise<void>((res, rej) => { v.onloadeddata = () => res(); v.onerror = () => rej(new Error('This browser cannot open this video. Try an MP4, or Chrome or Edge.')); v.src = URL.createObjectURL(f); });
        st.videos[inp.key] = v;
        name.textContent = `${f.name}: ${v.duration.toFixed(1)} s, ${v.videoWidth} × ${v.videoHeight}, ${sizeText(f.size)}.`;
      } else if (inp.kind === 'image') {
        st.images[inp.key]?.close();
        st.images[inp.key] = await createImageBitmap(f);
        name.textContent = `${f.name}: ${st.images[inp.key]!.width} × ${st.images[inp.key]!.height}.`;
      } else {
        const { decodeFile } = await import('../audio/browser.ts');
        st.sounds[inp.key] = await decodeFile(f);
        const s = st.sounds[inp.key]!;
        name.textContent = `${f.name}: ${(s.chans[0].length / s.rate).toFixed(1)} s.`;
      }
      st.files[inp.key] = f;
      $<HTMLElement>('.fj-out').hidden = true;
      await spec.onOpen?.(st, inp.key);
      scrub.value = '0';
      refresh();
    } catch (e) { showErr((e as Error).message || 'Could not open this file.'); }
  }
  for (const inp of spec.inputs) {
    const el = root.querySelector(`input[type=file][data-in="${inp.key}"]`) as HTMLInputElement;
    const btn = root.querySelector(`[data-open="${inp.key}"]`) as HTMLButtonElement;
    btn?.addEventListener('click', () => el.click());
    el?.addEventListener('change', () => { if (el.files?.[0]) openFile(inp, el.files[0]); });
    const drop = btn?.closest('.fj-drop') as HTMLElement | null;
    drop?.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop?.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop?.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); const f = e.dataTransfer?.files[0]; if (f) openFile(inp, f); });
  }

  const sig: { cancel?: () => void; cancelled?: boolean } = {};
  go.addEventListener('click', async () => {
    const p = plan(); if (!p) return;
    stopPlay(); showErr(''); go.disabled = true; cancelB.hidden = false; prog.hidden = false; prog.value = 0; sig.cancelled = false;
    const t0 = performance.now();
    try {
      if (spec.render) result = await spec.render(st, (x) => (prog.value = x), sig);
      else {
        const { renderVideo } = await import('./frames.ts');
        const sources: SourceSpec[] = p.sources.map((s) => ({ file: st.files[s.key]!, time: s.time, reverse: s.reverse, start: s.start, end: s.end }));
        result = await renderVideo(sources, { width: p.width, height: p.height, fps: p.fps, duration: p.duration, draw: p.draw, audio: p.audio, audioFx: p.audioFx, background: p.background }, (x) => (prog.value = x), sig);
      }
      if (outUrl) URL.revokeObjectURL(outUrl);
      const outBlob = new Blob([result.bytes as BlobPart], { type: result.mime });
      outUrl = URL.createObjectURL(outBlob);
      // The file itself, for the page's own checks (the CSP does not let a page fetch() its blob: links).
      ($<HTMLVideoElement>('.fj-result') as HTMLVideoElement & { madeBlob?: Blob }).madeBlob = outBlob;
      $<HTMLVideoElement>('.fj-result').src = outUrl;
      $<HTMLElement>('.fj-res').textContent = `Done in ${((performance.now() - t0) / 1000).toFixed(1)} s: ${sizeText(result.bytes.length)} ${result.ext.toUpperCase()}${result.width ? `, ${result.width} × ${result.height}` : ''}${result.duration ? `, ${result.duration.toFixed(1)} s` : ''}.` + (result.note.length ? ' ' + result.note.join(' ') : '');
      $<HTMLElement>('.fj-out').hidden = false;
    } catch (e) {
      const m = String((e as Error)?.message ?? e);
      showErr(/cancel/i.test(m) || (e as Error)?.name === 'ConversionCanceledError' ? 'Cancelled.'
        : m === 'no-video' ? 'There is no video picture in this file.'
        : m === 'no-audio-encoder' ? 'This browser cannot encode sound. Try Chrome or Edge.'
        : 'This browser could not make the video. Try Chrome or Edge, a shorter clip, or another file.');
      console.warn(e);
    }
    go.disabled = false; cancelB.hidden = true; prog.hidden = true;
  });
  cancelB.addEventListener('click', () => { sig.cancelled = true; sig.cancel?.(); });
  $<HTMLButtonElement>('.fj-dl').addEventListener('click', () => {
    if (!result) return;
    const first = spec.inputs.map((i) => st.files[i.key]).find(Boolean);
    const base = (first?.name ?? 'video').replace(/\.[^.]+$/, '') || 'video';
    const suf = typeof spec.suffix === 'function' ? spec.suffix(st) : spec.suffix;
    saveBytes(new Blob([result.bytes as BlobPart], { type: result.mime }), `${base}-${suf}.${result.ext}`);
  });
  return { state: st, refresh, setErr: showErr };
}
