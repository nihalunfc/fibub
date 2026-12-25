// Placeholder image maths: sizes, text fitting, SVG output. Plain TypeScript, no DOM.
export const MAX_SIDE = 8000;
export const PRESETS: { group: string; name: string; w: number; h: number }[] = [
  { group: 'Social posts', name: 'Instagram square', w: 1080, h: 1080 },
  { group: 'Social posts', name: 'Instagram portrait', w: 1080, h: 1350 },
  { group: 'Social posts', name: 'Story or Reel', w: 1080, h: 1920 },
  { group: 'Social posts', name: 'Facebook post', w: 1200, h: 630 },
  { group: 'Social posts', name: 'X (Twitter) post', w: 1600, h: 900 },
  { group: 'Social posts', name: 'LinkedIn post', w: 1200, h: 627 },
  { group: 'Banners', name: 'YouTube thumbnail', w: 1280, h: 720 },
  { group: 'Banners', name: 'Website hero', w: 1920, h: 600 },
  { group: 'Banners', name: 'Leaderboard ad', w: 728, h: 90 },
  { group: 'Banners', name: 'Medium rectangle ad', w: 300, h: 250 },
  { group: 'Banners', name: 'Skyscraper ad', w: 160, h: 600 },
  { group: 'Banners', name: 'Email header', w: 600, h: 200 },
  { group: 'Everyday', name: 'Standard 4:3', w: 800, h: 600 },
  { group: 'Everyday', name: 'Full HD', w: 1920, h: 1080 },
  { group: 'Everyday', name: 'Avatar', w: 400, h: 400 },
  { group: 'Everyday', name: 'Icon', w: 128, h: 128 },
];
/** Clamp a side to a whole number from 1 to MAX_SIDE; returns 0 for anything that is not a usable number. */
export function cleanSide(v: unknown): number {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < 1) return 0;
  return Math.min(n, MAX_SIDE);
}
export const defaultText = (w: number, h: number) => `${w} x ${h}`;
/** Font size in pixels so the longest line fits ~84% of the width and the block ~70% of the height. */
export function autoFontSize(w: number, h: number, text: string, charWidth = 0.58, lineHeight = 1.2): number {
  const lines = (text || ' ').split('\n'), longest = Math.max(1, ...lines.map((l) => l.length));
  const byW = (w * 0.84) / (longest * charWidth), byH = (h * 0.7) / (lines.length * lineHeight);
  return Math.max(6, Math.floor(Math.min(byW, byH)));
}
export function normHex(h: string): string | null {
  let s = String(h).trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map((c) => c + c).join('');
  return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toLowerCase() : null;
}
function lin(v: number) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
export function luminance(hex: string): number {
  const h = normHex(hex) || '#000000';
  return 0.2126 * lin(parseInt(h.slice(1, 3), 16)) + 0.7152 * lin(parseInt(h.slice(3, 5), 16)) + 0.0722 * lin(parseInt(h.slice(5, 7), 16));
}
export function contrastRatio(a: string, b: string): number {
  const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export const xmlEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function toSvg(w: number, h: number, bg: string, fg: string, text: string, font: number): string {
  const lines = text.split('\n'), lh = font * 1.2, top = h / 2 - ((lines.length - 1) * lh) / 2;
  const t = lines.map((l, i) => `<text x="${w / 2}" y="${+(top + i * lh).toFixed(2)}" text-anchor="middle" dominant-baseline="central">${xmlEsc(l)}</text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/><g fill="${fg}" font-family="Arial, Helvetica, sans-serif" font-size="${font}" font-weight="700">${t}</g></svg>`;
}
/** UTF-8 safe data URI for an SVG string. */
export function svgDataUri(svg: string): string { return 'data:image/svg+xml,' + encodeURIComponent(svg).replace(/%20/g, ' ').replace(/%3D/g, '=').replace(/%3A/g, ':').replace(/%2F/g, '/').replace(/%22/g, "'"); }
export function aspect(w: number, h: number): string {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a), d = g(w, h); return `${w / d}:${h / d}`;
}
