// Pure logic for the CSS generator: shadows, radius, gradients, fluid font size. No DOM.
export type Shadow = { x: number; y: number; blur: number; spread: number; colour: string; alpha: number; inset: boolean };
export type Stop = { colour: string; pos: number };

const n = (v: number): string => String(Math.round(v * 1000) / 1000);
const px = (v: number): string => (v === 0 ? '0' : n(v) + 'px');

export function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return [0, 0, 0];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
export function colourAlpha(hex: string, alpha: number): string {
  const a = Math.max(0, Math.min(1, alpha));
  if (a >= 1) return /^#[0-9a-f]{6}$/i.test(hex) ? hex.toLowerCase() : '#000000';
  const [r, g, b] = hexToRgb(hex);
  return `rgb(${r} ${g} ${b} / ${n(a)})`;
}

export function boxShadow(layers: Shadow[]): string {
  if (!layers.length) return 'none';
  return layers.map((s) => `${s.inset ? 'inset ' : ''}${px(s.x)} ${px(s.y)} ${px(Math.max(0, s.blur))} ${px(s.spread)} ${colourAlpha(s.colour, s.alpha)}`).join(',\n    ');
}

export function borderRadius(tl: number, tr: number, br: number, bl: number, unit: 'px' | '%' = 'px'): string {
  const f = (v: number) => (v === 0 ? '0' : n(v) + unit);
  if (tl === tr && tr === br && br === bl) return f(tl);
  if (tl === br && tr === bl) return `${f(tl)} ${f(tr)}`;
  return `${f(tl)} ${f(tr)} ${f(br)} ${f(bl)}`;
}

export function gradient(kind: 'linear' | 'radial', angle: number, stops: Stop[], shape: 'circle' | 'ellipse' = 'circle'): string {
  const s = stops.slice().sort((a, b) => a.pos - b.pos).map((x) => `${x.colour.toLowerCase()} ${n(Math.max(0, Math.min(100, x.pos)))}%`).join(', ');
  return kind === 'linear' ? `linear-gradient(${n(angle)}deg, ${s})` : `radial-gradient(${shape}, ${s})`;
}

export type Clamp = { css: string; slopeVw: number; interceptRem: number; warning: string | null };
export function fluidClamp(minPx: number, maxPx: number, vwMin: number, vwMax: number, base = 16): Clamp | null {
  if (![minPx, maxPx, vwMin, vwMax].every((v) => Number.isFinite(v)) || vwMax <= vwMin || minPx <= 0 || maxPx <= 0) return null;
  const slope = (maxPx - minPx) / (vwMax - vwMin);
  const interceptPx = minPx - slope * vwMin;
  const rem = (v: number) => n(v / base) + 'rem';
  const lo = Math.min(minPx, maxPx), hi = Math.max(minPx, maxPx);
  const mid = interceptPx < 0 ? `calc(${n(slope * 100)}vw - ${rem(-interceptPx)})` : `${rem(interceptPx)} + ${n(slope * 100)}vw`;
  return { css: `clamp(${rem(lo)}, ${mid}, ${rem(hi)})`, slopeVw: slope * 100, interceptRem: interceptPx / base, warning: maxPx < minPx ? 'Max is smaller than min, so the text shrinks as the screen grows.' : null };
}
