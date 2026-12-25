// Runs the N-body integration off the page's main thread, in small chunks so that "stop" works and progress is shown.
import { Simulation, type Spec } from './nbody-simulator.ts';

let stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = async (e: MessageEvent<{ type: 'run'; spec: Spec } | { type: 'stop' }>) => {
  const d = e.data;
  if (d.type === 'stop') { stop = true; return; }
  stop = false;
  try {
    const sim = new Simulation(d.spec);
    let last = 0;
    for (;;) {
      const fin = sim.advance(30);
      if (fin || stop) break;
      if (performance.now() - last > 100) { last = performance.now(); post({ type: 'progress', t: sim.t, tEnd: d.spec.tEnd, steps: sim.steps }); }
      await new Promise((r) => setTimeout(r, 0));
    }
    post({ type: 'done', result: sim.result(), stopped: stop && !sim.done });
  } catch (err) { post({ type: 'error', message: (err as Error).message }); }
};
