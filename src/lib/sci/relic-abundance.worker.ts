// Runs the freeze-out calculations off the page thread (#T1674).
import { solveBoltzmann, kolbTurner, requiredSigma, massGrid, omegaH2, type Model } from './relic-abundance.ts';
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
let stop = 0;
self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  try {
    if (m.type === 'solve') {
      const md = m.model as Model, sol = solveBoltzmann(md), kt = kolbTurner(md), req = requiredSigma(md, m.target, 'a');
      const reqB = md.b > 0 ? requiredSigma(md, m.target, 'b') : null;
      // keep the plotted part (x up to 1000) only
      let k = sol.x.findIndex((x) => x > 1000); if (k < 0) k = sol.x.length;
      post({ type: 'solve', id: m.id, sol: { ...sol, x: sol.x.slice(0, k), Y: sol.Y.slice(0, k), Yeq: sol.Yeq.slice(0, k) }, kt, req, reqB });
    } else if (m.type === 'curves') {
      const md = m.model as Model, ms = massGrid(m.lo, m.hi, m.n), om: number[] = [], rq: number[] = [];
      for (let i = 0; i < ms.length; i++) {
        om.push(omegaH2({ ...md, m: ms[i] }));
        const r = requiredSigma({ ...md, m: ms[i] }, m.target, 'a'); rq.push(r ? r.value : NaN);
        post({ type: 'progress', id: m.id, f: (i + 1) / ms.length });
      }
      post({ type: 'curves', id: m.id, m: ms, omega: om, required: rq });
    }
  } catch (err) { post({ type: 'error', id: m.id, message: String((err as Error)?.message ?? err) }); }
  void stop;
};
