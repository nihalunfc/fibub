// SAT Math · Advanced math · systems with a line and a parabola or circle. Original (fibub).
import { int, nz, choose, shuffleOpts, fmt, lin, quad, v, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'advanced' };
const X = v('x'), Y = v('y');

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'nonlinear-systems',
  gens: [
    { id: 'sat-ns-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'parabola and horizontal line', facets: F, format: 'numeric',
      make(r) {
        const s = int(r, 1, 9), c = int(r, -10, 10), k = s * s + c;
        return { q: `<p>${Y} = ${quad(1, 0, c)}<br>${Y} = ${fmt(k)}</p><p>If (${X}, ${Y}) is a solution to the system above and ${X} &gt; 0, what is the value of ${X}?</p>`, answer: s, tol: 0, c, k,
          sol: steps(`Set the right sides equal: ${quad(1, 0, c)} = ${fmt(k)}.`, `${X}<sup>2</sup> = ${fmt(k - c)}, so ${X} = ±${s}.`, `The positive one is <b>${s}</b>.`) };
      },
      verify: (p) => Math.sqrt(p.k - p.c) },
    { id: 'sat-ns-g02', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'parabola and line', facets: F, format: 'numeric',
      make(r) {
        const p = int(r, -6, 6), q = int(r, -6, 6), c0 = int(r, -5, 5), ask = choose(r, ['sum', 'product']);
        if (p === q) return this.make(r);
        // y = x² + c0 and y = (p+q)x + (c0 − pq) meet at x = p and x = q.
        const m = p + q, b = c0 - p * q;
        return { q: `<p>${Y} = ${quad(1, 0, c0)}<br>${Y} = ${lin(m, b)}</p><p>The graphs of the equations above meet at two points. What is the ${ask === 'sum' ? 'sum' : 'product'} of their ${X}-coordinates?</p>`, answer: ask === 'sum' ? p + q : p * q, tol: 0, m, b, c0, ask,
          sol: steps(`Set equal: ${quad(1, 0, c0)} = ${lin(m, b)}.`, `Move everything to one side: ${quad(1, -m, c0 - b)} = 0.`, `${ask === 'sum' ? `The sum of the solutions of ${X}<sup>2</sup> + ${v('b')}${X} + ${v('c')} = 0 is −${v('b')} = ${fmt(m)}` : `The product of the solutions is ${v('c')} = ${fmt(c0 - b)}`}. (They are ${X} = ${fmt(p)} and ${X} = ${fmt(q)}.) Answer: <b>${fmt(ask === 'sum' ? p + q : p * q)}</b>.`) };
      },
      verify: (p) => (p.ask === 'sum' ? p.m : p.c0 - p.b) },
    { id: 'sat-ns-g03', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'number of intersections', facets: F, format: 'single',
      make(r) {
        const a = choose(r, [1, -1, 2, -2]), h = int(r, -4, 4), k = int(r, -6, 6), d = choose(r, [-3, -2, -1, 0, 1, 2, 3]), L = k + d;
        const n = d === 0 ? 1 : (d > 0) === (a > 0) ? 2 : 0;
        const right = ['Zero', 'Exactly one', 'Exactly two'][n];
        const o = shuffleOpts(r, right, ['Zero', 'Exactly one', 'Exactly two', 'Exactly three']);
        return { q: `<p>${Y} = ${a === 1 ? '' : a === -1 ? '−' : fmt(a)}${h === 0 ? lin(1, 0) : `(${lin(1, -h)})`}<sup>2</sup> ${k < 0 ? '−' : '+'} ${Math.abs(k)}<br>${Y} = ${fmt(L)}</p><p>How many solutions does the system of equations above have?</p>`, ...o,
          sol: steps(`The parabola has vertex (${fmt(h)}, ${fmt(k)}) and opens ${a > 0 ? 'up' : 'down'}.`, `The line ${Y} = ${fmt(L)} is ${d === 0 ? 'exactly at the vertex: it touches once' : d > 0 ? 'above the vertex' : 'below the vertex'}.`, `So the graphs meet <b>${right.toLowerCase()}</b> time${n === 1 ? '' : 's'}.`) };
      } },
    { id: 'sat-ns-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'circle and line', facets: F, format: 'numeric',
      make(r) {
        const [a, b, c] = choose(r, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]), swap = r() < 0.5;
        const yk = swap ? a : b, xs = swap ? b : a;
        return { q: `<p>${X}<sup>2</sup> + ${Y}<sup>2</sup> = ${c * c}<br>${Y} = ${yk}</p><p>If (${X}, ${Y}) is a solution to the system above and ${X} &gt; 0, what is the value of ${X}?</p>`, answer: xs, tol: 0, c, yk,
          sol: steps(`Substitute ${Y} = ${yk}: ${X}<sup>2</sup> + ${yk * yk} = ${c * c}.`, `${X}<sup>2</sup> = ${c * c - yk * yk}.`, `${X} = <b>${xs}</b> (taking the positive root).`) };
      },
      verify: (p) => Math.sqrt(p.c * p.c - p.yk * p.yk) },
  ],
  items: [
    { id: 'sat-ns-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'tangent line', facets: F,
      q: '<p>In the system <i>y</i> = <i>x</i><sup>2</sup> + 4 and <i>y</i> = <i>kx</i>, <i>k</i> is a positive constant. For which value of <i>k</i> does the system have exactly one solution?</p>',
      options: ['4', '2', '8', '16'], answer: 0,
      sol: '<p><i>x</i><sup>2</sup> + 4 = <i>kx</i> gives <i>x</i><sup>2</sup> − <i>kx</i> + 4 = 0. One solution means discriminant zero: <i>k</i><sup>2</sup> − 16 = 0, so <i>k</i> = 4 (positive). The line just touches the parabola at (2, 8).</p>' },
    { id: 'sat-ns-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'line and parabola', facets: F,
      q: '<p><i>y</i> = <i>x</i><sup>2</sup> − 4</p><p><i>y</i> = <i>x</i> + 2</p><p>Which ordered pair (<i>x</i>, <i>y</i>) is a solution to the system of equations above?</p>',
      options: ['(3, 6)', '(2, 4)', '(3, 5)', '(−3, −1)'], answer: 2,
      sol: '<p>Set the two expressions equal: <i>x</i><sup>2</sup> − 4 = <i>x</i> + 2, so <i>x</i><sup>2</sup> − <i>x</i> − 6 = 0 and (<i>x</i> − 3)(<i>x</i> + 2) = 0. So <i>x</i> = 3 or <i>x</i> = −2. For <i>x</i> = 3, <i>y</i> = 3 + 2 = 5, giving <b>(3, 5)</b>; check 9 − 4 = 5. The pair (3, 6) fits neither equation. (2, 4) satisfies the line but not the parabola, and (−3, −1) fits the line only.</p>' },
    { id: 'sat-ns-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'sum of solutions', facets: F,
      q: '<p><i>y</i> = <i>x</i><sup>2</sup></p><p><i>y</i> = 2<i>x</i> + 8</p><p>The system of equations above has two solutions. What is the sum of the <i>x</i>-coordinates of the two solutions?</p>', answer: 2, tol: 0, calc: () => 4 + (-2),
      sol: '<p>Set <i>x</i><sup>2</sup> = 2<i>x</i> + 8, so <i>x</i><sup>2</sup> − 2<i>x</i> − 8 = 0 and (<i>x</i> − 4)(<i>x</i> + 2) = 0. The <i>x</i>-coordinates are 4 and −2, and their sum is <b>2</b> (also −<i>b</i>/<i>a</i> = 2).</p>',
      trap: 'Giving the sum of the y-coordinates (16 + 4 = 20).' },
    { id: 'sat-ns-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'number of solutions', facets: F,
      q: '<p><i>y</i> = <i>x</i><sup>2</sup> + 2</p><p><i>y</i> = 2<i>x</i> + 1</p><p>How many solutions (<i>x</i>, <i>y</i>) does the system of equations above have?</p>',
      options: ['Zero', 'Exactly one', 'Exactly two', 'Infinitely many'], answer: 1,
      sol: '<p>Set them equal: <i>x</i><sup>2</sup> + 2 = 2<i>x</i> + 1, so <i>x</i><sup>2</sup> − 2<i>x</i> + 1 = 0, or (<i>x</i> − 1)<sup>2</sup> = 0. The discriminant is 0, so there is one repeated solution, <i>x</i> = 1 (the line is tangent to the parabola at (1, 3)): <b>exactly one</b>.</p>' },
    { id: 'sat-ns-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'horizontal line', facets: F,
      q: '<p>In the <i>xy</i>-plane, the graph of <i>y</i> = (<i>x</i> − 2)<sup>2</sup> + 1 is a parabola with vertex (2, 1) that opens upward. For which of the following values of <i>k</i> does the line <i>y</i> = <i>k</i> have no point in common with the parabola?</p>',
      options: ['1', '2', '5', '0'], answer: 3,
      sol: '<p>The lowest point of the parabola is its vertex, <i>y</i> = 1, and it opens upward, so every <i>y</i>-value is at least 1. A horizontal line below that never touches it: <i>k</i> = <b>0</b> works. <i>k</i> = 1 touches at the vertex, and <i>k</i> = 2 and 5 cross the parabola twice.</p>' },
    { id: 'sat-ns-006', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'intersection', facets: F,
      q: '<p><i>y</i> = <i>x</i><sup>2</sup> − 6<i>x</i> + 5</p><p><i>y</i> = <i>x</i> − 1</p><p>The system above has two solutions. What is the sum of the <i>y</i>-coordinates of the two solutions?</p>', answer: 5, tol: 0, calc: () => (1 - 1) + (6 - 1),
      sol: '<p>Set <i>x</i><sup>2</sup> − 6<i>x</i> + 5 = <i>x</i> − 1, so <i>x</i><sup>2</sup> − 7<i>x</i> + 6 = 0 and (<i>x</i> − 1)(<i>x</i> − 6) = 0. The solutions are <i>x</i> = 1 and 6. Use the line: <i>y</i> = 0 and <i>y</i> = 5. The sum of the <i>y</i>-coordinates is <b>5</b>. (Answering with the <i>x</i> sum, 7, is the trap.)</p>',
      trap: 'Adding the x-coordinates (7) instead of the y-coordinates.' },
    { id: 'sat-ns-007', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'application', facets: F,
      q: '<p>A hillside slopes up along the line <i>y</i> = 0.5<i>x</i>, where <i>x</i> and <i>y</i> are in metres. A stone is kicked from the origin and follows the path <i>y</i> = −0.5<i>x</i><sup>2</sup> + 4<i>x</i>. At what horizontal distance, in metres, from the origin does the stone land back on the hillside?</p>',
      options: ['7', '3.5', '8', '1.5'], answer: 0,
      sol: '<p>The stone lands where the path meets the hillside: −0.5<i>x</i><sup>2</sup> + 4<i>x</i> = 0.5<i>x</i>. Then −0.5<i>x</i><sup>2</sup> + 3.5<i>x</i> = 0, so <i>x</i>(−0.5<i>x</i> + 3.5) = 0, giving <i>x</i> = 0 (where it starts) or <i>x</i> = <b>7</b>. The value 8 is where the path meets the flat ground (<i>y</i> = 0), and 3.5 is half of 7.</p>',
      trap: 'Using flat ground (y = 0), which gives 8.' },
    { id: 'sat-ns-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'circle and line', facets: F,
      q: '<p><i>x</i><sup>2</sup> + <i>y</i><sup>2</sup> = 50</p><p><i>y</i> = <i>x</i> − 6</p><p>The system above has two solutions. Which of the following is the solution with a negative <i>x</i>-coordinate?</p>',
      options: ['(1, 7)', '(−7, −1)', '(−1, −7)', '(−1, 7)'], answer: 2,
      sol: '<p>Substitute <i>y</i> = <i>x</i> − 6: <i>x</i><sup>2</sup> + (<i>x</i> − 6)<sup>2</sup> = 50, so 2<i>x</i><sup>2</sup> − 12<i>x</i> + 36 = 50, which gives <i>x</i><sup>2</sup> − 6<i>x</i> − 7 = 0, or (<i>x</i> − 7)(<i>x</i> + 1) = 0. The solutions are <i>x</i> = 7, <i>y</i> = 1 and <i>x</i> = −1, <i>y</i> = −7: <b>(−1, −7)</b>. The other options lie on the circle (1 + 49 = 50) but not on the line.</p>' },
    { id: 'sat-ns-009', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'find coefficients', facets: F,
      q: '<p>The graph of <i>y</i> = <i>x</i><sup>2</sup> + <i>bx</i> + <i>c</i> meets the graph of the line <i>y</i> = <i>x</i> + 1 at exactly the points where <i>x</i> = 1 and <i>x</i> = 4. What is the value of <i>c</i> − <i>b</i>?</p>', answer: 9, tol: 0, calc: () => 5 - (-4),
      sol: '<p>At the intersections <i>x</i><sup>2</sup> + <i>bx</i> + <i>c</i> = <i>x</i> + 1, i.e. <i>x</i><sup>2</sup> + (<i>b</i> − 1)<i>x</i> + (<i>c</i> − 1) = 0, whose roots are 1 and 4. So <i>x</i><sup>2</sup> − 5<i>x</i> + 4 = 0. Then <i>b</i> − 1 = −5, <i>b</i> = −4, and <i>c</i> − 1 = 4, <i>c</i> = 5. So <i>c</i> − <i>b</i> = 5 − (−4) = <b>9</b>. Check: at <i>x</i> = 1 the parabola gives 1 − 4 + 5 = 2 and the line gives 2.</p>',
      trap: 'Forgetting that the quadratic being solved is x² + (b − 1)x + (c − 1).' },
    { id: 'sat-ns-010', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "find a solution", facets: F,
      q: "<i>y</i> = <i>x</i>² − 5<i>x</i><i>y</i> = 2<i>x</i> − 10<p>Which ordered pair (<i>x</i>, <i>y</i>) is a solution to the system of equations above?</p>",
      options: ["(0, −10)","(5, 0)","(−5, −20)","(10, 10)"], answer: 1,
      sol: "<p>Set the right sides equal: <i>x</i>² − 5<i>x</i> = 2<i>x</i> − 10, so <i>x</i>² − 7<i>x</i> + 10 = 0 and (<i>x</i> − 2)(<i>x</i> − 5) = 0. The solutions have <i>x</i> = 2 or <i>x</i> = 5. For <i>x</i> = 5 the line gives <i>y</i> = 0, so (5, 0) is a solution. (Also (2, −6).) The point (0, −10) is on the line but not the parabola, (−5, −20) is on the line but gives 50 on the parabola, and (10, 10) is on neither.</p>",
      trap: "Checking a point in only one of the two equations." },
    { id: 'sat-ns-011', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "number of solutions", facets: F,
      q: "<i>y</i> = <i>x</i>² + 4<i>x</i> + 7<i>y</i> = 2<p>How many solutions (<i>x</i>, <i>y</i>) does the system of equations above have?</p>",
      options: ["One","Two","Infinitely many","Zero"], answer: 3,
      sol: "<p>Set 2 = <i>x</i>² + 4<i>x</i> + 7, so <i>x</i>² + 4<i>x</i> + 5 = 0. The discriminant is 16 − 20 = −4, which is negative, so there are no real solutions: the system has <b>zero</b> solutions. The parabola's lowest point is at <i>x</i> = −2, where <i>y</i> = 3, so it stays above the line <i>y</i> = 2.</p>",
      trap: "Assuming a parabola and a horizontal line always meet." },
    { id: 'sat-ns-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "exponential and linear", facets: F,
      q: "<i>y</i> = 2<sup><i>x</i></sup><i>y</i> = <i>x</i> + 2<p>Which ordered pair (<i>x</i>, <i>y</i>) is a solution to the system of equations above?</p>",
      options: ["(2, 4)","(1, 3)","(3, 5)","(0, 2)"], answer: 0,
      sol: "<p>Test the points. (2, 4): 2² = 4 and 2 + 2 = 4, so both equations hold. (1, 3): 2¹ = 2, not 3. (3, 5): 2³ = 8, not 5. (0, 2): 2⁰ = 1, not 2. The solution is <b>(2, 4)</b>. (The graphs also cross once for a negative <i>x</i>, near −1.7.)</p>",
      trap: "Checking only the linear equation." },
    { id: 'sat-ns-013', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "circle and line", facets: F,
      q: "<i>x</i>² + <i>y</i>² = 25<i>y</i> = 2<i>x</i> − 5<p>The system above has two solutions. What is the distance between the two solution points?</p>",
      options: ["8","4√5","5","4"], answer: 1,
      sol: "<p>Substitute: <i>x</i>² + (2<i>x</i> − 5)² = 25, so <i>x</i>² + 4<i>x</i>² − 20<i>x</i> + 25 = 25, giving 5<i>x</i>² − 20<i>x</i> = 0 and <i>x</i> = 0 or <i>x</i> = 4. The points are (0, −5) and (4, 3). The distance is √((4 − 0)² + (3 − (−5))²) = √(16 + 64) = √80 = <b>4√5</b>. The value 8 is only the difference in <i>y</i>, and 4 only the difference in <i>x</i>.</p>",
      trap: "Giving the horizontal or vertical separation instead of the distance." },
    { id: 'sat-ns-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "horizontal line", facets: F,
      q: "<p>The graph of <i>y</i> = <i>x</i>² − 2<i>x</i> − 8 and the horizontal line <i>y</i> = <i>k</i> intersect at two points that are 8 units apart. What is the value of <i>k</i>?</p>",
      options: ["16","−1","7","3"], answer: 2,
      sol: "<p>Solve <i>x</i>² − 2<i>x</i> − 8 = <i>k</i>: <i>x</i>² − 2<i>x</i> − (8 + <i>k</i>) = 0. The solutions are <i>x</i> = 1 ± √(<i>k</i> + 9), symmetric about the axis <i>x</i> = 1. Their distance apart is 2√(<i>k</i> + 9) = 8, so √(<i>k</i> + 9) = 4, <i>k</i> + 9 = 16 and <i>k</i> = <b>7</b>. The value 16 is <i>k</i> + 9, one step short of the answer.</p>",
      trap: "Stopping at <i>k</i> + 9 = 16." },
    { id: 'sat-ns-015', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "no intersection", facets: F,
      q: "<i>y</i> = −<i>x</i>² + 6<i>x</i><i>y</i> = <i>x</i> + <i>k</i><p>In the system above, <i>k</i> is a constant. For which values of <i>k</i> does the system have no real solution?</p>",
      options: ["<i>k</i> < 25/4","<i>k</i> > 5","<i>k</i> < 5","<i>k</i> > 25/4"], answer: 3,
      sol: "<p>Set −<i>x</i>² + 6<i>x</i> = <i>x</i> + <i>k</i>, so <i>x</i>² − 5<i>x</i> + <i>k</i> = 0. The discriminant is 25 − 4<i>k</i>. There is no real solution when it is negative: 25 − 4<i>k</i> < 0, so <b><i>k</i> > 25/4</b>. Geometrically, the parabola opens downward and the line <i>y</i> = <i>x</i> + <i>k</i> rises above it when it is moved high enough. With <i>k</i> < 25/4 the line meets the parabola at one or two points.</p>",
      trap: "Reversing the inequality when solving 25 − 4<i>k</i> < 0." },
    { id: 'sat-ns-016', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "pick a solution", facets: F,
      q: "<i>y</i> = <i>x</i>² − 3<i>x</i><i>y</i> = <i>x</i> + 5<p>The system above has two solutions. What is the <i>y</i>-coordinate of the solution with the greater <i>x</i>-coordinate?</p>", answer: 10, tol: 0, calc: ()=>5+5,
      sol: "<p>Set <i>x</i>² − 3<i>x</i> = <i>x</i> + 5, so <i>x</i>² − 4<i>x</i> − 5 = 0 and (<i>x</i> − 5)(<i>x</i> + 1) = 0. The solutions have <i>x</i> = 5 and <i>x</i> = −1. The greater <i>x</i> is 5, and <i>y</i> = 5 + 5 = <b>10</b>. (The other solution is (−1, 4).)</p>",
      trap: "Giving the <i>x</i>-coordinate (5) or the <i>y</i> of the other solution (4)." },
    { id: 'sat-ns-017', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "distance", facets: F,
      q: "<i>y</i> = <i>x</i>² − 4<i>x</i> + 3<i>y</i> = −<i>x</i>² + 4<i>x</i> + 3<p>The graphs of the two equations above intersect at two points. What is the distance between those points?</p>", answer: 4, tol: 0, calc: ()=>4,
      sol: "<p>Set the right sides equal: <i>x</i>² − 4<i>x</i> + 3 = −<i>x</i>² + 4<i>x</i> + 3, so 2<i>x</i>² − 8<i>x</i> = 0 and <i>x</i> = 0 or <i>x</i> = 4. At both, <i>y</i> = 3, so the points are (0, 3) and (4, 3). They lie on a horizontal line, 4 units apart: <b>4</b>.</p>",
      trap: "Mixing up <i>x</i> and <i>y</i> values: both points share the same <i>y</i>." },
    { id: 'sat-ns-018', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "symmetric solutions", facets: F,
      q: "<i>x</i>² − <i>xy</i> + <i>y</i>² = 7<i>x</i> − <i>y</i> = 1<p>The system above has two solutions (<i>x</i>, <i>y</i>). What is the value of <i>xy</i> for either solution?</p>", answer: 6, tol: 0, calc: ()=>6,
      sol: "<p>From the second equation, <i>y</i> = <i>x</i> − 1. Substitute: <i>x</i>² − <i>x</i>(<i>x</i> − 1) + (<i>x</i> − 1)² = 7, so <i>x</i>² − <i>x</i>² + <i>x</i> + <i>x</i>² − 2<i>x</i> + 1 = 7, giving <i>x</i>² − <i>x</i> − 6 = 0 and (<i>x</i> − 3)(<i>x</i> + 2) = 0. The solutions are (3, 2) and (−2, −3). In both cases <i>xy</i> = <b>6</b>. (A shortcut: <i>x</i>² − <i>xy</i> + <i>y</i>² = (<i>x</i> − <i>y</i>)² + <i>xy</i> = 1 + <i>xy</i> = 7.)</p>",
      trap: "Solving for only one solution and not noticing that both give the same product." },
  ],
}, ['sat-ns-g03']);
