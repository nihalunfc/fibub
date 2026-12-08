// Works out the Nozieres-Schmitt-Rink T_c off the page's main thread (a few seconds per coupling).
import { nsrTc } from './bcs-bec-crossover.ts';
export type In = { type: 'run'; id: number; invs: number[] } | { type: 'stop' };
let stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = async (e: MessageEvent<In>) => {
  const d = e.data; if (d.type === 'stop') { stop = true; return; }
  stop = false; let guess: number | undefined;
  for (let i = 0; i < d.invs.length && !stop; i++) {
    try { const r = nsrTc(d.invs[i], guess); guess = r.T; post({ type: 'point', id: d.id, i, inv: d.invs[i], T: r.T, mu: r.mu, nFree: r.nFree }); }
    catch (err) { post({ type: 'error', id: d.id, message: (err as Error).message }); }
    await new Promise((r) => setTimeout(r, 0));
  }
  post({ type: 'done', id: d.id, stopped: stop });
};
