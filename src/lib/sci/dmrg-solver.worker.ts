// Runs DMRG off the page's main thread; "stop" ends the run after the current update and keeps what has been found.
import { Dmrg, measure, correlation, type DModel, type RunOpts, type CorrKind } from './dmrg-solver.ts';

export type In =
  | { type: 'run'; model: DModel; opts: RunOpts; corr: { kind: CorrKind; ref: number } }
  | { type: 'gap'; model: DModel; opts: RunOpts; lower: number }
  | { type: 'stop' };
let stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);

async function drive(dm: Dmrg, label: string) {
  let last = 0;
  while (!dm.done && !stop) {
    const t0 = performance.now(); let info = null;
    while (!dm.done && performance.now() - t0 < 30) { info = dm.step(); if (info) break; }
    if (info) {
      post({ type: 'sweep', label, info });
      const h = dm.history; if (h.length >= 3 && Math.abs(info.dE) < dm.opts.tol * Math.max(1, Math.abs(info.energy)) && dm.chiNow >= dm.opts.chi && info.trunc < 1e-10) break;
    }
    if (performance.now() - last > 100) { last = performance.now(); post({ type: 'progress', label, sweep: dm.sweep + 1, sweeps: dm.opts.sweeps, bond: dm.bondIndex + 1, bonds: dm.m.L - 1, dir: dm.dir }); }
    await new Promise((r) => setTimeout(r, 0));
  }
}

self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data;
  if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    if (d.type === 'run') {
      const dm = new Dmrg(d.model, d.opts);
      await drive(dm, 'main');
      const me = measure(dm);
      const kind = d.corr.kind === 'string' && d.model.S !== 1 ? 'zz' : d.corr.kind;
      const ref = Math.max(0, Math.min(d.model.L - 1, d.corr.ref));
      const corr = correlation(dm.mps, d.model.S, ref, kind);
      post({ type: 'done', stopped: stop, me, corr, corrKind: kind, ref, history: dm.history, sector: dm.opts.sector, note: dm.sectorNote, lambda: dm.opts.lambda, chiUsed: dm.mps.chi.slice() });
    } else {
      const out: { M: number; E: number; szTot: number }[] = [];
      for (const M of [d.lower, d.lower + 1]) {
        if (stop) break;
        const dm = new Dmrg(d.model, { ...d.opts, sector: M });
        post({ type: 'gapstart', M });
        await drive(dm, `M = ${M}`);
        const me = measure(dm); out.push({ M, E: me.energy, szTot: me.szTot });
      }
      post({ type: 'gapdone', stopped: stop, runs: out });
    }
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
