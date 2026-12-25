// Runs the deconvolution off the page's thread. Messages in: { mode, w, h, data, psf, iterations, tv, k }. Out: { k, w, h, data } after each
// Richardson-Lucy iteration (and once for the one-step filters), then { done: true }. Stop = the page ends this worker and keeps the last result.
import { richardsonLucy, wiener, tikhonov, type Img } from '../../lib/sci/image-deconvolution';
type Job = { mode: 'rl' | 'rltv' | 'wiener' | 'tikhonov'; w: number; h: number; data: Float32Array; psf: Img; iterations: number; tv: number; k: number };
const post = (self as unknown as { postMessage(m: unknown, t?: Transferable[]): void }).postMessage.bind(self);
self.onmessage = (e: MessageEvent<Job>) => {
  const j = e.data, img: Img = { w: j.w, h: j.h, data: j.data };
  try {
    if (j.mode === 'wiener' || j.mode === 'tikhonov') {
      const r = j.mode === 'wiener' ? wiener(img, j.psf, j.k) : tikhonov(img, j.psf, j.k);
      post({ k: 1, w: r.w, h: r.h, data: r.data }, [r.data.buffer]);
    } else {
      richardsonLucy(img, j.psf, { iterations: j.iterations, tv: j.mode === 'rltv' ? j.tv : 0, onIter: (k, cur) => { post({ k, w: cur.w, h: cur.h, data: cur.data }, [cur.data.buffer]); } });
    }
  } catch (err) { post({ error: err instanceof Error ? err.message : 'Failed' }); return; }
  post({ done: true });
};
