// Runs the spin-glass simulation off the page's main thread: one finished size at a time, with progress after each disorder sample.
import { makeRng } from './lattice-monte-carlo.ts';
import { makeSample, runSample, aggregate, exactGround, kindInfo, nSpins, type Kind, type SampleResult } from './spin-glass.ts';

export type In = { type: 'run'; kind: Kind; sizes: number[]; temps: number[]; h: number; samples: number; equil: number; meas: number; seed: number; exact: boolean } | { type: 'stop' };
let stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);

self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data;
  if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    const info = kindInfo(d.kind); let done = 0; const total = d.sizes.length * d.samples;
    for (const size of d.sizes) {
      const N = nSpins(d.kind, size), u = makeRng(d.seed + 7919 * size), results: SampleResult[] = [];
      let found = 0, checked = 0, emins = 0, lastPost = performance.now();
      for (let k = 0; k < d.samples && !stop; k++) {
        const S = makeSample(d.kind, size, u);
        const r = runSample(S, { temps: d.temps, h: d.h, equil: d.equil, meas: d.meas, nbins: 41, seed: 0, links: info.gauss, sk: info.dim === 0 }, u);
        results.push(r); emins += r.emin; done++;
        if (d.exact && N <= 20) { const g = exactGround(S, d.h); checked++; if (Math.abs(g - r.emin) < 1e-9) found++; }
        if (performance.now() - lastPost > 120) { lastPost = performance.now(); post({ type: 'progress', done, total, size, k: k + 1, samples: d.samples }); await new Promise((r2) => setTimeout(r2, 0)); }
      }
      if (results.length) {
        const swap = d.temps.slice(0, -1).map((_, t) => results.reduce((a, r) => a + r.swap[t], 0) / results.length);
        const trips = results.reduce((a, r) => a + r.roundTrips, 0) / results.length;
        post({ type: 'size', size, N, n: results.length, agg: aggregate(results, d.temps, N, d.kind), emin: emins / results.length, found, checked, swap, trips });
      }
      if (stop) break;
    }
    post({ type: 'done', stopped: stop });
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
