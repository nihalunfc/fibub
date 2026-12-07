// SAT Math · Advanced math · equivalent expressions: expanding, factoring, combining. Original (fibub).
import { int, nz, choose, shuffleOpts, fmt, lin, quad, term, v, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'advanced' };
const X = v('x');
const br = (a, b) => `(${lin(a, b)})`;

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'equivalent-expressions',
  gens: [
    { id: 'sat-ee-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'expand', facets: F, format: 'numeric',
      make(r) {
        const a = nz(r, 1, 5), b = nz(r, -9, 9), c = nz(r, 1, 5), d = nz(r, -9, 9), ask = choose(r, ['b', 'c', 'a + b + c']);
        const A = a * c, B = a * d + b * c, C = b * d, ans = ask === 'b' ? B : ask === 'c' ? C : A + B + C;
        return { q: `<p>The expression ${br(a, b)}${br(c, d)} is equivalent to ${v('a')}${X}<sup>2</sup> + ${v('b')}${X} + ${v('c')}, where ${v('a')}, ${v('b')} and ${v('c')} are constants. What is the value of ${ask === 'a + b + c' ? `${v('a')} + ${v('b')} + ${v('c')}` : v(ask)}?</p>`, answer: ans, tol: 0, a, b, c, d, ask,
          sol: steps(`Multiply every term in the first bracket by every term in the second: ${fmt(a)}·${fmt(c)}${X}<sup>2</sup> + ${fmt(a)}·${fmt(d)}${X} + ${fmt(b)}·${fmt(c)}${X} + ${fmt(b)}·${fmt(d)}.`, `Collect: ${quad(A, B, C)}.`,
            ask === 'a + b + c' ? `${v('a')} + ${v('b')} + ${v('c')} = ${fmt(A)} + ${fmt(B)} + ${fmt(C)} = <b>${fmt(ans)}</b>. Shortcut: it is the value of the expression at ${X} = 1: ${fmt(a + b)} × ${fmt(c + d)} = ${fmt((a + b) * (c + d))}.` : `So ${v(ask)} = <b>${fmt(ans)}</b>.`),
          trap: 'Multiplying only the first terms and the last terms (forgetting the two middle products).' };
      },
      verify: (p) => { const A = p.a * p.c, B = p.a * p.d + p.b * p.c, C = p.b * p.d; return p.ask === 'b' ? B : p.ask === 'c' ? C : A + B + C; } },
    { id: 'sat-ee-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'difference of squares', facets: F, format: 'numeric',
      make(r) {
        const s = int(r, 3, 15), d = int(r, 1, s - 1), ask = choose(r, ['diff', 'prod']);
        const prod = s * d;
        return ask === 'diff'
          ? { q: `<p>If ${v('a')}<sup>2</sup> − ${v('b')}<sup>2</sup> = ${prod} and ${v('a')} + ${v('b')} = ${s}, what is the value of ${v('a')} − ${v('b')}?</p>`, answer: d, tol: 0, s, prod, ask,
            sol: steps(`${v('a')}<sup>2</sup> − ${v('b')}<sup>2</sup> = (${v('a')} + ${v('b')})(${v('a')} − ${v('b')}).`, `So ${prod} = ${s}(${v('a')} − ${v('b')}).`, `${v('a')} − ${v('b')} = ${prod} ÷ ${s} = <b>${d}</b>.`) }
          : { q: `<p>If ${v('a')} + ${v('b')} = ${s} and ${v('a')} − ${v('b')} = ${d}, what is the value of ${v('a')}<sup>2</sup> − ${v('b')}<sup>2</sup>?</p>`, answer: prod, tol: 0, s, d, ask,
            sol: steps(`${v('a')}<sup>2</sup> − ${v('b')}<sup>2</sup> = (${v('a')} + ${v('b')})(${v('a')} − ${v('b')}).`, `= ${s} × ${d} = <b>${prod}</b>.`) };
      },
      verify: (p) => (p.ask === 'diff' ? p.prod / p.s : p.s * p.d) },
    { id: 'sat-ee-g03', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'combine', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 2, 6), b = nz(r, -9, 9), c = int(r, 2, 6), d = nz(r, -9, 9), ask = choose(r, ['p', 'q']);
        const P = a - c, Q = a * b - c * d;
        return { q: `<p>The expression ${a}${br(1, b)} − ${c}${br(1, d)} can be written as ${v('p')}${X} + ${v('q')}, where ${v('p')} and ${v('q')} are constants. What is the value of ${v(ask)}?</p>`, answer: ask === 'p' ? P : Q, tol: 0, a, b, c, d, ask,
          sol: steps(`Expand: ${lin(a, a * b)} − ${c}${X} ${term(-c * d)}. The minus sign multiplies both terms in the second bracket.`, `Collect: ${lin(P, Q)}.`, `So ${v(ask)} = <b>${fmt(ask === 'p' ? P : Q)}</b>.`),
          trap: 'Writing − c(x + d) as − cx + cd: the sign of the second term must change too.' };
      },
      verify: (p) => (p.ask === 'p' ? p.a - p.c : p.a * p.b - p.c * p.d) },
    { id: 'sat-ee-g04', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'factor', facets: F, format: 'single',
      make(r) {
        const m = nz(r, -9, 9), n = nz(r, -9, 9), k = choose(r, [1, 1, 2, 3]);
        const right = `${k === 1 ? '' : k}${br(1, m)}${br(1, n)}`;
        const o = shuffleOpts(r, right, [`${k === 1 ? '' : k}${br(1, -m)}${br(1, -n)}`, `${k === 1 ? '' : k}${br(1, m)}${br(1, -n)}`, `${k === 1 ? '' : k}${br(1, m + n)}${br(1, m * n)}`, `${k === 1 ? '' : k}${br(1, -m)}${br(1, n)}`]);
        return { q: `<p>Which expression is equivalent to ${quad(k, k * (m + n), k * m * n)}?</p>`, ...o,
          sol: steps(k === 1 ? 'Look for two numbers that multiply to the constant and add to the coefficient of x.' : `Take out the common factor ${k} first: ${k}(${quad(1, m + n, m * n)}).`, `${fmt(m)} × ${fmt(n)} = ${fmt(m * n)} and ${fmt(m)} + ${fmt(n)} = ${fmt(m + n)}.`, `So the expression is <b>${right}</b>. Check by expanding.`),
          trap: 'Getting the signs of the two numbers the wrong way round. Expand your answer to check.' };
      } },
    { id: 'sat-ee-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'perfect square', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 1, 6), b = nz(r, -9, 9), ask = choose(r, ['k', 'c']);
        return { q: ask === 'k' ? `<p>If (${lin(a, b)})<sup>2</sup> = ${fmt(a * a)}${X}<sup>2</sup> + ${v('k')}${X} + ${fmt(b * b)} for all values of ${X}, what is the value of ${v('k')}?</p>`
          : `<p>The expression ${quad(a * a, 2 * a * b, 0)} + ${v('c')} is a perfect square for all values of ${X}. If ${v('c')} is a positive constant, what is the value of ${v('c')}?</p>`,
          answer: ask === 'k' ? 2 * a * b : b * b, tol: 0, a, b, ask,
          sol: steps(`(${v('p')} + ${v('q')})<sup>2</sup> = ${v('p')}<sup>2</sup> + 2${v('p')}${v('q')} + ${v('q')}<sup>2</sup>, not just ${v('p')}<sup>2</sup> + ${v('q')}<sup>2</sup>.`, `Here ${v('p')} = ${fmt(a)}${X} and ${v('q')} = ${fmt(b)}, so (${lin(a, b)})<sup>2</sup> = ${quad(a * a, 2 * a * b, b * b)}.`, `So ${v(ask)} = <b>${fmt(ask === 'k' ? 2 * a * b : b * b)}</b>.`),
          trap: 'Squaring each term separately: (p + q)² is not p² + q².' };
      },
      verify: (p) => (p.ask === 'k' ? 2 * p.a * p.b : p.b * p.b) },
  ],
  items: [
    { id: 'sat-ee-001', type: 'mcq', marks: 1, level: 1, exams: ['sat'], sub: 'combine', facets: F,
      q: '<p>Which expression is equivalent to (4<i>x</i><sup>2</sup> − 3<i>x</i> + 7) − (<i>x</i><sup>2</sup> + 5<i>x</i> − 2)?</p>',
      options: ['3<i>x</i><sup>2</sup> − 8<i>x</i> + 9', '3<i>x</i><sup>2</sup> + 2<i>x</i> + 5', '3<i>x</i><sup>2</sup> − 8<i>x</i> + 5', '5<i>x</i><sup>2</sup> + 2<i>x</i> + 9'], answer: 0,
      sol: '<p>Subtracting a bracket changes every sign inside it: 4<i>x</i><sup>2</sup> − 3<i>x</i> + 7 − <i>x</i><sup>2</sup> − 5<i>x</i> + 2 = 3<i>x</i><sup>2</sup> − 8<i>x</i> + 9.</p>' },
    { id: 'sat-ee-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'factor', facets: F,
      q: '<p>Which expression is a factor of 6<i>x</i><sup>2</sup> + 7<i>x</i> − 20?</p>',
      options: ['3<i>x</i> − 4', '3<i>x</i> + 4', '2<i>x</i> − 5', '6<i>x</i> + 5'], answer: 0,
      sol: '<p>6<i>x</i><sup>2</sup> + 7<i>x</i> − 20 = (3<i>x</i> − 4)(2<i>x</i> + 5). Check: 6<i>x</i><sup>2</sup> + 15<i>x</i> − 8<i>x</i> − 20. A quick test: a factor 3<i>x</i> − 4 means <i>x</i> = 4/3 makes the expression zero: 6(16/9) + 28/3 − 20 = 32/3 + 28/3 − 20 = 0. ✓</p>' },
    { id: 'sat-ee-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'expand', facets: F,
      q: '<p>Which of the following is equivalent to (3<i>x</i> + 2)(<i>x</i> − 4)?</p>',
      options: ['3<i>x</i><sup>2</sup> − 12<i>x</i> − 8', '3<i>x</i><sup>2</sup> + 14<i>x</i> − 8', '3<i>x</i><sup>2</sup> − 10<i>x</i> − 8', '3<i>x</i><sup>2</sup> − 10<i>x</i> + 8'], answer: 2,
      sol: '<p>Multiply each term: 3<i>x</i> · <i>x</i> = 3<i>x</i><sup>2</sup>; 3<i>x</i> · (−4) = −12<i>x</i>; 2 · <i>x</i> = 2<i>x</i>; 2 · (−4) = −8. Combine −12<i>x</i> + 2<i>x</i> = −10<i>x</i>: <b>3<i>x</i><sup>2</sup> − 10<i>x</i> − 8</b>. Forgetting the 2<i>x</i> term gives −12<i>x</i>.</p>' },
    { id: 'sat-ee-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'combine', facets: F,
      q: '<p>The expression 4(2<i>x</i> − 3) + 5(<i>x</i> + 2) can be written as <i>ax</i> + <i>b</i>, where <i>a</i> and <i>b</i> are constants. What is the value of <i>a</i> + <i>b</i>?</p>', answer: 11, tol: 0, calc: () => 13 + (-2),
      sol: '<p>Expand: 8<i>x</i> − 12 + 5<i>x</i> + 10 = 13<i>x</i> − 2. So <i>a</i> = 13 and <i>b</i> = −2, and <i>a</i> + <i>b</i> = <b>11</b>.</p>',
      trap: 'Giving only a (13) or b (−2).' },
    { id: 'sat-ee-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'factor', facets: F,
      q: '<p>Which of the following is equivalent to 6<i>x</i><sup>2</sup> + 7<i>x</i> − 3?</p>',
      options: ['(3<i>x</i> + 1)(2<i>x</i> − 3)', '(3<i>x</i> − 1)(2<i>x</i> + 3)', '(6<i>x</i> − 1)(<i>x</i> + 3)', '(3<i>x</i> + 3)(2<i>x</i> − 1)'], answer: 1,
      sol: '<p>Find two numbers that multiply to 6 × (−3) = −18 and add to 7: 9 and −2. Split the middle term: 6<i>x</i><sup>2</sup> + 9<i>x</i> − 2<i>x</i> − 3 = 3<i>x</i>(2<i>x</i> + 3) − (2<i>x</i> + 3) = (3<i>x</i> − 1)(2<i>x</i> + 3). Expanding (3<i>x</i> + 1)(2<i>x</i> − 3) gives −7<i>x</i>; (6<i>x</i> − 1)(<i>x</i> + 3) gives 17<i>x</i>; (3<i>x</i> + 3)(2<i>x</i> − 1) gives only 3<i>x</i> as its middle term.</p>' },
    { id: 'sat-ee-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'simplify rational', facets: F,
      q: '<p>For <i>x</i> &gt; 3, which expression is equivalent to (<i>x</i><sup>2</sup> − 9)/(<i>x</i><sup>2</sup> + 6<i>x</i> + 9)?</p>',
      options: ['(<i>x</i> − 3)/(<i>x</i> + 9)', '−1/(<i>x</i> + 1)', '(<i>x</i> + 3)/(<i>x</i> − 3)', '(<i>x</i> − 3)/(<i>x</i> + 3)'], answer: 3,
      sol: '<p>Factor: <i>x</i><sup>2</sup> − 9 = (<i>x</i> − 3)(<i>x</i> + 3) and <i>x</i><sup>2</sup> + 6<i>x</i> + 9 = (<i>x</i> + 3)<sup>2</sup>. Cancel one (<i>x</i> + 3): <b>(<i>x</i> − 3)/(<i>x</i> + 3)</b>. Cancelling terms such as <i>x</i><sup>2</sup> (not factors) is not allowed, which is where the other options come from.</p>',
      trap: 'Cancelling x² or the 9 as if they were common factors.' },
    { id: 'sat-ee-007', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'add rational', facets: F,
      q: '<p>Which expression is equivalent to <i>x</i>/(<i>x</i> − 2) + 3/(<i>x</i> + 1), where <i>x</i> ≠ 2 and <i>x</i> ≠ −1?</p>',
      options: ['(<i>x</i><sup>2</sup> + 4<i>x</i> − 6)/((<i>x</i> − 2)(<i>x</i> + 1))', '(<i>x</i> + 3)/((<i>x</i> − 2)(<i>x</i> + 1))', '(<i>x</i> + 3)/(2<i>x</i> − 1)', '(<i>x</i><sup>2</sup> + 4<i>x</i> + 6)/((<i>x</i> − 2)(<i>x</i> + 1))'], answer: 0,
      sol: '<p>Use the common denominator (<i>x</i> − 2)(<i>x</i> + 1): <i>x</i>(<i>x</i> + 1) + 3(<i>x</i> − 2) = <i>x</i><sup>2</sup> + <i>x</i> + 3<i>x</i> − 6 = <i>x</i><sup>2</sup> + 4<i>x</i> − 6. So the result is <b>(<i>x</i><sup>2</sup> + 4<i>x</i> − 6)/((<i>x</i> − 2)(<i>x</i> + 1))</b>. Adding numerators and denominators separately gives (<i>x</i> + 3)/(2<i>x</i> − 1), and the last option has a sign slip: 3(<i>x</i> − 2) = 3<i>x</i> − 6.</p>',
      trap: 'Adding the numerators and the denominators separately.' },
    { id: 'sat-ee-008', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'perfect square', facets: F,
      q: '<p>The expression 4<i>x</i><sup>2</sup> + <i>kx</i> + 49 is a perfect square of a binomial, and <i>k</i> is a positive constant. What is the value of <i>k</i>?</p>', answer: 28, tol: 0, calc: () => 2 * 2 * 7,
      sol: '<p>A perfect square is (2<i>x</i> + 7)<sup>2</sup> = 4<i>x</i><sup>2</sup> + 28<i>x</i> + 49, because 2 × (2<i>x</i>)(7) = 28<i>x</i>. So <i>k</i> = <b>28</b>. (<i>k</i> = −28 would come from (2<i>x</i> − 7)<sup>2</sup>, but <i>k</i> is positive.)</p>',
      trap: 'Answering 14, which is only 2 × 7, forgetting the 2 in 2x.' },
    { id: 'sat-ee-009', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'expand and combine', facets: F,
      q: '<p>Which expression is equivalent to 2(<i>x</i> + 3)<sup>2</sup> − 5(<i>x</i> − 1)?</p>',
      options: ['2<i>x</i><sup>2</sup> + 7<i>x</i> + 13', '2<i>x</i><sup>2</sup> − 5<i>x</i> + 23', '2<i>x</i><sup>2</sup> + 7<i>x</i> + 23', '4<i>x</i><sup>2</sup> + 19<i>x</i> + 41'], answer: 2,
      sol: '<p>(<i>x</i> + 3)<sup>2</sup> = <i>x</i><sup>2</sup> + 6<i>x</i> + 9, so 2(<i>x</i> + 3)<sup>2</sup> = 2<i>x</i><sup>2</sup> + 12<i>x</i> + 18. Then −5(<i>x</i> − 1) = −5<i>x</i> + 5. Total: 2<i>x</i><sup>2</sup> + 7<i>x</i> + 23. The option ending +13 forgets that −5 × −1 = +5; 2<i>x</i><sup>2</sup> − 5<i>x</i> + 23 forgets the middle term of the square; the last squares the 2 as well.</p>',
      trap: 'Writing (x + 3)² as x² + 9.' },
    { id: 'sat-ee-010', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'identities', facets: F,
      q: '<p>The numbers <i>a</i> and <i>b</i> satisfy <i>a</i> + <i>b</i> = 6 and <i>a</i><sup>3</sup> + <i>b</i><sup>3</sup> = 72. What is the value of <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup>?</p>', answer: 20, tol: 0, calc: () => 36 - 2 * ((216 - 72) / 18),
      sol: '<p>Use (<i>a</i> + <i>b</i>)<sup>3</sup> = <i>a</i><sup>3</sup> + <i>b</i><sup>3</sup> + 3<i>ab</i>(<i>a</i> + <i>b</i>). Then 216 = 72 + 18<i>ab</i>, so <i>ab</i> = 8. Now <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup> = (<i>a</i> + <i>b</i>)<sup>2</sup> − 2<i>ab</i> = 36 − 16 = <b>20</b>. (Here <i>a</i> and <i>b</i> are 2 and 4, and 4 + 16 = 20.)</p>',
      trap: 'Believing that a² + b² = (a + b)² = 36.' },
    { id: 'sat-ee-011', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "distribute", facets: F,
      q: "<p>Which expression is equivalent to 3(2<i>x</i> − 1) − (<i>x</i> − 5)?</p>",
      options: ["5<i>x</i> − 8","5<i>x</i> + 2","7<i>x</i> + 2","5<i>x</i> − 2"], answer: 1,
      sol: "<p>Distribute: 3(2<i>x</i> − 1) = 6<i>x</i> − 3, and −(<i>x</i> − 5) = −<i>x</i> + 5. Add: 6<i>x</i> − <i>x</i> − 3 + 5 = <b>5<i>x</i> + 2</b>. The option 5<i>x</i> − 8 treats the second bracket as −<i>x</i> − 5, and 7<i>x</i> + 2 adds <i>x</i> instead of subtracting it.</p>",
      trap: "Not changing the sign of the −5 inside the second bracket." },
    { id: 'sat-ee-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "difference of squares", facets: F,
      q: "<p>Which expression is equivalent to 9<i>x</i>² − 49<i>y</i>²?</p>",
      options: ["(3<i>x</i> − 7<i>y</i>)²","(9<i>x</i> + 49<i>y</i>)(<i>x</i> − <i>y</i>)","(3<i>x</i> + 7<i>y</i>)²","(3<i>x</i> + 7<i>y</i>)(3<i>x</i> − 7<i>y</i>)"], answer: 3,
      sol: "<p>Both terms are perfect squares: 9<i>x</i>² = (3<i>x</i>)² and 49<i>y</i>² = (7<i>y</i>)². A difference of squares factors as (<i>a</i> + <i>b</i>)(<i>a</i> − <i>b</i>), so the expression is (3<i>x</i> + 7<i>y</i>)(3<i>x</i> − 7<i>y</i>). Multiplying out confirms it: the middle terms 21<i>xy</i> and −21<i>xy</i> cancel. The squared binomials would give middle terms ±42<i>xy</i> instead.</p>",
      trap: "Treating the difference of squares as a perfect-square trinomial." },
    { id: 'sat-ee-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "find a coefficient", facets: F,
      q: "<p>The expression (<i>x</i> + <i>k</i>)(<i>x</i> − 5) is equivalent to <i>x</i>² + <i>mx</i> − 20, where <i>k</i> and <i>m</i> are constants. What is the value of <i>m</i>?</p>",
      options: ["1","−1","9","−9"], answer: 1,
      sol: "<p>Expanding gives <i>x</i>² + (<i>k</i> − 5)<i>x</i> − 5<i>k</i>. Matching the constant terms: −5<i>k</i> = −20, so <i>k</i> = 4. Then <i>m</i> = <i>k</i> − 5 = 4 − 5 = <b>−1</b>. The value 9 comes from adding 4 and 5 instead of subtracting.</p>",
      trap: "Adding the two numbers in the brackets instead of combining 4 and −5." },
    { id: 'sat-ee-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "expand and subtract", facets: F,
      q: "<p>Which expression is equivalent to (2<i>x</i> − 3)(<i>x</i> + 4) − (<i>x</i> − 2)²?</p>",
      options: ["<i>x</i>² + <i>x</i> − 8","<i>x</i>² − <i>x</i> − 16","<i>x</i>² + 9<i>x</i> − 16","<i>x</i>² + 9<i>x</i> − 8"], answer: 2,
      sol: "<p>Expand the product: (2<i>x</i> − 3)(<i>x</i> + 4) = 2<i>x</i>² + 8<i>x</i> − 3<i>x</i> − 12 = 2<i>x</i>² + 5<i>x</i> − 12. Expand the square: (<i>x</i> − 2)² = <i>x</i>² − 4<i>x</i> + 4. Subtract the square from the product: 2<i>x</i>² + 5<i>x</i> − 12 − <i>x</i>² + 4<i>x</i> − 4 = <b><i>x</i>² + 9<i>x</i> − 16</b>. The option ending in −8 comes from writing (<i>x</i> − 2)² as <i>x</i>² − 4<i>x</i> − 4, and the other options come from sign slips in the same expansion.</p>",
      trap: "Writing (<i>x</i> − 2)² as <i>x</i>² − 4 and not distributing the minus sign." },
    { id: 'sat-ee-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "rational subtraction", facets: F,
      q: "<p>Which expression is equivalent to 2/(<i>x</i> + 3) − 1/(<i>x</i> − 1), where <i>x</i> ≠ −3 and <i>x</i> ≠ 1?</p>",
      options: ["(<i>x</i> + 1)/((<i>x</i> + 3)(<i>x</i> − 1))","1/((<i>x</i> + 3)(<i>x</i> − 1))","(<i>x</i> − 5)/(<i>x</i> + 3)","(<i>x</i> − 5)/((<i>x</i> + 3)(<i>x</i> − 1))"], answer: 3,
      sol: "<p>Use the common denominator (<i>x</i> + 3)(<i>x</i> − 1): 2(<i>x</i> − 1) − 1(<i>x</i> + 3) over (<i>x</i> + 3)(<i>x</i> − 1). The numerator is 2<i>x</i> − 2 − <i>x</i> − 3 = <i>x</i> − 5. So the expression equals <b>(<i>x</i> − 5)/((<i>x</i> + 3)(<i>x</i> − 1))</b>. The option with <i>x</i> + 1 forgets to subtract the whole second numerator (it computes 2<i>x</i> − 2 − <i>x</i> + 3), and the option with denominator <i>x</i> + 3 drops a factor.</p>",
      trap: "Subtracting only the <i>x</i> of the second numerator, not the 3." },
    { id: 'sat-ee-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "exponent identity", facets: F,
      q: "<p>For <i>x</i> > 0, which expression is equivalent to (√<i>x</i> + 1/√<i>x</i>)² − (√<i>x</i> − 1/√<i>x</i>)²?</p>",
      options: ["4","2<i>x</i>","4<i>x</i>","2 + 2/<i>x</i>"], answer: 0,
      sol: "<p>Let <i>a</i> = √<i>x</i> and <i>b</i> = 1/√<i>x</i>. The expression is (<i>a</i> + <i>b</i>)² − (<i>a</i> − <i>b</i>)² = 4<i>ab</i> (the <i>a</i>² and <i>b</i>² terms cancel). Since <i>ab</i> = √<i>x</i> · 1/√<i>x</i> = 1, the whole expression equals <b>4</b>, a constant. Expanding directly: (<i>x</i> + 2 + 1/<i>x</i>) − (<i>x</i> − 2 + 1/<i>x</i>) = 4.</p>",
      trap: "Forgetting that the middle terms 2 and −2 add up to 4 once the second bracket is subtracted." },
    { id: 'sat-ee-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "find constants", facets: F,
      q: "<p>The expression (2<i>x</i> + <i>a</i>)(<i>x</i> − 3) is equivalent to 2<i>x</i>² + <i>bx</i> − 12, where <i>a</i> and <i>b</i> are constants. What is the value of <i>a</i> + <i>b</i>?</p>", answer: 2, tol: 0, calc: ()=>{const a=4,b=a-6;return a+b;},
      sol: "<p>Expanding gives 2<i>x</i>² + (<i>a</i> − 6)<i>x</i> − 3<i>a</i>. Match the constants: −3<i>a</i> = −12, so <i>a</i> = 4. Match the <i>x</i> terms: <i>b</i> = <i>a</i> − 6 = −2. Then <i>a</i> + <i>b</i> = 4 + (−2) = <b>2</b>.</p>",
      trap: "Forgetting the −6<i>x</i> from 2<i>x</i> · (−3) when finding <i>b</i>." },
    { id: 'sat-ee-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "ratio identity", facets: F,
      q: "<p>The positive numbers <i>a</i> and <i>b</i> satisfy <i>a</i>/<i>b</i> + <i>b</i>/<i>a</i> = 7. What is the value of (<i>a</i> + <i>b</i>)²/(<i>ab</i>)?</p>", answer: 9, tol: 0, calc: ()=>7+2,
      sol: "<p>Combine the fractions: <i>a</i>/<i>b</i> + <i>b</i>/<i>a</i> = (<i>a</i>² + <i>b</i>²)/(<i>ab</i>) = 7. The target is (<i>a</i>² + 2<i>ab</i> + <i>b</i>²)/(<i>ab</i>) = (<i>a</i>² + <i>b</i>²)/(<i>ab</i>) + 2<i>ab</i>/(<i>ab</i>) = 7 + 2 = <b>9</b>. No values of <i>a</i> and <i>b</i> are needed.</p>",
      trap: "Trying to find <i>a</i> and <i>b</i> separately; they are not determined, but the expression is." },
    { id: 'sat-ee-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "power identity", facets: F,
      q: "<p>The real number <i>x</i> satisfies <i>x</i>² − 3<i>x</i> + 1 = 0. What is the value of <i>x</i>³ + 1/<i>x</i>³?</p>", answer: 18, tol: 0, calc: ()=>27-9,
      sol: "<p>Divide the equation by <i>x</i> (note <i>x</i> ≠ 0): <i>x</i> − 3 + 1/<i>x</i> = 0, so <i>x</i> + 1/<i>x</i> = 3. Cube both sides: <i>x</i>³ + 3<i>x</i> + 3/<i>x</i> + 1/<i>x</i>³ = 27, that is <i>x</i>³ + 1/<i>x</i>³ + 3(<i>x</i> + 1/<i>x</i>) = 27. So <i>x</i>³ + 1/<i>x</i>³ = 27 − 3(3) = <b>18</b>.</p>",
      trap: "Cubing <i>x</i> + 1/<i>x</i> and forgetting the middle terms 3(<i>x</i> + 1/<i>x</i>)." },
  ],
}, ['sat-ee-g01', 'sat-ee-g04', 'sat-ee-g05']);
