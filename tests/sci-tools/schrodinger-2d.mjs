// #T schrodinger-2d paper test (builder 11, 2026-12-07).
// Ben, Besteiro and Rial (2026), arXiv 2605.29362: 2D Gross-Pitaevskii ground state in V = r^2/2 with beta = 2, mass 1:
// H_min = 1.14672998984857 and mu = 1.2828 (period 2 pi / mu = 4.898). Found a bug while checking: the interaction energy
// was too small by the cell area dx^2, so the total energy was wrong for g > 0 (fixed in observables()).
// Unit circle Dirichlet eigenvalues (Pierce and Rajapakse 2026, arXiv 2603.24864): k = Bessel zeros 2.4048, 3.8317, 5.1356.
import * as S from '../../src/lib/sci/schrodinger-2d.ts';

export default async (check) => {
  const gs = (g) => {
    const sim = new S.Sim({ n: 128, L: 16, dt: 0.01, g, absorb: false });
    const p = S.potentialFn(S.defaultPot('harmonic')); sim.setPotential(p.f, false, p.wall);
    sim.groundState(0.01, 20000, 1e-13);
    return sim.observables();
  };
  const o = gs(2);
  check('gpe: H_min = 1.14672999 (Ben et al. 2026) within 2e-5 on n=128, L=16', Math.abs(o.energy - 1.14672998984857) < 2e-5);
  const mu = o.kinetic + o.potential + 2 * o.interaction;
  check('gpe: chemical potential 1.28284 (T + V + 2I) within 5e-4', Math.abs(mu - 1.282843) < 5e-4);
  check('gpe: interaction energy is the full integral (0.1363, not 0.0021)', Math.abs(o.interaction - 0.13627) < 2e-3);
  const c = 0.25, o2 = gs(2 * c * c);
  check('gpe: mass 0.25 scaled energy c^2 H = 0.0631182 (independent numpy imaginary time)', Math.abs(o2.energy * c * c - 0.0631182) < 2e-6);
  check('gpe: norm stays 1', Math.abs(o.norm - 1) < 1e-9);

  const sim = new S.Sim({ n: 128, L: 3, dt: 0.01, g: 0, absorb: false });
  const p = S.potentialFn({ ...S.defaultPot('well'), a: 1, b: 400 }); sim.setPotential(p.f, false, p.wall);
  const e = S.eigenstates(sim, 3, { maxIter: 150 });
  const k = e.energies.map((v) => Math.sqrt(2 * v));
  check('circle well R=1: k1 = 2.4048 within 1 % (staircase boundary reads low)', Math.abs(k[0] / 2.404825557695773 - 1) < 0.01 && k[0] < 2.4048);
  check('circle well R=1: k2 = k3 = 3.8317 within 1 %', Math.abs(k[1] / 3.831705970207512 - 1) < 0.01 && Math.abs(k[2] / 3.831705970207512 - 1) < 0.01);
};
