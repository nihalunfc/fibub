// topological-bands paper test (builder 13b, 2026-12-08).
// Niedermeier, Nairn, Flindt and Lado (2024), arXiv 2404.06048: QWZ and Haldane (t1 = t2 = 1) phase rules (|C| = 1 for 0 < |u| < 2; |C| = 1 for |m| < 3 sqrt 3 |sin phi|).
// Verma and Queiroz (2025), arXiv 2403.07052: Haldane gap m_z -+ 3 sqrt 3 t2 sin phi at the valleys; transition at m_z = 3 sqrt 3 t2 sin phi.
// Cinnirella, Nava, Campagnano and Giuliano (2024), arXiv 2311.11405: extended SSH windings |w| = 1, 2, 0 on the lines w = 0 and v = 0.
// Sign convention: the tool follows PythTB (A = i<u|dU>), so QWZ C is -1 for 0 < m < 2 and the SSH winding has the opposite sign to the paper; magnitudes agree.
import * as T from '../../src/lib/sci/topological-bands.ts';

export default async (check, h) => {
  const P = Object.fromEntries(T.PRESETS.map((p) => [p.id, p]));
  const mk = (id, over = {}) => T.evalModel(T.presetModel(P[id]), over);
  const C = (id, over, n = 30) => T.chernFHS(mk(id, over), 1, n).C;
  check('QWZ: |C| = 1 for u = -1, 1, 0 for u = -3, 3 (sign follows PythTB: -1 at u = 1)', [-3, -1, 1, 3].join() === '-3,-1,1,3' && C('qwz', { m: -3 }) === 0 && C('qwz', { m: -1 }) === 1 && C('qwz', { m: 1 }) === -1 && C('qwz', { m: 3 }) === 0);
  const hald = (M, phi) => C('haldane', { t1: 1, t2: 1, M, phi }, 40);
  check('Haldane t1 = t2 = 1: C = +1 for 0 < phi < pi, -1 for -pi < phi < 0 (as the paper)', hald(0, 0.5) === 1 && hald(0, 3.0) === 1 && hald(0, -0.5) === -1 && hald(0, 0) === 0);
  check('Haldane t1 = t2 = 1, phi = pi/2: C = 1 for |M| = 4, 0 for |M| = 6 (boundary 3 sqrt 3 = 5.196)', hald(4, Math.PI / 2) === 1 && hald(-4, Math.PI / 2) === 1 && hald(6, Math.PI / 2) === 0);
  const gap = (t2, M, phi) => T.gapInfo(T.evalModel(T.presetModel(P.haldane), { t1: 1, t2, M, phi }), 1, 48).direct;
  h.near('Haldane direct gap 2 |M - 3 sqrt 3 t2 sin phi| (t2 0.1, M 0.5)', gap(0.1, 0.5, Math.PI / 2), 2 * Math.abs(0.5 - 3 * Math.sqrt(3) * 0.1), 1e-9);
  h.near('Haldane gap closes at M = 3 sqrt 3 t2 sin phi', gap(1, 3 * Math.sqrt(3), Math.PI / 2), 0, 1e-5);
  const ssh = (extra, par) => T.winding(T.evalModel(T.parseModel(1, 'A -0.25 0\nB 0.25 0', 'A B 0 v\nB A 1 w\n' + extra, par), {}));
  check('SSH z = 0: |winding| 1 for v < w, 0 for v > w', Math.abs(ssh('', 'v=0.5,w=1,z=0')) === 1 && ssh('', 'v=1,w=0.5,z=0') === 0);
  check('extended SSH (B-A, n = 2), w = 0: |winding| 2 for v < z and 0 for v > z', Math.abs(ssh('B A 2 z', 'v=0.5,w=0,z=1')) === 2 && ssh('B A 2 z', 'v=1,w=0,z=0.5') === 0);
  check('extended SSH (B-A, n = 2), v = 0: |winding| 1 for w > z, 2 for w < z', Math.abs(ssh('B A 2 z', 'v=0,w=1,z=0.5')) === 1 && Math.abs(ssh('B A 2 z', 'v=0,w=0.5,z=1')) === 2);
  check('extended SSH: the A-B and B-A families have opposite winding signs', ssh('A B 2 z', 'v=0.5,w=0,z=1') === -ssh('B A 2 z', 'v=0.5,w=0,z=1'));
};
