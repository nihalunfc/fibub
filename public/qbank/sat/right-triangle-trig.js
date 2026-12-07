// SAT Math · Geometry and trigonometry · sine, cosine, tangent, special right triangles and radians. Original (fibub).
import { int, choose, shuffleOpts, fmt, frac, steps } from './_util.js';
const F = { section: 'math', domain: 'geometry' };
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61], [28, 45, 53], [33, 56, 65], [16, 63, 65]];

export default {
  topic: 'right-triangle-trig',
  gens: [
    { id: 'sat-rt-g01', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'SOH CAH TOA', facets: F, format: 'single',
      make(r) {
        const [a, b, c] = choose(r, TRIPLES), fn = choose(r, ['sin', 'cos', 'tan']);
        const right = { sin: frac(a, c), cos: frac(b, c), tan: frac(a, b) }[fn];
        const o = shuffleOpts(r, right, [frac(a, c), frac(b, c), frac(a, b), frac(b, a), frac(c, a)]);
        return { q: `<p>In right triangle <i>PQR</i>, angle <i>R</i> is the right angle. The side opposite angle <i>P</i> has length ${a}, the side adjacent to angle <i>P</i> has length ${b}, and the hypotenuse has length ${c}. What is ${fn}(<i>P</i>)?</p>`, ...o,
          sol: `<p>SOH CAH TOA: sine = opposite/hypotenuse, cosine = adjacent/hypotenuse, tangent = opposite/adjacent. ${fn}(<i>P</i>) = <b>${right}</b>.</p>` };
      } },
    { id: 'sat-rt-g02', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'complementary angles', facets: F, format: 'numeric',
      make(r) {
        const t = choose(r, TRIPLES), a = r() < 0.5 ? t[0] : t[1], c = t[2];
        return { q: `<p>In a right triangle with acute angles <i>A</i> and <i>B</i>, sin(<i>A</i>) = ${a}/${c}. What is the value of cos(<i>B</i>)? Give a decimal or fraction.</p>`, answer: a / c, tol: 0.001, a, c,
          sol: steps(`<i>A</i> and <i>B</i> add to 90°. The side opposite <i>A</i> is the side adjacent to <i>B</i>.`, `So cos(<i>B</i>) = sin(<i>A</i>) = <b>${a}/${c}</b>.`) };
      },
      verify: (p) => p.a / p.c },
    { id: 'sat-rt-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'special triangles', facets: F, format: 'numeric',
      make(r) {
        const s = int(r, 2, 15), kind = choose(r, ['30-60-90', '45-45-90']);
        const ans = kind === '30-60-90' ? 2 * s : s;
        return { q: kind === '30-60-90' ? `<p>In a 30°-60°-90° triangle, the side opposite the 30° angle has length ${s}. What is the length of the hypotenuse?</p>` : `<p>In a 45°-45°-90° triangle, the hypotenuse has length ${s}√2. What is the length of each leg?</p>`, answer: ans, tol: 0, s, kind,
          sol: kind === '30-60-90' ? steps(`The sides of a 30-60-90 triangle are in the ratio 1 : √3 : 2.`, `The short side is ${s}, so the hypotenuse is 2 × ${s} = <b>${2 * s}</b>.`) : steps(`The sides of a 45-45-90 triangle are in the ratio 1 : 1 : √2.`, `Hypotenuse ${s}√2 means each leg is <b>${s}</b>.`) };
      },
      verify: (p) => (p.kind === '30-60-90' ? 2 * p.s : p.s) },
    { id: 'sat-rt-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'degrees to radians', facets: F, format: 'numeric',
      make(r) {
        const d = choose(r, [30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 315, 360]);
        return { q: `<p>An angle measures ${d}°. Its measure in radians is <i>k</i>π. What is the value of <i>k</i>? Give a decimal or fraction.</p>`, answer: d / 180, tol: 0.001, d,
          sol: steps(`180° = π radians, so multiply by π/180.`, `${d} × π/180 = ${frac(d, 180)}π, so <i>k</i> = <b>${frac(d, 180)}</b>.`) };
      },
      verify: (p) => p.d / 180 },
    { id: 'sat-rt-g05', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'find a side', facets: F, format: 'numeric',
      make(r) {
        const [a, b, c] = choose(r, TRIPLES), k = choose(r, [1, 2, 3]);
        return { q: `<p>In right triangle <i>ABC</i> with the right angle at <i>C</i>, tan(<i>A</i>) = ${a}/${b} and <i>AC</i> = ${b * k}. What is the length of <i>AB</i>?</p>`, answer: c * k, tol: 0, a, b, c, k,
          sol: steps(`tan(<i>A</i>) = opposite/adjacent = <i>BC</i>/<i>AC</i> = ${a}/${b}. With <i>AC</i> = ${b * k}, <i>BC</i> = ${a * k}.`, `<i>AB</i> is the hypotenuse: √(${a * k}<sup>2</sup> + ${b * k}<sup>2</sup>) = <b>${c * k}</b>.`) };
      },
      verify: (p) => Math.hypot(p.a * p.k, p.b * p.k) },
  ],
  items: [
    { id: 'sat-rt-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'ladder', facets: F,
      q: '<p>A 10-foot ladder leans against a wall and makes a 60° angle with the ground. How high up the wall does the ladder reach?</p>',
      options: ['5√3 feet', '5 feet', '10√3 feet', '20 feet'], answer: 0,
      sol: '<p>The height is opposite the 60° angle: sin 60° = height/10, so height = 10 × (√3/2) = <b>5√3</b> feet (about 8.7 feet). In a 30-60-90 triangle the side opposite 60° is √3 times the shortest side (5).</p>' },
    { id: 'sat-rt-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'cofunctions', facets: F,
      q: '<p>In right triangle <i>ABC</i>, the right angle is at <i>C</i>, and sin <i>A</i> = 8/17. What is the value of cos <i>B</i>?</p>',
      options: ['15/17', '15/8', '8/17', '17/8'], answer: 2,
      sol: '<p>Angles <i>A</i> and <i>B</i> are complementary, so cos <i>B</i> = sin <i>A</i> = <b>8/17</b>. (The side opposite <i>A</i> is the side adjacent to <i>B</i>, and the hypotenuse is shared.) The value 15/17 is cos <i>A</i>.</p>',
      trap: 'Calculating cos A instead of cos B.' },
    { id: 'sat-rt-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: '30-60-90', facets: F,
      q: '<p>In a right triangle, one angle measures 30° and the hypotenuse is 18 centimetres long. What is the length, in centimetres, of the side opposite the 30° angle?</p>',
      options: ['9&radic;3', '9', '18&radic;3', '36'], answer: 1,
      sol: '<p>sin 30° = opposite/hypotenuse = 1/2, so the opposite side is 18 × 1/2 = <b>9</b> cm. The 9&radic;3 is the other leg, and 36 doubles instead of halving.</p>' },
    { id: 'sat-rt-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'angle of elevation', facets: F,
      q: '<p>From a point on level ground 40 metres from the base of a tower, the angle of elevation to the top of the tower is 35°. Which of the following is closest to the height of the tower, in metres? (tan 35° ≈ 0.700, sin 35° ≈ 0.574, cos 35° ≈ 0.819)</p>',
      options: ['57.1', '32.8', '22.9', '28.0'], answer: 3,
      sol: '<p>The ground distance is the side adjacent to the angle and the tower is the opposite side, so tan 35° = height/40. Height = 40 × 0.700 = <b>28.0</b> m. Dividing 40 by 0.700 gives 57.1, 40 cos 35° = 32.8 and 40 sin 35° = 22.9 mix up the sides.</p>',
      trap: 'Picking the wrong trig ratio (sine or cosine) for opposite and adjacent sides.' },
    { id: 'sat-rt-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'ratios', facets: F,
      q: '<p>In a right triangle, one of the acute angles, &theta;, has cos &theta; = 0.6. What is the value of tan &theta;?</p>',
      options: ['4/3', '3/4', '5/3', '4/5'], answer: 0,
      sol: '<p>Take a triangle with hypotenuse 5 and adjacent side 3 (cos &theta; = 3/5). The opposite side is &radic;(25 − 9) = 4. Then tan &theta; = opposite/adjacent = <b>4/3</b>. The value 3/4 is the reciprocal, 4/5 is sin &theta;, and 5/3 is 1/cos &theta;.</p>' },
    { id: 'sat-rt-006', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'complementary angles', facets: F,
      q: '<p>For an acute angle, sin (3<i>k</i> + 10)° = cos (2<i>k</i> + 15)°. What is the value of <i>k</i>?</p>', answer: 13, tol: 0, calc: () => (90 - 25) / 5,
      sol: '<p>The sine of an angle equals the cosine of its complement, so the angles add to 90°: (3<i>k</i> + 10) + (2<i>k</i> + 15) = 90. Then 5<i>k</i> + 25 = 90 and <i>k</i> = <b>13</b>. Check: sin 49° = cos 41°.</p>',
      trap: 'Setting the angles equal to each other.' },
    { id: 'sat-rt-007', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'slope angle', facets: F,
      q: '<p>A wheelchair ramp rises 2.5 metres over a horizontal distance of 6 metres. To the nearest degree, what angle does the ramp make with the ground?</p>',
      options: ['25', '67', '23', '13'], answer: 2,
      sol: '<p>Rise (opposite) and run (adjacent) are known, so tan &theta; = 2.5/6 ≈ 0.4167 and &theta; = tan<sup>−1</sup>(0.4167) ≈ 22.6°, which is <b>23</b>°. Using sine (2.5/6) would treat the run as the ramp\'s length and give 24.6° (25). The value 67 is the angle at the top.</p>',
      trap: 'Using sine when the run, not the slope length, is given.' },
    { id: 'sat-rt-008', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'kite string', facets: F,
      q: '<p>A kite string 50 metres long is pulled straight and makes a 40° angle with level ground. How high above the ground is the kite, in metres? (Round to the nearest tenth; sin 40° ≈ 0.6428.)</p>', answer: 32.1, tol: 0.1, calc: () => 50 * Math.sin(40 * Math.PI / 180),
      sol: '<p>The string is the hypotenuse and the height is opposite the 40° angle: height = 50 sin 40° ≈ 50 × 0.6428 = <b>32.1</b> m. Using cosine gives the horizontal distance, 38.3 m.</p>',
      trap: 'Using cosine (38.3).' },
    { id: 'sat-rt-009', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'area from a ratio', facets: F,
      q: '<p>In right triangle <i>ABC</i>, the right angle is at <i>C</i>, <i>AB</i> = 26 and cos <i>A</i> = 5/13. What is the area of the triangle?</p>', answer: 120, tol: 0, calc: () => 0.5 * 10 * Math.sqrt(26 * 26 - 100),
      sol: '<p>cos <i>A</i> = <i>AC</i>/<i>AB</i> = 5/13, so <i>AC</i> = 26 × 5/13 = 10. By the Pythagorean theorem, <i>BC</i> = &radic;(26<sup>2</sup> − 10<sup>2</sup>) = &radic;576 = 24. The area is (1/2)(10)(24) = <b>120</b>. Check that 10, 24, 26 is a multiple of the 5-12-13 triple.</p>',
      trap: 'Using 5 and 13 as the legs.' },
    { id: 'sat-rt-010', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "sine ratio", facets: F,
      q: "<p>A right triangle has legs of length 5 and 12. What is the sine of the smaller acute angle of the triangle?</p>",
      options: ["5/12","5/13","12/13","12/5"], answer: 1,
      sol: "<p>The hypotenuse is √(25 + 144) = 13. The smaller acute angle is opposite the shorter leg (5), so its sine is opposite/hypotenuse = <b>5/13</b>. The value 5/12 is the tangent, and 12/13 is the sine of the larger angle.</p>",
      trap: "Using the tangent ratio or the larger angle." },
    { id: 'sat-rt-011', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "angle of depression", facets: F,
      q: "<p>From the top of a lighthouse 45 metres above the sea, the angle of depression to a boat is 20°. Which expression gives the horizontal distance from the base of the lighthouse to the boat, in metres?</p>",
      options: ["45 tan 20°","45 sin 20°","45/sin 20°","45/tan 20°"], answer: 3,
      sol: "<p>The angle of depression from the top equals the angle of elevation from the boat to the top, 20°. In the right triangle, the height 45 is opposite this angle and the horizontal distance <i>d</i> is adjacent. So tan 20° = 45/<i>d</i>, giving <b><i>d</i> = 45/tan 20°</b>. Multiplying 45 by tan 20° would find the opposite side if the adjacent were 45.</p>",
      trap: "Putting the height in the wrong place in the tangent ratio." },
    { id: 'sat-rt-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "tangent from sine", facets: F,
      q: "<p>In a right triangle, the hypotenuse is 25 and the sine of an acute angle <i>θ</i> is 0.28. What is the value of tan <i>θ</i>?</p>",
      options: ["7/24","24/7","7/25","24/25"], answer: 0,
      sol: "<p>The side opposite <i>θ</i> is 0.28 × 25 = 7. The adjacent side is √(25² − 7²) = √576 = 24. So tan <i>θ</i> = opposite/adjacent = <b>7/24</b>. The value 24/7 is the reciprocal, 7/25 is the sine, and 24/25 is the cosine.</p>",
      trap: "Giving the sine or cosine instead of the tangent." },
    { id: 'sat-rt-013', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "two angles", facets: F,
      q: "<p>From a window 12 metres above the ground, the angle of elevation to the top of the building across the street is 30° and the angle of depression to its base is 45°. What is the height of the building across the street, in metres?</p>",
      options: ["12√3","12 + 4√3","12 + 12√3","24"], answer: 1,
      sol: "<p>The angle of depression 45° gives the horizontal distance: tan 45° = 12/<i>d</i>, so <i>d</i> = 12. From the window, the top is above by 12 tan 30° = 12/√3 = 4√3. The building height is 12 (below the window) + 4√3 (above the window) = <b>12 + 4√3</b> ≈ 18.9 metres. The value 12 + 12√3 uses tan 60° by mistake.</p>",
      trap: "Forgetting to add the height of the window above the ground." },
    { id: 'sat-rt-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "unit circle", facets: F,
      q: "<p>The angle <i>θ</i> satisfies sin <i>θ</i> = −3/5 and 270° < <i>θ</i> < 360°. What is the value of cos <i>θ</i>?</p>",
      options: ["−4/5","3/5","4/5","−3/5"], answer: 2,
      sol: "<p>From sin²<i>θ</i> + cos²<i>θ</i> = 1, cos²<i>θ</i> = 1 − 9/25 = 16/25, so cos <i>θ</i> = ±4/5. An angle between 270° and 360° lies in the fourth quadrant, where cosine is positive (and sine is negative). So cos <i>θ</i> = <b>4/5</b>. The negative option would be right in the third quadrant.</p>",
      trap: "Choosing the wrong sign for the quadrant." },
    { id: 'sat-rt-015', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "altitude and sine", facets: F,
      q: "<p>In triangle <i>ABC</i>, the angle at <i>C</i> is a right angle. The altitude from <i>C</i> meets <i>AB</i> at <i>D</i>, with <i>CD</i> = 12 and <i>AD</i> = 9. What is the value of sin <i>B</i>?</p>",
      options: ["4/5","3/4","9/16","3/5"], answer: 3,
      sol: "<p>Since <i>CD</i>² = <i>AD</i> × <i>DB</i>, we get 144 = 9 × <i>DB</i>, so <i>DB</i> = 16 and <i>AB</i> = 25. In right triangle <i>ACD</i>, <i>AC</i> = √(81 + 144) = 15. Then sin <i>B</i> = <i>AC</i>/<i>AB</i> = 15/25 = <b>3/5</b>. (Angle <i>ACD</i> equals angle <i>B</i>, so sin <i>B</i> = <i>AD</i>/<i>AC</i> = 9/15, which agrees.) The value 4/5 is cos <i>B</i>, and 3/4 is the ratio <i>AC</i>/<i>BC</i>, which is tan <i>B</i>.</p>",
      trap: "Using <i>BC</i> as the side opposite angle <i>B</i>." },
    { id: 'sat-rt-016', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "ladder", facets: F,
      q: "<p>A 12-foot ladder leans against a wall and makes an angle of 65° with the level ground. How far from the wall is the foot of the ladder, in feet? Round your answer to the nearest tenth.</p>", answer: 5.1, tol: 0.05, calc: ()=>12*Math.cos(65*Math.PI/180),
      sol: "<p>The distance from the wall is the side adjacent to the 65° angle, and the ladder is the hypotenuse. So the distance is 12 cos 65° = 12(0.4226) ≈ <b>5.1</b> feet. Using sine would give the height reached on the wall (about 10.9 ft).</p>",
      trap: "Using sine instead of cosine." },
    { id: 'sat-rt-017', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "two boats", facets: F,
      q: "<p>From the top of a cliff 50 metres above the sea, the angle of depression to a boat <i>A</i> is 25° and the angle of depression to a boat <i>B</i> is 40°. Both boats are in the same direction from the cliff, and <i>B</i> is closer. How far apart are the boats, in metres, to the nearest tenth?</p>", answer: 47.6, tol: 0.1, calc: ()=>50/Math.tan(25*Math.PI/180)-50/Math.tan(40*Math.PI/180),
      sol: "<p>The horizontal distance to boat <i>A</i> is 50/tan 25° ≈ 107.2 m, and to boat <i>B</i> is 50/tan 40° ≈ 59.6 m. The boats are 107.2 − 59.6 ≈ <b>47.6</b> metres apart. The angle between the sight lines (15°) is not used to compute the distance directly.</p>",
      trap: "Subtracting the angles or the tangent values before dividing." },
    { id: 'sat-rt-018', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "area from a ratio", facets: F,
      q: "<p>A right triangle has a hypotenuse of length 20 and an acute angle <i>θ</i> with tan <i>θ</i> = 3. What is the area of the triangle?</p>", answer: 60, tol: 0, calc: ()=>0.5*3*(400/10),
      sol: "<p>Let the adjacent side be <i>k</i>. Then the opposite side is 3<i>k</i>, and the hypotenuse satisfies <i>k</i>² + 9<i>k</i>² = 400, so <i>k</i>² = 40. The area is (1/2)(<i>k</i>)(3<i>k</i>) = 1.5<i>k</i>² = 1.5 × 40 = <b>60</b>. There is no need to find <i>k</i> itself (it is √40).</p>",
      trap: "Taking <i>k</i> = 20/3 by treating 20 as the sum of the sides." },
  ],
};
