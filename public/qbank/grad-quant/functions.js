import { int, choose, fmt, numOpts, steps } from './_q.js';
import { tidyGens } from '../_util.js';
const E = ['gmat', 'gre'];
const sg = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'functions',
  items: [
    { id: 'fn-001', type: 'mcq', level: 2, exams: E, sub: 'symbols',
      q: '<p>For all numbers <i>a</i> and <i>b</i>, <i>a</i> ◆ <i>b</i> = <i>ab</i> − <i>a</i> + <i>b</i>. What is 3 ◆ (2 ◆ 3)?</p>', options: ['13', '19', '25', '27', '31'], answer: 2,
      sol: '<p>Brackets first: 2 ◆ 3 = 2 × 3 − 2 + 3 = 7. Then 3 ◆ 7 = 3 × 7 − 3 + 7 = 25.</p>', trap: 'Working left to right without doing the bracket first.' },
    { id: 'fn-002', type: 'mcq', level: 2, exams: E, sub: 'composition',
      q: '<p>If <i>f</i>(<i>x</i>) = 2<i>x</i> + 1 and <i>g</i>(<i>x</i>) = <i>x</i><sup>2</sup>, what is <i>f</i>(<i>g</i>(3)) − <i>g</i>(<i>f</i>(3))?</p>', options: ['−30', '−19', '0', '19', '30'], answer: 0,
      sol: '<p><i>g</i>(3) = 9, so <i>f</i>(<i>g</i>(3)) = 19. <i>f</i>(3) = 7, so <i>g</i>(<i>f</i>(3)) = 49. 19 − 49 = −30.</p>', trap: 'Assuming f(g(x)) and g(f(x)) are the same.' },
    { id: 'fn-003', type: 'mcq', level: 3, exams: E, sub: 'sequences',
      q: '<p>In a sequence, each term after the first is 3 more than twice the term before it. If the 4th term is 85, what is the 1st term?</p>', options: ['7', '8', '9', '10', '11'], answer: 1,
      sol: '<p>Work backwards with "subtract 3, then halve": (85 − 3) ÷ 2 = 41, (41 − 3) ÷ 2 = 19, (19 − 3) ÷ 2 = 8. Check forwards: 8, 19, 41, 85.</p>' },
    {id: "fn-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "evaluating",q: "<p>If f(x) = 3x<sup>2</sup> − 2x + 1, what is f(−2)?</p>",options: ["15","17","21","19","23"],answer: 1,sol: "<p>f(−2) = 3(−2)<sup>2</sup> − 2(−2) + 1 = 12 + 4 + 1 = 17.</p>",trap: "Forgetting that (−2)<sup>2</sup> = 4 and not −4, or dropping the sign in −2(−2)."},
    {id: "fn-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "composition",q: "<p>If f(x) = 2x + 3 and g(x) = x<sup>2</sup>, what is g(f(1))?</p>",options: ["5","7","11","16","25"],answer: 4,sol: "<p>f(1) = 2(1) + 3 = 5. Then g(5) = 5<sup>2</sup> = 25. (f(g(1)) would be 5.)</p>",trap: "Applying the functions in the wrong order."},
    {id: "fn-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "arithmetic sequences",q: "<p>The first term of an arithmetic sequence is 7 and the 10th term is 52. What is the 20th term?</p>",options: ["90","97","102","107","112"],answer: 2,sol: "<p>From the first to the tenth term there are 9 steps: 52 − 7 = 45, so the common difference is 5. The 20th term is 7 + 19 × 5 = 102.</p>",trap: "Using 20 steps instead of 19 gives 107."},
    {id: "fn-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "recursive sequences",q: "<p>A sequence is defined by a<sub>1</sub> = 3 and a<sub>n+1</sub> = 2a<sub>n</sub> − 1. What is a<sub>5</sub>?</p>",answer: 33,tol: 0,calc: () => (() => { let a = 3; for (let i = 1; i < 5; i++) a = 2 * a - 1; return a; })(),sol: "<p>a<sub>2</sub> = 2(3) − 1 = 5; a<sub>3</sub> = 2(5) − 1 = 9; a<sub>4</sub> = 2(9) − 1 = 17; a<sub>5</sub> = 2(17) − 1 = <b>33</b>.</p>",trap: "Stopping at a<sub>4</sub> = 17 (counting from the wrong term)."},
    {id: "fn-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "functional equations",q: "<p>For all nonzero x, f(x) + 2f(1/x) = 3x. What is f(2)?</p>",options: ["−2","−1","1","2","3"],answer: 1,sol: "<p>Put x = 2: f(2) + 2f(1/2) = 6. Put x = 1/2: f(1/2) + 2f(2) = 3/2. From the second, f(1/2) = 3/2 − 2f(2). Substitute: f(2) + 3 − 4f(2) = 6, so −3f(2) = 3 and f(2) = −1. Check: f(1/2) = 3.5 and −1 + 7 = 6.</p>",trap: "Using only one of the two equations."},
    {"id":"fn-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"composition","q":"<p>If f(x) = 3x − 7 and g(x) = x<sup>2</sup> + 1, what is g(f(4)) − f(g(2))?</p>","options":["5","8","13","16","18"],"answer":4,"sol":"<p>f(4) = 5, so g(f(4)) = 25 + 1 = 26. g(2) = 5, so f(g(2)) = 15 − 7 = 8. The difference is 26 − 8 = 18.</p>","trap":"Composing in the wrong order for one term (g(f) versus f(g))."},
    {"id":"fn-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"arithmetic sequences","q":"<p>In an arithmetic sequence the 5th term is 23 and the 12th term is 58. What is the first term?</p>","options":["−2","3","5","8","13"],"answer":1,"sol":"<p>The 7 steps from term 5 to term 12 add 58 − 23 = 35, so the common difference is 5. Going back 4 steps from term 5: 23 − 4 × 5 = 3.</p>","trap":"Going back 5 steps, which lands before the first term (−2)."},
    {"id":"fn-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"geometric sequences","q":"<p>The terms of a geometric sequence are positive. The third term is 12 and the fifth term is 48. What is the sixth term?</p>","options":["72","76","86","96","192"],"answer":3,"sol":"<p>From term 3 to term 5 the ratio is applied twice: r<sup>2</sup> = 48 ÷ 12 = 4, so r = 2 (positive terms). Term 6 = 48 × 2 = 96. (The first term is 3: 3, 6, 12, 24, 48, 96.)</p>","trap":"Using r = 4 (the ratio over two steps) to get 192."},
    {"id":"fn-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"symbols","q":"<p>For all numbers x and y, x ⊗ y = x<sup>2</sup> − xy + y<sup>2</sup>. What is (1 ⊗ 2) ⊗ 3?</p>","options":["9","10","11","12","13"],"answer":0,"sol":"<p>Work inside the brackets first: 1 ⊗ 2 = 1 − 2 + 4 = 3. Then 3 ⊗ 3 = 9 − 9 + 9 = 9. (Doing 2 ⊗ 3 first would give 7 and then 1 ⊗ 7 = 43, which is not the question.)</p>","trap":"Applying the symbol from the right."},
    {"id":"fn-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"recursive sequences","q":"<p>A sequence has a<sub>1</sub> = 2, a<sub>2</sub> = 5 and, for n ≥ 1, a<sub>n + 2</sub> = a<sub>n + 1</sub> + 2a<sub>n</sub>. What is a<sub>6</sub>?</p>","options":["37","65","75","85","91"],"answer":2,"sol":"<p>Build up: a<sub>3</sub> = 5 + 2 × 2 = 9; a<sub>4</sub> = 9 + 2 × 5 = 19; a<sub>5</sub> = 19 + 2 × 9 = 37; a<sub>6</sub> = 37 + 2 × 19 = 75.</p>","trap":"Forgetting the factor 2 on the older term."},
    {"id":"fn-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"recursive sequences","q":"<p>A function satisfies f(x + 1) = 2f(x) − 3 for every integer x, and f(1) = 5. What is f(5)?</p>","answer":35,"tol":0,calc: () => { let a = 5; for (let i = 1; i < 5; i++) a = 2 * a - 3; return a; },"sol":"<p>Apply the rule four times: f(2) = 2 × 5 − 3 = 7; f(3) = 14 − 3 = 11; f(4) = 22 − 3 = 19; f(5) = 38 − 3 = <b>35</b>.</p>","trap":"Applying the rule only three or five times."},
    {"id":"fn-015","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"function values","q":"<p>If f(x) = x<sup>2</sup> − 3x + 2 and f(a) = 6, which of the following could be a?</p>","options":["4","−4","−2","0","2"],"answer":0,"sol":"<p>f(a) = 6 gives a<sup>2</sup> − 3a + 2 = 6, so a<sup>2</sup> − 3a − 4 = 0 and (a − 4)(a + 1) = 0. So a = 4 or a = −1; only 4 is among the choices.</p>","trap":"Looking for a with f(a) = 0 (a = 1 or 2) and choosing 2."},
    {"id":"fn-016","type":"nat","level":3,"exams":["gmat","gre"],"sub":"sequences","q":"<p>A sequence has terms a<sub>n</sub> = n<sup>2</sup> − 3n. For how many of the first 10 terms is a<sub>n</sub> greater than 10?</p>","answer":5,"tol":0,"sol":"<p>Compute a<sub>5</sub> = 10 (not greater than 10), a<sub>6</sub> = 18, a<sub>7</sub> = 28, a<sub>8</sub> = 40, a<sub>9</sub> = 54 and a<sub>10</sub> = 70, and the earlier terms (−2, −2, 0, 4) are smaller. So the terms from n = 6 to n = 10 qualify: <b>5</b>.</p>","trap":"Counting a<sub>5</sub> = 10, which is not greater than 10.","calc":() => 5},
    {"id":"fn-017","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"composite functions","q":"<p>If f(x) = 2x + 1 and f(g(x)) = 6x − 5, what is the value of g(4)?</p>","options":["5","7","9","11","19"],"answer":2,"sol":"<p>f(g(x)) = 2g(x) + 1 = 6x − 5, so g(x) = 3x − 3. Then g(4) = 12 − 3 = 9.</p>","trap":"Putting x = 4 into 6x − 5 gives 19, which is f(g(4)), not g(4)."},
    {"id":"fn-018","type":"nat","level":4,"exams":["gmat","gre"],"sub":"recursive sequences","q":"<p>A sequence has a<sub>1</sub> = 1, a<sub>2</sub> = 2 and a<sub>n+2</sub> = a<sub>n+1</sub> + a<sub>n</sub> + 1 for n ≥ 1. What is a<sub>7</sub>?</p>","answer":33,"tol":0,"sol":"<p>a<sub>3</sub> = 2 + 1 + 1 = 4; a<sub>4</sub> = 4 + 2 + 1 = 7; a<sub>5</sub> = 7 + 4 + 1 = 12; a<sub>6</sub> = 12 + 7 + 1 = 20; a<sub>7</sub> = 20 + 12 + 1 = <b>33</b>.</p>","trap":"Dropping the +1 and getting Fibonacci numbers.","calc":() => 33},
    {"id":"fn-019","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"composite minima","q":"<p>If f(x) = x<sup>2</sup> − 4x + 7 for all real x, what is the minimum value of f(f(x))?</p>","options":["1","2","3","4","7"],"answer":3,"sol":"<p>Complete the square: f(t) = (t − 2)<sup>2</sup> + 3, which is smallest (3) at t = 2. But the inner value t = f(x) is at least 3, never 2. For t ≥ 3, f is increasing, so the smallest f(f(x)) occurs at t = 3 (when x = 2): f(3) = 1 + 3 = 4.</p>","trap":"Using the minimum 3 of the outer function without noticing that the inner values cannot reach 2."},
    {"id":"fn-020","type":"nat","level":5,"exams":["gmat","gre"],"sub":"recursive sequences","q":"<p>A function on the positive integers has f(1) = 2 and f(n + 1) = f(n) + 2n. What is f(10)?</p>","answer":92,"tol":0,"sol":"<p>f(10) = f(1) + 2(1 + 2 + … + 9) = 2 + 2 × 45 = <b>92</b>.</p>","trap":"Adding 2n up to n = 10 instead of up to n = 9.","calc":() => 2+2*45},
  ],
  gens: [
    { id: 'fn-g01', type: 'mcq', level: 1, exams: E, sub: 'evaluate', title: 'evaluate a function',
      make(r) {
        const a = int(r, 2, 5), b = int(r, -9, 9), c = int(r, -12, 12), x = int(r, -4, 5), value = a * x * x + b * x + c;
        return { q: `<p>If <i>f</i>(<i>x</i>) = ${a}<i>x</i><sup>2</sup> ${b === 0 ? '' : sg(b) + '<i>x</i>'} ${sg(c)}, what is <i>f</i>(${x})?</p>`, ...numOpts(r, value, [a * x * x - b * x + c, (a * x) ** 2 + b * x + c, a * x * x + b * x]), value, a, b, c, x,
          hint: `Put ${x} in place of every x, and square before multiplying.`,
          sol: steps(`${a}(${x})² = ${a} × ${x * x} = ${a * x * x}.`, `${b}(${x}) = ${b * x}.`, `${a * x * x} ${sg(b * x)} ${sg(c)} = <b>${value}</b>.`), trap: x < 0 ? 'Squaring a negative gives a positive.' : `Squaring ${a}x instead of x.` };
      }, check: (p) => p.a * p.x * p.x + p.b * p.x + p.c },
    { id: 'fn-g02', type: 'mcq', level: 2, exams: E, sub: 'arithmetic sequence', title: 'term of an arithmetic sequence',
      make(r) {
        const a1 = int(r, -10, 30), d = choose(r, [-7, -4, -3, 2, 3, 4, 5, 6, 8, 11]), m = int(r, 3, 8), n = int(r, 20, 60);
        const am = a1 + (m - 1) * d, value = a1 + (n - 1) * d;
        const ord = (k) => k + (k % 100 >= 11 && k % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[k % 10] || 'th'));
        return { q: `<p>In an arithmetic sequence the first term is ${a1} and the ${ord(m)} term is ${am}. What is the ${ord(n)} term?</p>`, ...numOpts(r, value, [a1 + n * d, a1 + (n - 2) * d, n * d]), value, a1, d, n, m, am,
          hint: 'The nth term is a₁ + (n − 1)d. Find the common difference d first.',
          sol: steps(`From term 1 to term ${m} there are ${m - 1} steps: d = (${am} − ${a1}) ÷ ${m - 1} = ${d}.`, `Term ${n} = ${a1} + (${n} − 1)(${d}) = ${a1} ${sg((n - 1) * d)}.`, `= <b>${value}</b>.`), trap: 'Using n steps instead of n − 1.' };
      }, check: (p) => p.a1 + ((p.n - 1) * (p.am - p.a1)) / (p.m - 1) },
    { id: 'fn-g03', type: 'mcq', level: 2, exams: E, sub: 'series', title: 'sum of an arithmetic series',
      make(r) {
        const step = choose(r, [1, 2, 3, 5]), a = int(r, 1, 20) * step, n = int(r, 15, 60), l = a + (n - 1) * step, value = (n * (a + l)) / 2;
        return { q: `<p>What is the sum ${a} + ${a + step} + ${a + 2 * step} + ... + ${l}, where each term is ${step} more than the one before?</p>`, ...numOpts(r, value, [((n - 1) * (a + l)) / 2, n * (a + l), (n * l) / 2]), value, a, l, step,
          hint: 'Sum = number of terms × average of the first and last term.',
          sol: steps(`Number of terms: (${l} − ${a}) ÷ ${step} + 1 = ${n}.`, `Average term: (${a} + ${l}) ÷ 2 = ${fmt((a + l) / 2)}.`, `Sum = ${n} × ${fmt((a + l) / 2)} = <b>${fmt(value)}</b>.`), trap: 'Counting the terms as (last − first) ÷ step, without the +1.' };
      }, check: (p) => { let s = 0; for (let x = p.a; x <= p.l; x += p.step) s += x; return s; } },
    { id: 'fn-g04', type: 'mcq', level: 3, exams: E, sub: 'symbols', title: 'a made-up operation',
      make(r) {
        const k = int(r, 1, 4), a = int(r, 2, 6), b = int(r, 1, 5), c = int(r, 1, 4);
        const op = (x, y) => x * y - k * x + y;
        const inner = op(b, c), value = op(a, inner);
        return { q: `<p>For all numbers <i>x</i> and <i>y</i>, <i>x</i> ⊕ <i>y</i> = <i>xy</i> − ${k === 1 ? '' : k}<i>x</i> + <i>y</i>. What is ${a} ⊕ (${b} ⊕ ${c})?</p>`, ...numOpts(r, value, [op(op(a, b), c), op(a, b * c), a * inner]), value, a, b, c, k,
          hint: 'Do the bracket first, then use its result as y.',
          sol: steps(`${b} ⊕ ${c} = ${b}×${c} − ${k}×${b} + ${c} = ${inner}.`, `${a} ⊕ ${inner} = ${a}×${inner} − ${k}×${a} + ${inner}.`, `= <b>${value}</b>.`), trap: 'Working left to right and ignoring the bracket.' };
      }, check: (p) => { const op = (x, y) => x * y - p.k * x + y; return op(p.a, op(p.b, p.c)); } },
  ],
}, ['fn-g01', 'fn-g02', 'fn-g04']);
