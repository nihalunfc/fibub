import * as S from '../../lib/sci/stabilizer-codes';
type Msg = { kind: 'sweep'; codeId: string; ds: number[]; ps: number[]; noise: S.Noise | 'phenom'; decoder: S.Decoder; shots: number; seed: number; qFactor: number };
let stop = false;
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    const rows: { d: number; p: number; fails: number; shots: number; defects: number }[] = [];
    const total = m.ds.length * m.ps.length; let done = 0;
    for (const d of m.ds) {
      const code = S.getCode(m.codeId, d);
      for (const p of m.ps) {
        const r = S.runMC({ code, noise: m.noise, p, q: p * m.qFactor, rounds: d, decoder: m.decoder, shots: m.shots, seed: m.seed + d * 1000 + Math.round(p * 1e6) });
        rows.push({ d, p, fails: r.fails, shots: r.shots, defects: r.meanDefects }); done++;
        post({ kind: 'progress', done, total });
      }
    }
    post({ kind: 'sweep', result: rows }); void stop;
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
