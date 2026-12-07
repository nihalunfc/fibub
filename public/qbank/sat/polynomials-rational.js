// SAT Math · Advanced math · polynomials, zeros, remainders and rational equations. Original (fibub).
import { int, nz, other, choose, shuffleOpts, fmt, lin, quad, v, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'advanced' };
const X = v('x'), p = v('p');
const fac = (z) => `(${X} ${z < 0 ? '+' : '−'} ${Math.abs(z)})`;

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'polynomials-rational',
  gens: [
    { id: 'sat-pr-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'remainder theorem', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, -3, 3), b = int(r, -6, 6), c = int(r, -9, 9), d = int(r, -12, 12), k = nz(r, -3, 3);
        const val = a * k ** 3 + b * k * k + c * k + d;
        const poly = [[a, `${X}<sup>3</sup>`], [b, `${X}<sup>2</sup>`], [c, X], [d, '']].filter(([q]) => q !== 0).map(([q, s], i) => (i === 0 ? (q < 0 ? '−' : '') : q < 0 ? ' − ' : ' + ') + (Math.abs(q) === 1 && s ? '' : Math.abs(q)) + s).join('');
        return { q: `<p>What is the remainder when ${p}(${X}) = ${poly} is divided by ${fac(k)}?</p>`, answer: val, tol: 0, a, b, c, d, k,
          sol: steps(`The remainder theorem: dividing ${p}(${X}) by (${X} − ${v('k')}) leaves remainder ${p}(${v('k')}). No long division needed.`, `Here ${v('k')} = ${fmt(k)}: ${p}(${fmt(k)}) = ${fmt(a * k ** 3)} + ${fmt(b * k * k)} + ${fmt(c * k)} + ${fmt(d)}.`, `= <b>${fmt(val)}</b>.`),
          trap: `Using p(${fmt(-k)}) instead of p(${fmt(k)}): x − k means plug in +k.` };
      },
      verify: (q) => q.a * q.k ** 3 + q.b * q.k ** 2 + q.c * q.k + q.d },
    { id: 'sat-pr-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'zeros', facets: F, format: 'numeric',
      make(r) {
        const z = [nz(r, -8, 8), nz(r, -8, 8), nz(r, -8, 8)], m = nz(r, -3, 3), ask = choose(r, ['sum', 'largest', 'count']);
        const distinct = [...new Set(z)];
        const ans = ask === 'sum' ? distinct.reduce((s, q) => s + q, 0) : ask === 'largest' ? Math.max(...z) : distinct.length;
        return { q: `<p>${p}(${X}) = ${m === 1 ? '' : m === -1 ? '−' : m}${z.map(fac).join('')}</p><p>${ask === 'sum' ? `What is the sum of all the distinct zeros of ${p}?` : ask === 'largest' ? `What is the greatest zero of ${p}?` : `How many distinct ${X}-intercepts does the graph of ${v('y')} = ${p}(${X}) have?`}</p>`, answer: ans, tol: 0, z, ask,
          sol: steps(`A product is zero when one of its factors is zero. ${fac(z[0])} = 0 gives ${X} = ${fmt(z[0])}, and so on.`, `The zeros are ${distinct.map(fmt).join(', ')}.${distinct.length < 3 ? ' (A repeated factor gives the same zero twice; count it once.)' : ''} The number in front, ${m}, does not change them.`, `Answer: <b>${fmt(ans)}</b>.`),
          trap: 'Taking the sign inside the bracket as the zero: (x + 4) = 0 means x = −4.' };
      },
      verify: (q) => { const d = [...new Set(q.z)]; return q.ask === 'sum' ? d.reduce((s, x) => s + x, 0) : q.ask === 'largest' ? Math.max(...q.z) : d.length; } },
    { id: 'sat-pr-g03', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'rational equation', facets: F, format: 'numeric',
      make(r) {
        const b = int(r, -6, 6), c = nz(r, -5, 5), x = other(r, -8, 10, [-b]), a = c * (x + b);
        if (a === 0) return this.make(r);
        return { q: `<p>${fmt(a)}/(${lin(1, b)}) = ${fmt(c)}</p><p>What is the solution to the equation above?</p>`, answer: x, tol: 0, a, b, c,
          sol: steps(`Multiply both sides by (${lin(1, b)}): ${fmt(a)} = ${fmt(c)}(${lin(1, b)}).`, `${fmt(a)} = ${lin(c, c * b)}, so ${fmt(c)}${X} = ${fmt(a - c * b)}.`, `${X} = <b>${fmt(x)}</b>. Check it does not make the bottom zero: ${fmt(x)} + ${fmt(b)} = ${fmt(x + b)} ≠ 0. ✓`) };
      },
      verify: (q) => q.a / q.c - q.b },
    { id: 'sat-pr-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'simplify rational', facets: F, format: 'numeric',
      make(r) {
        const k = int(r, 1, 9), t = other(r, -6, 12, [k]);
        return { q: `<p>For ${X} ≠ ${k}, the expression (${X}<sup>2</sup> − ${k * k})/(${X} − ${k}) can be simplified. What is its value when ${X} = ${fmt(t)}?</p>`, answer: t + k, tol: 0, k, t,
          sol: steps(`${X}<sup>2</sup> − ${k * k} = (${X} − ${k})(${X} + ${k}), a difference of squares.`, `Cancel (${X} − ${k}) to get ${X} + ${k}.`, `At ${X} = ${fmt(t)}: <b>${fmt(t + k)}</b>.`) };
      },
      verify: (q) => (q.t * q.t - q.k * q.k) / (q.t - q.k) },
    { id: 'sat-pr-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'factor and zero', facets: F, format: 'numeric',
      make(r) {
        const k = nz(r, -6, 6), m = nz(r, -6, 6), n = int(r, -9, 9);
        // p(x) = (x − k)(x² + m x + n); "If x − k is a factor of x³ + bx² + cx + d, ..." ask d given others? Ask for p(k) = 0 constant.
        const b = m - k, c = n - k * m, d = -k * n;
        return { q: `<p>In the polynomial ${p}(${X}) = ${X}<sup>3</sup> ${b < 0 ? '−' : '+'} ${Math.abs(b)}${X}<sup>2</sup> ${c < 0 ? '−' : '+'} ${Math.abs(c)}${X} + ${v('d')}, ${v('d')} is a constant. If ${fac(k)} is a factor of ${p}(${X}), what is the value of ${v('d')}?</p>`, answer: d, tol: 0, b, c, k,
          sol: steps(`If ${fac(k)} is a factor, then ${p}(${fmt(k)}) = 0 (the factor theorem).`, `${fmt(k ** 3)} ${b * k * k < 0 ? '−' : '+'} ${fmt(Math.abs(b * k * k))} ${c * k < 0 ? '−' : '+'} ${fmt(Math.abs(c * k))} + ${v('d')} = 0.`, `${fmt(k ** 3 + b * k * k + c * k)} + ${v('d')} = 0, so ${v('d')} = <b>${fmt(d)}</b>.`) };
      },
      verify: (q) => -(q.k ** 3 + q.b * q.k ** 2 + q.c * q.k) },
  ],
  items: [
    { id: 'sat-pr-001', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'graph', facets: F,
      q: '<p>The graph of a polynomial function <i>f</i> crosses the <i>x</i>-axis only at <i>x</i> = −3, <i>x</i> = 0 and <i>x</i> = 5. Which could define <i>f</i>?</p>',
      options: ['<i>f</i>(<i>x</i>) = <i>x</i>(<i>x</i> + 3)(<i>x</i> − 5)', '<i>f</i>(<i>x</i>) = (<i>x</i> − 3)(<i>x</i> + 5)', '<i>f</i>(<i>x</i>) = <i>x</i>(<i>x</i> − 3)(<i>x</i> + 5)', '<i>f</i>(<i>x</i>) = (<i>x</i> + 3)(<i>x</i> − 5)'], answer: 0,
      sol: '<p>Zeros −3, 0 and 5 need factors (<i>x</i> + 3), <i>x</i> and (<i>x</i> − 5). Only the first option has all three with the right signs.</p>' },
    { id: 'sat-pr-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'extraneous', facets: F,
      q: '<p>What is the set of all solutions to <i>x</i>/(<i>x</i> − 2) = 2/(<i>x</i> − 2) + 3?</p>',
      options: ['There is no solution', '{2}', '{2, 3}', '{3}'], answer: 0,
      sol: '<p>Multiply by (<i>x</i> − 2): <i>x</i> = 2 + 3(<i>x</i> − 2), so <i>x</i> = 3<i>x</i> − 4 and <i>x</i> = 2. But <i>x</i> = 2 makes the bottom zero, so it is not allowed (an "extraneous" solution). There is no solution.</p>',
      trap: 'Not checking the answer in the original equation.' },
    { id: 'sat-pr-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'factor theorem', facets: F,
      q: '<p>The polynomial <i>p</i>(<i>x</i>) = 2<i>x</i><sup>3</sup> − 5<i>x</i><sup>2</sup> − <i>x</i> + 6 satisfies <i>p</i>(2) = 0. Which of the following must be a factor of <i>p</i>(<i>x</i>)?</p>',
      options: ['<i>x</i> + 2', '<i>x</i> − 3', '<i>x</i> − 2', '<i>x</i> − 6'], answer: 2,
      sol: '<p>By the factor theorem, if <i>p</i>(2) = 0 then (<i>x</i> − 2) is a factor. Check: 16 − 20 − 2 + 6 = 0. The factor has the opposite sign to the zero, so (<i>x</i> + 2) would need <i>p</i>(−2) = 0, but <i>p</i>(−2) = −28. The options <i>x</i> − 3 and <i>x</i> − 6 would need <i>p</i>(3) = 0 and <i>p</i>(6) = 0, and <i>p</i>(3) = 12.</p>',
      trap: 'Using x + 2 because the zero is 2.' },
    { id: 'sat-pr-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'remainder', facets: F,
      q: '<p>When the polynomial <i>p</i>(<i>x</i>) = <i>x</i><sup>3</sup> − 4<i>x</i><sup>2</sup> + 3<i>x</i> + 5 is divided by <i>x</i> − 3, the remainder is a constant. What is the remainder?</p>', answer: 5, tol: 0, calc: () => 27 - 36 + 9 + 5,
      sol: '<p>By the remainder theorem the remainder equals <i>p</i>(3) = 27 − 36 + 9 + 5 = <b>5</b>.</p>',
      trap: 'Evaluating p(−3) instead of p(3).' },
    { id: 'sat-pr-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'simplify', facets: F,
      q: '<p>Which expression is equivalent to (<i>x</i><sup>2</sup> − <i>x</i> − 12)/(<i>x</i><sup>2</sup> − 16), for <i>x</i> ≠ 4 and <i>x</i> ≠ −4?</p>',
      options: ['(<i>x</i> − 3)/(<i>x</i> + 4)', '(<i>x</i> + 3)/(<i>x</i> + 4)', '(<i>x</i> + 3)/(<i>x</i> − 4)', '12/16'], answer: 1,
      sol: '<p>Factor both: <i>x</i><sup>2</sup> − <i>x</i> − 12 = (<i>x</i> − 4)(<i>x</i> + 3) and <i>x</i><sup>2</sup> − 16 = (<i>x</i> − 4)(<i>x</i> + 4). Cancel (<i>x</i> − 4): <b>(<i>x</i> + 3)/(<i>x</i> + 4)</b>. The others change a sign when factoring, and the last cancels terms rather than factors.</p>' },
    { id: 'sat-pr-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'long division', facets: F,
      q: '<p>Which of the following is equivalent to (<i>x</i><sup>3</sup> + 2<i>x</i><sup>2</sup> − 5<i>x</i> + 1)/(<i>x</i> − 2)?</p>',
      options: ['<i>x</i><sup>2</sup> + 4<i>x</i> + 3 − 7/(<i>x</i> − 2)', '<i>x</i><sup>2</sup> + 4<i>x</i> + 3 + 1/(<i>x</i> − 2)', '<i>x</i><sup>2</sup> + 2<i>x</i> − 1 + 1/(<i>x</i> − 2)', '<i>x</i><sup>2</sup> + 4<i>x</i> + 3 + 7/(<i>x</i> − 2)'], answer: 3,
      sol: '<p>Divide. Synthetic division with 2 gives coefficients 1, 4, 3 and remainder 7: <i>x</i><sup>2</sup> + 4<i>x</i> + 3 with remainder 7. Check: (<i>x</i> − 2)(<i>x</i><sup>2</sup> + 4<i>x</i> + 3) = <i>x</i><sup>3</sup> + 2<i>x</i><sup>2</sup> − 5<i>x</i> − 6, and adding the remainder 7 gives the original constant +1. The result is <b><i>x</i><sup>2</sup> + 4<i>x</i> + 3 + 7/(<i>x</i> − 2)</b>. The remainder is not −7 or 1.</p>' },
    { id: 'sat-pr-007', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'rational equation', facets: F,
      q: '<p>3/(<i>x</i> − 2) + 2/(<i>x</i> + 2) = 10/(<i>x</i><sup>2</sup> − 4)</p><p>What is the solution to the equation above?</p>', answer: 1.6, tol: 0, calc: () => (10 - 6 + 4) / 5,
      sol: '<p>Multiply every term by (<i>x</i> − 2)(<i>x</i> + 2) = <i>x</i><sup>2</sup> − 4: 3(<i>x</i> + 2) + 2(<i>x</i> − 2) = 10. So 5<i>x</i> + 2 = 10 and <i>x</i> = 8/5 = <b>1.6</b>. It is not 2 or −2, so it is valid. (Enter 1.6 or 8/5.)</p>',
      trap: 'Forgetting to multiply the right side by the common denominator.' },
    { id: 'sat-pr-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'work rate', facets: F,
      q: '<p>One pump can fill a tank in 8 hours. A second pump can fill the same tank in 12 hours. If both pumps work together, how many hours will they take to fill the tank?</p>',
      options: ['4.8', '10', '20', '4'], answer: 0,
      sol: '<p>In one hour the pumps fill 1/8 + 1/12 = 3/24 + 2/24 = 5/24 of the tank. The time is the reciprocal: 24/5 = <b>4.8</b> hours. Working together must be quicker than the faster pump alone (under 8 hours), which rules out 10 (the average of the times) and 20 (their sum). The value 4 is just 12 − 8.</p>',
      trap: 'Averaging the two times.' },
    { id: 'sat-pr-009', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'unknown coefficient', facets: F,
      q: '<p>The polynomial <i>p</i>(<i>x</i>) = <i>x</i><sup>3</sup> + <i>kx</i><sup>2</sup> − 4<i>x</i> − 12, where <i>k</i> is a constant, has <i>x</i> − 2 as a factor. What is the value of <i>k</i>?</p>', answer: 3, tol: 0, calc: () => 12 / 4,
      sol: '<p>If <i>x</i> − 2 is a factor then <i>p</i>(2) = 0: 8 + 4<i>k</i> − 8 − 12 = 0, so 4<i>k</i> = 12 and <i>k</i> = <b>3</b>. Check: <i>p</i>(<i>x</i>) = (<i>x</i> − 2)(<i>x</i> + 2)(<i>x</i> + 3).</p>',
      trap: 'Using p(−2) = 0.' },
    { id: 'sat-pr-010', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: 'graph features', facets: F,
      q: '<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = (<i>x</i><sup>2</sup> + <i>x</i> − 6)/(<i>x</i><sup>2</sup> − <i>x</i> − 2). Which statement about the graph of <i>f</i> is true?</p>',
      options: ['It has vertical asymptotes at <i>x</i> = −1 and <i>x</i> = 2.', 'It has a vertical asymptote at <i>x</i> = 2 and a hole at <i>x</i> = −1.', 'It has a vertical asymptote at <i>x</i> = −1 and a hole at <i>x</i> = 2.', 'It has a hole at <i>x</i> = 2 and no asymptotes.'], answer: 2,
      sol: '<p>Factor: the numerator is (<i>x</i> + 3)(<i>x</i> − 2) and the denominator is (<i>x</i> − 2)(<i>x</i> + 1). The factor (<i>x</i> − 2) cancels, leaving a hole at <i>x</i> = 2, while the remaining factor (<i>x</i> + 1) in the denominator still gives a vertical asymptote at <i>x</i> = −1. So <b>an asymptote at −1 and a hole at 2</b>.</p>',
      trap: 'Treating every zero of the denominator as an asymptote.' },
    { id: 'sat-pr-011', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "end behaviour", facets: F,
      q: "<p>As <i>x</i> gets very large in either direction, the values of the polynomial function <i>f</i> decrease without bound (<i>f</i>(<i>x</i>) → −∞ at both ends). Which of the following could define <i>f</i>?</p>",
      options: ["<i>f</i>(<i>x</i>) = <i>x</i>⁴ − 5<i>x</i>²","<i>f</i>(<i>x</i>) = −<i>x</i>⁴ + 5<i>x</i>²","<i>f</i>(<i>x</i>) = <i>x</i>³ − 5<i>x</i>","<i>f</i>(<i>x</i>) = −<i>x</i>³ + 5<i>x</i>"], answer: 1,
      sol: "<p>The end behaviour is set by the leading term. For −∞ at both ends, the degree must be even (both ends point the same way) and the leading coefficient negative: −<i>x</i>⁴ + 5<i>x</i>². The positive even case (<i>x</i>⁴) goes to +∞ at both ends. The odd-degree choices go in opposite directions at the two ends.</p>",
      trap: "Forgetting that an odd-degree polynomial has opposite end behaviours." },
    { id: 'sat-pr-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "sum of cubes", facets: F,
      q: "<p>Which expression is equivalent to (<i>x</i>³ − 8)/(<i>x</i> − 2) for all <i>x</i> ≠ 2?</p>",
      options: ["<i>x</i>² − 2<i>x</i> + 4","<i>x</i>² + 4","<i>x</i>² − 4","<i>x</i>² + 2<i>x</i> + 4"], answer: 3,
      sol: "<p>A difference of cubes factors as <i>a</i>³ − <i>b</i>³ = (<i>a</i> − <i>b</i>)(<i>a</i>² + <i>ab</i> + <i>b</i>²). With <i>a</i> = <i>x</i> and <i>b</i> = 2: <i>x</i>³ − 8 = (<i>x</i> − 2)(<i>x</i>² + 2<i>x</i> + 4). Cancel <i>x</i> − 2 to get <b><i>x</i>² + 2<i>x</i> + 4</b>. Check by multiplication: (<i>x</i> − 2)(<i>x</i>² + 2<i>x</i> + 4) = <i>x</i>³ + 2<i>x</i>² + 4<i>x</i> − 2<i>x</i>² − 4<i>x</i> − 8 = <i>x</i>³ − 8.</p>",
      trap: "Using the sign pattern for a sum of cubes, or writing <i>x</i>² − 4." },
    { id: 'sat-pr-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "work rate", facets: F,
      q: "<p>An inlet pipe can fill a tank in 6 hours. A drain at the bottom can empty the full tank in 10 hours. If both are open at the same time and the tank starts empty, how many hours does it take to fill the tank?</p>",
      options: ["4","15","3.75","8"], answer: 1,
      sol: "<p>In one hour the inlet fills 1/6 of the tank and the drain removes 1/10, so the net gain is 1/6 − 1/10 = 5/30 − 3/30 = 1/15 of the tank per hour. The tank fills in <b>15</b> hours. Adding the rates (1/6 + 1/10) would give 3.75 hours, which treats the drain as another inlet, and 4 and 8 come from averaging the times.</p>",
      trap: "Adding the drain rate instead of subtracting it." },
    { id: 'sat-pr-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "extraneous root", facets: F,
      q: "<i>x</i>²/(<i>x</i> − 3) = 9/(<i>x</i> − 3) + 2<p>What is the set of all solutions to the equation above?</p>",
      options: ["3 only","−1 and 3","−1 only","There are no solutions"], answer: 2,
      sol: "<p>Multiply both sides by <i>x</i> − 3 (with <i>x</i> ≠ 3): <i>x</i>² = 9 + 2(<i>x</i> − 3) = 2<i>x</i> + 3. Then <i>x</i>² − 2<i>x</i> − 3 = 0, which factors as (<i>x</i> − 3)(<i>x</i> + 1) = 0, so <i>x</i> = 3 or <i>x</i> = −1. But <i>x</i> = 3 makes the denominators zero, so it is extraneous. The only solution is <b>−1</b>. Check: 1/(−4) = 9/(−4) + 2 is −0.25 = −2.25 + 2 ✓.</p>",
      trap: "Keeping <i>x</i> = 3, which makes the original denominators zero." },
    { id: 'sat-pr-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "find a value from zeros", facets: F,
      q: "<p>The polynomial <i>p</i>(<i>x</i>) = <i>x</i>³ + <i>ax</i>² + <i>bx</i> − 6 is divisible by both <i>x</i> + 1 and <i>x</i> − 3, where <i>a</i> and <i>b</i> are constants. What is the value of <i>p</i>(1)?</p>",
      options: ["−6","0","−8","−12"], answer: 3,
      sol: "<p>Divisibility means <i>p</i>(−1) = 0 and <i>p</i>(3) = 0. From <i>p</i>(−1): −1 + <i>a</i> − <i>b</i> − 6 = 0, so <i>a</i> − <i>b</i> = 7. From <i>p</i>(3): 27 + 9<i>a</i> + 3<i>b</i> − 6 = 0, so 3<i>a</i> + <i>b</i> = −7. Add the two equations: 4<i>a</i> = 0, so <i>a</i> = 0 and <i>b</i> = −7. Then <i>p</i>(<i>x</i>) = <i>x</i>³ − 7<i>x</i> − 6 and <i>p</i>(1) = 1 − 7 − 6 = <b>−12</b>. (The third zero is −2, since the product of the zeros is 6.)</p>",
      trap: "Assuming <i>p</i>(1) = 0 because 1 looks like a zero; only −1, 3 and −2 are zeros." },
    { id: 'sat-pr-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "no solution", facets: F,
      q: "<p>(<i>x</i> + <i>k</i>)/(<i>x</i> − 2) = 3</p><p>In the equation above, <i>k</i> is a constant. For which value of <i>k</i> does the equation have no solution?</p>",
      options: ["−2","2","6","−6"], answer: 0,
      sol: "<p>For <i>x</i> ≠ 2 multiply by <i>x</i> − 2: <i>x</i> + <i>k</i> = 3<i>x</i> − 6, so <i>x</i> = (<i>k</i> + 6)/2. This is a valid solution unless it equals 2, the excluded value. (<i>k</i> + 6)/2 = 2 gives <i>k</i> = −2. For <i>k</i> = −2 the only candidate is <i>x</i> = 2, which makes the denominator zero, so there is no solution. For every other <i>k</i> the equation has exactly one solution.</p>",
      trap: "Looking for a value that makes the equation false instead of one that makes the only candidate extraneous." },
    { id: 'sat-pr-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "remainder", facets: F,
      q: "<p>When the polynomial <i>p</i>(<i>x</i>) = <i>x</i>³ − 4<i>x</i> + <i>k</i>, where <i>k</i> is a constant, is divided by <i>x</i> + 2, the remainder is 5. What is the value of <i>k</i>?</p>", answer: 5, tol: 0, calc: ()=>5-(-8+8),
      sol: "<p>By the remainder theorem the remainder equals <i>p</i>(−2). Compute <i>p</i>(−2) = (−2)³ − 4(−2) + <i>k</i> = −8 + 8 + <i>k</i> = <i>k</i>. Setting this equal to 5 gives <i>k</i> = <b>5</b>.</p>",
      trap: "Evaluating at <i>x</i> = 2 instead of <i>x</i> = −2." },
    { id: 'sat-pr-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "rational equation", facets: F,
      q: "<p>1/(<i>x</i> − 1) + 1/(<i>x</i> + 1) = 4/3</p><p>What is the positive solution of the equation above?</p>", answer: 2, tol: 0, calc: ()=>2,
      sol: "<p>Combine on the left: ((<i>x</i> + 1) + (<i>x</i> − 1))/((<i>x</i> − 1)(<i>x</i> + 1)) = 2<i>x</i>/(<i>x</i>² − 1). Set this equal to 4/3 and cross-multiply: 6<i>x</i> = 4<i>x</i>² − 4, so 2<i>x</i>² − 3<i>x</i> − 2 = 0, which factors as (2<i>x</i> + 1)(<i>x</i> − 2) = 0. The solutions are <i>x</i> = −1/2 and <i>x</i> = 2. The positive solution is <b>2</b>. Check: 1/1 + 1/3 = 4/3.</p>",
      trap: "Adding the denominators instead of finding a common denominator." },
    { id: 'sat-pr-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "asymptotes", facets: F,
      q: "<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = (<i>ax</i> + 3)/(<i>x</i> − <i>b</i>), where <i>a</i> and <i>b</i> are constants. The graph of <i>y</i> = <i>f</i>(<i>x</i>) has a vertical asymptote at <i>x</i> = 2 and a horizontal asymptote at <i>y</i> = 3. What is the value of <i>f</i>(1)?</p>", answer: -6, tol: 0, calc: ()=>(3*1+3)/(1-2),
      sol: "<p>The vertical asymptote is where the denominator is zero, so <i>b</i> = 2. For large |<i>x</i>| the function behaves like <i>ax</i>/<i>x</i> = <i>a</i>, so the horizontal asymptote is <i>y</i> = <i>a</i> = 3. Then <i>f</i>(<i>x</i>) = (3<i>x</i> + 3)/(<i>x</i> − 2) and <i>f</i>(1) = 6/(−1) = <b>−6</b>.</p>",
      trap: "Using <i>x</i> + <i>b</i> in the denominator, which puts the asymptote at −<i>b</i>." },
  ],
}, ['sat-pr-g01', 'sat-pr-g03', 'sat-pr-g05']);
