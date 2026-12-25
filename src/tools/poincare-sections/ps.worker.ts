// Runs orbits, batches and energy sweeps for the Poincaré section explorer off the page's main thread (Stop = the page ends this worker).
import { makeFlow, customFlow, initialOnSection, runFlowOrbit, runStandardMap, chaoticFraction, mapChaoticFraction, type FlowSystem } from '../../lib/sci/poincare-sections';

const post = (m: unknown, tr?: Transferable[]) => (self as unknown as Worker).postMessage(m, tr ?? []);
type Spec = { kind: 'map'; K: number } | { kind: 'flow'; id: string; params: Record<string, number>; custom?: { src: string; cut: 1 | 2; cutValue: number } };
function sys(spec: Spec): FlowSystem | string { if (spec.kind === 'map') return 'map'; return spec.id === 'custom' ? customFlow(spec.custom!.src, spec.custom!.cut, spec.custom!.cutValue) : makeFlow(spec.id, spec.params); }
self.onmessage = (ev: MessageEvent) => {
  const m = ev.data;
  try {
    if (m.type === 'orbits') {
      const s = sys(m.spec as Spec);
      for (const [i, st] of (m.seeds as [number, number][]).entries()) {
        if (m.spec.kind === 'map') { const r = runStandardMap(m.spec.K, st[0], st[1], m.iters, m.iters); post({ type: 'orbit', id: m.id, tag: m.tags[i], map: true, pts: r.pts, lyap: r.lyap, sali: r.sali, gali2: r.gali2, chaotic: r.chaotic, n: r.n, time: r.time, energyErr: 0, start: st, method: 'exact map', saliT: new Float64Array(0), saliV: new Float64Array(0) }, [r.pts.buffer]); continue; }
        if (typeof s === 'string') { post({ type: 'error', id: m.id, message: s }); return; }
        const z = initialOnSection(s, m.E, st[0], st[1]);
        if (!z) { post({ type: 'orbit', id: m.id, tag: m.tags[i], none: true, start: st }); continue; }
        const r = runFlowOrbit(s, z, { h: m.h, maxCross: m.maxCross, tMax: m.tMax, method: m.method });
        post({ type: 'orbit', id: m.id, tag: m.tags[i], pts: r.pts, n: r.n, time: r.time, lyap: r.lyap, sali: r.sali, gali2: r.gali2, chaotic: r.chaotic, escaped: r.escaped, energyErr: r.energyErr, start: st, method: r.method, saliT: r.saliT, saliV: r.saliV }, [r.pts.buffer, r.saliT.buffer, r.saliV.buffer]);
      }
      post({ type: 'orbits-done', id: m.id });
    } else if (m.type === 'sweep') {
      if (m.spec.kind === 'map') { for (const K of m.values as number[]) post({ type: 'sweep', id: m.id, point: mapChaoticFraction(K, m.grid, 3000) }); }
      else { const s = sys(m.spec as Spec); if (typeof s === 'string') { post({ type: 'error', id: m.id, message: s }); return; } for (const E of m.values as number[]) post({ type: 'sweep', id: m.id, point: chaoticFraction(s, E, m.grid, { h: m.h, tMax: m.tMax }) }); }
      post({ type: 'sweep-done', id: m.id });
    }
  } catch (e) { post({ type: 'error', id: m.id, message: 'Something went wrong: ' + (e as Error).message }); }
};
