// #T1740 Anderson localisation, pinned to recent papers (checked 2026-12-08).
// Aubry-Andre-Harper chain H = t sum(c+ c) + 2V cos(2 pi b n + theta), b = golden mean, t = 1 (arXiv:2601.10056, Anomalous transport in
// quasiperiodic lattices): in-band Lyapunov exponent ln V for V > 1 (V = 1.5: 0.405), zero for V <= 1. Our potential is V_ours cos(...), so V_ours = 2V.
// arXiv:2605.25594 (sensitivity to perturbations in the 3D Anderson model): box disorder, GOE ratio 0.5307 at moderate disorder.
import * as A from '../../src/lib/sci/anderson-localisation.ts';

export default async (check) => {
  const aa = (W, L = 300000) => A.potential({ kind: 'aa', L, W, dist: 'box', periodic: false, beta: (Math.sqrt(5) - 1) / 2, phase: 0.3 }, A.rng(1));
  const e15 = aa(3);
  check('anderson: AAH V = 1.5 in-band Lyapunov exponent is ln 1.5 = 0.405 (E = -0.0001)', Math.abs(A.lyapunov(e15, -0.0001) - Math.log(1.5)) < 2e-3);
  check('anderson: AAH V = 1.5 in a gap the exponent is larger (E = 1.3179 gives 0.76 > 0.405)', A.lyapunov(e15, 1.3179) > 0.7);
  check('anderson: AAH critical V = 1 has exponent about 0 (E = 0.1719)', Math.abs(A.lyapunov(aa(2), 0.1719)) < 1e-3);
  check('anderson: AAH extended V = 0.5 has exponent 0 at E = 0 and 1.8398', Math.abs(A.lyapunov(aa(1), 0)) < 1e-3 && Math.abs(A.lyapunov(aa(1), 1.8398)) < 1e-3);
  check('anderson: 3D box disorder W = 8 (L = 8, periodic) is GOE-like, <r> = 0.5307 within 0.02', Math.abs(A.meanRatio({ kind: '3d', L: 8, W: 8, dist: 'box', periodic: true, beta: 0, phase: 0 }, 20, 1).mean - A.R_GOE) < 0.02);
};
