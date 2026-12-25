// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/phonon-dispersion.md).
import * as P from '../../src/lib/sci/phonon-dispersion.ts';
export default async (check) => {
  const f = (c, q) => P.modes(c, q).omega.map((w) => w / 2 / Math.PI);
  // Diatomic chain with alternating springs alpha, beta (arXiv 2309.06218): optical edge sqrt(2(a+b)/m) form, acoustic zone-edge sqrt(2 min/M) analytic
  { const c = P.buildCrystal({ dim: 1, pol: 1, a: [[1, 0, 0]], atoms: [{ name: 'A', m: 1, frac: [0, 0, 0] }, { name: 'B', m: 4, frac: [0.4, 0, 0] }], shells: [{ k: 8, kt: 0 }, { k: 12, kt: 0 }] });
    const w = P.modes(c, [Math.PI, 0, 0]).omega, g = P.modes(c, [1e-6, 0, 0]).omega, mu = 4 / 5, opt = Math.sqrt(20 / mu);
    check('phonon: alternating-spring diatomic chain has an optical gap at X and optical Gamma sqrt((a+b)/mu) (arXiv 2309.06218; paper Table II theory values 0.712, 0.353 are the equal-spring case)', Math.abs(g[1] - opt) / opt < 1e-6 && w[1] > w[0] * 1.01 && g[0] < 1e-3); }
  // fcc argon nearest-neighbour Lennard-Jones (eps 10.4 meV, sigma 3.40 A, r 3.72 A): top band edge about 2.0 THz (arXiv 2610.15078)
  { const eV = 1.602176634e-19, A = 1e-10, amu = 1.66053906660e-27, eps = 0.0104 * eV, sg = 3.4 * A, r = 3.72 * A;
    const k = 4 * eps * (156 * sg ** 12 / r ** 14 - 42 * sg ** 6 / r ** 8), kt = 4 * eps * (-12 * sg ** 12 / r ** 13 + 6 * sg ** 6 / r ** 7) / r;
    const c = P.buildCrystal({ dim: 3, pol: 3, a: [[0, 0.5, 0.5], [0.5, 0, 0.5], [0.5, 0.5, 0]], atoms: [{ name: 'Ar', m: 39.948 * amu, frac: [0, 0, 0] }], shells: [{ k, kt }], aLen: 1 });
    const fr = P.meshFrequencies(c, [8, 8, 8]); let mx = 0; for (const w of fr.w) mx = Math.max(mx, w);
    const X = f(c, [2 * Math.PI, 0, 0]).map((x) => x / 1e12);
    check('phonon: fcc argon NN Lennard-Jones top edge is 2.0 THz within 3 percent (arXiv 2610.15078)', Math.abs(mx / 2 / Math.PI / 1e12 / 2.0 - 1) < 0.03);
    check('phonon: fcc argon X point has a doubly degenerate transverse mode near 1.40 THz', Math.abs(X[0] - 1.404) < 0.01 && Math.abs(X[1] - X[0]) < 1e-6); }
};
