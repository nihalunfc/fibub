// Runs the 2D turbulence simulation off the page's main thread and posts frames (vorticity, speed, tracers, diagnostics).
import { Turbulence2D, taylorGreen, doubleShear, vortexPair, randomVorticity, kolmogorovFlow, nuHFromRate, type Forcing } from './turbulence-2d';

export type Cfg = {
  N: number; ic: 'tg' | 'shear' | 'merger' | 'random' | 'kolm' | 'rest'; nu: number; hypRate: number; pH: number; mu: number; seed: number; forcing: Forcing; tracers: number; cfl: number;
  tEnd: number; icPar: { k0?: number; E0?: number; d?: number; s?: number; delta?: number; eps?: number };
};
const post = (m: unknown, tr: Transferable[] = []) => (self as unknown as Worker).postMessage(m, tr);
let sim: Turbulence2D | null = null, cfg: Cfg | null = null, playing = false, perFrame = 8, view = 'vorticity', timer: ReturnType<typeof setTimeout> | null = null, cls: Uint8Array = new Uint8Array(0), lastDt = 0;

function build(c: Cfg) {
  const nuH = nuHFromRate(c.hypRate, c.N, c.pH);
  const s = new Turbulence2D({ N: c.N, nu: c.nu, nuH, pH: c.pH, mu: c.mu, forcing: c.forcing, seed: c.seed });
  const P = c.icPar;
  if (c.ic === 'tg') s.setVorticity(taylorGreen(c.N));
  else if (c.ic === 'shear') { const d = doubleShear(c.N, P.delta, P.eps); s.setVelocity(d.u, d.v); }
  else if (c.ic === 'merger') s.setVorticity(vortexPair(c.N, P.d, P.s));
  else if (c.ic === 'random') s.setVorticity(randomVorticity(c.N, P.k0, P.E0, c.seed));
  else if (c.ic === 'kolm' && c.forcing.kind === 'kolmogorov') s.setVorticity(kolmogorovFlow(c.N, c.forcing.amp, c.nu * c.forcing.n ** 2 + nuH * c.forcing.n ** (2 * c.pH) + c.mu, c.forcing.n, 0.05, c.seed));
  s.updateVelocity();
  s.seedTracers(c.tracers);
  cls = new Uint8Array(c.tracers); for (let i = 0; i < c.tracers; i++) cls[i] = s.py[i] >= Math.PI / 2 && s.py[i] < 1.5 * Math.PI ? 1 : 0;
  return s;
}
function frame() {
  if (!sim) return;
  const N = sim.N, w = sim.vorticity(), w32 = new Float32Array(N * N); for (let i = 0; i < w.length; i++) w32[i] = w[i];
  const tr: Transferable[] = [w32.buffer], msg: Record<string, unknown> = { type: 'frame', t: sim.t, steps: sim.steps, w: w32, E: sim.energy(), Z: sim.enstrophy(), spec: Float32Array.from(sim.spectrum()), dt: lastDt, umax: sim.maxSpeed() };
  if (view === 'speed') { const s = new Float32Array(N * N); for (let i = 0; i < s.length; i++) s[i] = Math.hypot(sim.u[i], sim.v[i]); msg.s = s; tr.push(s.buffer); }
  if (view === 'tracer') { msg.px = Float32Array.from(sim.px); msg.py = Float32Array.from(sim.py); msg.cls = cls; tr.push((msg.px as Float32Array).buffer, (msg.py as Float32Array).buffer); }
  post(msg, tr);
}
function loop() {
  timer = null; if (!playing || !sim || !cfg) return;
  const t0 = performance.now(); let n = 0;
  try {
    while (n < perFrame && performance.now() - t0 < 30) {
      let dt = sim.stableDt(cfg.cfl); if (cfg.tEnd > 0) dt = Math.min(dt, cfg.tEnd - sim.t); if (dt <= 1e-12) { playing = false; frame(); post({ type: 'finished' }); return; } lastDt = dt; sim.step(dt); sim.advectTracers(dt); n++;
      if (!Number.isFinite(sim.wr[1]) || !Number.isFinite(sim.energy())) { post({ type: 'error', message: 'The flow blew up (numbers became infinite). Try more viscosity or hyperviscosity, a lower time-step factor, or a finer grid.' }); playing = false; return; }
    }
  } catch (e) { post({ type: 'error', message: String((e as Error).message) }); playing = false; return; }
  frame(); timer = setTimeout(loop, 20);
}
self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.type === 'init') {
    cfg = m.cfg as Cfg; perFrame = m.perFrame ?? perFrame; view = m.view ?? view;
    try { sim = build(cfg); } catch (err) { post({ type: 'error', message: String((err as Error).message) }); sim = null; return; }
    post({ type: 'ready', N: cfg.N, nuH: nuHFromRate(cfg.hypRate, cfg.N, cfg.pH) }); frame(); playing = !!m.play; if (playing && !timer) loop();
  } else if (m.type === 'play') { playing = true; if (!timer) loop(); }
  else if (m.type === 'pause') playing = false;
  else if (m.type === 'speed') perFrame = Math.max(1, Math.round(m.n));
  else if (m.type === 'view') { view = m.view; if (sim && !playing) frame(); }
  else if (m.type === 'damping' && sim && cfg) { Object.assign(cfg, m.p); try { sim.setDamping(cfg.nu, nuHFromRate(cfg.hypRate, cfg.N, cfg.pH), cfg.mu); } catch (err) { post({ type: 'error', message: String((err as Error).message) }); } }
  else if (m.type === 'cfl' && cfg) cfg.cfl = m.cfl;
};
