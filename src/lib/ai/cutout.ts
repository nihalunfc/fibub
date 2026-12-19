// Turn a model's coarse mask into a clean, picture-sized cut-out on a canvas, for photos and video frames.
// Steps: resize the mask to a working size, line its edge up with the picture (guided filter), harden or grow the
// edge, soften it, and (for video) blend with the last frame so it doesn't flicker. Runs on the device.
import { feather, guidedFilter, largestArea, luma, resizeMask, sharpenEdge, steady, type Mask } from './mask';

export type CutoutOptions = {
  /** Line the edge up with the picture's own edges (hair, outlines). */
  refine?: boolean;
  /** Edge softness in pixels at the working size. */
  soften?: number;
  /** Grow (+) or shrink (-) the kept area, -0.3 to 0.3. */
  grow?: number;
  /** Harder edge: 1 (as the model gives it) to 8. */
  hardness?: number;
  /** Keep only the biggest area (drop specks). */
  onlyBiggest?: boolean;
  /** Video: 0 (no smoothing) to 0.9 (very steady). */
  steadiness?: number;
  /** Longest side of the working size (bigger is sharper and slower). */
  work?: number;
};

type Img = CanvasImageSource & { width?: number; height?: number };

export class Cutout {
  private prev: Mask | null = null;
  private work = new OffscreenCanvas(2, 2);
  private alpha = new OffscreenCanvas(2, 2);
  /** Forget the last frame (call when the video jumps). */
  reset() { this.prev = null; }

  /**
   * A canvas whose alpha is the cut-out, at the working size (draw it stretched over the picture).
   * `raw` is the model's mask; `src` the picture it came from, `w`×`h` its size.
   */
  mask(raw: Mask, src: Img, w: number, h: number, o: CutoutOptions = {}): OffscreenCanvas {
    const long = o.work ?? 640, k = Math.min(1, long / Math.max(w, h));
    const ww = Math.max(2, Math.round(w * k)), wh = Math.max(2, Math.round(h * k));
    let m = resizeMask(raw, ww, wh);
    if (o.refine !== false) {
      if (this.work.width !== ww || this.work.height !== wh) { this.work.width = ww; this.work.height = wh; }
      const x = this.work.getContext('2d', { willReadFrequently: true })!;
      x.drawImage(src, 0, 0, ww, wh);
      m = guidedFilter(m, luma(x.getImageData(0, 0, ww, wh).data), Math.max(2, Math.round(ww / 80)), 2e-3);
    }
    if (o.onlyBiggest) m = largestArea(m);
    if ((o.hardness ?? 1) !== 1 || o.grow) m = sharpenEdge(m, o.hardness ?? 1, o.grow ?? 0);
    if (o.soften) m = feather(m, o.soften);
    if (o.steadiness) { m = steady(this.prev, m, o.steadiness); this.prev = m; }
    if (this.alpha.width !== ww || this.alpha.height !== wh) { this.alpha.width = ww; this.alpha.height = wh; }
    const ax = this.alpha.getContext('2d')!, id = ax.createImageData(ww, wh), d = id.data;
    for (let i = 0; i < m.data.length; i++) { d[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, m.data[i])) * 255); }
    ax.putImageData(id, 0, 0);
    return this.alpha;
  }
}

/** Draw only the kept part of `src` onto ctx at (x, y, w, h). Uses a scratch canvas so the rest of ctx is untouched. */
const scratch = new Map<string, OffscreenCanvas>();
export function drawMasked(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, src: CanvasImageSource, alpha: CanvasImageSource, x: number, y: number, w: number, h: number) {
  const cw = Math.max(1, Math.round(w)), ch = Math.max(1, Math.round(h)), key = cw + 'x' + ch;
  let c = scratch.get(key);
  if (!c) { if (scratch.size > 6) scratch.clear(); c = new OffscreenCanvas(cw, ch); scratch.set(key, c); }
  const s = c.getContext('2d')!;
  s.globalCompositeOperation = 'copy'; s.drawImage(src, 0, 0, cw, ch);
  s.globalCompositeOperation = 'destination-in'; s.imageSmoothingQuality = 'high'; s.drawImage(alpha, 0, 0, cw, ch);
  s.globalCompositeOperation = 'source-over';
  ctx.drawImage(c, x, y, w, h);
}

/** Size of any drawable. */
export function sizeOfImg(s: CanvasImageSource): { w: number; h: number } {
  const a = s as any;
  if (a.videoWidth) return { w: a.videoWidth, h: a.videoHeight };
  if (a.naturalWidth) return { w: a.naturalWidth, h: a.naturalHeight };
  return { w: a.displayWidth ?? a.width, h: a.displayHeight ?? a.height };
}
