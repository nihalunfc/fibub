import * as P from '../../lib/sci/polymer-scft';
type Job = { kind: 'lam'; f: number; chiN: number; D: number; auto: boolean; M: number; Ns: number; scan: boolean }
  | { kind: 'scale'; f: number; chis: number[]; M: number; Ns: number }
  | { kind: 'brush'; Sigma: number; v: number; Lz: number; M: number; Ns: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Job>) => {
  const m = ev.data;
  try {
    if (m.kind === 'brush') {
      const b = P.brush({ Sigma: m.Sigma, v: m.v, Lz: m.Lz, M: m.M, Ns: m.Ns });
      post(typeof b === 'string' ? { kind: 'error', message: b } : { kind: 'brush', b, sst: P.brushHeightSST(m.Sigma, m.v) }); return;
    }
    if (m.kind === 'scale') {
      const rows: { chiN: number; D: number; F: number; width: number; amp: number }[] = [];
      m.chis.forEach((c, i) => { const o = P.optimumPeriod(m.f, c, m.M, m.Ns, 4e-3); rows.push({ chiN: c, D: o.D, F: o.F, width: o.sol ? P.interfaceWidth(o.sol.x, o.sol.phiA) : NaN, amp: o.sol ? Math.abs(o.sol.amp) : 0 }); post({ kind: 'progress', done: i + 1, total: m.chis.length }); });
      post({ kind: 'scale', rows }); return;
    }
    let D = m.D, sol: P.LamSolution | string;
    post({ kind: 'progress', what: m.auto ? 'searching for the best period' : 'solving' });
    if (m.auto) { const o = P.optimumPeriod(m.f, m.chiN, m.M, m.Ns); D = o.D; sol = o.sol ?? P.lamellar({ f: m.f, chiN: m.chiN, D, M: m.M, Ns: m.Ns }); }
    else sol = P.lamellar({ f: m.f, chiN: m.chiN, D, M: m.M, Ns: m.Ns });
    if (typeof sol === 'string') { post({ kind: 'error', message: sol }); return; }
    post({ kind: 'sol', sol, D, width: P.interfaceWidth(sol.x, sol.phiA), trivial: Math.abs(sol.amp) < 1e-5 });
    if (m.scan && Math.abs(sol.amp) >= 1e-5) {
      const Ds = [0.7, 0.8, 0.9, 0.95, 1, 1.05, 1.1, 1.2, 1.35, 1.5].map((r) => r * D);
      post({ kind: 'progress', what: 'free energy against period' });
      post({ kind: 'scan', rows: P.periodScan(m.f, m.chiN, Ds, m.M, m.Ns) });
    }
    post({ kind: 'done' });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
