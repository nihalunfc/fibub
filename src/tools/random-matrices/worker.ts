import * as M from '../../lib/sci/random-matrices';
type Msg = { kind: 'run'; params: M.Params } | { kind: 'classify'; values: number[]; degree: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'run') {
      const bad = M.checkParams(m.params); if (bad) throw new Error(bad);
      const result = M.run(m.params, (d, t) => { if (d % 5 === 0) post({ kind: 'progress', done: d, total: t }); return false; });
      const fam = M.KINDS[m.params.kind].family;
      const tw = fam === 'gauss' ? M.twCurve(M.KINDS[m.params.kind].beta as 1 | 2 | 4) : null;
      post({ kind: 'run', result, tw });
    } else post({ kind: 'classify', result: M.classify(m.values, m.degree) });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
