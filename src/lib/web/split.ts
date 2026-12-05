// Pure maths for the image splitter. No DOM.
export type Rect = { x: number; y: number; w: number; h: number };
export type Tile = Rect & { row: number; col: number };

// Equal pieces: boundaries are rounded so that no pixel is lost. `overlap` (px) lets each piece reach into the next one.
export function gridTiles(W: number, H: number, rows: number, cols: number, overlap = 0): Tile[] {
  const out: Tile[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = Math.round(c * W / cols), x1 = Math.round((c + 1) * W / cols), y0 = Math.round(r * H / rows), y1 = Math.round((r + 1) * H / rows);
    const x = x0, y = y0, w = Math.min(W, x1 + (c < cols - 1 ? overlap : 0)) - x0, h = Math.min(H, y1 + (r < rows - 1 ? overlap : 0)) - y0;
    out.push({ x, y, w, h, row: r, col: c });
  }
  return out;
}

export type PosterPlan = { rows: number; cols: number; scale: number; posterW: number; posterH: number; pw: number; ph: number; tiles: (Tile & { sx: number; sy: number; sw: number; sh: number; dw: number; dh: number })[] };
// A poster across paper sheets. All sizes in points (1/72 inch). `cols` sheets across; rows follow from the picture's shape.
export function posterPlan(W: number, H: number, paperW: number, paperH: number, margin: number, overlap: number, cols: number): PosterPlan | null {
  const pw = paperW - 2 * margin, ph = paperH - 2 * margin;
  if (!(W > 0 && H > 0 && pw > 0 && ph > 0) || overlap < 0 || overlap >= Math.min(pw, ph) / 2 || cols < 1) return null;
  const posterW = cols * pw - (cols - 1) * overlap; const scale = posterW / W; const posterH = H * scale;
  const rows = posterH <= ph + 1e-9 ? 1 : Math.ceil((posterH - overlap) / (ph - overlap) - 1e-9);
  const tiles: PosterPlan['tiles'] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x0 = c * (pw - overlap), y0 = r * (ph - overlap);
    const dw = Math.min(pw, posterW - x0), dh = Math.min(ph, posterH - y0);
    tiles.push({ x: x0, y: y0, w: dw, h: dh, row: r, col: c, sx: x0 / scale, sy: y0 / scale, sw: dw / scale, sh: dh / scale, dw, dh });
  }
  return { rows, cols, scale, posterW, posterH, pw, ph, tiles };
}

export const PAPERS = { a4: [595.28, 841.89], letter: [612, 792] } as const;
export const mmToPt = (mm: number) => mm / 25.4 * 72;

export function tileName(base: string, t: Tile, total: number, rows: number, cols: number, postOrder: boolean, ext: string): string {
  const pad = (n: number) => String(n).padStart(String(total).length, '0');
  const b = base.replace(/\.[^.]+$/, '').replace(/[^\w.-]+/g, '_') || 'image';
  if (postOrder) return `${b}-post-${pad(total - (t.row * cols + t.col))}.${ext}`;
  void rows;
  return `${b}-r${t.row + 1}c${t.col + 1}.${ext}`;
}
