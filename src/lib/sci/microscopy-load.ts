// Browser-side loading for the microscopy tools: TIFF stacks (8, 16, 32-bit, many pages), PNG/JPEG/WebP pictures
// and video frames. Everything is read on this page; nothing is uploaded.
import { readStack, type Plane, type Calibration } from './microscopy-stack.ts';

export type Loaded = { name: string; w: number; h: number; planes: Plane[]; bits: number; cal: Calibration; rgb: boolean; /** channels x slices x time as an ImageJ hyperstack file says, only when it says time has more than one point */ layout?: { channels: number; slices: number; frames: number } };
const isTiff = (f: File) => /\.tiff?$/i.test(f.name) || f.type === 'image/tiff';

/** Reads one picture file. A colour picture gives R, G and B planes (a grey picture saved as RGB gives one). */
export async function loadFile(f: File, maxSamples = 150e6, opts: { series?: number } = {}): Promise<Loaded> {
  const base = f.name.replace(/\.[^.]+$/, '');
  if (/\.(nd2|lif)$/i.test(f.name)) return { name: base, ...(await (await import('./microscopy-vendor.ts')).readVendor(f, base, maxSamples, opts)) }; // Nikon ND2, Leica LIF
  if (isTiff(f)) {
    const s = readStack(await f.arrayBuffer(), maxSamples);
    const spp = s.planes.length && s.channels > 0 && s.channels <= 4 && s.slices === 1 && s.frames === 1 ? s.channels : 1;
    s.planes.forEach((p, i) => { p.name = s.planes.length === 1 ? base : spp > 1 ? `${base} ch${i + 1}` : `${base} #${i + 1}`; });
    const layout = s.note === 'ImageJ stack' && s.frames > 1 && s.channels * s.slices * s.frames === s.planes.length ? { channels: s.channels, slices: s.slices, frames: s.frames } : undefined;
    return { name: base, w: s.w, h: s.h, planes: s.planes, bits: s.bits, cal: s.cal, rgb: false, layout };
  }
  const bmp = await createImageBitmap(f), c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  if (c.width * c.height * 3 > maxSamples) throw new Error('This picture is too large for the browser here.');
  const ctx = c.getContext('2d', { willReadFrequently: true })!; ctx.drawImage(bmp, 0, 0);
  const d = ctx.getImageData(0, 0, c.width, c.height).data, n = c.width * c.height;
  const R = new Float32Array(n), G = new Float32Array(n), B = new Float32Array(n); let grey = true;
  for (let i = 0; i < n; i++) { R[i] = d[4 * i]; G[i] = d[4 * i + 1]; B[i] = d[4 * i + 2]; if (grey && (R[i] !== G[i] || G[i] !== B[i])) grey = false; }
  const planes: Plane[] = grey ? [{ name: base, data: R }] : [{ name: `${base} red`, data: R }, { name: `${base} green`, data: G }, { name: `${base} blue`, data: B }];
  return { name: base, w: c.width, h: c.height, planes, bits: 8, cal: {}, rgb: !grey };
}

/** Grey (luminance) of a picture file, for tools that want one plane per image. Colour pictures become 0.299 R + 0.587 G + 0.114 B; TIFF keeps its first plane. */
export async function loadGrey(f: File): Promise<{ w: number; h: number; data: Float32Array; bits: number; cal: Calibration; name: string }> {
  const l = await loadFile(f);
  if (l.planes.length >= 3 && l.rgb) { const [r, g, b] = l.planes.map((p) => p.data), o = new Float32Array(l.w * l.h); for (let i = 0; i < o.length; i++) o[i] = 0.299 * r[i] + 0.587 * g[i] + 0.114 * b[i]; return { w: l.w, h: l.h, data: o, bits: 8, cal: l.cal, name: l.name }; }
  return { w: l.w, h: l.h, data: l.planes[0].data, bits: l.bits, cal: l.cal, name: l.name };
}

/** Natural file-name order (img2 before img10). */
export const byName = (a: File, b: File) => a.name.localeCompare(b.name, undefined, { numeric: true });

/** Grey frames of a video at `fps`, found by seeking (so every frame is the one at that time). */
export async function loadVideoFrames(f: File, fps: number, maxFrames: number, onProgress?: (done: number, total: number) => void, maxSide = 1280): Promise<{ w: number; h: number; frames: Float32Array[]; duration: number }> {
  const url = URL.createObjectURL(f), v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  try {
    await new Promise<void>((ok, bad) => { v.onloadedmetadata = () => ok(); v.onerror = () => bad(new Error('This browser cannot play that video. Try MP4 (H.264) or WebM, or save the frames as a TIFF stack.')); });
    const k = Math.min(1, maxSide / Math.max(v.videoWidth, v.videoHeight)), w = Math.max(1, Math.round(v.videoWidth * k)), h = Math.max(1, Math.round(v.videoHeight * k));
    const total = Math.max(1, Math.min(maxFrames, Math.floor(v.duration * fps))), c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true })!, frames: Float32Array[] = [];
    for (let i = 0; i < total; i++) {
      await new Promise<void>((ok) => { v.onseeked = () => ok(); v.currentTime = Math.min(v.duration - 1e-3, (i + 0.5) / fps); });
      ctx.drawImage(v, 0, 0, w, h);
      const d = ctx.getImageData(0, 0, w, h).data, g = new Float32Array(w * h);
      for (let j = 0; j < g.length; j++) g[j] = 0.299 * d[4 * j] + 0.587 * d[4 * j + 1] + 0.114 * d[4 * j + 2];
      frames.push(g); onProgress?.(i + 1, total);
    }
    return { w, h, frames, duration: v.duration };
  } finally { URL.revokeObjectURL(url); }
}

/** Draws grey/RGBA data to a canvas of its own size. */
export function putRgba(cv: HTMLCanvasElement, rgba: Uint8ClampedArray, w: number, h: number) {
  cv.width = w; cv.height = h; cv.getContext('2d')!.putImageData(new ImageData(rgba as unknown as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0);
}
export function pngBlob(cv: HTMLCanvasElement): Promise<Blob> { return new Promise((ok, bad) => cv.toBlob((b) => (b ? ok(b) : bad(new Error('Could not make the PNG'))), 'image/png')); }

/** Names of the images (Leica LIF) or stage positions (Nikon ND2) in a file, for a picker; `loadFile(f, max, { series: i })` loads the i-th. Empty for anything else. */
export async function listSeries(f: File): Promise<string[]> { return /\.(nd2|lif)$/i.test(f.name) ? (await import('./microscopy-vendor.ts')).listVendorImages(f) : []; }

/** A whole stack in the shape `readStack` returns: a TIFF as before, or a Nikon ND2 or Leica LIF file. */
export async function loadStack(f: File, maxSamples = 150e6, opts: { series?: number } = {}) {
  return /\.(nd2|lif)$/i.test(f.name) ? (await import('./microscopy-vendor.ts')).readVendorStack(f, maxSamples, opts) : readStack(await f.arrayBuffer(), maxSamples);
}
