// Runs the density-functional solves off the page's main thread.
import { solve, makeCtx, coexistence, vapourAt, type Opts } from './classical-dft.ts';

export type In =
  | { type: 'solve'; o: Opts; ratio?: number }
  | { type: 'sweep'; o: Opts; ratios: number[] }
  | { type: 'curve'; o: Opts; temps: number[] };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
const att = (o: Opts, T: number) => ({ epsOverKT: 1 / T, sigmaOverD: o.attract!.sigmaOverD, rc: o.attract!.rc });

self.onmessage = (e: MessageEvent<In>) => {
  const d = e.data;
  try {
    if (d.type === 'solve') {
      let o = d.o, co = null as ReturnType<typeof coexistence>;
      if (o.attract) {
        const c0 = makeCtx({ ...o, L: 4, rhoB: 0.1 });
        co = coexistence(c0);
        if (d.ratio !== undefined) {
          if (!co) { post({ type: 'error', message: 'This temperature is above the mean-field critical temperature: there is no liquid and no vapour to adsorb from. Lower T*.' }); return; }
          const rb = vapourAt(c0, d.ratio * co.P);
          if (rb === null) { post({ type: 'error', message: 'That pressure is above what the vapour can reach.' }); return; }
          o = { ...o, rhoB: rb };
          if (o.noWall) o = { ...o, rhoB: co.rhoV, padLeft: co.rhoV, padRight: co.rhoL };
        }
      }
      const r = solve(o, (it, res) => post({ type: 'progress', it, res }));
      post({ type: 'done', r: { ...r, z: r.z, rho: r.rho }, co, rhoB: o.rhoB });
    } else if (d.type === 'sweep') {
      const c0 = makeCtx({ ...d.o, L: 4, rhoB: 0.1 }), co = coexistence(c0);
      if (!co) { post({ type: 'error', message: 'No vapour-liquid coexistence at this temperature (above the critical point).' }); return; }
      const out: { ratio: number; rhoB: number; gamma: number; tension: number; conv: boolean }[] = [];
      let init: Float64Array | undefined;
      d.ratios.forEach((x, i) => {
        const rb = vapourAt(c0, x * co.P); if (rb === null) return;
        const r = solve({ ...d.o, rhoB: rb, init, maxIter: 1500 });
        init = r.rho; out.push({ ratio: x, rhoB: rb, gamma: r.gamma, tension: r.tension, conv: r.converged });
        post({ type: 'progress', it: i + 1, res: d.ratios.length });
      });
      post({ type: 'sweepDone', out, co });
    } else {
      const out: { T: number; rhoV: number; rhoL: number; P: number }[] = [];
      for (const T of d.temps) { const co = coexistence(makeCtx({ ...d.o, L: 4, rhoB: 0.1, attract: att(d.o, T) })); if (co) out.push({ T, rhoV: co.rhoV, rhoL: co.rhoL, P: co.P }); }
      // critical temperature by bisection between the last temperature with coexistence and 1.2 times the largest
      let lo = out.length ? out[out.length - 1].T : 0.5, hi = lo * 1.6;
      for (let k = 0; k < 14; k++) { const mid = (lo + hi) / 2, co = coexistence(makeCtx({ ...d.o, L: 4, rhoB: 0.1, attract: att(d.o, mid) })); if (co) { lo = mid; if (co.rhoL - co.rhoV < 0.05 * 0 + 1e-9) break; } else hi = mid; }
      post({ type: 'curveDone', out, tc: (lo + hi) / 2 });
    }
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
