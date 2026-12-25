import * as K from '../../lib/sci/kondo-impurity';
type Msg = { kind: 'ed'; epsd: number; U: number; G: number; D: number; Lam: number; nBath: number; temps: boolean };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    const bad = K.validateChain(m.epsd, m.U, m.G, m.D, m.Lam, m.nBath); if (bad) throw new Error(bad);
    const c = K.makeChain(m.epsd, m.U, m.G, m.D, m.Lam, m.nBath), g = K.groundState(c);
    let th: K.Thermo | null = null;
    if (m.temps && c.n <= K.MAX_DENSE_SITES) { const Ts = Array.from({ length: 41 }, (_, i) => 1e-3 * m.D * Math.pow(1e3, i / 40)); th = K.thermo(c, Ts); }
    post({ kind: 'ed', result: { g, th, chain: c } });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
