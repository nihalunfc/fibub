// Runs the particle-in-cell loop off the page's main thread, so the page stays responsive and Stop always works.
import { Pic, type PicConfig } from '../../lib/sci/pic-simulator';

const post = (m: unknown, tr?: Transferable[]) => (self as unknown as Worker).postMessage(m, tr ?? []);
let sim: Pic | null = null, running = false, tEnd = 40, sent = 0, lastFrame = 0, vlim = 1, lightest = 0;
const SHOW = 20000;

function frame() {
  if (!sim) return;
  const n = sim.n, stride = Math.max(1, Math.ceil(n / SHOW)), m = Math.ceil(n / stride);
  const x = new Float32Array(m), v = new Float32Array(m), sp = new Uint8Array(m);
  for (let i = 0, j = 0; i < n; i += stride, j++) { x[j] = sim.x[i]; v[j] = sim.v[i]; sp[j] = sim.spOf[i]; }
  const nb = 80, hv = new Float32Array(nb), s0 = sim.off[lightest], s1 = sim.off[lightest + 1];
  for (let i = s0; i < s1; i++) { const b = Math.floor(((sim.v[i] + vlim) / (2 * vlim)) * nb); if (b >= 0 && b < nb) hv[b]++; }
  const E = Float32Array.from(sim.E);
  post({ type: 'frame', x, v, sp, E, hv, vlim, t: sim.t, step: sim.step_, n }, [x.buffer, v.buffer, sp.buffer, E.buffer, hv.buffer]);
}
function sendHist(final = false) {
  if (!sim) return; const h = sim.hist, a = sent, b = h.t.length; if (b <= a && !final) return;
  post({ type: 'hist', from: a, t: h.t.slice(a), we: h.we.slice(a), ke: h.ke.slice(a), mom: h.mom.slice(a), ekr: h.ekr.map((r) => r.slice(a)), eki: h.eki.map((r) => r.slice(a)), drift: sim.energyDrift() }); sent = b;
}
function loop() {
  if (!sim || !running) return;
  const t0 = performance.now();
  while (performance.now() - t0 < 30 && sim.t < tEnd - 1e-9) sim.step();
  const now = performance.now();
  if (now - lastFrame > 60 || sim.t >= tEnd - 1e-9) { lastFrame = now; frame(); sendHist(); }
  if (sim.t >= tEnd - 1e-9) { running = false; sendHist(true); post({ type: 'done' }); return; }
  setTimeout(loop, 0);
}
self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  try {
    if (m.type === 'init') {
      const cfg = m.cfg as PicConfig; sim = new Pic(cfg); tEnd = m.tEnd; sent = 0; running = false;
      lightest = cfg.species.reduce((b, s, i) => (s.m < cfg.species[b].m ? i : b), 0);
      vlim = Math.max(0.5, ...cfg.species.map((s) => Math.abs(s.v0) + 4 * s.vth)); const l = cfg.species[lightest]; vlim = Math.max(vlim, Math.abs(l.v0) + 5 * l.vth + 0.1); vlim = Math.max(vlim * 1.05, 0.5);
      post({ type: 'ready', n: sim.n, dx: sim.dx, Mk: sim.Mk, vlim }); frame();
    } else if (m.type === 'run') { if (sim && !running) { if (m.tEnd) tEnd = m.tEnd; running = true; loop(); } }
    else if (m.type === 'pause') { running = false; sendHist(true); frame(); }
    else if (m.type === 'tEnd') tEnd = m.tEnd;
  } catch (e: any) { post({ type: 'error', message: e.message }); }
};
