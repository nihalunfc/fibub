// SAT Math · Advanced math · quadratic equations and parabolas. Original (fibub).
import { int, nz, choose, shuffleOpts, fmt, quad, v, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'advanced' };
const X = v('x');

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'quadratics',
  gens: [
    { id: 'sat-qd-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'solve by factoring', facets: F, format: 'numeric',
      make(r) {
        const p = int(r, -9, 9), q = int(r, -9, 9), ask = choose(r, ['larger', 'smaller', 'sum', 'product']);
        const B = -(p + q), C = p * q;
        const ans = ask === 'larger' ? Math.max(p, q) : ask === 'smaller' ? Math.min(p, q) : ask === 'sum' ? p + q : p * q;
        if (p === q && (ask === 'larger' || ask === 'smaller')) return this.make(r);
        return { q: `<p>${quad(1, B, C)} = 0</p><p>What is the ${ask === 'sum' ? 'sum of the solutions' : ask === 'product' ? 'product of the solutions' : ask + ' solution'} of the equation above?</p>`, answer: ans, tol: 0, B, C, ask,
          sol: steps(`Find two numbers that multiply to ${fmt(C)} and add to ${fmt(B)}: ${fmt(-p)} and ${fmt(-q)}.`, `So (${X} ${p < 0 ? '+' : '−'} ${Math.abs(p)})(${X} ${q < 0 ? '+' : '−'} ${Math.abs(q)}) = 0, giving ${X} = ${fmt(p)} or ${X} = ${fmt(q)}.`, `The answer is <b>${fmt(ans)}</b>.${ask === 'sum' || ask === 'product' ? ` Shortcut: for ${X}<sup>2</sup> + ${v('b')}${X} + ${v('c')} = 0, the sum of solutions is −${v('b')} and the product is ${v('c')}.` : ''}`) };
      },
      verify: (p) => { const d = Math.sqrt(p.B * p.B - 4 * p.C), a = (-p.B + d) / 2, b = (-p.B - d) / 2; return { larger: a, smaller: b, sum: a + b, product: a * b }[p.ask]; } },
    { id: 'sat-qd-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'vertex', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, -3, 3), h = int(r, -6, 6), k = int(r, -10, 10), ask = choose(r, ['h', 'k']);
        const B = -2 * a * h, C = a * h * h + k;
        return { q: `<p>The graph of ${v('y')} = ${quad(a, B, C)} in the ${v('xy')}-plane is a parabola with vertex (${v('h')}, ${v('k')}). What is the value of ${v(ask)}?</p>`, answer: ask === 'h' ? h : k, tol: 0, a, B, C, ask,
          sol: steps(`The vertex is at ${X} = −${v('b')}/(2${v('a')}) = −(${fmt(B)})/(2 × ${fmt(a)}) = ${fmt(h)}.`, `Put it back in: ${v('y')} = ${fmt(a)}(${fmt(h)})<sup>2</sup> ${B * h < 0 ? '−' : '+'} ${fmt(Math.abs(B * h))} + ${fmt(C)} = ${fmt(k)}.`, `So ${v(ask)} = <b>${fmt(ask === 'h' ? h : k)}</b>.`) };
      },
      verify: (p) => { const h = -p.B / (2 * p.a); return p.ask === 'h' ? h : p.a * h * h + p.B * h + p.C; } },
    { id: 'sat-qd-g03', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'discriminant', facets: F, format: 'single',
      make(r) {
        const a = nz(r, -4, 4), b = int(r, -10, 10), kind = choose(r, [0, 1, 2]);
        let c;
        if (kind === 1 && b % 2 === 0 && (b * b / 4) % a === 0) c = b * b / (4 * a);
        else if (kind === 0) c = Math.floor(b * b / (4 * a)) + (a > 0 ? int(r, 1, 6) : -int(r, 1, 6));
        else c = Math.floor(b * b / (4 * a)) - (a > 0 ? int(r, 1, 6) : -int(r, 1, 6));
        const D = b * b - 4 * a * c, n = D > 0 ? 2 : D === 0 ? 1 : 0;
        const right = ['No real solutions', 'Exactly one real solution', 'Exactly two real solutions'][n];
        const o = shuffleOpts(r, right, ['No real solutions', 'Exactly one real solution', 'Exactly two real solutions', 'Infinitely many real solutions']);
        return { q: `<p>How many distinct real solutions does the equation ${quad(a, b, c)} = 0 have?</p>`, ...o,
          sol: steps(`Use the discriminant ${v('b')}<sup>2</sup> − 4${v('a')}${v('c')} = (${fmt(b)})<sup>2</sup> − 4(${fmt(a)})(${fmt(c)}) = ${fmt(D)}.`, `Positive means two solutions, zero means one, negative means none.`, `${fmt(D)} is ${D > 0 ? 'positive' : D === 0 ? 'zero' : 'negative'}: <b>${right.toLowerCase()}</b>.`) };
      } },
    { id: 'sat-qd-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'one solution', facets: F, format: 'numeric',
      make(r) {
        const h = nz(r, -9, 9), b = 2 * h;
        return { q: `<p>In the equation ${X}<sup>2</sup> ${b < 0 ? '−' : '+'} ${Math.abs(b)}${X} + ${v('c')} = 0, ${v('c')} is a constant. If the equation has exactly one real solution, what is the value of ${v('c')}?</p>`, answer: h * h, tol: 0, b,
          sol: steps(`Exactly one solution means the discriminant is zero: ${fmt(b)}<sup>2</sup> − 4(1)${v('c')} = 0.`, `${fmt(b * b)} = 4${v('c')}, so ${v('c')} = <b>${h * h}</b>.`, `Then the equation is (${X} ${h < 0 ? '−' : '+'} ${Math.abs(h)})<sup>2</sup> = 0, a perfect square.`) };
      },
      verify: (p) => (p.b * p.b) / 4 },
    { id: 'sat-qd-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'projectile', facets: F, format: 'numeric',
      make(r) {
        const t = choose(r, [1, 1.5, 2, 2.5, 3, 3.5, 4]), h0 = int(r, 0, 20) * 5, v0 = 32 * t, hmax = h0 + 16 * t * t;
        const ask = choose(r, ['max', 'time']);
        return { q: `<p>A ball is thrown upward. Its height ${v('h')}, in feet, ${v('t')} seconds later is ${v('h')} = −16${v('t')}<sup>2</sup> + ${v0}${v('t')}${h0 ? ' + ' + h0 : ''}. ${ask === 'max' ? 'What is the greatest height, in feet, the ball reaches?' : 'How many seconds after the throw does the ball reach its greatest height?'}</p>`, answer: ask === 'max' ? hmax : t, tol: 0, v0, h0, ask,
          sol: steps(`The top of the parabola is at ${v('t')} = −${v('b')}/(2${v('a')}) = −${v0}/(2 × −16) = ${fmt(t)} s.`, `Height then: −16(${fmt(t)})<sup>2</sup> + ${v0}(${fmt(t)})${h0 ? ' + ' + h0 : ''} = ${fmt(hmax)} feet.`, `Answer: <b>${fmt(ask === 'max' ? hmax : t)}</b>.`) };
      },
      verify: (p) => { const t = p.v0 / 32; return p.ask === 'max' ? -16 * t * t + p.v0 * t + p.h0 : t; } },
    { id: 'sat-qd-g06', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'quadratic formula', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 1, 3), b = int(r, -12, 12), c = -int(r, 1, 20);
        const D = b * b - 4 * a * c, x = (-b + Math.sqrt(D)) / (2 * a);
        return { q: `<p>What is the positive solution to ${quad(a, b, c)} = 0? Round to the nearest hundredth.</p>`, answer: Math.round(x * 100) / 100, tol: 0.01, a, b, c,
          sol: steps(`Use ${X} = (−${v('b')} ± √(${v('b')}<sup>2</sup> − 4${v('a')}${v('c')}))/(2${v('a')}).`, `Discriminant: (${fmt(b)})<sup>2</sup> − 4(${a})(${fmt(c)}) = ${D}.`, `${X} = (${fmt(-b)} + √${D})/${2 * a} ≈ <b>${fmt(Math.round(x * 100) / 100)}</b>. (The other solution is negative.) In Desmos, graph ${v('y')} = ${quad(a, b, c)} and click where it crosses the ${X}-axis.`) };
      },
      verify: (p) => Math.round(((-p.b + Math.sqrt(p.b * p.b - 4 * p.a * p.c)) / (2 * p.a)) * 100) / 100 },
  ],
  items: [
    { id: 'sat-qd-001', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'forms', facets: F,
      q: '<p>Which form of the function <i>f</i>(<i>x</i>) = <i>x</i><sup>2</sup> − 6<i>x</i> + 5 shows the <i>x</i>-intercepts of its graph as constants or coefficients?</p>',
      options: ['<i>f</i>(<i>x</i>) = (<i>x</i> − 1)(<i>x</i> − 5)', '<i>f</i>(<i>x</i>) = (<i>x</i> − 3)<sup>2</sup> − 4', '<i>f</i>(<i>x</i>) = <i>x</i>(<i>x</i> − 6) + 5', '<i>f</i>(<i>x</i>) = <i>x</i><sup>2</sup> − 6<i>x</i> + 5'], answer: 0,
      sol: '<p>Factored form shows the zeros: <i>x</i> = 1 and <i>x</i> = 5. Vertex form, (<i>x</i> − 3)<sup>2</sup> − 4, shows the vertex (3, −4) instead. Standard form shows the <i>y</i>-intercept, 5.</p>' },
    { id: 'sat-qd-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'graph', facets: F,
      q: '<p>The parabola <i>y</i> = <i>a</i>(<i>x</i> − 2)<sup>2</sup> + <i>k</i> opens downward and has no <i>x</i>-intercepts. Which must be true?</p>',
      options: ['<i>a</i> &lt; 0 and <i>k</i> &lt; 0', '<i>a</i> &lt; 0 and <i>k</i> &gt; 0', '<i>a</i> &gt; 0 and <i>k</i> &lt; 0', '<i>a</i> &gt; 0 and <i>k</i> &gt; 0'], answer: 0,
      sol: '<p>Opens downward means <i>a</i> &lt; 0, so the vertex (2, <i>k</i>) is the highest point. For the graph never to reach the <i>x</i>-axis, that highest point must be below it: <i>k</i> &lt; 0.</p>' },
    { id: 'sat-qd-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'solve by factoring', facets: F,
      q: '<p>What are the solutions to <i>x</i><sup>2</sup> − 5<i>x</i> − 14 = 0?</p>',
      options: ['<i>x</i> = −7 and <i>x</i> = 2', '<i>x</i> = 7 and <i>x</i> = 2', '<i>x</i> = 7 and <i>x</i> = −2', '<i>x</i> = −7 and <i>x</i> = −2'], answer: 2,
      sol: '<p>Find two numbers that multiply to −14 and add to −5: −7 and 2. So (<i>x</i> − 7)(<i>x</i> + 2) = 0 and <i>x</i> = <b>7</b> or <i>x</i> = <b>−2</b>. The roots have the opposite sign to the numbers in the brackets; the other options mix up those signs.</p>' },
    { id: 'sat-qd-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'minimum value', facets: F,
      q: '<p>What is the minimum value of the function <i>f</i>(<i>x</i>) = <i>x</i><sup>2</sup> − 8<i>x</i> + 3?</p>', answer: -13, tol: 0, calc: () => 16 - 32 + 3,
      sol: '<p>The vertex is at <i>x</i> = 8/2 = 4. <i>f</i>(4) = 16 − 32 + 3 = <b>−13</b>. Or complete the square: (<i>x</i> − 4)<sup>2</sup> − 13.</p>',
      trap: 'Giving the x-coordinate of the vertex (4) as the minimum value.' },
    { id: 'sat-qd-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'projectile', facets: F,
      q: '<p>A ball is thrown upward from a balcony. Its height, in feet, <i>t</i> seconds after the throw is <i>h</i>(<i>t</i>) = −16<i>t</i><sup>2</sup> + 48<i>t</i> + 5. What is the greatest height the ball reaches?</p>',
      options: ['36 feet', '41 feet', '77 feet', '5 feet'], answer: 1,
      sol: '<p>The maximum is at the vertex, <i>t</i> = −48/(2 × −16) = 1.5 seconds. <i>h</i>(1.5) = −16(2.25) + 72 + 5 = −36 + 72 + 5 = <b>41</b> feet. The 36 is only the squared term, 77 forgets the squared term, and 5 is the starting height.</p>',
      trap: 'Giving the time of the maximum or the starting height.' },
    { id: 'sat-qd-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'discriminant', facets: F,
      q: '<p>The equation 3<i>x</i><sup>2</sup> − 6<i>x</i> + <i>k</i> = 0 has exactly one real solution. What is the value of <i>k</i>?</p>',
      options: ['6', '12', '−3', '3'], answer: 3,
      sol: '<p>One real solution means the discriminant <i>b</i><sup>2</sup> − 4<i>ac</i> is zero: 36 − 4(3)<i>k</i> = 0, so 12<i>k</i> = 36 and <i>k</i> = <b>3</b>. Check: 3<i>x</i><sup>2</sup> − 6<i>x</i> + 3 = 3(<i>x</i> − 1)<sup>2</sup>.</p>' },
    { id: 'sat-qd-007', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'area', facets: F,
      q: '<p>The length of a rectangular garden is 4 metres more than twice its width. The garden\'s area is 126 square metres. What is the width of the garden, in metres?</p>', answer: 7, tol: 0, calc: () => (-2 + Math.sqrt(4 + 4 * 63)) / 2,
      sol: '<p>Let the width be <i>w</i>. Then <i>w</i>(2<i>w</i> + 4) = 126, so 2<i>w</i><sup>2</sup> + 4<i>w</i> − 126 = 0, or <i>w</i><sup>2</sup> + 2<i>w</i> − 63 = 0. This factors as (<i>w</i> + 9)(<i>w</i> − 7) = 0. A width cannot be negative, so <i>w</i> = <b>7</b> m (the length is 18 m, and 7 × 18 = 126).</p>',
      trap: 'Giving the length (18) or keeping the negative root.' },
    { id: 'sat-qd-008', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'vertex form', facets: F,
      q: '<p>Which of the following is equivalent to 2<i>x</i><sup>2</sup> − 12<i>x</i> + 22?</p>',
      options: ['2(<i>x</i> − 3)<sup>2</sup> + 4', '2(<i>x</i> − 6)<sup>2</sup> + 22', '2(<i>x</i> + 3)<sup>2</sup> + 4', '2(<i>x</i> − 3)<sup>2</sup> + 22'], answer: 0,
      sol: '<p>Factor 2 from the first two terms: 2(<i>x</i><sup>2</sup> − 6<i>x</i>) + 22. Complete the square: <i>x</i><sup>2</sup> − 6<i>x</i> = (<i>x</i> − 3)<sup>2</sup> − 9. Then 2[(<i>x</i> − 3)<sup>2</sup> − 9] + 22 = 2(<i>x</i> − 3)<sup>2</sup> − 18 + 22 = <b>2(<i>x</i> − 3)<sup>2</sup> + 4</b>. The last option forgets to subtract the 18.</p>' },
    { id: 'sat-qd-009', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'sum and difference of roots', facets: F,
      q: '<p>The equation <i>x</i><sup>2</sup> − 6<i>x</i> + <i>c</i> = 0 has two real solutions that differ by 4. What is the value of <i>c</i>?</p>', answer: 5, tol: 0, calc: () => ((6 + 4) / 2) * ((6 - 4) / 2),
      sol: '<p>The two solutions add to 6 (the opposite of the <i>x</i>-coefficient) and differ by 4, so they are 5 and 1. Their product is <i>c</i> = 5 × 1 = <b>5</b>. Check: <i>x</i><sup>2</sup> − 6<i>x</i> + 5 = (<i>x</i> − 1)(<i>x</i> − 5).</p>',
      trap: 'Using 4 as one of the roots.' },
    { id: 'sat-qd-010', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: 'tangent line', facets: F,
      q: '<p>In the <i>xy</i>-plane, the line <i>y</i> = 2<i>x</i> + <i>k</i> touches the parabola <i>y</i> = <i>x</i><sup>2</sup> − 4<i>x</i> + 1 at exactly one point. What is the value of <i>k</i>?</p>',
      options: ['8', '−10', '−8', '4'], answer: 2,
      sol: '<p>Set the expressions equal: <i>x</i><sup>2</sup> − 4<i>x</i> + 1 = 2<i>x</i> + <i>k</i>, so <i>x</i><sup>2</sup> − 6<i>x</i> + (1 − <i>k</i>) = 0. Exactly one intersection means the discriminant is 0: 36 − 4(1 − <i>k</i>) = 0, so 4<i>k</i> = −32 and <i>k</i> = <b>−8</b>. Check: <i>x</i><sup>2</sup> − 6<i>x</i> + 9 = (<i>x</i> − 3)<sup>2</sup>, touching at <i>x</i> = 3.</p>',
      trap: 'Sign slip with 1 − k.' },
  ],
}, ['sat-qd-g01', 'sat-qd-g02']);
