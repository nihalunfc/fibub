// Maths for Safe zones (#T2325): which parts of a vertical frame the app's own buttons and captions cover.
// All numbers are percent of the frame (a 1080 x 1920 video), so they work for any size. They are starting points
// the visitor can edit: the apps change their layout from time to time.
export type Insets = { top: number; bottom: number; left: number; right: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Platform = { id: string; name: string; insets: Insets; rail: { y0: number; y1: number; w: number } | null; caption: { y0: number; y1: number; w: number } | null; source: string };

export const CHECKED = '2026-12-19';

export const PLATFORMS: Platform[] = [
  { id: 'reels', name: 'Instagram Reels', insets: { top: 14, bottom: 35, left: 6, right: 6 }, rail: { y0: 52, y1: 86, w: 14 }, caption: { y0: 70, y1: 94, w: 78 },
    source: 'Meta Business Help Center, Reels ad specs and safe zones: about 14% free at the top, 35% at the bottom and 6% at the sides.' },
  { id: 'stories', name: 'Instagram Stories', insets: { top: 13, bottom: 18, left: 5, right: 5 }, rail: null, caption: null,
    source: 'Meta Business Help Center, Stories specs: leave about 250 px (14%) at the top and 340 px (about 18%) at the bottom of a 1080 x 1920 frame.' },
  { id: 'tiktok', name: 'TikTok', insets: { top: 7, bottom: 25, left: 6, right: 14 }, rail: { y0: 45, y1: 85, w: 14 }, caption: { y0: 76, y1: 94, w: 74 },
    source: 'TikTok for Business, video ad safe zone guide: the top bar, the caption area at the bottom and the button column on the right.' },
  { id: 'shorts', name: 'YouTube Shorts', insets: { top: 10, bottom: 25, left: 5, right: 15 }, rail: { y0: 48, y1: 88, w: 14 }, caption: { y0: 80, y1: 95, w: 76 },
    source: 'YouTube Help, Shorts: title, channel and the like, comment and share buttons sit over the lower part and the right side of the picture.' },
];

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
export const pxOf = (pct: number, size: number) => Math.round((pct / 100) * size);

/** The area inside the safe zone, as a box in percent. */
export function safeBox(ins: Insets): Box {
  const x = clamp(ins.left, 0, 100), y = clamp(ins.top, 0, 100);
  return { x, y, w: Math.max(0, 100 - ins.right - x), h: Math.max(0, 100 - ins.bottom - y) };
}

export type Issue = { side: 'top' | 'bottom' | 'left' | 'right'; overPct: number; overPx: number };

/** Which edges of a text box poke into the covered area, and by how much (px for the frame size given). */
export function checkBox(b: Box, ins: Insets, frameW: number, frameH: number): Issue[] {
  const out: Issue[] = [];
  const add = (side: Issue['side'], over: number, size: number) => { if (over > 0.05) out.push({ side, overPct: Math.round(over * 10) / 10, overPx: pxOf(over, size) }); };
  add('top', ins.top - b.y, frameH);
  add('bottom', b.y + b.h - (100 - ins.bottom), frameH);
  add('left', ins.left - b.x, frameW);
  add('right', b.x + b.w - (100 - ins.right), frameW);
  return out;
}

/** Does the box overlap the mock button column or caption block? */
export function hitsUi(b: Box, p: Platform): ('buttons' | 'caption')[] {
  const hit: ('buttons' | 'caption')[] = [];
  const meet = (r: Box) => b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y;
  if (p.rail && meet({ x: 100 - p.rail.w, y: p.rail.y0, w: p.rail.w, h: p.rail.y1 - p.rail.y0 })) hit.push('buttons');
  if (p.caption && meet({ x: 0, y: p.caption.y0, w: p.caption.w, h: p.caption.y1 - p.caption.y0 })) hit.push('caption');
  return hit;
}

/** The nearest placement inside the safe zone (shrinks the box if it is bigger than the zone). */
export function fitInside(b: Box, ins: Insets): Box {
  const s = safeBox(ins), w = Math.min(b.w, s.w), h = Math.min(b.h, s.h);
  return { x: clamp(b.x, s.x, s.x + s.w - w), y: clamp(b.y, s.y, s.y + s.h - h), w, h };
}

/** Cover rectangles (percent) for the four unsafe strips. */
export function coverRects(ins: Insets): Box[] {
  return [
    { x: 0, y: 0, w: 100, h: ins.top }, { x: 0, y: 100 - ins.bottom, w: 100, h: ins.bottom },
    { x: 0, y: ins.top, w: ins.left, h: 100 - ins.top - ins.bottom }, { x: 100 - ins.right, y: ins.top, w: ins.right, h: 100 - ins.top - ins.bottom },
  ];
}
