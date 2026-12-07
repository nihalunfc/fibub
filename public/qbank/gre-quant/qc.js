// GRE Quantitative Comparison: Quantity A against Quantity B, with the four fixed answers.
// Fixed-number questions are worked out exactly; questions with unknowns are tested over many allowed values,
// and the solution shows the values that settle it (the plug-in method from lesson 2.2).
import { int, choose, fmt, frac, gcd } from '../grad-quant/_q.js';
import { QC, qc, compare, explain } from './_qc.js';
import { tidyGens } from '../_util.js';
const E = ['gre'];
const num = (v) => fmt(v, 4).replace(/^-/, '−');
const R = [-10, -3, -2, -1.5, -1, -0.5, -0.25, 0, 0.25, 0.5, 0.9, 1, 1.5, 2, 3, 10];
const RD = [...R, -100, -7, -0.75, -0.1, 0.1, 0.3, 0.75, 0.99, 1.01, 1.2, 4, 7, 100];
const P2 = (S) => { const o = []; for (const a of S) for (const b of S) o.push([a, b]); return o; };
const sx = (c) => `x = ${num(c)}`, sxy = ([a, b], n = ['x', 'y']) => `${n[0]} = ${num(a)}, ${n[1]} = ${num(b)}`;
// Families with unknowns: given (the condition), A and B as text and as functions, the cases, how to name a case.
const FAM = [
  (r) => ({ given: 'x > 0', A: 'x', B: 'x²', fa: (x) => x, fb: (x) => x * x, ok: (x) => x > 0, tip: 'Squares of numbers between 0 and 1 are smaller than the numbers. Always try a fraction.' }),
  (r) => { const k = int(r, 1, 3); return { given: `x > ${k}`, A: 'x²', B: `${k}x`, fa: (x) => x * x, fb: (x) => k * x, ok: (x) => x > k, tip: `x² − ${k}x = x(x − ${k}), which is positive when x > ${k}.` }; },
  (r) => ({ given: '0 < x < 1', A: 'x', B: 'x³', fa: (x) => x, fb: (x) => x ** 3, ok: (x) => x > 0 && x < 1, tip: 'Multiplying by a number between 0 and 1 makes a positive number smaller.' }),
  (r) => ({ given: 'x < 0', A: 'x', B: 'x³', fa: (x) => x, fb: (x) => x ** 3, ok: (x) => x < 0, tip: 'Negative numbers behave differently above and below −1. Try −2 and −0.5.' }),
  (r) => ({ given: 'x is an integer and x ≠ 0', A: 'x²', B: '|x|', fa: (x) => x * x, fb: (x) => Math.abs(x), ok: (x) => Number.isInteger(x) && x !== 0, tip: 'Try 1 and −1, where x² and |x| are equal, then 2.' }),
  (r) => { const k = int(r, 2, 9); return { given: `x + y = ${2 * k} and x > y`, A: 'x', B: String(k), fa: ([x]) => x, fb: () => k, ok: ([x, y]) => Math.abs(x + y - 2 * k) < 1e-9 && x > y, two: true, cases: () => { const o = []; for (let d = 0.5; d <= 20; d += 0.5) o.push([k + d / 2, k - d / 2]); return o; }, tip: `If two numbers add to ${2 * k}, their average is ${k}; the larger one is above the average.` }; },
  (r) => ({ given: 'a > b > 0', A: 'a ÷ b', B: 'b ÷ a', fa: ([a, b]) => a / b, fb: ([a, b]) => b / a, ok: ([a, b]) => a > b && b > 0, two: true, names: ['a', 'b'], tip: 'a ÷ b is more than 1 and b ÷ a is less than 1.' }),
  (r) => ({ given: 'xy > 0', A: 'x', B: 'y', fa: ([x]) => x, fb: ([, y]) => y, ok: ([x, y]) => x * y > 0, two: true, tip: 'xy > 0 only says x and y have the same sign. It says nothing about which is bigger.' }),
  (r) => { const k = int(r, 2, 5); return { given: 'x > 0', A: `(x + ${k})²`, B: `x² + ${k * k}`, fa: (x) => (x + k) ** 2, fb: (x) => x * x + k * k, ok: (x) => x > 0, tip: `(x + ${k})² = x² + ${2 * k}x + ${k * k}. The middle term ${2 * k}x is positive when x > 0.` }; },
  (r) => { const k = int(r, 2, 9); return { given: 'n is a positive integer', A: `(−1)<sup>2n</sup> × ${k}`, B: String(k), fa: () => k, fb: () => k, ok: (x) => Number.isInteger(x) && x > 0, tip: '2n is even, so (−1) to the power 2n is always 1.' }; },
  (r) => { const k = int(r, 2, 6); return { given: 'x ≠ 0', A: `(${k}x²) ÷ x`, B: `${k}x`, fa: (x) => (k * x * x) / x, fb: (x) => k * x, ok: (x) => x !== 0, tip: 'Simplify first: x² ÷ x = x when x is not 0. Both sides are the same expression.' }; },
  (r) => ({ given: 'x ≠ 0', A: 'x² + 1', B: '2x', fa: (x) => x * x + 1, fb: (x) => 2 * x, ok: (x) => x !== 0, tip: 'x² + 1 − 2x = (x − 1)², which is 0 at x = 1 and positive otherwise.' }),
];
function fixed(r) {
  const k = int(r, 0, 4);
  if (k === 0) { const p = choose(r, [12, 15, 20, 25, 30, 40]), n = choose(r, [40, 60, 75, 80, 120]), sw = r() < 0.4; const q = sw ? n : p + choose(r, [-5, 5]), m = sw ? p : n;
    return { A: `${p}% of ${n}`, B: `${q}% of ${m}`, a: (p * n) / 100, b: (q * m) / 100, work: `${p}% of ${n} = ${p} × ${n} ÷ 100. ${q}% of ${m} = ${q} × ${m} ÷ 100. `, tip: 'p% of n always equals n% of p: both are p × n ÷ 100.' }; }
  if (k === 1) { const a = int(r, 2, 8), b = a + int(r, 1, 3), c = a + int(r, 1, 3), d = c + (b - a) + choose(r, [-1, 0, 1]); if (gcd(c, d) !== 1 && c * b === a * d) return fixed(r);
    return { A: frac(a, b), B: frac(c, d), a: a / b, b: c / d, work: `Cross-multiply: ${a} × ${d} = ${a * d} against ${c} × ${b} = ${c * b}. `, tip: 'To compare a/b with c/d (all positive), compare a × d with c × b.' }; }
  if (k === 2) { const e = int(r, 6, 12), f = int(r, 2, 4);
    return { A: `2<sup>${e}</sup>`, B: `${e}<sup>${f}</sup>`, a: 2 ** e, b: e ** f, work: '', tip: 'Work out small powers exactly; they are rarely as big or small as they look.' }; }
  if (k === 3) { const p = choose(r, [10, 20, 25, 50]), x = choose(r, [80, 100, 200, 400]);
    return { A: `A price of ${x} dollars after a rise of ${p}% and then a fall of ${p}%`, B: `${x} dollars`, a: x * (1 + p / 100) * (1 - p / 100), b: x, work: `${x} × ${1 + p / 100} × ${1 - p / 100} = ${num(x * (1 + p / 100) * (1 - p / 100))}. `, tip: 'A rise and a fall of the same percent never cancel: the fall is taken from a bigger number.' }; }
  const s = int(r, 1, 20), n = choose(r, [5, 7, 9]), mid = s + (n - 1) / 2, off = choose(r, [0, 0, 1, -1]);
  return { A: `The average (arithmetic mean) of the ${n} consecutive integers from ${s} to ${s + n - 1}`, B: String(mid + off), a: mid, b: mid + off, work: `Evenly spaced numbers: the average is the middle one, (${s} + ${s + n - 1}) ÷ 2 = ${mid}. `, tip: 'For evenly spaced numbers, average = middle value = (first + last) ÷ 2.' };
}
const swap = (F) => ({ ...F, A: F.B, B: F.A, fa: F.fb, fb: F.fa, a: F.b, b: F.a });
// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
const qi = (id, level, sub, q, a, b, answer, sol, trap) => ({ id, type: 'mcq', level, exams: E, format: 'qc', sub, q: `<p>${q}</p>${qc(a, b)}`, options: QC.slice(), answer, sol: `<p>${sol}</p><p><b>Answer ${'ABCD'[answer]}:</b> ${QC[answer]}</p>`, ...(trap ? { trap } : {}) });
const QC_ITEMS = [
  qi('qc-001', 2, 'percent', 'Compare the two quantities.', '15% of 80', '80% of 15', 2,
    '15% of 80 = 0.15 × 80 = 12 and 80% of 15 = 0.80 × 15 = 12. In general, x% of y always equals y% of x, because both are xy ÷ 100.', 'Assuming the bigger percentage gives the bigger answer without checking the number it is taken of.'),
  qi('qc-002', 3, 'exponents', 'Compare the two quantities.', '2<sup>30</sup>', '3<sup>20</sup>', 1,
    'Write both with the same exponent: 2<sup>30</sup> = (2<sup>3</sup>)<sup>10</sup> = 8<sup>10</sup> and 3<sup>20</sup> = (3<sup>2</sup>)<sup>10</sup> = 9<sup>10</sup>. Since 9<sup>10</sup> is larger, B is greater.', 'Comparing the bases (2 against 3) or the exponents (30 against 20) alone: the two effects pull in opposite directions.'),
  qi('qc-003', 3, 'roots', 'x &gt; 1', '√x', 'x', 1,
    'Try x = 4: √4 = 2 and x = 4, so B is greater. Try x = 1.21: √x = 1.1 and x = 1.21, again B. Algebraically, for x &gt; 1, x = √x × √x and √x &gt; 1, so x &gt; √x always.', 'Using the rule from 0 &lt; x &lt; 1, where the square root is the larger. The condition x &gt; 1 reverses it.'),
  qi('qc-004', 3, 'statistics', 'The three numbers are 12, 18 and 31.', 'The mean of the three numbers', 'The median of the three numbers', 0,
    'Mean = (12 + 18 + 31) ÷ 3 = 61 ÷ 3 ≈ 20.3. The median is the middle value, 18. So A is greater: the large value 31 pulls the mean above the median.', 'Assuming the mean and the median are close enough to call equal.'),
  qi('qc-005', 4, 'factorials', 'n is an integer greater than 1.', 'n! ÷ (n − 2)!', 'n<sup>2</sup>', 1,
    'n! ÷ (n − 2)! = n(n − 1) = n<sup>2</sup> − n. Since n is positive, n<sup>2</sup> − n is less than n<sup>2</sup> for every n &gt; 1. Check n = 3: 3! ÷ 1! = 6 and 3<sup>2</sup> = 9, so B is greater.', 'Cancelling too much (n! ÷ (n − 2)! is not n ÷ (n − 2)) or forgetting that the factorial leaves two factors, not one.'),
  qi('qc-006', 4, 'ratios', 'x and y are positive and x ÷ y &gt; 1 ÷ 2.', '2x', 'y', 0,
    'Multiply both sides of x ÷ y &gt; 1 ÷ 2 by 2y, which is positive so the inequality keeps its direction: 2x &gt; y. A is greater.', 'Thinking you cannot compare without actual values. Because y is positive, the inequality can be rearranged freely.'),
  qi('qc-007', 3, 'integers', 'y is an integer and 1 &lt; y &lt; 10.', 'y<sup>2</sup>', '3y', 3,
    'Try y = 2: y<sup>2</sup> = 4 and 3y = 6, so B is greater. Try y = 5: y<sup>2</sup> = 25 and 3y = 15, so A is greater. Different allowed values give different results. (They are equal at y = 3, the turning point.)', 'Testing only one value, or only the smallest values.'),
  qi('qc-008', 4, 'geometry', 'A rectangle has a perimeter of 20.', 'The area of the rectangle', '25', 3,
    'The sides add to 10. A 5-by-5 square has area 25, equal to B. A 4-by-6 rectangle has area 24, which is less than B. The area is at most 25, but it may or may not reach 25, so the relationship cannot be determined.', 'Assuming a rectangle is a square. The maximum area of 25 occurs only for the square.'),
  qi('qc-009', 2, 'decimals', 'Compare the two quantities.', '0.4 × 0.5', '0.2', 2,
    '4 × 5 = 20 and there are two decimal places in total, so 0.4 × 0.5 = 0.20, which equals 0.2.', 'Placing the decimal point wrongly and getting 2.0 or 0.02.'),
  qi('qc-010', 2, 'percent change', 'The price of a coat is raised by 20%, and then the new price is reduced by 20%.', 'The final price', 'The original price', 1,
    'Take an original price of 100. After +20% it is 120. After a 20% cut it is 120 − 24 = 96, which is less than 100. The cut applies to a larger amount, so the final price is lower. B is greater.', 'Assuming that +20% and −20% cancel.'),
  qi('qc-011', 4, 'primes', 'p is a prime number greater than 3.', 'The remainder when p<sup>2</sup> is divided by 12', '1', 2,
    'Test p = 5: 25 = 2 × 12 + 1, remainder 1. p = 7: 49 = 4 × 12 + 1, remainder 1. p = 11: 121 = 10 × 12 + 1. The reason: p is not divisible by 2 or 3, so p = 6k ± 1 and p<sup>2</sup> = 36k<sup>2</sup> ± 12k + 1, which leaves remainder 1. The quantities are equal.', 'Stopping after one prime that happens to give a different-looking answer from the pattern, or assuming "cannot be determined" because p has many values.'),
  qi('qc-012', 5, 'inequalities', 'x &gt; 0', 'x + 1 ÷ x', '2', 3,
    'Try x = 1: 1 + 1 = 2, so the quantities are equal. Try x = 2: 2 + 0.5 = 2.5, so A is greater. Two different results, so the relationship cannot be determined. (Since (x − 1)<sup>2</sup> ≥ 0, x + 1 ÷ x is never less than 2.)', 'Stopping at x = 1 and answering C, or at x = 2 and answering A. Always test the edge case where the two sides can touch.'),
  qi('qc-013', 5, 'sequences', 'Compare the two quantities.', 'The sum of the integers from 1 to 50', '25 × 51', 2,
    'The sum of 1 to n is n(n + 1) ÷ 2, so for n = 50 it is 50 × 51 ÷ 2 = 25 × 51 = 1,275. The quantities are equal. (Pairing 1 with 50, 2 with 49, and so on gives 25 pairs of 51.)', 'Multiplying 50 × 51 and forgetting to halve.'),
  qi('qc-014', 3, 'exponents', 'Compare the two quantities.', '4<sup>10</sup>', '2<sup>19</sup>', 0,
    '4<sup>10</sup> = (2<sup>2</sup>)<sup>10</sup> = 2<sup>20</sup>, which is twice 2<sup>19</sup>. A is greater.', 'Multiplying the exponents wrongly (10 × 2 gives 20, not 19), or comparing 4 with 2 without converting to a common base.'),
  qi('qc-015', 5, 'fractions', '0 &lt; a &lt; b', '(a + 1) ÷ (b + 1)', 'a ÷ b', 0,
    'Cross-multiply (all quantities positive): is b(a + 1) &gt; a(b + 1)? That is ab + b &gt; ab + a, which simplifies to b &gt; a, true. Check with a = 1, b = 2: 2 ÷ 3 ≈ 0.67 against 1 ÷ 2 = 0.5. A is greater: adding the same positive amount to both parts moves a fraction below 1 closer to 1.', 'Believing adding 1 to the top and bottom leaves a fraction unchanged.'),
  qi('qc-016', 2, 'fractions of a quantity', 'Compare the two quantities.', '3/8 of 64', '5/12 of 60', 1,
    '3/8 of 64 = 3 × 8 = 24. 5/12 of 60 = 5 × 5 = 25. So B is greater by 1.', 'Comparing the fractions alone (3/8 is less than 5/12, which happens to agree here) without noticing that the whole amounts differ.'),
  qi('qc-017', 2, 'rates', 'Compare the two quantities.', 'The average speed of a train that covers 240 km in 3 hours', 'The average speed of a bus that covers 150 km in 2 hours', 0,
    'Train: 240 ÷ 3 = 80 km/h. Bus: 150 ÷ 2 = 75 km/h. A is greater.', 'Comparing the distances (240 against 150) instead of the speeds.'),
  qi('qc-018', 3, 'integers', 'n is a positive integer.', 'n<sup>2</sup> + n', '2n', 3,
    'Try n = 1: A = 2 and B = 2, equal. Try n = 2: A = 6 and B = 4, so A is greater. Two different outcomes, so the relationship cannot be determined. (A − B = n<sup>2</sup> − n = n(n − 1), which is 0 at n = 1 and positive after.)', 'Testing only n = 2 or larger and answering A. Always try the smallest allowed value.'),
  qi('qc-019', 3, 'percent', 'Compare the two quantities.', '0.5% of 400', '400% of 0.5', 2,
    '0.5% of 400 = 0.005 × 400 = 2. 400% of 0.5 = 4 × 0.5 = 2. They are equal: p% of q always equals q% of p.', 'Misplacing the decimal point in 0.5% and getting 200 or 20.'),
  qi('qc-020', 3, 'ratios', 'p and q are positive, and p ÷ q = 3 ÷ 4.', '4p', '3q', 2,
    'Cross-multiply p ÷ q = 3 ÷ 4 to get 4p = 3q. The quantities are equal. Check: p = 3 and q = 4 give 12 and 12.', 'Thinking the quantity with the bigger-looking multiplier is larger.'),
  qi('qc-021', 3, 'rectangles', 'A rectangle has a width of 6 and a diagonal of 10.', 'The area of the rectangle', '50', 1,
    'The length is √(10<sup>2</sup> − 6<sup>2</sup>) = √64 = 8 (a 6-8-10 triangle). The area is 6 × 8 = 48, which is less than 50. B is greater.', 'Multiplying the width by the diagonal (60), or using the diagonal as a side.'),
  qi('qc-022', 3, 'squares and signs', 'x<sup>2</sup> = 16 and y<sup>2</sup> = 9.', 'x + y', '7', 3,
    'x can be 4 or −4 and y can be 3 or −3. With x = 4 and y = 3, A = 7, equal to B. With x = −4 and y = 3, A = −1, less than B. Different allowed values give different results.', 'Taking only the positive roots.'),
  qi('qc-023', 4, 'multiples', 'Compare the two quantities.', 'The sum of the positive multiples of 6 that are less than 40', 'The sum of the positive multiples of 9 that are less than 40', 0,
    'Multiples of 6: 6, 12, 18, 24, 30, 36, which add to 126. Multiples of 9: 9, 18, 27, 36, which add to 90. A is greater: the smaller step gives more terms.', 'Assuming the larger multiples give the larger sum.'),
  qi('qc-024', 4, 'percent of a percent', 'In a school, 40% of the students are in the chess club, and 25% of the chess club members are seniors.', 'The percent of all students who are seniors in the chess club', '10', 2,
    '25% of 40% = 0.25 × 0.40 = 0.10, so 10% of all students. The quantities are equal.', 'Adding the percents (65) or averaging them (32.5).'),
  qi('qc-025', 4, 'divisibility', 'n is an integer and n<sup>2</sup> is divisible by 12.', 'The remainder when n is divided by 6', '0', 2,
    'n<sup>2</sup> is divisible by 4, so n is even. n<sup>2</sup> is divisible by 3, and 3 is prime, so n is divisible by 3. Being divisible by both 2 and 3, n is a multiple of 6, so the remainder is 0. The quantities are equal. (Check n = 6: 36 is divisible by 12.)', 'Believing n must be a multiple of 12. A square can be divisible by 12 while n is not: n = 6 works.'),
  qi('qc-026', 4, 'algebra', 'y &gt; 1', '(y<sup>2</sup> − 1) ÷ (y − 1)', 'y + 2', 1,
    'Since y ≠ 1, factor: (y<sup>2</sup> − 1) ÷ (y − 1) = (y − 1)(y + 1) ÷ (y − 1) = y + 1. That is always 1 less than y + 2, so B is greater. Check y = 3: A = 8 ÷ 2 = 4 and B = 5.', 'Cancelling the wrong terms, for example y<sup>2</sup> ÷ y.'),
  qi('qc-027', 5, 'optimisation', 'x and y are positive and x + y = 10.', 'xy', '25', 3,
    'If x = y = 5, then xy = 25, equal to B. If x = 2 and y = 8, then xy = 16, less than B. So the relationship cannot be determined. (The product is at most 25, reached only when x = y.)', 'Stopping at the equal case and answering C.'),
  qi('qc-028', 5, 'reciprocals', '0 &lt; r &lt; 1', '1 ÷ r', 'r + 1', 3,
    'Try r = 0.5: A = 2 and B = 1.5, so A is greater. Try r = 0.9: A ≈ 1.11 and B = 1.9, so B is greater. Different allowed values give different results.', 'Assuming the reciprocal of a fraction is always large. Near 1 the reciprocal is only a little above 1.'),
  qi('qc-029', 5, 'circles and squares', 'A circle is drawn inside a square of side 8, touching all four sides.', 'The area of the circle', '50', 0,
    'The radius is 4, so the area is 16π ≈ 50.27, which is more than 50. A is greater.', 'Using π ≈ 3 (area 48) or comparing with the square, 64, instead of 50.'),
  qi('qc-030', 3, 'averages', 'The average (arithmetic mean) of four numbers is 12. Three of the numbers are 10, 11 and 13.', 'The fourth number', '15', 1,
    'The total is 4 × 12 = 48. The three known numbers add to 34, so the fourth number is 48 − 34 = 14, which is less than 15. B is greater.', 'Averaging the three known numbers, which gives 11.3.'),
  qi('qc-031', 2, 'difference of squares', 'Compare the two quantities.', '11<sup>2</sup> − 9<sup>2</sup>', '38', 0,
    '11<sup>2</sup> − 9<sup>2</sup> = 121 − 81 = 40. (Also (11 − 9)(11 + 9) = 2 × 20 = 40.) A is greater.', 'Squaring the difference: (11 − 9)<sup>2</sup> = 4.'),
  qi('qc-032', 2, 'triangles', 'Two angles of a triangle are 50° and 60°.', 'The third angle', '75°', 1,
    'The angles add to 180°, so the third is 180° − 50° − 60° = 70°, which is less than 75°. B is greater.', 'Forgetting that the three angles must total 180°.'),
  qi('qc-033', 2, 'ratios', 'y &gt; 0 and x = 3y.', 'x − y', 'y', 0,
    'x − y = 3y − y = 2y. Since y is positive, 2y is greater than y, so A is greater. Check y = 4: x = 12, A = 8 and B = 4.', 'Treating x − y as if it were smaller than y.'),
];
export default tidyGens({
  topic: 'qc',
  items: QC_ITEMS,
  gens: [
    { id: 'qc-g01', type: 'mcq', level: 2, exams: E, format: 'qc', sub: 'numbers',
      make(r) {
        const F0 = fixed(r), F = r() < 0.5 ? swap(F0) : F0, res = compare([0], () => F.a, () => F.b);
        return { q: `<p>Compare Quantity A and Quantity B.</p>${qc(F.A, F.B)}`, options: QC.slice(), answer: res.ans, value: res.ans,
          sol: explain(res, null, num, F.tip, F.work), hint: 'Work out each quantity, or compare them without finishing the sums.', _ab: [F.a, F.b] };
      },
      check: (p) => compare([0], () => p._ab[0], () => p._ab[1]).ans },
    { id: 'qc-g02', type: 'mcq', level: 3, exams: E, format: 'qc', sub: 'unknowns',
      make(r) {
        const i = int(r, 0, FAM.length - 1), F0 = FAM[i](r), F = r() < 0.5 ? swap(F0) : F0, cs = (F.cases ? F.cases() : F.two ? P2(R) : R).filter(F.ok), res = compare(cs, F.fa, F.fb);
        const show = F.two ? (c) => sxy(c, F.names) : sx;
        return { q: `<p>${F.given}</p>${qc(F.A, F.B)}`, options: QC.slice(), answer: res.ans, value: res.ans,
          sol: explain(res, show, num, F.tip), hint: 'Plug in more than one allowed value: try 0, 1, a negative and a fraction where allowed.', _f: [i, F] };
      },
      check(p) { const F = p._f[1], cs = (F.cases ? F.cases() : F.two ? P2(RD) : RD).filter(F.ok); return compare(cs, F.fa, F.fb).ans; } },
    { id: 'qc-g03', type: 'mcq', level: 3, exams: E, format: 'qc', sub: 'triangle sides',
      make(r) {
        const a = int(r, 3, 12), b = int(r, 3, 12), lo = Math.abs(a - b), hi = a + b, k = choose(r, [lo, Math.max(1, lo - 1), hi, hi + 1, Math.round((lo + hi) / 2), lo + 1]), sw = r() < 0.5;
        const cs = []; for (let c = lo + 0.01; c < hi; c += 0.25) cs.push(c); cs.push(hi - 0.01);
        const fa = sw ? () => k : (c) => c, fb = sw ? (c) => c : () => k, res = compare(cs, fa, fb);
        const A = sw ? String(k) : 'c', B = sw ? 'c' : String(k);
        return { q: `<p>A triangle has sides of length ${a}, ${b} and c.</p>${qc(A, B)}`, options: QC.slice(), answer: res.ans, value: res.ans,
          sol: explain(res, (c) => `c = ${fmt(c, 2)}`, num, `The third side of a triangle is more than the difference of the other two and less than their sum: ${lo} &lt; c &lt; ${hi}.`), hint: 'Find the range the third side must lie in, then compare that range with the number.', _p: [a, b, k, sw] };
      },
      check(p) { const [a, b, k] = p._p, lo = Math.abs(a - b), hi = a + b; return k <= lo ? (p._p[3] ? 1 : 0) : k >= hi ? (p._p[3] ? 0 : 1) : 3; } },
  ],
}, ['qc-g02']);
