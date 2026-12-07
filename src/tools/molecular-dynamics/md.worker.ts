// Runs the molecular-dynamics loop off the page's main thread, so the page stays responsive and Stop always works.
import { MD, diffusion, velocityHistogram, toXyz, type Config } from '../../lib/sci/molecular-dynamics';

const post = (m: unknown, tr?: Transferable[]) => (self as unknown as Worker).postMessage(m, tr ?? []);
let md: MD | null = null, running = false, timer: ReturnType<typeof setTimeout> | null = null;
const SAMPLE_EVERY = 10;
let lastView = 0, lastChart = 0, sampleN = 0;

function view() {
  if (!md) return;
  const pos = new Float32Array(md.x.length); for (let i = 0; i < pos.length; i++) pos[i] = md.x[i];
  const ke = md.kinetic();
  post({ type: 'view', pos, L: md.L.slice(), step: md.steps, time: md.time, T: (2 * ke) / md.dof, P: md.pressure(), ke, pe: md.pe, N: md.n, dim: md.dim }, [pos.buffer]);
}
function charts() {
  if (!md) return;
  const s = md.series, n = s.t.length, stride = Math.max(1, Math.ceil(n / 500)), pick = (a: number[]) => a.filter((_, i) => i % stride === 0 || i === n - 1);
  const g = md.rdf(), ft = SAMPLE_EVERY * md.frameEvery * md.cfg.dt, m = md.msd(ft), D = m.t.length ? diffusion(m.t, m.msd, md.dim, 0.5) : { D: NaN, slope: NaN };
  const vh = velocityHistogram(md.v, md.im, md.dim, md.temperature(), 41);
  const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN), tail = (a: number[]) => a.slice(Math.floor(a.length / 2));
  post({ type: 'charts', t: pick(s.t), ke: pick(s.ke), pe: pick(s.pe), e: pick(s.e), T: pick(s.T), P: pick(s.P), H: pick(s.H), rdf: g, msd: m, D: D.D, cv: md.heatCapacity(), vel: vh, meanT: mean(tail(s.T)), meanP: mean(tail(s.P)), frames: md.frames.length, V: md.V, N: md.n, rdfFrames: md.rdfFrames, ensemble: md.cfg.ensemble });
}
function loop() {
  if (!md || !running) return;
  const t0 = performance.now();
  while (performance.now() - t0 < 25) {
    md.step();
    if (md.steps % SAMPLE_EVERY === 0) { sampleN++; md.sample(sampleN % 5 === 0); }
  }
  const now = performance.now();
  if (now - lastView > 45) { view(); lastView = now; }
  if (now - lastChart > 450) { charts(); lastChart = now; }
  timer = setTimeout(loop, 0);
}
function pause() { running = false; if (timer) clearTimeout(timer); timer = null; }

self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  try {
    if (m.type === 'init') {
      pause(); md = new MD(m.cfg as Config, m.state); sampleN = 0; md.sample(true);
      post({ type: 'ready', sp: md.sp, N: md.n, L: md.L.slice(), dim: md.dim, cfg: md.cfg }); view(); charts();
    } else if (m.type === 'run') { if (md && !running) { running = true; loop(); } }
    else if (m.type === 'pause') { pause(); charts(); view(); post({ type: 'paused' }); }
    else if (m.type === 'set' && md) {
      if (m.T !== undefined) md.setTemperature(m.T);
      for (const k of ['tau', 'gamma', 'tauP', 'P0', 'beta', 'ensemble', 'dt'] as const) if (m[k] !== undefined) (md.cfg as any)[k] = m[k];
      if (m.T !== undefined || m.tau !== undefined) md.setTemperature(md.T0);
      if (m.rescale) md.scaleTo(md.T0);
    } else if (m.type === 'resetStats' && md) { md.resetStats(); sampleN = 0; charts(); }
    else if (m.type === 'xyz' && md) {
      const frames = m.all ? md.frames : [Float64Array.from(md.x)];
      const wrap = (f: Float64Array) => { const o = new Float64Array(f.length); for (let i = 0; i < f.length; i++) { const L = md!.L[i % md!.dim]; o[i] = f[i] - L * Math.floor(f[i] / L); } return o; };
      const ft = SAMPLE_EVERY * md.frameEvery * md.cfg.dt;
      const text = frames.map((f, i) => toXyz(md!, m.all ? wrap(f) : f, `Time=${(m.all ? i * ft : md!.time).toFixed(4)}`)).join('');
      post({ type: 'xyz', text, frames: frames.length, all: !!m.all });
    }
  } catch (e) { post({ type: 'error', message: (e as Error).message }); }
};
