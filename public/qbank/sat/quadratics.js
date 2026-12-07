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
    { id: 'sat-qd-011', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "write an equation", facets: F,
      q: "<p>Which quadratic equation has the solutions <i>x</i> = −3 and <i>x</i> = 5?</p>",
      options: ["<i>x</i>² + 2<i>x</i> − 15 = 0","<i>x</i>² − 2<i>x</i> − 15 = 0","<i>x</i>² − 2<i>x</i> + 15 = 0","<i>x</i>² − 8<i>x</i> − 15 = 0"], answer: 1,
      sol: "<p>A quadratic with solutions −3 and 5 has factors (<i>x</i> + 3) and (<i>x</i> − 5): (<i>x</i> + 3)(<i>x</i> − 5) = <i>x</i>² − 5<i>x</i> + 3<i>x</i> − 15 = <b><i>x</i>² − 2<i>x</i> − 15</b>. Check: the sum of solutions is 2 (which matches −(−2)) and the product is −15. The option with +2<i>x</i> has solutions 3 and −5 instead.</p>",
      trap: "Using the solutions with the wrong signs in the factors." },
    { id: 'sat-qd-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "vertex form", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = −2(<i>x</i> − 3)² + 8. Which of the following statements about the graph of <i>f</i> in the <i>xy</i>-plane is true?</p>",
      options: ["It has its vertex at (−3, 8).","It opens upward.","It crosses the <i>y</i>-axis at 8.","It has <i>x</i>-intercepts at 1 and 5."], answer: 3,
      sol: "<p>Set <i>f</i>(<i>x</i>) = 0: −2(<i>x</i> − 3)² = −8, so (<i>x</i> − 3)² = 4 and <i>x</i> = 3 ± 2, which gives 1 and 5. The vertex is (3, 8), not (−3, 8). The coefficient −2 is negative, so the graph opens downward. At <i>x</i> = 0, <i>f</i>(0) = −2(9) + 8 = −10, so the <i>y</i>-intercept is −10, not 8 (8 is the maximum value).</p>",
      trap: "Confusing the maximum value with the <i>y</i>-intercept." },
    { id: 'sat-qd-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "discriminant", facets: F,
      q: "<p>How many real solutions does the equation 2<i>x</i>² − 3<i>x</i> + 5 = 0 have?</p>",
      options: ["One","Zero","Two","Three"], answer: 1,
      sol: "<p>Compute the discriminant <i>b</i>² − 4<i>ac</i> = (−3)² − 4(2)(5) = 9 − 40 = −31. It is negative, so the equation has <b>no real solutions</b>. (The parabola opens upward with its lowest point above the <i>x</i>-axis.) A quadratic can never have three solutions.</p>",
      trap: "Ignoring the sign of the discriminant." },
    { id: 'sat-qd-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "maximise area", facets: F,
      q: "<p>A farmer has 40 metres of fencing to make a rectangular pen. One side of the pen is a long barn wall, so fencing is needed only for the other three sides. What is the greatest possible area of the pen, in square metres?</p>",
      options: ["100","400","200","150"], answer: 2,
      sol: "<p>Let the two sides perpendicular to the wall be <i>w</i> metres. The side parallel to the wall is 40 − 2<i>w</i>, so the area is <i>A</i> = <i>w</i>(40 − 2<i>w</i>) = −2<i>w</i>² + 40<i>w</i>. The vertex is at <i>w</i> = 40/4 = 10, where <i>A</i> = 10(20) = <b>200</b>. The value 100 would come from using a pen with all four sides fenced (a 10 by 10 square), and 400 forgets that the sides are 10, 10 and 20.</p>",
      trap: "Fencing all four sides (a square of area 100)." },
    { id: 'sat-qd-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "from intercepts", facets: F,
      q: "<p>A quadratic function <i>f</i> has <i>f</i>(1) = 0 and <i>f</i>(3) = 0, and its graph passes through (0, 6). What is the minimum value of <i>f</i>?</p>",
      options: ["2","−6","6","−2"], answer: 3,
      sol: "<p>Write <i>f</i>(<i>x</i>) = <i>a</i>(<i>x</i> − 1)(<i>x</i> − 3). At <i>x</i> = 0: <i>a</i>(−1)(−3) = 3<i>a</i> = 6, so <i>a</i> = 2. The axis of symmetry is halfway between the zeros, at <i>x</i> = 2, where <i>f</i>(2) = 2(1)(−1) = <b>−2</b>. Since <i>a</i> is positive the parabola opens upward, so this is the minimum. The value 6 is the <i>y</i>-intercept, not the minimum.</p>",
      trap: "Giving the <i>y</i>-intercept or an <i>x</i>-value instead of the minimum value." },
    { id: 'sat-qd-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "counting integer solutions", facets: F,
      q: "<p>The equation <i>x</i>² + <i>bx</i> + 12 = 0 has two integer solutions, and <i>b</i> is a positive integer. How many different values of <i>b</i> are possible?</p>",
      options: ["3","6","2","4"], answer: 0,
      sol: "<p>If the integer solutions are <i>p</i> and <i>q</i>, then <i>pq</i> = 12 and <i>p</i> + <i>q</i> = −<i>b</i>. Because <i>b</i> is positive, <i>p</i> + <i>q</i> is negative, so both solutions are negative (their product is positive, so they have the same sign). The negative pairs with product 12 are (−1, −12), (−2, −6) and (−3, −4), with sums −13, −8 and −7. That gives <i>b</i> = 13, 8 and 7: <b>3</b> values. Allowing positive pairs as well would give 6, but those make <i>b</i> negative.</p>",
      trap: "Counting the positive factor pairs too, which would make <i>b</i> negative." },
    { id: 'sat-qd-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "projectile", facets: F,
      q: "<p>A stone is thrown from the edge of a cliff. Its height above the ground, in feet, <i>t</i> seconds after the throw is <i>h</i> = −16<i>t</i>² + 64<i>t</i> + 80. How many seconds after the throw does the stone hit the ground?</p>", answer: 5, tol: 0, calc: ()=>5,
      sol: "<p>The stone hits the ground when <i>h</i> = 0: −16<i>t</i>² + 64<i>t</i> + 80 = 0. Divide by −16: <i>t</i>² − 4<i>t</i> − 5 = 0, which factors as (<i>t</i> − 5)(<i>t</i> + 1) = 0. The solutions are <i>t</i> = 5 and <i>t</i> = −1, and only the positive time makes sense: <b>5</b> seconds.</p>",
      trap: "Choosing the negative root, or the time of greatest height (2 seconds)." },
    { id: 'sat-qd-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "vertex form", facets: F,
      q: "<p>A parabola in the <i>xy</i>-plane has its vertex at (3, −3) and passes through (1, 5). At what <i>y</i>-value does the parabola cross the <i>y</i>-axis?</p>", answer: 15, tol: 0, calc: ()=>2*9-3,
      sol: "<p>Write the equation as <i>y</i> = <i>a</i>(<i>x</i> − 3)² − 3. Use (1, 5): 5 = <i>a</i>(4) − 3, so <i>a</i> = 2. At <i>x</i> = 0: <i>y</i> = 2(9) − 3 = <b>15</b>. Check by symmetry: the point (5, 5) is also on the curve, and moving 3 units left of the axis gives the same height as the point 3 units to the right, (6, 15).</p>",
      trap: "Using (<i>x</i> + 3) in the vertex form when the vertex <i>x</i>-value is 3." },
    { id: 'sat-qd-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "min value from symmetry", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = <i>x</i>² + <i>bx</i> + <i>c</i>, where <i>b</i> and <i>c</i> are constants. The values satisfy <i>f</i>(2) = <i>f</i>(8) and <i>f</i>(0) = 7. What is the minimum value of <i>f</i>?</p>", answer: -18, tol: 0, calc: ()=>25-50+7,
      sol: "<p>Equal outputs at <i>x</i> = 2 and <i>x</i> = 8 mean the axis of symmetry is halfway: <i>x</i> = 5. For <i>x</i>² + <i>bx</i> + <i>c</i> the axis is at −<i>b</i>/2, so −<i>b</i>/2 = 5 and <i>b</i> = −10. Also <i>f</i>(0) = <i>c</i> = 7. Then <i>f</i>(5) = 25 − 50 + 7 = <b>−18</b>. Because the leading coefficient is positive, this is the minimum.</p>",
      trap: "Reading <i>c</i> = 7 as the minimum value, or using the wrong sign for <i>b</i>." },
    /*r3*/
    { id: 'sat-qd-020', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "solve", facets: F,
      q: "<p>What are the solutions to <i>x</i><sup>2</sup> + 3<i>x</i> = 28?</p>",
      options: ["−7 and 4","7 and −4","−7 and −4","7 and 4"], answer: 0,
      sol: "<p>Move 28 to the left: <i>x</i><sup>2</sup> + 3<i>x</i> − 28 = 0. Two numbers with product −28 and sum 3 are 7 and −4, so (<i>x</i> + 7)(<i>x</i> − 4) = 0 and <i>x</i> = <b>−7</b> or <b>4</b>. Check: 49 − 21 = 28 and 16 + 12 = 28. The other pairs come from reversing the signs of the factors or from choosing numbers with the wrong product or sum.</p>",
      trap: "Reading (x + 7)(x − 4) = 0 as solutions 7 and −4 (the signs flip)." },
    { id: 'sat-qd-021', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "maximum", facets: F,
      q: "<p>A small business's weekly profit, in dollars, from selling <i>x</i> items is <i>P</i>(<i>x</i>) = −2<i>x</i><sup>2</sup> + 40<i>x</i> − 150. How many items should be sold to give the greatest profit?</p>",
      options: ["50","10","20","40"], answer: 1,
      sol: "<p>The graph of <i>P</i> is a parabola opening downward, so its greatest value is at the vertex, <i>x</i> = −<i>b</i>/(2<i>a</i>) = −40/(2 × −2) = <b>10</b>. The value 50 is the greatest profit, <i>P</i>(10) = −200 + 400 − 150 = &#36;50, not the number of items. The value 20 is where the profit returns to −150 (the other point with the same height as <i>x</i> = 0), and 40 is just the coefficient.</p>",
      trap: "Answering with the maximum profit (50) rather than the number of items." },
    { id: 'sat-qd-022', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "discriminant", facets: F,
      q: "<p>2<i>x</i><sup>2</sup> + 12<i>x</i> + <i>k</i> = 0</p><p>In the equation above, <i>k</i> is an integer constant. What is the least value of <i>k</i> for which the equation has no real solutions?</p>",
      options: ["18","17","19","20"], answer: 2,
      sol: "<p>No real solutions means the discriminant is negative: 12<sup>2</sup> − 4(2)(<i>k</i>) &lt; 0, so 144 &lt; 8<i>k</i> and <i>k</i> &gt; 18. The least integer greater than 18 is <b>19</b>. At <i>k</i> = 18 the discriminant is 0, which gives exactly one solution (<i>x</i> = −3), not none. The value 17 gives two solutions, and 20 also works but is not the least.</p>",
      trap: "Answering 18, where the equation has exactly one solution." },
    { id: 'sat-qd-023', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "find a value", facets: F,
      q: "<p>The graph of a quadratic function passes through the points (0, 3), (1, 0) and (3, 0) in the xy-plane. What is the <i>y</i>-coordinate of the point on the graph with <i>x</i>-coordinate 5?</p>",
      options: ["3","12","15","8"], answer: 3,
      sol: "<p>Since the graph crosses the <i>x</i>-axis at 1 and 3, the function is <i>y</i> = <i>a</i>(<i>x</i> − 1)(<i>x</i> − 3). At <i>x</i> = 0, <i>y</i> = 3<i>a</i> = 3, so <i>a</i> = 1. At <i>x</i> = 5: (4)(2) = <b>8</b>. The value 3 is the <i>y</i>-intercept, 12 comes from using the factor (<i>x</i> + 1) in place of (<i>x</i> − 1), giving 6 × 2, and 15 is 5 × 3, multiplying <i>x</i> by the intercept.</p>",
      trap: "Forgetting to find the leading coefficient a." },
    { id: 'sat-qd-024', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "completing the square", facets: F,
      q: "<p>What are the solutions to <i>x</i><sup>2</sup> − 10<i>x</i> + 7 = 0?</p>",
      options: ["5 ± 3√2","5 ± √7","−5 ± 3√2","10 ± 3√2"], answer: 0,
      sol: "<p>Complete the square: <i>x</i><sup>2</sup> − 10<i>x</i> = −7, add 25 to both sides: (<i>x</i> − 5)<sup>2</sup> = 18. Then <i>x</i> − 5 = ±√18 = ±3√2, so <i>x</i> = <b>5 ± 3√2</b>. (The quadratic formula gives the same: (10 ± √(100 − 28))/2 = 5 ± √18.) The choice 5 ± √7 forgets to add 25 on the right side; −5 ± 3√2 flips the sign of the centre; 10 ± 3√2 forgets to halve.</p>",
      trap: "Forgetting to add the square of half the coefficient to both sides." },
    { id: 'sat-qd-025', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "sums of roots", facets: F,
      q: "<p>The equation <i>x</i><sup>2</sup> + <i>bx</i> + <i>c</i> = 0 has two real solutions, <i>p</i> and <i>q</i>, where <i>p</i><sup>2</sup> + <i>q</i><sup>2</sup> = 20 and <i>pq</i> = 4. What is the value of <i>b</i><sup>2</sup>?</p>",
      options: ["20","28","24","12"], answer: 1,
      sol: "<p>For this equation, <i>p</i> + <i>q</i> = −<i>b</i> and <i>pq</i> = <i>c</i>. Then <i>b</i><sup>2</sup> = (<i>p</i> + <i>q</i>)<sup>2</sup> = <i>p</i><sup>2</sup> + 2<i>pq</i> + <i>q</i><sup>2</sup> = 20 + 8 = <b>28</b>. The value 20 is <i>p</i><sup>2</sup> + <i>q</i><sup>2</sup> alone, 24 adds <i>pq</i> only once, and 12 subtracts 2<i>pq</i> (that is (<i>p</i> − <i>q</i>)<sup>2</sup>).</p>",
      trap: "Using (p+q)² = p² + q² and forgetting the 2pq term." },
    { id: 'sat-qd-026', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: "evaluate", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = <i>x</i><sup>2</sup> − 6<i>x</i> + 5. What is the value of <i>f</i>(−1)?</p>", answer: 12, tol: 0, calc: ()=>{const f=x=>x*x-6*x+5;return f(-1)},
      sol: "<p>Substitute <i>x</i> = −1: (−1)<sup>2</sup> − 6(−1) + 5 = 1 + 6 + 5 = <b>12</b>.</p>",
      trap: "Treating (−1)² as −1, which gives 10 instead of 12." },
    { id: 'sat-qd-027', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "area problem", facets: F,
      q: "<p>The length of a rectangular patio is 3 metres more than its width, and its area is 70 square metres. What is the perimeter of the patio, in metres?</p>", answer: 34, tol: 0, calc: ()=>{for(let w=1;w<50;w++)if(w*(w+3)===70)return 2*(w+w+3)},
      sol: "<p>Let the width be <i>w</i>: <i>w</i>(<i>w</i> + 3) = 70, so <i>w</i><sup>2</sup> + 3<i>w</i> − 70 = 0, which factors as (<i>w</i> + 10)(<i>w</i> − 7) = 0. The width must be positive, so <i>w</i> = 7 and the length is 10. The perimeter is 2(7 + 10) = <b>34</b> metres.</p>",
      trap: "Answering with the width (7) or the area." },
    { id: 'sat-qd-028', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "vertex form", facets: F,
      q: "<p>The graph of <i>y</i> = <i>x</i><sup>2</sup> + <i>bx</i> + <i>c</i> in the xy-plane has its vertex at (4, −9). What is the value of <i>b</i> + <i>c</i>?</p>", answer: -1, tol: 0, calc: ()=>{const b=-8,c=16-9;return b+c},
      sol: "<p>Vertex form: <i>y</i> = (<i>x</i> − 4)<sup>2</sup> − 9 = <i>x</i><sup>2</sup> − 8<i>x</i> + 16 − 9 = <i>x</i><sup>2</sup> − 8<i>x</i> + 7. So <i>b</i> = −8 and <i>c</i> = 7, and <i>b</i> + <i>c</i> = <b>−1</b>.</p>",
      trap: "Using c = −9 (the vertex height) instead of expanding the square." },
  ],
}, ['sat-qd-g01', 'sat-qd-g02']);
