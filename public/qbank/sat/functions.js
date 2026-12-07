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
  ],
}, ['sat-fn-g01', 'sat-fn-g02', 'sat-fn-g04']);
