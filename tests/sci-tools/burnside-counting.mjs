// Symmetry counting against a published symmetry reduction (paper test, 2026-12-08).
// Sriphum, W. and Chomsiri, T. (2026), "Symmetry-Reduced Enumeration and Canonical Forms for Grid-Based Density
//   Clustering Under the Hyperoctahedral Group", Symmetry 18(9): 1454, doi:10.3390/sym18091454 (CC BY 4.0).
//   The paper quotes |B_d| = 2^d d! as 8, 48 and 384 for d = 2, 3, 4, and the cycle-index form of Burnside's
//   lemma, (1/|H|) sum_sigma q^(cycles). The permutation action of B_d on the m^d cells of a grid is ours; it is
//   validated here against the tool's own square-board group and the standard count 102.
import { burnside, burnsideSum, classes, cycleIndexText, square } from '../../src/lib/sci/burnside-counting.ts';

export default async (check, h) => {
  const fact = (k) => (k <= 1 ? 1 : k * fact(k - 1));
  function hyperoctahedral(d, m) {
    const cells = [];
    (function rec(k, v) { if (k === d) { cells.push(v.slice()); return; } for (let i = 0; i < m; i++) { v.push(i); rec(k + 1, v); v.pop(); } })(0, []);
    const idx = new Map(cells.map((c, i) => [c.join(','), i]));
    const orders = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
    const perms = [], names = [];
    for (const p of orders([...Array(d).keys()])) for (let s = 0; s < (1 << d); s++) {
      const move = (c) => c.map((_, j) => ((s >> j) & 1 ? m - 1 - c[p[j]] : c[p[j]]));
      perms.push(cells.map((c) => idx.get(move(c).join(','))));
      names.push('g');
    }
    return { perms, names };
  }

  // The paper's own three group orders, from the formula and from the built action.
  check('burnside: |B_d| = 2^d d! gives the published 8, 48, 384 for d = 2, 3, 4',
    [2, 3, 4].every((d, k) => 2 ** d * fact(d) === [8, 48, 384][k]));
  const B2 = hyperoctahedral(2, 3), B3 = hyperoctahedral(3, 3);
  check('burnside: the built action has order 8 on a 3x3 grid and 48 on a 3x3x3 grid', B2.perms.length === 8 && B3.perms.length === 48);

  // Validation: our B_2 must be the tool's own square-board group, and give the standard 102.
  const sq = square(3, true);
  check('burnside: our B_2 on 9 cells gives the tool’s own 102 two-colour boards',
    burnside(B2.perms, 2) === 102n && burnside(sq.perms, 2) === 102n);
  check('burnside: Burnside sum over the 8 symmetries of the 3x3 board is 816 = 102 x 8', burnsideSum(sq.perms, 2) === 816n);
  check('burnside: turns only gives 140, turns and flips 102', burnside(square(3, false).perms, 2) === 140n);

  // B_3 on 27 cells: the counts the paper's formula implies but never evaluates.
  check('burnside: B_3 on 27 cells with 2 labels gives 2852288 orbits from a sum of 136909824',
    burnside(B3.perms, 2) === 2852288n && burnsideSum(B3.perms, 2) === 136909824n);
  check('burnside: B_3 on 27 cells with 3 labels gives 158942078604 orbits', burnside(B3.perms, 3) === 158942078604n);
  check('burnside: every symmetry of a 3x3x3 grid fixes the centre cell, so every cycle-index term has an x1',
    classes(B3.perms, B3.names, 2).every((c) => c.cycles.includes(1)));
  check('burnside: the cycle index of B_3 on 27 cells',
    cycleIndexText(B3.perms) === 'Z = (1/48) (x1^27 + 9 x1^9 x2^9 + 9 x1^3 x2^12 + x1 x2^13 + 8 x1^3 x3^8 + 6 x1^3 x4^6 + 6 x1 x2 x4^6 + 8 x1 x2 x6^4)');

  // The saving is the group order times the identity's share of the Burnside sum, and never reaches the order.
  const share = Number(BigInt(2) ** 27n) / Number(burnsideSum(B3.perms, 2));
  h.rel('burnside: saving = |G| x the identity’s share of the sum', 48 * share, Number(BigInt(2) ** 27n) / Number(burnside(B3.perms, 2)), 1e-12);
  const savings = [2, 3, 4, 5, 6, 8, 10].map((q) => Number(BigInt(q) ** 9n) / Number(burnside(sq.perms, q)));
  check('burnside: the saving on a 3x3 grid stays under 8 and rises with the number of labels',
    savings.every((s) => s < 8) && savings.every((s, i) => i === 0 || s > savings[i - 1]));
  h.rel('burnside: 512/102 = 5.0196 labellings per orbit at two labels', savings[0], 512 / 102, 1e-12);
};
