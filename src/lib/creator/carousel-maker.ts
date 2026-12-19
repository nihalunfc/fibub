// Carousel maker: text-slide layout, splitting one wide picture into swipe slides, and PDF/ZIP output helpers.
// Plain TypeScript, no DOM except where noted, so Node can check it.

export type SlideSize = { id: string; name: string; w: number; h: number };
export const SLIDE_SIZES: SlideSize[] = [
  { id: '4x5', name: 'Portrait 4:5 (1080 x 1350)', w: 1080, h: 1350 },
  { id: '1x1', name: 'Square (1080 x 1080)', w: 1080, h: 1080 },
  { id: 'li', name: 'LinkedIn document, portrait (1080 x 1350)', w: 1080, h: 1350 },
  { id: '9x16', name: 'Story (1080 x 1920)', w: 1080, h: 1920 },
];

export type TextSlide = { title: string; body: string };
/** Read "Title | body" lines, or blocks split by a blank line (first line = title, rest = body). */
export function parseSlides(text: string): TextSlide[] {
  const t = text.replace(/\r/g, '').trim();
  if (!t) return [];
  if (/\n\s*\n/.test(t)) return t.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean).map((b) => { const [first, ...rest] = b.split('\n'); return { title: first.trim(), body: rest.join('\n').trim() }; });
  return t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => { const i = l.indexOf('|'); return i < 0 ? { title: l, body: '' } : { title: l.slice(0, i).trim(), body: l.slice(i + 1).trim() }; });
}

/** Break text into lines no wider than maxW. `measure` gives the width of a string. Long words are split. */
export function wrapText(measure: (s: string) => number, text: string, maxW: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    if (!para.trim()) { out.push(''); continue; }
    let line = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const tryLine = line ? line + ' ' + word : word;
      if (measure(tryLine) <= maxW) { line = tryLine; continue; }
      if (line) out.push(line);
      let w = word;
      while (measure(w) > maxW && w.length > 1) { let k = w.length - 1; while (k > 1 && measure(w.slice(0, k)) > maxW) k--; out.push(w.slice(0, k)); w = w.slice(k); }
      line = w;
    }
    if (line) out.push(line);
  }
  return out;
}

/** Biggest font size (in steps of 2) at which `text` wrapped to maxW fits in maxH, between min and max. */
export function fitFont(measureAt: (s: string, size: number) => number, text: string, maxW: number, maxH: number, max: number, min: number, lineH = 1.2): number {
  for (let s = max; s > min; s -= 2) if (wrapText((t) => measureAt(t, s), text, maxW).length * s * lineH <= maxH) return s;
  return min;
}

export const slideLabel = (i: number, n: number) => `${i + 1} / ${n}`;

export type Crop = { sx: number; sy: number; sw: number; sh: number };
/**
 * Split one wide picture into `count` slides of the same shape. The picture is scaled to the height of a slide
 * (never smaller than needed) and cut into `count` equal pieces with no gap, so the pieces join when swiped.
 * Returns the crop rectangle of the source picture for every slide, and how much was cut off at the top/bottom.
 */
export function splitWide(imgW: number, imgH: number, slideW: number, slideH: number, count: number): { crops: Crop[]; fits: boolean; cutTop: number } {
  const n = Math.max(1, Math.round(count));
  // total strip is n slides wide and 1 slide tall; cover it with the picture (crop the extra)
  const stripAspect = (n * slideW) / slideH, imgAspect = imgW / imgH;
  let cw: number, ch: number;
  if (imgAspect >= stripAspect) { ch = imgH; cw = imgH * stripAspect; } else { cw = imgW; ch = imgW / stripAspect; }
  const x0 = (imgW - cw) / 2, y0 = (imgH - ch) / 2, pw = cw / n;
  return { crops: Array.from({ length: n }, (_, i) => ({ sx: x0 + i * pw, sy: y0, sw: pw, sh: ch })), fits: Math.abs(imgAspect - stripAspect) < 0.02, cutTop: y0 };
}
/** How many slides a picture of this shape makes with the least cropping (1 to 10). */
export const bestCount = (imgW: number, imgH: number, slideW: number, slideH: number) => Math.max(1, Math.min(10, Math.round((imgW / imgH) / (slideW / slideH))));

/** A PDF with one page per picture (PNG or JPEG bytes), each page the size of the slide in points. Loads pdf-lib when called. */
export async function makePdf(pages: { bytes: Uint8Array; kind: 'png' | 'jpg'; w: number; h: number }[], title = 'Carousel'): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create(); doc.setTitle(title); doc.setCreator('fibub.com');
  for (const p of pages) {
    const img = p.kind === 'png' ? await doc.embedPng(p.bytes) : await doc.embedJpg(p.bytes);
    const page = doc.addPage([p.w * 0.75, p.h * 0.75]); // 1080 px -> 810 pt: a 15-inch-wide page at 72 px per inch
    page.drawImage(img, { x: 0, y: 0, width: p.w * 0.75, height: p.h * 0.75 });
  }
  return doc.save();
}
