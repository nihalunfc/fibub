// SAT Math · Geometry and trigonometry · circles: area, circumference, arcs, sectors and equations. Original (fibub).
import { int, choose, shuffleOpts, fmt, frac, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'geometry' };
const sg = (n) => (n < 0 ? ` + ${-n}` : ` − ${n}`);

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'circles',
  gens: [
    { id: 'sat-ci-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'area and circumference', facets: F, format: 'numeric',
      make(r) {
        const rad = int(r, 2, 15), what = choose(r, ['area', 'circumference']);
        return { q: `<p>A circle has a radius of ${rad}. Its ${what} is <i>k</i>π. What is <i>k</i>?</p>`, answer: what === 'area' ? rad * rad : 2 * rad, tol: 0, rad, what,
          sol: steps(what === 'area' ? `Area = π<i>r</i><sup>2</sup> = π × ${rad}<sup>2</sup> = ${rad * rad}π, so <i>k</i> = <b>${rad * rad}</b>.` : `Circumference = 2π<i>r</i> = 2π × ${rad} = ${2 * rad}π, so <i>k</i> = <b>${2 * rad}</b>.`) };
      },
      verify: (p) => (p.what === 'area' ? p.rad ** 2 : 2 * p.rad) },
    { id: 'sat-ci-g02', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'arc length', facets: F, format: 'numeric',
      make(r) {
        const rad = int(r, 2, 18), ang = choose(r, [30, 45, 60, 72, 90, 120, 135, 150, 180, 240, 270]);
        const k = (2 * rad * ang) / 360;
        return { q: `<p>In a circle with radius ${rad}, a central angle of ${ang}° cuts off an arc. The arc's length is <i>k</i>π. What is <i>k</i>? Give a decimal or fraction.</p>`, answer: k, tol: 0.001, rad, ang,
          sol: steps(`The arc is ${ang}/360 = ${frac(ang, 360)} of the whole circle.`, `Whole circumference: 2π(${rad}) = ${2 * rad}π.`, `Arc: ${frac(ang, 360)} × ${2 * rad}π = <b>${frac(2 * rad * ang, 360)}</b>π.`) };
      },
      verify: (p) => (2 * p.rad * p.ang) / 360 },
    { id: 'sat-ci-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'sector area', facets: F, format: 'numeric',
      make(r) {
        const rad = int(r, 2, 12), ang = choose(r, [30, 40, 45, 60, 90, 120, 180, 270]);
        return { q: `<p>A sector of a circle with radius ${rad} has a central angle of ${ang}°. Its area is <i>k</i>π. What is <i>k</i>? Give a decimal or fraction.</p>`, answer: (rad * rad * ang) / 360, tol: 0.001, rad, ang,
          sol: steps(`Fraction of the circle: ${frac(ang, 360)}.`, `Area: ${frac(ang, 360)} × π × ${rad}<sup>2</sup> = <b>${frac(rad * rad * ang, 360)}</b>π.`) };
      },
      verify: (p) => (p.rad ** 2 * p.ang) / 360 },
    { id: 'sat-ci-g04', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'complete the square', facets: F, format: 'numeric',
      make(r) {
        const h = int(r, -8, 8), k = int(r, -8, 8), rad = int(r, 1, 9);
        const D = -2 * h, E = -2 * k, Fc = h * h + k * k - rad * rad;
        const t = (c, s) => (c === 0 ? '' : `${c < 0 ? ' − ' : ' + '}${Math.abs(c)}${s}`);
        return { q: `<p>The equation <i>x</i><sup>2</sup> + <i>y</i><sup>2</sup>${t(D, '<i>x</i>')}${t(E, '<i>y</i>')}${t(Fc, '')} = 0 defines a circle in the <i>xy</i>-plane. What is the radius of the circle?</p>`, answer: rad, tol: 0, D, E, Fc,
          sol: steps(`Complete the square in <i>x</i> and in <i>y</i>: add (half the <i>x</i>-coefficient)<sup>2</sup> = ${h * h} and (half the <i>y</i>-coefficient)<sup>2</sup> = ${k * k} to both sides.`, `(<i>x</i>${sg(h)})<sup>2</sup> + (<i>y</i>${sg(k)})<sup>2</sup> = ${h * h} + ${k * k} − (${Fc}) = ${rad * rad}.`.replace(/x − 0/g, 'x').replace(/y − 0/g, 'y'), `Radius = √${rad * rad} = <b>${rad}</b>.`),
          trap: `Taking ${rad * rad} as the radius: the right side is <i>r</i><sup>2</sup>.` };
      },
      verify: (p) => Math.sqrt((p.D / 2) ** 2 + (p.E / 2) ** 2 - p.Fc) },
    { id: 'sat-ci-g05', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'equation from centre', facets: F, format: 'single',
      make(r) {
        // h and k non-zero and different, so the sign-swapped and x/y-swapped distractors never equal the answer.
        const h = choose(r, [-1, 1]) * int(r, 1, 9); let k = choose(r, [-1, 1]) * int(r, 1, 9); if (k === h) k = -h;
        const rad = int(r, 2, 9);
        const f = (a, b, c) => `(<i>x</i>${sg(a)})<sup>2</sup> + (<i>y</i>${sg(b)})<sup>2</sup> = ${c}`;
        const o = shuffleOpts(r, f(h, k, rad * rad), [f(-h, -k, rad * rad), f(h, k, rad), f(k, h, rad * rad), f(-h, -k, rad)]);
        return { q: `<p>Which equation describes the circle in the <i>xy</i>-plane with centre (${h}, ${k}) and radius ${rad}?</p>`, ...o,
          sol: `<p>A circle with centre (<i>h</i>, <i>k</i>) and radius <i>r</i> is (<i>x</i> − <i>h</i>)<sup>2</sup> + (<i>y</i> − <i>k</i>)<sup>2</sup> = <i>r</i><sup>2</sup>. Here: <b>${f(h, k, rad * rad)}</b>. Watch the signs: the centre's coordinates are subtracted.</p>` };
      } },
  ],
  items: [
    { id: 'sat-ci-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'tangent', facets: F,
      q: '<p>A line is tangent to a circle at point <i>T</i>. What is the measure of the angle between the line and the radius drawn to <i>T</i>?</p>',
      options: ['90°', '45°', '180°', 'It depends on the radius'], answer: 0,
      sol: '<p>A tangent line touches the circle at one point and is always perpendicular to the radius there: <b>90°</b>.</p>' },
    { id: 'sat-ci-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'area to circumference', facets: F,
      q: '<p>A circle has an area of 49&pi; square centimetres. What is the circumference of the circle, in centimetres?</p>',
      options: ['7&pi;', '49&pi;', '14&pi;', '98&pi;'], answer: 2,
      sol: '<p>Area = &pi;<i>r</i><sup>2</sup> = 49&pi;, so <i>r</i> = 7. Circumference = 2&pi;<i>r</i> = <b>14&pi;</b> cm. The 7&pi; forgets the factor 2, and 98&pi; doubles the area.</p>' },
    { id: 'sat-ci-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'arc length', facets: F,
      q: '<p>A circle has a radius of 12 centimetres. An arc of the circle has a central angle of 60°. What is the length of the arc, in centimetres? (Round to the nearest hundredth.)</p>', answer: 12.57, tol: 0.01, calc: () => (60 / 360) * 2 * Math.PI * 12,
      sol: '<p>The arc is 60/360 = 1/6 of the circumference: (1/6)(2&pi;)(12) = 4&pi; ≈ <b>12.57</b> cm.</p>',
      trap: 'Using the area formula.' },
    { id: 'sat-ci-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'equation of a circle', facets: F,
      q: '<p><i>x</i><sup>2</sup> + <i>y</i><sup>2</sup> − 6<i>x</i> + 4<i>y</i> − 12 = 0</p><p>The equation above defines a circle in the <i>xy</i>-plane. What are the coordinates of the center and the radius of the circle?</p>',
      options: ['Center (−3, 2), radius 5', 'Center (3, −2), radius 5', 'Center (3, −2), radius 25', 'Center (−3, 2), radius 25'], answer: 1,
      sol: '<p>Complete the square: (<i>x</i><sup>2</sup> − 6<i>x</i> + 9) + (<i>y</i><sup>2</sup> + 4<i>y</i> + 4) = 12 + 9 + 4 = 25. So (<i>x</i> − 3)<sup>2</sup> + (<i>y</i> + 2)<sup>2</sup> = 25: center (3, −2), and <i>r</i><sup>2</sup> = 25, so the radius is <b>5</b>. The signs of the center are the opposite of those in the equation, and 25 is the radius squared.</p>',
      trap: 'Forgetting to take the square root, or reading the center with the wrong signs.' },
    { id: 'sat-ci-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'sector', facets: F,
      q: '<p>A sector of a circle with radius 6 centimetres has an area of 10&pi; square centimetres. What is the measure of the central angle of the sector, in degrees?</p>',
      options: ['50', '120', '200', '100'], answer: 3,
      sol: '<p>The whole circle has area &pi;(6)<sup>2</sup> = 36&pi;. The sector is 10&pi;/36&pi; = 5/18 of the circle, so the angle is (5/18)(360°) = <b>100</b>°.</p>' },
    { id: 'sat-ci-006', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'tangent', facets: F,
      q: '<p>A point <i>P</i> is 13 centimetres from the center of a circle whose radius is 5 centimetres. A tangent segment is drawn from <i>P</i> to the circle. What is the length of the tangent segment, in centimetres?</p>', answer: 12, tol: 0, calc: () => Math.sqrt(169 - 25),
      sol: '<p>A tangent is perpendicular to the radius at the point of contact, so the radius (5), the tangent (<i>t</i>) and the line from <i>P</i> to the center (13, the hypotenuse) form a right triangle: <i>t</i><sup>2</sup> + 25 = 169, so <i>t</i> = <b>12</b> cm.</p>',
      trap: 'Subtracting 13 − 5 = 8.' },
    { id: 'sat-ci-007', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'radians', facets: F,
      q: '<p>An arc of a circle with radius 10 centimetres has a length of 5&pi;/3 centimetres. What is the measure, in radians, of the central angle that intercepts the arc?</p>',
      options: ['&pi;/6', '&pi;/3', '5&pi;/6', '5&pi;/3'], answer: 0,
      sol: '<p>For an arc, <i>s</i> = <i>r</i>&theta; with &theta; in radians. So &theta; = <i>s</i>/<i>r</i> = (5&pi;/3)/10 = <b>&pi;/6</b> (that is 30°). The value 5&pi;/3 is the arc length itself and 5&pi;/6 comes from dividing by 2 instead of 10.</p>',
      trap: 'Forgetting to divide by the radius.' },
    { id: 'sat-ci-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'chord', facets: F,
      q: '<p>A chord of a circle with radius 10 centimetres is 6 centimetres from the center of the circle. What is the length of the chord, in centimetres?</p>',
      options: ['8', '12', '16', '20'], answer: 2,
      sol: '<p>The perpendicular from the center to a chord bisects it. Half the chord is &radic;(10<sup>2</sup> − 6<sup>2</sup>) = &radic;64 = 8. So the chord is 2 × 8 = <b>16</b> cm. The 8 is only half the chord.</p>',
      trap: 'Giving the half-length (8).' },
    { id: 'sat-ci-009', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'tangent line', facets: F,
      q: '<p>The line <i>y</i> = <i>x</i> + <i>k</i>, where <i>k</i> is a positive constant, is tangent to the circle <i>x</i><sup>2</sup> + <i>y</i><sup>2</sup> = 16 in the <i>xy</i>-plane. What is the value of <i>k</i>? (Round to the nearest hundredth.)</p>', answer: 5.66, tol: 0.01, calc: () => 4 * Math.sqrt(2),
      sol: '<p>A tangent line is at a distance equal to the radius (4) from the center (0, 0). Write the line as <i>x</i> − <i>y</i> + <i>k</i> = 0; the distance from the origin is |<i>k</i>|/&radic;2 = 4, so <i>k</i> = 4&radic;2 ≈ <b>5.66</b>. Alternatively substitute <i>y</i> = <i>x</i> + <i>k</i>: 2<i>x</i><sup>2</sup> + 2<i>kx</i> + <i>k</i><sup>2</sup> − 16 = 0 needs a zero discriminant: 4<i>k</i><sup>2</sup> − 8(<i>k</i><sup>2</sup> − 16) = 0, so <i>k</i><sup>2</sup> = 32.</p>',
      trap: 'Setting k equal to the radius.' },
    { id: 'sat-ci-010', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "circumference to area", facets: F,
      q: "<p>A circle has a circumference of 18π centimetres. What is the area of the circle, in square centimetres?</p>",
      options: ["9π","81π","36π","324π"], answer: 1,
      sol: "<p>The circumference is 2π<i>r</i> = 18π, so <i>r</i> = 9. The area is π<i>r</i>² = π(81) = <b>81π</b>. The value 9π is just π times the radius (the square was never taken), and 324π comes from using the diameter 18 as the radius.</p>",
      trap: "Using the diameter as the radius." },
    { id: 'sat-ci-011', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "inscribed angle", facets: F,
      q: "<p>Points <i>A</i>, <i>B</i> and <i>C</i> lie on a circle. The arc <i>AC</i> that does not contain <i>B</i> measures 110°. What is the measure of angle <i>ABC</i>?</p>",
      options: ["110°","70°","220°","55°"], answer: 3,
      sol: "<p>An inscribed angle is half the measure of the arc it cuts off. Angle <i>ABC</i> cuts off arc <i>AC</i> of 110°, so it measures 110°/2 = <b>55°</b>. The value 110° would be the central angle for the same arc, and 220° doubles instead of halves.</p>",
      trap: "Using the arc measure itself instead of half of it." },
    { id: 'sat-ci-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "equation of a circle", facets: F,
      q: "<p>Which equation represents the circle in the <i>xy</i>-plane with center (−2, 5) and radius 3?</p>",
      options: ["(<i>x</i> + 2)² + (<i>y</i> − 5)² = 9","(<i>x</i> − 2)² + (<i>y</i> + 5)² = 9","(<i>x</i> + 2)² + (<i>y</i> − 5)² = 3","(<i>x</i> − 2)² + (<i>y</i> + 5)² = 3"], answer: 0,
      sol: "<p>A circle with center (<i>h</i>, <i>k</i>) and radius <i>r</i> has equation (<i>x</i> − <i>h</i>)² + (<i>y</i> − <i>k</i>)² = <i>r</i>². With <i>h</i> = −2, <i>k</i> = 5 and <i>r</i> = 3: (<i>x</i> − (−2))² + (<i>y</i> − 5)² = 3², that is (<i>x</i> + 2)² + (<i>y</i> − 5)² = 9. The signs inside the brackets are opposite to the center coordinates, and the right side is the radius squared, not the radius.</p>",
      trap: "Using the radius instead of its square, or copying the signs of the center." },
    { id: 'sat-ci-013', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "circle through three points", facets: F,
      q: "<p>A circle in the <i>xy</i>-plane passes through the points (0, 0), (8, 0) and (0, 6). What is the radius of the circle?</p>",
      options: ["10","5","7","4"], answer: 1,
      sol: "<p>The points (0, 0), (8, 0) and (0, 6) form a right triangle with the right angle at the origin. A right angle inscribed in a circle subtends a diameter, so the hypotenuse from (8, 0) to (0, 6) is a diameter. Its length is √(64 + 36) = 10, so the radius is <b>5</b>. The value 10 is the diameter.</p>",
      trap: "Giving the diameter as the radius." },
    { id: 'sat-ci-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "sector area", facets: F,
      q: "<p>A sector of a circle has a radius of 12 centimetres and an arc length of 8π centimetres. What is the area of the sector, in square centimetres?</p>",
      options: ["96π","24π","48π","144π"], answer: 2,
      sol: "<p>The area of a sector is (1/2) × radius × arc length: (1/2)(12)(8π) = <b>48π</b>. Check with angles: the circumference is 24π, so the arc is 1/3 of the circle, and the area is (1/3)(144π) = 48π. The value 144π is the area of the whole circle.</p>",
      trap: "Giving the area of the whole circle." },
    { id: 'sat-ci-015', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "find k", facets: F,
      q: "<i>x</i>² + <i>y</i>² − 10<i>x</i> + 2<i>y</i> + <i>k</i> = 0<p>In the <i>xy</i>-plane, the equation above defines a circle with a radius of 4. What is the value of <i>k</i>?</p>",
      options: ["−10","26","42","10"], answer: 3,
      sol: "<p>Complete the square: (<i>x</i>² − 10<i>x</i> + 25) + (<i>y</i>² + 2<i>y</i> + 1) = 25 + 1 − <i>k</i>, which is (<i>x</i> − 5)² + (<i>y</i> + 1)² = 26 − <i>k</i>. The radius squared is 16, so 26 − <i>k</i> = 16 and <i>k</i> = <b>10</b>. With <i>k</i> = 26 the radius squared would be 0, and with <i>k</i> = 42 it would be −16, so neither describes a circle of radius 4.</p>",
      trap: "Reading <i>r</i>² = 26 − <i>k</i> as <i>r</i>² = 26 + <i>k</i>, which gives <i>k</i> = −10." },
    { id: 'sat-ci-016', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "ring area", facets: F,
      q: "<p>Two circles have the same center. The smaller has radius 5 and the larger has radius 8. The area of the region between the two circles is <i>k</i>π square units. What is the value of <i>k</i>?</p>", answer: 39, tol: 0, calc: ()=>64-25,
      sol: "<p>The area of the ring is the larger area minus the smaller area: π(8²) − π(5²) = 64π − 25π = 39π, so <i>k</i> = <b>39</b>. Subtracting the radii first, (8 − 5)² = 9, gives the wrong value.</p>",
      trap: "Squaring the difference of the radii instead of the difference of the squares." },
    { id: 'sat-ci-017', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "chord on the y-axis", facets: F,
      q: "<p>A circle in the <i>xy</i>-plane has the equation (<i>x</i> − 3)² + (<i>y</i> + 1)² = 25. The circle crosses the <i>y</i>-axis at two points. What is the distance between these two points?</p>", answer: 8, tol: 0, calc: ()=>2*Math.sqrt(25-9),
      sol: "<p>On the <i>y</i>-axis, <i>x</i> = 0. Then 9 + (<i>y</i> + 1)² = 25, so (<i>y</i> + 1)² = 16 and <i>y</i> + 1 = ±4, which gives <i>y</i> = 3 or <i>y</i> = −5. The points are (0, 3) and (0, −5), and the distance between them is 3 − (−5) = <b>8</b>.</p>",
      trap: "Using the radius (5) or the diameter (10) as the length of the chord." },
    { id: 'sat-ci-018', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "common tangent", facets: F,
      q: "<p>Two circles with radii 4 and 9 touch each other at one point on the outside (they are externally tangent). A line touches both circles on the same side (a common external tangent). What is the length of the segment of this line between its points of tangency?</p>", answer: 12, tol: 0, calc: ()=>2*Math.sqrt(4*9),
      sol: "<p>The distance between the centers is 4 + 9 = 13. Draw the radii to the points of tangency; they are perpendicular to the tangent line. Drop a perpendicular from the smaller center to the larger radius to form a right triangle with hypotenuse 13 and one leg 9 − 4 = 5. The other leg, the length of the tangent segment, is √(13² − 5²) = √144 = <b>12</b>.</p>",
      trap: "Using 13 as the length of the tangent segment, which is the distance between centers." },
  ],
}, ['sat-ci-g04']);
