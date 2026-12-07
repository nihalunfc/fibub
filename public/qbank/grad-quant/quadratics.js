import { int, choose, fmt, numOpts, steps } from './_q.js';
import { tidyGens } from '../_util.js';
const E = ['gmat', 'gre'];
const sg = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'quadratics',
  items: [
    { id: 'qu-001', type: 'mcq', level: 2, exams: E, sub: 'identities',
      q: '<p>If <i>x</i> + <i>y</i> = 9 and <i>x</i> − <i>y</i> = 3, what is <i>x</i><sup>2</sup> − <i>y</i><sup>2</sup>?</p>', options: ['12', '18', '27', '36', '81'], answer: 2,
      sol: '<p><i>x</i><sup>2</sup> − <i>y</i><sup>2</sup> = (<i>x</i> + <i>y</i>)(<i>x</i> − <i>y</i>) = 9 × 3 = 27.</p>' },
    { id: 'qu-002', type: 'mcq', level: 2, exams: E, sub: 'identities',
      q: '<p>If <i>a</i> + <i>b</i> = 7 and <i>ab</i> = 10, what is <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup>?</p>', options: ['20', '29', '39', '49', '69'], answer: 1,
      sol: '<p>(<i>a</i> + <i>b</i>)<sup>2</sup> = <i>a</i><sup>2</sup> + 2<i>ab</i> + <i>b</i><sup>2</sup>, so 49 = <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup> + 20 and <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup> = 29.</p>', trap: 'Forgetting the 2ab term gives 49.' },
    { id: 'qu-003', type: 'mcq', level: 3, exams: E, sub: 'roots',
      q: '<p>If <i>x</i><sup>2</sup> = 6<i>x</i>, which of the following gives every possible value of <i>x</i>?</p>', options: ['6 only', '0 only', '0 and 6', '−6 and 6', '−6, 0 and 6'], answer: 2,
      sol: '<p>Do not divide by <i>x</i>: it might be 0. Instead, <i>x</i><sup>2</sup> − 6<i>x</i> = 0, so <i>x</i>(<i>x</i> − 6) = 0 and <i>x</i> = 0 or 6.</p>', trap: 'Dividing both sides by x loses the root x = 0.' },
    {id: "qu-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "sum and product of roots",q: "<p>What is the product of the solutions of 2x<sup>2</sup> − 7x − 15 = 0?</p>",options: ["−15","−15/2","−7/2","7/2","15/2"],answer: 1,sol: "<p>For ax<sup>2</sup> + bx + c = 0 the product of the roots is c/a = −15/2. (Factoring: (2x + 3)(x − 5) = 0, roots −3/2 and 5, and (−3/2)(5) = −15/2.)</p>",trap: "Using −b/a (the sum, 7/2) or c alone."},
    {id: "qu-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "difference of squares",q: "<p>If x<sup>2</sup> − y<sup>2</sup> = 40 and x − y = 4, what is the value of x + y?</p>",options: ["10","12","36","11","13"],answer: 0,sol: "<p>x<sup>2</sup> − y<sup>2</sup> = (x − y)(x + y), so 40 = 4(x + y) and x + y = 10.</p>",trap: "Dividing by the wrong number, or solving for x − y again."},
    {id: "qu-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "one solution",q: "<p>If k > 0 and the equation x<sup>2</sup> + kx + 16 = 0 has exactly one solution, what is k?</p>",options: ["2","4","8","16","32"],answer: 2,sol: "<p>One solution means the discriminant is zero: k<sup>2</sup> − 4(1)(16) = 0, so k<sup>2</sup> = 64 and k = 8 (k = −8 is excluded because k > 0). Then x<sup>2</sup> + 8x + 16 = (x + 4)<sup>2</sup>.</p>",trap: "Using k<sup>2</sup> = 16 or forgetting the 4 in 4ac."},
    {id: "qu-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "roots",q: "<p>The equation x<sup>2</sup> − 9x + c = 0 has two solutions that differ by 5. What is the value of c?</p>",answer: 14,tol: 0,calc: () => 2 * 7,sol: "<p>Let the roots be r and r + 5. Their sum is 9, so 2r + 5 = 9 and r = 2: the roots are 2 and 7. The product of the roots is c, so c = 2 × 7 = <b>14</b>. Check: x<sup>2</sup> − 9x + 14 = (x − 2)(x − 7).</p>",trap: "Taking the roots as 4 and 5 (they sum to 9 but differ by 1)."},
    {id: "qu-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "hidden quadratics",q: "<p>If x > 0 and x<sup>2</sup> + 1/x<sup>2</sup> = 14, what is the value of x + 1/x?</p>",options: ["2","3","√14","16","4"],answer: 4,sol: "<p>Square the quantity: (x + 1/x)<sup>2</sup> = x<sup>2</sup> + 2 + 1/x<sup>2</sup> = 14 + 2 = 16. Since x > 0, x + 1/x is positive, so it equals 4.</p>",trap: "16 is the square of the answer; √14 mixes up the steps."},
    {"id":"qu-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"roots","q":"<p>What is the sum of the squares of the solutions of x<sup>2</sup> − 7x + 12 = 0?</p>","options":["7","12","25","37","49"],"answer":2,"sol":"<p>Factor: (x − 3)(x − 4) = 0, so the solutions are 3 and 4. The sum of their squares is 9 + 16 = 25. (Check with sums: 7<sup>2</sup> − 2 × 12 = 49 − 24 = 25.)</p>","trap":"Squaring the sum of the roots (49)."},
    {"id":"qu-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"factoring","q":"<p>If (x − 3)(x + 5) = 9 and x > 0, what is x?</p>","options":["0","1","2","3","4"],"answer":4,"sol":"<p>Expand: x<sup>2</sup> + 2x − 15 = 9, so x<sup>2</sup> + 2x − 24 = 0 and (x + 6)(x − 4) = 0. The solutions are x = 4 and x = −6. Since x > 0, x = 4. Check: (4 − 3)(4 + 5) = 9.</p>","trap":"Reading x − 3 = 9 or x + 5 = 9 straight from the factors; that only works when the product is zero."},
    {"id":"qu-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"discriminant","q":"<p>For how many positive integer values of k does x<sup>2</sup> − 6x + k = 0 have two different real solutions?</p>","options":["5","8","9","10","11"],"answer":1,"sol":"<p>Two different real solutions need a positive discriminant: (−6)<sup>2</sup> − 4k > 0, so 36 > 4k and k < 9. The positive integers below 9 are 1 to 8, which is 8 values. (k = 9 gives one repeated solution.)</p>","trap":"Including k = 9, where the discriminant is zero."},
    {"id":"qu-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"completing the square","q":"<p>What is the minimum value of x<sup>2</sup> − 8x + 21?</p>","options":["−5","3","4","5","21"],"answer":3,"sol":"<p>Complete the square: x<sup>2</sup> − 8x + 21 = (x − 4)<sup>2</sup> + 5. A square is never below zero, so the minimum is 5, reached at x = 4.</p>","trap":"Taking the constant 21 or the vertex x-value 4."},
    {"id":"qu-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"sum and product of roots","q":"<p>If r and s are the two solutions of x<sup>2</sup> − 6x + 4 = 0, what is the value of r<sup>3</sup> + s<sup>3</sup>?</p>","options":["144","158","172","180","216"],"answer":0,"sol":"<p>From the equation, r + s = 6 and rs = 4. Use r<sup>3</sup> + s<sup>3</sup> = (r + s)<sup>3</sup> − 3rs(r + s) = 216 − 3 × 4 × 6 = 216 − 72 = 144.</p>","trap":"Cubing the sum only (216) or forgetting the −3rs(r + s) term."},
    {"id":"qu-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"consecutive integers","q":"<p>The product of two consecutive positive odd integers is 575. What is their sum?</p>","answer":48,"tol":0,calc: () => { for (let n = 1; n < 100; n += 2) if (n * (n + 2) === 575) return 2 * n + 2; },"sol":"<p>Let the integers be n and n + 2: n<sup>2</sup> + 2n − 575 = 0. The discriminant is 4 + 2,300 = 2,304 = 48<sup>2</sup>, so n = (−2 + 48) ÷ 2 = 23. The integers are 23 and 25 (23 × 25 = 575), and their sum is <b>48</b>. A shortcut: 575 is just below 24<sup>2</sup> = 576, so the integers are 24 ∓ 1.</p>","trap":"Giving one of the integers (23 or 25)."},
    {"id":"qu-015","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"factoring","q":"<p>What is the positive solution of x<sup>2</sup> + 3x − 40 = 0?</p>","options":["2","3","4","5","8"],"answer":3,"sol":"<p>Find two numbers with product −40 and sum 3: 8 and −5. So (x + 8)(x − 5) = 0 and the solutions are x = −8 and x = 5. The positive one is 5.</p>","trap":"Giving the factor 8 instead of the solution x = −8, or mixing the signs."},
    {"id":"qu-016","type":"nat","level":3,"exams":["gmat","gre"],"sub":"sum and product of roots","q":"<p>The equation x<sup>2</sup> − 11x + k = 0 has two solutions that are consecutive integers. What is k?</p>","answer":30,"tol":0,"sol":"<p>The solutions add to 11, so they are 5 and 6. Their product is k = 5 × 6 = <b>30</b>.</p>","trap":"Using the sum (11) as k.","calc":() => 5*6},
    {"id":"qu-017","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"discriminant","q":"<p>If 3x<sup>2</sup> − 12x + m = 0 has no real solutions, which of the following could be the value of m?</p>","options":["15","4","8","10","12"],"answer":0,"sol":"<p>The discriminant must be negative: (−12)<sup>2</sup> − 4(3)(m) = 144 − 12m &lt; 0, so m &gt; 12. Only 15 is greater than 12. (At m = 12 the equation has exactly one solution, x = 2.)</p>","trap":"Including m = 12, where the discriminant is exactly zero."},
    {"id":"qu-018","type":"nat","level":4,"exams":["gmat","gre"],"sub":"sum and product of roots","q":"<p>If r and s are the two solutions of x<sup>2</sup> − 7x + 10 = 0, what is the value of 1/r + 1/s?</p>","answer":0.7,"tol":0.001,"sol":"<p>1/r + 1/s = (r + s) ÷ (rs). From the equation, r + s = 7 and rs = 10, so the value is 7/10 = <b>0.7</b>. (The roots are 2 and 5: 1/2 + 1/5 = 0.7.)</p>","trap":"Using rs ÷ (r + s) = 10/7.","calc":() => 7/10},
    {"id":"qu-019","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"quadratic word problem","q":"<p>The length of a rectangle is 3 more than twice its width, and its area is 119 square metres. What is the perimeter, in metres?</p>","options":["34","40","48","56","66"],"answer":2,"sol":"<p>Let the width be w, so w(2w + 3) = 119, which gives 2w<sup>2</sup> + 3w − 119 = 0, or (2w + 17)(w − 7) = 0. So w = 7 and the length is 17. The perimeter is 2(7 + 17) = 48 m.</p>","trap":"Giving the area (119) or the semi-perimeter (24)."},
    {"id":"qu-020","type":"nat","level":5,"exams":["gmat","gre"],"sub":"powers of sums","q":"<p>If x > 0 and x<sup>2</sup> + 1/x<sup>2</sup> = 23, what is the value of x<sup>3</sup> + 1/x<sup>3</sup>?</p>","answer":110,"tol":0,"sol":"<p>Since (x + 1/x)<sup>2</sup> = x<sup>2</sup> + 2 + 1/x<sup>2</sup> = 25 and x > 0, x + 1/x = 5. Then x<sup>3</sup> + 1/x<sup>3</sup> = (x + 1/x)<sup>3</sup> − 3(x + 1/x) = 125 − 15 = <b>110</b>.</p>","trap":"Cubing 5 and forgetting the −3(x + 1/x) term.","calc":() => 5**3-3*5},
  ],
  gens: [
    { id: 'qu-g01', type: 'mcq', level: 2, exams: E, sub: 'factoring', title: 'sum of the roots',
      make(r) {
        const p = int(r, -9, 9) || 2, q = int(r, -9, 9) || -3, b = -(p + q), c = p * q, ask = r() < 0.5 ? 'sum' : 'product';
        const value = ask === 'sum' ? p + q : p * q;
        return { q: `<p>What is the ${ask} of the solutions of <i>x</i><sup>2</sup> ${b === 0 ? '' : sg(b) + '<i>x</i>'} ${sg(c)} = 0?</p>`, ...numOpts(r, value, [-value, ask === 'sum' ? b : -c, p - q]), value, r1: p, r2: q, ask,
          hint: 'Factor it: find two numbers that multiply to the constant and add to the middle coefficient.',
          sol: steps(`Two numbers that multiply to ${c} and add to ${b}: ${-p} and ${-q}.`, `So (x ${sg(-p)})(x ${sg(-q)}) = 0, and x = ${p} or x = ${q}.`, `The ${ask} is <b>${value}</b>. (Shortcut: for x² + bx + c, the sum is −b and the product is c.)`), trap: 'Using b instead of −b for the sum.' };
      }, check: (p) => (p.ask === 'sum' ? p.r1 + p.r2 : p.r1 * p.r2) },
    { id: 'qu-g02', type: 'mcq', level: 2, exams: E, sub: 'factoring', title: 'larger root',
      make(r) {
        const a = choose(r, [1, 1, 2, 3]), p = int(r, 1, 9), q = -int(r, 1, 9);
        // a(x - p)(x - q)
        const b = -a * (p + q), c = a * p * q, value = p;
        return { q: `<p>What is the larger solution of ${a === 1 ? '' : a}<i>x</i><sup>2</sup> ${b === 0 ? '' : sg(b) + '<i>x</i>'} ${sg(c)} = 0?</p>`, ...numOpts(r, value, [-q, -p, q]), value, a, b, c,
          hint: a === 1 ? 'Factor into two brackets.' : `Divide every term by ${a} first.`,
          sol: steps(a === 1 ? null : `Divide by ${a}: x² ${(b / a) === 0 ? '' : sg(b / a) + 'x'} ${sg(c / a)} = 0.`, `Factor: (x ${sg(-p)})(x ${sg(-q)}) = 0.`, `x = ${p} or x = ${q}; the larger is <b>${value}</b>.`) };
      }, check: (p) => (-p.b + Math.sqrt(p.b * p.b - 4 * p.a * p.c)) / (2 * p.a) },
    { id: 'qu-g03', type: 'mcq', level: 3, exams: E, sub: 'identities', title: 'use a special product',
      make(r) {
        const x = int(r, 2, 12), y = int(r, 1, x - 1), s = x + y, t = x * y, value = x * x + y * y;
        return { q: `<p>If <i>a</i> + <i>b</i> = ${s} and <i>ab</i> = ${t}, what is <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup>?</p>`, ...numOpts(r, value, [s * s, s * s + 2 * t, s * s - t]), value, s, t,
          hint: '(a + b)² = a² + 2ab + b².',
          sol: steps(`(a + b)² = ${s}² = ${s * s}.`, `That equals a² + b² + 2ab = a² + b² + ${2 * t}.`, `a² + b² = ${s * s} − ${2 * t} = <b>${value}</b>.`), trap: `Answering ${s * s}, forgetting the 2ab term.` };
      }, check: (p) => p.s * p.s - 2 * p.t },
    { id: 'qu-g04', type: 'mcq', level: 3, exams: E, sub: 'vertex', title: 'maximum of a quadratic',
      make(r) {
        const h = int(r, 1, 30) * 5, k = int(r, 20, 90) * 10, a = choose(r, [0.2, 0.5, 1, 2]);
        const b = 2 * a * h, c = k - a * h * h, value = k;
        return { q: `<p>A shop's daily profit, in dollars, when it charges <i>p</i> dollars is −${a === 1 ? '' : fmt(a)}<i>p</i><sup>2</sup> + ${fmt(b)}<i>p</i> ${sg(c)}. What is the greatest daily profit, in dollars?</p>`, ...numOpts(r, value, [h, c, k + a * h]), value, a, b, c, h,
          hint: 'The top of a downward parabola −ap² + bp + c is at p = b ÷ (2a).',
          sol: steps(`Best price p = ${fmt(b)} ÷ (2 × ${fmt(a)}) = ${h}.`, `Profit there: −${fmt(a)}(${h})² + ${fmt(b)}(${h}) ${sg(c)} = ${fmt(-a * h * h)} + ${fmt(b * h)} ${sg(c)}.`, `= <b>${fmt(value)}</b> dollars.`), trap: `Answering the best price (${h}) instead of the profit.` };
      }, check: (p) => -p.a * p.h * p.h + p.b * p.h + p.c },
  ],
}, ['qu-g01', 'qu-g02']);
