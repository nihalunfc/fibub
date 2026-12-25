// #T1602 Phyllotaxis spirals (src/lib/sci/phyllotaxis.ts). Reference values are closed forms, not decimals:
// the golden angle is 360/phi^2 = 180(3 - sqrt 5) exactly; the Lucas angle is 360/(phi + 2); and at the golden
// angle the sideways offset of node F_j is exactly (-1)^(j+1) phi^-(j+1) for the Fibonacci numbers 1, 2, 3, 5,
// 8, 13, 21, so it shrinks by a factor of phi at every Fibonacci step and alternates in sign.
// On the unrolled (cylindrical) lattice, with circumference 1 and rise ln(R)/(2 pi) per node, the visible spiral
// pair changes where two nodes on the SAME side are equally far: s^2 = (off_m1^2 - off_m2^2)/(m2^2 - m1^2),
// so R = exp(2 pi s) is a closed form too. Published values: Barabe and Lacroix (2022), Symmetry 14(2) 184,
// doi:10.3390/sym14020184 (CC BY 4.0 per Crossref), whose equation (1) is A = 1/(2 ln R).
// Added with /blog/discoveries/phyllotaxis-plastochron-ratio-from-apical-area-ratio/.
import { PHI, GOLDEN_ANGLE, LUCAS_ANGLE, turnOffset, cfFloat, convergents, rationalSpokes, parastichies, packing, fibs, vogel } from '../../src/lib/sci/phyllotaxis.ts';

export default async (check, h) => {
  // ---- the two angles, as closed forms
  h.rel('phyllotaxis: the golden angle is 360/phi^2', GOLDEN_ANGLE, 360 / (PHI * PHI), 1e-15);
  h.rel('phyllotaxis: and equals 180 (3 - sqrt 5)', GOLDEN_ANGLE, 180 * (3 - Math.sqrt(5)), 1e-14);
  h.rel('phyllotaxis: the Lucas angle is 360/(phi + 2)', LUCAS_ANGLE, 360 / (PHI + 2), 1e-15);
  h.rel('phyllotaxis: phi satisfies phi^2 = phi + 1', PHI * PHI, PHI + 1, 1e-15);

  // ---- turnOffset at the Fibonacci nodes: exactly (-1)^(j+1) phi^-(j+1)
  const F = [1, 2, 3, 5, 8, 13, 21];
  F.forEach((m, j) => h.rel(`phyllotaxis: the offset ${m} nodes along is (-1)^${j} phi^-${j + 2}`,
    turnOffset(m, GOLDEN_ANGLE), (j % 2 === 0 ? 1 : -1) * PHI ** -(j + 2), 1e-12));
  check('phyllotaxis: the Fibonacci offsets alternate in sign, which is why the two spiral families run opposite ways',
    F.every((m, j) => Math.sign(turnOffset(m, GOLDEN_ANGLE)) === (j % 2 === 0 ? 1 : -1)));
  h.near('phyllotaxis: a whole turn has no offset', turnOffset(4, 90), 0, 1e-15);

  // ---- the continued fraction and its convergents are the Fibonacci fractions
  const cf = cfFloat(GOLDEN_ANGLE / 360, 10);
  check('phyllotaxis: the golden angle in turns is [0; 2, 1, 1, 1, ...]', cf[0] === 0 && cf[1] === 2 && cf.slice(2).every((t) => t === 1) && cf.length === 10);
  const cv = convergents(cf).map((c) => `${c.p}/${c.q}`);
  check('phyllotaxis: its convergents are the Fibonacci fractions', ['0/1', '1/2', '1/3', '2/5', '3/8', '5/13', '8/21', '13/34', '21/55', '34/89'].every((s, i) => cv[i] === s));
  const FB = fibs(100);
  check('phyllotaxis: every convergent denominator is a Fibonacci number', convergents(cf).slice(1).every((c) => FB.includes(c.q)));

  // ---- rational angles make spokes; the true golden angle never does
  const sp = rationalSpokes(137.5);
  check('phyllotaxis: the rounded 137.5 degrees is 55/144 of a turn, so 144 spokes', sp && sp.p === 55 && sp.q === 144);
  check('phyllotaxis: the true golden angle makes no spokes up to 400', rationalSpokes(GOLDEN_ANGLE) === null);
  check('phyllotaxis: 144 degrees is two fifths of a turn, so 5 spokes', rationalSpokes(144).q === 5 && rationalSpokes(180).q === 2 && rationalSpokes(360).q === 1);

  // ---- the band edges of the visible spiral pair, in closed form, and the pair itself
  const rise = (R) => Math.log(R) / (2 * Math.PI);
  const switchR = (m1, m2) => { const o1 = turnOffset(m1, GOLDEN_ANGLE), o2 = turnOffset(m2, GOLDEN_ANGLE); return Math.exp(2 * Math.PI * Math.sqrt((o1 * o1 - o2 * o2) / (m2 * m2 - m1 * m1))); };
  const pair = (alpha, s, M = 60) => {
    let a = 0, b = 0, da = Infinity, db = Infinity;
    for (let m = 1; m <= M; m++) { const o = turnOffset(m, alpha), d = Math.hypot(o, m * s); if (o > 1e-12) { if (d < da) { da = d; a = m; } } else if (o < -1e-12) { if (d < db) { db = d; b = m; } } }
    return [Math.min(a, b), Math.max(a, b)].join(',');
  };
  h.rel('phyllotaxis: node 13 overtakes node 5 at R = 1.04460', switchR(5, 13), 1.04460, 1e-5);
  h.rel('phyllotaxis: node 8 overtakes node 3 at R = 1.12102', switchR(3, 8), 1.12102, 1e-5);
  h.rel('phyllotaxis: node 21 overtakes node 8 at R = 1.01681', switchR(8, 21), 1.01681, 1e-5);
  check('phyllotaxis: the published Picea ratio 1.06 gives the pair (5,8), not (8,13)', pair(GOLDEN_ANGLE, rise(1.06)) === '5,8');
  check('phyllotaxis: the plastochron ratio recomputed from A = 15.3 gives the pair (8,13)', pair(GOLDEN_ANGLE, rise(Math.exp(1 / (2 * 15.3)))) === '8,13');
  check('phyllotaxis: reading that area as 1.53 instead gives the pair (2,3)', pair(GOLDEN_ANGLE, rise(Math.exp(1 / (2 * 1.53)))) === '2,3');
  // The paper's own equation (1), both ways.
  h.rel('phyllotaxis: A = 15.3 implies a plastochron ratio of 1.0332', Math.exp(1 / (2 * 15.3)), 1.0332, 1e-4);
  h.rel('phyllotaxis: a plastochron ratio of 1.4 implies A = 1.4860', 1 / (2 * Math.log(1.4)), 1.4860, 1e-4);
  check('phyllotaxis: 1.0332 is inside the paper\'s own quoted range 1.012 to 1.046 and 1.4 is not',
    Math.exp(1 / (2 * 15.3)) > 1.012 && Math.exp(1 / (2 * 15.3)) < 1.046 && !(1.4 < 1.046));

  // ---- the flat (Vogel) model: the counts and the packing claim
  const p600 = parastichies(600, GOLDEN_ANGLE);
  check('phyllotaxis: 600 seeds at the golden angle show 34 and 55 spirals', Math.min(p600.a, p600.b) === 34 && Math.max(p600.a, p600.b) === 55);
  const gold = packing(600, GOLDEN_ANGLE).fraction;
  check(`phyllotaxis: the golden angle packs better than 137.0 or 138.0 degrees (${(100 * gold).toFixed(1)} % of hexagonal)`,
    gold > packing(600, 137).fraction && gold > packing(600, 138).fraction && gold > 0.7 && gold <= 1);
  h.rel('phyllotaxis: that packing fraction is 0.7738 at 600 seeds', gold, 0.7738, 2e-3);
  // Vogel's model itself: seed n sits at radius sqrt(n).
  const s = vogel(50, GOLDEN_ANGLE, 1);
  h.rel('phyllotaxis: Vogel seed 49 sits at radius sqrt 49 = 7', Math.hypot(s.x[49], s.y[49]), 7, 1e-12);
  h.near('phyllotaxis: seed 0 sits at the centre', Math.hypot(s.x[0], s.y[0]), 0, 1e-15);
};
