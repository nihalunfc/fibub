// Runs the object eraser off the page's main thread so a big photo never freezes the page.
import { inpaint } from './object-eraser';
self.onmessage = (e: MessageEvent<{ data: Uint8ClampedArray; w: number; h: number; mask: Uint8Array; patch: number }>) => {
  const { data, w, h, mask, patch } = e.data, post = self as unknown as Worker;
  try {
    const r = inpaint({ data, w, h }, mask, { patch, onProgress: (p) => post.postMessage({ progress: p }) });
    post.postMessage({ ok: true, data: r.data }, [r.data.buffer]);
  } catch (err) { post.postMessage({ ok: false, message: (err as Error).message }); }
};
