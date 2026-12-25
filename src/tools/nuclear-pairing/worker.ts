import * as P from '../../lib/sci/nuclear-pairing';
type Msg = { kind: 'solve'; lv: P.Level[]; N: number; G: number; se: boolean } | { kind: 'scan'; lv: P.Level[]; N: number; Gs: number[]; se: boolean };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'solve') {
      const ex = P.exactN(m.lv, m.N, m.G), b = P.bcs(m.lv, m.N, m.G, m.se), pb = m.N % 2 === 0 ? P.pbcs(m.lv, m.N / 2, m.G, b) : null;
      post({ kind: 'solve', result: { ex, b, pb, Gc: P.criticalG(m.lv, m.N, Math.max(5, m.G * 4) * Math.max(1, ...m.lv.map((l) => Math.abs(l.e))), m.se) } });
    } else {
      const rows = m.Gs.map((G, i) => {
        const e0 = P.exactN(m.lv, m.N, G), ep = P.exactN(m.lv, m.N + 1, G).E, em = m.N >= 1 ? P.exactN(m.lv, m.N - 1, G).E : NaN, b = P.bcs(m.lv, m.N, G, m.se);
        const pb = m.N % 2 === 0 ? P.pbcs(m.lv, m.N / 2, G, b).E : NaN;
        post({ kind: 'progress', done: i + 1, total: m.Gs.length });
        return { G, E: e0.E, gap: 0.5 * (ep + em - 2 * e0.E), bcsE: b.E, bcsGap: b.delta, pbcsE: pb };
      });
      post({ kind: 'scan', result: rows });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
