import * as A from '../../lib/sci/atomic-structure';
type Msg = { kind: 'solve'; Z: number; q: number; func: A.Func; latter: boolean; cfg: string } | { kind: 'scan'; func: A.Func };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'scan') { const r = A.ionisationScan({ func: m.func }, (d, t) => post({ kind: 'progress', done: d, total: t })); post(typeof r === 'string' ? { kind: 'error', message: r } : { kind: 'scan', result: r }); return; }
    let cfg: A.Shell[] | undefined;
    if (m.cfg.trim()) { const c = A.parseConfig(m.cfg); if (typeof c === 'string') { post({ kind: 'error', message: c }); return; } cfg = c; }
    const o = { func: m.func, latter: m.latter };
    const sol = cfg ? A.solveAtom(m.Z, cfg, o) : A.solveIon(m.Z, m.q, o);
    if (typeof sol === 'string') { post({ kind: 'error', message: sol }); return; }
    const ion = A.ionisation(sol, o);
    post({ kind: 'solve', result: A.summarise(sol, typeof ion === 'string' ? undefined : ion), ionNote: typeof ion === 'string' ? ion : '' });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
