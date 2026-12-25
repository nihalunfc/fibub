import * as H from '../../lib/sci/hubbard-model';
type Msg = { kind: 'analyse'; model: H.Model; opts: H.Opts } | { kind: 'sweep'; model: H.Model; values: number[]; gaps: boolean };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'analyse') post({ kind: 'analyse', result: H.analyse(m.model, m.opts) });
    else {
      const rows: H.SweepRow[] = [];
      m.values.forEach((u, i) => { rows.push(H.sweepPoint({ ...m.model, U: u }, m.gaps)); post({ kind: 'progress', done: i + 1, total: m.values.length }); });
      post({ kind: 'sweep', result: rows });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
