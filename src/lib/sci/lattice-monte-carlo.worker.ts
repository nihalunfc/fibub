// Runs the temperature sweep off the page's main thread. Every finished point is posted at once; "stop" ends the run after the current point.
import { Sim, runPoint, type Setup, type Algo, type Result } from './lattice-monte-carlo.ts';

export type In = { type: 'run'; setup: Setup; algo: Algo; sizes: number[]; temps: number[]; equil: number; meas: number; every: number; seed: number } | { type: 'stop' };
let stop = false;
const post = (m: unknown, t?: Transferable[]) => (self as unknown as Worker).postMessage(m, t ?? []);

self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data;
  if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    const total = d.sizes.length * d.temps.length; let done = 0;
    const biggest = Math.max(...d.sizes);
    for (const L of d.sizes) {
      const sim = new Sim({ ...d.setup, L }, d.seed + 7919 * L, true);
      for (let ti = 0; ti < d.temps.length; ti++) {
        if (stop) break;
        // order temperatures from hot to cold or the other way around: start each point from the previous configuration (annealing)
        const T = d.temps[ti];
        let lastPost = performance.now();
        const p = runPoint(sim, T, { equil: d.equil, meas: d.meas, every: d.every, algo: d.algo, nb: 20 }, () => { if (performance.now() - lastPost > 150) { lastPost = performance.now(); post({ type: "progress", done, total, L, T }); } return stop; });
        if (!p) break;
        const es = new Float64Array(p.samples.map((s) => s.e)), ms = new Float64Array(p.samples.map((s) => s.m));
        let snap: Float32Array | null = null, vort: Int8Array | null = null;
        if (L === biggest) {
          const N = sim.lat.N; snap = new Float32Array(N);
          if (d.setup.model === 'ising' || d.setup.model === 'potts') for (let i = 0; i < N; i++) snap[i] = sim.spin[i];
          else if (d.setup.model === 'xy') for (let i = 0; i < N; i++) snap[i] = sim.th[i];
          else for (let i = 0; i < N; i++) snap[i] = sim.vz[i];
          if (d.setup.model === 'xy' && d.setup.lattice === 'square') vort = sim.vortexGrid();
        }
        done++;
        post({ type: 'point', L, ti, T, res: p.res, tauE: p.tauE, tauM: p.tauM, acc: p.acc, es, ms, N: p.N, snap, vort }, [es.buffer, ms.buffer, ...(snap ? [snap.buffer] : []), ...(vort ? [vort.buffer] : [])]);
        await new Promise((r) => setTimeout(r, 0));
      }
      if (stop) break;
    }
    post({ type: 'done', stopped: stop });
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
