import * as F from '../../lib/sci/frustrated-magnets';
type Msg = { kind: 'run'; lat: F.LatticeId; T1: [number, number]; T2: [number, number]; model: F.Model };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  try { const m = ev.data, c = F.makeCluster(m.lat, m.T1, m.T2); post({ kind: 'run', result: { cluster: c, a: F.analyse(c, m.model) } }); } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
