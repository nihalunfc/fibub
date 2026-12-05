// Collage layouts and drawing. Cells are rectangles in 0..1 units; drawing code takes any 2D canvas context.
export type Cell = [number, number, number, number];
export interface Layout { id: string; name: string; cells: Cell[] }

/** Rows with the given number of pictures each, all rows the same height. */
export function rows(counts: number[]): Cell[] {
  const out: Cell[] = []; const h = 1 / counts.length;
  counts.forEach((c, r) => { for (let i = 0; i < c; i++) out.push([i / c, r * h, 1 / c, h]); });
  return out;
}
/** Columns with the given number of pictures each. */
export function cols(counts: number[]): Cell[] {
  return rows(counts).map(([x, y, w, h]) => [y, x, h, w] as Cell);
}
function balanced(n: number): number[] {
  const r = Math.max(1, Math.round(Math.sqrt(n)));
  const base = Math.floor(n / r), extra = n % r;
  return Array.from({ length: r }, (_, i) => base + (i >= r - extra ? 1 : 0));
}
/** One big picture on the left, the rest stacked on the right. */
function hero(n: number): Cell[] {
  const rest = n - 1;
  return [[0, 0, 0.5, 1], ...Array.from({ length: rest }, (_, i) => [0.5, i / rest, 0.5, 1 / rest] as Cell)];
}
/** One wide picture on top, the rest in a row below. */
function banner(n: number): Cell[] {
  const rest = n - 1;
  return [[0, 0, 1, 0.5], ...Array.from({ length: rest }, (_, i) => [i / rest, 0.5, 1 / rest, 0.5] as Cell)];
}

export function layoutsFor(n: number): Layout[] {
  if (n < 2) return [];
  const out: Layout[] = [];
  const b = balanced(n);
  out.push({ id: 'grid', name: `Grid ${b.join(' + ')}`, cells: rows(b) });
  out.push({ id: 'cols', name: `Columns ${b.join(' + ')}`, cells: cols(b) });
  if (n <= 5) out.push({ id: 'row', name: 'One row', cells: rows([n]) });
  if (n <= 5) out.push({ id: 'col', name: 'One column', cells: cols([n]) });
  if (n >= 3) { out.push({ id: 'hero', name: 'One big, rest beside', cells: hero(n) }); out.push({ id: 'banner', name: 'One wide on top', cells: banner(n) }); }
  return out;
}

export const SIZES: Record<string, { name: string; w: number; h: number }> = {
  square: { name: 'Square 2000 x 2000', w: 2000, h: 2000 },
  portrait: { name: '4:5 portrait 1600 x 2000', w: 1600, h: 2000 },
  wide: { name: '16:9 wide 2400 x 1350', w: 2400, h: 1350 },
  a4: { name: 'A4 portrait 2480 x 3508 (300 dpi)', w: 2480, h: 3508 },
  a4l: { name: 'A4 landscape 3508 x 2480 (300 dpi)', w: 3508, h: 2480 },
};

/** Where a cell really lands on a W x H canvas after the border (border and radius are in 1/1000 of the short side). */
export function cellRect(c: Cell, W: number, H: number, border: number): { x: number; y: number; w: number; h: number } {
  const g = (border / 1000) * Math.min(W, H);
  const x0 = g + c[0] * (W - 2 * g), y0 = g + c[1] * (H - 2 * g);
  const x1 = g + (c[0] + c[2]) * (W - 2 * g), y1 = g + (c[1] + c[3]) * (H - 2 * g);
  // gaps between neighbours are g wide in total: shrink each inner edge by g/2
  const L = c[0] > 1e-6 ? g / 2 : 0, T = c[1] > 1e-6 ? g / 2 : 0, R = c[0] + c[2] < 1 - 1e-6 ? g / 2 : 0, B = c[1] + c[3] < 1 - 1e-6 ? g / 2 : 0;
  return { x: x0 + L, y: y0 + T, w: Math.max(1, x1 - x0 - L - R), h: Math.max(1, y1 - y0 - T - B) };
}

export function pathRound(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function draw(ctx: CanvasRenderingContext2D, W: number, H: number, cells: Cell[], imgs: (CanvasImageSource & { width?: number; height?: number })[], border: number, radius: number, colour: string, dims: [number, number][]) {
  ctx.fillStyle = colour; ctx.fillRect(0, 0, W, H);
  const rad = (radius / 1000) * Math.min(W, H);
  cells.forEach((c, i) => {
    const r = cellRect(c, W, H, border); const im = imgs[i]; const [iw, ih] = dims[i] || [0, 0];
    ctx.save(); pathRound(ctx, r.x, r.y, r.w, r.h, rad); ctx.clip();
    if (im && iw && ih) {
      const s = Math.max(r.w / iw, r.h / ih), sw = r.w / s, sh = r.h / s;
      ctx.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, r.x, r.y, r.w, r.h);
    } else { ctx.fillStyle = '#ddd'; ctx.fillRect(r.x, r.y, r.w, r.h); }
    ctx.restore();
  });
}
