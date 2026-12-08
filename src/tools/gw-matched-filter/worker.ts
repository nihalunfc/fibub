import * as G from '../../lib/sci/gw-matched-filter';
type Msg = Omit<G.FilterOpts, 'noise'> & { noiseId: G.NoiseId; rows: [number, number][] };
self.onmessage = (ev: MessageEvent<Msg>) => {
  const { noiseId, rows, ...o } = ev.data;
  const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
  try {
    const noise = G.noiseFrom(noiseId, rows);
    if (typeof noise === 'string') { post({ error: noise }); return; }
    const r = G.runFilter({ ...o, noise });
    post(typeof r === 'string' ? { error: r } : { result: r });
  } catch (e) { post({ error: (e as Error).message }); }
};
