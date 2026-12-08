// Runs nested sampling for one or two models off the page's main thread; "stop" ends the current run early and keeps what it found.
import { createNested, problemToNested, TESTS, type Method, type NSResult } from './nested-sampling.ts';
import type { Problem } from './mcmc-fitter.ts';

export type In =
  | { type: 'run'; models: ({ problem: Problem } | { test: string })[]; nlive: number; method: Method; seed: number; dlogz: number; nslice: number }
  | { type: 'stop' };
let stopNow = false, current: ReturnType<typeof createNested> | null = null;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);

self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data;
  if (d.type === 'stop') { stopNow = true; current?.stop(); return; }
  stopNow = false;
  try {
    const results: { names: string[]; result: NSResult }[] = [];
    for (let m = 0; m < d.models.length; m++) {
      const spec = d.models[m];
      const base = 'test' in spec ? TESTS[spec.test] : problemToNested(spec.problem);
      current = createNested({ ndim: base.ndim, prior: base.prior, loglike: base.loglike, nlive: d.nlive, method: d.method, seed: d.seed + 1000 * m, dlogz: d.dlogz, nslice: d.nslice });
      let last = 0;
      while (!current.step(30)) {
        if (performance.now() - last > 90) { last = performance.now(); const p = current.progress(); post({ type: 'progress', model: m, iter: p.iter, ncall: p.ncall, logz: p.logz, dlogz: p.dlogz, nell: p.nell }); }
        await new Promise((r) => setTimeout(r, 0));
      }
      results.push({ names: base.names, result: current.result() });
      if (stopNow) break;
    }
    post({ type: 'done', results, stopped: stopNow });
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
