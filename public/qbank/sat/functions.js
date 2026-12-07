// SAT Math · Advanced math · function notation, composition and transformations. Original (fibub).
import { int, nz, choose, shuffleOpts, fmt, lin, quad, v, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'advanced' };
const X = v('x'), f = v('f'), g = v('g');

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'functions',
  gens: [
    { id: 'sat-fn-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'evaluate', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, -3, 4), b = int(r, -6, 6), c = int(r, -10, 10), t = int(r, -4, 5);
        return { q: `<p>The function ${f} is defined by ${f}(${X}) = ${quad(a, b, c)}. What is the value of ${f}(${fmt(t)})?</p>`, answer: a * t * t + b * t + c, tol: 0, a, b, c, t,
          sol: steps(`Replace every ${X} with (${fmt(t)}): ${fmt(a)}(${fmt(t)})<sup>2</sup> + ${fmt(b)}(${fmt(t)}) + ${fmt(c)}.`, `= ${fmt(a * t * t)} + ${fmt(b * t)} + ${fmt(c)} = <b>${fmt(a * t * t + b * t + c)}</b>.`),
          trap: 'Squaring a negative input without brackets: (−3)² is 9, not −9.' };
      },
      verify: (p) => p.a * p.t * p.t + p.b * p.t + p.c },
    { id: 'sat-fn-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'composition', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, -4, 4), b = int(r, -8, 8), c = nz(r, -3, 3), d = int(r, -5, 5), t = int(r, -3, 4);
        const gt = c * t + d, ans = a * gt + b;
        return { q: `<p>${f}(${X}) = ${lin(a, b)}<br>${g}(${X}) = ${lin(c, d)}</p><p>What is the value of ${f}(${g}(${fmt(t)}))?</p>`, answer: ans, tol: 0, a, b, c, d, t,
          sol: steps(`Work from the inside out. ${g}(${fmt(t)}) = ${fmt(c)}(${fmt(t)}) + ${fmt(d)} = ${fmt(gt)}.`, `${f}(${fmt(gt)}) = ${fmt(a)}(${fmt(gt)}) + ${fmt(b)} = <b>${fmt(ans)}</b>.`),
          trap: `Working out f first and then g: f(g(x)) means do g first.` };
      },
      verify: (p) => p.a * (p.c * p.t + p.d) + p.b },
    { id: 'sat-fn-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'transformations', facets: F, format: 'numeric',
      make(r) {
        const h = int(r, -5, 5), k = int(r, -8, 8), dh = nz(r, -4, 4), dk = nz(r, -6, 6), ask = choose(r, ['x', 'y']);
        return { q: `<p>The graph of ${v('y')} = ${f}(${X}) is a parabola with vertex (${fmt(h)}, ${fmt(k)}). The function ${g} is defined by ${g}(${X}) = ${f}(${X} ${dh > 0 ? '−' : '+'} ${Math.abs(dh)}) ${dk > 0 ? '+' : '−'} ${Math.abs(dk)}. What is the ${ask}-coordinate of the vertex of the graph of ${v('y')} = ${g}(${X})?</p>`, answer: ask === 'x' ? h + dh : k + dk, tol: 0, h, k, dh, dk, ask,
          sol: steps(`${f}(${X} − ${v('c')}) moves a graph ${v('c')} units to the <b>right</b> (the opposite of what the sign suggests); adding outside moves it up.`, `Here: ${dh > 0 ? 'right' : 'left'} ${Math.abs(dh)} and ${dk > 0 ? 'up' : 'down'} ${Math.abs(dk)}. The vertex moves from (${fmt(h)}, ${fmt(k)}) to (${fmt(h + dh)}, ${fmt(k + dk)}).`, `So the ${ask}-coordinate is <b>${fmt(ask === 'x' ? h + dh : k + dk)}</b>.`),
          trap: 'Moving the graph left for f(x − c). Inside the brackets the shift goes the opposite way.' };
      },
      verify: (p) => (p.ask === 'x' ? p.h + p.dh : p.k + p.dk) },
    { id: 'sat-fn-g04', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'find a constant', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, -6, 6), b = int(r, -9, 9), t = nz(r, -4, 5);
        return { q: `<p>The function ${f} is defined by ${f}(${X}) = ${v('a')}${X} ${b < 0 ? '−' : '+'} ${Math.abs(b)}, where ${v('a')} is a constant. If ${f}(${fmt(t)}) = ${fmt(a * t + b)}, what is the value of ${v('a')}?</p>`, answer: a, tol: 0, t, b, val: a * t + b,
          sol: steps(`${f}(${fmt(t)}) = ${v('a')}(${fmt(t)}) + ${fmt(b)} = ${fmt(a * t + b)}.`, `${fmt(t)}${v('a')} = ${fmt(a * t)}, so ${v('a')} = <b>${fmt(a)}</b>.`) };
      },
      verify: (p) => (p.val - p.b) / p.t },
    { id: 'sat-fn-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'input from output', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, -5, 5), b = int(r, -10, 10), t = int(r, -6, 8), out = a * t + b;
        return { q: `<p>For the function ${f}(${X}) = ${lin(a, b)}, what value of ${X} gives ${f}(${X}) = ${fmt(out)}?</p>`, answer: t, tol: 0, a, b, out,
          sol: steps(`Set the rule equal to the output: ${lin(a, b)} = ${fmt(out)}.`, `${lin(a, 0)} = ${fmt(out - b)}, so ${X} = <b>${fmt(t)}</b>.`), trap: `Working out f(${fmt(out)}) instead: the question gives the output and asks for the input.` };
      },
      verify: (p) => (p.out - p.b) / p.a },
  ],
  items: [
    { id: 'sat-fn-001', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'graph reading', facets: F,
      q: '<p>The graph of <i>y</i> = <i>f</i>(<i>x</i>) crosses the <i>x</i>-axis at <i>x</i> = −2, 1 and 4. How many solutions does <i>f</i>(<i>x</i> − 3) = 0 have, and what is the largest?</p>',
      options: ['3 solutions; the largest is 7', '3 solutions; the largest is 1', '3 solutions; the largest is 4', '1 solution; it is 7'], answer: 0,
      sol: '<p><i>f</i>(<i>x</i> − 3) is the same graph moved 3 units right, so the zeros move to 1, 4 and 7. Still three zeros; the largest is 7.</p>' },
    { id: 'sat-fn-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'notation', facets: F,
      q: '<p>For a function <i>p</i>, <i>p</i>(3) = 10. Which statement must be true?</p>',
      options: ['The point (3, 10) is on the graph of <i>y</i> = <i>p</i>(<i>x</i>).', 'The point (10, 3) is on the graph of <i>y</i> = <i>p</i>(<i>x</i>).', '<i>p</i> multiplied by 3 equals 10.', '<i>p</i>(10) = 3'], answer: 0,
      sol: '<p><i>p</i>(3) = 10 means "input 3, output 10". On a graph the input is <i>x</i> and the output is <i>y</i>, so (3, 10) is on it. It says nothing about <i>p</i>(10).</p>' },
    { id: 'sat-fn-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'evaluate', facets: F,
      q: '<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = 2<i>x</i><sup>2</sup> − 3<i>x</i> + 1. What is the value of <i>f</i>(−2)?</p>', answer: 15, tol: 0, calc: () => 2 * 4 + 6 + 1,
      sol: '<p>Replace <i>x</i> with −2: 2(−2)<sup>2</sup> − 3(−2) + 1 = 2(4) + 6 + 1 = 8 + 6 + 1 = <b>15</b>.</p>',
      trap: 'Treating −2² as −4 so that the first term becomes −8.' },
    { id: 'sat-fn-004', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'domain', facets: F,
      q: '<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = 1/(<i>x</i> − 5) + 2. Which of the following describes all <i>x</i>-values for which <i>f</i>(<i>x</i>) is defined?</p>',
      options: ['All real numbers except 2', 'All real numbers except −5', 'All real numbers except 5', 'All real numbers'], answer: 2,
      sol: '<p>The expression breaks down only where the denominator is zero: <i>x</i> − 5 = 0, so <i>x</i> = 5. All real numbers except <b>5</b> are allowed. The 2 shifts the graph up but does not restrict the input.</p>' },
    { id: 'sat-fn-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'composition', facets: F,
      q: '<p>The functions <i>f</i> and <i>g</i> are defined by <i>f</i>(<i>x</i>) = 3<i>x</i> + 2 and <i>g</i>(<i>x</i>) = <i>x</i><sup>2</sup> − 1. What is the value of <i>g</i>(<i>f</i>(2))?</p>',
      options: ['11', '63', '15', '32'], answer: 1,
      sol: '<p>Work from the inside: <i>f</i>(2) = 3(2) + 2 = 8. Then <i>g</i>(8) = 64 − 1 = <b>63</b>. The order matters: <i>f</i>(<i>g</i>(2)) = <i>f</i>(3) = 11, which is a different quantity.</p>',
      trap: 'Applying the functions in the wrong order.' },
    { id: 'sat-fn-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'zeros', facets: F,
      q: '<p>The quadratic function <i>f</i> has zeros at <i>x</i> = −3 and <i>x</i> = 2, and <i>f</i>(0) = −12. What is the value of <i>f</i>(1)?</p>',
      options: ['−4', '8', '4', '−8'], answer: 3,
      sol: '<p>With zeros at −3 and 2, <i>f</i>(<i>x</i>) = <i>a</i>(<i>x</i> + 3)(<i>x</i> − 2). Then <i>f</i>(0) = <i>a</i>(3)(−2) = −6<i>a</i> = −12, so <i>a</i> = 2. Now <i>f</i>(1) = 2(4)(−1) = <b>−8</b>. Positive 8 forgets the (<i>x</i> − 2) factor is negative at <i>x</i> = 1, and −4 uses <i>a</i> = 1.</p>',
      trap: 'Leaving out the leading coefficient a.' },
    { id: 'sat-fn-007', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'inverse', facets: F,
      q: '<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = (2<i>x</i> − 1)/3. What is the value of <i>f</i><sup>−1</sup>(5), where <i>f</i><sup>−1</sup> is the inverse of <i>f</i>?</p>',
      options: ['8', '3', '14', '4'], answer: 0,
      sol: '<p>The inverse undoes <i>f</i>, so <i>f</i><sup>−1</sup>(5) is the input <i>x</i> that gives <i>f</i>(<i>x</i>) = 5. Solve (2<i>x</i> − 1)/3 = 5: 2<i>x</i> − 1 = 15, so <i>x</i> = <b>8</b>. The value 3 is <i>f</i>(5), and 14 is 3 × 5 − 1 without the next step.</p>',
      trap: 'Evaluating f(5) instead of finding the input that gives 5.' },
    { id: 'sat-fn-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'transformations', facets: F,
      q: '<p>The graph of the quadratic function <i>f</i> has its vertex at (2, 5) and opens upward. The function <i>g</i> is defined by <i>g</i>(<i>x</i>) = −<i>f</i>(<i>x</i> + 1) + 3. What are the coordinates of the vertex of the graph of <i>g</i>?</p>',
      options: ['(3, −2)', '(1, 8)', '(1, −2)', '(3, 8)'], answer: 2,
      sol: '<p>Replacing <i>x</i> with <i>x</i> + 1 shifts the graph 1 unit left: the vertex moves to (1, 5). The minus sign reflects it over the <i>x</i>-axis: (1, −5). Adding 3 shifts up: (1, −2). The vertex is <b>(1, −2)</b> and the parabola now opens downward. Moving right instead of left gives 3; skipping the reflection gives 8.</p>',
      trap: 'Shifting the wrong way for x + 1.' },
    { id: 'sat-fn-009', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'composite equation', facets: F,
      q: '<p>The functions <i>f</i> and <i>g</i> are defined by <i>f</i>(<i>x</i>) = 2<i>x</i> + 3 and <i>g</i>(<i>x</i>) = <i>x</i><sup>2</sup> − <i>x</i>. For what positive value of <i>x</i> is <i>g</i>(<i>f</i>(<i>x</i>)) = 30?</p>', answer: 1.5, tol: 0, calc: () => (6 - 3) / 2,
      sol: '<p>Let <i>u</i> = <i>f</i>(<i>x</i>) = 2<i>x</i> + 3. Then <i>u</i><sup>2</sup> − <i>u</i> = 30, so <i>u</i><sup>2</sup> − <i>u</i> − 30 = 0 and (<i>u</i> − 6)(<i>u</i> + 5) = 0. If <i>u</i> = 6 then 2<i>x</i> + 3 = 6 and <i>x</i> = <b>1.5</b>. If <i>u</i> = −5 then <i>x</i> = −4, which is not positive.</p>',
      trap: 'Giving x = −4, the root that is not positive.' },
    { id: 'sat-fn-010', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'function of a function', facets: F,
      q: '<p>The linear function <i>f</i> is defined by <i>f</i>(<i>x</i>) = <i>ax</i> + <i>b</i>, where <i>a</i> is positive. For all values of <i>x</i>, <i>f</i>(<i>f</i>(<i>x</i>)) = 9<i>x</i> + 8. What is the value of <i>f</i>(2)?</p>', answer: 8, tol: 0, calc: () => 3 * 2 + 2,
      sol: '<p><i>f</i>(<i>f</i>(<i>x</i>)) = <i>a</i>(<i>ax</i> + <i>b</i>) + <i>b</i> = <i>a</i><sup>2</sup><i>x</i> + <i>ab</i> + <i>b</i>. Matching 9<i>x</i> + 8 gives <i>a</i><sup>2</sup> = 9, so <i>a</i> = 3 (it is positive). Then 3<i>b</i> + <i>b</i> = 8, so <i>b</i> = 2. Hence <i>f</i>(<i>x</i>) = 3<i>x</i> + 2 and <i>f</i>(2) = <b>8</b>.</p>',
      trap: 'Taking a = −3, which the question rules out.' },
    { id: 'sat-fn-011', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "minimum value", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = |<i>x</i> − 4| + 2. What is the minimum value of <i>f</i>(<i>x</i>)?</p>",
      options: ["−2","2","4","6"], answer: 1,
      sol: "<p>An absolute value is never negative, so |<i>x</i> − 4| ≥ 0 and <i>f</i>(<i>x</i>) ≥ 2. It equals 2 when <i>x</i> = 4. The minimum value is <b>2</b>. The number 4 is the <i>x</i>-value where the minimum occurs, not the minimum itself.</p>",
      trap: "Giving the <i>x</i>-value (4) of the lowest point instead of its height." },
    { id: 'sat-fn-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "shifting a point", facets: F,
      q: "<p>The point (2, 5) lies on the graph of <i>y</i> = <i>f</i>(<i>x</i>). The function <i>g</i> is defined by <i>g</i>(<i>x</i>) = <i>f</i>(<i>x</i> − 1) + 4. Which point must lie on the graph of <i>y</i> = <i>g</i>(<i>x</i>)?</p>",
      options: ["(1, 9)","(3, 1)","(1, 1)","(3, 9)"], answer: 3,
      sol: "<p>For <i>g</i>(<i>x</i>) to use the known value <i>f</i>(2), we need <i>x</i> − 1 = 2, so <i>x</i> = 3. Then <i>g</i>(3) = <i>f</i>(2) + 4 = 5 + 4 = 9. The point is <b>(3, 9)</b>. The shift inside the bracket, <i>x</i> − 1, moves the graph right by 1 (not left), and the +4 outside moves it up.</p>",
      trap: "Moving left instead of right for <i>f</i>(<i>x</i> − 1)." },
    { id: 'sat-fn-013', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "difference of outputs", facets: F,
      q: "<p>The function <i>h</i> is defined by <i>h</i>(<i>x</i>) = 3(2<sup><i>x</i></sup>). Which expression is equivalent to <i>h</i>(<i>x</i> + 1) − <i>h</i>(<i>x</i>)?</p>",
      options: ["3","3(2<sup><i>x</i></sup>)","6(2<sup><i>x</i></sup>)","2<sup><i>x</i></sup>"], answer: 1,
      sol: "<p>Write <i>h</i>(<i>x</i> + 1) = 3(2<sup><i>x</i> + 1</sup>) = 6(2<sup><i>x</i></sup>). Subtract <i>h</i>(<i>x</i>) = 3(2<sup><i>x</i></sup>): 6(2<sup><i>x</i></sup>) − 3(2<sup><i>x</i></sup>) = <b>3(2<sup><i>x</i></sup>)</b>. For an exponential function that doubles, the increase in one step equals the starting value. The choice 3 would be right for a linear function.</p>",
      trap: "Treating an exponential function like a linear one, whose step change is constant." },
    { id: 'sat-fn-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "one solution", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = <i>x</i>² − 4<i>x</i>. For which value of <i>k</i> does the equation <i>f</i>(<i>x</i>) = <i>k</i> have exactly one solution?</p>",
      options: ["4","0","−4","−2"], answer: 2,
      sol: "<p>The equation <i>x</i>² − 4<i>x</i> − <i>k</i> = 0 has exactly one solution when its discriminant is zero: 16 + 4<i>k</i> = 0, so <i>k</i> = −4. Equivalently, the graph of <i>f</i> has its vertex at (2, −4), and the horizontal line <i>y</i> = −4 touches it only there. With <i>k</i> = 0 there are two solutions (0 and 4), and with <i>k</i> = 4 there are two as well.</p>",
      trap: "Using the <i>x</i>-coordinate of the vertex (2), or the <i>x</i>-intercepts, instead of the minimum value." },
    { id: 'sat-fn-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "find the inner function", facets: F,
      q: "<p>The functions <i>f</i> and <i>g</i> satisfy <i>f</i>(<i>x</i>) = 2<i>x</i> + 1 and <i>f</i>(<i>g</i>(<i>x</i>)) = 6<i>x</i> − 5 for all <i>x</i>. Which expression defines <i>g</i>(<i>x</i>)?</p>",
      options: ["3<i>x</i> − 2","6<i>x</i> − 6","12<i>x</i> − 9","3<i>x</i> − 3"], answer: 3,
      sol: "<p>Since <i>f</i>(<i>g</i>(<i>x</i>)) = 2<i>g</i>(<i>x</i>) + 1, set 2<i>g</i>(<i>x</i>) + 1 = 6<i>x</i> − 5. Then 2<i>g</i>(<i>x</i>) = 6<i>x</i> − 6 and <i>g</i>(<i>x</i>) = <b>3<i>x</i> − 3</b>. Check: <i>f</i>(3<i>x</i> − 3) = 2(3<i>x</i> − 3) + 1 = 6<i>x</i> − 5. The option 6<i>x</i> − 6 forgets to divide by 2.</p>",
      trap: "Forgetting to divide the whole right side by 2." },
    { id: 'sat-fn-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "inverse of a rational function", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = (<i>x</i> + 2)/(<i>x</i> − 3) for <i>x</i> ≠ 3. Which expression defines the inverse function <i>f</i><sup>−1</sup>(<i>x</i>)?</p>",
      options: ["(3<i>x</i> + 2)/(<i>x</i> − 1)","(<i>x</i> − 3)/(<i>x</i> + 2)","(3<i>x</i> − 2)/(<i>x</i> + 1)","(<i>x</i> + 3)/(<i>x</i> − 2)"], answer: 0,
      sol: "<p>Write <i>y</i> = (<i>x</i> + 2)/(<i>x</i> − 3) and swap the variables: <i>x</i> = (<i>y</i> + 2)/(<i>y</i> − 3). Multiply: <i>x</i>(<i>y</i> − 3) = <i>y</i> + 2, so <i>xy</i> − 3<i>x</i> = <i>y</i> + 2. Collect <i>y</i>: <i>xy</i> − <i>y</i> = 3<i>x</i> + 2, so <i>y</i>(<i>x</i> − 1) = 3<i>x</i> + 2 and <i>y</i> = <b>(3<i>x</i> + 2)/(<i>x</i> − 1)</b>. Check: <i>f</i>(4) = 6, and the inverse at 6 gives (18 + 2)/5 = 4. The reciprocal (<i>x</i> − 3)/(<i>x</i> + 2) is not an inverse.</p>",
      trap: "Taking the reciprocal of <i>f</i>, which is not its inverse." },
    { id: 'sat-fn-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "composition", facets: F,
      q: "<p>The functions <i>f</i> and <i>g</i> are defined by <i>f</i>(<i>x</i>) = 5 − 2<i>x</i> and <i>g</i>(<i>x</i>) = <i>x</i>² + 1. What is the value of <i>g</i>(<i>f</i>(1))?</p>", answer: 10, tol: 0, calc: ()=>{const f=(x)=>5-2*x,g=(x)=>x*x+1;return g(f(1));},
      sol: "<p>Work from the inside out. <i>f</i>(1) = 5 − 2 = 3. Then <i>g</i>(3) = 3² + 1 = <b>10</b>. Reversing the order gives <i>f</i>(<i>g</i>(1)) = <i>f</i>(2) = 1, which is a different value.</p>",
      trap: "Computing <i>f</i>(<i>g</i>(1)) instead of <i>g</i>(<i>f</i>(1))." },
    { id: 'sat-fn-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "piecewise", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = 2<i>x</i> + 1 for <i>x</i> < 3 and <i>f</i>(<i>x</i>) = <i>x</i>² − 5 for <i>x</i> ≥ 3. What is the value of <i>f</i>(<i>f</i>(2))?</p>", answer: 20, tol: 0, calc: ()=>{const f=(x)=>x<3?2*x+1:x*x-5;return f(f(2));},
      sol: "<p>First <i>f</i>(2): since 2 < 3, use 2<i>x</i> + 1 = 5. Then <i>f</i>(5): since 5 ≥ 3, use <i>x</i>² − 5 = 25 − 5 = <b>20</b>. Using the first rule for the second step would give 11, but 5 is not less than 3.</p>",
      trap: "Using the same rule for both steps instead of checking which piece applies." },
    { id: 'sat-fn-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "solve for a constant", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = <i>x</i>² + <i>c</i>, where <i>c</i> is a positive constant. If <i>f</i>(<i>f</i>(1)) = 11, what is the value of <i>c</i>?</p>", answer: 2, tol: 0, calc: ()=>2,
      sol: "<p>Compute <i>f</i>(1) = 1 + <i>c</i>. Then <i>f</i>(<i>f</i>(1)) = (1 + <i>c</i>)² + <i>c</i> = 11. Expand: 1 + 2<i>c</i> + <i>c</i>² + <i>c</i> = 11, so <i>c</i>² + 3<i>c</i> − 10 = 0, which factors as (<i>c</i> + 5)(<i>c</i> − 2) = 0. The solutions are <i>c</i> = −5 and <i>c</i> = 2. Since <i>c</i> is positive, <i>c</i> = <b>2</b>. Check: <i>f</i>(1) = 3 and <i>f</i>(3) = 9 + 2 = 11.</p>",
      trap: "Keeping the negative root, which the condition rules out." },
  ],
}, ['sat-fn-g01', 'sat-fn-g02', 'sat-fn-g04']);
