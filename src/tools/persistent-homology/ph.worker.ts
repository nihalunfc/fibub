// Runs the persistent homology reduction off the page's main thread.
import { computePH, representativeCycle, type Bar } from '../../lib/sci/persistent-homology';

let D: Float64Array | null = null, n = 0, thresh = 0, stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  try {
    if (m.type === 'run') {
      D = m.D; n = m.n; stop = false;
      const t0 = performance.now(); let last = 0;
      const r = computePH(D!, n, { maxDim: m.maxDim, thresh: m.thresh, onProgress: (f, label) => { const now = performance.now(); if (now - last > 150) { last = now; post({ type: 'progress', f, label, id: m.id }); } } });
      thresh = r.thresh; post({ type: 'result', id: m.id, bars: r.bars, thresh: r.thresh, enclosing: r.enclosing, counts: r.counts, ms: performance.now() - t0 });
    } else if (m.type === 'cycle' && D) {
      post({ type: 'cycle', id: m.id, r: representativeCycle(D, n, m.bar as Bar, thresh) });
    }
  } catch (e: any) { post({ type: 'error', id: m.id, message: e.message }); }
};
