// Runs the ensemble sampler off the page's main thread so the page never freezes; "stop" ends it early and keeps what was drawn.
import { makeModel, findStart, initialBall, ensembleSampler, type Problem } from './mcmc-fitter.ts';

export type In = { type: 'run'; problem: Problem; start: number[]; walkers: number; steps: number; seed: number; optimise: boolean } | { type: 'stop' };
let stop = false;
const post = (m: unknown, t?: Transferable[]) => (self as unknown as Worker).postMessage(m, t ?? []);

self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data;
  if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    const model = makeModel(d.problem);
    let x0 = d.start;
    if (model.ndim !== x0.length) throw new Error('The starting values do not match the parameters.');
    if (!Number.isFinite(model.lnprob(x0))) throw new Error('The starting values have zero posterior: they may lie outside a prior, or the model is not a number there.');
    if (d.optimise) { const s = findStart(model, x0); x0 = s.x; }
    post({ type: 'start', x: x0, lnp: model.lnprob(x0) });
    const sampler = ensembleSampler(model.lnprob, initialBall(model.lnprob, x0, d.walkers, d.seed), d.seed, d.steps);
    let last = 0;
    while (sampler.steps() < d.steps && !stop) {
      const t0 = performance.now();
      while (sampler.steps() < d.steps && performance.now() - t0 < 25) sampler.step();
      if (performance.now() - last > 80) { last = performance.now(); post({ type: 'progress', done: sampler.steps(), total: d.steps }); }
      await new Promise((r) => setTimeout(r, 0));
    }
    const c = sampler.chain(), samples = c.samples.slice(), lnp = c.lnp.slice(), accepted = c.accepted;
    post({ type: 'done', stopped: stop, chain: { samples, lnp, nsteps: c.nsteps, nwalkers: c.nwalkers, ndim: c.ndim, accepted }, names: model.names }, [samples.buffer, lnp.buffer]);
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
