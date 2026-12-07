// Runs the 2D Schrodinger / Gross-Pitaevskii simulation off the page's main thread: live frames and eigenstates.
import { Sim, potentialFn, eigenstates, renderImage, type PotSpec, type ShowMode } from './schrodinger-2d';

export type InitSpec = { kind: 'gauss' | 'ground' | 'eigen'; x0: number; y0: number; sigma: number; px: number; py: number; index: number };
type Cfg = { n: number; L: number; dt: number; g: number; absorb: boolean; pot: PotSpec; init: InitSpec; screenX: number };
const post = (m: unknown, tr: Transferable[] = []) => (self as unknown as Worker).postMessage(m, tr);
let sim: Sim | null = null, cfg: Cfg | null = null, playing = false, perFrame = 4, mode: ShowMode = 'phase', ref = 0, timer: ReturnType<typeof setTimeout> | null = null, eig: Float64Array[] = [], stop = false;

function build(c: Cfg): Sim {
  const s = new Sim({ n: c.n, L: c.L, dt: c.dt, g: c.g, absorb: c.absorb }), p = potentialFn(c.pot); s.setPotential(p.f, p.timeDep, p.wall);
  if (c.init.kind === 'ground') { post({ type: 'status', text: 'Finding the ground state…' }); s.groundState(Math.min(0.02, c.dt * 2), 5000); }
  else if (c.init.kind === 'eigen' && eig[c.init.index] && eig[c.init.index].length === s.re.length) { s.re.set(eig[c.init.index]); s.im.fill(0); s.normalise(); }
  else s.gaussian(c.init.x0, c.init.y0, Math.max(c.init.sigma, 0.05), c.init.px, c.init.py);
  s.t = 0; s.setScreen(c.screenX); return s;
}
function frame() {
  if (!sim) return;
  let mx = 0; for (let i = 0; i < sim.re.length; i++) mx = Math.max(mx, sim.re[i] ** 2 + sim.im[i] ** 2);
  ref = Math.max(mx, ref * 0.97) || 1;
  const img = renderImage(sim, mode, ref), o = sim.observables(), scr = Float32Array.from(sim.screen);
  post({ type: 'frame', t: sim.t, img: img.buffer, n: sim.n, obs: o, screen: scr, ys: Array.from(sim.x) }, [img.buffer, scr.buffer]);
}
function loop() { timer = null; if (!playing || !sim) return; sim.steps(perFrame); frame(); timer = setTimeout(loop, 15); }
self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  try {
    if (m.type === 'init') { cfg = m.cfg as Cfg; mode = m.mode ?? mode; perFrame = m.perFrame ?? perFrame; ref = 0; sim = build(cfg); post({ type: 'ready', n: sim.n, dx: sim.dx, dt: sim.dt, timeDep: sim.timeDep, wall: sim.wall }); frame(); playing = !!m.play; if (playing && !timer) loop(); }
    else if (m.type === 'play') { playing = true; if (!timer) loop(); } else if (m.type === 'pause') playing = false;
    else if (m.type === 'speed') perFrame = Math.max(1, Math.round(m.n)); else if (m.type === 'mode') { mode = m.mode; if (!playing) frame(); }
    else if (m.type === 'stop') stop = true;
    else if (m.type === 'eig') {
      const c = m.cfg as Cfg, s = new Sim({ n: c.n, L: c.L, dt: c.dt, g: 0, absorb: false }), p = potentialFn(c.pot); s.setPotential(p.f, p.timeDep, p.wall); stop = false;
      const r = eigenstates(s, m.count, { progress: (it, E) => { post({ type: 'eigProgress', it, E }); return !stop; } });
      eig = r.states;
      const imgs = r.states.map((st) => { const re = Float64Array.from(st); let mx = 0; for (const v of re) mx = Math.max(mx, v * v); return renderImage({ n: s.n, re, im: new Float64Array(re.length), V: s.V, wall: s.wall }, 'phase', mx || 1, true).buffer; });
      post({ type: 'eig', energies: r.energies, converged: r.converged, residual: r.residual, iterations: r.iterations, n: s.n, imgs }, imgs as Transferable[]);
    }
  } catch (err) { playing = false; post({ type: 'error', message: (err as Error).message }); }
};
