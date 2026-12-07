// GRE geometry: angles, triangles, circles, coordinates and solids. All figures are described in words.
import { int, choose, numOpts, fmt, steps } from '../grad-quant/_q.js';
import { tidyGens } from '../_util.js';
const E = ['gre'];
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
const r1 = (x) => Math.round(x * 10) / 10;
// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
const nt = (id, level, sub, q, answer, calc, sol, trap, tol = 0) => ({ id, type: 'nat', level, exams: E, format: 'numeric', sub, q: `<p>${q}</p>`, answer, calc, tol, sol: `<p>${sol}</p>`, ...(trap ? { trap } : {}) });
const mc = (id, level, sub, q, options, answer, sol, trap) => ({ id, type: 'mcq', level, exams: E, format: 'single', sub, q: `<p>${q}</p>`, options, answer, sol: `<p>${sol}</p>`, ...(trap ? { trap } : {}) });
const GEO_ITEMS = [
  nt('geo-001', 2, 'polygons', 'What is the sum of the interior angles of a hexagon, in degrees?', 720, () => (6 - 2) * 180,
    'A polygon with n sides has an angle sum of (n − 2) × 180°. For n = 6: 4 × 180 = <b>720</b>.', 'Using n × 180 (1080) or forgetting to subtract 2.'),
  nt('geo-002', 3, 'circles', 'A circle has radius 7. To the nearest tenth, what is the length of an arc that spans a central angle of 90°?', 11, () => Math.round(((2 * Math.PI * 7) / 4) * 10) / 10,
    'The full circumference is 2π × 7 = 14π. A 90° arc is one quarter: 14π ÷ 4 = 3.5π ≈ 10.9956, which is <b>11.0</b> to the nearest tenth.', 'Using the area formula, or taking a quarter of the diameter.', 0.05),
  nt('geo-003', 3, 'coordinates', 'What is the distance between the points (−2, 3) and (4, −5)?', 10, () => Math.hypot(4 - -2, -5 - 3),
    'The horizontal change is 4 − (−2) = 6 and the vertical change is −5 − 3 = −8. By Pythagoras, the distance is √(36 + 64) = √100 = <b>10</b> (a 6-8-10 triangle).', 'Subtracting coordinates with the wrong sign: 4 − 2 gives 2, not 6.'),
  nt('geo-004', 3, 'rectangles', 'A rectangle has a diagonal of length 13 and a width of 5. What is its area?', 60, () => 5 * Math.sqrt(13 * 13 - 5 * 5),
    'The diagonal splits the rectangle into right triangles, so the length is √(13<sup>2</sup> − 5<sup>2</sup>) = √144 = 12 (the 5-12-13 triple). Area = 5 × 12 = <b>60</b>.', 'Giving the length, 12, instead of the area.'),
  nt('geo-005', 4, 'triangles', 'An equilateral triangle has sides of length 6. To the nearest hundredth, what is its area?', 15.59, () => (Math.sqrt(3) / 4) * 36,
    'The height splits the triangle into two 30-60-90 triangles: the height is 3√3. Area = ½ × 6 × 3√3 = 9√3 ≈ <b>15.59</b>.', 'Using height 6 or half-base times side.', 0.01),
  nt('geo-006', 3, 'solids', 'The total surface area of a cube is 150. What is its volume?', 125, () => (Math.sqrt(150 / 6)) ** 3,
    'A cube has 6 equal square faces, so each has area 150 ÷ 6 = 25 and the edge is 5. Volume = 5<sup>3</sup> = <b>125</b>.', 'Dividing by 4 or 8 instead of 6 faces.'),
  nt('geo-007', 5, 'coordinates', 'A line passes through the points (2, 5) and (6, 13). What is the x-coordinate of the point where it crosses the x-axis?', -0.5, () => 2 - 5 / ((13 - 5) / (6 - 2)),
    'The slope is (13 − 5) ÷ (6 − 2) = 2. The line is y − 5 = 2(x − 2), or y = 2x + 1. At y = 0, x = <b>−0.5</b>.', 'Giving the y-intercept (1) instead of the x-intercept.'),
  nt('geo-008', 5, 'circles', 'Two circles share the same centre and have radii 5 and 13. A chord of the larger circle is tangent to the smaller circle. How long is the chord?', 24, () => 2 * Math.sqrt(13 * 13 - 5 * 5),
    'The radius to the point of tangency is perpendicular to the chord and has length 5. It also bisects the chord. Half the chord is √(13<sup>2</sup> − 5<sup>2</sup>) = 12, so the chord is 2 × 12 = <b>24</b>.', 'Giving half the chord (12).'),
  mc('geo-009', 2, 'triangles', 'The angles of a triangle are in the ratio 2 : 3 : 4. What is the measure of the largest angle?', ['60°', '70°', '80°', '90°', '100°'], 2,
    'The parts add to 2 + 3 + 4 = 9, and the angles add to 180°, so one part is 20°. The largest is 4 × 20° = <b>80°</b>.', 'Using 4 × 15 or forgetting that the angles total 180°.'),
  mc('geo-010', 3, 'circles', 'A circle has circumference 10π. What is its area?', ['10π', '25π', '50π', '100π', '5π'], 1,
    'Circumference = 2πr = 10π, so r = 5. Area = πr<sup>2</sup> = <b>25π</b>.', 'Using the circumference as the radius, which gives 100π.'),
  mc('geo-011', 3, 'coordinates', 'The line y = 3x − 6 and the two axes enclose a triangle. What is its area?', ['12', '9', '18', '6', '3'], 3,
    'The x-intercept is where y = 0: 3x = 6, x = 2. The y-intercept is −6. The legs are 2 and 6, so the area is ½ × 2 × 6 = <b>6</b>.', 'Forgetting the ½, which gives 12.'),
  mc('geo-012', 4, 'circles', 'A square is inscribed in a circle of radius 5, with all four corners on the circle. What is the area of the square?', ['50', '25', '100', '25π', '100π'], 0,
    'The diagonal of the square is a diameter, 10. For a square, area = diagonal<sup>2</sup> ÷ 2 = 100 ÷ 2 = <b>50</b>. (Side = 5√2, so side<sup>2</sup> = 50.)', 'Taking the diameter as the side, which gives 100.'),
  mc('geo-013', 4, 'angles', 'In triangle ABC, AB = AC and angle A = 50°. What is the measure of the exterior angle at B, formed by extending side CB past B?', ['65°', '100°', '115°', '130°', '50°'], 2,
    'AB = AC, so angles B and C are equal: (180° − 50°) ÷ 2 = 65°. The exterior angle at B is supplementary to angle B: 180° − 65° = <b>115°</b>. (Also equal to angle A + angle C = 50° + 65°.)', 'Giving the base angle, 65°, instead of the exterior angle.'),
  mc('geo-014', 4, 'solids', 'A cone has base radius 4 and height 9. What is its volume?', ['36π', '144π', '16π', '72π', '48π'], 4,
    'Volume of a cone = ⅓πr<sup>2</sup>h = ⅓ × π × 16 × 9 = <b>48π</b>.', 'Leaving out the ⅓ gives the cylinder volume, 144π.'),
  mc('geo-015', 5, 'circles', 'A triangle has vertices at (0, 0), (6, 0) and (6, 8). What is the radius of the circle that passes through all three vertices?', ['4', '5', '6', '7.5', '10'], 1,
    'The angle at (6, 0) is a right angle, so the hypotenuse, from (0, 0) to (6, 8), is a diameter of the circle. Its length is √(36 + 64) = 10, so the radius is <b>5</b>.', 'Giving the hypotenuse, 10, which is the diameter.'),
  nt('geo-016', 2, 'rectangles', 'A rectangle is 9 cm wide and 14 cm long. What is its perimeter, in centimetres?', 46, () => 2 * (9 + 14),
    'Perimeter = 2 × (width + length) = 2 × (9 + 14) = 2 × 23 = <b>46</b>.', 'Giving the area, 126, or adding only one width and one length.'),
  nt('geo-017', 2, 'triangles', 'A triangle has a base of 10 and a height of 7 drawn to that base. What is its area?', 35, () => 0.5 * 10 * 7,
    'Area = ½ × base × height = ½ × 10 × 7 = <b>35</b>.', 'Leaving out the ½, which gives 70.'),
  nt('geo-018', 3, 'polygons', 'A regular octagon has eight equal sides and eight equal angles. What is the measure of each interior angle, in degrees?', 135, () => ((8 - 2) * 180) / 8,
    'The angles add to (8 − 2) × 180° = 1080°. Each of the 8 equal angles is 1080 ÷ 8 = <b>135</b>°.', 'Dividing 360 by 8, which gives the exterior angle, 45°.'),
  nt('geo-019', 3, 'solids', 'A cylinder has a radius of 3 and a height of 10. To the nearest whole number, what is its volume?', 283, () => Math.round(Math.PI * 9 * 10),
    'Volume = πr<sup>2</sup>h = π × 9 × 10 = 90π ≈ 282.74, which is <b>283</b> to the nearest whole number.', 'Using the diameter in place of the radius, which gives four times the volume.', 0.5),
  nt('geo-020', 3, 'coordinates', 'What is the slope of the line that passes through the points (1, −2) and (5, 6)?', 2, () => (6 - -2) / (5 - 1),
    'Slope = rise ÷ run = (6 − (−2)) ÷ (5 − 1) = 8 ÷ 4 = <b>2</b>.', 'Subtracting −2 as if it were +2: 6 − (−2) is 8, not 4.'),
  nt('geo-021', 4, 'circles', 'A circle has a radius of 6. To the nearest hundredth, what is the area of a sector with a central angle of 60°?', 18.85, () => Math.round(((Math.PI * 36) / 6) * 100) / 100,
    'The sector is 60/360 = 1/6 of the circle. The circle has area π × 36 = 36π, so the sector has area 6π ≈ <b>18.85</b>.', 'Taking 60/180 of the circle, or using the arc length formula.', 0.01),
  nt('geo-022', 4, 'triangles', 'An isosceles triangle has two sides of length 13 and a base of length 10. What is its area?', 60, () => 0.5 * 10 * Math.sqrt(169 - 25),
    'The height to the base splits it into two right triangles with hypotenuse 13 and base 5, so the height is √(169 − 25) = 12 (the 5-12-13 triple). Area = ½ × 10 × 12 = <b>60</b>.', 'Using a side, 13, as the height.'),
  nt('geo-023', 4, 'solids', 'A cube has edges of length 4. To the nearest hundredth, what is the length of a diagonal that runs from one corner through the inside of the cube to the opposite corner?', 6.93, () => Math.round(4 * Math.sqrt(3) * 100) / 100,
    'The space diagonal of a box is √(l<sup>2</sup> + w<sup>2</sup> + h<sup>2</sup>) = √(16 + 16 + 16) = √48 = 4√3 ≈ <b>6.93</b>.', 'Using the face diagonal, 4√2 ≈ 5.66.', 0.01),
  nt('geo-024', 5, 'circles', 'A circle has area 50π. A square is drawn inside it with all four corners on the circle. What is the area of the square?', 100, () => (2 * Math.sqrt(50)) ** 2 / 2,
    'The radius squared is 50, so the diameter is 2√50. That is the square\'s diagonal. Area of a square = diagonal<sup>2</sup> ÷ 2 = (4 × 50) ÷ 2 = <b>100</b>.', 'Using the radius as the side of the square.'),
  nt('geo-025', 5, 'coordinates', 'What is the shortest distance from the origin to the line 3x + 4y = 24? Give your answer as a decimal.', 4.8, () => 24 / Math.hypot(3, 4),
    'The line meets the axes at (8, 0) and (0, 6), so with the origin it forms a right triangle with legs 8 and 6 and hypotenuse 10. The shortest distance is the height to the hypotenuse: area = ½ × 8 × 6 = 24 = ½ × 10 × h, so h = <b>4.8</b>.', 'Giving a leg (6 or 8) or the hypotenuse (10) as the distance.', 0.01),
  mc('geo-026', 2, 'angles', 'Two angles are supplementary and are in the ratio 2 : 3. What is the measure of the smaller angle?', ['60°', '72°', '80°', '108°', '120°'], 1,
    'Supplementary angles add to 180°. The parts total 5, so one part is 36° and the smaller angle is 2 × 36° = <b>72°</b>.', 'Giving the larger angle, 108°.'),
  mc('geo-027', 2, 'squares', 'A square has a diagonal of length 10. What is its area?', ['50', '25', '100', '20', '70.7'], 0,
    'For a square, area = diagonal<sup>2</sup> ÷ 2 = 100 ÷ 2 = <b>50</b>. (Side = 10 ÷ √2, so side<sup>2</sup> = 50.)', 'Squaring the diagonal and stopping at 100.'),
  mc('geo-028', 3, 'triangles', 'A 13-metre ladder leans against a wall and reaches 12 metres up the wall. How far from the wall is the foot of the ladder?', ['3 m', '4 m', '6 m', '5 m', '8 m'], 3,
    'The ladder is the hypotenuse: distance<sup>2</sup> = 13<sup>2</sup> − 12<sup>2</sup> = 169 − 144 = 25, so the distance is <b>5 m</b>.', 'Subtracting 13 − 12 to get 1 m, forgetting to square.'),
  mc('geo-029', 3, 'solids', 'A rectangular box has a volume of 120. Its base measures 5 by 6. What is its height?', ['24', '3', '5', '6', '4'], 4,
    'Volume = base area × height, so 120 = 30 × height and the height is <b>4</b>.', 'Dividing 120 by 5 and stopping at 24.'),
  mc('geo-030', 4, 'quadrilaterals', 'A parallelogram has sides of length 8 and 5, and the angle between them is 30°. What is its area?', ['20', '40', '20√3', '40√3', '13'], 0,
    'Area = a × b × sin(angle) = 8 × 5 × sin 30° = 40 × ½ = <b>20</b>.', 'Multiplying the sides only (40): that would be a rectangle.'),
  mc('geo-031', 4, 'coordinates', 'A triangle has vertices at (0, 0), (8, 0) and (4, 6). What is its area?', ['48', '24', '12', '30', '32'], 1,
    'Take the side from (0, 0) to (8, 0) as the base, length 8. The height is the y-coordinate of the third vertex, 6. Area = ½ × 8 × 6 = <b>24</b>.', 'Forgetting the ½ (48).'),
  mc('geo-032', 4, 'circles', 'Two circles share a centre. Their radii are 3 and 5. What is the area of the ring between them?', ['4π', '8π', '16π', '34π', '2π'], 2,
    'Ring area = π × 5<sup>2</sup> − π × 3<sup>2</sup> = 25π − 9π = <b>16π</b>.', 'Squaring the difference of the radii: (5 − 3)<sup>2</sup>π = 4π.'),
  mc('geo-033', 5, 'solids', 'A cone has a slant height of 13 and a base radius of 5. What is its volume?', ['100π', '300π', '65π', '325π/3', '60π'], 0,
    'The height, slant height and radius form a right triangle: height = √(13<sup>2</sup> − 5<sup>2</sup>) = 12. Volume = ⅓πr<sup>2</sup>h = ⅓ × π × 25 × 12 = <b>100π</b>.', 'Using the slant height, 13, as the height (325π/3).'),
  nt('geo-034', 2, 'polygons', 'Each exterior angle of a regular polygon measures 30°. How many sides does the polygon have?', 12, () => 360 / 30,
    'The exterior angles of any convex polygon add up to 360°. If each one is 30°, the number of sides is 360 ÷ 30 = <b>12</b>.', 'Using the interior angle formula by mistake, or dividing 180 by 30.'),
  nt('geo-035', 2, 'quadrilaterals', 'A trapezoid has parallel sides of length 6 and 10, and the distance between the parallel sides is 5. What is its area?', 40, () => ((6 + 10) / 2) * 5,
    'Area = (sum of parallel sides ÷ 2) × height = (6 + 10) ÷ 2 × 5 = 8 × 5 = <b>40</b>.', 'Multiplying 6 × 10 or forgetting to halve the sum of the parallel sides.'),
  nt('geo-036', 3, 'circles', 'A chord of length 16 is drawn in a circle of radius 10. How far is the chord from the centre of the circle?', 6, () => Math.sqrt(10 ** 2 - 8 ** 2),
    'The perpendicular from the centre to a chord cuts the chord in half, giving a right triangle with hypotenuse 10 (the radius) and one leg 8 (half the chord). The other leg is √(100 − 64) = √36 = <b>6</b>.', 'Using the whole chord, 16, as a leg of the triangle.'),
  nt('geo-037', 4, 'triangles', 'A right triangle has legs of length 5 and 12. To the nearest hundredth, what is the length of the altitude drawn from the right angle to the hypotenuse?', 4.62, () => (5 * 12) / 13,
    'The hypotenuse is √(25 + 144) = 13. The area is ½ × 5 × 12 = 30, and also ½ × 13 × h. So h = 60 ÷ 13 ≈ 4.615, which is <b>4.62</b> to the nearest hundredth.', 'Using one of the legs as the altitude, or averaging the legs.', 0.005),
  nt('geo-038', 3, 'coordinates', 'A line is perpendicular to the line y = 2x + 1. What is its slope? Give your answer as a decimal.', -0.5, () => -1 / 2,
    'Perpendicular lines have slopes whose product is −1. The given slope is 2, so the new slope is −1 ÷ 2 = <b>−0.5</b>.', 'Giving the negative (−2) or the reciprocal (0.5) alone; you need both the flip and the sign change.', 0.001),
  nt('geo-039', 3, 'solids', 'A rectangular box measures 3 by 4 by 12. What is the length of the longest straight line that fits inside it, from one corner to the opposite corner?', 13, () => Math.sqrt(3 * 3 + 4 * 4 + 12 * 12),
    'The space diagonal is √(3<sup>2</sup> + 4<sup>2</sup> + 12<sup>2</sup>) = √(9 + 16 + 144) = √169 = <b>13</b>.', 'Adding the three edges (19) or using only two of them.'),
  nt('geo-040', 2, 'similar triangles', 'A person 1.8 metres tall casts a shadow 2.4 metres long. At the same moment a tree casts a shadow 18 metres long. How tall is the tree, in metres?', 13.5, () => 1.8 * (18 / 2.4),
    'The sun makes similar triangles, so height ÷ shadow is the same: 1.8 ÷ 2.4 = 0.75. The tree is 0.75 × 18 = <b>13.5</b> metres tall.', 'Adding the shadow lengths or setting up the proportion upside down.', 0.01),
  nt('geo-041', 3, 'coordinates', 'The endpoints of a segment are (−1, 7) and (9, −3). What is the sum of the x-coordinate and the y-coordinate of its midpoint?', 6, () => (-1 + 9) / 2 + (7 + -3) / 2,
    'The midpoint is ((−1 + 9) ÷ 2, (7 + (−3)) ÷ 2) = (4, 2). The sum of its coordinates is 4 + 2 = <b>6</b>.', 'Adding the endpoints without halving, which gives 12.'),
  nt('geo-042', 5, 'solids', 'A cylindrical tank of radius 6 holds some water. A solid metal ball of radius 3 is lowered into it and sinks completely, with no water spilling. By how much does the water level rise?', 1, () => ((4 / 3) * Math.PI * 27) / (Math.PI * 36),
    'The water level rises to make room for the ball&#39;s volume: (4/3)π × 3<sup>3</sup> = 36π. That volume spreads over the tank&#39;s base area π × 6<sup>2</sup> = 36π. The rise is 36π ÷ 36π = <b>1</b>.', 'Using the area formula 4πr<sup>2</sup> (the surface) in place of the volume.'),
  nt('geo-043', 4, 'polygons', 'A regular hexagon has sides of length 4. To the nearest hundredth, what is its area?', 41.57, () => 6 * (Math.sqrt(3) / 4) * 16,
    'A regular hexagon is made of 6 equilateral triangles with side 4. Each has area (√3 ÷ 4) × 4<sup>2</sup> = 4√3. The total is 24√3 ≈ <b>41.57</b>.', 'Using 6 × 4 × 4 = 96, or only one triangle.', 0.005),
  mc('geo-044', 4, 'triangles', 'A triangle has sides of length 13, 14 and 15. What is its area?', ['72', '90', '98', '84', '105'], 3,
    'Use the 13-14-15 triangle: drop an altitude to the side of length 14. It splits the base into 5 and 9 and has height 12, since 5<sup>2</sup> + 12<sup>2</sup> = 13<sup>2</sup> and 9<sup>2</sup> + 12<sup>2</sup> = 15<sup>2</sup>. Area = ½ × 14 × 12 = <b>84</b>. (Heron&#39;s formula agrees: √(21 × 8 × 7 × 6) = 84.)', 'Treating it as a right triangle and halving 13 × 14 or 14 × 15.'),
  mc('geo-045', 2, 'angles', 'Two parallel lines are cut by a transversal. One of the angles formed is 65°. Another angle lies between the two parallel lines, on the same side of the transversal as the 65° angle, so the two form a co-interior pair. What is the measure of that other angle?', ['25°', '65°', '115°', '125°'], 2,
    'Angles between the parallel lines on the same side of the transversal are co-interior, so they add to 180°. The other angle is 180° − 65° = <b>115°</b>.', 'Using 90° − 65° = 25°; the pair add to 180°, not 90°.'),
  mc('geo-046', 2, 'circles', 'Which of the following points lies on the circle x<sup>2</sup> + y<sup>2</sup> = 25?', ['(2, 5)', '(−4, 3)', '(3, 3)', '(5, 5)', '(1, 6)'], 1,
    'A point is on the circle when x<sup>2</sup> + y<sup>2</sup> = 25. For (−4, 3): 16 + 9 = 25, so it lies on the circle. The others give 29, 18, 50 and 37.', 'Adding the coordinates (x + y) rather than adding their squares.'),
  mc('geo-047', 3, 'percent and area', 'The side of a square is increased by 20%. By what percent does its area increase?', ['20%', '40%', '24%', '48%', '44%'], 4,
    'The new side is 1.2 times the old side, so the new area is 1.2<sup>2</sup> = 1.44 times the old area. That is a <b>44%</b> increase.', 'Doubling 20% to get 40%, which ignores the extra area in the corner.'),
  mc('geo-048', 3, 'polygons', 'A regular hexagon is inscribed in a circle of radius 6. What is the perimeter of the hexagon?', ['36', '24', '36√3', '72'], 0,
    'The six triangles from the centre to each side are equilateral, because the central angle is 60° and the two sides are both radii. So each side of the hexagon is 6, and the perimeter is 6 × 6 = <b>36</b>.', 'Using the circumference 12π as the perimeter.'),
  mc('geo-049', 3, 'solids', 'What is the volume of a sphere of radius 3?', ['12π', '27π', '36π', '108π'], 2,
    'Volume = (4/3)πr<sup>3</sup> = (4/3) × π × 27 = <b>36π</b>.', 'Using r<sup>2</sup> instead of r<sup>3</sup> (12π), or forgetting the 4/3.'),
  mc('geo-050', 5, 'coordinates', 'The line through the points (0, 6) and (3, 0) is drawn. What is the shortest distance from the origin to this line?', ['3', '6/√5', '2√5', '6', '√5'], 1,
    'The line is 2x + y = 6, because it passes through both points. The distance from the origin is |6| ÷ √(2<sup>2</sup> + 1<sup>2</sup>) = <b>6/√5</b> ≈ 2.68. Check using area: the triangle with the axes has area ½ × 3 × 6 = 9, and the hypotenuse is √45 = 3√5, so the altitude is 18 ÷ (3√5) = 6/√5.', 'Using one of the intercepts (3 or 6) as the distance.'),
  mc('geo-051', 4, 'similar figures', 'Two triangles are similar, and their corresponding sides are in the ratio 3 : 5. The smaller triangle has an area of 18. What is the area of the larger triangle?', ['30', '42', '54', '50', '90'], 3,
    'Areas of similar figures are in the square of the ratio of sides: 9 : 25. If 9 parts are 18, one part is 2, so the larger area is 25 × 2 = <b>50</b>.', 'Scaling the area by 5/3 (giving 30).'),
];
export default tidyGens({
  topic: 'geometry',
  items: GEO_ITEMS,
  gens: [
    { id: 'geo-g01', type: 'nat', level: 2, exams: E, format: 'numeric', sub: 'triangles',
      make(r) {
        const [a, b, c] = choose(r, TRIPLES), k = int(r, 1, 4), ask = int(r, 0, 1);
        const A = a * k, B = b * k, C = c * k;
        return ask === 0
          ? { q: `<p>A right triangle has legs of length ${A} and ${B}. What is the length of the hypotenuse?</p>`, answer: C, tol: 0, A, B, C, ask,
            sol: steps(`Pythagoras: c² = ${A}² + ${B}² = ${A * A} + ${B * B} = ${C * C}.`, `c = √${C * C} = <b>${C}</b>. (It is the ${a}-${b}-${c} triangle scaled by ${k}.)`), trap: 'Adding the legs instead of their squares.' }
          : { q: `<p>A right triangle has a hypotenuse of ${C} and one leg of ${A}. What is the length of the other leg?</p>`, answer: B, tol: 0, A, B, C, ask,
            sol: steps(`b² = ${C}² − ${A}² = ${C * C} − ${A * A} = ${B * B}.`, `b = <b>${B}</b>. Knowing the triples ${a}-${b}-${c} saves the arithmetic.`), trap: 'Adding the squares when you need to subtract (the hypotenuse is the longest side).' };
      },
      verify: (p) => (p.ask === 0 ? Math.hypot(p.A, p.B) : Math.sqrt(p.C * p.C - p.A * p.A)) },
    { id: 'geo-g02', type: 'mcq', level: 2, exams: E, sub: 'angles',
      make(r) {
        const top = choose(r, [20, 30, 36, 40, 50, 70, 80, 100]), base = (180 - top) / 2, ask = int(r, 0, 1);
        const value = ask === 0 ? base : 180 - base, o = numOpts(r, value, [top, 180 - top, base, 180 - base, 90 - top / 2].filter((v) => v !== value), (v) => fmt(v) + '°');
        return { q: ask === 0 ? `<p>In an isosceles triangle, the angle between the two equal sides is ${top}°. What is each of the other two angles?</p>` : `<p>In an isosceles triangle, the angle between the two equal sides is ${top}°. One of the equal sides is extended past the base. What is the exterior angle formed at that base corner?</p>`,
          options: o.options, answer: o.answer, value, top,
          sol: steps(`Angles in a triangle add to 180°. The two base angles are equal: (180 − ${top}) ÷ 2 = ${base}°.`, ask === 1 ? `An exterior angle and its interior angle make a straight line: 180 − ${base} = <b>${180 - base}°</b>.` : `Each is <b>${base}°</b>.`), trap: 'Forgetting that the two base angles share what is left of 180°.' };
      },
      check: (p) => p.value },
    { id: 'geo-g03', type: 'nat', level: 3, exams: E, format: 'numeric', sub: 'circles',
      make(r) {
        const rad = int(r, 2, 12), ask = int(r, 0, 2), PI = Math.PI;
        const v = ask === 0 ? PI * rad * rad : ask === 1 ? 2 * PI * rad : (PI * rad * rad) / 4;
        const what = ['area of the circle', 'circumference of the circle', 'area of a quarter of the circle'][ask];
        return { q: `<p>A circle has a radius of ${rad} cm. What is the ${what}, in ${ask === 1 ? 'centimetres' : 'square centimetres'}, to the nearest tenth? Use the calculator.</p>`, answer: r1(v), tol: 0.06, rad, ask,
          sol: steps(ask === 1 ? `Circumference = 2πr = 2 × π × ${rad} ≈ ${fmt(v, 3)}.` : `Area = πr² = π × ${rad}² = ${rad * rad}π ≈ ${fmt(PI * rad * rad, 3)}${ask === 2 ? `; a quarter is ${fmt(v, 3)}` : ''}.`, `To the nearest tenth: <b>${r1(v)}</b>.`), trap: 'Mixing up πr² (area) and 2πr (circumference), or using the diameter as the radius.' };
      },
      verify: (p) => r1(p.ask === 0 ? Math.PI * p.rad ** 2 : p.ask === 1 ? 2 * Math.PI * p.rad : (Math.PI * p.rad ** 2) / 4) },
    { id: 'geo-g04', type: 'nat', level: 3, exams: E, format: 'numeric', sub: 'coordinate geometry',
      make(r) {
        const x1 = int(r, -6, 6), y1 = int(r, -6, 6), [a, b] = choose(r, TRIPLES), sx = choose(r, [1, -1]), sy = choose(r, [1, -1]), x2 = x1 + sx * a, y2 = y1 + sy * b, ask = int(r, 0, 1);
        const n = (v) => String(v).replace('-', '−');
        if (ask === 0) return { q: `<p>What is the distance between the points (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)})?</p>`, answer: Math.hypot(a, b), tol: 0, x1, y1, x2, y2, ask,
          sol: steps(`Across: ${n(x2)} − ${n(x1)} = ${n(x2 - x1)}. Up: ${n(y2)} − ${n(y1)} = ${n(y2 - y1)}.`, `Distance = √(${a}² + ${b}²) = √${a * a + b * b} = <b>${Math.hypot(a, b)}</b>. The distance formula is Pythagoras on the grid.`), trap: 'Subtracting a negative coordinate wrongly: x2 − (−3) is x2 + 3.' };
        return { q: `<p>A line passes through (${n(x1)}, ${n(y1)}) and (${n(x2)}, ${n(y2)}). What is its slope? Give your answer as a decimal.</p>`, answer: (y2 - y1) / (x2 - x1), tol: 0.005, x1, y1, x2, y2, ask,
          sol: steps(`Slope = rise ÷ run = (${n(y2)} − ${n(y1)}) ÷ (${n(x2)} − ${n(x1)}) = ${n(y2 - y1)} ÷ ${n(x2 - x1)}.`, `= <b>${fmt((y2 - y1) / (x2 - x1), 4).replace('-', '−')}</b>.`), trap: 'Putting run over rise, or subtracting the points in different orders on top and bottom.' };
      },
      verify: (p) => (p.ask === 0 ? Math.hypot(p.x2 - p.x1, p.y2 - p.y1) : (p.y2 - p.y1) / (p.x2 - p.x1)) },
    { id: 'geo-g05', type: 'nat', level: 3, exams: E, format: 'numeric', sub: 'solids',
      make(r) {
        const l = int(r, 2, 12), w = int(r, 2, 10), h = int(r, 2, 9), ask = int(r, 0, 1);
        return ask === 0
          ? { q: `<p>A box measures ${l} cm by ${w} cm by ${h} cm. What is its total surface area, in square centimetres?</p>`, answer: 2 * (l * w + l * h + w * h), tol: 0, l, w, h, ask,
            sol: steps(`Six faces in three equal pairs: ${l} × ${w} = ${l * w}, ${l} × ${h} = ${l * h}, ${w} × ${h} = ${w * h}.`, `Total = 2 × (${l * w} + ${l * h} + ${w * h}) = <b>${2 * (l * w + l * h + w * h)}</b>.`), trap: 'Counting each pair of faces once instead of twice.' }
          : { q: `<p>A box measures ${l} cm by ${w} cm by ${h} cm. A second box has every edge twice as long. How many times the volume of the first box is the volume of the second?</p>`, answer: 8, tol: 0, l, w, h, ask,
            sol: steps('Doubling each of three edges multiplies the volume by 2 × 2 × 2.', `So the second box holds <b>8</b> times as much (${l * w * h} cm³ against ${8 * l * w * h} cm³).`), trap: 'Answering 2: volume grows with the cube of the scale.' };
      },
      verify: (p) => (p.ask === 0 ? 2 * (p.l * p.w + p.l * p.h + p.w * p.h) : 8) },
  ],
}, ['geo-g04']);
