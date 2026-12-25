// Runs the old-photo clean-up off the page's main thread.
import { fixPhoto, type Settings } from './old-photo-fixer';
self.onmessage = (e: MessageEvent<{ id: number; data: Uint8ClampedArray; w: number; h: number; s: Settings }>) => {
  const { id, data, w, h, s } = e.data, post = self as unknown as Worker;
  try {
    const r = fixPhoto({ data, w, h }, s);
    post.postMessage({ id, ok: true, data: r.out.data, w, h, specks: r.specks }, [r.out.data.buffer]);
  } catch (err) { post.postMessage({ id, ok: false, message: (err as Error).message }); }
};
