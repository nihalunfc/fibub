// Browser-side loading for the microscopy tools: TIFF stacks (8, 16, 32-bit, many pages), PNG/JPEG/WebP pictures
// and video frames. Everything is read on this page; nothing is uploaded.
import { readStack, type Plane, type Calibration } from './microscopy-stack.ts';
import { readTags } from './tiff.ts';

export type Loaded = { name: string; w: number; h: number; planes: Plane[]; bits: number; cal: Calibration; rgb: boolean; /** channels x slices x time as an ImageJ hyperstack file says, only when it says time has more than one point */ layout?: { channels: number; slices: number; frames: number }; /** plain-English remarks about what was loaded or left out (pyramid levels, other series, files of a set still needed) */ notes?: string[]; /** channel names from the file, when it has them */ channelNames?: string[] };
const isTiff = (f: File) => /\.(tiff?|btf|tf[28]|ome\.tiff?)$/i.test(f.name) || f.type === 'image/tiff';
/** A browser cannot hold much more than 2 GB in one piece. */
const TIFF_BYTES_MAX = 2 ** 31 - 1;
const tooBig = (f: File) => new Error(`${f.name} is ${(f.size / 1e9).toFixed(1)} GB, more than a browser can read into memory at once (about 2 GB). Save a smaller part of it, such as fewer time points or one channel, or crop it, and open that.`);

/** Reads one picture file. A colour picture gives R, G and B planes (a grey picture saved as RGB gives one). */
export async function loadFile(f: File, maxSamples = 150e6, opts: { /** which image of an OME-TIFF with several (0 = the first) */ series?: number; /** the other files of a multi-file OME-TIFF set, picked together with the first */ siblings?: File[] } = {}): Promise<Loaded> {
  const base = f.name.replace(/\.[^.]+$/, '').replace(/\.ome$/i, '');
  if (/\.(nd2|lif)$/i.test(f.name)) { // Nikon ND2, Leica LIF: their own modules, loaded only when such a file is opened
    const { note, ...v } = await (await import('./microscopy-vendor.ts')).readVendor(f, base, maxSamples, opts);
    return { name: base, ...v, notes: note ? [note] : undefined };
  }
  if (/\.czi$/i.test(f.name)) { // Zeiss CZI: its own module, loaded only when such a file is opened
    const r = await (await import('./microscopy-czi.ts')).readCzi({ size: f.size, read: (o, l) => f.slice(o, o + l).arrayBuffer() }, base, maxSamples);
    return { name: base, w: r.w, h: r.h, planes: r.planes, bits: r.bits, cal: r.cal, rgb: r.rgb, layout: r.planes.length > 1 && !r.rgb ? { channels: r.channels, slices: r.slices, frames: r.frames } : undefined, notes: r.note ? [r.note] : undefined };
  }
  if (isTiff(f)) {
    if (f.size > TIFF_BYTES_MAX) throw tooBig(f);
    const buf = await f.arrayBuffer();
    if (/<(\w+:)?OME[\s>]/.test(String(readTags(buf).tags.get(270)?.values ?? '').slice(0, 4000))) {
      // OME-TIFF: sizes, calibration, channel names and the plane order come from its OME-XML.
      const { readOme } = await import('./microscopy-ome.ts');
      const more = await Promise.all((opts.siblings ?? []).filter((g) => g !== f && g.name !== f.name && isTiff(g) && g.size <= TIFF_BYTES_MAX).map(async (g) => ({ name: g.name, buf: await g.arrayBuffer() })));
      const o = readOme([{ name: f.name, buf }, ...more], { maxSamples, series: opts.series });
      return { name: base, w: o.w, h: o.h, planes: o.planes.map((p, i) => ({ ...p, name: o.planes.length === 1 ? base : `${base} ${p.name || '#' + (i + 1)}` })), bits: o.bits, cal: o.cal, rgb: false, layout: o.layout, notes: o.notes.length ? o.notes : undefined, channelNames: o.channelNames.some(Boolean) ? o.channelNames : undefined };
    }
    const s = readStack(buf, maxSamples);
    const spp = s.planes.length && s.channels > 0 && s.channels <= 4 && s.slices === 1 && s.frames === 1 ? s.channels : 1;
    s.planes.forEach((p, i) => { p.name = s.planes.length === 1 ? base : spp > 1 ? `${base} ch${i + 1}` : `${base} #${i + 1}`; });
    const layout = s.note === 'ImageJ stack' && s.frames > 1 && s.channels * s.slices * s.frames === s.planes.length ? { channels: s.channels, slices: s.slices, frames: s.frames } : undefined;
    return { name: base, w: s.w, h: s.h, planes: s.planes, bits: s.bits, cal: s.cal, rgb: false, layout, notes: s.notes?.length ? s.notes : undefined };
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
export async function loadGrey(f: File): Promise<{ w: number; h: number; data: Float32Array; bits: number; cal: Calibration; name: string; notes?: string[] }> {
  const l = await loadFile(f);
  if (l.planes.length >= 3 && l.rgb) { const [r, g, b] = l.planes.map((p) => p.data), o = new Float32Array(l.w * l.h); for (let i = 0; i < o.length; i++) o[i] = 0.299 * r[i] + 0.587 * g[i] + 0.114 * b[i]; return { w: l.w, h: l.h, data: o, bits: 8, cal: l.cal, name: l.name, notes: l.notes }; }
  return { w: l.w, h: l.h, data: l.planes[0].data, bits: l.bits, cal: l.cal, name: l.name, notes: l.notes };
}

/** Puts the remarks a reader made about a file (which image of several was loaded, levels skipped, tiles stitched, files still needed) after a tool's own info line, so they show in the box the tool already has. With several files each remark starts with the file's name. */
export const withNotes = (info: string, ...from: { notes?: string[]; file?: string }[]) => {
  const multi = from.length > 1, out = from.flatMap((x) => (x.notes ?? []).map((n) => (multi && x.file ? `${x.file}: ${n}` : n)));
  return out.length ? `${info} ${out.join(' ')}` : info;
};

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
  if (/\.(nd2|lif)$/i.test(f.name)) return (await import('./microscopy-vendor.ts')).readVendorStack(f, maxSamples, opts);
  if (f.size > TIFF_BYTES_MAX && (isTiff(f) || /\.czi$/i.test(f.name))) throw tooBig(f);
  const buf = /\.czi$/i.test(f.name) ? null : await f.arrayBuffer();
  if (buf && !/<(\w+:)?OME[\s>]/.test(String(readTags(buf).tags.get(270)?.values ?? '').slice(0, 4000))) return readStack(buf, maxSamples);
  // Zeiss CZI and OME-TIFF go through loadFile, which reads their own metadata (sizes, pixel size, channel/slice/time order)
  const l = await loadFile(f, maxSamples, opts), L = l.layout ?? { channels: 1, slices: l.planes.length, frames: 1 };
  return { w: l.w, h: l.h, planes: l.planes, bits: l.bits, channels: L.channels, slices: L.slices, frames: L.frames, cal: l.cal, note: '', notes: l.notes };
}

/** The file kinds every microscopy tool can open, for an `accept=` attribute. */
export const MICROSCOPY_ACCEPT = '.tif,.tiff,.btf,.tf8,.ome.tif,.ome.tiff,image/tiff,.czi,.nd2,.lif,image/png,image/jpeg,image/webp';
/** True for a file that holds a stack or a microscope's own format (so not a plain picture or a video). */
export const isStackFile = (name: string) => /\.(tiff?|btf|tf[28]|czi|nd2|lif)$/i.test(name);
