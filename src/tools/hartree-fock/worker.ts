import * as F from '../../lib/sci/hartree-fock';
type Msg = { kind: 'calc'; atoms: F.Atom[]; charge: number; mult: number; s: F.Settings } | { kind: 'scan'; atoms: F.Atom[]; charge: number; mult: number; s: F.Settings; i: number; j: number; a: number; b: number; n: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'calc') {
      const r = F.calculate(m.atoms, m.charge, m.mult, m.s, (f) => post({ kind: 'progress', done: f, total: 1 }));
      const { ints, scf, ...rest } = r; void ints;
      const { Ca, Cb, Pa, Pb, ...sc } = scf; void Ca; void Cb; void Pa; void Pb;
      post({ kind: 'calc', result: { ...rest, scf: sc } });
    } else {
      const rows = F.scan(m.atoms, m.charge, m.mult, m.s, m.i, m.j, m.a, m.b, m.n, (k) => post({ kind: 'progress', done: k + 1, total: m.n }));
      post({ kind: 'scan', result: rows });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
