// SAT Math · Advanced math · exponent rules, rational exponents and radical equations. Original (fibub).
import { int, nz, choose, shuffleOpts, fmt, v, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'advanced' };
const X = v('x');

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'radicals-exponents',
  gens: [
    { id: 'sat-re-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'exponent rules', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 2, 9), b = int(r, 2, 6), c = int(r, 1, 9), kind = choose(r, ['mult', 'power', 'div']);
        const n = kind === 'mult' ? a + c : kind === 'power' ? a * b - c : a + b - c;
        const q = kind === 'mult' ? `${X}<sup>${a}</sup> · ${X}<sup>${c}</sup>` : kind === 'power' ? `(${X}<sup>${a}</sup>)<sup>${b}</sup> / ${X}<sup>${c}</sup>` : `${X}<sup>${a}</sup> · ${X}<sup>${b}</sup> / ${X}<sup>${c}</sup>`;
        return { q: `<p>For ${X} &gt; 0, the expression ${q} is equivalent to ${X}<sup>${v('n')}</sup>. What is the value of ${v('n')}?</p>`, answer: n, tol: 0, a, b, c, kind,
          sol: steps('Multiplying powers of the same base adds exponents; a power of a power multiplies them; dividing subtracts.', kind === 'mult' ? `${a} + ${c} = <b>${n}</b>.` : kind === 'power' ? `${a} × ${b} − ${c} = <b>${n}</b>.` : `${a} + ${b} − ${c} = <b>${n}</b>.`),
          trap: 'Multiplying exponents when multiplying powers (x² · x³ is x⁵, not x⁶).' };
      },
      verify: (p) => (p.kind === 'mult' ? p.a + p.c : p.kind === 'power' ? p.a * p.b - p.c : p.a + p.b - p.c) },
    { id: 'sat-re-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'rational exponents', facets: F, format: 'numeric',
      make(r) {
        const [base, root] = choose(r, [[4, 2], [9, 2], [16, 2], [25, 2], [8, 3], [27, 3], [64, 3], [16, 4], [81, 4], [32, 5]]);
        const m = int(r, 1, 3), val = Math.round(base ** (1 / root)) ** m;
        return { q: `<p>What is the value of ${base}<sup>${m}/${root}</sup>?</p>`, answer: val, tol: 0, base, root, m,
          sol: steps(`${v('a')}<sup>${v('m')}/${v('n')}</sup> means: take the ${v('n')}th root, then raise to the ${v('m')}th power.`, `The ${root === 2 ? 'square' : root === 3 ? 'cube' : root + 'th'} root of ${base} is ${Math.round(base ** (1 / root))}.`, `${Math.round(base ** (1 / root))}<sup>${m}</sup> = <b>${val}</b>.`) };
      },
      verify: (p) => Math.round(p.base ** (p.m / p.root)) },
    { id: 'sat-re-g03', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'radical equation', facets: F, format: 'numeric',
      make(r) {
        const b = int(r, 2, 9), a = int(r, -10, 12), k = int(r, 1, 3), x = (b * b - a) / k;
        if (!Number.isInteger(x)) return this.make(r);
        return { q: `<p>√(${k === 1 ? '' : k}${X} ${a < 0 ? '−' : '+'} ${Math.abs(a)}) = ${b}</p><p>What is the solution to the equation above?</p>`, answer: x, tol: 0, a, b, k,
          sol: steps(`Square both sides: ${k === 1 ? '' : k}${X} ${a < 0 ? '−' : '+'} ${Math.abs(a)} = ${b * b}.`, `${k === 1 ? '' : k}${X} = ${b * b - a}${k === 1 ? '' : `, so ${X} = ${fmt(x)}`}.`, `Check: √(${k * x + a}) = ${b}. ✓ So ${X} = <b>${fmt(x)}</b>.`) };
      },
      verify: (p) => (p.b * p.b - p.a) / p.k },
    { id: 'sat-re-g04', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'equivalent radical', facets: F, format: 'single',
      make(r) {
        const s = choose(r, [
          ['x<sup>3/2</sup>', `${X}√${X}`, [`√(${X}<sup>2</sup>)`, `${X}<sup>3</sup>/2`, `∛(${X}<sup>2</sup>)`]],
          ['x<sup>2/3</sup>', `∛(${X}<sup>2</sup>)`, [`√(${X}<sup>3</sup>)`, `${X}<sup>2</sup>/3`, `(2/3)${X}`]],
          ['x<sup>−1/2</sup>', `1/√${X}`, [`−√${X}`, `−${X}/2`, `√(−${X})`]],
          ['√(16x<sup>4</sup>)', `4${X}<sup>2</sup>`, [`8${X}<sup>2</sup>`, `4${X}<sup>4</sup>`, `16${X}<sup>2</sup>`]],
          ['√(50x<sup>2</sup>)', `5${X}√2`, [`25${X}√2`, `5√(2${X})`, `10${X}√5`]],
          ['(8x<sup>6</sup>)<sup>1/3</sup>', `2${X}<sup>2</sup>`, [`2${X}<sup>3</sup>`, `8${X}<sup>2</sup>`, `(8/3)${X}<sup>2</sup>`]],
        ]);
        const o = shuffleOpts(r, s[1], s[2]);
        return { q: `<p>For ${X} &gt; 0, which expression is equivalent to ${s[0].replace(/x/g, X)}?</p>`, ...o,
          sol: `<p>A fractional exponent ${v('m')}/${v('n')} is the ${v('n')}th root of the ${v('m')}th power, and a negative exponent means "one over". Using those rules gives <b>${s[1]}</b>. You can also check by putting ${X} = 4 (or 8) into both expressions on the calculator.</p>` };
      } },
    { id: 'sat-re-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'same base', facets: F, format: 'numeric',
      make(r) {
        const [b, B] = choose(r, [[2, 4], [2, 8], [3, 9], [3, 27], [5, 25], [2, 16]]), k = Math.round(Math.log(B) / Math.log(b));
        const x = int(r, 1, 6), c = int(r, -3, 3), lhs = k * x; // b^(lhs + c) = B^(x) * b^c
        return { q: `<p>If ${B}<sup>${X}</sup> = ${b}<sup>${v('y')}</sup> and ${X} = ${x}, what is the value of ${v('y')}?</p>`, answer: lhs, tol: 0, b, B, x, k,
          sol: steps(`Write ${B} as a power of ${b}: ${B} = ${b}<sup>${k}</sup>.`, `${B}<sup>${X}</sup> = (${b}<sup>${k}</sup>)<sup>${X}</sup> = ${b}<sup>${k}${X}</sup>.`, `So ${v('y')} = ${k}${X} = ${k} × ${x} = <b>${lhs}</b>.`) };
      },
      verify: (p) => p.x * Math.log(p.B) / Math.log(p.b) },
  ],
  items: [
    { id: 'sat-re-001', type: 'mcq', marks: 1, level: 1, exams: ['sat'], sub: 'zero and negative exponents', facets: F,
      q: '<p>What is the value of 5<sup>0</sup> + 2<sup>−3</sup>?</p>', options: ['9/8', '−5', '−3', '1/8'], answer: 0,
      sol: '<p>Any non-zero number to the power 0 is 1. 2<sup>−3</sup> = 1/2<sup>3</sup> = 1/8. So 1 + 1/8 = 9/8.</p>' },
    { id: 'sat-re-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'extraneous', facets: F,
      q: '<p>What are all the solutions to √(<i>x</i> + 6) = <i>x</i>?</p>', options: ['3 only', '−2 only', '−2 and 3', 'There are no solutions'], answer: 0,
      sol: '<p>Square both sides: <i>x</i> + 6 = <i>x</i><sup>2</sup>, so <i>x</i><sup>2</sup> − <i>x</i> − 6 = 0 and (<i>x</i> − 3)(<i>x</i> + 2) = 0. Check: √9 = 3 ✓, but √4 = 2, not −2 ✗. Only 3 works.</p>', trap: 'Keeping the solution that squaring added.' },
    { id: 'sat-re-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'simplify radical', facets: F,
      q: '<p>Which of the following is equivalent to &radic;72?</p>',
      options: ['2&radic;6', '8&radic;2', '6&radic;2', '36'], answer: 2,
      sol: '<p>Look for the largest perfect-square factor: 72 = 36 × 2, so &radic;72 = &radic;36 × &radic;2 = <b>6&radic;2</b>. Check with a calculator: &radic;72 ≈ 8.49 and 6 × 1.414 ≈ 8.49. The option 2&radic;6 ≈ 4.9, 8&radic;2 ≈ 11.3 and 36 is the number inside the root, not its root.</p>' },
    { id: 'sat-re-004', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'exponent equation', facets: F,
      q: '<p>If 3<sup><i>x</i> + 1</sup> = 81, what is the value of <i>x</i>?</p>',
      options: ['4', '3', '27', '1'], answer: 1,
      sol: '<p>Write 81 as a power of 3: 81 = 3<sup>4</sup>. So <i>x</i> + 1 = 4 and <i>x</i> = <b>3</b>. The value 4 is the full exponent, and 27 and 1 do not satisfy the equation (3<sup>28</sup> and 3<sup>2</sup> = 9).</p>' },
    { id: 'sat-re-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'exponent rules', facets: F,
      q: '<p>For positive values of <i>x</i> and <i>y</i>, which expression is equivalent to (<i>x</i><sup>3</sup><i>y</i><sup>−2</sup>)<sup>2</sup>/(<i>xy</i><sup>4</sup>)?</p>',
      options: ['<i>x</i><sup>5</sup>/<i>y</i><sup>2</sup>', '<i>x</i><sup>6</sup><i>y</i><sup>8</sup>', '<i>x</i><sup>7</sup>/<i>y</i><sup>8</sup>', '<i>x</i><sup>5</sup>/<i>y</i><sup>8</sup>'], answer: 3,
      sol: '<p>Raise to the power 2: <i>x</i><sup>6</sup><i>y</i><sup>−4</sup>. Divide by <i>xy</i><sup>4</sup>: subtract exponents, <i>x</i><sup>6−1</sup> = <i>x</i><sup>5</sup> and <i>y</i><sup>−4−4</sup> = <i>y</i><sup>−8</sup>. The result is <b><i>x</i><sup>5</sup>/<i>y</i><sup>8</sup></b>. Adding the <i>x</i> exponents instead of subtracting gives <i>x</i><sup>7</sup>.</p>' },
    { id: 'sat-re-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'rational exponent', facets: F,
      q: '<p>If <i>x</i><sup>3/2</sup> = 27 and <i>x</i> &gt; 0, what is the value of <i>x</i>?</p>',
      options: ['9', '3', '81', '6'], answer: 0,
      sol: '<p>Raise both sides to the power 2/3, which undoes the exponent 3/2: <i>x</i> = 27<sup>2/3</sup> = (&#8731;27)<sup>2</sup> = 3<sup>2</sup> = <b>9</b>. Check: 9<sup>3/2</sup> = (&radic;9)<sup>3</sup> = 27. The value 3 is the cube root only, and 81 is 27 × 3.</p>' },
    { id: 'sat-re-007', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'radical equation', facets: F,
      q: '<p>For what value of <i>x</i> is <i>x</i> − 2 = &radic;(<i>x</i> + 4) true?</p>', answer: 5, tol: 0, calc: () => 5,
      sol: '<p>Square both sides: <i>x</i><sup>2</sup> − 4<i>x</i> + 4 = <i>x</i> + 4, so <i>x</i><sup>2</sup> − 5<i>x</i> = 0 and <i>x</i> = 0 or <i>x</i> = 5. Check each in the original: <i>x</i> = 0 gives −2 = 2, which is false (extraneous). <i>x</i> = 5 gives 3 = &radic;9 = 3, which is true. The solution is <b>5</b>.</p>',
      trap: 'Keeping x = 0, an extraneous solution created by squaring.' },
    { id: 'sat-re-008', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'radicals', facets: F,
      q: '<p>What is the value of (&radic;50 − &radic;18)/&radic;2?</p>',
      options: ['4', '8', '2', '2&radic;2'], answer: 2,
      sol: '<p>Simplify: &radic;50 = 5&radic;2 and &radic;18 = 3&radic;2, so the top is 2&radic;2. Divide by &radic;2: <b>2</b>. Splitting the fraction gives &radic;25 − &radic;9 = 5 − 3 = 2 as well. Subtracting under the root first (&radic;32/&radic;2 = 4) is not allowed.</p>',
      trap: 'Subtracting the numbers under the radicals first.' },
    { id: 'sat-re-009', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'same base', facets: F,
      q: '<p>If 2<sup><i>x</i></sup> · 4<sup><i>x</i> + 1</sup> = 2,048, what is the value of <i>x</i>?</p>', answer: 3, tol: 0, calc: () => (11 - 2) / 3,
      sol: '<p>Write everything as powers of 2: 4<sup><i>x</i> + 1</sup> = 2<sup>2<i>x</i> + 2</sup>, so the left side is 2<sup>3<i>x</i> + 2</sup>. And 2,048 = 2<sup>11</sup>. Then 3<i>x</i> + 2 = 11 and <i>x</i> = <b>3</b>.</p>',
      trap: 'Multiplying the bases (2 × 4 = 8) instead of rewriting them with the same base.' },
    { id: 'sat-re-010', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'reciprocal sums', facets: F,
      q: '<p>For a positive number <i>x</i>, <i>x</i><sup>1/2</sup> + <i>x</i><sup>−1/2</sup> = 3. What is the value of <i>x</i> + 1/<i>x</i>?</p>', answer: 7, tol: 0, calc: () => 9 - 2,
      sol: '<p>Square both sides: (<i>x</i><sup>1/2</sup> + <i>x</i><sup>−1/2</sup>)<sup>2</sup> = <i>x</i> + 2 + 1/<i>x</i> = 9. So <i>x</i> + 1/<i>x</i> = 9 − 2 = <b>7</b>.</p>',
      trap: 'Writing the square as x + 1/x = 9 and forgetting the middle term 2.' },
  ],
}, ['sat-re-g03']);
