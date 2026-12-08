// Runs the 3-D deconvolution off the page's thread. In: { mode, w, h, d, data, psf: { w, h, d, data }, iterations, tv, k, zScale }.
// Out: { progress: 'text' } while a step runs (each 3-D FFT is one step), { k, w, h, d, data } after each Richardson-Lucy iteration (and once for the
// one-step filters), then { done: true }. Stop = the page ends this worker and keeps the last result.
import { richardsonLucy3, wiener3, tikhonov3, type Vol } from '../../lib/sci/deconvolution-3d';
type Job = { mode: 'rl' | 'rltv' | 'wiener' | 'tikhonov'; w: number; h: number; d: number; data: Float32Array; psf: Vol; iterations: number; tv: number; k: number; zScale: number };
const post = (self as unknown as { postMessage(m: unknown, t?: Transferable[]): void }).postMessage.bind(self);
self.onmessage = (e: MessageEvent<Job>) => {
  const j = e.data, v: Vol = { w: j.w, h: j.h, d: j.d, data: j.data };
  try {
    if (j.mode === 'wiener' || j.mode === 'tikhonov') {
      const step = (_k: number, s: number, n: number) => post({ progress: `Fourier step ${s} of ${n}` });
      const r = j.mode === 'wiener' ? wiener3(v, j.psf, j.k, step) : tikhonov3(v, j.psf, j.k, j.zScale, step);
      post({ k: 1, w: r.w, h: r.h, d: r.d, data: r.data }, [r.data.buffer]);
    } else {
      richardsonLucy3(v, j.psf, { iterations: j.iterations, tv: j.mode === 'rltv' ? j.tv : 0, zScale: j.zScale, onStep: (k, s, n) => post({ progress: `Iteration ${k} of ${j.iterations}, step ${s} of ${n}` }), onIter: (k, cur) => { post({ k, w: cur.w, h: cur.h, d: cur.d, data: cur.data }, [cur.data.buffer]); } });
    }
  } catch (err) { post({ error: err instanceof Error ? err.message : 'Failed' }); return; }
  post({ done: true });
};
