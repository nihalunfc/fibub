// SAT Math · Geometry and trigonometry · area, volume and scale. Original (fibub).
import { int, choose, shuffleOpts, fmt, steps } from './_util.js';
const F = { section: 'math', domain: 'geometry' };

export default {
  topic: 'area-volume',
  gens: [
    { id: 'sat-av-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'rectangle and triangle', facets: F, format: 'numeric',
      make(r) {
        const b = int(r, 3, 20), h = int(r, 2, 16), tri = r() < 0.5;
        return { q: `<p>A ${tri ? 'triangle' : 'rectangle'} has a base of ${b} centimetres and a height of ${h} centimetres. What is its area, in square centimetres?</p>`, answer: tri ? (b * h) / 2 : b * h, tol: 0, b, h, tri,
          sol: steps(tri ? `Triangle: half of base × height = ½ × ${b} × ${h} = <b>${fmt((b * h) / 2)}</b>.` : `Rectangle: base × height = ${b} × ${h} = <b>${b * h}</b>.`) };
      },
      verify: (p) => (p.tri ? (p.b * p.h) / 2 : p.b * p.h) },
    { id: 'sat-av-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'box volume', facets: F, format: 'numeric',
      make(r) {
        const l = int(r, 2, 15), w = int(r, 2, 12), h = int(r, 2, 10), V = l * w * h, ask = choose(r, ['V', 'h']);
        return { q: ask === 'V' ? `<p>A box is ${l} inches long, ${w} inches wide and ${h} inches tall. What is its volume, in cubic inches?</p>` : `<p>A box with a volume of ${V} cubic inches is ${l} inches long and ${w} inches wide. How tall is it, in inches?</p>`, answer: ask === 'V' ? V : h, tol: 0, l, w, h, ask, V,
          sol: ask === 'V' ? steps(`Volume = length × width × height = ${l} × ${w} × ${h} = <b>${V}</b>.`) : steps(`${l} × ${w} × <i>h</i> = ${V}, so ${l * w}<i>h</i> = ${V}.`, `<i>h</i> = ${V} ÷ ${l * w} = <b>${h}</b>.`) };
      },
      verify: (p) => (p.ask === 'V' ? p.l * p.w * p.h : p.V / (p.l * p.w)) },
    { id: 'sat-av-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'cylinder in terms of pi', facets: F, format: 'numeric',
      make(r) {
        const rad = int(r, 2, 9), h = int(r, 2, 12);
        return { q: `<p>A cylinder has a radius of ${rad} and a height of ${h}. Its volume is <i>k</i>π. What is the value of <i>k</i>?</p>`, answer: rad * rad * h, tol: 0, rad, h,
          sol: steps(`Volume of a cylinder: π<i>r</i><sup>2</sup><i>h</i> (the area of the circle times the height).`, `π × ${rad}<sup>2</sup> × ${h} = ${rad * rad * h}π, so <i>k</i> = <b>${rad * rad * h}</b>.`), trap: `Using the diameter, or forgetting to square the radius (${rad * h}).` };
      },
      verify: (p) => p.rad ** 2 * p.h },
    { id: 'sat-av-g04', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'scale factor', facets: F, format: 'single',
      make(r) {
        const k = choose(r, [2, 3, 4, 5]), what = choose(r, ['area', 'volume']);
        const f = what === 'area' ? k * k : k ** 3;
        const o = shuffleOpts(r, `${f} times`, [`${k} times`, `${what === 'area' ? k ** 3 : k * k} times`, `${2 * k} times`, `${k + 1} times`, `${k ** 4} times`]);
        return { q: `<p>Every length of a ${what === 'area' ? 'rectangle' : 'cube'} is multiplied by ${k}. The ${what} of the new shape is how many times the ${what} of the original?</p>`, ...o,
          sol: `<p>Lengths scale by ${k}. Area has two lengths multiplied, so it scales by ${k}<sup>2</sup>; volume has three, so ${k}<sup>3</sup>. Here: <b>${f} times</b>.</p>`, trap: `Answering ${k}: only lengths scale by ${k}.` };
      } },
    { id: 'sat-av-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'sphere and cone', facets: F, format: 'numeric',
      make(r) {
        const rad = choose(r, [3, 6, 9, 12]), h = choose(r, [2, 4, 5, 7, 10]), cone = r() < 0.5;
        const k = cone ? (rad * rad * h) / 3 : (4 * rad ** 3) / 3;
        return { q: `<p>${cone ? `A cone has a base radius of ${rad} and a height of ${h}` : `A sphere has a radius of ${rad}`}. Its volume is <i>k</i>π. What is <i>k</i>? (Volume of a ${cone ? 'cone = ⅓π<i>r</i><sup>2</sup><i>h</i>' : 'sphere = (4/3)π<i>r</i><sup>3</sup>'}; the SAT gives these formulas.)</p>`, answer: k, tol: 0, rad, h, cone,
          sol: cone ? steps(`⅓ × ${rad}<sup>2</sup> × ${h} = ⅓ × ${rad * rad * h} = <b>${fmt(k)}</b>.`) : steps(`(4/3) × ${rad}<sup>3</sup> = (4/3) × ${rad ** 3} = <b>${fmt(k)}</b>.`) };
      },
      verify: (p) => (p.cone ? (p.rad ** 2 * p.h) / 3 : (4 * p.rad ** 3) / 3) },
  ],
  items: [
    { id: 'sat-av-001', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'composite area', facets: F,
      q: '<p>A rectangular garden is 20 metres by 12 metres. A square patio 5 metres on each side is built inside it. What area of the garden, in square metres, is not covered by the patio?</p>', answer: 215, tol: 0,
      sol: '<p>Whole garden: 20 × 12 = 240. Patio: 5 × 5 = 25. Left: 240 − 25 = <b>215</b> m<sup>2</sup>.</p>' },
    { id: 'sat-av-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'cylinder', facets: F,
      q: '<p>A cylindrical can has a radius of 3 centimetres and a height of 10 centimetres. What is the volume of the can, in cubic centimetres?</p>',
      options: ['30&pi;', '60&pi;', '90&pi;', '300&pi;'], answer: 2,
      sol: '<p>Volume = &pi;<i>r</i><sup>2</sup><i>h</i> = &pi;(3)<sup>2</sup>(10) = <b>90&pi;</b> cm<sup>3</sup>. Forgetting to square the radius gives 30&pi;, and doubling it (60&pi;) is the surface-style slip of using 2<i>r</i>.</p>',
      trap: 'Using r instead of r squared.' },
    { id: 'sat-av-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'rectangular prism', facets: F,
      q: '<p>A rectangular storage box has a base that is 4 metres by 5 metres. Its volume is 240 cubic metres. What is the height of the box, in metres?</p>',
      options: ['6', '12', '24', '8'], answer: 1,
      sol: '<p>Volume = length × width × height, so 240 = 4 × 5 × <i>h</i> = 20<i>h</i> and <i>h</i> = <b>12</b> m. The value 6 is 240/(4 × 10) and 24 forgets to divide by the width.</p>' },
    { id: 'sat-av-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'cone', facets: F,
      q: '<p>A cone has a volume of 36&pi; cubic inches and a base radius of 3 inches. What is the height of the cone, in inches?</p>',
      options: ['4', '36', '6', '12'], answer: 3,
      sol: '<p>Volume of a cone = (1/3)&pi;<i>r</i><sup>2</sup><i>h</i>. So 36&pi; = (1/3)&pi;(9)<i>h</i> = 3&pi;<i>h</i>, giving <i>h</i> = <b>12</b>. Using the cylinder formula (no 1/3) gives 4, and 6 comes from ignoring the 1/3 and the 9.</p>',
      trap: 'Using the cylinder formula for a cone.' },
    { id: 'sat-av-005', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'pouring', facets: F,
      q: '<p>A cylindrical tank has a radius of 2 metres and holds water to a depth of 3 metres. All of the water is poured into an empty rectangular tank whose base measures 4 metres by 3 metres. What is the depth of the water in the rectangular tank, in metres? (Round to the nearest hundredth.)</p>', answer: 3.14, tol: 0.01, calc: () => 12 * Math.PI / 12,
      sol: '<p>Water volume = &pi;(2)<sup>2</sup>(3) = 12&pi; m<sup>3</sup>. In the rectangular tank, volume = 12 × depth, so depth = 12&pi;/12 = &pi; ≈ <b>3.14</b> m.</p>',
      trap: 'Leaving out pi.' },
    { id: 'sat-av-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'similar solids', facets: F,
      q: '<p>Two cardboard boxes are similar rectangular boxes. Every length of the larger box is 3 times the corresponding length of the smaller box. The smaller box has a total surface area of 50 square inches. What is the total surface area of the larger box, in square inches?</p>',
      options: ['450', '150', '1,350', '900'], answer: 0,
      sol: '<p>Areas scale with the square of the length factor: 3<sup>2</sup> = 9. So the area is 50 × 9 = <b>450</b>. Multiplying by 3 gives 150, and the factor 27 (1,350) is for volume.</p>',
      trap: 'Using the length factor for area.' },
    { id: 'sat-av-007', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'composite solid', facets: F,
      q: '<p>A grain silo is a cylinder of radius 4 metres and height 10 metres with a solid hemisphere on top (also of radius 4 metres). Its total volume can be written as <i>k</i>&pi; cubic metres. What is the value of <i>k</i>? (Round to the nearest hundredth.)</p>', answer: 202.67, tol: 0.01, calc: () => 160 + 128 / 3,
      sol: '<p>Cylinder: &pi;(4)<sup>2</sup>(10) = 160&pi;. Hemisphere: (1/2)(4/3)&pi;(4)<sup>3</sup> = (2/3)&pi;(64) = 128&pi;/3 ≈ 42.67&pi;. Total = 160&pi; + 42.67&pi; = 202.67&pi;, so <i>k</i> ≈ <b>202.67</b> (exactly 608/3).</p>',
      trap: 'Using the full sphere volume instead of half.' },
    { id: 'sat-av-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'displacement', facets: F,
      q: '<p>A fish tank has a rectangular base 60 centimetres by 30 centimetres. Six identical rocks are placed in the tank and fully submerged. The water level rises by 2 centimetres and none spills. What is the volume of one rock, in cubic centimetres?</p>',
      options: ['3,600', '100', '600', '7,200'], answer: 2,
      sol: '<p>The rise in water volume equals the volume of the rocks: 60 × 30 × 2 = 3,600 cm<sup>3</sup> for all six rocks. One rock: 3,600/6 = <b>600</b> cm<sup>3</sup>. The 3,600 is all six rocks together.</p>',
      trap: 'Giving the volume of all six rocks.' },
    { id: 'sat-av-009', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'cone to cylinder', facets: F,
      q: '<p>A conical paper cup is held with its point down. It has a radius of 6 centimetres across the top and a height of 12 centimetres. It is filled with water to half of its height (a depth of 6 centimetres). All of that water is poured into an empty cylindrical glass with a radius of 3 centimetres. How deep is the water in the glass, in centimetres?</p>', answer: 2, tol: 0, calc: () => (1 / 3 * 9 * 6) / 9,
      sol: '<p>At half the height, the water\'s surface has half the radius: 3 cm. Water volume = (1/3)&pi;(3)<sup>2</sup>(6) = 18&pi; cm<sup>3</sup>. In the glass, &pi;(3)<sup>2</sup><i>h</i> = 18&pi;, so <i>h</i> = <b>2</b> cm. Using the full cup radius 6 for the water cone would give 8 times too much.</p>',
      trap: 'Using radius 6 for the water, which treats half the depth as half the volume.' },
  ],
};
