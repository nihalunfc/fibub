// GRE answer formats: Numeric Entry (type the number) and select-all multiple-answer questions.
import { int, choose, shuffle, fmt, steps } from '../grad-quant/_q.js';
import { tidyGens } from '../_util.js';
const E = ['gre'];
const neg = (v) => String(v).replace('-', '−');
// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
const nt = (id, level, sub, q, answer, calc, sol, trap, tol = 0) => ({ id, type: 'nat', level, exams: E, format: 'numeric', sub, q: `<p>${q}</p>`, answer, calc, tol, sol: `<p>${sol}</p>`, ...(trap ? { trap } : {}) });
const ms = (id, level, sub, q, options, answer, sol, trap) => ({ id, type: 'msq', level, exams: E, format: 'multi', sub, q: `<p>${q}</p><p>Select <b>all</b> that apply.</p>`, options, answer, sol: `<p>${sol}</p>`, ...(trap ? { trap } : {}) });
const FORMAT_ITEMS = [
  nt('ne-001', 2, 'rates', 'A cyclist rides 180 km at 60 km/h and then 120 km at 40 km/h. What is her average speed for the whole trip, in km/h?', 50, () => (180 + 120) / (180 / 60 + 120 / 40),
    'Time for the first part: 180 ÷ 60 = 3 h. Second part: 120 ÷ 40 = 3 h. Total distance 300 km in 6 h, so the average speed is 300 ÷ 6 = <b>50</b> km/h.', 'Averaging the two speeds: (60 + 40) ÷ 2 = 50 happens to match here only because the times are equal; in general use total distance over total time.'),
  nt('ne-002', 3, 'percent', 'A shop buys a jacket for 80 dollars, marks the price up by 40%, and then sells it at 25% off the marked price. What is the selling price, in dollars?', 84, () => 80 * 1.4 * 0.75,
    'Marked price = 80 × 1.40 = 112. Discount 25% of 112 = 28. Selling price = 112 − 28 = <b>84</b> dollars.', 'Adding 40% and subtracting 25% as if they were on the same base (a net +15% gives 92).'),
  nt('ne-003', 3, 'mixtures', 'A tank holds 12 litres of a solution that is 25% acid. How many litres of pure water must be added to make the solution 15% acid?', 8, () => (0.25 * 12) / 0.15 - 12,
    'The acid stays at 0.25 × 12 = 3 litres. After adding x litres of water, 3 ÷ (12 + x) = 0.15, so 12 + x = 20 and x = <b>8</b>.', 'Adding the water to the acid only, or using the final volume (20 litres) as the answer.'),
  nt('ne-004', 3, 'algebra', 'The sum of two numbers is 34 and their difference is 8. What is their product?', 273, () => ((34 + 8) / 2) * ((34 - 8) / 2),
    'The larger number is (34 + 8) ÷ 2 = 21 and the smaller is (34 − 8) ÷ 2 = 13. Their product is 21 × 13 = <b>273</b>.', 'Giving the larger number, or the product of the sum and the difference.'),
  nt('ne-005', 4, 'work', 'Machine A can fill an order in 12 hours and machine B can fill it in 18 hours. Working together, how many hours will they take? Give your answer as a decimal.', 7.2, () => 1 / (1 / 12 + 1 / 18),
    'In one hour A does 1/12 of the order and B does 1/18. Together: 1/12 + 1/18 = 3/36 + 2/36 = 5/36 per hour. Time = 36 ÷ 5 = <b>7.2</b> hours.', 'Averaging the two times (15 hours) or adding the rates without inverting.', 0.01),
  nt('ne-006', 4, 'counting', 'How many different arrangements of all the letters of the word BALLOON are there?', 1260, () => 5040 / (2 * 2),
    'There are 7 letters, with L repeated twice and O repeated twice. Arrangements = 7! ÷ (2! × 2!) = 5,040 ÷ 4 = <b>1260</b>.', 'Using 7! (5,040) and ignoring the repeated letters.'),
  nt('ne-007', 3, 'sequences', 'A sequence starts with a<sub>1</sub> = 3, and each later term is found by a<sub>n+1</sub> = 2a<sub>n</sub> − 1. What is a<sub>6</sub>?', 65, () => { let a = 3; for (let i = 1; i < 6; i++) a = 2 * a - 1; return a; },
    'Work term by term: 3, 5, 9, 17, 33, <b>65</b>. (Each term is 1 more than a power of 2 times 2: a<sub>n</sub> = 2<sup>n</sup> + 1.)', 'Stopping one term early: a<sub>6</sub> is the sixth term, so five steps are needed.'),
  nt('ne-008', 5, 'interest', 'An account holds 5000 dollars and earns 4% interest compounded once a year. How much interest, to the nearest dollar, has it earned after 3 years?', 624, () => Math.round(5000 * (1.04 ** 3 - 1)),
    'After 3 years the balance is 5000 × 1.04<sup>3</sup> = 5000 × 1.124864 = 5624.32. The interest is 5624.32 − 5000 = 624.32, which is <b>624</b> to the nearest dollar.', 'Simple interest, 5000 × 0.04 × 3 = 600, ignores interest on interest.'),
  ms('ma-001', 2, 'primes', 'Which of the following numbers are prime?', ['51', '53', '57', '59', '61', '63'], [1, 3, 4],
    '51 = 3 × 17, 57 = 3 × 19 and 63 = 7 × 9 are not prime. 53, 59 and 61 have no divisor other than 1 and themselves, so the answers are <b>53, 59 and 61</b>.', 'Numbers whose digits add to a multiple of 3 are divisible by 3: that rules out 51, 57 and 63 quickly.'),
  ms('ma-002', 3, 'absolute value', 'Which of the following values of x satisfy |x − 3| &lt; 2?', ['0', '1', '2', '3', '4', '5'], [2, 3, 4],
    '|x − 3| &lt; 2 means −2 &lt; x − 3 &lt; 2, so 1 &lt; x &lt; 5. The values strictly between 1 and 5 are <b>2, 3 and 4</b>.', 'Including 1 and 5, where |x − 3| equals 2 exactly and the inequality is strict.'),
  ms('ma-003', 3, 'odd and even', 'n is an integer. Which of the following must be even?', ['n<sup>2</sup> + n', 'n<sup>2</sup> + 1', '3n + 2', 'n<sup>3</sup> − n', '2n + 1', 'n<sup>2</sup> + n + 1'], [0, 3],
    'n<sup>2</sup> + n = n(n + 1) is the product of consecutive integers, so one factor is even. n<sup>3</sup> − n = (n − 1)n(n + 1) contains consecutive integers too, so it is even. The others can be odd: n = 1 gives 3n + 2 = 5 and 2n + 1 = 3, and n = 2 gives n<sup>2</sup> + 1 = 5. Also n<sup>2</sup> + n + 1 is always odd (even plus 1). Answers: <b>n<sup>2</sup> + n and n<sup>3</sup> − n</b>.', 'Testing only n = 2 (even), where many expressions happen to be even.'),
  ms('ma-004', 4, 'exponents', 'Which of the following are equal to 2<sup>10</sup>?', ['4<sup>5</sup>', '8<sup>3</sup>', '32<sup>2</sup>', '2<sup>5</sup> + 2<sup>5</sup>', '1024', '16<sup>3</sup>'], [0, 2, 4],
    'Write each as a power of 2. 4<sup>5</sup> = 2<sup>10</sup>. 8<sup>3</sup> = 2<sup>9</sup>. 32<sup>2</sup> = 2<sup>10</sup>. 2<sup>5</sup> + 2<sup>5</sup> = 2<sup>6</sup>. 1024 = 2<sup>10</sup>. 16<sup>3</sup> = 2<sup>12</sup>. The answers are <b>4<sup>5</sup>, 32<sup>2</sup> and 1024</b>.', 'Treating 2<sup>5</sup> + 2<sup>5</sup> as 2<sup>10</sup>: adding powers does not add exponents.'),
  ms('ma-005', 4, 'triangles', 'Two sides of a triangle have length 5 and 9. Which of the following could be the length of the third side?', ['3', '4', '5', '13', '14', '15'], [2, 3],
    'The third side must be greater than 9 − 5 = 4 and less than 9 + 5 = 14. Of the choices, only <b>5 and 13</b> fit; 4 and 14 are the exact ends and are not allowed.', 'Including the ends, where the triangle would collapse into a straight line.'),
  ms('ma-006', 4, 'median', 'The numbers in the list 3, 5, 8, x, 12 are not in order. For which of these values of x is the median of the list equal to 8?', ['6', '7', '8', '10', '12', '15'], [2, 3, 4, 5],
    'For x ≥ 8 the order is 3, 5, 8, x, 12 or 3, 5, 8, 12, x, and the middle value is 8. For x below 8 (such as 6 or 7), the middle value is x itself. So the answers are <b>8, 10, 12 and 15</b>.', 'Assuming x must lie between the neighbouring values to leave the median unchanged.'),
  ms('ma-007', 5, 'inequalities', 'Which of the following inequalities are true for every real number x?', ['x<sup>2</sup> ≥ x', 'x<sup>2</sup> + 1 &gt; x', '|x| ≥ x', 'x<sup>3</sup> ≥ x', 'x<sup>2</sup> + x ≥ −0.25', 'x<sup>2</sup> + 1 &gt; 2x'], [1, 2, 4],
    'x<sup>2</sup> + 1 − x has no real roots (discriminant −3), so it is always positive. |x| ≥ x always. x<sup>2</sup> + x + 0.25 = (x + 0.5)<sup>2</sup> ≥ 0. The others fail: x = 0.5 breaks x<sup>2</sup> ≥ x, x = −0.5 breaks x<sup>3</sup> ≥ x, and x = 1 gives 2 &gt; 2, which is false. Answers: <b>x<sup>2</sup> + 1 &gt; x, |x| ≥ x and x<sup>2</sup> + x ≥ −0.25</b>.', 'Testing only whole numbers: fractions and negatives break the false ones.'),
  nt('ne-009', 2, 'proportion', 'A recipe uses 3 cups of flour for 24 cookies. How many cups of flour are needed for 100 cookies? Give your answer as a decimal.', 12.5, () => (3 * 100) / 24,
    'Flour per cookie is 3 ÷ 24 = 0.125 cup. For 100 cookies: 100 × 0.125 = <b>12.5</b> cups.', 'Rounding to 12 or 13: a recipe quantity can be a decimal.'),
  nt('ne-010', 2, 'fractions', 'A fuel tank holds 48 litres. A trip uses 3/8 of a full tank. How many litres are left?', 30, () => 48 - (3 / 8) * 48,
    'Used: 3/8 × 48 = 18 litres. Left: 48 − 18 = <b>30</b> litres. (Or 5/8 of 48.)', 'Giving the amount used, 18, instead of the amount left.'),
  nt('ne-011', 3, 'work rates', 'A pool is filled by a pipe in 6 hours, and a drain would empty a full pool in 15 hours. With the pipe and the drain both open, how many hours does it take to fill the empty pool?', 10, () => 1 / (1 / 6 - 1 / 15),
    'The pipe adds 1/6 of the pool each hour and the drain removes 1/15. Net: 1/6 − 1/15 = 5/30 − 2/30 = 3/30 = 1/10 per hour. Filling takes <b>10</b> hours.', 'Adding the two rates instead of subtracting the drain.'),
  nt('ne-012', 3, 'percent', 'A seller sells an item for 126 dollars, which is a 40% profit on what it cost her. What did the item cost her, in dollars?', 90, () => 126 / 1.4,
    'Selling price = cost × 1.40, so cost = 126 ÷ 1.4 = <b>90</b> dollars. Check: 90 × 1.4 = 126.', 'Taking 40% off 126, which gives 75.60 and treats the profit as a percent of the selling price.'),
  nt('ne-013', 3, 'counting', 'How many integers from 100 to 300, inclusive, are multiples of 7?', 28, () => Math.floor(300 / 7) - Math.floor(99 / 7),
    'Multiples of 7 up to 300: 300 ÷ 7 gives 42 (7 × 42 = 294). Multiples up to 99: 99 ÷ 7 gives 14 (7 × 14 = 98). The count from 100 to 300 is 42 − 14 = <b>28</b>. The first is 105 and the last is 294.', 'Dividing the length of the range (200) by 7 and rounding, which can be off by one.'),
  nt('ne-014', 4, 'counting', 'Three-letter codes are made from the letters A, B, C, D, E and F, with no letter used twice. The first letter must be A or E. How many codes are possible?', 40, () => 2 * 5 * 4,
    'First letter: 2 choices (A or E). Second: any of the 5 remaining letters. Third: any of the 4 left. Total 2 × 5 × 4 = <b>40</b>.', 'Using 6 for the second position: the letter already used cannot be used again.'),
  nt('ne-015', 4, 'probability', 'Two fair six-sided dice are rolled. What is the probability that the sum is greater than 9? Give your answer as a decimal rounded to the nearest thousandth.', 0.167, () => 6 / 36,
    'Sums above 9 are 10, 11 and 12: (4,6), (6,4), (5,5), (5,6), (6,5), (6,6), which is 6 outcomes out of 36. 6 ÷ 36 = 1/6 ≈ <b>0.167</b>.', 'Forgetting that (4,6) and (6,4) are different outcomes.', 0.001),
  nt('ne-016', 4, 'growth', 'A town has 2000 people, and its population grows by 10% each year. How many people live there after 3 years?', 2662, () => Math.round(2000 * 1.1 ** 3),
    'Each year multiplies by 1.1: 2000 → 2200 → 2420 → <b>2662</b>.', 'Adding 10% of 2000 three times, which gives 2600.'),
  nt('ne-017', 5, 'integers', 'x and y are positive integers with xy = 72. What is the smallest possible value of x + y?', 17, () => { let m = Infinity; for (let x = 1; x <= 72; x++) if (72 % x === 0) m = Math.min(m, x + 72 / x); return m; },
    'For a fixed product, the sum is smallest when the factors are as close together as possible. The factor pairs of 72 are (1, 72), (2, 36), (3, 24), (4, 18), (6, 12) and (8, 9). The sums are 73, 38, 27, 22, 18 and <b>17</b>.', 'Using √72 ≈ 8.49 twice: x and y must be integers.'),
  nt('ne-018', 5, 'averages', 'The average (arithmetic mean) of six numbers is 20. When one number is removed, the average of the other five is 18. What number was removed?', 30, () => 6 * 20 - 5 * 18,
    'The six numbers total 6 × 20 = 120. The remaining five total 5 × 18 = 90. The removed number is 120 − 90 = <b>30</b>.', 'Subtracting the averages (20 − 18).'),
  ms('ma-008', 2, 'multiples', 'Which of the following numbers are multiples of 6?', ['42', '54', '66', '75', '82', '96'], [0, 1, 2, 5],
    'A multiple of 6 is even and has a digit sum divisible by 3. 42 (digits 6), 54 (9), 66 (12) and 96 (15) pass. 75 is odd and 82 has digit sum 10. Answers: <b>42, 54, 66 and 96</b>.', 'Checking only for divisibility by 3 and picking 75.'),
  ms('ma-009', 3, 'equivalent values', 'Which of the following are equal to 0.25?', ['1/4', '25%', '0.5<sup>2</sup>', '2.5%', '1/5 + 1/20', '0.5 ÷ 0.2'], [0, 1, 2, 4],
    '1/4 = 0.25. 25% = 0.25. 0.5<sup>2</sup> = 0.25. 2.5% = 0.025. 1/5 + 1/20 = 0.2 + 0.05 = 0.25. 0.5 ÷ 0.2 = 2.5. Answers: <b>1/4, 25%, 0.5<sup>2</sup> and 1/5 + 1/20</b>.', 'Mixing up 2.5% (0.025) with 25%.'),
  ms('ma-010', 3, 'quadratic inequalities', 'Which of the following values of x satisfy x<sup>2</sup> − 5x + 6 ≤ 0?', ['1', '2', '2.5', '3', '3.5', '4'], [1, 2, 3],
    'x<sup>2</sup> − 5x + 6 = (x − 2)(x − 3), which is at most 0 when 2 ≤ x ≤ 3. The values in that range, ends included, are <b>2, 2.5 and 3</b>.', 'Leaving out the ends: the inequality is "less than or equal".'),
  ms('ma-011', 4, 'odd and even', 'a and b are both odd integers. Which of the following must be true?', ['a + b is even', 'ab is odd', 'a − b is odd', 'a<sup>2</sup> + b<sup>2</sup> is even', 'a ÷ b is an integer', 'a + b + 1 is even'], [0, 1, 3],
    'Odd + odd = even, so a + b is even. Odd × odd = odd. a − b is even, not odd. Each square is odd, so a<sup>2</sup> + b<sup>2</sup> is even. a ÷ b need not be an integer (3 ÷ 5). a + b + 1 is even + 1, which is odd. Answers: <b>a + b is even, ab is odd and a<sup>2</sup> + b<sup>2</sup> is even</b>.', 'Treating a − b like a sum: subtracting two odd numbers also gives an even number.'),
  ms('ma-012', 2, 'probability', 'Which of the following can be the probability of an event?', ['−0.2', '0', '3/8', '1', '1.25', '100%'], [1, 2, 3, 5],
    'A probability must lie between 0 and 1, ends included. −0.2 is below 0 and 1.25 is above 1. The rest qualify: <b>0, 3/8, 1 and 100%</b>.', 'Excluding 0 and 1: impossible and certain events have these probabilities.'),
  ms('ma-013', 3, 'squares', 'Which of the following numbers are perfect squares?', ['121', '150', '196', '250', '289', '360'], [0, 2, 4],
    '121 = 11<sup>2</sup>, 196 = 14<sup>2</sup> and 289 = 17<sup>2</sup>. 150, 250 and 360 lie between consecutive squares (144 and 169, 225 and 256, 324 and 361). Answers: <b>121, 196 and 289</b>.', 'Judging by the last digit alone: 250 and 150 end in 0, which squares can, but they need an even number of zeros.'),
  ms('ma-014', 5, 'expressions', 'Which of the following are equal to (x − 2)<sup>2</sup> for every real number x?', ['x<sup>2</sup> − 4', 'x<sup>2</sup> − 4x + 4', '(2 − x)<sup>2</sup>', 'x<sup>2</sup> − 2x + 4', 'x(x − 4) + 4', '|x|<sup>2</sup> − 4|x| + 4'], [1, 2, 4],
    '(x − 2)<sup>2</sup> = x<sup>2</sup> − 4x + 4. (2 − x)<sup>2</sup> is the same, since squaring removes the sign. x(x − 4) + 4 = x<sup>2</sup> − 4x + 4. x<sup>2</sup> − 4 and x<sup>2</sup> − 2x + 4 differ (try x = 0). The last works for x ≥ 0 only: at x = −1 it gives 1 − 4 + 4 = 1, while (−1 − 2)<sup>2</sup> = 9. Answers: <b>x<sup>2</sup> − 4x + 4, (2 − x)<sup>2</sup> and x(x − 4) + 4</b>.', 'Writing (x − 2)<sup>2</sup> as x<sup>2</sup> − 4: the middle term is missing.'),
  ms('ma-015', 4, 'lines', 'Which of the following lines pass through the point (3, 5)?', ['y = 2x − 1', 'y = x + 3', 'y = −x + 8', 'y = 5x − 11', '2x + y = 11', 'x − 2y = −7'], [0, 2, 4, 5],
    'Substitute x = 3, y = 5. y = 2x − 1 gives 5, yes. y = x + 3 gives 6, no. y = −x + 8 gives 5, yes. y = 5x − 11 gives 4, no. 2x + y = 6 + 5 = 11, yes. x − 2y = 3 − 10 = −7, yes. Answers: <b>y = 2x − 1, y = −x + 8, 2x + y = 11 and x − 2y = −7</b>.', 'Testing only the form y = mx + b: the other forms work the same way.'),
  nt('ne-019', 2, 'percent', 'A restaurant meal costs 64 dollars before tip. A 15% tip is added to that price. What is the total paid, in dollars?', 73.6, () => 64 * 1.15,
    'The tip is 15% of 64 = 0.15 × 64 = 9.60. The total is 64 + 9.60 = <b>73.6</b> dollars. (Or in one step: 64 × 1.15.)', 'Adding 15 to 64 as if the tip were 15 dollars.', 0.01),
  nt('ne-020', 2, 'scale', 'On a map, 1 centimetre stands for 25 kilometres. Two towns are 7.2 centimetres apart on the map. What is the real distance between them, in kilometres?', 180, () => 7.2 * 25,
    'Each centimetre is 25 km, so 7.2 cm is 7.2 × 25 = <b>180</b> km.', 'Dividing 7.2 by 25 instead of multiplying.'),
  nt('ne-021', 3, 'ratios', 'Blue and yellow paint are mixed in the ratio 3 : 5 to make 40 litres of green. How many more litres of yellow than blue paint are used?', 10, () => 40 * (5 - 3) / (3 + 5),
    'The ratio has 3 + 5 = 8 parts, so one part is 40 ÷ 8 = 5 litres. Blue is 3 × 5 = 15 litres and yellow is 5 × 5 = 25 litres. The difference is 25 − 15 = <b>10</b> litres.', 'Giving the amount of yellow paint (25) rather than the difference.'),
  nt('ne-022', 3, 'consecutive integers', 'The sum of five consecutive integers is 135. What is the largest of the five?', 29, () => 135 / 5 + 2,
    'The middle number of five consecutive integers is their mean: 135 ÷ 5 = 27. The five numbers are 25, 26, 27, 28, 29, so the largest is <b>29</b>.', 'Giving the middle number, 27, which is the mean.'),
  nt('ne-023', 3, 'successive discounts', 'A coat is priced at 250 dollars. The shop takes 20% off, and then a loyalty card takes a further 10% off the reduced price. What is the final price, in dollars?', 180, () => 250 * 0.8 * 0.9,
    'After 20% off: 250 × 0.80 = 200. After a further 10% off: 200 × 0.90 = <b>180</b> dollars.', 'Taking 30% off the original price, which gives 175.'),
  nt('ne-024', 4, 'counting', 'A club of 8 people chooses a committee of 3. Two of the members, Ana and Bo, refuse to serve together. How many different committees are possible?', 50, () => { const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); }; return C(8, 3) - C(6, 1); },
    'All committees: 8C3 = 56. Committees containing both Ana and Bo: the third member is any of the other 6 people, so 6. Allowed committees: 56 − 6 = <b>50</b>.', 'Subtracting 1 (only one committee with both) instead of counting the six possible third members.'),
  nt('ne-025', 4, 'rates', 'Two stations are 500 km apart. A train leaves the first station at 9:00 and travels toward the second at 80 km/h. A second train leaves the second station at 10:00 and travels toward the first at 60 km/h. How many hours after 9:00 do the trains meet?', 4, () => 1 + (500 - 80) / (80 + 60),
    'By 10:00 the first train has covered 80 km, leaving 420 km between the trains. They now close the gap at 80 + 60 = 140 km/h, which takes 420 ÷ 140 = 3 hours. So they meet 1 + 3 = <b>4</b> hours after 9:00 (at 13:00).', 'Dividing 500 by 140 and ignoring the one-hour head start.'),
  nt('ne-026', 4, 'probability', 'Two different cards are drawn at random from five cards numbered 1, 2, 3, 4 and 5. What is the probability that the sum of the two numbers is even? Give your answer as a decimal.', 0.4, () => { let e = 0, t = 0; for (let a = 1; a <= 5; a++) for (let b = a + 1; b <= 5; b++) { t++; if ((a + b) % 2 === 0) e++; } return e / t; },
    'There are 5C2 = 10 equally likely pairs. The sum is even when both cards are odd (1, 3, 5 give 3 pairs) or both are even (2, 4 give 1 pair): 4 pairs in all. The probability is 4 ÷ 10 = <b>0.4</b>.', 'Using 1/2 because "half of the numbers are even". There are three odd cards but only two even ones.', 0.001),
  nt('ne-027', 5, 'absolute value', 'How many integers x satisfy |2x − 7| ≤ 9?', 10, () => { let n = 0; for (let x = -50; x <= 50; x++) if (Math.abs(2 * x - 7) <= 9) n++; return n; },
    '|2x − 7| ≤ 9 means −9 ≤ 2x − 7 ≤ 9, so −2 ≤ 2x ≤ 16 and −1 ≤ x ≤ 8. The integers from −1 to 8 inclusive number 8 − (−1) + 1 = <b>10</b>.', 'Counting 8 − (−1) = 9 and forgetting to include both ends.'),
  nt('ne-028', 5, 'interest', 'A sum of money doubles in 8 years at a fixed rate of simple interest. In how many years from the start will it triple?', 16, () => 8 * (3 - 1) / (2 - 1),
    'To double, the interest must equal the original sum, which takes 8 years. So each 8 years adds one original sum. To triple, the interest must be twice the original sum: 2 × 8 = <b>16</b> years.', 'Answering 12 by scaling 8 years by 3/2. Doubling needs interest equal to 1 times the sum, tripling needs 2 times, so the time doubles.'),
  ms('ma-016', 2, 'even and odd', 'Which of the following numbers are even?', ['14', '27', '38', '51', '60', '73'], [0, 2, 4],
    'A whole number is even when its units digit is 0, 2, 4, 6 or 8. That gives <b>14, 38 and 60</b>.', 'Looking at the tens digit instead of the units digit.'),
  ms('ma-017', 3, 'comparing decimals', 'Which of the following numbers are greater than 1/3 and less than 1/2?', ['0.30', '0.35', '0.40', '0.45', '0.50', '0.55'], [1, 2, 3],
    '1/3 ≈ 0.333 and 1/2 = 0.5. The values strictly between them are <b>0.35, 0.40 and 0.45</b>. 0.30 is below 1/3 and 0.50 is not less than 1/2.', 'Treating 1/3 as 0.30 or including 0.50, which equals 1/2.'),
  ms('ma-018', 3, 'square roots', 'For which of the following values of x is √(x − 4) a real number?', ['−4', '0', '3', '4', '4.5', '9'], [3, 4, 5],
    'A square root is real only when the quantity under it is zero or positive: x − 4 ≥ 0, so x ≥ 4. The values are <b>4, 4.5 and 9</b>. At x = 4 the root is 0, which is real.', 'Leaving out 4 because the root is zero.'),
  ms('ma-019', 4, 'multiples', 'n is a multiple of 12. Which of the following must also divide n?', ['2', '3', '8', '9', '4', '6'], [0, 1, 4, 5],
    'Every divisor of 12 divides n: 2, 3, 4 and 6 do. But 8 and 9 do not divide 12, so n = 12 is a counterexample for both. The answers are <b>2, 3, 4 and 6</b>.', 'Choosing 8 or 9 because they are "close" to factors of 12.'),
  ms('ma-020', 4, 'quadratic inequalities', 'Which of the following values of x satisfy x<sup>2</sup> &gt; 9?', ['−4', '−3', '0', '3', '3.5', '5'], [0, 4, 5],
    'x<sup>2</sup> &gt; 9 means x &gt; 3 or x &lt; −3. So −4, 3.5 and 5 work. At x = ±3 the square equals 9, which is not greater, and 0 gives 0. The answers are <b>−4, 3.5 and 5</b>.', 'Forgetting the negative side, or including the boundary values ±3.'),
  ms('ma-021', 4, 'equivalent values', 'Which of the following are equal to 1/8?', ['0.125', '12.5%', '2<sup>−3</sup>', '1/16 + 1/16', '0.18', '(1/4) ÷ 4'], [0, 1, 2, 3],
    '1/8 = 0.125 = 12.5%, 2<sup>−3</sup> = 1/8, and 1/16 + 1/16 = 2/16 = 1/8. But 0.18 is not 0.125, and (1/4) ÷ 4 = 1/16. The answers are <b>0.125, 12.5%, 2<sup>−3</sup> and 1/16 + 1/16</b>.', 'Dividing 1/4 by 4 and thinking it gives 1/8: dividing by 4 quarters the fraction again.'),
  ms('ma-022', 5, 'probability', 'A fair six-sided die is rolled once. For which of the following events is the probability exactly 1/3?', ['The number is less than 3', 'The number is even and greater than 2', 'The number is a multiple of 3', 'The number is prime', 'The number is a multiple of 4', 'The number is greater than 4'], [0, 1, 2, 5],
    'Count the favourable faces out of 6. Less than 3: {1, 2}. Even and greater than 2: {4, 6}. Multiple of 3: {3, 6}. Greater than 4: {5, 6}. Each has 2 faces, so 2/6 = 1/3. Prime is {2, 3, 5}, which is 1/2, and multiple of 4 is {4}, which is 1/6.', 'Counting "even and greater than 2" as {2, 4, 6}, forgetting the condition "greater than 2".'),
  ms('ma-023', 5, 'inequalities', 'x is a number with 0 &lt; x &lt; 1. Which of the following must be greater than 1, whatever such x is chosen?', ['1 ÷ x', 'x + 1', 'x<sup>2</sup>', '√x', '2x', '1 ÷ x<sup>2</sup>'], [0, 1, 5],
    'Dividing 1 by a number between 0 and 1 gives more than 1, so 1 ÷ x and 1 ÷ x<sup>2</sup> work. Adding 1 to a positive number gives more than 1. But x<sup>2</sup> and √x stay below 1, and 2x is below 1 when x = 0.3. The answers are <b>1 ÷ x, x + 1 and 1 ÷ x<sup>2</sup></b>.', 'Choosing 2x because it is greater than 1 for x = 0.8; "must" means for every allowed x.'),
  nt('ne-029', 2, 'unit conversion', 'A ribbon 2.4 metres long is cut into pieces that are each 15 centimetres long, with no ribbon left over. How many pieces are there?', 16, () => 240 / 15,
    '2.4 metres is 240 centimetres. 240 ÷ 15 = <b>16</b> pieces.', 'Dividing 2.4 by 15 without first converting metres to centimetres.'),
  nt('ne-030', 2, 'ratios', 'The ratio of Priya\'s age to her brother\'s age is 5 : 3, and together they are 56 years old. How old is Priya?', 35, () => (56 * 5) / 8,
    'The ratio has 5 + 3 = 8 parts, so one part is 56 ÷ 8 = 7 years. Priya has 5 parts: 5 × 7 = <b>35</b>.', 'Dividing by 5 or by 3 instead of by the total number of parts, 8.'),
  nt('ne-031', 3, 'permutations', 'How many different arrangements are there of the six letters in the word MALLET?', 360, () => { const f = (n) => (n <= 1 ? 1 : n * f(n - 1)); return f(6) / f(2); },
    'Six letters could be arranged in 6! = 720 ways, but the two L\'s are identical, so swapping them gives the same word. Divide by 2!: 720 ÷ 2 = <b>360</b>.', 'Leaving out the division for the repeated letter (720).'),
  nt('ne-032', 3, 'divisors', 'How many positive divisors does 360 have?', 24, () => { let c = 0; for (let d = 1; d <= 360; d++) if (360 % d === 0) c++; return c; },
    '360 = 2<sup>3</sup> × 3<sup>2</sup> × 5. The number of divisors is (3 + 1)(2 + 1)(1 + 1) = 4 × 3 × 2 = <b>24</b>.', 'Counting only the prime factors (3 different primes) or forgetting to add 1 to each exponent.'),
  nt('ne-033', 3, 'exponential decay', 'A sample of a substance loses half of its mass every 6 days. It starts at 320 grams. How many grams remain after 24 days?', 20, () => 320 / 2 ** (24 / 6),
    'In 24 days there are 24 ÷ 6 = 4 half-lives. The mass is halved four times: 320 → 160 → 80 → 40 → <b>20</b> grams.', 'Dividing by 4 once (80) instead of halving four times.'),
  nt('ne-034', 3, 'systems of equations', 'Three notebooks and two pens cost 13.50 dollars. One notebook and four pens cost 9.50 dollars. What is the price of one pen, in dollars?', 1.5, () => { const n = (13.5 * 4 - 2 * 9.5) / (3 * 4 - 2), p = (9.5 - n) / 4; return p; },
    'Let n be the price of a notebook and p the price of a pen: 3n + 2p = 13.5 and n + 4p = 9.5. From the second, n = 9.5 − 4p. Substituting: 28.5 − 12p + 2p = 13.5, so 10p = 15 and p = <b>1.5</b> dollars. (Then n = 3.5, and 3 × 3.5 + 2 × 1.5 = 13.5.)', 'Dividing the total of the first purchase by the number of items.', 0.01),
  nt('ne-035', 4, 'remainders', 'What is the remainder when 7<sup>25</sup> is divided by 5?', 2, () => { let r = 1; for (let i = 0; i < 25; i++) r = (r * 7) % 5; return r; },
    'Only the remainder of 7 matters: 7 leaves 2 when divided by 5, so work with powers of 2. The remainders of 7, 7<sup>2</sup>, 7<sup>3</sup>, 7<sup>4</sup> are 2, 4, 3, 1, and then the cycle repeats every 4. Since 25 = 4 × 6 + 1, the remainder is the same as for 7<sup>1</sup>: <b>2</b>.', 'Using the units digit 7 as the remainder instead of reducing it modulo 5.'),
  nt('ne-036', 4, 'combinations', 'A committee of 3 people is chosen from 5 men and 4 women, and it must include at least one woman. How many different committees are possible?', 74, () => { const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return Math.round(r); }; return C(9, 3) - C(5, 3); },
    'Count all committees and remove the ones with no woman. All committees: C(9, 3) = 84. Committees of only men: C(5, 3) = 10. So 84 − 10 = <b>74</b>.', 'Choosing one woman first and then any two others, which counts some committees more than once.'),
  nt('ne-037', 4, 'work rates', 'An empty pool has an inlet pipe that alone fills it in 6 hours and a drain that alone empties a full pool in 9 hours. With both open, how many hours does it take to fill the empty pool?', 18, () => 1 / (1 / 6 - 1 / 9),
    'Per hour the inlet adds 1/6 of the pool and the drain removes 1/9. The net rate is 1/6 − 1/9 = 3/18 − 2/18 = 1/18 of the pool per hour. So it takes <b>18</b> hours.', 'Subtracting the times (6 − 9) or adding the rates instead of subtracting them.'),
  nt('ne-038', 5, 'counting', 'How many integers from 1 to 200, inclusive, are divisible by exactly one of 4 and 6, and not by both?', 51, () => { let c = 0; for (let n = 1; n <= 200; n++) if ((n % 4 === 0) !== (n % 6 === 0)) c++; return c; },
    'Multiples of 4: 50. Multiples of 6: 33. Multiples of both are multiples of 12: 16. Divisible by exactly one: (50 − 16) + (33 − 16) = 34 + 17 = <b>51</b>.', 'Using 50 + 33 − 16 = 67, which counts "at least one", not "exactly one".'),
  nt('ne-039', 5, 'probability', 'A bag holds 4 red and 6 green marbles. Two marbles are drawn at random without replacement. What is the probability, as a percent to the nearest tenth, that they are different colours?', 53.3, () => Math.round(((2 * 4 * 6) / (10 * 9)) * 1000) / 10,
    'Two orders give different colours: red then green is (4/10)(6/9) = 24/90, and green then red is (6/10)(4/9) = 24/90. The total is 48/90 = 8/15 ≈ 0.5333, or <b>53.3</b>%.', 'Counting only one order (26.7%), or treating the draws as independent.', 0.05),
  ms('ma-024', 2, 'factors', 'Which of the following are factors of 84?', ['6', '8', '12', '16', '21', '28'], [0, 2, 4, 5],
    '84 = 2<sup>2</sup> × 3 × 7. Check: 84 ÷ 6 = 14, 84 ÷ 12 = 7, 84 ÷ 21 = 4 and 84 ÷ 28 = 3, all whole numbers. But 84 ÷ 8 = 10.5 and 84 ÷ 16 = 5.25. The answers are <b>6, 12, 21 and 28</b>.', 'Skipping the check and picking 8 because it is a multiple of 4.'),
  ms('ma-025', 2, 'divisibility', 'Which of the following numbers are divisible by both 3 and 4?', ['124', '132', '144', '156', '210', '228'], [1, 2, 3, 5],
    'A number divisible by both 3 and 4 is divisible by 12. 132 = 12 × 11, 144 = 12 × 12, 156 = 12 × 13 and 228 = 12 × 19. 124 is not a multiple of 3 (digit sum 7), and 210 is not a multiple of 4 (last two digits 10). The answers are <b>132, 144, 156 and 228</b>.', 'Checking divisibility by 4 only, which accepts 124.'),
  ms('ma-026', 3, 'scientific notation', 'Which of the following are greater than 4.5 × 10<sup>3</sup>?', ['4,600', '0.5 × 10<sup>4</sup>', '45 × 10<sup>2</sup>', '3.9 × 10<sup>4</sup>', '4.4 × 10<sup>3</sup>', '0.046 × 10<sup>5</sup>'], [0, 1, 3, 5],
    'Write each as an ordinary number. 4.5 × 10<sup>3</sup> = 4,500. Then 4,600 &gt; 4,500; 0.5 × 10<sup>4</sup> = 5,000; 3.9 × 10<sup>4</sup> = 39,000; and 0.046 × 10<sup>5</sup> = 4,600. But 45 × 10<sup>2</sup> = 4,500 is equal, not greater, and 4.4 × 10<sup>3</sup> = 4,400 is smaller. The answers are <b>4,600; 0.5 × 10<sup>4</sup>; 3.9 × 10<sup>4</sup> and 0.046 × 10<sup>5</sup></b>.', 'Looking at the power of 10 only and not at the leading number.'),
  ms('ma-027', 3, 'quadratic inequalities', 'Let f(x) = x<sup>2</sup> − 6x + 5. For which of the following values of x is f(x) negative?', ['0', '1', '2', '3', '4', '5'], [2, 3, 4],
    'Factor: f(x) = (x − 1)(x − 5), which is negative between the roots 1 and 5. So f(2) = −3, f(3) = −4 and f(4) = −3 are negative. At x = 1 and x = 5, f is 0, and at x = 0, f is 5. The answers are <b>2, 3 and 4</b>.', 'Including the roots 1 and 5, where the value is zero, not negative.'),
  ms('ma-028', 4, 'ratios', 'The positive numbers a, b and c satisfy a : b = 2 : 3 and b : c = 4 : 5. Which of the following must be true?', ['a &lt; b', 'b &lt; c', 'a + b &lt; c', 'c &gt; 2a', 'a/c = 8/15', 'b is the average of a and c'], [0, 1, 4],
    'Match b: a : b = 8 : 12 and b : c = 12 : 15, so a : b : c = 8 : 12 : 15. Then a &lt; b and b &lt; c are true, and a/c = 8/15. But a + b = 20 parts is more than c = 15 parts, 2a = 16 parts is more than c = 15, and the average of a and c is 11.5 parts, not 12. The answers are <b>a &lt; b, b &lt; c and a/c = 8/15</b>.', 'Combining the ratios without first making the two values of b equal.'),
  ms('ma-029', 4, 'exponents', 'For which of the following is the value an integer?', ['√(2<sup>6</sup>)', '8<sup>2/3</sup>', '16<sup>3/4</sup>', '27<sup>1/2</sup>', '9<sup>−1/2</sup>', '125<sup>1/3</sup>'], [0, 1, 2, 5],
    '√(2<sup>6</sup>) = 2<sup>3</sup> = 8. 8<sup>2/3</sup> = (∛8)<sup>2</sup> = 4. 16<sup>3/4</sup> = (⁴√16)<sup>3</sup> = 2<sup>3</sup> = 8. 125<sup>1/3</sup> = 5. But 27<sup>1/2</sup> = √27 is not a whole number, and 9<sup>−1/2</sup> = 1/3. The answers are <b>√(2<sup>6</sup>), 8<sup>2/3</sup>, 16<sup>3/4</sup> and 125<sup>1/3</sup></b>.', 'Treating a negative exponent as giving a negative number.'),
  ms('ma-030', 5, 'factor pairs', 'x and y are integers with x &gt; y &gt; 0 and xy = 36. Which of the following could be the value of x − y?', ['5', '9', '16', '20', '27', '35'], [0, 1, 2, 5],
    'List the factor pairs of 36 with x &gt; y: (36, 1), (18, 2), (12, 3), (9, 4). Their differences are 35, 16, 9 and 5. (The pair 6 × 6 is excluded since x &gt; y.) So the possible values are <b>5, 9, 16 and 35</b>; 20 and 27 never occur.', 'Including 6 and 6 (difference 0), or missing the pair 36 and 1.'),
];
export default tidyGens({
  topic: 'formats',
  items: FORMAT_ITEMS,
  gens: [
    { id: 'ne-g01', type: 'nat', level: 2, exams: E, format: 'numeric', sub: 'numeric entry',
      make(r) {
        const k = int(r, 0, 2);
        if (k === 0) { const w = int(r, 3, 12), l = w + int(r, 2, 9), P = 2 * (w + l);
          return { q: `<p>A rectangle has a perimeter of ${P} cm and a length ${l - w} cm longer than its width. What is its area, in square centimetres?</p>`, answer: w * l, tol: 0, k, w, l,
            sol: steps(`Width w, length w + ${l - w}. Perimeter: 2(w + w + ${l - w}) = ${P}, so 2w + ${l - w} = ${P / 2} and w = ${w}.`, `Length = ${l}. Area = ${w} × ${l} = <b>${w * l}</b>.`), trap: 'Typing the perimeter or a side instead of the area. Re-read what is asked before you type.' }; }
        if (k === 1) { const n = choose(r, [20, 25, 40, 50]), p = choose(r, [10, 15, 20, 30, 35]), part = (n * p) / 100;
          return { q: `<p>In a class of ${n} students, ${part} walk to school. What percent of the class walks to school?</p><p>Give your answer as a number of percent, without the % sign.</p>`, answer: p, tol: 0, k, n, part,
            sol: steps(`Percent = part ÷ whole × 100 = ${part} ÷ ${n} × 100 = <b>${p}</b>.`), trap: 'Typing 0.' + String(p).padStart(2, '0') + ' (the decimal) when the box asks for percent.' }; }
        const a = int(r, 2, 9), b = int(r, 1, 20), x = int(r, -6, 12), c = a * x + b;
        return { q: `<p>If ${a}x + ${b} = ${neg(c)}, what is the value of x?</p>`, answer: x, tol: 0, k, a, b, c,
          sol: steps(`Subtract ${b}: ${a}x = ${neg(c - b)}.`, `Divide by ${a}: x = <b>${neg(x)}</b>.`), trap: 'Sign slips when the answer is negative: type the minus sign.' };
      },
      verify: (p) => (p.k === 0 ? p.w * p.l : p.k === 1 ? (p.part / p.n) * 100 : (p.c - p.b) / p.a) },
    { id: 'ma-g01', type: 'msq', level: 3, exams: E, format: 'multi', sub: 'select all',
      make(r) {
        const a = int(r, 2, 4), lo = int(r, -4, 3), hi = lo + int(r, 3, 6), c = int(r, -3, 3);
        // lo < a x + c < hi  → (lo − c)/a < x < (hi − c)/a
        const L = (lo - c) / a, H = (hi - c) / a, start = Math.floor(L) - 1, xs = Array.from({ length: 7 }, (_, i) => start + i);
        const answer = xs.map((x, i) => (x > L && x < H ? i : -1)).filter((i) => i >= 0);
        if (!answer.length) return this.make(r);
        return { q: `<p>Which of the following integers x satisfy ${neg(lo)} &lt; ${a}x ${c < 0 ? '−' : '+'} ${Math.abs(c)} &lt; ${neg(hi)}?</p><p>Select <b>all</b> that apply.</p>`, options: xs.map(neg), answer,
          sol: steps(`Subtract ${neg(c)} from every part: ${neg(lo - c)} &lt; ${a}x &lt; ${neg(hi - c)}.`, `Divide by ${a}: ${fmt(L, 3).replace('-', '−')} &lt; x &lt; ${fmt(H, 3).replace('-', '−')}.`, `The integers in that range: <b>${answer.map((i) => neg(xs[i])).join(', ')}</b>.`),
          trap: 'Including the end values: the signs are strict (&lt;), so a value that makes the expression equal to an end is not allowed.' };
      } },
    { id: 'ma-g02', type: 'msq', level: 3, exams: E, format: 'multi', sub: 'select all',
      make(r) {
        const N = choose(r, [24, 36, 48, 60, 72, 90]), m = choose(r, [2, 3]), divs = []; for (let d = 1; d <= N; d++) if (N % d === 0) divs.push(d);
        const right = divs.filter((d) => d % m === 0), wrongs = [...divs.filter((d) => d % m !== 0), ...[N + m, 2 * m * 7, m * 11].filter((d) => N % d !== 0)];
        const opts = shuffle(r, [...shuffle(r, right).slice(0, int(r, 2, 4)), ...shuffle(r, wrongs).slice(0, 3)]).sort((a, b) => a - b);
        const answer = opts.map((d, i) => (N % d === 0 && d % m === 0 ? i : -1)).filter((i) => i >= 0);
        return { q: `<p>n is a positive divisor of ${N} and n is a multiple of ${m}. Which of the following could be n?</p><p>Select <b>all</b> that apply.</p>`, options: opts.map(String), answer,
          sol: `<p>Check each choice twice: does it divide ${N}, and is it a multiple of ${m}?</p><ul>${opts.map((d) => `<li>${d}: ${N % d === 0 ? 'divides ' + N : 'does not divide ' + N}; ${d % m === 0 ? 'a multiple of ' + m : 'not a multiple of ' + m} → ${N % d === 0 && d % m === 0 ? '<b>yes</b>' : 'no'}</li>`).join('')}</ul>`,
          trap: 'Stopping after the first right choice. Select-all questions need every right choice and no wrong one.' };
      } },
    { id: 'ne-g02', type: 'nat', level: 3, exams: E, format: 'numeric', sub: 'numeric entry',
      make(r) {
        const k = int(r, 0, 1);
        if (k === 0) { const n = choose(r, [4, 5, 6]), m = int(r, 12, 40), xs = Array.from({ length: n - 1 }, () => int(r, m - 10, m + 10)), last = n * m - xs.reduce((a, b) => a + b, 0);
          return { q: `<p>The average (arithmetic mean) of ${n} numbers is ${m}. ${['Three', 'Four', 'Five'][n - 4]} of them are ${xs.join(', ')}. What is the remaining number?</p>`, answer: last, tol: 0, k, n, m, xs,
            sol: steps(`The total of all ${n} numbers is ${n} × ${m} = ${n * m}.`, `The known numbers add to ${xs.reduce((a, b) => a + b, 0)}.`, `The remaining number is ${n * m} − ${xs.reduce((a, b) => a + b, 0)} = <b>${neg(last)}</b>.`), trap: 'Averaging the known numbers instead of working with the total.' }; }
        const a = choose(r, [40, 50, 60, 80, 120, 150, 200, 250]), p = choose(r, [-40, -25, -20, -10, 10, 20, 25, 30, 50, 75]), b = (a * (100 + p)) / 100;
        return { q: `<p>A price changed from ${a} dollars to ${b} dollars. By what percent did it change? Give a negative number for a fall.</p>`, answer: p, tol: 0, k, a, b,
          sol: steps(`Percent change = (new − old) ÷ old × 100.`, `(${b} − ${a}) ÷ ${a} × 100 = <b>${neg(p)}</b>.`), trap: 'Dividing by the new price instead of the old one.' };
      },
      verify: (p) => (p.k === 0 ? p.n * p.m - p.xs.reduce((a, b) => a + b, 0) : ((p.b - p.a) / p.a) * 100) },
    { id: 'ma-g03', type: 'msq', level: 3, exams: E, format: 'multi', sub: 'select all',
      make(r) {
        const k = choose(r, [4, 9, 16, 25]), s = Math.sqrt(k), cand = [-s - 1, -s, -s + 0.5, -1, 0, 0.5, s - 0.5, s, s + 1], opts = shuffle(r, cand).slice(0, 6).sort((a, b) => a - b);
        const answer = opts.map((x, i) => (x * x < k ? i : -1)).filter((i) => i >= 0);
        if (!answer.length || answer.length === opts.length) return this.make(r);
        return { q: `<p>Which of the following values of x satisfy x² &lt; ${k}?</p><p>Select <b>all</b> that apply.</p>`, options: opts.map((x) => neg(fmt(x, 3))), answer,
          sol: steps(`x² &lt; ${k} means −${s} &lt; x &lt; ${s}: x lies strictly between −${s} and ${s}.`, `So the values are <b>${answer.map((i) => neg(fmt(opts[i], 3))).join(', ')}</b>.`),
          trap: `Forgetting negative values (−${s - 0.5} works too), or including ±${s}, where x² equals ${k} exactly.` };
      } },
  ],
}, ['ma-g01']);
