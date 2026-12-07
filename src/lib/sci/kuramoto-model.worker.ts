// Runs the Kuramoto simulation off the page's main thread: live frames, and the coupling sweep (up then down).
import { Kuramoto, sampleFreqs, buildNetwork, initialPhases, safeDt, kcTheory, rTheory, type Dist, type Topology, type IC } from './kuramoto-model';

type Cfg = { N: number; dist: Dist; sampling: 'quantile' | 'random'; top: Topology; ic: IC; seed: number; K: number; alpha: number; D: number; m: number; dtWant: number };
const post = (m: unknown, tr: Transferable[] = []) => (self as unknown as Worker).postMessage(m, tr);
let sim: Kuramoto | null = null, cfg: Cfg | null = null, playing = false, perFrame = 4, timer: ReturnType<typeof setTimeout> | null = null, stopSweep = false;

function build(c: Cfg) {
  const net = buildNetwork(c.top, c.N, c.seed);
  if (net.error) { post({ type: 'error', message: net.error }); return null; }
  const N = net.N, omega = sampleFreqs(c.dist, N, c.seed, c.sampling), dt = safeDt(omega, Math.max(c.K, 1), c.m, c.dtWant);
  const th = initialPhases(N, c.ic, c.seed);
  return { sim: new Kuramoto(omega, net, th, { K: c.K, alpha: c.alpha, D: c.D, m: c.m, dt }, c.seed), net, omega, dt };
}
function frame() {
  if (!sim) return;
  const N = sim.N, th = new Float32Array(N), TP = 2 * Math.PI;
  for (let i = 0; i < N; i++) { let a = sim.theta[i] % TP; if (a < 0) a += TP; th[i] = a; }
  const o = sim.order();
  post({ type: 'frame', t: sim.t, r: o.r, psi: o.psi, theta: th }, [th.buffer]);
}
function loop() {
  timer = null; if (!playing || !sim) return;
  sim.steps(perFrame); frame();
  timer = setTimeout(loop, 25);
}
self.onmessage = async (e: MessageEvent) => {
  const m = e.data;
  if (m.type === 'init') {
    cfg = m.cfg as Cfg; const b = build(cfg); if (!b) return; sim = b.sim; perFrame = m.perFrame ?? perFrame;
    post({ type: 'ready', N: sim.N, dt: b.dt, omega: Float32Array.from(b.omega), meanDeg: b.net.meanDeg, kc: kcTheory(cfg.dist), rTheory: rTheory(cfg.dist, cfg.K) });
    frame(); playing = !!m.play; if (playing && !timer) loop();
  } else if (m.type === 'play') { playing = true; if (!timer) loop(); }
  else if (m.type === 'pause') { playing = false; }
  else if (m.type === 'speed') perFrame = Math.max(1, Math.round(m.n));
  else if (m.type === 'set' && sim) { Object.assign(sim.p, m.p); if (cfg) { Object.assign(cfg, m.p); post({ type: 'theory', rTheory: rTheory(cfg.dist, sim.p.K) }); } if (!playing) frame(); }
  else if (m.type === 'stop') stopSweep = true;
  else if (m.type === 'sweep') {
    const c = { ...(m.cfg as Cfg) }; const b = build(c); if (!b) return; stopSweep = false; playing = false;
    const s = b.sim, Ks: number[] = m.Ks, up: number[] = [], down: number[] = [];
    const run = async (list: number[], out: number[], phase: string) => {
      for (let i = 0; i < list.length; i++) {
        if (stopSweep) return false;
        s.p.K = list[i]; s.p.dt = Math.min(s.p.dt, safeDt(b.omega, list[i], c.m, c.dtWant));
        const nRelax = Math.round(m.tRelax / s.p.dt); for (let k = 0; k < nRelax; k += 200) s.steps(Math.min(200, nRelax - k));
        out.push(s.averageR(m.tAvg)); post({ type: 'sweepProgress', phase, i, n: list.length, K: list[i], r: out[i] });
        await new Promise((r) => setTimeout(r, 0));
      }
      return true;
    };
    const ok1 = await run(Ks, up, 'up'); const ok2 = ok1 && m.both ? await run(Ks.slice().reverse(), down, 'down') : false;
    post({ type: 'sweepDone', Ks, up, down: down.slice().reverse(), stopped: stopSweep, complete: !!(ok1 && (ok2 || !m.both)) });
  }
};
