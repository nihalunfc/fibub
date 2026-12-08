import * as T from '../../lib/sci/topological-bands';
type Src = { dim: 1 | 2; orb: string; hop: string; par: string; over: Record<string, number> };
type Msg =
  | { kind: 'ribbon'; src: Src; Ny: number; nk: number }
  | { kind: 'state'; src: Src; Ny: number; k: number; E: number; side: 'bottom' | 'top' | 'any' }
  | { kind: 'marker'; src: Src; nocc: number; L: number; W: number; seed: number }
  | { kind: 'chain'; src: Src; N: number; nocc: number }
  | { kind: 'scan'; src: Src; px: string; xs: number[]; py: string | null; ys: number[]; nocc: number; z2: boolean }
  | { kind: 'sweep'; src: Src; param: string; values: number[]; N: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
const build = (s: Src) => T.evalModel(T.parseModel(s.dim, s.orb, s.hop, s.par), s.over);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    const M = build(m.src);
    if (m.kind === 'ribbon') post({ kind: 'ribbon', result: T.ribbonBands(M, m.Ny, m.nk) });
    else if (m.kind === 'marker') post({ kind: 'marker', result: T.chernMarker(M, m.nocc, m.L, m.L, { disorder: m.W, seed: m.seed }) });
    else if (m.kind === 'state') post({ kind: 'state', result: T.ribbonState(M, m.Ny, m.k, m.E, m.side) });
    else if (m.kind === 'chain') {
      const r = T.chainSpectrum(M, m.N), gap = T.gapInfo(M, m.nocc, 200), mid = Number.isFinite(gap.vmax) ? (gap.vmax + gap.cmin) / 2 : 0, half = Number.isFinite(gap.indirect) ? gap.indirect / 2 : 0;
      const idx = r.values.map((v, i) => [Math.abs(v - mid), i] as [number, number]).sort((a, b) => a[0] - b[0]);
      const inGap = idx.filter(([d]) => d < half * 0.9).slice(0, 4).map(([, i]) => i);
      post({ kind: 'chain', result: { values: r.values, inGap: inGap.map((i) => ({ index: i, energy: r.values[i], weights: T.cellWeights(r.e, r.N, M.n, i) })), mid, half } });
    } else if (m.kind === 'sweep') {
      const rows: number[][] = [];
      m.values.forEach((v, i) => { const Mi = T.evalModel(T.parseModel(m.src.dim, m.src.orb, m.src.hop, m.src.par), { ...m.src.over, [m.param]: v }); rows.push(Array.from(T.chainSpectrum(Mi, m.N).values)); post({ kind: 'progress', f: (i + 1) / m.values.length }); });
      post({ kind: 'sweep', result: { values: m.values, rows } });
    } else {
      const model = T.parseModel(m.src.dim, m.src.orb, m.src.hop, m.src.par);
      const out = T.scan(model, m.px, m.xs, m.py, m.ys, m.nocc, { z2: m.z2, onProgress: (f) => post({ kind: 'progress', f }) });
      post({ kind: 'scan', result: out });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
