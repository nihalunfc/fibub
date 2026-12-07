import { int, choose, fmt, money, D, numOpts, steps } from './_q.js';
import { tidyGens } from '../_util.js';
const E = ['gmat', 'gre'];
const sg = (n) => (n < 0 ? `− ${-n}` : `+ ${n}`);
// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'linear',
  items: [
    { id: 'li-001', type: 'mcq', level: 1, exams: E, sub: 'one variable',
      q: '<p>If 3(<i>x</i> − 4) = 2<i>x</i> + 5, what is <i>x</i>?</p>', options: ['1', '9', '12', '17', '19'], answer: 3,
      sol: '<p>Expand: 3<i>x</i> − 12 = 2<i>x</i> + 5. Subtract 2<i>x</i>: <i>x</i> − 12 = 5, so <i>x</i> = 17.</p>', trap: 'Forgetting to multiply the 4 by 3 gives 9.' },
    { id: 'li-002', type: 'mcq', level: 2, exams: E, sub: 'systems',
      q: '<p>If 2<i>x</i> + 3<i>y</i> = 17 and 3<i>x</i> + 2<i>y</i> = 13, what is <i>x</i> + <i>y</i>?</p>', options: ['4', '5', '6', '7', '30'], answer: 2,
      sol: '<p>Add the two equations: 5<i>x</i> + 5<i>y</i> = 30, so <i>x</i> + <i>y</i> = 6. There is no need to find <i>x</i> and <i>y</i> one by one (they are 1 and 5).</p>', trap: 'Stopping at 30, the value of 5x + 5y.' },
    { id: 'li-003', type: 'mcq', level: 3, exams: E, sub: 'systems',
      q: '<p>For which value of <i>k</i> does the system 2<i>x</i> + <i>ky</i> = 7 and 6<i>x</i> + 9<i>y</i> = 4 have no solution?</p>', options: ['1', '2', '3', '4.5', '9'], answer: 2,
      sol: '<p>Two lines have no common point when they are parallel but not the same line. Multiply the first equation by 3: 6<i>x</i> + 3<i>ky</i> = 21. The <i>x</i>-parts match, so the lines are parallel when 3<i>k</i> = 9, <i>k</i> = 3; then the right sides (21 and 4) differ, so there is no solution.</p>' },
    {id: "li-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "one unknown",q: "<p>If 3(x − 2) + 4 = 2(x + 5), what is the value of x?</p>",options: ["8","10","12","16","13"],answer: 2,sol: "<p>Expand: 3x − 6 + 4 = 2x + 10, so 3x − 2 = 2x + 10. Subtract 2x and add 2: x = 12. Check: 3(10) + 4 = 34 and 2(17) = 34.</p>",trap: "Forgetting to multiply −2 by 3."},
    {id: "li-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "simultaneous",q: "<p>If 2x + 3y = 19 and x − y = 2, what is the value of y?</p>",options: ["1","2","3","4","5"],answer: 2,sol: "<p>From the second equation x = y + 2. Substitute: 2(y + 2) + 3y = 19, so 5y + 4 = 19 and y = 3 (then x = 5). Check: 10 + 9 = 19.</p>",trap: "x = 5 is the value of x, not y."},
    {id: "li-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "fractions in equations",q: "<p>If (x + 2)/3 + (x − 2)/4 = 6, what is x?</p>",options: ["8","10","12","14","11"],answer: 1,sol: "<p>Multiply both sides by 12: 4(x + 2) + 3(x − 2) = 72, so 7x + 2 = 72 and x = 10. Check: 12/3 + 8/4 = 4 + 2 = 6.</p>",trap: "Multiplying only the fractions and not the right-hand side by 12."},
    {id: "li-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "linear model",q: "<p>A taxi charges a fixed fee plus a fixed amount per kilometre. A 5 km ride costs &#36;11 and a 12 km ride costs &#36;25. How many dollars does a 20 km ride cost?</p>",answer: 41,tol: 0,calc: () => (25 - 11) / (12 - 5) * 20 + (11 - (25 - 11) / (12 - 5) * 5),sol: "<p>The 7 extra kilometres cost &#36;14 more, so each kilometre costs &#36;2. The fixed fee is 11 − 5 × 2 = &#36;1. A 20 km ride costs 1 + 20 × 2 = &#36;<b>41</b>.</p>",trap: "Scaling the 5 km price (11 × 4 = 44) ignores the fixed fee."},
    {id: "li-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "systems with parameters",q: "<p>For which value of k does the system 2x + ky = 8 and 6x + 9y = 30 have no solution?</p>",options: ["1","2","3","4","6"],answer: 2,sol: "<p>No solution means parallel lines: the left sides are proportional but the right sides are not. Multiply the first equation by 3: 6x + 3ky = 24. For the left sides to match, 3k = 9, so k = 3. Then the right sides are 24 and 30, which differ, so there is no solution.</p>",trap: "With k = 3 and a right side of 24 instead of 30 the lines would coincide (infinitely many solutions); here 30 makes them parallel."},
    {"id":"li-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"ages","q":"<p>Maria is 3 years older than twice Leo's age. Together their ages add up to 51. How old is Maria?</p>","options":["16","35","39","43","47"],"answer":1,"sol":"<p>Let Leo be L. Maria is 2L + 3, so L + 2L + 3 = 51, 3L = 48 and L = 16. Maria is 2 × 16 + 3 = 35. Check: 16 + 35 = 51.</p>","trap":"Giving Leo's age (16) because that is what the equation solves for first."},
    {"id":"li-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"systems","q":"<p>If 3a − 2b = 11 and a + 4b = 13, what is the value of a?</p>","options":["2","3","4","5","7"],"answer":3,"sol":"<p>Double the first equation: 6a − 4b = 22. Add the second: 7a = 35, so a = 5. Then b = (13 − 5) ÷ 4 = 2; check 3 × 5 − 2 × 2 = 11.</p>","trap":"Solving for b (2) and stopping there."},
    {"id":"li-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"linear model","q":"<p>A plumber charges a fixed call-out fee plus an hourly rate. A 2-hour job costs &#36;130 and a 5-hour job costs &#36;265. How much does an 8-hour job cost?</p>","options":["&#36;400","&#36;440","&#36;480","&#36;520","&#36;560"],"answer":0,"sol":"<p>3 extra hours cost 265 − 130 = &#36;135, so the hourly rate is &#36;45. The call-out fee is 130 − 2 × 45 = &#36;40. For 8 hours: 40 + 8 × 45 = &#36;400. (Also: each extra 3 hours adds &#36;135, so 8 hours = 265 + 135 = &#36;400.)</p>","trap":"Doubling the 5-hour cost per hour pattern (4 × 130 = 520)."},
    {"id":"li-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"word system","q":"<p>A concert sold 150 tickets in total. Adult tickets cost &#36;9 and child tickets cost &#36;5, and the receipts were &#36;1,010. How many adult tickets were sold?</p>","options":["58","60","65","70","85"],"answer":2,"sol":"<p>Let x be adult tickets. 9x + 5(150 − x) = 1,010, so 4x + 750 = 1,010 and x = 260 ÷ 4 = 65. Check: 65 adults × 9 = 585 and 85 children × 5 = 425; 585 + 425 = 1,010.</p>","trap":"Giving the number of child tickets (85)."},
    {"id":"li-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"parameters","q":"<p>For which value of k does the equation 3(kx − 2) = 5x + 12 have no solution for x?</p>","options":["3/5","5","6","0","5/3"],"answer":4,"sol":"<p>Expand: 3kx − 6 = 5x + 12, so (3k − 5)x = 18. If 3k − 5 ≠ 0 there is exactly one solution. If 3k − 5 = 0, the equation becomes 0 = 18, which is impossible. So k = 5/3.</p>","trap":"Setting the right-hand side to zero instead of the coefficient of x."},
    {"id":"li-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"systems","q":"<p>Three times a number x plus a number y is 47, and x minus twice y is −10. What is the value of xy?</p>","answer":132,"tol":0,calc: () => 12 * 11,"sol":"<p>From 3x + y = 47, y = 47 − 3x. Substituting into x − 2y = −10: x − 94 + 6x = −10, so 7x = 84 and x = 12. Then y = 47 − 36 = 11. Check: 12 − 22 = −10. The product xy = 12 × 11 = <b>132</b>.</p>","trap":"Answering with x + y (23) or only one of the numbers."},
    {"id":"li-015","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"solving equations","q":"<p>If 5x − 3(2 − x) = 4(x + 3) + 2, what is the value of x?</p>","options":["3","4","5","7","14"],"answer":2,"sol":"<p>Expand: 5x − 6 + 3x = 4x + 12 + 2, so 8x − 6 = 4x + 14. Then 4x = 20 and x = 5. Check: 25 − 3(−3) = 34 and 4 × 8 + 2 = 34.</p>","trap":"Dropping the minus sign when expanding −3(2 − x)."},
    {"id":"li-016","type":"nat","level":3,"exams":["gmat","gre"],"sub":"age problems","q":"<p>A father is 3 times as old as his son. In 12 years he will be twice as old as his son will be then. How old is the son now?</p>","answer":12,"tol":0,"sol":"<p>Let the son be s. The father is 3s, and in 12 years: 3s + 12 = 2(s + 12) = 2s + 24. So s = <b>12</b>. (The father is 36; in 12 years they are 48 and 24.)</p>","trap":"Doubling the ages now instead of in 12 years.","calc":() => 12},
    {"id":"li-017","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"simultaneous equations","q":"<p>If 2x + 5y = 23 and 3x − 2y = 6, what is the value of x + y?</p>","options":["3","4","5","6","7"],"answer":4,"sol":"<p>Multiply the first equation by 2 and the second by 5: 4x + 10y = 46 and 15x − 10y = 30. Add: 19x = 76, so x = 4. Then 5y = 23 − 8 = 15, so y = 3, and x + y = 7.</p>","trap":"Finding x only (4) or y only (3)."},
    {"id":"li-018","type":"nat","level":4,"exams":["gmat","gre"],"sub":"distance problems","q":"<p>A cyclist rides from town A to town B at 20 km/h and returns along the same road at 30 km/h. The whole trip takes 5 hours. How far apart are the towns, in km?</p>","answer":60,"tol":0,"unit":"km","sol":"<p>Let the distance be d. Then d/20 + d/30 = 5. Multiply by 60: 3d + 2d = 300, so d = <b>60</b>. Check: 3 hours + 2 hours = 5 hours.</p>","trap":"Using the average of the speeds (25 km/h) times 5 hours.","calc":() => 60},
    {"id":"li-019","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"special systems","q":"<p>For which values of k and m does the system 4x − 6y = 10 and kx − 9y = m have infinitely many solutions? What is k + m?</p>","options":["15","21","25","30","37"],"answer":1,"sol":"<p>For infinitely many solutions the second equation must be a multiple of the first. To change −6y into −9y, multiply by 1.5: 4x − 6y = 10 becomes 6x − 9y = 15. So k = 6 and m = 15, and k + m = 21.</p>","trap":"Matching only the y-coefficients and taking k = 4."},
    {"id":"li-020","type":"nat","level":5,"exams":["gmat","gre"],"sub":"fractional systems","q":"<p>If x/3 + y/4 = 5 and x/2 − y/6 = 1, what is the value of xy?</p>","answer":72,"tol":0,"sol":"<p>Clear the fractions: multiply the first equation by 12 to get 4x + 3y = 60, and the second by 6 to get 3x − y = 6. Then y = 3x − 6, so 4x + 9x − 18 = 60, 13x = 78, x = 6 and y = 12. So xy = <b>72</b>.</p>","trap":"Clearing fractions with the wrong common multiple in one of the equations.","calc":() => 6*12},
  ],
  gens: [
    { id: 'li-g01', type: 'mcq', level: 1, exams: E, sub: 'one variable', title: 'solve a linear equation',
      make(r) {
        const a = int(r, 2, 9), b = int(r, -20, 20) || 3, c = int(r, 1, a - 1 || 1), x = int(r, -9, 15), d = a * x + b - c * x;
        const value = x;
        return { q: `<p>If ${a}<i>x</i> ${sg(b)} = ${c === 1 ? '' : c}<i>x</i> ${sg(d)}, what is the value of <i>x</i>?</p>`, ...numOpts(r, value, [(d + b) / (a - c), (d - b) / (a + c), -x]), value, a, b, c, d,
          hint: 'Collect the x terms on one side and the numbers on the other.',
          sol: steps(`Subtract ${c === 1 ? '' : c}x from both sides: ${a - c}x ${sg(b)} = ${d}.`, `${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)}: ${a - c}x = ${d - b}.`, `Divide by ${a - c}: <b>x = ${value}</b>.`), trap: 'Moving a number across the = sign without changing its sign.' };
      }, check: (p) => (p.d - p.b) / (p.a - p.c) },
    { id: 'li-g02', type: 'mcq', level: 2, exams: E, sub: 'systems', title: 'two items, two prices',
      make(r) {
        const pa = choose(r, [1.5, 2, 2.5, 3, 4, 5]), pb = choose(r, [6, 7.5, 8, 9, 10, 12]), a = int(r, 20, 80), b = int(r, 10, 60), n = a + b, tot = a * pa + b * pb;
        const value = b;
        return { q: `<p>A museum sold ${n} tickets for a total of ${money(tot)}. Child tickets cost ${money(pa)} and adult tickets cost ${money(pb)}. How many adult tickets were sold?</p>`, ...numOpts(r, value, [a, Math.round(tot / pb), n - Math.round(tot / pb)].filter((x) => x > 0)), value, n, tot, pa, pb,
          hint: `If all ${n} were child tickets the total would be ${money(n * pa)}. Each adult ticket adds ${money(pb - pa)} more.`,
          sol: steps(`Let A be adult tickets: ${fmt(pa)}(${n} − A) + ${fmt(pb)}A = ${fmt(tot)}.`, `${fmt(n * pa)} + ${fmt(pb - pa)}A = ${fmt(tot)}, so ${fmt(pb - pa)}A = ${fmt(tot - n * pa)}.`, `A = <b>${value}</b> adult tickets (and ${a} child tickets).`), trap: `Answering the number of child tickets (${a}).` };
      }, check: (p) => (p.tot - p.n * p.pa) / (p.pb - p.pa) },
    { id: 'li-g03', type: 'mcq', level: 2, exams: E, sub: 'ages', title: 'age problem',
      make(r) {
        const kid = int(r, 4, 15), k = choose(r, [2, 3, 4]), parent = kid * k, y = int(r, 2, 12), value = kid + y;
        const m = (parent + y) / (kid + y);
        if (!Number.isInteger(m)) return this.make(() => r());
        return { q: `<p>A mother is ${k} times as old as her son. In ${y} years she will be ${m} times as old as he will be. How old will the son be in ${y} years?</p>`, ...numOpts(r, value, [kid, parent, parent + y]), value, kid, y, k, m,
          hint: 'Let the son be s now: then the mother is ' + k + 's. Write both ages in ' + y + ' years.',
          sol: steps(`Now: son s, mother ${k}s. In ${y} years: s + ${y} and ${k}s + ${y}.`, `${k}s + ${y} = ${m}(s + ${y}) gives ${k - m}s = ${m * y - y}, so s = ${kid}.`, `In ${y} years the son is ${kid} + ${y} = <b>${value}</b>.`), trap: `Answering his age now (${kid}).` };
      }, check: (p) => ((p.m - 1) * p.y) / (p.k - p.m) + p.y },
    { id: 'li-g04', type: 'mcq', level: 3, exams: E, sub: 'lines', title: 'slope and intercept',
      make(r) {
        const x1 = int(r, -5, 3), y1 = int(r, -6, 6), m = choose(r, [-3, -2, -1, 2, 3, 4, 0.5, -0.5]), dx = choose(r, [2, 4, 6]);
        const x2 = x1 + dx, y2 = y1 + m * dx, value = y1 - m * x1;
        return { q: `<p>A line passes through the points (${x1}, ${y1}) and (${x2}, ${fmt(y2)}). At what value of <i>y</i> does it cross the <i>y</i>-axis?</p>`, ...numOpts(r, value, [m, y1 + m * x1, -value]), value, x1, y1, x2, y2,
          hint: 'Find the slope (rise over run), then use y = mx + b with one of the points.',
          sol: steps(`Slope m = (${fmt(y2)} − ${y1}) ÷ (${x2} − ${x1}) = ${fmt(m * dx)} ÷ ${dx} = ${fmt(m)}.`, `Put (${x1}, ${y1}) into y = ${fmt(m)}x + b: ${y1} = ${fmt(m * x1)} + b.`, `b = <b>${fmt(value)}</b>.`) };
      }, check: (p) => p.y1 - ((p.y2 - p.y1) / (p.x2 - p.x1)) * p.x1 },
  ],
}, ['li-g01', 'li-g03', 'li-g04', 'li-g02'], [], ['li-g02']);
