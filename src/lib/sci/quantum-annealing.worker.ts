// Runs the exact enumeration, the annealers and the quantum simulations off the page's main thread.
import { enumerate, histogram, toIsing, simulatedAnnealing, parallelTempering, spectrum, landauZener, evolve, type Qubo, type Schedule } from './quantum-annealing.ts';

export type In =
  | { type: 'exact'; q: Qubo }
  | { type: 'heur'; q: Qubo; target: number | null; reads: number; sweeps: number; replicas: number; seed: number }
  | { type: 'curve'; q: Qubo; target: number; reads: number; sweepsList: number[]; replicas: number; seed: number }
  | { type: 'spectrum'; q: Qubo; sch: Schedule; sMax: number }
  | { type: 'evolve'; q: Qubo; sch: Schedule; Ts: number[] };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);

self.onmessage = (e: MessageEvent<In>) => {
  const d = e.data;
  try {
    if (d.type === 'exact') {
      const ex = enumerate(d.q), h = histogram(ex.energies, 40);
      post({ type: 'exact', emin: ex.emin, emax: ex.emax, degeneracy: ex.degeneracy, ground: ex.ground, levels: ex.levels, hist: h });
    } else if (d.type === 'heur') {
      const m = toIsing(d.q), t = d.target ?? undefined;
      const sa = simulatedAnnealing(m, { reads: d.reads, sweeps: d.sweeps, seed: d.seed }, t);
      const pt = parallelTempering(m, { reads: Math.max(1, Math.floor(d.reads / 10)), sweeps: d.sweeps, replicas: d.replicas, seed: d.seed + 1 }, t);
      post({ type: 'heur', sa: { energies: Array.from(sa.energies), best: sa.best, state: sa.bestState, success: sa.success, bmin: sa.betaMin, bmax: sa.betaMax }, pt: { energies: Array.from(pt.energies), best: pt.best, state: pt.bestState, success: pt.success } });
    } else if (d.type === 'curve') {
      const m = toIsing(d.q), sa: number[] = [], pt: number[] = [];
      d.sweepsList.forEach((sw, i) => {
        sa.push(simulatedAnnealing(m, { reads: d.reads, sweeps: sw, seed: d.seed + i }, d.target).success!);
        pt.push(parallelTempering(m, { reads: Math.max(10, Math.floor(d.reads / 10)), sweeps: sw, replicas: d.replicas, seed: d.seed + 100 + i }, d.target).success!);
        post({ type: 'progress', done: i + 1, total: d.sweepsList.length });
      });
      post({ type: 'curve', sa, pt });
    } else if (d.type === 'spectrum') {
      const sp = spectrum(d.q, d.sch, 61, 4, d.sMax), lz = landauZener(sp, d.sch);
      post({ type: 'spectrum', sMaxUsed: d.sMax, sp, lz: { k: lz.k, s0: lz.s0, delta: lz.delta } });
    } else {
      const out: number[] = [];
      d.Ts.forEach((T, i) => { out.push(evolve(d.q, d.sch, T).pGround); post({ type: 'progress', done: i + 1, total: d.Ts.length }); });
      post({ type: 'evolve', Ts: d.Ts, p: out });
    }
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
