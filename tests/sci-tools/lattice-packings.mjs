// Lattice packings against a published classification (paper test, 2026-12-08).
// Zhao, L., Li, Y., Gong, L. and Li, L. (2025), "The Classification of Lattices of Determinant 4 and Rank 5",
//   Axioms 14(8): 577, doi:10.3390/axioms14080577 (CC BY 4.0). Theorem 1 lists exactly five rank-5 lattices of
//   determinant 4: 2Z+Z^4, A1+A1+Z^3, A3+Z^2, D4+Z and D5. The paper prints no invariants, so the bases below
//   are ours; what is pinned is that all five have Gram determinant 4 and that the five are pairwise different.
// Closed forms used: ball volume in 5D = 8 pi^2/15, so density = pi^2/120 when the shortest vector is 1 and
//   pi^2/(15 sqrt 2) when it is sqrt 2; the ratio is exactly 4 sqrt 2.
import * as L from '../../src/lib/sci/lattice-packings.ts';

export default async (check, h) => {
  const e = (i) => { const v = [0, 0, 0, 0, 0]; v[i] = 1; return v; };
  const five = [
    { id: '2Z+Z^4', B: [[2, 0, 0, 0, 0], e(1), e(2), e(3), e(4)], units: 8, minSq: 1 },
    { id: 'A1+A1+Z^3', B: [[1, -1, 0, 0, 0], [1, 1, 0, 0, 0], e(2), e(3), e(4)], units: 6, minSq: 1 },
    { id: 'A3+Z^2', B: [[1, -1, 0, 0, 0], [0, 1, -1, 0, 0], [0, 1, 1, 0, 0], e(3), e(4)], units: 4, minSq: 1 },
    { id: 'D4+Z', B: [[1, -1, 0, 0, 0], [0, 1, -1, 0, 0], [0, 0, 1, -1, 0], [0, 0, 1, 1, 0], e(4)], units: 2, minSq: 1 },
    { id: 'D5', B: [[1, -1, 0, 0, 0], [0, 1, -1, 0, 0], [0, 0, 1, -1, 0], [0, 0, 0, 1, -1], [0, 0, 0, 1, 1]], units: 0, minSq: 2 },
  ];
  const gram = (B) => B.map((r) => B.map((s) => r.reduce((a, x, i) => a + x * s[i], 0)));
  const unitVectors = (B) => {
    let c = 0;
    const rec = (k, v) => { if (k === B.length) { if (Math.round(v.reduce((a, x) => a + x * x, 0)) === 1) c++; return; } for (let t = -2; t <= 2; t++) rec(k + 1, v.map((x, i) => x + t * B[k][i])); };
    rec(0, new Array(B.length).fill(0));
    return c;
  };
  const flat = Math.PI ** 2 / 120, d5 = Math.PI ** 2 / (15 * Math.SQRT2);

  h.near('ball volume in 5D is 8 pi^2/15', L.ballVolume(5), (8 * Math.PI ** 2) / 15, 1e-12);
  for (const f of five) {
    const info = L.analyseLattice(f.B), G = gram(f.B);
    h.near(`${f.id}: cell volume 2`, info.volume, 2, 1e-9);
    h.near(`${f.id}: Gram determinant 4`, L.det(G), 4, 1e-9);
    h.near(`${f.id}: shortest squared length ${f.minSq}`, info.minNorm ** 2, f.minSq, 1e-9);
    h.rel(`${f.id}: gramDensity agrees with analyseLattice`, L.gramDensity(G, f.minSq), info.density, 1e-12);
    h.near(`${f.id}: density ${f.minSq === 1 ? 'pi^2/120' : 'pi^2/(15 sqrt 2)'}`, info.density, f.minSq === 1 ? flat : d5, 1e-12);
    check(`${f.id}: ${f.units} vectors of squared length 1`, unitVectors(f.B) === f.units);
  }
  h.near('D5 is denser than the flat four by exactly 4 sqrt 2', d5 / flat, 4 * Math.SQRT2, 1e-12);
  check('the five unit-vector counts are all different', new Set(five.map((f) => unitVectors(f.B))).size === 5);
  // D5's kissing number is its root count, and it is the densest known lattice packing in five dimensions.
  check('D5 kissing number 40 equals its root count', L.analyseLattice(five[4].B).kissing === L.roots(L.cartan('D', 5)).length);
  const dim5 = L.highDimensions().find((r) => r.dim === 5);
  h.near('the tool’s own table gives D5 density pi^2/(15 sqrt 2)', dim5.density, d5, 1e-12);
};
