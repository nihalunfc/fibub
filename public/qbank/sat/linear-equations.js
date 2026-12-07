// SAT Math · Algebra · linear equations in one variable. All questions original (fibub).
import { int, nz, other, choose, shuffleOpts, fmt, frac, lin, term, v, usd, steps } from './_util.js';
const F = { section: 'math', domain: 'algebra' };
const X = v('x');

export default {
  topic: 'linear-equations',
  gens: [
    { id: 'sat-le-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'solve', facets: F, format: 'numeric',
      make(r) {
        const x = nz(r, -9, 12), a = int(r, 2, 9), c = other(r, -6, 8, [a, 0]), b = int(r, -15, 15), d = a * x + b - c * x;
        return { q: `<p>${lin(a, b)} = ${lin(c, d)}</p><p>What value of ${X} is the solution to the equation above?</p>`,
          answer: x, tol: 0, a, b, c, d,
          sol: steps(`Get the ${X} terms on one side: subtract ${lin(c, 0)} from both sides to get ${lin(a - c, b)} = ${fmt(d)}.`,
            `Move the number: ${lin(a - c, 0)} = ${fmt(d)} ${b < 0 ? '+ ' + fmt(-b) : '− ' + fmt(b)} = ${fmt(d - b)}.`,
            `Divide by ${fmt(a - c)}: ${X} = <b>${fmt(x)}</b>. Check: both sides give ${fmt(a * x + b)}.`),
          trap: 'Moving a term across the equals sign without changing its sign.' };
      },
      verify: (p) => (p.d - p.b) / (p.a - p.c) },
    { id: 'sat-le-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'expression value', facets: F, format: 'numeric',
      make(r) {
        const k = int(r, 2, 6), p = int(r, 1, 5), q = int(r, -9, 9), val = int(r, -8, 12), R = k * val;
        return { q: `<p>If ${lin(k * p, k * q)} = ${fmt(R)}, what is the value of ${lin(p, q)}?</p>`, answer: val, tol: 0, k, R,
          sol: steps(`Notice that ${lin(k * p, k * q)} is exactly ${k} times ${lin(p, q)}.`, `So ${k}(${lin(p, q)}) = ${fmt(R)}.`,
            `Divide both sides by ${k}: ${lin(p, q)} = <b>${fmt(val)}</b>. There is no need to find ${X} itself.`),
          trap: `Solving for ${X} and stopping there, when the question asks for an expression.` };
      },
      verify: (p) => p.R / p.k },
    { id: 'sat-le-g03', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'number of solutions', facets: F, format: 'single',
      make(r) {
        const a = int(r, 2, 6), b = int(r, 1, 6), k = int(r, 2, 4), kind = choose(r, ['none', 'many', 'one']);
        const lhs = `${k}(${lin(a, b)})`;
        const rhs = kind === 'many' ? lin(k * a, k * b) : kind === 'none' ? lin(k * a, k * b + nz(r, 1, 5)) : lin(k * a + nz(r, 1, 3), k * b);
        const right = { none: 'No solution', many: 'Infinitely many solutions', one: 'Exactly one solution' }[kind];
        const o = shuffleOpts(r, right, ['No solution', 'Infinitely many solutions', 'Exactly one solution', 'Exactly two solutions']);
        return { q: `<p>${lhs} = ${rhs}</p><p>How many solutions does the equation above have?</p>`, ...o,
          sol: steps(`Expand the left side: ${lhs} = ${lin(k * a, k * b)}.`,
            kind === 'many' ? `Both sides are the same expression, so every value of ${X} works: <b>infinitely many solutions</b>.`
              : kind === 'none' ? `Same ${X} term on both sides but different numbers. Subtracting ${lin(k * a, 0)} leaves a false statement like ${fmt(k * b)} = ${rhs.split(' ').pop()}: <b>no solution</b>.`
                : `The ${X} terms have different coefficients, so they do not cancel and you can solve for one value of ${X}: <b>exactly one solution</b>.`),
          trap: 'Deciding from the look of the equation before expanding the brackets.' };
      } },
    { id: 'sat-le-g04', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'fractions', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 2, 8), x = a * int(r, -6, 10), b = nz(r, -9, 9), c = x / a + b;
        return { q: `<p>${X}/${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${fmt(c)}</p><p>What is the solution to the equation above?</p>`, answer: x, tol: 0, a, b, c,
          sol: steps(`${b < 0 ? 'Add' : 'Subtract'} ${Math.abs(b)} on both sides: ${X}/${a} = ${fmt(c - b)}.`, `Multiply both sides by ${a}: ${X} = <b>${fmt(x)}</b>.`) };
      },
      verify: (p) => (p.c - p.b) * p.a },
    { id: 'sat-le-g05', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'word problem', facets: F, format: 'numeric',
      make(r) {
        const job = choose(r, [['A plumber', 'hour', 'hours of work'], ['A tutor', 'session', 'sessions'], ['A moving company', 'hour', 'hours'], ['A dog walker', 'walk', 'walks']]);
        const fee = int(r, 3, 12) * 5, rate = int(r, 4, 18) * 5, n = int(r, 2, 9), T = fee + rate * n;
        return { q: `<p>${job[0]} charges a one-time fee of ${usd(fee)} plus ${usd(rate)} per ${job[1]}. A customer's total bill was ${usd(T)}. How many ${job[2]} did the customer pay for?</p>`, answer: n, tol: 0, fee, rate, T,
          sol: steps(`Write the equation: ${fee} + ${rate}${v('n')} = ${T}, where ${v('n')} is the number of ${job[2]}.`, `Subtract the fee: ${rate}${v('n')} = ${T - fee}.`, `Divide by ${rate}: ${v('n')} = <b>${n}</b>.`),
          trap: 'Dividing the whole bill by the rate and forgetting the one-time fee.' };
      },
      verify: (p) => (p.T - p.fee) / p.rate },
    { id: 'sat-le-g06', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'no solution', facets: F, format: 'numeric',
      make(r) {
        const k = int(r, 2, 9), b = int(r, 1, 9), c = other(r, -9, 9, [b]);
        return { q: `<p>In the equation ${v('a')}${X} ${term(b)} = ${lin(k, c)}, ${v('a')} is a constant. If the equation has no solution, what is the value of ${v('a')}?</p>`, answer: k, tol: 0, k,
          sol: steps(`A linear equation has no solution when the ${X} terms cancel but the numbers do not match.`, `The ${X} terms cancel only if the coefficients are equal: ${v('a')} = ${k}.`, `Then the equation becomes ${fmt(b)} = ${fmt(c)}, which is false, so there is no solution. ${v('a')} = <b>${k}</b>.`),
          trap: 'Setting the constants equal instead of the coefficients (that gives infinitely many solutions, not none).' };
      },
      verify: (p) => p.k },
    { id: 'sat-le-g07', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'brackets', facets: F, format: 'numeric',
      make(r) {
        const x = nz(r, -8, 10), a = int(r, 2, 5), b = nz(r, -6, 6), c = int(r, 2, 4), d = nz(r, -6, 6), e = other(r, -4, 7, [a - c, 0]);
        // a(x + b) - c(x + d) = e x + f
        const f = a * (x + b) - c * (x + d) - e * x;
        return { q: `<p>${a}(${lin(1, b)}) − ${c}(${lin(1, d)}) = ${lin(e, f)}</p><p>What value of ${X} satisfies the equation?</p>`, answer: x, tol: 0, a, b, c, d, e, f,
          sol: steps(`Expand, taking care with the minus sign in front of ${c}: ${lin(a, a * b)} ${term(-c, 'x')} ${term(-c * d)} = ${lin(e, f)}.`, `Collect: ${lin(a - c, a * b - c * d)} = ${lin(e, f)}.`, `So ${lin(a - c - e, 0)} = ${fmt(f - a * b + c * d)}, and ${X} = <b>${fmt(x)}</b>.`),
          trap: `Multiplying only the first term in the second bracket by −${c}.` };
      },
      verify: (p) => (p.f - p.a * p.b + p.c * p.d) / (p.a - p.c - p.e) },
    { id: 'sat-le-g08', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'solve for a variable', facets: F, format: 'single',
      make(r) {
        const s = choose(r, [
          ['P = 2l + 2w', 'w', '(P − 2l)/2', ['P − 2l', '(P − l)/2', '2(P − l)'], 'the perimeter of a rectangle'],
          ['A = (1/2)bh', 'h', '2A/b', ['A/(2b)', '2Ab', 'b/(2A)'], 'the area of a triangle'],
          ['C = 5(F − 32)/9', 'F', '9C/5 + 32', ['5C/9 + 32', '9(C − 32)/5', '9C/5 − 32'], 'Celsius from Fahrenheit'],
          ['d = rt', 't', 'd/r', ['dr', 'r/d', 'd − r'], 'distance, rate and time'],
          ['V = πr²h', 'h', 'V/(πr²)', ['Vπr²', 'πr²/V', 'V − πr²'], 'the volume of a cylinder'],
          ['y = mx + b', 'x', '(y − b)/m', ['(y + b)/m', 'y/m − b', 'm(y − b)'], 'a line'],
          ['I = Prt', 'r', 'I/(Pt)', ['IPt', 'Pt/I', 'I − Pt'], 'simple interest'],
        ]);
        const o = shuffleOpts(r, s[2], s[3]);
        return { q: `<p>The formula ${s[0]} gives ${s[4]}. Which of the following expresses ${v(s[1])} in terms of the other variables?</p>`, ...o,
          sol: `<p>Undo what is done to ${v(s[1])}, in reverse order, doing the same thing to both sides. The result is ${v(s[1])} = <b>${s[2]}</b>. Check by putting simple numbers into the original formula.</p>`,
          trap: 'Undoing the steps in the wrong order (for example dividing before subtracting).' };
      } },
  ],
  items: [
    { id: 'sat-le-001', type: 'mcq', marks: 1, level: 1, exams: ['sat'], sub: 'translate', facets: F,
      q: '<p>Seven more than three times a number <i>n</i> is 40. Which equation represents this situation?</p>',
      options: ['3<i>n</i> + 7 = 40', '3(<i>n</i> + 7) = 40', '7<i>n</i> + 3 = 40', '3<i>n</i> = 40 + 7'], answer: 0,
      sol: '<p>"Three times a number" is 3<i>n</i>; "seven more than" that adds 7: 3<i>n</i> + 7 = 40. Brackets would mean the 7 is added before multiplying, which the words do not say.</p>' },
    { id: 'sat-le-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'interpret', facets: F,
      q: '<p>A phone plan costs <i>C</i> dollars for a month in which <i>g</i> gigabytes of data are used, where <i>C</i> = 4.5<i>g</i> + 30. What is the best interpretation of 30 in this context?</p>',
      options: ['The monthly cost before any data is used', 'The cost of each gigabyte of data', 'The number of gigabytes included each month', 'The total cost for 4.5 gigabytes'], answer: 0,
      sol: '<p>Put <i>g</i> = 0: <i>C</i> = 30. So 30 dollars is what the month costs with no data used, the fixed part of the bill. The 4.5 is the cost per gigabyte.</p>' },
    { id: 'sat-le-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'decimals', facets: F,
      q: '<p>0.25<i>x</i> + 1.5 = 0.75<i>x</i> − 2.5</p><p>What is the value of <i>x</i>?</p>', answer: 8, tol: 0,
      sol: '<p>Multiply every term by 4 to clear decimals: <i>x</i> + 6 = 3<i>x</i> − 10. Then 16 = 2<i>x</i>, so <i>x</i> = <b>8</b>.</p>' },
    { id: 'sat-le-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'number of solutions', facets: F,
      q: '<p>In the equation 6(<i>x</i> − <i>k</i>) = 6<i>x</i> − 18, <i>k</i> is a constant. For which value of <i>k</i> does the equation have infinitely many solutions?</p>',
      options: ['3', '−3', '18', '6'], answer: 0,
      sol: '<p>Expand: 6<i>x</i> − 6<i>k</i> = 6<i>x</i> − 18. The sides are identical when 6<i>k</i> = 18, so <i>k</i> = <b>3</b>. Any other <i>k</i> gives no solution.</p>' },
    { id: 'sat-le-005', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'word problem', facets: F,
      q: '<p>A school spent &#36;1,680 on new chairs and tables. Each table cost &#36;90 and each chair cost &#36;30. The school bought 4 times as many chairs as tables. How many tables did it buy?</p>', answer: 8, tol: 0,
      sol: '<p>Let <i>t</i> be the number of tables, so there are 4<i>t</i> chairs. Cost: 90<i>t</i> + 30(4<i>t</i>) = 1,680, so 210<i>t</i> = 1,680 and <i>t</i> = <b>8</b>. Check: 8 tables (&#36;720) and 32 chairs (&#36;960) make &#36;1,680.</p>',
      trap: 'Letting t stand for chairs and answering with the number of chairs (32).' },
    { id: 'sat-le-006', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'translate', facets: F,
      q: '<p>A café owner pays a flat &#36;36 delivery fee and &#36;4.50 for each loaf of bread. The total for one order was &#36;112.50. Which equation can be used to find <i>n</i>, the number of loaves in the order?</p>',
      options: ['4.5(<i>n</i> + 36) = 112.5', '36<i>n</i> + 4.5 = 112.5', '4.5<i>n</i> + 36 = 112.5', '4.5<i>n</i> − 36 = 112.5'], answer: 2,
      sol: '<p>The loaves cost 4.5 dollars each, so <i>n</i> loaves cost 4.5<i>n</i>. The delivery fee is added once: 4.5<i>n</i> + 36 = 112.5. Brackets would multiply the fee by 4.5; swapping the numbers charges the fee per loaf; subtracting the fee ignores that it is part of the bill. (Solving gives <i>n</i> = 17.)</p>' },
    { id: 'sat-le-007', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'brackets', facets: F,
      q: '<p>3(2<i>x</i> − 5) = 2(<i>x</i> + 7) + 3</p><p>What value of <i>x</i> satisfies the equation above?</p>', answer: 8, tol: 0, calc: () => (17 + 15) / 4,
      sol: '<p>Expand both sides: 6<i>x</i> − 15 = 2<i>x</i> + 14 + 3 = 2<i>x</i> + 17. Subtract 2<i>x</i>: 4<i>x</i> − 15 = 17. Add 15: 4<i>x</i> = 32, so <i>x</i> = <b>8</b>. Check: both sides equal 33.</p>',
      trap: 'Forgetting to multiply the −5 and the +7 by the number outside the brackets.' },
    { id: 'sat-le-008', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'fractions in context', facets: F,
      q: '<p>On Saturday Maya read 1/3 of a novel, and on Sunday she read 1/4 of it. She still has 70 pages left. How many pages are in the novel?</p>',
      options: ['120', '168', '98', '210'], answer: 1,
      sol: '<p>Let the novel have <i>p</i> pages. She has read 1/3 + 1/4 = 7/12 of it, so 5/12 remains: (5/12)<i>p</i> = 70, giving <i>p</i> = 70 × 12/5 = <b>168</b>. The value 120 comes from treating 70 as 7/12 of the book, and 98 is the number of pages she has already read (7/12 × 168), not the length. 210 multiplies 70 by 3 and ignores Sunday.</p>',
      trap: 'Answering with the pages read (98) instead of the pages in the whole book.' },
    { id: 'sat-le-009', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'infinitely many solutions', facets: F,
      q: '<p>In the equation <i>a</i>(<i>x</i> + 3) = 4<i>x</i> + <i>b</i>, <i>a</i> and <i>b</i> are constants. The equation has infinitely many solutions. What is the value of <i>a</i> + <i>b</i>?</p>',
      options: ['12', '4', '8', '16'], answer: 3,
      sol: '<p>Expanding gives <i>ax</i> + 3<i>a</i> = 4<i>x</i> + <i>b</i>. For the two sides to match for every <i>x</i>, the <i>x</i>-coefficients must be equal (<i>a</i> = 4) and the constants must be equal (3<i>a</i> = <i>b</i>, so <i>b</i> = 12). Then <i>a</i> + <i>b</i> = <b>16</b>. The values 4 and 12 are only one of the two constants, and 8 is not what either condition gives.</p>' },
    { id: 'sat-le-010', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'find a constant', facets: F,
      q: '<p>If <i>x</i> = −3 is the solution to 2(<i>x</i> + <i>k</i>) − 3 = 4<i>x</i> + 7, where <i>k</i> is a constant, what is the value of <i>k</i>?</p>',
      options: ['2', '−2', '7', '5'], answer: 0,
      sol: '<p>Substitute <i>x</i> = −3: 2(−3 + <i>k</i>) − 3 = −12 + 7 = −5. The left side is 2<i>k</i> − 6 − 3 = 2<i>k</i> − 9, so 2<i>k</i> − 9 = −5 and <i>k</i> = <b>2</b>. A sign slip when moving the 9 gives −2; the other options come from stopping early.</p>' },
    { id: 'sat-le-011', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'fractions', facets: F,
      q: '<p>(2<i>x</i> − 1)/3 − (<i>x</i> + 2)/4 = (<i>x</i> − 5)/6 + 1</p><p>What is the solution to the equation above?</p>',
      options: ['2', '12', '4', '−4'], answer: 2,
      sol: '<p>Multiply every term by the common denominator 12: 4(2<i>x</i> − 1) − 3(<i>x</i> + 2) = 2(<i>x</i> − 5) + 12. Expand: 8<i>x</i> − 4 − 3<i>x</i> − 6 = 2<i>x</i> − 10 + 12, so 5<i>x</i> − 10 = 2<i>x</i> + 2. Then 3<i>x</i> = 12 and <i>x</i> = <b>4</b>. The most common error is forgetting to multiply the lone "+ 1" by 12 (that leads to <i>x</i> = 2) or not distributing the minus sign over (<i>x</i> + 2).</p>',
      trap: 'Not multiplying the whole-number term by the common denominator.' },
    { id: 'sat-le-012', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'rates', facets: F,
      q: '<p>A hiker walks from a trailhead to a lookout at 4 kilometres per hour and returns by the same path at 6 kilometres per hour. The round trip takes 5 hours of walking in total. How many kilometres is the lookout from the trailhead?</p>', answer: 12, tol: 0, calc: () => 5 * 12 / 5,
      sol: '<p>Let <i>d</i> be the one-way distance. Time = distance/speed, so <i>d</i>/4 + <i>d</i>/6 = 5. Multiply by 12: 3<i>d</i> + 2<i>d</i> = 60, so <i>d</i> = <b>12</b> km. Check: 12/4 = 3 hours and 12/6 = 2 hours, total 5.</p>',
      trap: 'Averaging the speeds to 5 km/h and getting 12.5 km.' },
    { id: 'sat-le-013', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'two plans', facets: F,
      q: '<p>A company offers sales reps Plan A: &#36;450 a month plus 9% of the rep\'s sales, or Plan B: &#36;1,050 a month plus 6% of sales. At the sales amount where the two plans pay the same, how many dollars does each plan pay in a month?</p>', answer: 2250, tol: 0, calc: () => 450 + 0.09 * ((1050 - 450) / 0.03),
      sol: '<p>Let <i>s</i> be monthly sales. Set the pay equal: 450 + 0.09<i>s</i> = 1,050 + 0.06<i>s</i>. Then 0.03<i>s</i> = 600, so <i>s</i> = 20,000. Plan A pays 450 + 0.09(20,000) = 450 + 1,800 = <b>2,250</b>. Plan B pays 1,050 + 1,200 = 2,250, which confirms it. The question asks for the pay, not the sales amount 20,000.</p>',
      trap: 'Giving the break-even sales amount (20,000) instead of the pay.' },
  ],
};
