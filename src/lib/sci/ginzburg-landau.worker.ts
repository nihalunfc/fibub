// Runs the TDGL simulation, the field sweep and the 1D wall solver off the page's main thread.
import { GinzburgLandau, wall1D, wallSigma, SQRT2, superheatingField, superheatingStable, meissnerState, type Shape } from './ginzburg-landau';

export type Cfg = { kappa: number; nx: number; ny: number; h: number; shape: Shape; H: number; J: number; start: 'meissner' | 'cooled' | 'normal'; seed: number };
const post = (m: unknown, tr: Transferable[] = []) => (self as unknown as Worker).postMessage(m, tr);
let sim: GinzburgLandau | null = null, playing = false, perFrame = 60, timer: ReturnType<typeof setTimeout> | null = null, stopFlag = false;

function make(c: Cfg) { const s = new GinzburgLandau({ kappa: c.kappa, nx: c.nx, ny: c.ny, h: c.h, shape: c.shape, H: c.H, J: c.J, seed: c.seed }); s.init(c.start); return s; }
function stats(s: GinzburgLandau) { return { meanB: s.meanB(), psi2: s.meanPsi2(), psi2in: s.meanPsi2(4), nv: s.vortexCount(), flux: s.fluxQuanta(), G: s.freeEnergy(), area: s.area() }; }
function frame() {
  if (!sim) return; const s = sim, n = s.nx * s.ny, p2 = new Float32Array(n), ph = new Float32Array(n), B = new Float32Array(n), Bf = s.fieldB();
  for (let i = 0; i < n; i++) { p2[i] = s.mask[i] ? s.pr[i] ** 2 + s.pi[i] ** 2 : -1; ph[i] = Math.atan2(s.pi[i], s.pr[i]); B[i] = Bf[i]; }
  // fill plaquette-less nodes of B from neighbours so the map has no holes
  for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) { const id = j * s.nx + i; if (!(B[id] === B[id])) { B[id] = i > 0 && B[id - 1] === B[id - 1] ? B[id - 1] : j > 0 && B[id - s.nx] === B[id - s.nx] ? B[id - s.nx] : s.H; } }
  const v = s.vortices(), vs = new Int16Array(v.length * 3); v.forEach((q, k) => { vs[3 * k] = q.i; vs[3 * k + 1] = q.j; vs[3 * k + 2] = q.n; });
  post({ type: 'frame', t: s.t, steps: s.steps, dens: p2, phase: ph, B, vort: vs, ...stats(s), H: s.H, J: s.J }, [p2.buffer, ph.buffer, B.buffer, vs.buffer]);
}
function loop() {
  timer = null; if (!playing || !sim) return; const t0 = performance.now(); let n = 0;
  while (n < perFrame && performance.now() - t0 < 25) { sim.step(10); n += 10; }
  if (!Number.isFinite(sim.meanB())) { post({ type: 'error', message: 'The simulation became unstable. Use a smaller kappa, a finer grid spacing or a smaller field.' }); playing = false; return; }
  frame(); timer = setTimeout(loop, 20);
}
self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  if (m.type === 'init') {
    try { sim = make(m.cfg as Cfg); } catch (err) { post({ type: 'error', message: String((err as Error).message) }); sim = null; return; }
    perFrame = m.perFrame ?? perFrame; post({ type: 'ready', dt: sim.dt, nx: sim.nx, ny: sim.ny, h: sim.h, shape: sim.shape }); frame(); playing = !!m.play; if (playing && !timer) loop();
  } else if (m.type === 'play') { playing = true; if (!timer) loop(); }
  else if (m.type === 'pause') playing = false;
  else if (m.type === 'speed') perFrame = Math.max(1, Math.round(m.n));
  else if (m.type === 'set' && sim) { if (m.H !== undefined) sim.H = m.H; if (m.J !== undefined && sim.shape === 'rect') sim.J = m.J; if (!playing) frame(); }
  else if (m.type === 'stop') stopFlag = true;
  else if (m.type === 'sweep') {
    stopFlag = false; playing = false; const c = { ...(m.cfg as Cfg), start: 'meissner' as const, J: 0 }; let s: GinzburgLandau;
    try { s = make(c); } catch (err) { post({ type: 'error', message: String((err as Error).message) }); return; }
    const Hs: number[] = m.Hs, hold: number = m.hold, steps = Math.max(10, Math.round(hold / s.dt)), up: { H: number; B: number; psi2: number; nv: number }[] = [], down: typeof up = [];
    const run = (list: number[], out: typeof up, phase: string) => {
      for (let k = 0; k < list.length; k++) {
        if (stopFlag) return false; s.H = list[k]; s.step(Math.round(steps * 0.8)); let b = 0, p = 0, nv = 0; const q = 6;
        for (let r = 0; r < q; r++) { s.step(Math.max(1, Math.round((steps * 0.2) / q))); b += s.meanB(); p += s.meanPsi2(4); nv += s.vortexCount(); }
        out.push({ H: list[k], B: b / q, psi2: p / q, nv: nv / q }); post({ type: 'sweepProgress', phase, i: k, n: list.length, H: list[k], B: b / q, nv: nv / q });
      }
      return true;
    };
    const okUp = run(Hs, up, 'up'); if (okUp && m.both) run(Hs.slice().reverse(), down, 'down');
    post({ type: 'sweepDone', up, down, stopped: stopFlag });
  } else if (m.type === 'wall') {
    const kappa = m.kappa as number; const w = wall1D(kappa, 0.05); const sigma = wallSigma(kappa, 0.05); const st = Math.max(1, Math.round(w.x.length / 500)), xs: number[] = [], fs: number[] = [], Bs: number[] = [];
    for (let i = 0; i < w.x.length; i += st) { xs.push(w.x[i]); fs.push(w.f[i]); Bs.push(w.B[i]); }
    post({ type: 'wall', kappa, sigma, x: xs, f: fs, B: Bs, converged: w.converged });
  } else if (m.type === 'shOne') {
    const kappa = m.kappa as number, h = Math.min(0.05, kappa / 40), r = superheatingField(kappa, { h }), Hc = 1 / SQRT2;
    if (!Number.isFinite(r.Hsh)) { post({ type: 'error', message: 'The superheating field could not be found for this kappa. Try a value between 0.1 and 20.' }); return; }
    const sol = meissnerState(kappa, 0.995 * r.Hsh * Hc, { h }), st = Math.max(1, Math.round(sol.x.length / 400)), xs: number[] = [], fs: number[] = [], Bs: number[] = [], As: number[] = [];
    for (let i = 0; i + 1 < sol.x.length; i += st) { if (sol.x[i] > 8 + 5 * kappa) break; xs.push(sol.x[i]); fs.push(sol.f[i]); Bs.push((-kappa * (sol.A[i + 1] - sol.A[i])) / (sol.x[1] - sol.x[0]) / Hc * -1); As.push(sol.A[i]); }
    let stab: { Hs: number; kc: number; fit: number } | null = null; try { const z = superheatingStable(kappa); stab = { Hs: z.Hs, kc: z.kc, fit: z.fit }; } catch { stab = null; }
    post({ type: 'shOne', kappa, Hsh: r.Hsh, f0: r.f0, x: xs, f: fs, B: Bs, converged: sol.converged, stable: stab });
  } else if (m.type === 'shScan') {
    stopFlag = false; const ks: number[] = m.kappas, out: number[] = [], stab: number[] = [];
    for (let i = 0; i < ks.length; i++) { if (stopFlag) break; out.push(superheatingField(ks[i], { h: Math.min(0.05, ks[i] / 25), tol: 1e-4 }).Hsh); let v = NaN; try { v = superheatingStable(ks[i]).Hs; } catch { /* skip */ } stab.push(v); post({ type: 'shProgress', i, n: ks.length }); }
    post({ type: 'shScan', kappas: ks.slice(0, out.length), Hsh: out, stable: stab });
  } else if (m.type === 'wallScan') {
    stopFlag = false; const ks: number[] = m.kappas, out: number[] = [];
    for (let i = 0; i < ks.length; i++) { if (stopFlag) break; out.push(wallSigma(ks[i], 0.05)); post({ type: 'scanProgress', i, n: ks.length }); }
    post({ type: 'scan', kappas: ks.slice(0, out.length), sigma: out });
  }
};
void SQRT2;
