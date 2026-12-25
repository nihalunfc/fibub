// Build a simple text logo as an SVG string. Pure logic, no DOM; the page draws it and exports SVG or PNG.
// Text widths are estimated (no font measuring here), and text is centred or left-anchored, so spare space is only padding.
export type Layout = 'icon-left' | 'icon-top' | 'text' | 'badge-circle' | 'badge-shield';
export type FontKey = 'sans' | 'serif' | 'rounded' | 'mono' | 'display';
export type Mark = 'none' | 'shape' | 'icon' | 'initials';
export type Shape = 'none' | 'circle' | 'rounded' | 'square' | 'hexagon' | 'triangle' | 'diamond' | 'star';
export type Cfg = {
  name: string; tagline: string; layout: Layout; font: FontKey; weight: number; spacing: number; upper: boolean;
  mark: Mark; shape: Shape; icon: string; primary: string; secondary: string; text: string; background?: string | null;
};

export const FONTS: Record<FontKey, { label: string; stack: string; w: number }> = {
  sans: { label: 'Clean sans-serif', stack: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", w: 0.56 },
  serif: { label: 'Classic serif', stack: "Georgia, 'Times New Roman', Times, serif", w: 0.54 },
  rounded: { label: 'Rounded', stack: "ui-rounded, 'SF Pro Rounded', 'Arial Rounded MT Bold', Quicksand, Calibri, sans-serif", w: 0.58 },
  mono: { label: 'Typewriter', stack: "ui-monospace, 'SF Mono', Menlo, Consolas, 'Courier New', monospace", w: 0.6 },
  display: { label: 'Bold display', stack: "Impact, Haettenschweiler, 'Arial Narrow Bold', 'Arial Narrow', sans-serif", w: 0.46 },
};
export const SHAPES: Shape[] = ['circle', 'rounded', 'square', 'hexagon', 'triangle', 'diamond', 'star'];

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const okColour = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
/** Black or white, whichever reads better on this colour. */
export function contrastInk(hex: string): string {
  if (!okColour(hex)) return '#ffffff';
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return L > 0.4 ? '#111111' : '#ffffff';
}
/** WCAG contrast ratio of two #rrggbb colours. */
export function contrastRatio(a: string, b: string): number {
  const lum = (hex: string) => { const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export const initials = (name: string) => {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return (w.length > 1 ? w[0][0] + w[1][0] : (w[0] ?? '').slice(0, 2)).toUpperCase();
};
/** Estimated text width in px at a font size. */
export function textWidth(s: string, size: number, font: FontKey, weight: number, spacing: number): number {
  const base = FONTS[font].w * (1 + (weight - 400) / 2000);
  return s.length * (base * size + spacing * size);
}
const f = (n: number) => String(+n.toFixed(2));

/** A shape of box size s drawn with top-left at (x, y). */
function shapePath(shape: Shape, x: number, y: number, s: number, fill: string): string {
  const cx = x + s / 2, cy = y + s / 2, r = s / 2;
  const poly = (pts: [number, number][]) => `<polygon points="${pts.map(([a, b]) => f(a) + ',' + f(b)).join(' ')}" fill="${fill}"/>`;
  switch (shape) {
    case 'circle': return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}"/>`;
    case 'rounded': return `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.22)}" fill="${fill}"/>`;
    case 'square': return `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" fill="${fill}"/>`;
    case 'hexagon': return poly([0, 1, 2, 3, 4, 5].map((i) => [cx + r * Math.cos(Math.PI / 3 * i + Math.PI / 6 * 0), cy + r * Math.sin(Math.PI / 3 * i)] as [number, number]));
    case 'triangle': return poly([[cx, y], [x + s, y + s * 0.92], [x, y + s * 0.92]]);
    case 'diamond': return poly([[cx, y], [x + s, cy], [cx, y + s], [x, cy]]);
    case 'star': return poly(Array.from({ length: 10 }, (_, i) => { const rr = i % 2 ? r * 0.45 : r; const a = -Math.PI / 2 + (Math.PI / 5) * i; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as [number, number]; }));
    default: return '';
  }
}

/** The mark (shape, icon or initials) in a box of size s at (x, y). */
function markSvg(c: Cfg, icons: Record<string, string>, x: number, y: number, s: number): string {
  if (c.mark === 'none') return '';
  const shape: Shape = c.mark === 'shape' && c.shape === 'none' ? 'circle' : c.shape;
  const inShape = c.mark === 'shape' || shape !== 'none';
  let out = inShape ? shapePath(shape, x, y, s, c.primary) : '';
  const ink = inShape ? contrastInk(c.primary) : c.primary;
  if (c.mark === 'icon' && icons[c.icon]) {
    const k = (inShape ? s * 0.58 : s) / 24, off = (s - 24 * k) / 2;
    out += `<g transform="translate(${f(x + off)} ${f(y + off)}) scale(${f(k)})" fill="none" stroke="${ink}" stroke-width="${inShape ? 2 : 1.8}" stroke-linecap="round" stroke-linejoin="round">${icons[c.icon]}</g>`;
  } else if (c.mark === 'initials') {
    const t = esc(initials(c.name) || '?');
    out += `<text x="${f(x + s / 2)}" y="${f(y + s * 0.5)}" text-anchor="middle" dominant-baseline="central" font-family="${esc(FONTS[c.font].stack)}" font-weight="${Math.max(c.weight, 600)}" font-size="${f(s * (inShape ? 0.42 : 0.7))}" fill="${ink}">${t}</text>`;
  }
  return out;
}

export function buildLogo(c: Cfg, icons: Record<string, string>): { svg: string; width: number; height: number } {
  const name = (c.upper ? c.name.toUpperCase() : c.name).trim() || 'Your name';
  const tag = c.tagline.trim();
  const fam = esc(FONTS[c.font].stack);
  const S = 64, tagS = S * 0.3, ls = c.spacing, pad = 28;
  const nameW = textWidth(name, S, c.font, c.weight, ls), tagW = tag ? textWidth(tag, tagS, c.font, 400, Math.max(ls, 0.08)) : 0;
  const textW = Math.max(nameW, tagW), textH = S * 1.05 + (tag ? tagS * 1.8 : 0);
  const nameT = (x: number, y: number, anchor: 'start' | 'middle', size = S, fill = c.text, w = nameW) =>
    `<text x="${f(anchor === 'middle' ? x + (ls * size) / 2 : x)}" y="${f(y)}" text-anchor="${anchor}" font-family="${fam}" font-weight="${c.weight}" font-size="${f(size)}" letter-spacing="${f(ls * size)}" fill="${fill}">${esc(name)}</text>`;
  const tagT = (x: number, y: number, anchor: 'start' | 'middle', size = tagS, fill = c.secondary) =>
    tag ? `<text x="${f(anchor === 'middle' ? x + (Math.max(ls, 0.08) * size) / 2 : x)}" y="${f(y)}" text-anchor="${anchor}" font-family="${fam}" font-weight="400" font-size="${f(size)}" letter-spacing="${f(Math.max(ls, 0.08) * size)}" fill="${fill}">${esc(tag)}</text>` : '';
  let W = 0, H = 0, body = '';
  const hasMark = c.mark !== 'none';
  if (c.layout === 'text' || (!hasMark && (c.layout === 'icon-left' || c.layout === 'icon-top'))) {
    W = textW + pad * 2; H = textH + pad * 2;
    const y0 = pad + S * 0.8;
    body = nameT(W / 2, y0, 'middle') + tagT(W / 2, y0 + tagS * 1.8, 'middle');
  } else if (c.layout === 'icon-left') {
    const M = S * 1.5, gap = S * 0.35; W = pad * 2 + M + gap + textW; H = pad * 2 + Math.max(M, textH);
    const my = (H - M) / 2, tx = pad + M + gap, ty = (H - textH) / 2 + S * 0.8;
    body = markSvg(c, icons, pad, my, M) + nameT(tx, ty, 'start') + tagT(tx, ty + tagS * 1.8, 'start');
  } else if (c.layout === 'icon-top') {
    const M = S * 1.5, gap = S * 0.3; W = pad * 2 + Math.max(M, textW); H = pad * 2 + M + gap + textH;
    body = markSvg(c, icons, (W - M) / 2, pad, M);
    const y0 = pad + M + gap + S * 0.8;
    body += nameT(W / 2, y0, 'middle') + tagT(W / 2, y0 + tagS * 1.8, 'middle');
  } else {
    // Badges: a filled circle or shield with the name inside, in the contrast colour.
    const ink = contrastInk(c.primary);
    const size = Math.min(S, (S * 1.7 * 1.5) / Math.max(1, nameW / S * 1.0)), nw = textWidth(name, size, c.font, c.weight, ls);
    const markS = hasMark ? size * 1.5 : 0;
    const inner = markS + (hasMark ? size * 0.25 : 0) + size * 1.0 + (tag ? size * 0.5 : 0);
    const D = Math.max(inner * 1.45, nw * 1.35, 150), cx = D / 2 + pad;
    W = D + pad * 2; H = (c.layout === 'badge-shield' ? D * 1.2 : D) + pad * 2;
    const top = c.layout === 'badge-shield' ? pad + (D * 1.2 - inner) / 2 - D * 0.04 : pad + (D - inner) / 2;
    if (c.layout === 'badge-circle') body = `<circle cx="${f(cx)}" cy="${f(pad + D / 2)}" r="${f(D / 2)}" fill="${c.primary}"/><circle cx="${f(cx)}" cy="${f(pad + D / 2)}" r="${f(D / 2 - D * 0.045)}" fill="none" stroke="${ink}" stroke-width="${f(D * 0.012)}" opacity="0.6"/>`;
    else { const l = pad, r = pad + D, t = pad, b = pad + D * 1.2; body = `<path d="M${f(l)} ${f(t + D * 0.08)} L${f(cx)} ${f(t)} L${f(r)} ${f(t + D * 0.08)} L${f(r)} ${f(t + D * 0.62)} C${f(r)} ${f(t + D * 0.95)} ${f(cx + D * 0.2)} ${f(b - D * 0.08)} ${f(cx)} ${f(b)} C${f(cx - D * 0.2)} ${f(b - D * 0.08)} ${f(l)} ${f(t + D * 0.95)} ${f(l)} ${f(t + D * 0.62)} Z" fill="${c.primary}"/>`; }
    let y = top;
    if (hasMark) {
      // Marks inside a badge are drawn in the contrast colour, without their own container.
      const inv: Cfg = { ...c, shape: 'none', primary: ink, mark: c.mark === 'shape' ? 'icon' : c.mark, icon: c.mark === 'shape' ? 'star' : c.icon };
      body += c.mark === 'shape' ? shapePath(c.shape === 'none' ? 'circle' : c.shape, cx - markS / 2, y, markS, ink) : markSvg(inv, icons, cx - markS / 2, y, markS);
      y += markS + size * 0.25;
    }
    body += nameT(cx, y + size * 0.8, 'middle', size, ink);
    if (tag) body += tagT(cx, y + size * 0.8 + size * 0.5, 'middle', size * 0.3, ink);
  }
  const bg = c.background ? `<rect width="${f(W)}" height="${f(H)}" fill="${c.background}"/>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f(W)} ${f(H)}" width="${f(W)}" height="${f(H)}" role="img" aria-label="${esc(name)} logo">${bg}${body}</svg>`;
  return { svg, width: W, height: H };
}
