// Runs the DSMC off the page's main thread; posts the running average profile about every 300 ms.
import { Dsmc, type Opts } from './rarefied-gas.ts';
export type In = { type: 'run'; o: Opts } | { type: 'stop' };
let stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data; if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    const s = new Dsmc(d.o), { warm, samp } = s.plan(); let last = performance.now();
    post({ type: 'start', dt: s.dt, L: s.L, nCells: s.nC, np: s.np, warm, samp });
    for (let i = 0; i < warm && !stop; i++) { s.step(); if (performance.now() - last > 120) { last = performance.now(); post({ type: 'progress', phase: 'warm', done: i, total: warm + samp }); await new Promise((r) => setTimeout(r, 0)); } }
    s.resetSampling(); let n = 0;
    for (let i = 0; i < samp && !stop; i++) { s.step(); s.sample(); n++; if (performance.now() - last > 300) { last = performance.now(); post({ type: 'profile', profile: s.profile(), walls: s.walls(), done: warm + i, total: warm + samp, np: s.np }); await new Promise((r) => setTimeout(r, 0)); } }
    post({ type: 'done', stopped: stop, profile: s.profile(), walls: s.walls(), steps: warm + n, np: s.np });
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
