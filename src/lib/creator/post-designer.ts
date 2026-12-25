// Post designer: the model and maths (layers, hit tests, resize and rotate, snap guides, undo, starter layouts).
// Plain TypeScript, no DOM, so Node can check it. Drawing lives in the tool page. Layouts are fibub's own and made in code.

export type Size = { id: string; name: string; w: number; h: number; note: string };
/** Canvas sizes. Platform numbers are the commonly published ones (see the sources line on the page); edit them if a platform changes. */
export const SIZES: Size[] = [
  { id: 'square', name: 'Square post', w: 1080, h: 1080, note: 'Instagram, Facebook, LinkedIn feed' },
  { id: 'portrait', name: 'Portrait 4:5', w: 1080, h: 1350, note: 'Instagram feed (tallest normal post)' },
  { id: 'story', name: 'Story / Reel cover 9:16', w: 1080, h: 1920, note: 'Instagram and Facebook stories, TikTok, Shorts' },
  { id: 'yt-banner', name: 'YouTube banner', w: 2560, h: 1440, note: 'keep text in the middle 1546 x 423 safe area' },
  { id: 'linkedin', name: 'LinkedIn post', w: 1200, h: 627, note: 'link-style post image 1.91:1' },
  { id: 'pinterest', name: 'Pinterest pin 2:3', w: 1000, h: 1500, note: 'standard pin' },
  { id: 'yt-thumb', name: 'YouTube thumbnail', w: 1280, h: 720, note: '16:9' },
];

export type Layer = {
  id: number; type: 'text' | 'rect' | 'ellipse' | 'image'; name: string;
  x: number; y: number; w: number; h: number; rot: number; opacity: number; locked?: boolean;
  fill: string; stroke: string; strokeW: number; radius: number;
  text: string; font: string; weight: number; italic: boolean; size: number; align: 'left' | 'center' | 'right'; lineHeight: number; letter: number;
  outline: string; outlineW: number; shadow: boolean; curve: number;
  img: number; // index of the photo in the page's list of loaded photos
};
export type Doc = { w: number; h: number; bg: string; layers: Layer[] };
export type Pt = { x: number; y: number };

let nextId = 1;
export const blank = (type: Layer['type'], o: Partial<Layer> = {}): Layer => ({
  id: nextId++, type, name: type, x: 540, y: 540, w: 400, h: 300, rot: 0, opacity: 1,
  fill: type === 'text' ? '#111111' : '#2563eb', stroke: '#000000', strokeW: 0, radius: 0,
  text: 'Your text', font: 'sans', weight: 700, italic: false, size: 96, align: 'center', lineHeight: 1.1, letter: 0,
  outline: '#000000', outlineW: 0, shadow: false, curve: 0, img: -1, ...o,
});
export const resetIds = (layers: Layer[]) => { nextId = layers.reduce((m, l) => Math.max(m, l.id), 0) + 1; };

/** Rotate point p about c by deg degrees (screen axes: y down, positive = clockwise). */
export function rotate(p: Pt, c: Pt, deg: number): Pt {
  const a = (deg * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a), dx = p.x - c.x, dy = p.y - c.y;
  return { x: c.x + dx * cos - dy * sin, y: c.y + dx * sin + dy * cos };
}

/** The four corners of a layer on the canvas (top-left, top-right, bottom-right, bottom-left). */
export function corners(l: Layer): Pt[] {
  const c = { x: l.x, y: l.y }, hw = l.w / 2, hh = l.h / 2;
  return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(([dx, dy]) => rotate({ x: c.x + dx, y: c.y + dy }, c, l.rot));
}

/** Is the point inside the layer (rotation included)? */
export function inside(l: Layer, p: Pt, pad = 0): boolean {
  const q = rotate(p, { x: l.x, y: l.y }, -l.rot);
  return Math.abs(q.x - l.x) <= l.w / 2 + pad && Math.abs(q.y - l.y) <= l.h / 2 + pad;
}
/** The top-most unlocked layer under the point, or -1. */
export function hitTest(layers: Layer[], p: Pt, pad = 0): number {
  for (let i = layers.length - 1; i >= 0; i--) if (!layers[i].locked && inside(layers[i], p, pad)) return i;
  return -1;
}

export type Handle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';
const HV: Record<Handle, [number, number]> = { nw: [-1, -1], n: [0, -1], ne: [1, -1], e: [1, 0], se: [1, 1], s: [0, 1], sw: [-1, 1], w: [-1, 0] };
export const HANDLES = Object.keys(HV) as Handle[];
export const handlePos = (l: Layer, hd: Handle): Pt => { const [sx, sy] = HV[hd]; return rotate({ x: l.x + (sx * l.w) / 2, y: l.y + (sy * l.h) / 2 }, l, l.rot); };
export const rotateHandlePos = (l: Layer, dist = 70): Pt => rotate({ x: l.x, y: l.y - l.h / 2 - dist }, l, l.rot);

/** Drag a handle to canvas point p. The opposite side stays where it is. Corner handles keep the shape when `ratio` is true. */
export function resize(l: Layer, hd: Handle, p: Pt, ratio: boolean, min = 24): Layer {
  const [sx, sy] = HV[hd], c = { x: l.x, y: l.y };
  const q = rotate(p, c, -l.rot); // pointer in the layer's own axes
  let left = l.x - l.w / 2, right = l.x + l.w / 2, top = l.y - l.h / 2, bottom = l.y + l.h / 2;
  const aspect = l.w / l.h;
  if (sx === 1) right = Math.max(left + min, q.x); if (sx === -1) left = Math.min(right - min, q.x);
  if (sy === 1) bottom = Math.max(top + min, q.y); if (sy === -1) top = Math.min(bottom - min, q.y);
  if (ratio && sx !== 0 && sy !== 0) {
    let nw = right - left, nh = bottom - top;
    if (nw / nh > aspect) nw = nh * aspect; else nh = nw / aspect;
    if (sx === 1) right = left + nw; else left = right - nw;
    if (sy === 1) bottom = top + nh; else top = bottom - nh;
  }
  // the fixed side stays fixed on the canvas: compute the new centre in layer axes, then turn it back
  const cx = (left + right) / 2, cy = (top + bottom) / 2, nc = rotate({ x: cx, y: cy }, c, l.rot);
  return { ...l, x: nc.x, y: nc.y, w: right - left, h: bottom - top };
}

/** Angle in degrees from the layer centre to the pointer, where straight up is 0. */
export const angleTo = (l: Layer, p: Pt) => (Math.atan2(p.x - l.x, -(p.y - l.y)) * 180) / Math.PI;
/** Turn to an angle, clicking into place at 0, 45, 90... when within `snap` degrees. */
export function snapAngle(a: number, snap = 4): number { const n = ((a % 360) + 540) % 360 - 180; const r = Math.round(n / 45) * 45; return Math.abs(n - r) <= snap ? r : n; }

export type Guide = { axis: 'x' | 'y'; at: number };
/** Pull a moving layer to the canvas centre, the canvas edges (with margin) and the edges and centres of other layers. */
export function snapMove(l: Layer, others: Layer[], W: number, H: number, th: number, margin = 54): { dx: number; dy: number; guides: Guide[] } {
  const pts = corners(l), xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const mine = (v: number[]) => [Math.min(...v), (Math.min(...v) + Math.max(...v)) / 2, Math.max(...v)];
  const mx = mine(xs), my = mine(ys);
  const tx = [0, W / 2, W, margin, W - margin], ty = [0, H / 2, H, margin, H - margin];
  for (const o of others) { const c = corners(o), ox = c.map((p) => p.x), oy = c.map((p) => p.y); tx.push(...mine(ox)); ty.push(...mine(oy)); }
  const best = (m: number[], t: number[]) => { let d = 0, at = NaN, bd = th + 1; for (const a of m) for (const b of t) if (Math.abs(b - a) < bd) { bd = Math.abs(b - a); d = b - a; at = b; } return bd <= th ? { d, at } : null; };
  const bx = best(mx, tx), by = best(my, ty), guides: Guide[] = [];
  if (bx) guides.push({ axis: 'x', at: bx.at }); if (by) guides.push({ axis: 'y', at: by.at });
  return { dx: bx?.d ?? 0, dy: by?.d ?? 0, guides };
}

export type AlignTo = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom';
/** Move a layer so its box touches the canvas edge (or centre) it is aligned to. */
export function align(l: Layer, to: AlignTo, W: number, H: number): Layer {
  const pts = corners(l), x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x)), y0 = Math.min(...pts.map((p) => p.y)), y1 = Math.max(...pts.map((p) => p.y));
  let dx = 0, dy = 0;
  if (to === 'left') dx = -x0; if (to === 'right') dx = W - x1; if (to === 'hcenter') dx = W / 2 - (x0 + x1) / 2;
  if (to === 'top') dy = -y0; if (to === 'bottom') dy = H - y1; if (to === 'vcenter') dy = H / 2 - (y0 + y1) / 2;
  return { ...l, x: l.x + dx, y: l.y + dy };
}

/** Where each letter of a curved line sits: `curve` -100..100 bends the line up or down; returns x, y and turn for each letter. */
export function curvePlacements(widths: number[], curve: number): { x: number; y: number; rot: number }[] {
  const total = widths.reduce((a, b) => a + b, 0), n = widths.length;
  if (!n) return [];
  if (Math.abs(curve) < 1) { let x = -total / 2; return widths.map((w) => { const r = { x: x + w / 2, y: 0, rot: 0 }; x += w; return r; }); }
  const sweep = (Math.abs(curve) / 100) * Math.PI * 1.5, R = total / sweep, sign = Math.sign(curve);
  let acc = 0;
  return widths.map((w) => {
    const mid = acc + w / 2; acc += w;
    const a = (mid / total - 0.5) * sweep;
    return { x: R * Math.sin(a), y: sign * R * (1 - Math.cos(a)), rot: ((a * 180) / Math.PI) * sign };
  });
}

/** Undo and redo as a list of whole-document snapshots (strings), at most `max` kept. */
export class History {
  private past: string[] = []; private future: string[] = []; private max: number;
  constructor(max = 80) { this.max = max; }
  push(s: string) { if (this.past[this.past.length - 1] === s) return; this.past.push(s); if (this.past.length > this.max) this.past.shift(); this.future = []; }
  undo(): string | null { if (this.past.length < 2) return null; this.future.push(this.past.pop()!); return this.past[this.past.length - 1]; }
  redo(): string | null { const s = this.future.pop(); if (s == null) return null; this.past.push(s); return s; }
  get canUndo() { return this.past.length > 1; } get canRedo() { return this.future.length > 0; }
}

export type Layout = { id: string; name: string; build: (W: number, H: number) => { bg: string; layers: Layer[] } };
const T = (o: Partial<Layer>) => blank('text', { align: 'center', ...o });
const R = (o: Partial<Layer>) => blank('rect', o);
const E = (o: Partial<Layer>) => blank('ellipse', o);
/** Ten starter layouts, drawn in code. Sizes scale with the canvas width so they fit every canvas. */
export const LAYOUTS: Layout[] = [
  { id: 'big-quote', name: 'Big quote', build: (W, H) => ({ bg: '#fff8e7', layers: [
    T({ name: 'Quote mark', text: '“', x: W / 2, y: H * 0.2, w: W * 0.3, h: W * 0.3, size: W * 0.3, fill: '#f59e0b', font: 'serif' }),
    T({ name: 'Quote', text: 'Make something people want to share.', x: W / 2, y: H * 0.5, w: W * 0.8, h: H * 0.3, size: W * 0.085, font: 'serif', weight: 700 }),
    T({ name: 'Name', text: '— @yourname', x: W / 2, y: H * 0.82, w: W * 0.6, h: W * 0.06, size: W * 0.042, weight: 500, fill: '#6b7280' })] }) },
  { id: 'bold-title', name: 'Bold title', build: (W, H) => ({ bg: '#111111', layers: [
    T({ name: 'Title', text: 'BIG IDEA', x: W / 2, y: H * 0.45, w: W * 0.86, h: W * 0.2, size: W * 0.16, weight: 900, fill: '#ffffff' }),
    R({ name: 'Bar', x: W / 2, y: H * 0.58, w: W * 0.3, h: W * 0.014, fill: '#facc15' }),
    T({ name: 'Subtitle', text: 'Say it in one line', x: W / 2, y: H * 0.66, w: W * 0.8, h: W * 0.08, size: W * 0.05, weight: 500, fill: '#d1d5db' })] }) },
  { id: 'photo-caption', name: 'Photo with caption', build: (W, H) => ({ bg: '#e5e7eb', layers: [
    blank('image', { name: 'Photo', x: W / 2, y: H * 0.42, w: W * 0.88, h: H * 0.7, radius: W * 0.03 }),
    R({ name: 'Caption bar', x: W / 2, y: H * 0.87, w: W * 0.88, h: H * 0.16, fill: '#ffffff', radius: W * 0.03 }),
    T({ name: 'Caption', text: 'Add a caption here', x: W / 2, y: H * 0.87, w: W * 0.8, h: H * 0.1, size: W * 0.05, weight: 700 })] }) },
  { id: 'sale', name: 'Sale', build: (W, H) => ({ bg: '#dc2626', layers: [
    E({ name: 'Circle', x: W / 2, y: H * 0.46, w: W * 0.74, h: W * 0.74, fill: '#ffffff' }),
    T({ name: 'Percent', text: '50%', x: W / 2, y: H * 0.43, w: W * 0.7, h: W * 0.3, size: W * 0.26, weight: 900, fill: '#dc2626' }),
    T({ name: 'Off', text: 'OFF TODAY', x: W / 2, y: H * 0.58, w: W * 0.7, h: W * 0.1, size: W * 0.08, weight: 800, fill: '#111111' }),
    T({ name: 'Small', text: 'Ends Sunday', x: W / 2, y: H * 0.86, w: W * 0.7, h: W * 0.07, size: W * 0.05, weight: 600, fill: '#ffffff' })] }) },
  { id: 'announce', name: 'Announcement', build: (W, H) => ({ bg: '#0f172a', layers: [
    R({ name: 'Frame', x: W / 2, y: H / 2, w: W * 0.88, h: H * 0.88, fill: '#00000000', stroke: '#38bdf8', strokeW: W * 0.008, radius: W * 0.02 }),
    T({ name: 'Label', text: 'NEW', x: W / 2, y: H * 0.3, w: W * 0.4, h: W * 0.08, size: W * 0.06, weight: 800, fill: '#38bdf8', letter: W * 0.012 }),
    T({ name: 'Headline', text: 'Something big is coming', x: W / 2, y: H * 0.5, w: W * 0.74, h: H * 0.3, size: W * 0.095, weight: 800, fill: '#ffffff' }),
    T({ name: 'Date', text: '12 January', x: W / 2, y: H * 0.75, w: W * 0.6, h: W * 0.07, size: W * 0.05, weight: 500, fill: '#94a3b8' })] }) },
  { id: 'tip', name: 'Tip of the day', build: (W, H) => ({ bg: '#ecfdf5', layers: [
    R({ name: 'Tag', x: W * 0.27, y: H * 0.14, w: W * 0.4, h: W * 0.09, fill: '#059669', radius: W * 0.045 }),
    T({ name: 'Tag text', text: 'TIP #1', x: W * 0.27, y: H * 0.14, w: W * 0.38, h: W * 0.07, size: W * 0.05, weight: 800, fill: '#ffffff' }),
    T({ name: 'Tip', text: 'Post at the same time every day.', x: W / 2, y: H * 0.46, w: W * 0.8, h: H * 0.3, size: W * 0.09, weight: 800, fill: '#064e3b', align: 'left' }),
    T({ name: 'Handle', text: '@yourname', x: W / 2, y: H * 0.88, w: W * 0.8, h: W * 0.06, size: W * 0.04, weight: 500, fill: '#047857' })] }) },
  { id: 'split', name: 'Split colours', build: (W, H) => ({ bg: '#fde68a', layers: [
    R({ name: 'Half', x: W / 2, y: H * 0.75, w: W, h: H * 0.5, fill: '#1d4ed8' }),
    T({ name: 'Top text', text: 'BEFORE', x: W / 2, y: H * 0.25, w: W * 0.8, h: W * 0.14, size: W * 0.12, weight: 900, fill: '#1e293b' }),
    T({ name: 'Bottom text', text: 'AFTER', x: W / 2, y: H * 0.75, w: W * 0.8, h: W * 0.14, size: W * 0.12, weight: 900, fill: '#ffffff' })] }) },
  { id: 'sticker-title', name: 'Sticker title', build: (W, H) => ({ bg: '#a5b4fc', layers: [
    T({ name: 'Title', text: 'Hello!', x: W / 2, y: H * 0.47, w: W * 0.8, h: W * 0.3, size: W * 0.24, weight: 900, fill: '#ffffff', outline: '#111111', outlineW: W * 0.025, shadow: true, rot: -6 })] }) },
  { id: 'curved', name: 'Curved badge', build: (W, H) => ({ bg: '#fef3c7', layers: [
    E({ name: 'Disc', x: W / 2, y: H * 0.5, w: W * 0.6, h: W * 0.6, fill: '#f97316' }),
    T({ name: 'Arc', text: 'FRESH EVERY DAY', x: W / 2, y: H * 0.36, w: W * 0.7, h: W * 0.1, size: W * 0.06, weight: 800, fill: '#7c2d12', curve: 60 }),
    T({ name: 'Centre', text: '24/7', x: W / 2, y: H * 0.52, w: W * 0.4, h: W * 0.14, size: W * 0.11, weight: 900, fill: '#ffffff' })] }) },
  { id: 'list', name: 'Three points', build: (W, H) => ({ bg: '#ffffff', layers: [
    T({ name: 'Heading', text: '3 things to know', x: W / 2, y: H * 0.16, w: W * 0.84, h: W * 0.1, size: W * 0.075, weight: 900, align: 'left' }),
    ...[0, 1, 2].flatMap((i) => [
      E({ name: 'Dot ' + (i + 1), x: W * 0.12, y: H * (0.38 + i * 0.2), w: W * 0.11, h: W * 0.11, fill: ['#ef4444', '#3b82f6', '#10b981'][i] }),
      T({ name: 'Num ' + (i + 1), text: String(i + 1), x: W * 0.12, y: H * (0.38 + i * 0.2), w: W * 0.1, h: W * 0.09, size: W * 0.07, weight: 900, fill: '#ffffff' }),
      T({ name: 'Point ' + (i + 1), text: 'Write point number ' + (i + 1), x: W * 0.57, y: H * (0.38 + i * 0.2), w: W * 0.6, h: W * 0.1, size: W * 0.05, weight: 600, align: 'left' })])] }) },
  { id: 'banner', name: 'Channel banner', build: (W, H) => ({ bg: '#1e1b4b', layers: [
    T({ name: 'Channel', text: 'YOUR CHANNEL', x: W / 2, y: H * 0.46, w: W * 0.5, h: H * 0.2, size: H * 0.12, weight: 900, fill: '#ffffff' }),
    T({ name: 'Schedule', text: 'New videos every Friday', x: W / 2, y: H * 0.6, w: W * 0.5, h: H * 0.1, size: H * 0.05, weight: 500, fill: '#c7d2fe' })] }) },
  { id: 'blank', name: 'Blank', build: () => ({ bg: '#ffffff', layers: [] }) },
];
