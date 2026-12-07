// SAT Math · Algebra · linear inequalities in one and two variables. Original (fibub).
import { int, nz, choose, shuffleOpts, fmt, lin, term, v, usd, steps } from './_util.js';
const F = { section: 'math', domain: 'algebra' };
const X = v('x'), Y = v('y');

export default {
  topic: 'linear-inequalities',
  gens: [
    { id: 'sat-li-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'greatest integer', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, -6, 6), b = nz(r, -12, 12), bound = int(r, -6, 9), strict = r() < 0.5;
        // a x + b  (<|<=)  a*bound + b   ... with negative a the direction flips; ask greatest or least accordingly
        const c = a * bound + b, sym = strict ? '&lt;' : '≤';
        const greatest = a > 0, ans = strict ? (greatest ? bound - 1 : bound + 1) : bound;
        return { q: `<p>${lin(a, b)} ${sym} ${fmt(c)}</p><p>What is the ${greatest ? 'greatest' : 'least'} integer value of ${X} that satisfies the inequality above?</p>`, answer: ans, tol: 0, a, b, c, strict,
          sol: steps(`${b < 0 ? 'Add ' + fmt(-b) : 'Subtract ' + fmt(b)}: ${lin(a, 0)} ${sym} ${fmt(c - b)}.`, a > 0 ? `Divide by ${a}: ${X} ${sym} ${fmt(bound)}.` : `Divide by ${fmt(a)}. Dividing by a negative number <b>flips</b> the sign: ${X} ${strict ? '&gt;' : '≥'} ${fmt(bound)}.`,
            `The ${greatest ? 'greatest' : 'least'} integer that fits is <b>${fmt(ans)}</b>.`),
          trap: 'Forgetting to flip the inequality when dividing by a negative number, or including the end point of a strict inequality.' };
      },
      verify: (p) => { const bnd = (p.c - p.b) / p.a; return p.strict ? (p.a > 0 ? Math.ceil(bnd) - 1 : Math.floor(bnd) + 1) : bnd; } },
    { id: 'sat-li-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'budget', facets: F, format: 'numeric',
      make(r) {
        const s = choose(r, [['Maya has', 'to spend at a fair. Entry costs', 'each ride costs', 'rides'], ['A club has', 'for a trip. The bus costs', 'each student ticket costs', 'student tickets'], ['Dev has', 'to spend on a phone bill. The plan costs', 'each extra gigabyte costs', 'extra gigabytes']]);
        const B = int(r, 30, 200), fee = int(r, 5, Math.floor(B / 3)), price = choose(r, [1.5, 2, 2.5, 3, 4, 4.5, 6, 7.5]);
        const n = Math.floor((B - fee) / price + 1e-9);
        return { q: `<p>${s[0]} ${usd(B)} ${s[1]} ${usd(fee)} and ${s[2]} ${usd(price)}. What is the greatest number of ${s[3]} that fit within the ${usd(B)}?</p>`, answer: n, tol: 0, B, fee, price,
          sol: steps(`Write the inequality: ${fee} + ${price}${v('n')} ≤ ${B}.`, `${price}${v('n')} ≤ ${B - fee}, so ${v('n')} ≤ ${fmt((B - fee) / price, 4)}.`, `${v('n')} must be a whole number, so round <b>down</b>: <b>${n}</b>.`),
          trap: 'Rounding up: that would go over budget.' };
      },
      verify: (p) => Math.floor((p.B - p.fee) / p.price + 1e-9) },
    { id: 'sat-li-g03', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'system of inequalities', facets: F, format: 'single',
      make(r) {
        const m1 = nz(r, -3, 3), b1 = int(r, -4, 4), m2 = nz(r, -3, 3), b2 = b1 + int(r, 4, 9);
        // region: y > m1 x + b1 and y < m2 x + b2. Find a point inside and three outside.
        const inside = (x, y) => y > m1 * x + b1 && y < m2 * x + b2;
        const pts = []; for (let x = -3; x <= 3; x++) for (let y = -8; y <= 14; y++) pts.push([x, y]);
        const ins = pts.filter(([x, y]) => inside(x, y)), outs = pts.filter(([x, y]) => !inside(x, y));
        const P = ins[Math.floor(r() * ins.length)];
        const W = []; while (W.length < 3) { const p = outs[Math.floor(r() * outs.length)]; if (!W.includes(p)) W.push(p); }
        const o = shuffleOpts(r, `(${fmt(P[0])}, ${fmt(P[1])})`, W.map(([x, y]) => `(${fmt(x)}, ${fmt(y)})`));
        return { q: `<p>${Y} &gt; ${lin(m1, b1)}<br>${Y} &lt; ${lin(m2, b2)}</p><p>Which point (${X}, ${Y}) is a solution to the system of inequalities above?</p>`, ...o,
          sol: steps('Test each point in <b>both</b> inequalities. A solution must make both true.', `For (${fmt(P[0])}, ${fmt(P[1])}): ${fmt(P[1])} &gt; ${fmt(m1 * P[0] + b1)} ✓ and ${fmt(P[1])} &lt; ${fmt(m2 * P[0] + b2)} ✓.`, 'Each other point breaks at least one of the inequalities.'),
          trap: 'Checking only the first inequality.' };
      } },
    { id: 'sat-li-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'two variables', facets: F, format: 'numeric',
      make(r) {
        const pa = int(r, 2, 9), pb = int(r, 2, 9), need = int(r, 60, 240), xa = int(r, 1, Math.floor(need / pa / 2));
        const min = Math.ceil((need - pa * xa) / pb - 1e-9);
        return { q: `<p>A student earns ${pa} points for each short task and ${pb} points for each long task, and needs at least ${need} points. If the student completes ${xa} short tasks, what is the least number of long tasks needed?</p>`, answer: min, tol: 0, pa, pb, need, xa,
          sol: steps(`${pa}(${xa}) + ${pb}${v('L')} ≥ ${need}.`, `${pb}${v('L')} ≥ ${need - pa * xa}, so ${v('L')} ≥ ${fmt((need - pa * xa) / pb, 4)}.`, `Round <b>up</b> to a whole task: <b>${min}</b>.`) };
      },
      verify: (p) => Math.ceil((p.need - p.pa * p.xa) / p.pb - 1e-9) },
  ],
  items: [
    { id: 'sat-li-001', type: 'mcq', marks: 1, level: 1, exams: ['sat'], sub: 'translate', facets: F,
      q: '<p>An elevator can carry at most 1,200 kilograms. A worker who weighs 80 kilograms rides with <i>b</i> boxes that weigh 25 kilograms each. Which inequality describes the possible values of <i>b</i>?</p>',
      options: ['80 + 25<i>b</i> ≤ 1,200', '80 + 25<i>b</i> ≥ 1,200', '25 + 80<i>b</i> ≤ 1,200', '80<i>b</i> + 25<i>b</i> &lt; 1,200'], answer: 0,
      sol: '<p>The total weight is the worker (80) plus 25 for each box: 80 + 25<i>b</i>. "At most 1,200" means less than or equal to 1,200.</p>' },
    { id: 'sat-li-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'graphs', facets: F,
      q: '<p>The graph of an inequality in the <i>xy</i>-plane is a dashed line through (0, 2) and (2, 0), with the region below the line shaded. Which inequality is it?</p>',
      options: ['<i>y</i> &lt; −<i>x</i> + 2', '<i>y</i> ≤ −<i>x</i> + 2', '<i>y</i> &gt; −<i>x</i> + 2', '<i>y</i> &lt; <i>x</i> + 2'], answer: 0,
      sol: '<p>The line has slope −1 and intercept 2: <i>y</i> = −<i>x</i> + 2. Dashed means the line itself is not included (strict: &lt; or &gt;). Shaded below means <i>y</i> is less than the line.</p>' },
    { id: 'sat-li-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'solve', facets: F,
      q: '<p>Which of the following is the solution set of 5 − 3<i>x</i> &gt; 17?</p>',
      options: ['<i>x</i> &gt; −4', '<i>x</i> &lt; 4', '<i>x</i> &lt; −4', '<i>x</i> &gt; 4'], answer: 2,
      sol: '<p>Subtract 5: −3<i>x</i> &gt; 12. Divide by −3 and flip the inequality sign: <i>x</i> &lt; <b>−4</b>. Not flipping gives <i>x</i> &gt; −4; losing the negative gives the ±4 options.</p>',
      trap: 'Not reversing the sign when dividing by a negative number.' },
    { id: 'sat-li-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'smallest integer', facets: F,
      q: '<p>What is the least integer value of <i>x</i> that satisfies 4(<i>x</i> − 3) &ge; 2<i>x</i> + 7?</p>', answer: 10, tol: 0, calc: () => Math.ceil(19 / 2),
      sol: '<p>Expand: 4<i>x</i> − 12 &ge; 2<i>x</i> + 7, so 2<i>x</i> &ge; 19 and <i>x</i> &ge; 9.5. The least integer is <b>10</b>. (9 does not work: 4(6) = 24 &lt; 25.)</p>',
      trap: 'Rounding 9.5 down to 9.' },
    { id: 'sat-li-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'budget', facets: F,
      q: '<p>A student club has &#36;240 to spend on a trip. Bus rental is a flat &#36;90, and each museum ticket costs &#36;7.50. Which inequality describes the number of tickets, <i>t</i>, the club can buy?</p>',
      options: ['7.5<i>t</i> + 90 &ge; 240', '7.5<i>t</i> + 90 &le; 240', '90<i>t</i> + 7.5 &le; 240', '7.5<i>t</i> − 90 &le; 240'], answer: 1,
      sol: '<p>Tickets cost 7.5<i>t</i> and the bus is a one-time 90, so the total is 7.5<i>t</i> + 90. The club cannot spend more than 240, so the total is at most 240: &le;. Reversing the sign says the club must spend at least 240; swapping the numbers charges the bus rental per ticket; subtracting 90 treats the bus as income. (The most tickets is 20.)</p>' },
    { id: 'sat-li-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'compound', facets: F,
      q: '<p>The inequality −7 &lt; 3<i>x</i> − 1 &le; 11 is true for how many integer values of <i>x</i>?</p>',
      options: ['5', '7', '4', '6'], answer: 3,
      sol: '<p>Add 1: −6 &lt; 3<i>x</i> &le; 12. Divide by 3: −2 &lt; <i>x</i> &le; 4. The integers are −1, 0, 1, 2, 3, 4, which is <b>6</b> values. Counting −2 (excluded by the strict sign) gives 7, and leaving out 4 (included by &le;) gives 5.</p>',
      trap: 'Ignoring which end points are included.' },
    { id: 'sat-li-007', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'no solution', facets: F,
      q: '<p>For what values of <i>k</i> does the inequality <i>kx</i> + 8 &lt; <i>kx</i> + 3 have no solution?</p>',
      options: ['All real values of <i>k</i>', 'Only <i>k</i> = 0', 'Only positive values of <i>k</i>', 'No values of <i>k</i>'], answer: 0,
      sol: '<p>Subtract <i>kx</i> from both sides: 8 &lt; 3. That statement is false no matter what <i>x</i> or <i>k</i> is, so the inequality is never true: it has no solution for <b>all real values of <i>k</i></b>. The <i>x</i>-terms always cancel, so the sign of <i>k</i> is irrelevant.</p>',
      trap: 'Thinking you must divide by k and so treat its sign.' },
    { id: 'sat-li-008', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'phone plan', facets: F,
      q: '<p>A phone plan costs &#36;28 a month plus &#36;0.15 per gigabyte of data. Another plan costs a flat &#36;46 a month. For how many whole gigabytes of data per month is the first plan less expensive than the flat plan?</p>', answer: 119, tol: 0, calc: () => 120 - 1,
      sol: '<p>Let <i>g</i> be the gigabytes. The first plan is cheaper when 28 + 0.15<i>g</i> &lt; 46, so 0.15<i>g</i> &lt; 18 and <i>g</i> &lt; 120. At exactly 120 the plans cost the same, so "less expensive" needs <i>g</i> to be at most <b>119</b> (the greatest whole number). </p>',
      trap: 'Answering 120, where the two plans cost the same.' },
    { id: 'sat-li-009', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'system of inequalities', facets: F,
      q: '<p>A vendor sells small cups of lemonade for &#36;2 and large cups for &#36;3.50. She needs to earn at least &#36;140 and has only 50 cups. Let <i>s</i> be small cups and <i>l</i> be large cups sold. Which pair (<i>s</i>, <i>l</i>) satisfies both conditions?</p>',
      options: ['(30, 20)', '(40, 10)', '(10, 40)', '(20, 25)'], answer: 2,
      sol: '<p>The conditions are <i>s</i> + <i>l</i> &le; 50 and 2<i>s</i> + 3.5<i>l</i> &ge; 140. Test (10, 40): 50 cups, and 20 + 140 = 160 &ge; 140. Correct. (30, 20): 70 + 60 = 130, too little money. (40, 10): 80 + 35 = 115, too little. (20, 25): 40 + 87.5 = 127.5, too little.</p>' },
    { id: 'sat-li-010', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'maximum', facets: F,
      q: '<p>A delivery van can carry at most 900 kilograms. It already holds 275 kilograms of equipment and will be loaded with identical 18-kilogram boxes. What is the greatest number of whole boxes it can carry without going over the limit?</p>', answer: 34, tol: 0, calc: () => Math.floor(625 / 18),
      sol: '<p>The load is 275 + 18<i>b</i> &le; 900, so 18<i>b</i> &le; 625 and <i>b</i> &le; 34.72. Boxes come whole, so the greatest allowed is <b>34</b>: 275 + 612 = 887 &le; 900, while 35 boxes would weigh 905 kg. Rounding up to 35 breaks the limit.</p>',
      trap: 'Rounding 34.7 up to 35 instead of down.' },
    { id: 'sat-li-011', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "compound, translate", facets: F,
      q: "<p>A pharmacist advises that a patient's total daily dose of a medicine be at least 120 milligrams and at most 180 milligrams. The patient takes the medicine in 3 equal doses of <i>d</i> milligrams each day. Which inequality represents this situation?</p>",
      options: ["120 ≤ <i>d</i> + 3 ≤ 180","120 ≤ 3<i>d</i> ≤ 180","360 ≤ <i>d</i> ≤ 540","120 < 3<i>d</i> < 180"], answer: 1,
      sol: "<p>Three doses of <i>d</i> milligrams make 3<i>d</i> milligrams a day. \"At least 120 and at most 180\" includes both ends, so 120 ≤ 3<i>d</i> ≤ 180. Adding 3 to <i>d</i> is not the same as taking three doses. Multiplying the limits by 3 (360 and 540) is the wrong operation: dividing the limits by 3 is what isolates <i>d</i>. Strict inequalities would exclude 120 and 180 even though the advice allows them.</p>",
      trap: "Using strict inequalities for \"at least\" and \"at most\"." },
    { id: 'sat-li-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "system of inequalities", facets: F,
      q: "<i>y</i> > 2<i>x</i> − 3<i>y</i> ≤ −<i>x</i> + 6<p>Which of the following points is a solution to the system of inequalities above?</p>",
      options: ["(4, 0)","(−1, 8)","(3, 4)","(1, 2)"], answer: 3,
      sol: "<p>Test each point in both inequalities. (1, 2): 2 > 2(1) − 3 = −1 is true and 2 ≤ −1 + 6 = 5 is true, so it works. (4, 0): 0 > 5 is false. (−1, 8): 8 > −5 is true, but 8 ≤ 7 is false. (3, 4): 4 > 3 is true, but 4 ≤ 3 is false. Only <b>(1, 2)</b> satisfies both.</p>",
      trap: "Checking a point against only one of the two inequalities." },
    { id: 'sat-li-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "compound", facets: F,
      q: "<p>−3 ≤ (2 − <i>x</i>)/2 < 4</p><p>Which of the following is the solution set of the inequality above?</p>",
      options: ["−6 ≤ <i>x</i> < 8","−6 < <i>x</i> ≤ 8","−8 ≤ <i>x</i> < 6","−8 < <i>x</i> ≤ 6"], answer: 1,
      sol: "<p>Multiply all three parts by 2: −6 ≤ 2 − <i>x</i> < 8. Subtract 2: −8 ≤ −<i>x</i> < 6. Multiplying by −1 reverses every inequality sign and swaps the ends: −6 < <i>x</i> ≤ 8. Check <i>x</i> = 8: (2 − 8)/2 = −3, which is allowed (≤ on the left end), and <i>x</i> = −6 gives 4, which is not (< on the right end). The options with −8 and 6 forget to reverse the direction.</p>",
      trap: "Forgetting to reverse the inequality signs when multiplying by −1." },
    { id: 'sat-li-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "unknown coefficient", facets: F,
      q: "<i>ax</i> + 6 > 2<p>In the inequality above, <i>a</i> is a constant. The solution set of the inequality is all values of <i>x</i> with <i>x</i> < 2. What is the value of <i>a</i>?</p>",
      options: ["2","−1/2","−2","1/2"], answer: 2,
      sol: "<p>Subtract 6: <i>ax</i> > −4. The solution has <i>x</i> < 2, so the inequality sign was reversed, which only happens when dividing by a negative number: <i>a</i> < 0. Then <i>x</i> < −4/<i>a</i>. Set −4/<i>a</i> = 2 to get <i>a</i> = <b>−2</b>. Check: −2<i>x</i> + 6 > 2 gives −2<i>x</i> > −4, so <i>x</i> < 2. With <i>a</i> = 2 the solution would be <i>x</i> > −2.</p>",
      trap: "Dividing by <i>a</i> without thinking about its sign." },
    { id: 'sat-li-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "integer count", facets: F,
      q: "<p>A freelance designer charges &#36;45 an hour and has &#36;120 of business expenses each month. She wants to earn at least &#36;2,000 after expenses in a month and can work at most 60 hours. How many different whole numbers of hours could she work to meet both goals?</p>",
      options: ["12","14","61","13"], answer: 3,
      sol: "<p>Her income after expenses is 45<i>h</i> − 120 for <i>h</i> hours. She needs 45<i>h</i> − 120 ≥ 2,000, so 45<i>h</i> ≥ 2,120 and <i>h</i> ≥ 47.1…, which means at least 48 whole hours (47 hours gives only &#36;1,995). She also needs <i>h</i> ≤ 60. The whole numbers from 48 to 60 inclusive number 60 − 48 + 1 = <b>13</b>. Choosing 47 as the lower end gives 14, and 12 forgets to include both ends.</p>",
      trap: "Rounding the lower limit down (47) instead of up, or counting 60 − 48 without adding 1." },
    { id: 'sat-li-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "range of a difference", facets: F,
      q: "<p>−2 < <i>a</i> < 3</p><p>1 < <i>b</i> < 5</p><p>The inequalities above are true for the numbers <i>a</i> and <i>b</i>. Which of the following could be the value of <i>a</i> − <i>b</i>?</p>",
      options: ["−1","−8","2","3.5"], answer: 0,
      sol: "<p>To make <i>a</i> − <i>b</i> as small as possible, take <i>a</i> near −2 and <i>b</i> near 5: the difference approaches −7 but never reaches it. To make it as large as possible, take <i>a</i> near 3 and <i>b</i> near 1: the difference approaches 2 but never reaches it. So −7 < <i>a</i> − <i>b</i> < 2. Of the options, only <b>−1</b> lies strictly inside this range (for example <i>a</i> = 1.5 and <i>b</i> = 2.5). −8 and 3.5 are outside it, and 2 is the upper boundary, which is not reached because the original inequalities are strict.</p>",
      trap: "Treating the boundary values as allowed when the original inequalities are strict." },
    { id: 'sat-li-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "sum of integers", facets: F,
      q: "<p>What is the sum of all integers <i>x</i> that satisfy −3 < <i>x</i>/2 + 1 ≤ 3?</p>", answer: -18, tol: 0, calc: ()=>{let s=0;for(let x=-20;x<=20;x++){const v=x/2+1;if(v>-3&&v<=3)s+=x;}return s;},
      sol: "<p>Subtract 1 from all three parts: −4 < <i>x</i>/2 ≤ 2. Multiply by 2: −8 < <i>x</i> ≤ 4. The integers are −7, −6, …, 4. The numbers −7 to −1 add to −28, and 0 to 4 add to 10, so the total is −28 + 10 = <b>−18</b>. Note that −8 is not included (the left sign is strict) while 4 is.</p>",
      trap: "Including −8, which the strict left inequality excludes." },
    { id: 'sat-li-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "break-even", facets: F,
      q: "<p>A school club sells tickets to a concert for &#36;9.50 each. The club must pay a fixed &#36;1,860 for the hall, and each ticket sold also costs &#36;2.25 for printing and a drink. What is the least whole number of tickets the club must sell to make a profit greater than &#36;0?</p>", answer: 257, tol: 0, calc: ()=>Math.floor(1860/7.25)+1,
      sol: "<p>Each ticket brings in 9.50 − 2.25 = 7.25 dollars. Profit is 7.25<i>n</i> − 1,860, and it must be greater than 0, so <i>n</i> > 1,860/7.25 = 256.55… The least whole number is <b>257</b>. Check: 256 tickets give 1,856 (a small loss) and 257 give 1,863.25.</p>",
      trap: "Rounding 256.55 down to 256, which still loses money." },
    { id: 'sat-li-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "integer optimisation", facets: F,
      q: "<p>Positive integers <i>a</i> and <i>b</i> satisfy 4<i>a</i> + 7<i>b</i> ≤ 60 and <i>a</i> ≥ 2<i>b</i>. What is the greatest possible value of <i>a</i> + <i>b</i>?</p>", answer: 14, tol: 0, calc: ()=>{let best=0;for(let a=1;a<40;a++)for(let b=1;b<20;b++)if(4*a+7*b<=60&&a>=2*b)best=Math.max(best,a+b);return best;},
      sol: "<p>Each unit of <i>b</i> costs 7 of the budget while each unit of <i>a</i> costs only 4, so to make <i>a</i> + <i>b</i> large you want as much of <i>a</i> as possible. Try <i>b</i> = 1: 4<i>a</i> ≤ 53 gives <i>a</i> ≤ 13, and <i>a</i> ≥ 2 holds, so <i>a</i> + <i>b</i> = 14. Try <i>b</i> = 2: 4<i>a</i> ≤ 46 gives <i>a</i> ≤ 11 and the sum is 13. <i>b</i> = 3: <i>a</i> ≤ 9, sum 12. The sums keep falling, so the greatest is <b>14</b>.</p>",
      trap: "Choosing <i>b</i> large because of the condition <i>a</i> ≥ 2<i>b</i>; that condition is not what limits the answer." },
  ],
};
