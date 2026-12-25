// Pinned headline values from recent papers (values only, see /mnt/project-files/fibub/ideas/paper-tests/fem-solver.md).
import * as F from '../../src/lib/sci/fem-solver.ts';
export default async (check) => {
  const co = { k: () => 1, c: () => 0, f: () => 0 }, dir = (n) => Array(n).fill(0).map(() => ({ kind: 'dirichlet', g: () => 0 }));
  // Fuhrer-style lower/upper bounds, arXiv 2401.04519 (2024): conforming P1 upper bound 9.66981 on its finest mesh; exact 9.6397238 lies below
  { const m = F.buildMesh(F.SHAPES.lshape.make(), { n: 32, grade: 1 }), s = F.solveEigen(F.makeSpace(m, 1), co, dir(6), 1); check('fem: L-shape P1 eigenvalue is an upper bound near the 9.66981 of arXiv 2401.04519', Math.abs(s.modes[0].lambda - 9.66981) < 0.005 && s.modes[0].lambda > 9.6397238); }
  { const m = F.buildMesh(F.SHAPES.lshape.make(), { n: 30, grade: 1 }), s = F.solveEigen(F.makeSpace(m, 2), co, dir(6), 1); check('fem: L-shape P2 eigenvalue within 2e-4 of 9.6397238', Math.abs(s.modes[0].lambda / 9.6397238 - 1) < 2e-4); }
  // perforated plate l/2a = 10, plane stress: Q9 reference crown concentration 3.0861 (arXiv 2609.35878), Kirsch 3 (arXiv 2609.10983)
  { const m = F.buildMesh(F.SHAPES.quarterhole.make(), { n: 60, grade: 1 }), sp = F.makeSpace(m, 2), s = F.solveElastic(sp, { E: 1, nu: 0.3, t: 1, planeStrain: false, bx: () => 0, by: () => 0 }, [{ kind: 'rollery' }, { kind: 'traction', tx: () => 1, ty: () => 0 }, { kind: 'free' }, { kind: 'rollerx' }, { kind: 'free' }]);
    const kt = Math.max(...s.fields.find((f) => f.name === 'sxx').values); check('fem: perforated plate crown concentration within 2 % of the 3.0861 of arXiv 2609.35878 (and above Kirsch 3)', kt > 3 && Math.abs(kt / 3.0861 - 1) < 0.02); }
};
