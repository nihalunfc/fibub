// The "pick the subject" part shared by the on-device AI photo tools: open a photo, let the AI find the person
// automatically or let the visitor tap an object, fix the edge with a brush, and hand back the cut-out.
// Markup: src/components/creator/AiSubjectPicker.astro. Models: src/lib/ai/. Nothing leaves the device.
import { personSegmenter, tapSelector, type PersonSegmenter } from '../ai/vision';
import { Cutout } from '../ai/cutout';
import { mergeTaps, photoSize, type Field } from './ai-background-remover';

type Tap = { x: number; y: number; add: boolean; mask?: Field };
type Cv = HTMLCanvasElement;
const mk = (w: number, h: number): Cv => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

export type Picker = {
  /** The photo at its (limited) full size, or null. */
  photo(): Cv | null;
  /** The cut-out as an alpha picture at working size (stretch it over the photo). */
  alpha(): Cv | null;
  /** The cut-out alpha as numbers, at working size. */
  field(): Field | null;
  /** Photo with only the subject kept, at the photo's size or scaled to `maxSide`. */
  cutout(maxSide?: number): Cv | null;
  open(file: Blob): Promise<void>;
  /** Start the models (call once the model box says ready). */
  enable(): Promise<void>;
  onChange(fn: () => void): void;
  setMode(m: 'person' | 'tap'): void;
};

export function mountPicker(root: HTMLElement, opts: { brush?: boolean } = {}): Picker {
  const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector(s) as T;
  const qa = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(root.querySelectorAll(s)) as T[];
  const view = q<Cv>('[data-sp-view]'), say = q('[data-sp-say]'), file = q<HTMLInputElement>('[data-sp-file]');
  const soft = q<HTMLInputElement>('[data-sp-soft]'), grow = q<HTMLInputElement>('[data-sp-grow]'), fine = q<HTMLInputElement>('[data-sp-fine]');
  const size = root.querySelector<HTMLInputElement>('[data-sp-size]');
  let photo: Cv | null = null, small: Cv | null = null, person: PersonSegmenter | null = null, tapper: Awaited<ReturnType<typeof tapSelector>> | null = null;
  let mode: 'person' | 'tap' = 'person', tapMode: 'add' | 'remove' = 'add', brush: 'off' | 'keep' | 'erase' = 'off';
  let raw: Field | null = null, taps: Tap[] = [], base: Cv | null = null, fin: Cv | null = null, enabled = false;
  let keepC: Cv | null = null, eraseC: Cv | null = null, hist: [ImageData, ImageData][] = [];
  const subs: (() => void)[] = [];
  const cutter = new Cutout();
  const changed = () => subs.forEach((f) => f());
  const say_ = (t: string) => { say.textContent = t; };

  const syncUi = () => {
    qa('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    qa('[data-tm]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tm === tapMode && brush === 'off')));
    qa('[data-brush]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.brush === brush)));
    q('[data-sp-taps]').hidden = mode !== 'tap';
    view.style.touchAction = brush === 'off' ? 'manipulation' : 'none';
  };

  async function segment() {
    if (!enabled || !photo || !small) return;
    say_('Finding the subject…');
    await new Promise((r) => setTimeout(r, 20));
    try {
      if (mode === 'person') {
        const m = person!.mask(small);
        raw = { data: m.data, width: m.width, height: m.height };
        if (!raw.data.some((v) => v > 0.5)) say_('No person found. Try "Tap an object" and tap what you want to keep.');
        else say_(opts.brush ? 'Done. Fix the edges with the brush if needed.' : 'Done.');
      } else {
        if (!tapper) { say_('Starting tap-to-select…'); tapper = await tapSelector(); }
        for (const t of taps) if (!t.mask) { const m = tapper!.select(small, { x: t.x, y: t.y }); t.mask = { data: m.data, width: m.width, height: m.height }; }
        const adds = taps.filter((t) => t.add).map((t) => t.mask!), rem = taps.filter((t) => !t.add).map((t) => t.mask!);
        raw = mergeTaps(adds, rem);
        say_(raw ? 'Tap more to add or remove parts.' : 'Tap the thing you want to keep.');
      }
    } catch (e) { say_('The AI could not read this photo: ' + (e as Error).message); raw = null; }
    refine();
  }

  /** Re-run the edge clean-up (sliders) and the brush on the model's mask. */
  function refine() {
    if (!photo) return;
    if (!raw) { base = null; fin = null; draw(); changed(); return; }
    const work = fine.checked ? 1600 : 1024;
    const a = cutter.mask(raw, small!, small!.width, small!.height, { refine: true, soften: +soft.value, grow: +grow.value, hardness: 2.5, work });
    base = mk(a.width, a.height); base.getContext('2d')!.drawImage(a, 0, 0);
    if (!keepC || keepC.width !== base.width) { keepC = mk(base.width, base.height); eraseC = mk(base.width, base.height); hist = []; }
    compose(); draw(); changed();
  }

  function compose() {
    if (!base) return;
    if (!fin || fin.width !== base.width || fin.height !== base.height) fin = mk(base.width, base.height);
    const c = fin.getContext('2d')!;
    c.globalCompositeOperation = 'copy'; c.drawImage(base, 0, 0);
    c.globalCompositeOperation = 'source-over'; c.drawImage(keepC!, 0, 0);
    c.globalCompositeOperation = 'destination-out'; c.drawImage(eraseC!, 0, 0);
    c.globalCompositeOperation = 'source-over';
  }

  function draw() {
    if (!photo) return;
    const maxW = Math.min(900, Math.round(view.parentElement!.clientWidth || 360) * (window.devicePixelRatio > 1 ? 2 : 1));
    const k = Math.min(1, maxW / photo.width);
    view.width = Math.round(photo.width * k); view.height = Math.round(photo.height * k);
    const c = view.getContext('2d')!;
    c.drawImage(photo, 0, 0, view.width, view.height);
    if (fin) {
      const t = mk(view.width, view.height), tc = t.getContext('2d')!;
      tc.fillStyle = 'rgba(190,20,50,0.55)'; tc.fillRect(0, 0, t.width, t.height);
      tc.globalCompositeOperation = 'destination-out'; tc.imageSmoothingQuality = 'high'; tc.drawImage(fin, 0, 0, t.width, t.height);
      c.drawImage(t, 0, 0);
    }
    if (mode === 'tap') for (const p of taps) {
      c.beginPath(); c.arc(p.x * view.width, p.y * view.height, Math.max(7, view.width / 60), 0, Math.PI * 2);
      c.fillStyle = p.add ? '#16a34a' : '#dc2626'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
    }
  }

  // ---- pointer: taps and brush
  const pos = (e: PointerEvent) => { const r = view.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  let down: { x: number; y: number; moved: boolean; last: { x: number; y: number } } | null = null;
  const stamp = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    if (!keepC || !eraseC) return;
    const target = brush === 'keep' ? keepC : eraseC, other = brush === 'keep' ? eraseC : keepC;
    const rad = (+(size?.value ?? 30) / 1000) * target.width * 0.5, steps = Math.max(1, Math.ceil(Math.hypot((b.x - a.x) * target.width, (b.y - a.y) * target.height) / Math.max(1, rad * 0.25)));
    for (const [cv, add] of [[target, true], [other, false]] as [Cv, boolean][]) {
      const c = cv.getContext('2d')!;
      for (let i = 0; i <= steps; i++) {
        const x = (a.x + (b.x - a.x) * i / steps) * cv.width, y = (a.y + (b.y - a.y) * i / steps) * cv.height;
        const g = c.createRadialGradient(x, y, rad * 0.45, x, y, rad);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.globalCompositeOperation = add ? 'source-over' : 'destination-out'; c.fillStyle = g; c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
    }
  };
  view.addEventListener('pointerdown', (e) => {
    if (!photo || !enabled) return;
    const p = pos(e); down = { ...p, moved: false, last: p };
    if (brush !== 'off' && fin) {
      view.setPointerCapture(e.pointerId); e.preventDefault();
      hist.push([keepC!.getContext('2d')!.getImageData(0, 0, keepC!.width, keepC!.height), eraseC!.getContext('2d')!.getImageData(0, 0, eraseC!.width, eraseC!.height)]); if (hist.length > 12) hist.shift();
      stamp(p, p); compose(); draw();
    }
  });
  view.addEventListener('pointermove', (e) => {
    if (!down) return;
    const p = pos(e);
    if (Math.hypot(p.x - down.x, p.y - down.y) > 0.01) down.moved = true;
    if (brush !== 'off' && fin) { stamp(down.last, p); down.last = p; compose(); draw(); }
  });
  const up = async () => {
    if (!down) return; const d = down; down = null;
    if (brush !== 'off') { changed(); return; }
    if (mode === 'tap' && !d.moved && enabled) { taps.push({ x: d.x, y: d.y, add: tapMode === 'add' }); await segment(); }
  };
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', () => { down = null; });

  // ---- controls
  qa('[data-mode]').forEach((b) => b.addEventListener('click', () => { api.setMode(b.dataset.mode as 'person' | 'tap'); }));
  qa('[data-tm]').forEach((b) => b.addEventListener('click', () => { tapMode = b.dataset.tm as 'add' | 'remove'; brush = 'off'; syncUi(); }));
  qa('[data-brush]').forEach((b) => b.addEventListener('click', () => { brush = brush === b.dataset.brush ? 'off' : (b.dataset.brush as 'keep' | 'erase'); syncUi(); }));
  q('[data-sp-undotap]')?.addEventListener('click', () => { taps.pop(); segment(); });
  q('[data-sp-cleartaps]')?.addEventListener('click', () => { taps = []; segment(); });
  q('[data-sp-undobrush]')?.addEventListener('click', () => {
    const h = hist.pop(); if (!h || !keepC || !eraseC) return;
    keepC.getContext('2d')!.putImageData(h[0], 0, 0); eraseC.getContext('2d')!.putImageData(h[1], 0, 0); compose(); draw(); changed();
  });
  q('[data-sp-clearbrush]')?.addEventListener('click', () => { if (!keepC) return; hist = []; for (const c of [keepC, eraseC!]) c.getContext('2d')!.clearRect(0, 0, c.width, c.height); compose(); draw(); changed(); });
  let tmr = 0;
  for (const el of [soft, grow, fine]) el.addEventListener('input', () => { clearTimeout(tmr); tmr = window.setTimeout(refine, 120); });
  window.addEventListener('resize', () => draw());

  async function open(f: Blob) {
    say_('Opening the photo…');
    let bmp: ImageBitmap;
    try { bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }); } catch { say_('That file is not a picture this browser can open (try JPG, PNG or WebP).'); return; }
    const s = photoSize(bmp.width, bmp.height);
    photo = mk(s.w, s.h); const c = photo.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(bmp, 0, 0, s.w, s.h); bmp.close();
    const k = Math.min(1, 1024 / Math.max(s.w, s.h));
    small = mk(s.w * k, s.h * k); small.getContext('2d')!.drawImage(photo, 0, 0, small.width, small.height);
    raw = null; base = null; fin = null; keepC = null; eraseC = null; taps = []; hist = [];
    q('[data-sp-stage]').hidden = false;
    draw();
    if (s.scale < 1) say_(`Large photo scaled to ${s.w} × ${s.h} px to keep your device responsive.`);
    if (enabled) await segment(); else say_('Download the AI model above to cut the subject out.');
  }
  file.addEventListener('change', () => { const f = file.files?.[0]; if (f) open(f); file.value = ''; });
  // Drop a photo on the stage.
  root.addEventListener('dragover', (e) => e.preventDefault());
  root.addEventListener('drop', (e) => { const f = (e as DragEvent).dataTransfer?.files?.[0]; if (f && f.type.startsWith('image/')) { e.preventDefault(); open(f); } });

  const api: Picker = {
    photo: () => photo, alpha: () => fin,
    field() {
      if (!fin) return null;
      const d = fin.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, fin.width, fin.height).data, a = new Float32Array(fin.width * fin.height);
      for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
      return { data: a, width: fin.width, height: fin.height };
    },
    cutout(maxSide) {
      if (!photo || !fin) return null;
      const k = maxSide ? Math.min(1, maxSide / Math.max(photo.width, photo.height)) : 1, c = mk(photo.width * k, photo.height * k), x = c.getContext('2d')!;
      x.imageSmoothingQuality = 'high'; x.drawImage(photo, 0, 0, c.width, c.height);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(fin, 0, 0, c.width, c.height);
      return c;
    },
    open,
    async enable() {
      if (enabled) return;
      say_('Starting the AI…');
      person = await personSegmenter('detail');
      enabled = true; syncUi();
      if (photo) await segment(); else say_('Open a photo to begin.');
    },
    onChange: (fn) => { subs.push(fn); },
    setMode(m) { mode = m; syncUi(); if (photo) { draw(); if (enabled) segment(); } },
  };
  syncUi();
  return api;
}

/** Canvas to a file (PNG, JPEG or WebP). */
export const canvasBlob = (c: HTMLCanvasElement | OffscreenCanvas, type = 'image/png', q?: number): Promise<Blob> =>
  c instanceof HTMLCanvasElement
    ? new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('The browser could not save this picture.'))), type, q))
    : c.convertToBlob({ type, quality: q });

/** Offer a file for download. */
export function saveBlob(b: Blob, name: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
