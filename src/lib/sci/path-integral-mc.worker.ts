// Runs the simulation off the page's main thread. The page ends a run with worker.terminate() when you press Stop (a run in progress cannot read messages).
import { run, reference, makePotential, type Setup } from './path-integral-mc.ts';
type In = { type: 'run'; setup: Setup } | { type: 'scan'; setup: Setup; Ps: number[] } | { type: 'stop' };
let stop = false; const post = (m: unknown, t?: Transferable[]) => (self as unknown as Worker).postMessage(m, t ?? []);
function refData(s: Setup) {
  try {
    const pot = makePotential(s.pot), r = reference(pot, pot.dim); if (!r) return null;
    const w = (2 * s.range) / s.nbins, xs = Array.from({ length: s.nbins }, (_, i) => -s.range + (i + 0.5) * w), ns = Math.floor(s.P / 2) + 1, tau = s.beta / s.P;
    return { E0: r.E0, gap: r.gap, energy: r.energy(s.beta), xs, dens: r.density(s.beta, xs), corr: Array.from({ length: ns }, (_, k) => r.corr(s.beta, k * tau)), note: r.note };
  } catch { return null; }
}
self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data; if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    if (d.type === 'run') {
      const out = run(d.setup, { progress: (done, total) => post({ type: 'progress', done, total }), shouldStop: () => stop });
      post({ type: 'result', series: out, ref: refData(d.setup) }, [out.eth.buffer, out.evir.buffer, out.r2.buffer, out.corr.buffer, out.hist.buffer]);
    } else {
      const ref = refData(d.setup); let i = 0;
      for (const P of d.Ps) {
        if (stop) break; const s = { ...d.setup, P }; const out = run(s, { shouldStop: () => stop });
        post({ type: 'point', P, series: { eth: out.eth, evir: out.evir, acc: out.acc } }); post({ type: 'progress', done: ++i, total: d.Ps.length });
      }
      post({ type: 'scandone', ref: ref ? { E0: ref.E0, energy: ref.energy } : null });
    }
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
