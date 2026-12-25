import * as P from '../../lib/sci/percolation-simulator';
type Msg = { kind: 'sweep'; lat: P.LatticeKind; mode: P.Mode; Ls: number[]; runs: number; seed: number } | { kind: 'snap'; lat: P.LatticeKind; mode: P.Mode; L: number; p: number; seed: number; samples: number; fractal: boolean };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'sweep') {
      const bad = P.checkSettings(m.lat, m.Ls, m.runs); if (bad) throw new Error(bad);
      const grid = Array.from({ length: 1001 }, (_, i) => i / 1000), curves: P.Curve[] = [];
      m.Ls.forEach((L, i) => { const lat = P.buildLattice(m.lat, m.mode, L); curves.push(P.curveOf(lat, P.nzSweep(lat, m.runs, m.seed + i), grid)); post({ kind: 'progress', done: i + 1, total: m.Ls.length }); });
      post({ kind: 'sweep', curves, cross: P.crossing(curves) });
    } else {
      const lat = P.buildLattice(m.lat, m.mode, m.L), sn = P.snapshot(lat, m.p, m.seed);
      const cd = P.clusterDistribution(lat, m.p, m.seed + 1, m.samples), fit = P.fitPower(cd.bins.map((b) => b.s), cd.bins.map((b) => b.n), 2, Math.max(8, cd.maxS / 10));
      let frac = null; if (m.fractal && lat.dim === 2) { try { frac = P.fractalDimension(lat, m.p, m.seed + 2, Math.max(4, m.samples / 2)); } catch (e) { frac = { error: (e as Error).message }; } }
      let mass = null; if (m.fractal && lat.dim === 2 && m.L >= 32) { try { const r = P.massRadius(lat, m.p, m.seed + 3, Math.min(150, Math.max(20, m.samples * 3)), 200); mass = { d: r.d, se: r.se, used: r.used, spanned: r.spanned, radii: r.radii, mass: r.mass, window: r.window, local: r.local }; } catch (e) { mass = { error: (e as Error).message }; } }
      post({ kind: 'snap', snap: { L: sn.L, dim: sn.dim, slice: sn.slice, sizes: sn.spanLabel, largestLabel: sn.largestLabel, spanLabel: sn.spanLabel, largest: sn.largest, occupied: sn.occupied, n: sn.n, meanSize: sn.meanSize, pinf: sn.pinf, spans: sn.spans }, cd, fit, frac, mass });
    }
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
