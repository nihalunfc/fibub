import * as A from '../../lib/sci/anderson-localisation';
type Msg =
  | { kind: 'run'; model: A.Model; nreal: number; seed: number; tm: { Es: number[]; n: number; chains: number } | null }
  | { kind: 'scan'; model: A.Model; Ws: number[]; nreal: number; seed: number }
  | { kind: 'rotor'; K: number; h: number; kicks: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'run') {
      const bad = A.validate(m.model); if (bad) throw new Error(bad);
      const tm = m.tm ? A.transferScan(m.model, m.tm.Es, m.tm.n, m.tm.chains, m.seed) : null;
      const ed = A.analyse(m.model, m.nreal, m.seed, { onProgress: (i) => post({ kind: 'progress', done: i, total: m.nreal }) });
      post({ kind: 'run', result: { ed, tm } });
    } else if (m.kind === 'scan') {
      const rows: { W: number; r: number; err: number }[] = [];
      m.Ws.forEach((W, i) => { const x = A.meanRatio({ ...m.model, W }, m.nreal, m.seed + i); rows.push({ W, r: x.mean, err: x.err }); post({ kind: 'progress', done: i + 1, total: m.Ws.length }); });
      post({ kind: 'scan', result: rows });
    } else post({ kind: 'rotor', result: A.kickedRotor(m.K, m.h, m.kicks) });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
