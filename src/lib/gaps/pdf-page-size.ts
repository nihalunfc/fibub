// Placing an existing PDF page onto a page of another size. Plain TypeScript, no DOM. Units are PDF points (1/72 inch).
export const MM = 72 / 25.4, INCH = 72;
export const SIZES: Record<string, { name: string; w: number; h: number }> = {
  a3: { name: 'A3', w: 841.89, h: 1190.55 },
  a4: { name: 'A4', w: 595.28, h: 841.89 },
  a5: { name: 'A5', w: 419.53, h: 595.28 },
  letter: { name: 'US Letter', w: 612, h: 792 },
  legal: { name: 'US Legal', w: 612, h: 1008 },
};
export type Mode = 'fit' | 'fill';
export type Orient = 'auto' | 'portrait' | 'landscape';
export const toPoints = (v: number, unit: 'mm' | 'in' | 'pt') => (unit === 'mm' ? v * MM : unit === 'in' ? v * INCH : v);
export const fromPoints = (v: number, unit: 'mm' | 'in' | 'pt') => (unit === 'mm' ? v / MM : unit === 'in' ? v / INCH : v);
/** Page size as shown on screen: the box swapped when /Rotate is 90 or 270. */
export function displaySize(w: number, h: number, rotation: number): { w: number; h: number } {
  const r = ((Math.round(rotation / 90) * 90) % 360 + 360) % 360; return r === 90 || r === 270 ? { w: h, h: w } : { w, h };
}
/** The target page for one source page. 'auto' keeps portrait pages portrait and landscape pages landscape. */
export function targetSize(target: { w: number; h: number }, srcShownW: number, srcShownH: number, orient: Orient): { w: number; h: number } {
  const lo = Math.min(target.w, target.h), hi = Math.max(target.w, target.h);
  const landscape = orient === 'auto' ? srcShownW > srcShownH : orient === 'landscape';
  return landscape ? { w: hi, h: lo } : { w: lo, h: hi };
}
export interface Margins { t: number; r: number; b: number; l: number }
export interface Placement { scale: number; x: number; y: number; rotate: number; clip: { x: number; y: number; w: number; h: number }; shownW: number; shownH: number }
/**
 * Where to draw a source page (unrotated box w by h, with /Rotate `rot`) on a destination page, so it is shown upright.
 * fit: scale to fit inside the margins, keep the ratio, centre. fill: scale to cover the area inside the margins, centre, crop the overflow.
 * Returns pdf-lib drawPage options: x, y (origin of the embedded page), scale and rotate (degrees, counter-clockwise).
 */
export function placePage(w: number, h: number, rot: number, destW: number, destH: number, m: Margins, mode: Mode): Placement {
  const r = ((Math.round(rot / 90) * 90) % 360 + 360) % 360, sw = r === 90 || r === 270 ? h : w, sh = r === 90 || r === 270 ? w : h;
  const aw = Math.max(1, destW - m.l - m.r), ah = Math.max(1, destH - m.t - m.b);
  const scale = mode === 'fill' ? Math.max(aw / sw, ah / sh) : Math.min(aw / sw, ah / sh);
  const shownW = sw * scale, shownH = sh * scale;
  const x0 = m.l + (aw - shownW) / 2, y0 = m.b + (ah - shownH) / 2;
  let x = x0, y = y0;
  if (r === 90) { y = y0 + w * scale; } else if (r === 180) { x = x0 + w * scale; y = y0 + h * scale; } else if (r === 270) { x = x0 + h * scale; }
  const clip = mode === 'fill' ? { x: m.l, y: m.b, w: aw, h: ah } : { x: x0, y: y0, w: shownW, h: shownH };
  return { scale, x, y, rotate: -r, clip, shownW, shownH };
}
/** Map a point of the unrotated source page to the destination page for a Placement (used by the tests). */
export function mapPoint(p: Placement, u: number, v: number): [number, number] {
  const a = (p.rotate * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return [p.x + p.scale * (u * c - v * s), p.y + p.scale * (u * s + v * c)];
}
export const describe = (w: number, h: number): string => {
  const near = Object.values(SIZES).find((s) => (Math.abs(s.w - w) < 2.5 && Math.abs(s.h - h) < 2.5) || (Math.abs(s.w - h) < 2.5 && Math.abs(s.h - w) < 2.5));
  return `${(w / MM).toFixed(0)} x ${(h / MM).toFixed(0)} mm (${(w / INCH).toFixed(2)} x ${(h / INCH).toFixed(2)} in)` + (near ? `, ${near.name}${w > h ? ' landscape' : ''}` : '');
};
