// Runs the photonic band calculations off the page thread.
import { bandPath, findGaps, gapMap, field, braggPath, type Spec, type Bragg } from './photonic-bands';

let stop = false;
self.onmessage = (e: MessageEvent) => {
  const m = e.data;
  try {
    if (m.type === 'bands') {
      const out: any[] = [];
      m.specs.forEach((spec: Spec, i: number) => {
        const bp = bandPath(spec, m.nb, m.perSeg, (f) => (self as any).postMessage({ type: 'progress', f: (i + f) / m.specs.length }));
        out.push({ pol: spec.pol, path: bp, gaps: findGaps(bp.bands) });
      });
      (self as any).postMessage({ type: 'bands', id: m.id, out });
    } else if (m.type === 'gapmap') {
      const out: any[] = [];
      m.specs.forEach((spec: Spec, i: number) => out.push({ pol: spec.pol, rows: gapMap(spec, m.rs, m.nb, m.perSeg, (f) => (self as any).postMessage({ type: 'progress', f: (i + f) / m.specs.length })) }));
      (self as any).postMessage({ type: 'gapmap', id: m.id, out });
    } else if (m.type === 'field') {
      (self as any).postMessage({ type: 'field', id: m.id, f: field(m.spec as Spec, m.k, m.band, m.nx, m.L) });
    } else if (m.type === 'bragg') {
      (self as any).postMessage({ type: 'bragg', id: m.id, r: braggPath(m.b as Bragg, m.N, m.nb, m.nk) });
    }
  } catch (err) { (self as any).postMessage({ type: 'error', id: m.id, message: (err as Error).message }); }
};
void stop;
