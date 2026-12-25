// Feed planner: crop maths for the profile grid. Plain TypeScript, no DOM.
export type Crop = { id: string; name: string; ratio: number; note: string };
/** Instagram's profile grid shows posts as 3:4 thumbnails since 2025 (older grids were square); feed posts are up to 4:5. */
export const CROPS: Crop[] = [
  { id: '3x4', name: 'Grid 3:4 (new profile grid)', ratio: 3 / 4, note: 'what the grid shows' },
  { id: '4x5', name: 'Post 4:5', ratio: 4 / 5, note: 'the post in the feed' },
  { id: '1x1', name: 'Square 1:1 (older grid)', ratio: 1, note: 'older profiles and other apps' },
];
export type Focus = { fx: number; fy: number }; // crop centre as 0..1 of the picture
/** Source rectangle for a crop of `ratio` (width / height) that stays inside the picture, centred on the focus point. */
export function cropRect(imgW: number, imgH: number, ratio: number, f: Focus = { fx: 0.5, fy: 0.5 }) {
  let w = imgW, h = imgW / ratio;
  if (h > imgH) { h = imgH; w = imgH * ratio; }
  const x = Math.min(imgW - w, Math.max(0, f.fx * imgW - w / 2)), y = Math.min(imgH - h, Math.max(0, f.fy * imgH - h / 2));
  return { sx: x, sy: y, sw: w, sh: h };
}
/** Is the focus point inside the grid crop of the picture? Used to warn when the 3:4 crop would cut off the focus. */
export function focusInside(imgW: number, imgH: number, ratio: number, f: Focus, other: number) {
  const a = cropRect(imgW, imgH, ratio, f), b = cropRect(imgW, imgH, other, f);
  return { ratioKept: (a.sw * a.sh) / (b.sw * b.sh) };
}
export function move<T>(a: T[], from: number, to: number): T[] { if (from === to || from < 0 || to < 0 || from >= a.length || to >= a.length) return a.slice(); const b = a.slice(); const [x] = b.splice(from, 1); b.splice(to, 0, x); return b; }
/** Row and column of tile i in a grid with `cols` columns (newest post first, like a profile). */
export const cell = (i: number, cols = 3) => ({ row: Math.floor(i / cols), col: i % cols });
/** Index after dropping the dragged tile at x,y of a grid of tiles of size tw x th. */
export function dropIndex(x: number, y: number, tw: number, th: number, count: number, cols = 3) {
  const c = Math.min(cols - 1, Math.max(0, Math.floor(x / tw))), r = Math.max(0, Math.floor(y / th));
  return Math.min(count - 1, r * cols + c);
}
