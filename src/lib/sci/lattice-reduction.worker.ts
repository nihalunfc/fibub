// Runs the lattice jobs off the page so it never freezes; the Stop button ends this worker.
import * as L from './lattice-reduction';

export type Job =
  | { id: number; task: 'reduce'; B: bigint[][]; method: 'lll' | 'bkz'; beta: number; delta: [bigint, bigint] }
  | { id: number; task: 'svp'; B: bigint[][] }
  | { id: number; task: 'cvp'; B: bigint[][]; t: bigint[] }
  | { id: number; task: 'relation'; mode: 'values' | 'poly'; values: string[]; degree: number; digits: number }
  | { id: number; task: 'knapsack'; a: bigint[]; s: bigint; beta: number };

self.onmessage = (e: MessageEvent<Job>) => {
  const j = e.data, t0 = performance.now(), post = (r: object) => (self as unknown as Worker).postMessage({ id: j.id, ms: performance.now() - t0, ...r });
  try {
    if (j.task === 'reduce') {
      const before = L.quality(j.B), l = L.lll(j.B, j.delta);
      const lq = L.quality(l.basis);
      let out = l.basis, bq = lq, bk: L.BKZResult | null = null;
      if (j.method === 'bkz') { bk = L.bkz(j.B, j.beta, 8, j.delta); out = bk.basis; bq = L.quality(out); }
      post({ before, lll: lq, lllBasis: l.basis, U: l.U, swaps: l.swaps, basis: out, quality: bq, bkz: bk && { tours: bk.tours, insertions: bk.insertions, history: bk.history, converged: bk.converged } });
    } else if (j.task === 'svp') {
      const r = L.shortestVector(j.B);
      post({ vector: r.vector, norm2: r.norm2, basis: r.basis, nodes: r.nodes, complete: r.complete, quality: L.quality(r.basis) });
    } else if (j.task === 'cvp') {
      const r = L.closestVector(j.B, j.t);
      post({ babai: r.babai, rounding: r.rounding, exact: r.exact, basis: r.basis });
    } else if (j.task === 'relation') {
      const v = j.mode === 'poly' ? null : j.values.map((s) => L.fixedValue(s, j.digits));
      const r = j.mode === 'poly' ? L.minimalPolynomial(j.values[0], j.degree, j.digits) : L.integerRelation(v!, j.digits);
      post({ rel: r, basisTop: r.basis.slice(0, 4) });
    } else {
      const r = L.knapsack(j.a, j.s, j.beta);
      post({ knap: r });
    }
  } catch (err) { post({ error: err instanceof Error ? err.message : String(err) }); }
};
