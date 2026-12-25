// Web Worker for the photon-transport tool: runs the Monte Carlo in batches so the page stays responsive and can show partial results.
import { Mcml, runGamma, type LightSetup, type GammaSetup } from './photon-transport';

type Msg = { type: 'light'; setup: LightSetup; n: number; seed: number } | { type: 'gamma'; setup: GammaSetup; n: number; seed: number; thicknesses: number[] };
self.onmessage = (e: MessageEvent<Msg>) => {
  const m = e.data;
  try {
    if (m.type === 'light') {
      const mc = new Mcml(m.setup, m.seed), batches = 10, per = Math.max(1, Math.floor(m.n / batches));
      for (let i = 0; i < batches; i++) { mc.run(per); (self as unknown as Worker).postMessage({ type: i === batches - 1 ? 'done' : 'progress', frac: (i + 1) / batches, result: mc.result() }); }
    } else {
      const out = [];
      for (let i = 0; i < m.thicknesses.length; i++) { out.push(runGamma({ ...m.setup, d: m.thicknesses[i] }, m.n, m.seed + i)); (self as unknown as Worker).postMessage({ type: i === m.thicknesses.length - 1 ? 'done' : 'progress', frac: (i + 1) / m.thicknesses.length, scan: [...out], thicknesses: m.thicknesses.slice(0, i + 1) }); }
    }
  } catch (err) { (self as unknown as Worker).postMessage({ type: 'error', message: (err as Error).message }); }
};
