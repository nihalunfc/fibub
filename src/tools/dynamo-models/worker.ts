import * as D from '../../lib/sci/dynamo-models';
type Job = { kind: 'run'; p: D.Params; parity: D.Parity; tEnd: number; probe: number; quench: boolean; critN: number; doSim: boolean };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Job>) => {
  const m = ev.data;
  try {
    const p = m.p, alpha2 = p.model === 'alpha2', par: D.Parity = alpha2 ? 'any' : m.parity;
    const rows: { parity: string; sigma: number; omega: number }[] = [];
    for (const pr of alpha2 ? (['any'] as D.Parity[]) : (['dipole', 'quadrupole'] as D.Parity[])) for (const x of D.modes(p, pr).slice(0, 3)) rows.push({ parity: pr, sigma: x.sigma, omega: x.omega });
    post({ kind: 'lin', rows });
    const D0 = alpha2 ? p.Ca : p.Ca * p.Cw, sign = alpha2 ? 1 : (D0 < 0 ? -1 : 1);
    const crit = D.critical({ ...p, Ca: alpha2 ? p.Ca : 1 }, sign, { N: Math.min(p.N, m.critN), parity: par });
    post({ kind: 'crit', crit, sign });
    if (!m.doSim) { post({ kind: 'done' }); return; }
    let tEnd = m.tEnd; if (!m.quench) { const sg = D.leading({ ...p, Ca: alpha2 ? p.Ca : 1, Cw: alpha2 ? 0 : D0 }, par).sigma; if (sg > 0) tEnd = Math.min(tEnd, 40 / sg); }
    const q: D.Params = { ...p, Ca: alpha2 ? p.Ca : 1, Cw: alpha2 ? 0 : D0, Beq: m.quench ? p.Beq : Infinity };
    const run = D.simulate(q, tEnd, 500, 0, 1, par, undefined, (f) => post({ kind: 'progress', f }));
    const F = run.t.length, N = run.x.length, i = Math.max(0, Math.min(N - 1, m.probe));
    const series = run.B.map((b) => b[i]);
    const late = Math.floor(F * 0.7); let amp = 0; for (let k = late; k < F; k++) amp = Math.max(amp, run.Bmax[k]);
    // growth rate in the linear phase: slope of ln Bmax between 1e-2 and 1e-1 of the final amplitude, when available
    const period = D.periodFromSeries(run.t, series, 0.5), dir = alpha2 ? 0 : D.phaseDirection(run);
    post({ kind: 'sim', tEnd, t: run.t, x: run.x, A: run.A, B: run.B, Bmax: run.Bmax, series, amp, period, dir, probeX: run.x[i] });
    post({ kind: 'done' });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
