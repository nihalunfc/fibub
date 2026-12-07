// SAT Math · Geometry and trigonometry · lines, angles, triangles and similarity. Original (fibub).
import { int, choose, shuffleOpts, fmt, steps } from './_util.js';
const F = { section: 'math', domain: 'geometry' };

export default {
  topic: 'lines-angles-triangles',
  gens: [
    { id: 'sat-lt-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'angle sum', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 20, 90), b = int(r, 20, 160 - a);
        return { q: `<p>Two angles of a triangle measure ${a}° and ${b}°. What is the measure, in degrees, of the third angle?</p>`, answer: 180 - a - b, tol: 0, a, b,
          sol: steps(`The angles of a triangle add to 180°.`, `180 − ${a} − ${b} = <b>${180 - a - b}</b>°.`) };
      },
      verify: (p) => 180 - p.a - p.b },
    { id: 'sat-lt-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'parallel lines', facets: F, format: 'numeric',
      make(r) {
        const x = int(r, 25, 155), kind = choose(r, ['alternate', 'same-side']);
        const ans = kind === 'alternate' ? x : 180 - x;
        return { q: `<p>Two parallel lines are cut by a transversal. One of the angles formed measures ${x}°. ${kind === 'alternate' ? 'What is the measure of the alternate interior angle on the other parallel line?' : 'What is the measure of the interior angle on the same side of the transversal, on the other parallel line?'}</p>`, answer: ans, tol: 0, x, kind,
          sol: steps(kind === 'alternate' ? `Alternate interior angles are equal when the lines are parallel: <b>${x}</b>°.` : `Same-side interior angles add to 180° when the lines are parallel: 180 − ${x} = <b>${180 - x}</b>°.`) };
      },
      verify: (p) => (p.kind === 'alternate' ? p.x : 180 - p.x) },
    { id: 'sat-lt-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'similar triangles', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 2, 12), b = int(r, 3, 15), k = choose(r, [1.5, 2, 2.5, 3, 4]);
        return { q: `<p>Triangle <i>ABC</i> is similar to triangle <i>DEF</i>, with <i>A</i> matching <i>D</i>, <i>B</i> matching <i>E</i> and <i>C</i> matching <i>F</i>. <i>AB</i> = ${a}, <i>BC</i> = ${b} and <i>DE</i> = ${fmt(a * k)}. What is <i>EF</i>?</p>`, answer: b * k, tol: 0.001, a, b, de: a * k,
          sol: steps(`Similar triangles have sides in the same ratio. Scale factor: <i>DE</i>/<i>AB</i> = ${fmt(a * k)}/${a} = ${fmt(k)}.`, `<i>EF</i> = ${fmt(k)} × <i>BC</i> = ${fmt(k)} × ${b} = <b>${fmt(b * k)}</b>.`) };
      },
      verify: (p) => (p.b * p.de) / p.a },
    { id: 'sat-lt-g04', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'Pythagoras', facets: F, format: 'numeric',
      make(r) {
        const m = choose(r, [1, 1, 2, 3]), [a, b, c] = choose(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]]).map((x) => x * m);
        const ask = choose(r, ['c', 'b']);
        return { q: ask === 'c' ? `<p>A right triangle has legs of length ${a} and ${b}. What is the length of the hypotenuse?</p>` : `<p>A right triangle has a hypotenuse of length ${c} and one leg of length ${a}. What is the length of the other leg?</p>`, answer: ask === 'c' ? c : b, tol: 0, a, b, c, ask,
          sol: ask === 'c' ? steps(`<i>c</i><sup>2</sup> = ${a}<sup>2</sup> + ${b}<sup>2</sup> = ${a * a} + ${b * b} = ${c * c}.`, `<i>c</i> = √${c * c} = <b>${c}</b>.`) : steps(`${a}<sup>2</sup> + <i>b</i><sup>2</sup> = ${c}<sup>2</sup>, so <i>b</i><sup>2</sup> = ${c * c} − ${a * a} = ${b * b}.`, `<i>b</i> = <b>${b}</b>.`) };
      },
      verify: (p) => (p.ask === 'c' ? Math.hypot(p.a, p.b) : Math.sqrt(p.c ** 2 - p.a ** 2)) },
    { id: 'sat-lt-g05', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'isosceles', facets: F, format: 'single',
      make(r) {
        const top = int(r, 10, 80) * 2;
        const base = (180 - top) / 2;
        const o = shuffleOpts(r, `${base}°`, [`${top}°`, `${180 - top}°`, `${base + 10}°`, `${base + 20}°`, `${base - 5}°`]);
        return { q: `<p>In an isosceles triangle, the angle between the two equal sides measures ${top}°. What is the measure of each of the other two angles?</p>`, ...o,
          sol: steps(`The two base angles are equal and the three angles add to 180°.`, `Each base angle: (180 − ${top}) ÷ 2 = <b>${base}°</b>.`), trap: `Giving 180 − ${top} = ${180 - top}, the total of the two base angles.` };
      } },
  ],
  items: [
    { id: 'sat-lt-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'vertical angles', facets: F,
      q: '<p>Two lines intersect. One of the four angles formed measures (3<i>x</i> + 10)° and the angle directly opposite it measures (5<i>x</i> − 30)°. What is the value of <i>x</i>?</p>',
      options: ['20', '25', '10', '40'], answer: 0,
      sol: '<p>Vertical (opposite) angles are equal: 3<i>x</i> + 10 = 5<i>x</i> − 30, so 40 = 2<i>x</i> and <i>x</i> = <b>20</b>. Each angle is 70°.</p>' },
    { id: 'sat-lt-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'angle sum', facets: F,
      q: '<p>The three angles of a triangle measure 2<i>x</i>°, 3<i>x</i>° and 4<i>x</i>°. What is the measure, in degrees, of the largest angle?</p>',
      options: ['20', '60', '80', '40'], answer: 2,
      sol: '<p>The angles add to 180°: 9<i>x</i> = 180, so <i>x</i> = 20. The largest angle is 4<i>x</i> = <b>80</b>°. The value 20 is <i>x</i> itself, and 60 and 40 are the other angles.</p>' },
    { id: 'sat-lt-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'parallel lines', facets: F,
      q: '<p>Two parallel lines are cut by a transversal. A pair of alternate interior angles measure (3<i>x</i> + 10)° and (5<i>x</i> − 30)°. What is the measure, in degrees, of each of these angles?</p>', answer: 70, tol: 0, calc: () => 3 * 20 + 10,
      sol: '<p>Alternate interior angles are equal: 3<i>x</i> + 10 = 5<i>x</i> − 30, so 40 = 2<i>x</i> and <i>x</i> = 20. Each angle is 3(20) + 10 = <b>70</b>°. Check: 5(20) − 30 = 70.</p>',
      trap: 'Answering x (20).' },
    { id: 'sat-lt-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'similar triangles', facets: F,
      q: '<p>A person 1.8 metres tall casts a shadow 2.4 metres long. At the same time, a tree casts a shadow 14 metres long. How tall is the tree, in metres?</p>',
      options: ['7.8', '10.5', '18.7', '12'], answer: 1,
      sol: '<p>The sun makes similar triangles, so height/shadow is the same: 1.8/2.4 = <i>h</i>/14. Then <i>h</i> = 14 × 0.75 = <b>10.5</b> m. The 7.8 comes from adding 2.4 and subtracting, and 18.7 is 14 / 0.75.</p>',
      trap: 'Dividing by 0.75 instead of multiplying.' },
    { id: 'sat-lt-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'exterior angle', facets: F,
      q: '<p>In triangle <i>ABC</i>, the exterior angle at vertex <i>C</i> measures 128°. The interior angles at <i>A</i> and <i>B</i> are in the ratio 3 to 5. What is the measure, in degrees, of angle <i>B</i>?</p>',
      options: ['48', '52', '75', '80'], answer: 3,
      sol: '<p>An exterior angle equals the sum of the two remote interior angles: <i>A</i> + <i>B</i> = 128°. With the ratio 3 : 5, there are 8 parts of 16° each, so <i>A</i> = 48° and <i>B</i> = <b>80</b>°. The 48 is angle <i>A</i>, and 52 is the interior angle at <i>C</i>.</p>',
      trap: 'Giving angle A or the interior angle at C.' },
    { id: 'sat-lt-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'parallel line in a triangle', facets: F,
      q: '<p>In triangle <i>PQR</i>, point <i>S</i> lies on <i>PQ</i> and point <i>T</i> lies on <i>PR</i>, with <i>ST</i> parallel to <i>QR</i>. <i>PS</i> = 4, <i>SQ</i> = 6 and <i>ST</i> = 5. What is the length of <i>QR</i>?</p>',
      options: ['12.5', '7.5', '8', '10'], answer: 0,
      sol: '<p>Triangles <i>PST</i> and <i>PQR</i> are similar, with <i>PQ</i> = 4 + 6 = 10. So <i>QR</i>/<i>ST</i> = <i>PQ</i>/<i>PS</i> = 10/4, and <i>QR</i> = 5 × 2.5 = <b>12.5</b>. Using the ratio 4 : 6 (the wrong parts) gives 7.5.</p>',
      trap: 'Using PS : SQ instead of PQ : PS.' },
    { id: 'sat-lt-007', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'ladder', facets: F,
      q: '<p>A 13-foot ladder leans against a vertical wall with its foot on level ground 5 feet from the wall. The top of the ladder slips down the wall by 1 foot, and the ladder stays the same length. How many feet farther from the wall is the foot of the ladder now? (Round to the nearest hundredth.)</p>', answer: 1.93, tol: 0.01, calc: () => Math.sqrt(48) - 5,
      sol: '<p>First the top is at &radic;(13<sup>2</sup> − 5<sup>2</sup>) = 12 ft. After slipping it is at 11 ft, so the foot is at &radic;(13<sup>2</sup> − 11<sup>2</sup>) = &radic;48 ≈ 6.93 ft from the wall. The foot moved 6.93 − 5 ≈ <b>1.93</b> ft. It is not 1 ft, because the relationship between the two distances is not linear.</p>',
      trap: 'Assuming the foot moves 1 foot too.' },
    { id: 'sat-lt-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'triangle inequality', facets: F,
      q: '<p>Two sides of a triangle have lengths 7 and 12. The third side has an integer length. How many different integer lengths are possible for the third side?</p>',
      options: ['12', '14', '13', '18'], answer: 2,
      sol: '<p>The third side <i>x</i> must be longer than the difference of the sides and shorter than the sum: 12 − 7 &lt; <i>x</i> &lt; 12 + 7, so 5 &lt; <i>x</i> &lt; 19. The integers are 6 through 18, which is <b>13</b> values. Including 5 or 19 (a flat triangle) would add extra, and 12 would miscount.</p>',
      trap: 'Including the end values 5 and 19.' },
    { id: 'sat-lt-009', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'altitude on hypotenuse', facets: F,
      q: '<p>In right triangle <i>ABC</i>, the right angle is at <i>B</i>. The altitude from <i>B</i> meets the hypotenuse <i>AC</i> at point <i>D</i>, with <i>AD</i> = 4 and <i>DC</i> = 9. What is the area of triangle <i>ABC</i>?</p>', answer: 39, tol: 0, calc: () => 0.5 * 13 * Math.sqrt(4 * 9),
      sol: '<p>The altitude to the hypotenuse of a right triangle is the geometric mean of the two parts: <i>BD</i><sup>2</sup> = <i>AD</i> × <i>DC</i> = 36, so <i>BD</i> = 6. The hypotenuse is <i>AC</i> = 4 + 9 = 13. Area = (1/2)(13)(6) = <b>39</b>. Check: <i>AB</i> = &radic;(16 + 36) and <i>BC</i> = &radic;(81 + 36); their product over 2 also gives 39.</p>',
      trap: 'Using 4 and 9 as the legs and getting area 18.' },
    { id: 'sat-lt-010', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "isosceles", facets: F,
      q: "<p>In an isosceles triangle, the angle between the two equal sides measures 40°. What is the measure of each of the other two angles?</p>",
      options: ["40°","70°","100°","140°"], answer: 1,
      sol: "<p>The angles of a triangle add to 180°. The other two angles are equal, so each is (180° − 40°)/2 = <b>70°</b>. The value 100° comes from subtracting 80° rather than 40°, and 140° is the supplement of 40°.</p>",
      trap: "Assuming the base angles equal the vertex angle." },
    { id: 'sat-lt-011', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "regular polygon", facets: F,
      q: "<p>Each interior angle of a regular polygon measures 150°. How many sides does the polygon have?</p>",
      options: ["10","15","8","12"], answer: 3,
      sol: "<p>Each exterior angle is 180° − 150° = 30°, and the exterior angles of any polygon add to 360°. So the number of sides is 360/30 = <b>12</b>. Check with the interior-angle formula: (12 − 2)(180°)/12 = 150°.</p>",
      trap: "Dividing 360 by the interior angle (which does not give a whole number here)." },
    { id: 'sat-lt-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "similar triangles", facets: F,
      q: "<p>Triangle <i>ABC</i> has sides of 5, 12 and 13. Triangle <i>DEF</i> is similar to triangle <i>ABC</i> and has a perimeter of 90. What is the length of the longest side of triangle <i>DEF</i>?</p>",
      options: ["39","36","30","45"], answer: 0,
      sol: "<p>The perimeter of <i>ABC</i> is 5 + 12 + 13 = 30. The scale factor is 90/30 = 3. The longest side of <i>ABC</i> is 13, so the longest side of <i>DEF</i> is 3 × 13 = <b>39</b>. The value 36 is the middle side (3 × 12) and 30 is the perimeter of the original.</p>",
      trap: "Multiplying the wrong side by the scale factor." },
    { id: 'sat-lt-013', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "isosceles area", facets: F,
      q: "<p>In triangle <i>ABC</i>, <i>AB</i> = <i>AC</i> = 17 and <i>BC</i> = 16. What is the area of the triangle?</p>",
      options: ["136","120","240","132"], answer: 1,
      sol: "<p>Draw the altitude from <i>A</i> to <i>BC</i>. In an isosceles triangle it meets the base at its midpoint, so it forms a right triangle with hypotenuse 17 and one leg 8. The altitude is √(17² − 8²) = √225 = 15. The area is (1/2)(16)(15) = <b>120</b>. The value 240 forgets the one-half, and 136 is (1/2)(16)(17), which uses the slanted side as the height.</p>",
      trap: "Using a slanted side as the height." },
    { id: 'sat-lt-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "inradius", facets: F,
      q: "<p>A right triangle has sides of lengths 10, 24 and 26. A circle is drawn inside the triangle so that it touches all three sides. What is the radius of the circle?</p>",
      options: ["5","8","4","6"], answer: 2,
      sol: "<p>The area of the triangle is (1/2)(10)(24) = 120 and its semiperimeter is (10 + 24 + 26)/2 = 30. The radius of the inscribed circle is area divided by semiperimeter: 120/30 = <b>4</b>. For a right triangle you can also use (leg + leg − hypotenuse)/2 = (10 + 24 − 26)/2 = 4.</p>",
      trap: "Using the perimeter instead of the semiperimeter, which gives 2." },
    { id: 'sat-lt-015', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "angle chase", facets: F,
      q: "<p>In triangle <i>PQR</i>, <i>PQ</i> = <i>PR</i> and angle <i>QPR</i> measures 120°. Point <i>S</i> lies on side <i>QR</i> so that <i>QS</i> = <i>PS</i>. What is the measure of angle <i>PSR</i>?</p>",
      options: ["30°","90°","120°","60°"], answer: 3,
      sol: "<p>Since <i>PQ</i> = <i>PR</i> and angle <i>QPR</i> = 120°, the base angles are (180° − 120°)/2 = 30°, so angle <i>Q</i> = 30°. Because <i>QS</i> = <i>PS</i>, triangle <i>PQS</i> is isosceles with angle <i>SPQ</i> = angle <i>Q</i> = 30°. Then angle <i>PSQ</i> = 180° − 30° − 30° = 120°. Angles <i>PSQ</i> and <i>PSR</i> lie on a straight line (<i>QR</i>), so angle <i>PSR</i> = 180° − 120° = <b>60°</b>. The value 120° is angle <i>PSQ</i>.</p>",
      trap: "Giving the angle on the wrong side of point <i>S</i>." },
    { id: 'sat-lt-016', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "parallelogram", facets: F,
      q: "<p>In parallelogram <i>ABCD</i>, two consecutive angles measure (3<i>x</i> + 20)° and (5<i>x</i> − 40)°. What is the measure, in degrees, of the smaller of these two angles?</p>", answer: 85, tol: 0, calc: ()=>5*25-40,
      sol: "<p>Consecutive angles of a parallelogram are supplementary: (3<i>x</i> + 20) + (5<i>x</i> − 40) = 180, so 8<i>x</i> − 20 = 180 and <i>x</i> = 25. The angles are 3(25) + 20 = 95 and 5(25) − 40 = 85. The smaller is <b>85</b>.</p>",
      trap: "Giving <i>x</i> or the larger angle." },
    { id: 'sat-lt-017', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "altitude to hypotenuse", facets: F,
      q: "<p>A right triangle has legs of length 9 and 12. What is the length of the altitude drawn from the right angle to the hypotenuse?</p>", answer: 7.2, tol: 0, calc: ()=>9*12/15,
      sol: "<p>The hypotenuse is √(81 + 144) = 15. The area of the triangle is (1/2)(9)(12) = 54, and it also equals (1/2)(15)(<i>h</i>), where <i>h</i> is the altitude to the hypotenuse. So <i>h</i> = 108/15 = <b>7.2</b>.</p>",
      trap: "Using a leg as the altitude to the hypotenuse." },
    { id: 'sat-lt-018', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "similar areas", facets: F,
      q: "<p>In triangle <i>ABC</i>, point <i>D</i> is on <i>AB</i> and point <i>E</i> is on <i>AC</i>, with <i>DE</i> parallel to <i>BC</i>, <i>AD</i> = 6 and <i>DB</i> = 4. The area of triangle <i>ADE</i> is 18. What is the area of triangle <i>ABC</i>?</p>", answer: 50, tol: 0, calc: ()=>18/(0.6**2),
      sol: "<p>Triangle <i>ADE</i> is similar to triangle <i>ABC</i> with scale factor <i>AD</i>/<i>AB</i> = 6/10 = 3/5. Areas scale with the square of the scale factor: (3/5)² = 9/25. So 18 = (9/25) × area(<i>ABC</i>), and the area of <i>ABC</i> is 18 × 25/9 = <b>50</b>.</p>",
      trap: "Using the scale factor 3/5 for areas instead of its square." },
  ],
};
