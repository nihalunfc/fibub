import { int, choose, fmt, numOpts, steps } from './_q.js';
import { tidyGens } from '../_util.js';
const E = ['gmat', 'gre'];
const sg = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'inequalities',
  items: [
    { id: 'iq-001', type: 'mcq', level: 2, exams: E, sub: 'flip',
      q: '<p>If −3<i>x</i> + 7 &gt; 19, which of the following must be true?</p>', options: ['<i>x</i> &gt; 4', '<i>x</i> &lt; 4', '<i>x</i> &gt; −4', '<i>x</i> &lt; −4', '<i>x</i> &lt; −26/3'], answer: 3,
      sol: '<p>Subtract 7: −3<i>x</i> &gt; 12. Dividing by a negative number flips the sign: <i>x</i> &lt; −4.</p>', trap: 'Not flipping the sign gives x > −4.' },
    { id: 'iq-002', type: 'mcq', level: 3, exams: E, sub: 'absolute value',
      q: '<p>How many integers <i>x</i> satisfy |<i>x</i> − 3| &lt; 5?</p>', options: ['5', '8', '9', '10', '11'], answer: 2,
      sol: '<p>|<i>x</i> − 3| &lt; 5 means <i>x</i> is less than 5 away from 3: −2 &lt; <i>x</i> &lt; 8. The integers are −1, 0, 1, ..., 7: that is 9 integers.</p>', trap: 'Including the end points −2 and 8 gives 11.' },
    { id: 'iq-003', type: 'mcq', level: 3, exams: E, sub: 'squares',
      q: '<p>If <i>x</i><sup>2</sup> &lt; <i>x</i>, which of the following must be true?</p>', options: ['<i>x</i> &lt; 0', '<i>x</i> &gt; 1', '0 &lt; <i>x</i> &lt; 1', '−1 &lt; <i>x</i> &lt; 0', '<i>x</i> = 1'], answer: 2,
      sol: '<p>A number is bigger than its square only between 0 and 1: (1/2)<sup>2</sup> = 1/4 &lt; 1/2. Negative numbers have positive squares, and numbers above 1 grow when squared.</p>' },
    {id: "iq-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "absolute value",q: "<p>How many integers x satisfy |x − 3| < 5?</p>",options: ["6","7","8","9","10"],answer: 3,sol: "<p>|x − 3| < 5 means −5 < x − 3 < 5, so −2 < x < 8. The integers are −1, 0, 1, 2, 3, 4, 5, 6, 7: nine of them. The end values −2 and 8 are excluded.</p>",trap: "Counting the endpoints gives 11."},
    {id: "iq-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "compound inequality",q: "<p>How many integer values of x satisfy −3 < 2x − 1 ≤ 9?</p>",options: ["6","7","8","9","10"],answer: 0,sol: "<p>Add 1: −2 < 2x ≤ 10. Divide by 2: −1 < x ≤ 5. The integers are 0, 1, 2, 3, 4, 5: six values. −1 is excluded (strict) and 5 is included.</p>",trap: "Including −1 gives 7."},
    {id: "iq-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "absolute value equations",q: "<p>What is the sum of all values of x that satisfy |2x + 1| = 7?</p>",options: ["−4","−1","0","3","7"],answer: 1,sol: "<p>Either 2x + 1 = 7 (x = 3) or 2x + 1 = −7 (x = −4). The sum is 3 + (−4) = −1.</p>",trap: "Giving just one of the two solutions."},
    {id: "iq-007",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "reciprocals",q: "<p>If x > 0, which of the following is equivalent to 1/x < 1/3?</p>",options: ["x < 3","x > 3","x > 1/3","x < 1/3","0 < x < 1/3"],answer: 1,sol: "<p>For positive numbers, taking reciprocals reverses the inequality: 1/x < 1/3 means x > 3. Test x = 4: 1/4 < 1/3 is true; x = 2: 1/2 < 1/3 is false.</p>",trap: "Keeping the direction (x < 3) after taking reciprocals."},
    {id: "iq-008",type: "nat",level: 5,exams: ["gmat","gre"],sub: "absolute value equations",q: "<p>How many integers x satisfy |x − 2| + |x + 3| = 9?</p>",answer: 2,tol: 0,calc: () => Array.from({ length: 41 }, (_, i) => i - 20).filter((x) => Math.abs(x - 2) + Math.abs(x + 3) === 9).length,sol: "<p>Split at the points −3 and 2. For x ≥ 2: (x − 2) + (x + 3) = 2x + 1 = 9, so x = 4. For x ≤ −3: (2 − x) + (−x − 3) = −2x − 1 = 9, so x = −5. Between −3 and 2 the sum is always 5, never 9. So there are <b>2</b> solutions: 4 and −5.</p>",trap: "Forgetting the middle region has a constant sum, or finding only one side."},
    {"id":"iq-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"absolute value","q":"<p>How many integers x satisfy 2 &lt; |x − 1| ≤ 5?</p>","options":["3","4","5","6","7"],"answer":3,"sol":"<p>|x − 1| is between 2 (not included) and 5 (included). So x − 1 is in (2, 5] or in [−5, −2). That gives x − 1 = 3, 4, 5 (3 integers) and x − 1 = −5, −4, −3 (3 integers). Total = 6.</p>","trap":"Including the endpoints on the wrong side (counting |x − 1| = 2)."},
    {"id":"iq-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"compound inequality","q":"<p>How many integers x satisfy both 3 − 2x &lt; 11 and 5x − 1 ≤ 24?</p>","options":["9","10","11","12","13"],"answer":0,"sol":"<p>3 − 2x < 11 gives −2x < 8, so x > −4 (the inequality flips when dividing by −2). 5x − 1 ≤ 24 gives x ≤ 5. The integers are −3, −2, −1, 0, 1, 2, 3, 4, 5, which is 9.</p>","trap":"Forgetting to flip the sign (that gives x < −4)."},
    {"id":"iq-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"absolute value equations","q":"<p>What is the sum of all values of x that satisfy |2x − 5| = |x + 4|?</p>","options":["9","1/3","28/3","10","4"],"answer":2,"sol":"<p>Two numbers have equal absolute values when they are equal or opposite. Equal: 2x − 5 = x + 4, so x = 9. Opposite: 2x − 5 = −(x + 4), so 3x = 1 and x = 1/3. The sum is 9 + 1/3 = 28/3.</p>","trap":"Only using the first case (x = 9)."},
    {"id":"iq-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"quadratic inequalities","q":"<p>For how many integers x is x<sup>2</sup> − 10x + 16 &lt; 0?</p>","options":["1","2","3","4","5"],"answer":4,"sol":"<p>Factor: (x − 2)(x − 8) < 0. The product is negative between the roots, so 2 < x < 8. The integers are 3, 4, 5, 6, 7: 5 of them. (x = 2 and x = 8 give exactly 0, not below 0.)</p>","trap":"Including the roots 2 and 8 (7 integers)."},
    {"id":"iq-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"sums of distances","q":"<p>What is the least possible value of |x − 3| + |x + 5| + |x − 9| for real x?</p>","options":["8","14","16","17","20"],"answer":1,"sol":"<p>The sum of distances from x to −5, 3 and 9 is smallest at the middle point, 3. There it is |0| + |8| + |6| = 14. At x = 0 it would be 3 + 5 + 9 = 17, and at x = 5 it would be 2 + 10 + 4 = 16.</p>","trap":"Testing the average of the three points (about 2.3) or the midpoint of the extremes (2)."},
    {"id":"iq-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"absolute value","q":"<p>How many integers x satisfy |x − 4| + |x + 2| &lt; 10?</p>","answer":9,"tol":0,calc: () => { let c = 0; for (let x = -50; x <= 50; x++) if (Math.abs(x - 4) + Math.abs(x + 2) < 10) c++; return c; },"sol":"<p>The sum of the distances from x to −2 and to 4 is 6 when x is between them, and 6 + 2d when x is d beyond either end. Needing < 10 means d < 2, so x ranges from −2 − 1 = −3 up to 4 + 1 = 5. The integers −3 to 5 number <b>9</b>. Check x = −4: 8 + 2 = 10, which is not below 10.</p>","trap":"Including x = −4 or x = 6, where the sum is exactly 10."},
  ],
  gens: [
    { id: 'iq-g01', type: 'mcq', level: 2, exams: E, sub: 'linear', title: 'largest integer that fits',
      make(r) {
        const a = int(r, 2, 9), b = int(r, -15, 25), c = int(r, -20, 60), neg = r() < 0.4;
        const A = neg ? -a : a, bound = (c - b) / A; // A x + b < c  -> x < bound (A>0) or x > bound (A<0)
        const value = neg ? Math.floor(bound) + 1 : Math.ceil(bound) - 1;
        const word = neg ? 'smallest' : 'largest';
        return { q: `<p>What is the ${word} integer <i>x</i> for which ${A}<i>x</i> ${sg(b)} &lt; ${c}?</p>`, ...numOpts(r, value, [neg ? Math.ceil(bound) - 1 : Math.floor(bound) + 1, Math.round(bound), -value]), value, A, b, c, neg,
          hint: neg ? 'Dividing by a negative number flips the inequality sign.' : 'Solve as if it were an equation, then think about which integers are allowed.',
          sol: steps(`${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)}: ${A}x &lt; ${c - b}.`, `Divide by ${A}${neg ? ' and flip the sign' : ''}: x ${neg ? '&gt;' : '&lt;'} ${fmt(bound, 3)}.`, `The ${word} integer is <b>${value}</b>.`), trap: neg ? 'Forgetting to flip the sign.' : 'Taking the bound itself when it is a whole number (the inequality is strict).' };
      }, check: (p) => { if (p.neg) { for (let x = -1000; ; x++) if (p.A * x + p.b < p.c) return x; } for (let x = 1000; ; x--) if (p.A * x + p.b < p.c) return x; } },
    { id: 'iq-g02', type: 'mcq', level: 3, exams: E, sub: 'absolute value', title: 'count integers in an absolute-value range',
      make(r) {
        const h = int(r, -8, 8), d = int(r, 2, 12), le = r() < 0.5;
        const value = le ? 2 * d + 1 : 2 * d - 1;
        return { q: `<p>How many integers <i>x</i> satisfy |<i>x</i> ${sg(-h)}| ${le ? '≤' : '&lt;'} ${d}?</p>`, ...numOpts(r, value, [le ? 2 * d - 1 : 2 * d + 1, 2 * d, d]), value, d, le,
          hint: `|x ${sg(-h)}| is the distance from x to ${h} on the number line.`,
          sol: steps(`The inequality says x is ${le ? 'at most' : 'less than'} ${d} away from ${h}: ${h - d} ${le ? '≤' : '&lt;'} x ${le ? '≤' : '&lt;'} ${h + d}.`, `Integers from ${le ? h - d : h - d + 1} to ${le ? h + d : h + d - 1}.`, `Count: ${le ? h + d : h + d - 1} − (${le ? h - d : h - d + 1}) + 1 = <b>${value}</b>.`) };
      }, check: (p) => (p.le ? 2 * p.d + 1 : 2 * p.d - 1) },
    { id: 'iq-g03', type: 'mcq', level: 3, exams: E, sub: 'ranges', title: 'range of a product',
      make(r) {
        const a1 = int(r, -6, -1), a2 = int(r, 1, 6), b1 = int(r, -5, -1), b2 = int(r, 1, 7);
        const ps = [a1 * b1, a1 * b2, a2 * b1, a2 * b2], value = Math.max(...ps) - Math.min(...ps);
        return { q: `<p>If ${a1} ≤ <i>x</i> ≤ ${a2} and ${b1} ≤ <i>y</i> ≤ ${b2}, what is the difference between the greatest and least possible values of <i>xy</i>?</p>`, ...numOpts(r, value, [a2 * b2 - a1 * b1, a2 * b2, (a2 - a1) * (b2 - b1)].filter((x) => x > 0)), value, ps,
          hint: 'The extremes of a product come from the corners: try every pair of end points.',
          sol: steps(`Corner products: ${a1}×${b1} = ${ps[0]}, ${a1}×${b2} = ${ps[1]}, ${a2}×${b1} = ${ps[2]}, ${a2}×${b2} = ${ps[3]}.`, `Greatest ${Math.max(...ps)}, least ${Math.min(...ps)}.`, `Difference: <b>${value}</b>.`), trap: 'Multiplying the two largest values and the two smallest values only.' };
      }, check: (p) => Math.max(...p.ps) - Math.min(...p.ps) },
  ],
}, ['iq-g01', 'iq-g02', 'iq-g03']);
