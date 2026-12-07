// SAT Math · Algebra · systems of two linear equations. Original (fibub).
import { int, nz, other, choose, shuffleOpts, fmt, lin, term, v, usd, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'algebra' };
const X = v('x'), Y = v('y');
const eq = (a, b, c) => `${term(a, 'x', true)}${term(b, 'y')} = ${fmt(c)}`;

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'systems-of-equations',
  gens: [
    { id: 'sat-sy-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'solve', facets: F, format: 'numeric',
      make(r) {
        const x = nz(r, -6, 8), y = nz(r, -6, 8), a = nz(r, -4, 5), b = nz(r, -4, 5);
        let c = nz(r, -4, 5), d = nz(r, -4, 5); if (a * d - b * c === 0) d += 1; if (d === 0) d = 2;
        const ask = choose(r, ['x', 'y', 'x + y']);
        const ans = ask === 'x' ? x : ask === 'y' ? y : x + y;
        return { q: `<p>${eq(a, b, a * x + b * y)}<br>${eq(c, d, c * x + d * y)}</p><p>The solution to the system of equations above is (${X}, ${Y}). What is the value of ${ask === 'x + y' ? X + ' + ' + Y : v(ask)}?</p>`, answer: ans, tol: 0, a, b, c, d, e: a * x + b * y, f: c * x + d * y, ask,
          sol: steps(`Eliminate one variable: multiply the equations so the ${Y} terms match, then subtract (or substitute).`, `Working it through gives ${X} = ${fmt(x)} and ${Y} = ${fmt(y)}.`, `Check in both equations: ${fmt(a * x + b * y)} and ${fmt(c * x + d * y)}. So the answer is <b>${fmt(ans)}</b>. On the test you can also graph both lines in Desmos and click the crossing point.`) };
      },
      verify: (p) => { const D = p.a * p.d - p.b * p.c, x = (p.e * p.d - p.b * p.f) / D, y = (p.a * p.f - p.e * p.c) / D; return p.ask === 'x' ? x : p.ask === 'y' ? y : x + y; } },
    { id: 'sat-sy-g02', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'number of solutions', facets: F, format: 'single',
      make(r) {
        const a = nz(r, 1, 6), b = nz(r, -5, 5), c = int(r, 1, 12), k = int(r, 2, 4), kind = choose(r, ['none', 'many', 'one']);
        const second = kind === 'many' ? eq(k * a, k * b, k * c) : kind === 'none' ? eq(k * a, k * b, k * c + nz(r, 1, 6)) : eq(k * a, k * b + 1, k * c);
        const right = { none: 'Zero', many: 'Infinitely many', one: 'Exactly one' }[kind];
        const o = shuffleOpts(r, right, ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many']);
        return { q: `<p>${eq(a, b, c)}<br>${second}</p><p>How many solutions does the system of equations above have?</p>`, ...o,
          sol: steps(`Multiply the first equation by ${k}: ${eq(k * a, k * b, k * c)}.`,
            kind === 'many' ? 'That is exactly the second equation: the same line twice, so <b>infinitely many</b> solutions.'
              : kind === 'none' ? 'Same left side, different right side: the lines are parallel and never meet, so <b>zero</b> solutions.'
                : 'The left sides differ, so the slopes differ and the lines cross once: <b>exactly one</b> solution.'),
          trap: 'Two straight lines can never meet exactly twice.' };
      } },
    { id: 'sat-sy-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'constant for infinitely many', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 1, 6), b = nz(r, -5, 5), c = int(r, 1, 12), k = int(r, 2, 5), kind = choose(r, ['many', 'none']);
        const q = kind === 'many'
          ? `<p>${eq(a, b, c)}<br>${term(k * a, 'x', true)}${term(k * b, 'y')} = ${v('c')}</p><p>In the system above, ${v('c')} is a constant. If the system has infinitely many solutions, what is the value of ${v('c')}?</p>`
          : `<p>${eq(a, b, c)}<br>${v('k')}${X}${term(k * b, 'y')} = ${fmt(k * c + 1)}</p><p>In the system above, ${v('k')} is a constant. If the system has no solution, what is the value of ${v('k')}?</p>`;
        const ans = kind === 'many' ? k * c : k * a;
        return { q, answer: ans, tol: 0, a, b, c, k, kind,
          sol: kind === 'many' ? steps(`For infinitely many solutions, the second equation must be a multiple of the first.`, `Its ${Y} coefficient is ${fmt(k * b)} = ${k} × ${fmt(b)}, so it is ${k} times the first.`, `So ${v('c')} = ${k} × ${c} = <b>${k * c}</b>.`)
            : steps(`For no solution, the lines must be parallel: the left sides in the same ratio, but not the right sides.`, `The ${Y} coefficients are in the ratio ${k}, so ${v('k')} = ${k} × ${a} = <b>${k * a}</b>.`, `Then the right side would need to be ${k * c} for the same line, but it is ${k * c + 1}, so the lines are parallel and distinct.`) };
      },
      verify: (p) => (p.kind === 'many' ? p.k * p.c : p.k * p.a) },
    { id: 'sat-sy-g04', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'word problem', facets: F, format: 'numeric',
      make(r) {
        const s = choose(r, [['A theatre sold', 'adult tickets', 'student tickets', 'tickets'], ['A bakery sold', 'large cakes', 'small cakes', 'cakes'], ['A school bought', 'laptops', 'tablets', 'devices']]);
        const pa = int(r, 3, 12) * (s[3] === 'devices' ? 50 : 2), pb = pa - int(r, 1, 4) * (s[3] === 'devices' ? 50 : 1), na = int(r, 5, 60), nb = int(r, 5, 60);
        const N = na + nb, T = na * pa + nb * pb;
        return { q: `<p>${s[0]} ${N} ${s[3]} in total: ${s[1]} at ${usd(pa)} each and ${s[2]} at ${usd(pb)} each. The total was ${usd(T)}. How many ${s[1]} were sold?</p>`.replace('sold?', s[0].includes('bought') ? 'bought?' : 'sold?'), answer: na, tol: 0, pa, pb, N, T,
          sol: steps(`Let ${v('a')} be the number of ${s[1]} and ${v('b')} the number of ${s[2]}: ${v('a')} + ${v('b')} = ${N} and ${pa}${v('a')} + ${pb}${v('b')} = ${T}.`, `Substitute ${v('b')} = ${N} − ${v('a')}: ${pa}${v('a')} + ${pb}(${N} − ${v('a')}) = ${T}, so ${pa - pb}${v('a')} = ${T - pb * N}.`, `${v('a')} = <b>${na}</b> (and ${v('b')} = ${nb}).`) };
      },
      verify: (p) => (p.T - p.pb * p.N) / (p.pa - p.pb) },
    { id: 'sat-sy-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'combine equations', facets: F, format: 'numeric',
      make(r) {
        const x = int(r, -5, 9), y = int(r, -5, 9), a = int(r, 2, 7), b = int(r, 1, 6);
        // (a)x + (b)y = e ; (b)x + (a)y = f  → x + y = (e+f)/(a+b), x − y = (e−f)/(a−b)
        const A = a === b ? a + 1 : a, e = A * x + b * y, f = b * x + A * y, ask = choose(r, ['sum', 'diff']);
        return { q: `<p>${eq(A, b, e)}<br>${eq(b, A, f)}</p><p>If (${X}, ${Y}) is the solution to the system above, what is the value of ${ask === 'sum' ? X + ' + ' + Y : X + ' − ' + Y}?</p>`, answer: ask === 'sum' ? x + y : x - y, tol: 0, A, b, e, f, ask,
          sol: steps(ask === 'sum' ? `Add the two equations: ${A + b}${X} + ${A + b}${Y} = ${fmt(e + f)}.` : `Subtract the second equation from the first: ${fmt(A - b)}${X} − ${fmt(A - b)}${Y} = ${fmt(e - f)}.`,
            ask === 'sum' ? `Divide by ${A + b}: ${X} + ${Y} = <b>${fmt(x + y)}</b>.` : `Divide by ${fmt(A - b)}: ${X} − ${Y} = <b>${fmt(x - y)}</b>.`, 'Adding or subtracting whole equations is much faster than finding x and y separately.') };
      },
      verify: (p) => (p.ask === 'sum' ? (p.e + p.f) / (p.A + p.b) : (p.e - p.f) / (p.A - p.b)) },
  ],
  items: [
    { id: 'sat-sy-001', type: 'mcq', marks: 1, level: 1, exams: ['sat'], sub: 'graphs', facets: F,
      q: '<p>The graphs of two linear equations in the <i>xy</i>-plane cross at the point (3, −2). Which statement must be true?</p>',
      options: ['<i>x</i> = 3 and <i>y</i> = −2 make both equations true.', 'Both lines have a slope of −2/3.', 'Both lines pass through the origin.', 'The system has no solution.'], answer: 0,
      sol: '<p>The crossing point is on both lines, so its coordinates satisfy both equations. That is what "the solution to a system" means.</p>' },
    { id: 'sat-sy-002', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'word problem', facets: F,
      q: '<p>A farm has only chickens and goats. The animals have 50 heads and 140 legs in total. How many goats are on the farm?</p>', answer: 20, tol: 0,
      sol: '<p><i>c</i> + <i>g</i> = 50 and 2<i>c</i> + 4<i>g</i> = 140. Double the first: 2<i>c</i> + 2<i>g</i> = 100. Subtract: 2<i>g</i> = 40, so <i>g</i> = <b>20</b> (and 30 chickens).</p>' },
    { id: 'sat-sy-003', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'model', facets: F,
      q: '<p>A gym charges a &#36;40 joining fee and &#36;25 a month. A second gym charges no joining fee and &#36;33 a month. Which system can be used to find the number of months <i>m</i> after which the total costs <i>C</i> are equal?</p>',
      options: ['<i>C</i> = 40 + 25<i>m</i> and <i>C</i> = 33<i>m</i>', '<i>C</i> = 25 + 40<i>m</i> and <i>C</i> = 33<i>m</i>', '<i>C</i> = 40<i>m</i> + 25 and <i>C</i> = 33 + <i>m</i>', '<i>C</i> = 65<i>m</i> and <i>C</i> = 33<i>m</i>'], answer: 0,
      sol: '<p>The fee is paid once (a constant), the monthly price is multiplied by <i>m</i>. Setting 40 + 25<i>m</i> = 33<i>m</i> gives <i>m</i> = 5 months.</p>' },
    { id: 'sat-sy-004', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'solve', facets: F,
      q: '<p>2<i>x</i> + <i>y</i> = 11</p><p><i>x</i> − <i>y</i> = 1</p><p>What is the solution (<i>x</i>, <i>y</i>) to the system of equations above?</p>',
      options: ['(3, 4)', '(5, 1)', '(4, 3)', '(6, −1)'], answer: 2,
      sol: '<p>Add the equations: 3<i>x</i> = 12, so <i>x</i> = 4. Then <i>y</i> = <i>x</i> − 1 = 3. Check in the first equation: 8 + 3 = 11. The pair (5, 1) and (6, −1) satisfy 2<i>x</i> + <i>y</i> = 11 but not <i>x</i> − <i>y</i> = 1, and (3, 4) swaps the values.</p>' },
    { id: 'sat-sy-005', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'word problem', facets: F,
      q: '<p>A community theatre sold 40 tickets for a matinee. Adult tickets cost &#36;12 and child tickets cost &#36;7, and the total sales were &#36;395. How many adult tickets were sold?</p>', answer: 23, tol: 0, calc: () => (395 - 7 * 40) / 5,
      sol: '<p>Let <i>a</i> be adult tickets and <i>c</i> child tickets: <i>a</i> + <i>c</i> = 40 and 12<i>a</i> + 7<i>c</i> = 395. Replace <i>c</i> with 40 − <i>a</i>: 12<i>a</i> + 280 − 7<i>a</i> = 395, so 5<i>a</i> = 115 and <i>a</i> = <b>23</b>. Check: 23 adult (&#36;276) + 17 child (&#36;119) = &#36;395.</p>',
      trap: 'Answering with the number of child tickets (17).' },
    { id: 'sat-sy-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'no solution', facets: F,
      q: '<p><i>kx</i> − 3<i>y</i> = 9</p><p>4<i>x</i> − 6<i>y</i> = 5</p><p>In the system above, <i>k</i> is a constant. For what value of <i>k</i> does the system have no solution?</p>',
      options: ['8', '2', '−2', '3/2'], answer: 1,
      sol: '<p>A system has no solution when the two lines are parallel but different: the coefficients are proportional but the constants are not. The <i>y</i>-coefficients give the multiplier: −3/−6 = 1/2, so <i>k</i>/4 = 1/2 and <i>k</i> = <b>2</b>. The constants 9 and 5 do not follow the same ratio (9/5 ≠ 1/2), so the lines never meet. With <i>k</i> = 8 the lines would cross once.</p>' },
    { id: 'sat-sy-007', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'expression value', facets: F,
      q: '<p>5<i>x</i> + 3<i>y</i> = 19</p><p>2<i>x</i> + <i>y</i> = 7</p><p>For the system above, what is the value of <i>x</i> + <i>y</i>?</p>', answer: 5, tol: 0, calc: () => 2 + 3,
      sol: '<p>From the second equation <i>y</i> = 7 − 2<i>x</i>. Substitute: 5<i>x</i> + 21 − 6<i>x</i> = 19, so −<i>x</i> = −2 and <i>x</i> = 2. Then <i>y</i> = 3 and <i>x</i> + <i>y</i> = <b>5</b>. Check in the first equation: 10 + 9 = 19.</p>',
      trap: 'Stopping at x = 2 and not adding y.' },
    { id: 'sat-sy-008', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'infinitely many', facets: F,
      q: '<p><i>ax</i> + 3<i>y</i> = 12</p><p>4<i>x</i> + 6<i>y</i> = <i>b</i></p><p>In the system above, <i>a</i> and <i>b</i> are constants. The system has infinitely many solutions. What is the value of <i>a</i> + <i>b</i>?</p>',
      options: ['14', '24', '10', '26'], answer: 3,
      sol: '<p>Infinitely many solutions means the second equation is a multiple of the first. Since 6 = 2 × 3, multiply the first equation by 2: 2<i>ax</i> + 6<i>y</i> = 24. Matching 4<i>x</i> gives 2<i>a</i> = 4, so <i>a</i> = 2, and <i>b</i> = 24. Then <i>a</i> + <i>b</i> = <b>26</b>. The option 24 is just <i>b</i>, and 10 and 14 come from multiplying by the wrong factor.</p>' },
    { id: 'sat-sy-009', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'mixtures', facets: F,
      q: '<p>A lab technician mixes a 12% saline solution with a 30% saline solution to make 60 millilitres of an 18% saline solution. How many millilitres of the 30% solution are used?</p>',
      options: ['20', '40', '30', '36'], answer: 0,
      sol: '<p>Let <i>x</i> be mL of 12% and <i>y</i> mL of 30%. Volume: <i>x</i> + <i>y</i> = 60. Salt: 0.12<i>x</i> + 0.30<i>y</i> = 0.18(60) = 10.8. Substitute <i>x</i> = 60 − <i>y</i>: 7.2 + 0.18<i>y</i> = 10.8, so <i>y</i> = <b>20</b>. The 40 is the amount of the 12% solution. Because 18% is closer to 12% than to 30%, more of the 12% solution is needed, so 30 and 36 cannot be right.</p>',
      trap: 'Giving the amount of the weaker solution (40 mL).' },
    { id: 'sat-sy-010', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'boat and current', facets: F,
      q: '<p>A ferry travels 24 kilometres upstream in 3 hours. The return trip downstream, along the same 24 kilometres, takes 2 hours. Assuming the ferry\'s speed in still water and the speed of the current are both constant, what is the speed of the current, in kilometres per hour?</p>',
      options: ['10', '4', '2', '8'], answer: 2,
      sol: '<p>Upstream speed = 24/3 = 8 km/h = (ferry − current). Downstream speed = 24/2 = 12 km/h = (ferry + current). Subtract: 2 × current = 4, so the current is <b>2</b> km/h (and the ferry\'s still-water speed is 10 km/h). The option 10 is the ferry, 8 the upstream speed, and 4 is the difference of the two speeds, which is twice the current.</p>',
      trap: 'Using the difference of the two speeds (4) without halving it.' },
    { id: 'sat-sy-011', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'unknown coefficient', facets: F,
      q: '<p>5<i>x</i> − <i>y</i> = 9</p><p>3<i>x</i> + <i>ky</i> = 21</p><p>In the system above, <i>k</i> is a constant. The solution (<i>x</i>, <i>y</i>) to the system satisfies <i>y</i> = 2<i>x</i>. What is the value of <i>k</i>?</p>', answer: 2, tol: 0, calc: () => (21 - 9) / 6,
      sol: '<p>Use <i>y</i> = 2<i>x</i> in the first equation: 5<i>x</i> − 2<i>x</i> = 9, so <i>x</i> = 3 and <i>y</i> = 6. Put these into the second equation: 3(3) + 6<i>k</i> = 21, so 6<i>k</i> = 12 and <i>k</i> = <b>2</b>.</p>',
      trap: 'Trying to eliminate x or y while k is unknown, instead of first using y = 2x.' },
    { id: 'sat-sy-012', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "translate", facets: F,
      q: "<p>Dara has 24 coins, all nickels and dimes, worth &#36;1.95 in total. Let <i>n</i> be the number of nickels and <i>d</i> the number of dimes. Which system of equations represents this situation?</p>",
      options: ["<i>n</i> + <i>d</i> = 24 and 0.10<i>n</i> + 0.05<i>d</i> = 1.95","<i>n</i> + <i>d</i> = 24 and 0.05<i>n</i> + 0.10<i>d</i> = 1.95","<i>n</i> + <i>d</i> = 1.95 and 0.05<i>n</i> + 0.10<i>d</i> = 24","<i>n</i> + <i>d</i> = 24 and 5<i>n</i> + 10<i>d</i> = 1.95"], answer: 1,
      sol: "<p>The first equation counts coins: <i>n</i> + <i>d</i> = 24. The second adds the values: a nickel is &#36;0.05 and a dime &#36;0.10, so 0.05<i>n</i> + 0.10<i>d</i> = 1.95. Swapping the coin values gives the wrong total, swapping 24 and 1.95 mixes up the count and the money, and using 5 and 10 (cents) against &#36;1.95 mixes units.</p>",
      trap: "Mixing cents and dollars, or attaching the value of a dime to the nickels." },
    { id: 'sat-sy-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "solve for y", facets: F,
      q: "<p>4<i>x</i> − 3<i>y</i> = 5</p><p>2<i>x</i> + <i>y</i> = 10</p><p>If (<i>x</i>, <i>y</i>) is the solution to the system above, what is the value of <i>y</i>?</p>",
      options: ["7/2","7","1","3"], answer: 3,
      sol: "<p>From the second equation, <i>y</i> = 10 − 2<i>x</i>. Substitute: 4<i>x</i> − 3(10 − 2<i>x</i>) = 5, so 4<i>x</i> − 30 + 6<i>x</i> = 5 and 10<i>x</i> = 35, giving <i>x</i> = 3.5. Then <i>y</i> = 10 − 7 = <b>3</b>. The value 7/2 is <i>x</i>, not <i>y</i>.</p>",
      trap: "Answering with <i>x</i> when the question asks for <i>y</i>." },
    { id: 'sat-sy-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "find a constant from a solution", facets: F,
      q: "<i>ax</i> + 2<i>y</i> = 7<p>3<i>x</i> − <i>y</i> = 4</p><p>In the system above, <i>a</i> is a constant. The system has the solution (<i>x</i>, <i>y</i>) with <i>x</i> = 2. What is the value of <i>a</i>?</p>",
      options: ["2","3/2","1/2","3"], answer: 1,
      sol: "<p>Put <i>x</i> = 2 in the second equation: 6 − <i>y</i> = 4, so <i>y</i> = 2. Put both into the first equation: 2<i>a</i> + 2(2) = 7, so 2<i>a</i> = 3 and <i>a</i> = <b>3/2</b>. The value 2 is <i>y</i>, and 3 would come from forgetting to divide by 2.</p>",
      trap: "Using the first equation alone, which has two unknowns besides <i>a</i>." },
    { id: 'sat-sy-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "prices", facets: F,
      q: "<p>Three notebooks and two pens cost &#36;14.00 in total. Two notebooks and five pens cost &#36;18.50 in total. What is the cost of four notebooks and three pens?</p>",
      options: ["&#36;20.00","&#36;18.00","&#36;19.50","&#36;21.00"], answer: 2,
      sol: "<p>Let a notebook cost <i>n</i> and a pen <i>p</i>. Then 3<i>n</i> + 2<i>p</i> = 14 and 2<i>n</i> + 5<i>p</i> = 18.5. Multiply the first by 5 and the second by 2: 15<i>n</i> + 10<i>p</i> = 70 and 4<i>n</i> + 10<i>p</i> = 37. Subtract: 11<i>n</i> = 33, so <i>n</i> = 3, and then 2<i>p</i> = 5, so <i>p</i> = 2.50. Four notebooks and three pens cost 12 + 7.5 = <b>&#36;19.50</b>. The totals in the other choices come from adding the two bills in different ways.</p>",
      trap: "Adding the two equations and dividing, which only works when the coefficients line up." },
    { id: 'sat-sy-016', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "interest", facets: F,
      q: "<p>A trust invested &#36;12,000 in two accounts. One pays 3% simple interest per year and the other pays 5%. After one year the total interest was &#36;510. How much was invested in the account that pays 5%?</p>",
      options: ["&#36;4,500","&#36;5,000","&#36;9,000","&#36;7,500"], answer: 3,
      sol: "<p>Let <i>a</i> dollars be at 3% and <i>b</i> dollars at 5%. Then <i>a</i> + <i>b</i> = 12,000 and 0.03<i>a</i> + 0.05<i>b</i> = 510. Replace <i>a</i> with 12,000 − <i>b</i>: 360 − 0.03<i>b</i> + 0.05<i>b</i> = 510, so 0.02<i>b</i> = 150 and <i>b</i> = <b>&#36;7,500</b>. Check: 0.03(4,500) + 0.05(7,500) = 135 + 375 = 510. The &#36;4,500 is the amount at 3%.</p>",
      trap: "Giving the amount at 3% (the other unknown)." },
    { id: 'sat-sy-017', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "solution on a line", facets: F,
      q: "<i>kx</i> + 3<i>y</i> = 9<p>2<i>x</i> − <i>y</i> = 4</p><p>In the system above, <i>k</i> is a constant. The solution (<i>x</i>, <i>y</i>) to the system lies on the line <i>y</i> = <i>x</i> + 1. What is the value of <i>k</i>?</p>",
      options: ["−9/5","9/5","−5/9","3"], answer: 0,
      sol: "<p>The solution is on the second equation and on <i>y</i> = <i>x</i> + 1. Substitute: 2<i>x</i> − (<i>x</i> + 1) = 4, so <i>x</i> = 5 and <i>y</i> = 6. Now the first equation: 5<i>k</i> + 3(6) = 9, so 5<i>k</i> = −9 and <i>k</i> = <b>−9/5</b>. The choice 9/5 loses the sign when moving 18 across.</p>",
      trap: "Putting <i>y</i> = <i>x</i> + 1 into the first equation, which still contains the unknown <i>k</i>." },
    { id: 'sat-sy-018', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "wages", facets: F,
      q: "<p>Two workers together earned &#36;198. Worker A earns &#36;5 more per hour than worker B. Worker A worked 6 hours and worker B worked 8 hours. How many dollars per hour does worker B earn?</p>", answer: 12, tol: 0, calc: ()=>(198-30)/14,
      sol: "<p>Let B earn <i>b</i> dollars per hour, so A earns <i>b</i> + 5. Then 6(<i>b</i> + 5) + 8<i>b</i> = 198, so 14<i>b</i> + 30 = 198 and <i>b</i> = 168/14 = <b>12</b>. Check: A earns 17, so 6(17) + 8(12) = 102 + 96 = 198.</p>",
      trap: "Giving A's rate (17) instead of B's." },
    { id: 'sat-sy-019', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "digits", facets: F,
      q: "<p>The digits of a two-digit positive integer add up to 11. When the digits are reversed, the new number is 27 greater than the original number. What is the original number?</p>", answer: 47, tol: 0, calc: ()=>47,
      sol: "<p>Let the tens digit be <i>t</i> and the units digit <i>u</i>. Then <i>t</i> + <i>u</i> = 11, and (10<i>u</i> + <i>t</i>) − (10<i>t</i> + <i>u</i>) = 27, which simplifies to 9(<i>u</i> − <i>t</i>) = 27, so <i>u</i> − <i>t</i> = 3. Adding to <i>t</i> + <i>u</i> = 11 gives 2<i>u</i> = 14, so <i>u</i> = 7 and <i>t</i> = 4. The number is <b>47</b>. Check: 74 − 47 = 27.</p>",
      trap: "Answering 74, the reversed number." },
    { id: 'sat-sy-020', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "expression from a system", facets: F,
      q: "<p>3<i>x</i> + 2<i>y</i> = 17</p><p>2<i>x</i> + 3<i>y</i> = 13</p><p>If (<i>x</i>, <i>y</i>) is the solution to the system above, what is the value of <i>x</i>² − <i>y</i>²?</p>", answer: 24, tol: 0, calc: ()=>5*5-1*1,
      sol: "<p>Add the equations: 5<i>x</i> + 5<i>y</i> = 30, so <i>x</i> + <i>y</i> = 6. Subtract the second from the first: <i>x</i> − <i>y</i> = 4. Then <i>x</i>² − <i>y</i>² = (<i>x</i> + <i>y</i>)(<i>x</i> − <i>y</i>) = 6 × 4 = <b>24</b>. (Solving fully gives <i>x</i> = 5 and <i>y</i> = 1: 25 − 1 = 24.)</p>",
      trap: "Solving for <i>x</i> and <i>y</i> separately and slipping on arithmetic; adding and subtracting is faster." },
    /*r3*/
    { id: 'sat-sy-021', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "solve", facets: F,
      q: "<p>3<i>x</i> + <i>y</i> = 17</p><p><i>x</i> − <i>y</i> = 3</p><p>What is the value of <i>x</i> in the solution to the system above?</p>",
      options: ["2","−1","8","5"], answer: 3,
      sol: "<p>Add the equations to eliminate <i>y</i>: 4<i>x</i> = 20, so <i>x</i> = <b>5</b>. Then <i>y</i> = 2, and 3(5) + 2 = 17 checks. The value 2 is <i>y</i>, not <i>x</i>; 8 is 5 + 3 from misreading the second equation; −1 comes from subtracting instead of adding.</p>",
      trap: "Reporting y when the question asks for x." },
    { id: 'sat-sy-022', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "word problem", facets: F,
      q: "<p>A bakery sold muffins for &#36;3 each and scones for &#36;4 each. In one morning it sold 58 items and took in &#36;196. How many scones did it sell?</p>",
      options: ["22","36","28","24"], answer: 0,
      sol: "<p>Let <i>m</i> be muffins and <i>s</i> scones: <i>m</i> + <i>s</i> = 58 and 3<i>m</i> + 4<i>s</i> = 196. From the first, <i>m</i> = 58 − <i>s</i>, so 3(58 − <i>s</i>) + 4<i>s</i> = 196, which gives 174 + <i>s</i> = 196 and <i>s</i> = <b>22</b>. Check: 36 muffins give &#36;108, 22 scones give &#36;88, total &#36;196. The value 36 is the number of muffins.</p>",
      trap: "Answering with the number of muffins." },
    { id: 'sat-sy-023', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "parameter", facets: F,
      q: "<p>2<i>x</i> + <i>ay</i> = 9</p><p>6<i>x</i> + 12<i>y</i> = 20</p><p>In the system above, <i>a</i> is a constant. For which value of <i>a</i> does the system have no solution?</p>",
      options: ["3","4","12","6"], answer: 1,
      sol: "<p>For no solution the lines must be parallel but different. Multiplying the first equation by 3 gives 6<i>x</i> + 3<i>ay</i> = 27. Matching the <i>y</i>-coefficients, 3<i>a</i> = 12, so <i>a</i> = <b>4</b>. Then the right sides differ (27 versus 20), so the lines never meet. The value 3 is the multiplier, and 12 and 6 are numbers copied from the second equation.</p>",
      trap: "Matching a with a number from the other equation rather than scaling the whole equation." },
    { id: 'sat-sy-024', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "mixture", facets: F,
      q: "<p>A chemist mixes a 20% acid solution with a 50% acid solution to make 90 litres of a 40% acid solution. How many litres of the 50% solution does the chemist use?</p>",
      options: ["30","45","60","40"], answer: 2,
      sol: "<p>Let <i>x</i> be litres of the 50% solution and 90 − <i>x</i> litres of the 20% solution. Acid: 0.5<i>x</i> + 0.2(90 − <i>x</i>) = 0.4(90) = 36. So 0.3<i>x</i> + 18 = 36 and <i>x</i> = <b>60</b>. The value 30 is the amount of 20% solution, 45 would be an equal mix (giving 35%), and 40 is the target percentage, not a volume.</p>",
      trap: "Assuming equal amounts of the two solutions." },
    { id: 'sat-sy-025', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "intersection", facets: F,
      q: "<p>2<i>y</i> = 3<i>x</i> − 4</p><p><i>y</i> = <i>kx</i> − 8</p><p>In the system above, <i>k</i> is a constant. The solution to the system is (<i>x</i>, <i>y</i>), where <i>x</i> = 4. What is the value of <i>k</i>?</p>",
      options: ["12","−3","1/3","3"], answer: 3,
      sol: "<p>Put <i>x</i> = 4 in the first equation: 2<i>y</i> = 12 − 4 = 8, so <i>y</i> = 4. The solution (4, 4) must also satisfy the second equation: 4 = 4<i>k</i> − 8, so 4<i>k</i> = 12 and <i>k</i> = <b>3</b>. The value 12 is 4<i>k</i>, one step before the end; −3 comes from adding 8 on the wrong side; 1/3 comes from dividing 4 by 12.</p>",
      trap: "Stopping at 4k = 12." },
    { id: 'sat-sy-026', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "parameter", facets: F,
      q: "<p><i>kx</i> + 4<i>y</i> = 8</p><p>3<i>x</i> + (<i>k</i> + 1)<i>y</i> = 8</p><p>In the system above, <i>k</i> is a constant. For which value of <i>k</i> does the system have infinitely many solutions?</p>",
      options: ["3","−4","4","−3"], answer: 0,
      sol: "<p>Infinitely many solutions require the two equations to be multiples of each other: <i>k</i>/3 = 4/(<i>k</i> + 1) = 8/8. The last ratio is 1, so <i>k</i> = 3, and then 4/(<i>k</i> + 1) = 4/4 = 1 also holds. So <i>k</i> = <b>3</b>. The first two ratios alone give <i>k</i><sup>2</sup> + <i>k</i> − 12 = 0, so <i>k</i> = 3 or <i>k</i> = −4. But for <i>k</i> = −4 the coefficient ratio is −4/3 while the constants have ratio 1, so the lines are parallel and there is no solution. The values 4 and −3 are not roots at all.</p>",
      trap: "Accepting both roots of the coefficient condition without checking the constants." },
    { id: 'sat-sy-027', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: "solve", facets: F,
      q: "<p><i>x</i> + <i>y</i> = 24</p><p><i>x</i> − <i>y</i> = 8</p><p>If (<i>x</i>, <i>y</i>) is the solution to the system above, what is the value of <i>xy</i>?</p>", answer: 128, tol: 0, calc: ()=>{const x=16,y=8;return x*y},
      sol: "<p>Adding the equations gives 2<i>x</i> = 32, so <i>x</i> = 16, and then <i>y</i> = 8. The product is 16 × 8 = <b>128</b>.</p>",
      trap: "Giving x or y alone, or the sum 24." },
    { id: 'sat-sy-028', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "number problem", facets: F,
      q: "<p>The sum of two numbers is 30. Three times the larger number minus twice the smaller number is 55. What is the larger number?</p>", answer: 23, tol: 0, calc: ()=>{for(let L=15;L<=30;L++){const S=30-L;if(3*L-2*S===55)return L}},
      sol: "<p>Let the larger be <i>L</i> and the smaller <i>S</i>. Then <i>L</i> + <i>S</i> = 30 and 3<i>L</i> − 2<i>S</i> = 55. Double the first equation: 2<i>L</i> + 2<i>S</i> = 60. Add it to the second: 5<i>L</i> = 115, so <i>L</i> = <b>23</b> and <i>S</i> = 7. Check: 69 − 14 = 55.</p>",
      trap: "Reporting the smaller number, 7." },
    { id: 'sat-sy-029', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "word problem", facets: F,
      q: "<p>A museum charges one price for adults and a lower price for children. A group of 3 adults and 2 children pays &#36;41 in total. Another group of 2 adults and 5 children pays &#36;53. How many dollars would one adult ticket and one child ticket cost together?</p>", answer: 16, tol: 0, calc: ()=>{for(let a=1;a<40;a++)for(let c=1;c<40;c++)if(3*a+2*c===41&&2*a+5*c===53)return a+c},
      sol: "<p>Let an adult ticket cost <i>a</i> and a child ticket <i>c</i>: 3<i>a</i> + 2<i>c</i> = 41 and 2<i>a</i> + 5<i>c</i> = 53. Multiply the first by 5 and the second by 2: 15<i>a</i> + 10<i>c</i> = 205 and 4<i>a</i> + 10<i>c</i> = 106. Subtract: 11<i>a</i> = 99, so <i>a</i> = 9 and <i>c</i> = 7. Together they cost 9 + 7 = <b>16</b> dollars.</p>",
      trap: "Stopping after finding a = 9 and answering with only the adult price." },
  ],
}, ['sat-sy-g04', 'sat-sy-g05']);
