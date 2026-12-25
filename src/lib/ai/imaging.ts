// Photo models on the device (Transformers.js, src/lib/ai/hf.ts): Swin2SR upscaling in overlapping tiles,
// AnimeGAN cartoon portraits and Depth Anything depth maps. Photos never leave the browser.
import { hf, device } from './hf';

type Img = HTMLCanvasElement | OffscreenCanvas;
const canvas = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** RGBA pixels of a canvas as a Transformers.js RawImage (RGB). */
async function raw(c: Img) {
  const t = await hf();
  const d = (c.getContext('2d') as CanvasRenderingContext2D).getImageData(0, 0, c.width, c.height).data;
  const rgb = new Uint8ClampedArray(c.width * c.height * 3);
  for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { rgb[j] = d[i]; rgb[j + 1] = d[i + 1]; rgb[j + 2] = d[i + 2]; }
  return new t.RawImage(rgb, c.width, c.height, 3);
}

/** Tile plan: tiles of about `size` px, each grown by `pad` px on every side where the photo allows. */
export function tiles(w: number, h: number, size: number, pad: number) {
  const out: { x: number; y: number; w: number; h: number; px: number; py: number; pw: number; ph: number }[] = [];
  for (let y = 0; y < h; y += size) for (let x = 0; x < w; x += size) {
    const tw = Math.min(size, w - x), th = Math.min(size, h - y);
    const px = Math.max(0, x - pad), py = Math.max(0, y - pad);
    out.push({ x, y, w: tw, h: th, px, py, pw: Math.min(w, x + tw + pad) - px, ph: Math.min(h, y + th + pad) - py });
  }
  return out;
}

/** Upscale a photo 2x or 4x with Swin2SR, tile by tile (so big photos fit in memory). */
export async function upscale(src: Img, scale: 2 | 4, onProgress?: (p: number) => void, sig?: { cancelled?: boolean }): Promise<HTMLCanvasElement> {
  const t = await hf();
  const id = scale === 4 ? 'swin2SR-realworld-sr-x4-64-bsrgan-psnr' : 'swin2SR-lightweight-x2-64';
  const dev = await device();
  const pipe = await t.pipeline('image-to-image', id, { dtype: 'q8', device: dev }).catch(() => t.pipeline('image-to-image', id, { dtype: 'q8', device: 'wasm' }));
  const out = canvas(src.width * scale, src.height * scale), ox = out.getContext('2d')!;
  const plan = tiles(src.width, src.height, scale === 4 ? 128 : 192, 12);
  const part = canvas(1, 1), px = part.getContext('2d', { willReadFrequently: true })!;
  for (let i = 0; i < plan.length; i++) {
    if (sig?.cancelled) break;
    const p = plan[i];
    part.width = p.pw; part.height = p.ph; px.drawImage(src as CanvasImageSource, p.px, p.py, p.pw, p.ph, 0, 0, p.pw, p.ph);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const r: any = await (pipe as any)(await raw(part));
    const big = r.toCanvas() as HTMLCanvasElement;
    ox.drawImage(big, (p.x - p.px) * scale, (p.y - p.py) * scale, p.w * scale, p.h * scale, p.x * scale, p.y * scale, p.w * scale, p.h * scale);
    onProgress?.((i + 1) / plan.length);
    await new Promise((r2) => setTimeout(r2, 0));
  }
  await (pipe as unknown as { dispose?: () => Promise<void> }).dispose?.();
  return out;
}

let animeModel: Promise<unknown> | null = null;
const AN = 512, AP = 32, CORE = AN - 2 * AP;
/**
 * Cartoon-style portrait with AnimeGANv2 (face_paint_512_v2). The model takes exactly 512 x 512, so the photo (its
 * longer side scaled to `size`) is painted in overlapping 512 px squares, with the edges repeated outwards.
 */
export async function cartoon(src: Img, size = 512, onProgress?: (p: number) => void): Promise<HTMLCanvasElement> {
  const t = await hf();
  animeModel ??= t.AutoModel.from_pretrained('animegan-face-paint-v2', { dtype: 'fp32', device: 'wasm' }).catch((e) => { animeModel = null; throw e; });
  const model = await animeModel as (x: Record<string, unknown>) => Promise<Record<string, { data: Float32Array; dims: number[] }>>;
  const k = Math.min(1, size / Math.max(src.width, src.height));
  const w = Math.max(16, Math.round(src.width * k)), h = Math.max(16, Math.round(src.height * k));
  const nx = Math.ceil(w / CORE), ny = Math.ceil(h / CORE), PW = nx * CORE + 2 * AP, PH = ny * CORE + 2 * AP;
  const P = canvas(PW, PH), px = P.getContext('2d', { willReadFrequently: true })!;
  px.imageSmoothingQuality = 'high'; px.drawImage(src as CanvasImageSource, AP, AP, w, h);
  px.drawImage(P, AP, AP, 1, h, 0, AP, AP, h);
  px.drawImage(P, AP + w - 1, AP, 1, h, AP + w, AP, PW - AP - w, h);
  px.drawImage(P, 0, AP, PW, 1, 0, 0, PW, AP);
  px.drawImage(P, 0, AP + h - 1, PW, 1, 0, AP + h, PW, PH - AP - h);
  const out = canvas(w, h), ox = out.getContext('2d')!;
  const tile = canvas(AN, AN), tx = tile.getContext('2d', { willReadFrequently: true })!;
  const n = AN * AN, x = new Float32Array(3 * n);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const d = px.getImageData(i * CORE, j * CORE, AN, AN);
    for (let q = 0; q < n; q++) { x[q] = d.data[q * 4] / 127.5 - 1; x[n + q] = d.data[q * 4 + 1] / 127.5 - 1; x[2 * n + q] = d.data[q * 4 + 2] / 127.5 - 1; }
    const y = (await model({ input_image: new t.Tensor('float32', x, [1, 3, AN, AN]) })).output_image.data;
    for (let q = 0; q < n; q++) { for (let ch = 0; ch < 3; ch++) d.data[q * 4 + ch] = Math.max(0, Math.min(255, (y[ch * n + q] + 1) * 127.5)); d.data[q * 4 + 3] = 255; }
    tx.putImageData(d, 0, 0);
    const cw = Math.min(CORE, w - i * CORE), ch = Math.min(CORE, h - j * CORE);
    ox.drawImage(tile, AP, AP, cw, ch, i * CORE, j * CORE, cw, ch);
    onProgress?.((j * nx + i + 1) / (nx * ny));
  }
  return out;
}

/** Depth map (0 far .. 1 near) at the photo's size, from Depth Anything V2 Small. */
export async function depthMap(src: Img): Promise<{ depth: Float32Array; width: number; height: number }> {
  const t = await hf();
  const dev = await device();
  const pipe = await t.pipeline('depth-estimation', 'depth-anything-v2-small', { dtype: 'q8', device: dev }).catch(() => t.pipeline('depth-estimation', 'depth-anything-v2-small', { dtype: 'q8', device: 'wasm' }));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r: any = await (pipe as any)(await raw(src));
  await (pipe as unknown as { dispose?: () => Promise<void> }).dispose?.();
  const img = r.depth as { data: Uint8Array; width: number; height: number; channels: number };
  // Resize the depth image to the photo's size.
  const dc = canvas(img.width, img.height), dx = dc.getContext('2d')!;
  const id = dx.createImageData(img.width, img.height);
  for (let i = 0; i < img.width * img.height; i++) { const v = img.data[i * img.channels]; id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  dx.putImageData(id, 0, 0);
  const oc = canvas(src.width, src.height), ox = oc.getContext('2d', { willReadFrequently: true })!;
  ox.imageSmoothingQuality = 'high'; ox.drawImage(dc, 0, 0, src.width, src.height);
  const big = ox.getImageData(0, 0, src.width, src.height).data, depth = new Float32Array(src.width * src.height);
  for (let i = 0; i < depth.length; i++) depth[i] = big[i * 4] / 255;
  return { depth, width: src.width, height: src.height };
}
