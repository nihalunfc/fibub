import * as R from '../../lib/sci/zeeman-stark-rydberg';
type Msg = { atom: R.RAtomId; b: R.BasisInput; fields: number[] };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
self.onmessage = (ev: MessageEvent<Msg>) => {
  const { atom, b, fields } = ev.data;
  try {
    const a = R.atomById(atom), err = R.checkInput(a, b); if (err) throw new Error(err);
    post({ kind: 'progress', done: 0, total: fields.length });
    const basis = R.starkBasis(a, b), map = R.starkMapR(basis, fields, (k) => { if (k % 4 === 0) post({ kind: 'progress', done: k + 1, total: fields.length }); });
    const pol = R.polarisability(basis), show = R.levelsInWindow(basis, basis.states[basis.target].E, R.effectiveN(a, b.n, b.l, b.j)), ac = R.avoidedCrossings(map);
    post({ kind: 'done', result: { states: basis.states, target: basis.target, map, pol, show, ac } });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
