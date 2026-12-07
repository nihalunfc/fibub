import * as S from '../../lib/sci/spin-chains';
type Msg = { kind: 'analyse'; model: S.Model; opts: S.Opts } | { kind: 'sweep'; model: S.Model; param: keyof S.Model; values: number[]; opts: S.Opts } | { kind: 'quench'; model: S.Model; init: S.QuenchInit; tEnd: number; nt: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'analyse') post({ kind: 'analyse', result: S.analyse(m.model, m.opts) });
    else if (m.kind === 'quench') post({ kind: 'quench', result: S.quench(m.model, m.init, m.tEnd, m.nt) });
    else {
      const rows: { x: number; e0: number; gap: number | null; spinGap: number | null; ent: number | null; mag: number | null }[] = [];
      m.values.forEach((v, i) => {
        const a = S.analyse({ ...m.model, [m.param]: v }, m.opts);
        rows.push({ x: v, e0: a.e0PerSite, gap: a.gap, spinGap: a.spinGap, ent: a.ent ? a.ent[Math.floor(m.model.L / 2) - 1] : null, mag: a.magSz });
        post({ kind: 'progress', done: i + 1, total: m.values.length });
      });
      post({ kind: 'sweep', result: rows });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
