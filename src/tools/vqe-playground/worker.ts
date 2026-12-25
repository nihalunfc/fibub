import * as V from '../../lib/sci/vqe-playground';
type Spec = { ham: V.Ham; ans: { kind: 'hea' | 'ucc' | 'qaoa'; layers: number }; opt: V.OptSpec; initKind: 'random' | 'zero' };
type Msg = ({ kind: 'run' } & Spec) | { kind: 'landscape'; ham: V.Ham; ng: number; nb: number };
const post = (m: unknown) => (self as unknown as Worker).postMessage(m);
export function buildAnsatz(ham: V.Ham, a: Spec['ans']) { return a.kind === 'hea' ? V.hardwareEfficient(ham.n, a.layers) : a.kind === 'ucc' ? V.uccLike(ham.n) : V.qaoa(ham, a.layers); }
self.onmessage = (ev: MessageEvent<Msg>) => {
  const m = ev.data;
  try {
    if (m.kind === 'landscape') { post({ kind: 'landscape', result: V.qaoaLandscape(m.ham, m.ng, m.nb) }); return; }
    const a = buildAnsatz(m.ham, m.ans), x0 = V.initialParams(a, m.initKind, m.opt.seed, m.ans.kind === 'qaoa');
    const ground = V.exactGround(m.ham);
    const res = V.optimise(a, m.ham, { ...m.opt, x0 }, (it, hist) => { post({ kind: 'progress', it, total: m.opt.iters, last: hist[hist.length - 1] }); });
    const state = V.runAnsatz(a, m.ham.n, res.bestTheta);
    const gps = V.paramShiftGrad(a, m.ham, res.bestTheta), gfd = V.finiteDiffGrad(a, m.ham, res.bestTheta);
    let diffMax = 0; gps.forEach((v, i) => { diffMax = Math.max(diffMax, Math.abs(v - gfd[i])); });
    post({ kind: 'run', result: { hist: res.hist, theta: res.bestTheta, names: a.names, best: res.best, evals: res.evals, e0: ground.e0, method: ground.method, low: ground.low, fid: V.fidelity(ground.vectors, state), gnorm: Math.hypot(...gps), gdiff: diffMax, nParams: a.nParams, ansName: a.name, ansHelp: a.help, probs: Array.from(state.re, (r, i) => r * r + state.im[i] * state.im[i]), ground: ground.vectors.length } });
  } catch (e) { post({ kind: 'error', message: (e as Error).message }); }
};
