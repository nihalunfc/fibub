import * as Q from '../../lib/sci/quantum-transport';
type Msg =
  | { kind: 'sweep'; p: Q.Params; sweep: 'E' | 'phi' | 'V'; xs: number[]; E: number }
  | { kind: 'maps'; p: Q.Params; E: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    const D = Q.buildDevice(m.p);
    if (m.kind === 'sweep') {
      const T: number[] = [], N: number[] = [], ref: number[] = [];
      for (let i = 0; i < m.xs.length; i++) {
        const x = m.xs[i]; let E = m.E;
        if (m.sweep === 'E') E = x; else if (m.sweep === 'phi') D.phi = x;
        T.push(Q.transmission(D, E, 1e-8, false).T);
        if (m.sweep === 'E') N.push(Q.channels(D, E, 1e-8, 'L'));
        if (m.sweep === 'E' && D.W === 1) ref.push(Q.transfer1D(E, Array.from(D.Vclean, (v) => v - D.eps0), D.t, D.eps0));
        if (i % 4 === 0) post({ kind: 'progress', f: (i + 1) / m.xs.length });
      }
      post({ kind: 'sweep', T, N, ref });
    } else {
      const r = Q.transmission(D, m.E, 1e-8, true), mp = Q.maps(D, m.E, 1e-8, true);
      post({ kind: 'maps', L: D.L, W: D.W, mask: Array.from(D.mask), ldos: Array.from(mp.ldos), jx: Array.from(mp.jx), jy: Array.from(mp.jy), T: r.T, R: r.R, N: r.N, NR: r.NR });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
