// Pure geometry for the profile picture maker (#T1491). Pan is -1..1 (0 = centred); zoom is 1 or more (1 = photo just covers the frame).
export const SIZES = [400, 800, 1080];
export type Layout = { dw: number; dh: number; dx: number; dy: number };

export function clamp(v: number, lo: number, hi: number): number { return Math.min(hi, Math.max(lo, v)); }

/** Where to draw the photo inside a square frame of `size` px so it always covers the frame. */
export function layout(imgW: number, imgH: number, zoom: number, panX: number, panY: number, size: number): Layout {
  const z = Math.max(1, zoom);
  const s = (size / Math.min(imgW, imgH)) * z;
  const dw = imgW * s, dh = imgH * s;
  const px = clamp(panX, -1, 1), py = clamp(panY, -1, 1);
  const dx = -((dw - size) / 2) * (1 + px);
  const dy = -((dh - size) / 2) * (1 + py);
  return { dw, dh, dx, dy };
}

/** Border width in pixels from a width given at the 400 px preview scale, kept in proportion for any export size. */
export function borderPx(width400: number, size: number): number { return Math.round((width400 * size) / 400); }

/** Corner radius in px: circle is half the size; rounded square is a fraction. */
export function cornerRadius(shape: string, size: number): number {
  if (shape === 'circle') return size / 2;
  if (shape === 'rounded') return size * 0.18;
  return 0;
}

/** Is the point (x, y) inside the shape of side `size`? Used to check the corners really are cut off. */
export function insideShape(shape: string, x: number, y: number, size: number): boolean {
  if (x < 0 || y < 0 || x > size || y > size) return false;
  const r = cornerRadius(shape, size);
  const cx = x < r ? r : x > size - r ? size - r : x, cy = y < r ? r : y > size - r ? size - r : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1e-9;
}

/** Pan after dragging by (dxPx, dyPx) screen pixels on a frame shown at `shown` px. */
export function panAfterDrag(lay: Layout, size: number, panX: number, panY: number, dxPx: number, dyPx: number): [number, number] {
  const rx = (lay.dw - size) / 2, ry = (lay.dh - size) / 2;
  return [rx > 0 ? clamp(panX + dxPx / rx, -1, 1) : 0, ry > 0 ? clamp(panY + dyPx / ry, -1, 1) : 0];
}
