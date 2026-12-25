// Runs the mass-radius scan and single-star solutions off the page's main thread.
import { makeEos, curve, starOfMass, solve, type EosSpec, type Curve } from './neutron-stars.ts';
export type In = { type: 'run'; id: number; spec: EosSpec; lo: number; hi: number; n: number; masses: number[] } | { type: 'masses'; id: number; spec: EosSpec; cur: Curve; masses: number[] };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
function stars(spec: EosSpec, cur: Curve, masses: number[]) {
  const eos = makeEos(spec);
  return masses.map((M) => { const s = starOfMass(eos, M, cur); if (!s) return null; const p = solve(eos, s.epsC, { profile: true }); return { star: s, profile: p.profile }; });
}
self.onmessage = (e: MessageEvent<In>) => {
  const d = e.data;
  try {
    if (d.type === 'run') { const eos = makeEos(d.spec), cur = curve(eos, d.lo, d.hi, d.n); post({ type: 'curve', id: d.id, cur }); post({ type: 'stars', id: d.id, stars: stars(d.spec, cur, d.masses) }); }
    else post({ type: 'stars', id: d.id, stars: stars(d.spec, d.cur, d.masses) });
  } catch (err) { post({ type: 'error', id: d.id, message: (err as Error).message }); }
};
