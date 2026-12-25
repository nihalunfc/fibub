// PDF crop and grayscale. Crop sets the page's CropBox (and optionally the MediaBox) with pdf-lib; nothing is re-drawn,
// so text stays text. Grayscale needs the pages drawn as pictures (done in the tool); the pixel maths lives here.
// No DOM, so it can be tested in Node.
import { PDFDocument } from 'pdf-lib';

/** Margins to cut, in points, measured on the page as it is shown (after rotation). */
export type Margins = { t: number; r: number; b: number; l: number };
export const NONE: Margins = { t: 0, r: 0, b: 0, l: 0 };
export const PT_PER_MM = 72 / 25.4;

type Geo = { x: number; y: number; width: number; height: number; rot: number };

export function geometry(p: any): Geo {
  const b = p.getCropBox ? p.getCropBox() : p.getMediaBox();
  return { x: b.x, y: b.y, width: b.width, height: b.height, rot: p.getRotation().angle as number };
}
export function shown(g: Geo) { const t = Math.abs(g.rot % 180) === 90; return { w: t ? g.height : g.width, h: t ? g.width : g.height }; }

/** A spot on the shown page (fractions from the top left) in PDF user space. */
function pt(g: Geo, fx: number, fy: number) {
  const { x, y, width: w, height: h } = g;
  switch (((g.rot % 360) + 360) % 360) {
    case 90: return { x: x + fy * w, y: y + fx * h };
    case 180: return { x: x + (1 - fx) * w, y: y + fy * h };
    case 270: return { x: x + (1 - fy) * w, y: y + (1 - fx) * h };
    default: return { x: x + fx * w, y: y + (1 - fy) * h };
  }
}

/** Keep margins sane: never cut more than leaves 10 points of page. */
export function clampMargins(m: Margins, w: number, h: number): Margins {
  const c = (v: number) => (Number.isFinite(v) && v > 0 ? v : 0);
  let { t, r, b, l } = { t: c(m.t), r: c(m.r), b: c(m.b), l: c(m.l) };
  const minSide = 10;
  if (l + r > w - minSide) { const k = (w - minSide) / (l + r); l *= k; r *= k; }
  if (t + b > h - minSide) { const k = (h - minSide) / (t + b); t *= k; b *= k; }
  return { t, r, b, l };
}

/** The box (in PDF user space) that is left after cutting the margins. */
export function cropBoxFor(g: Geo, m: Margins) {
  const s = shown(g), k = clampMargins(m, s.w, s.h);
  const a = pt(g, k.l / s.w, k.t / s.h), b = pt(g, 1 - k.r / s.w, 1 - k.b / s.h);
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  const r = (v: number) => Math.round(v * 1000) / 1000;
  return { x: r(x), y: r(y), width: r(Math.abs(b.x - a.x)), height: r(Math.abs(b.y - a.y)) };
}

/** Crop every page. `marginsFor(pageIndex, shownWidth, shownHeight)` gives the margins to cut. */
export async function cropPdf(bytes: Uint8Array, marginsFor: (i: number, w: number, h: number) => Margins, opts: { setMediaBox: boolean } = { setMediaBox: true }): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  doc.getPages().forEach((p, i) => {
    const g = geometry(p), s = shown(g);
    const box = cropBoxFor(g, marginsFor(i, s.w, s.h));
    p.setCropBox(box.x, box.y, box.width, box.height);
    if (opts.setMediaBox) p.setMediaBox(box.x, box.y, box.width, box.height);
  });
  return doc.save({ useObjectStreams: true });
}

/**
 * Find the margins around the content on a rendered page. `rgba` is the page picture; a pixel counts as content
 * when it is darker than `threshold` (0 to 255) or not nearly opaque. Returns pixels cut from each side, keeping `pad` pixels.
 */
export function contentMargins(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number, threshold = 245, pad = 0): { t: number; r: number; b: number; l: number } | null {
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = rgba[i + 3];
      const lum = a < 20 ? 255 : (0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2]);
      if (lum < threshold) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
  }
  if (maxX < 0) return null;
  return { l: Math.max(0, minX - pad), t: Math.max(0, minY - pad), r: Math.max(0, w - 1 - maxX - pad), b: Math.max(0, h - 1 - maxY - pad) };
}

/** Turn RGBA pixels into grayscale in place (Rec. 601 weights, the ones JPEG and most printers use). Optionally add contrast. */
export function grayInPlace(rgba: Uint8ClampedArray | Uint8Array, contrast = 1) {
  for (let i = 0; i < rgba.length; i += 4) {
    let v = 0.299 * rgba[i] + 0.587 * rgba[i + 1] + 0.114 * rgba[i + 2];
    if (contrast !== 1) v = (v - 128) * contrast + 128;
    v = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
    rgba[i] = rgba[i + 1] = rgba[i + 2] = v;
  }
}

export async function boxesOf(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  return doc.getPages().map((p) => ({ crop: p.getCropBox(), media: p.getMediaBox(), rot: p.getRotation().angle }));
}
