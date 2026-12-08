// #T2010 Tight binding, pinned to recent papers:
//  - arXiv:2504.08707 (Designing topological high-order Van Hove singularities: twisted bilayer kagome), Supplement Eq. 18: nearest-neighbour kagome with hopping -t has a flat band at 2t,
//    E = -4t, 2t, 2t at Gamma, -t, -t, 2t at K, and -2t, 0, 2t at M (van Hove energies -2t and 0).
//  - arXiv:2505.20472 (From Chern to Winding: the reduced Haldane model), Eq. 1 and Sec. III: at phi = pi/2 the Haldane model is a Chern insulator for |M| < 3 sqrt(3) lambda (C = 1, otherwise 0); lambda = 0.3 t gives 1.559.
import * as T from '../../src/lib/sci/tight-binding.ts';

export default async (check) => {
  const P = Object.fromEntries(T.PRESETS.map((p) => [p.id, p]));
  const mk = (id, over = {}) => { const p = P[id]; return T.evalModel(T.parseModel(p.lat, p.orbs, p.hops, p.rules, p.params), over); };
  const K = mk('kagome'), at = (k) => Array.from(T.energies(K, k)), near = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-9);
  const g = at([0, 0]), m = at([0.5, 0]), kk = at([2 / 3, 1 / 3]);
  check(`tight-binding: kagome at Gamma ${g.map((x) => x.toFixed(3))} and M ${m.map((x) => x.toFixed(3))} (paper: -4, 2, 2 and -2, 0, 2)`, near(g, [-4, 2, 2]) && near(m, [-2, 0, 2]));
  check(`tight-binding: kagome at K is ${kk.map((x) => x.toFixed(3))} (Eq. 18 gives -t[1 +- sqrt(3 + 2cos + 2cos + 2cos)] = -1, -1 and the flat band 2)`, near(kk, [-1, -1, 2]));
  const C = (M) => T.topology(mk('haldane', { t1: 1, t2: 0.3, M, phi: Math.PI / 2 }), 1, 36).chern, b = 3 * Math.sqrt(3) * 0.3;
  check(`tight-binding: Haldane (lambda = 0.3, phi = pi/2) has |C| = 1 at M = 0, +-1.5 and C = 0 at +-1.6 (paper boundary ${b.toFixed(3)})`, C(0) === 1 && C(1.5) === 1 && C(-1.5) === 1 && C(1.6) === 0 && C(-1.6) === 0);
};
