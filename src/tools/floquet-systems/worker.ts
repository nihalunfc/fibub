import * as F from '../../lib/sci/floquet-systems';
import { besselJ } from '../../lib/sci/special-functions';
type Msg =
  | { kind: 'two'; p: F.TwoLevel; t0: number }
  | { kind: 'sweep'; p: F.TwoLevel; key: 'amp' | 'omega' | 'delta' | 'tun'; values: number[] }
  | { kind: 'evolve'; p: F.TwoLevel; psi0: [number, number, number, number]; tEnd: number; nt: number }
  | { kind: 'bands'; c: F.Lattice; nk: number }
  | { kind: 'spread'; J: number; F: number; omega: number; tEnd: number; nt: number }
  | { kind: 'bw'; c: F.Lattice; ratios: number[] };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
const j0 = (x: number) => besselJ(0, x);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'two') {
      const bad = F.validateTwoLevel(m.p); if (bad) throw new Error(bad);
      const H = F.twoLevelH(m.p), w = m.p.omega, fl = F.twoLevelFloquet(m.p, 0), eff = F.vanVleck(H, w), fm = F.floquetMagnus(H, w, m.t0);
      const h01 = F.madd(eff.h0, eff.h1), h012 = F.madd(h01, eff.h2), fm1 = F.madd(fm.f0, fm.f1);
      post({ kind: 'two', result: { eps: fl.eps, h0: F.foldedSpectrum(eff.h0, w), h1: F.foldedSpectrum(h01, w), h2: F.foldedSpectrum(h012, w), fm0: F.foldedSpectrum(fm.f0, w), fm1: F.foldedSpectrum(fm1, w), vv: [eff.h0, eff.h1, eff.h2].map((a) => ({ re: Array.from(a.re), im: Array.from(a.im) })) } });
    } else if (m.kind === 'sweep') {
      const out: number[][] = [];
      m.values.forEach((v, i) => { out.push(F.twoLevelFloquet({ ...m.p, [m.key]: v }).eps); if (i % 8 === 0) post({ kind: 'progress', done: i + 1, total: m.values.length }); });
      post({ kind: 'sweep', result: out });
    } else if (m.kind === 'evolve') post({ kind: 'evolve', result: F.evolveTwoLevel(m.p, m.psi0, m.tEnd, m.nt) });
    else if (m.kind === 'bands') post({ kind: 'bands', result: F.floquetBands(m.c, m.nk, (i) => { if (i % 6 === 0) post({ kind: 'progress', done: i, total: m.nk }); }) });
    else if (m.kind === 'spread') post({ kind: 'spread', result: F.chainSpread(m.J, m.F, m.omega, m.tEnd, m.nt) });
    else {
      const out: { ratio: number; bw: number; exact: number }[] = [];
      for (const r of m.ratios) {
        const c = { ...m.c, kind: 'chain' as const, drive: 'field' as const, amp: r * m.c.omega };
        const a = F.floquet(F.latticeH(c, 0), c.omega, 160).eps[0], b = F.floquet(F.latticeH(c, Math.PI), c.omega, 160).eps[0];
        out.push({ ratio: r, bw: Math.abs(F.fold(a - b, c.omega)), exact: 4 * Math.abs(c.J * j0(r)) });
      }
      post({ kind: 'bw', result: out });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
