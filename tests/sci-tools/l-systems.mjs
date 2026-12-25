// #T1809 l-systems: the dimension side of the tool, pinned to closed forms and to
// src/blog/discoveries/reverse-l-system-design-radii-check-two-numbers-do-not.md (Li 2026, Fractal Fract. 10(1): 9).
// (String growth, segment counts and the drawing are pinned in tests/eqviz2/l-systems.mjs.)
import { parseRules, expand, predictLengths, dimensionEstimate } from '../../src/lib/sci/l-systems.ts';

const L2 = Math.log(2), L3 = Math.log(3), L4 = Math.log(4);
const SYS = [
  { id: 'Cantor set', axiom: 'F', rules: 'F -> FfF\nf -> fff', angle: 0, draw: 'F', skip: 'f', exact: L2 / L3, N: 2 },
  { id: 'Koch curve', axiom: 'F', rules: 'F -> F+F--F+F', angle: 60, draw: 'F', skip: '', exact: L4 / L3, N: 4 },
  { id: 'Sierpinski arrowhead', axiom: 'A', rules: 'A -> B-A-B\nB -> A+B+A', angle: 60, draw: 'AB', skip: '', exact: L3 / L2, N: 3 },
  { id: 'quadratic Koch island', axiom: 'F+F+F+F', rules: 'F -> F+F-F-FF+F+F-F', angle: 90, draw: 'F', skip: '', exact: 1.5, N: 8 },
];

export default async (check, h) => {
  for (const s of SYS) {
    const { rules, error } = parseRules(s.rules);
    check(`l-systems: ${s.id} rules parse`, !error);
    const d5 = dimensionEstimate(s.axiom, rules, 5, s.angle, 0, s.draw, s.skip);
    check(`l-systems: ${s.id} gives a dimension estimate at five steps`, !!d5);
    h.near(`l-systems: ${s.id} segment growth N is exactly ${s.N}`, d5.N, s.N, 1e-9);
    // The estimate is a measurement from a finite drawing, so it approaches the exact value from below.
    check(`l-systems: ${s.id} estimate is below the exact dimension`, d5.D <= s.exact + 1e-12);
    h.rel(`l-systems: ${s.id} estimate is within 0.06 per cent of ${s.exact}`, d5.D, s.exact, 6e-4);
    const d3 = dimensionEstimate(s.axiom, rules, 3, s.angle, 0, s.draw, s.skip);
    check(`l-systems: ${s.id} estimate improves from three steps to five`, Math.abs(d5.D - s.exact) < Math.abs(d3.D - s.exact));
  }
  // The quadratic Koch island hits 3/2 exactly: 8 segments at scale 4, so ln8/ln4 = 3/2.
  h.near('l-systems: ln 8 / ln 4 = 3/2 exactly', Math.log(8) / Math.log(4), 1.5, 1e-15);

  // The paper's inverse-design equation r = n^(-1/D) at the target D = 1.5, as closed forms.
  const rOf = (n, D) => Math.pow(n, -1 / D), DOf = (n, r) => Math.log(n) / Math.log(1 / r);
  h.near('reverse design: two branches at D = 1.5 need r = 2^(-2/3)', rOf(2, 1.5), Math.pow(2, -2 / 3), 1e-15);
  h.near('reverse design: three branches at D = 1.5 need r = 3^(-2/3)', rOf(3, 1.5), Math.pow(3, -2 / 3), 1e-15);
  h.near('reverse design: four branches at D = 1.5 need r = 4^(-2/3)', rOf(4, 1.5), Math.pow(4, -2 / 3), 1e-15);
  // The paper's Section 5 value 0.4629 for four branches is the ratio for D = 1.8, not 1.5.
  h.near('reverse design: 0.4629 with four branches gives D = 1.79981, not 1.5', DOf(4, 0.4629), 1.7998114175022468, 1e-12);
  h.near('reverse design: 4^(-1/1.8) = 0.4629374', rOf(4, 1.8), 0.4629373561436452, 1e-15);
  // The sensitivity direction is forced: D rises with r. The printed 1.543 needs r below 0.5, not above.
  h.near('reverse design: three branches at r = 0.5 give ln3/ln2', DOf(3, 0.5), L3 / L2, 1e-15);
  check('reverse design: raising r from 0.50 to 0.51 raises the dimension', DOf(3, 0.51) > DOf(3, 0.5));
  h.near('reverse design: r = 0.51 with three branches gives 1.6315752', DOf(3, 0.51), 1.6315752215459836, 1e-12);
  check('reverse design: the printed 1.543 needs a ratio below 0.5', DOf(3, 0.4906631) < DOf(3, 0.5) && Math.abs(DOf(3, 0.4906631) - 1.543) < 1e-5);

  // The branching template's counts: 3^d branches, (3^(d+1) - 1)/2 elements in all, so 81 and 121 at depth 4.
  const { rules: BR, error: brErr } = parseRules('F -> F[-F][+F]');
  check('l-systems: the branching template parses', !brErr);
  const fAt = (d) => (expand('F', BR, d, 1).s.match(/F/g) || []).length;
  check('l-systems: the branching template has 3^d F symbols for d = 0..4', [0, 1, 2, 3, 4].every((d) => fAt(d) === 3 ** d));
  check('l-systems: depth 4 gives 81 branches and 121 elements in all', fAt(4) === 81 && [0, 1, 2, 3, 4].reduce((a, d) => a + 3 ** d, 0) === 121);
  check('l-systems: predicted string lengths are 1, 9, 33, 105, 321, 969', predictLengths('F', BR, 5).join(',') === '1,9,33,105,321,969');
};
