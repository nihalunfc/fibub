// Pure helpers for the signature maker. No DOM.
export type Pt = { x: number; y: number };
export type Stroke = { pts: Pt[]; w: number; color: string };
const r2 = (n: number) => Math.round(n * 100) / 100;

// Smooth path through the points: straight to the first midpoint, then quadratic curves with each point as the control point.
export function smoothPath(pts: Pt[]): string {
  if (!pts.length) return '';
  if (pts.length === 1) return `M${r2(pts[0].x)} ${r2(pts[0].y)}l0.01 0`;
  let d = `M${r2(pts[0].x)} ${r2(pts[0].y)}`;
  if (pts.length === 2) return d + `L${r2(pts[1].x)} ${r2(pts[1].y)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
    d += `Q${r2(pts[i].x)} ${r2(pts[i].y)} ${r2(mx)} ${r2(my)}`;
  }
  const l = pts[pts.length - 1]; return d + `L${r2(l.x)} ${r2(l.y)}`;
}

// Drop points closer than `min` px to the previous one, so wobble does not make lumpy lines.
export function thin(pts: Pt[], min = 1.5): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) { const q = out[out.length - 1]; if (!q || Math.hypot(p.x - q.x, p.y - q.y) >= min) out.push(p); }
  if (pts.length && out[out.length - 1] !== pts[pts.length - 1]) out.push(pts[pts.length - 1]);
  return out;
}

export function bounds(strokes: Stroke[]): { x: number; y: number; w: number; h: number } | null {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of strokes) for (const p of s.pts) { const h = s.w / 2; x0 = Math.min(x0, p.x - h); y0 = Math.min(y0, p.y - h); x1 = Math.max(x1, p.x + h); y1 = Math.max(y1, p.y + h); }
  return x0 === Infinity ? null : { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function svgFromStrokes(strokes: Stroke[], pad = 6): string | null {
  const b = bounds(strokes); if (!b) return null;
  const W = r2(b.w + pad * 2), H = r2(b.h + pad * 2);
  const paths = strokes.map((s) => `<path d="${smoothPath(s.pts)}" fill="none" stroke="${s.color}" stroke-width="${s.w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${r2(b.x - pad)} ${r2(b.y - pad)} ${W} ${H}">${paths}</svg>`;
}

export const FONTS: { id: string; label: string; stack: string }[] = [
  { id: 'brush', label: 'Brush script', stack: "'Brush Script MT', 'Brush Script Std', 'Segoe Script', cursive" },
  { id: 'chancery', label: 'Chancery', stack: "'Apple Chancery', 'Zapf Chancery', 'URW Chancery L', 'Lucida Calligraphy', cursive" },
  { id: 'snell', label: 'Round hand', stack: "'Snell Roundhand', 'Lucida Handwriting', 'Segoe Script', cursive" },
  { id: 'casual', label: 'Casual hand', stack: "'Bradley Hand', 'Segoe Print', 'Comic Sans MS', 'Chalkboard SE', cursive" },
  { id: 'serif', label: 'Plain serif italic', stack: "Georgia, 'Times New Roman', serif" },
];
export const escXml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function svgFromText(text: string, stack: string, size: number, color: string, width: number, italic: boolean): string {
  const W = Math.ceil(width + 24), H = Math.ceil(size * 1.6);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><text x="12" y="${Math.round(size * 1.1)}" font-size="${size}" font-family="${escXml(stack)}"${italic ? ' font-style="italic"' : ''} fill="${color}">${escXml(text)}</text></svg>`;
}
export const validColor = (c: string) => /^#[0-9a-fA-F]{6}$/.test(c);
