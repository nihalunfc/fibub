// Fits and predicts a Gaussian process off the page's main thread; "stop" ends the optimiser or the hyperparameter MCMC early.
import * as G from './gaussian-process.ts';
import { ensembleSampler, initialBall, flatten, summarise } from './mcmc-fitter.ts';
import { lombScargle } from './lombscargle.ts';

export type In = {
  type: 'run'; x: number[]; y: number[]; sigma: number[] | null; kernel: string; meanMode: 'none' | 'mean'; fit: boolean; theta: number[] | null; restarts: number;
  mcmc: boolean; mcmcSteps: number; seed: number; grid: number[]; draws: number;
} | { type: 'stop' };
let stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
const tick = () => new Promise((r) => setTimeout(r, 0));

self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data;
  if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    const { k, np, names } = G.parseKernel(d.kernel), n = d.x.length;
    const data: G.GPData = { x: d.x, y: d.y, sigma: d.sigma, mean: d.meanMode === 'mean' ? d.y.reduce((a, b) => a + b, 0) / n : 0 };
    let theta = d.theta && d.theta.length === np ? d.theta.slice() : G.initialTheta(k, np, data), restartsLnl: number[] = [];
    if (d.fit) {
      post({ type: 'status', text: 'Maximising the marginal likelihood…' }); await tick();
      const f = G.fitHyper(k, np, data, { seed: d.seed, restarts: d.restarts }); theta = f.theta; restartsLnl = f.restarts.map((r) => r.lnl);
    }
    const fit = G.factor(k, theta, data);
    let mc: { names: string[]; samples: Float64Array[]; summary: { median: number; lo: number; hi: number }[] } | null = null;
    if (d.mcmc && !stop) {
      const { lo, hi } = G.thetaBounds(k, np, data), lnprob = (t: Float64Array) => { for (let i = 0; i < np; i++) if (!(t[i] >= lo[i] && t[i] <= hi[i])) return -Infinity; const r = G.logMarginal(k, np, t, data, false); return r ? r.lnl : -Infinity; };
      const nw = Math.max(16, 4 * np + (4 * np) % 2), start = theta.map((v, i) => Math.min(hi[i] - 1e-6, Math.max(lo[i] + 1e-6, v)));
      const s = ensembleSampler(lnprob, initialBall(lnprob, start, nw, d.seed), d.seed, d.mcmcSteps);
      let last = 0; while (s.steps() < d.mcmcSteps && !stop) { const t0 = performance.now(); while (s.steps() < d.mcmcSteps && performance.now() - t0 < 30) s.step(); if (performance.now() - last > 100) { last = performance.now(); post({ type: 'status', text: `Sampling the hyperparameters: step ${s.steps()} of ${d.mcmcSteps}` }); } await tick(); }
      const burn = Math.floor(s.steps() * 0.3), flat = flatten(s.chain(), burn, 1).map((v) => Float64Array.from(v, Math.exp));
      mc = { names, samples: flat, summary: names.map((_, i) => { const sm = summarise(flat, i); return { median: sm.median, lo: sm.lo, hi: sm.hi }; }) };
    }
    post({ type: 'status', text: 'Predicting…' }); await tick();
    const m = d.grid.length, pr = G.predict(k, theta, data, fit, d.grid, true);
    const post_samples = G.drawSamples(pr.mean, pr.cov!, m, d.draws, d.seed + 3), prior = G.drawSamples(new Float64Array(m), G.priorCov(k, theta, d.grid), m, d.draws, d.seed + 4);
    const atData = G.predict(k, theta, data, fit, d.x, false), resid = d.x.map((_, i) => d.y[i] - atData.mean[i]);
    let loo: { z: Float64Array; mu: Float64Array; sd: Float64Array } | null = null; if (n <= 1500) loo = G.leaveOneOut(fit, data);
    let pg: { freq: Float64Array; power: Float64Array } | null = null;
    try { const span = Math.max(...d.x) - Math.min(...d.x), xs = [...d.x].sort((a, b) => a - b); let dmin = Infinity; for (let i = 1; i < n; i++) { const g = xs[i] - xs[i - 1]; if (g > 0 && g < dmin) dmin = g; } const fmax = Math.min(0.5 / Math.max(dmin, span / n), 50 / span * Math.max(5, n / 5)); pg = lombScargle(d.x, resid, d.sigma, 1 / span, Math.max(fmax, 4 / span), 1500); } catch { pg = null; }
    post({ type: 'done', names, theta, lnl: fit.lnl, jitter: fit.jitter, restartsLnl, mean: pr.mean, sd: Float64Array.from(pr.var, Math.sqrt), post: post_samples, prior, resid, loo, pg, mc, stopped: stop });
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
