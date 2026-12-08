// Worker for the Quantum Monte Carlo tool: every task runs here so the page never freezes.
import { Vmc, Dmc, optimise, runVmc, validate, type Setup } from './quantum-monte-carlo';
type Msg = { task: 'vmc' | 'scan' | 'opt' | 'dmc'; setup: Setup; steps: number; seed: number; scanParam?: 'a' | 'b'; lo?: number; hi?: number; points?: number; target?: 'energy' | 'variance'; taus?: number[]; walkers?: number; dmcSteps?: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (e: MessageEvent<Msg>) => {
  const m = e.data, s = m.setup;
  try {
    const bad = validate(s, { steps: m.steps }); if (bad) throw new Error(bad);
    if (m.task === 'vmc') {
      const v = new Vmc(s, m.seed); v.tune(200); v.advance(Math.max(500, m.steps / 10)); v.el = []; const chunk = Math.max(200, Math.floor(m.steps / 20));
      for (let done = 0; done < m.steps; done += chunk) { v.advance(Math.min(chunk, m.steps - done)); post({ type: 'progress', frac: Math.min(1, (done + chunk) / m.steps) }); }
      post({ type: 'result', task: 'vmc', res: v.result(), el: Float64Array.from(v.el) });
    } else if (m.task === 'scan') {
      const n = m.points!, rows: { x: number; E: number; err: number; variance: number }[] = [];
      for (let i = 0; i < n; i++) { const x = m.lo! + ((m.hi! - m.lo!) * i) / (n - 1), t = { ...s, [m.scanParam!]: x }; const r = runVmc(t, m.steps, m.seed); rows.push({ x, E: r.E, err: r.err, variance: r.variance }); post({ type: 'progress', frac: (i + 1) / n }); }
      post({ type: 'result', task: 'scan', rows });
    } else if (m.task === 'opt') {
      post({ type: 'progress', frac: 0.05 }); const o = optimise(s, m.target!, 6000, 4, m.seed, 12000); post({ type: 'progress', frac: 0.9 });
      const f = runVmc({ ...s, ...o.final }, m.steps, m.seed + 50); post({ type: 'result', task: 'opt', opt: o, final: f });
    } else {
      const v = runVmc(s, m.steps, m.seed), out: { tau: number; E: number; err: number; acc: number; walkers: number; trace: number[]; pop: number[] }[] = [], taus = m.taus!;
      for (let k = 0; k < taus.length; k++) {
        const nk = Math.min(60000, Math.round((m.dmcSteps! * Math.max(...taus)) / taus[k])), d = new Dmc(s, taus[k], m.walkers!, m.seed + k, v.E), eq = Math.max(300, Math.round(0.15 * nk)), chunk = 100;
        for (let i = 0; i < eq; i += chunk) d.advance(Math.min(chunk, eq - i), false); d.trace = []; d.popTrace = [];
        for (let i = 0; i < nk; i += chunk) { d.advance(Math.min(chunk, nk - i), true); post({ type: 'progress', frac: (k + (i + chunk) / nk) / taus.length }); }
        const r = d.result(); out.push({ tau: taus[k], E: r.E, err: r.err, acc: r.acceptance, walkers: r.walkers, trace: r.trace, pop: r.popTrace });
      }
      post({ type: 'result', task: 'dmc', vmc: v, out });
    }
  } catch (err) { post({ type: 'error', message: err instanceof Error ? err.message : String(err) }); }
};
