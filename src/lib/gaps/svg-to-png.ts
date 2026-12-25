// SVG to PNG helpers: read an SVG's size and viewBox, spot things that will not load, choose the output size, and fix up the root tag.
// Plain TypeScript, no DOM (the page draws the picture on a canvas).

export type SvgInfo = { ok: boolean; error?: string; width: number; height: number; viewBox: [number, number, number, number] | null; hasSize: boolean };
const UNIT: Record<string, number> = { px: 1, '': 1, pt: 96 / 72, pc: 16, in: 96, cm: 96 / 2.54, mm: 96 / 25.4, q: 96 / 101.6 };
/** A CSS length like "12pt" or "3in" as CSS pixels (96 per inch). Percent and font-relative units return null. */
export function toPx(v: string | undefined | null): number | null {
  if (!v) return null; const m = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z%]*)\s*$/i.exec(v); if (!m) return null;
  const k = UNIT[m[2].toLowerCase()]; return k === undefined ? null : +m[1] * k;
}
const rootTag = (t: string) => { const m = /<svg\b[^>]*>/i.exec(t.replace(/<!--[\s\S]*?-->/g, '').replace(/<\?[\s\S]*?\?>/g, '').replace(/<!DOCTYPE[^>]*(\[[\s\S]*?\])?>/gi, '')); return m ? m[0] : null; };
const attr = (tag: string, name: string) => { const m = new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i').exec(tag); return m ? (m[2] ?? m[3]) : undefined; };

export function parseSvg(text: string): SvgInfo {
  const bad = (error: string): SvgInfo => ({ ok: false, error, width: 0, height: 0, viewBox: null, hasSize: false });
  const tag = rootTag(text); if (!tag) return bad('This does not look like SVG code. It should start with <svg.');
  if (!/<\/svg\s*>\s*$/i.test(text.trim()) && !/\/>\s*$/.test(tag)) return bad('The SVG is not closed. It should end with </svg>.');
  let vb: SvgInfo['viewBox'] = null; const v = attr(tag, 'viewBox');
  if (v) { const n = v.trim().split(/[\s,]+/).map(Number); if (n.length === 4 && n.every(Number.isFinite) && n[2] > 0 && n[3] > 0) vb = [n[0], n[1], n[2], n[3]]; }
  let w = toPx(attr(tag, 'width')), h = toPx(attr(tag, 'height')); const hasSize = !!(w && h);
  if (vb) { if (w && !h) h = (w * vb[3]) / vb[2]; else if (h && !w) w = (h * vb[2]) / vb[3]; else if (!w && !h) { w = vb[2]; h = vb[3]; } }
  if (!w || !h) return bad('The SVG has no width and height and no viewBox, so its size is unknown. Add a viewBox such as viewBox="0 0 100 100".');
  return { ok: true, width: w, height: h, viewBox: vb, hasSize };
}

/** Things inside the SVG that point outside it: the browser will not load them when the SVG is drawn as a picture. */
export function externalRefs(text: string): { images: string[]; fonts: string[]; other: string[] } {
  const images = new Set<string>(), fonts = new Set<string>(), other = new Set<string>();
  for (const m of text.matchAll(/<image\b[^>]*?(?:xlink:)?href\s*=\s*["']([^"']+)["']/gi)) if (!m[1].startsWith('data:') && !m[1].startsWith('#')) images.add(m[1]);
  const noImport = text.replace(/@import\s+(?:url\()?["']?[^"');]+["']?\)?/gi, '');
  for (const m of noImport.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/gi)) { const u = m[1]; if (u.startsWith('#') || u.startsWith('data:')) continue; (/\.(woff2?|ttf|otf|eot)(\?|$)/i.test(u) ? fonts : images).add(u); }
  for (const m of text.matchAll(/@import\s+(?:url\()?["']?([^"');]+)/gi)) fonts.add(m[1]);
  for (const m of text.matchAll(/<(?:use|script|link|foreignObject)\b[^>]*?(?:xlink:)?href\s*=\s*["']([^"'#][^"']*)["']/gi)) other.add(m[1]);
  if (/<foreignObject\b/i.test(text)) other.add('foreignObject (HTML inside SVG may not draw)');
  return { images: [...images], fonts: [...fonts], other: [...other] };
}
/** Named (not embedded) fonts used in font-family: they draw only if the device has them. */
export function fontFamilies(text: string): string[] {
  const s = new Set<string>(); const generic = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'inherit', 'initial']);
  const lists = [...text.matchAll(/font-family\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2]);
  for (const m of text.matchAll(/font-family\s*:\s*((?:'[^']*'|"[^"]*"|[^;"'}>])+)/gi)) lists.push(m[1]);
  for (const l of lists) for (const f of l.split(',')) { const n = f.replace(/["']/g, '').trim(); if (n && !generic.has(n.toLowerCase())) s.add(n); }
  return [...s];
}

export type SizeOpts = { mode: 'scale' | 'width' | 'height' | 'both'; scale: number; width: number; height: number };
/** Output size in whole pixels, at least 1 and at most 16384 on each side. */
export function outputSize(info: { width: number; height: number }, o: SizeOpts) {
  const r = info.width / info.height; let w: number, h: number;
  if (o.mode === 'scale') { w = info.width * o.scale; h = info.height * o.scale; }
  else if (o.mode === 'width') { w = o.width; h = o.width / r; }
  else if (o.mode === 'height') { h = o.height; w = o.height * r; }
  else { w = o.width; h = o.height; }
  const c = (n: number) => Math.max(1, Math.min(16384, Math.round(n)));
  return { w: c(w), h: c(h) };
}
/** Rewrite the root tag so a browser draws the SVG at exactly w x h: sets width, height and (if missing) viewBox and xmlns. */
export function withSize(text: string, w: number, h: number, info: SvgInfo): string {
  const m = /<svg\b[^>]*>/i.exec(text); if (!m) return text; let tag = m[0];
  const strip = (n: string) => { tag = tag.replace(new RegExp(`\\s${n}\\s*=\\s*("[^"]*"|'[^']*')`, 'i'), ''); };
  strip('width'); strip('height');
  let add = ` width="${w}" height="${h}"`;
  if (!info.viewBox) add += ` viewBox="0 0 ${info.width} ${info.height}"`;
  if (!/\sxmlns\s*=/.test(tag)) add += ' xmlns="http://www.w3.org/2000/svg"';
  tag = tag.replace(/^<svg/i, '<svg' + add);
  return text.slice(0, m.index) + tag + text.slice(m.index + m[0].length);
}
export const MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' };
export const baseName = (n: string) => (n.replace(/\.[^.]+$/, '') || 'image').replace(/[^\w.-]+/g, '_');
