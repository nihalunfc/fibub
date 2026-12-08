// Heavy work for the transit fitter runs here so the page never freezes: period search, fit, MCMC, transit times.
import { bls, fitTransitRobust, fitTransit, transitTimes, stateToParams, logPosterior, samplerInit, samplerStep, rng, quantiles, type FitState, type FitOptions, type Data, type ParamName } from '../../lib/sci/transit-fitter';

const post = (m: unknown) => (self as unknown as Worker).postMessage(m);

self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  try {
    if (m.type === 'bls') {
      const r = bls(m.t, m.y, m.e, m.pmin, m.pmax);
      post({ id: m.id, type: 'result', periods: r.periods, power: r.power, best: r.best });
    } else if (m.type === 'fit') {
      const o: FitOptions = m.opts, d: Data = m.data;
      const r = m.multi ? fitTransitRobust(d, m.start, o) : fitTransit(d, m.start, o);
      post({ id: m.id, type: 'result', fit: { state: r.state, err: r.err, chi2: r.chi2, dof: r.dof, iterations: r.iterations, converged: r.converged, names: r.names, cov: r.cov } });
    } else if (m.type === 'ttv') {
      post({ id: m.id, type: 'result', times: transitTimes(m.data, stateToParams(m.state, !!m.opts.useRho), m.opts.exp ?? 0, m.opts.nss ?? 1) });
    } else if (m.type === 'mcmc') {
      const o: FitOptions = m.opts, d: Data = m.data, names: ParamName[] = m.names, base: FitState = m.start;
      const R = rng(m.seed ?? 1), nw = Math.max(2 * names.length + 2, m.walkers ?? 24) & ~1;
      const lp = (x: number[]) => logPosterior(x, names, base, d, o);
      const S = samplerInit(lp, names.map((n) => base[n]), names.map((n) => Math.max(m.err[n] ?? 0, 1e-6)), nw, R);
      const steps: number = m.steps;
      let last = Date.now();
      for (let i = 0; i < steps; i++) {
        samplerStep(S, lp, R);
        if (Date.now() - last > 250) { post({ id: m.id, type: 'progress', done: i + 1, total: steps, accept: S.accepted / S.tried }); last = Date.now(); }
      }
      const burn = Math.floor(steps * 0.3), flat: number[][] = [];
      for (let i = burn; i < steps; i++) for (const w of S.chain[i]) flat.push(w);
      const summary: Record<string, number[]> = {};
      names.forEach((n, j) => { summary[n] = quantiles(flat.map((r) => r[j]), [0.16, 0.5, 0.84]); });
      const thin = Math.max(1, Math.floor(flat.length / 4000));
      post({ id: m.id, type: 'result', names, summary, accept: S.accepted / S.tried, samples: flat.filter((_, i) => i % thin === 0), n: flat.length });
    }
  } catch (e) { post({ id: m.id, type: 'error', message: (e as Error).message }); }
};
