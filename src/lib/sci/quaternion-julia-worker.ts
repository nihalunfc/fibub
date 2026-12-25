// Renders quaternion Julia / Mandelbulb pictures in bands off the main thread. A newer job cancels the one in progress.
import { renderRows, type Scene } from './quaternion-julia.ts';

let current = 0;
self.onmessage = async (e: MessageEvent) => {
  const { id, scene, w, h, dark } = e.data as { id: number; scene: Scene; w: number; h: number; dark: boolean };
  current = id;
  const t0 = performance.now();
  const band = Math.max(1, Math.floor(Math.min(h, 4000 / w * 8)));
  for (let y0 = 0; y0 < h; y0 += band) {
    if (current !== id) return;
    const y1 = Math.min(h, y0 + band), out = new Uint8ClampedArray((y1 - y0) * w * 4);
    renderRows(scene, w, h, y0, y1, dark, out);
    (self as unknown as Worker).postMessage({ id, y0, y1, data: out }, [out.buffer]);
    await new Promise((r) => setTimeout(r, 0));
  }
  if (current === id) (self as unknown as Worker).postMessage({ id, done: true, ms: performance.now() - t0 });
};
