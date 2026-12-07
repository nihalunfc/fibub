import { int, choose, fmt, numOpts, textOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
export default {
  topic: 'exponents',
  items: [
    { id: 'ex-001', type: 'mcq', level: 2, exams: E, sub: 'rules',
      q: '<p>Which of the following equals 4<sup>5</sup> × 8<sup>2</sup>?</p>', options: ['2<sup>10</sup>', '2<sup>13</sup>', '2<sup>16</sup>', '32<sup>7</sup>', '32<sup>10</sup>'], answer: 2,
      sol: '<p>Write both in base 2: 4<sup>5</sup> = (2<sup>2</sup>)<sup>5</sup> = 2<sup>10</sup> and 8<sup>2</sup> = (2<sup>3</sup>)<sup>2</sup> = 2<sup>6</sup>. Multiplying adds exponents: 2<sup>10 + 6</sup> = 2<sup>16</sup>.</p>', trap: 'Multiplying the bases (32) and adding the exponents (7) is not a rule.' },
    { id: 'ex-002', type: 'mcq', level: 2, exams: E, sub: 'roots',
      q: '<p>What is √50 + √18?</p>', options: ['√68', '8√2', '2√17', '10√2', '34'], answer: 1,
      sol: '<p>√50 = √(25 × 2) = 5√2 and √18 = √(9 × 2) = 3√2. Like terms add: 5√2 + 3√2 = 8√2.</p>', trap: '√a + √b is not √(a + b).' },
    { id: 'ex-003', type: 'mcq', level: 3, exams: E, sub: 'factor out',
      q: '<p>What is (3<sup>20</sup> − 3<sup>18</sup>) ÷ 3<sup>18</sup>?</p>', options: ['3<sup>2</sup>', '8', '9', '3<sup>18</sup>', '2'], answer: 1,
      sol: '<p>Factor out 3<sup>18</sup>: 3<sup>20</sup> − 3<sup>18</sup> = 3<sup>18</sup>(3<sup>2</sup> − 1) = 3<sup>18</sup> × 8. Dividing by 3<sup>18</sup> leaves 8.</p>', trap: 'Subtracting exponents (20 − 18 = 2) gives 9; that only works for division, not subtraction.' },
    { id: 'ex-004', type: 'mcq', level: 2, exams: E, sub: 'negative exponents',
      q: '<p>What is (1/2)<sup>−3</sup> + 4<sup>1/2</sup>?</p>', options: ['−6', '1/8', '6', '10', '16'], answer: 3,
      sol: '<p>A negative exponent flips the fraction: (1/2)<sup>−3</sup> = 2<sup>3</sup> = 8. A power of 1/2 is a square root: 4<sup>1/2</sup> = 2. Total 10.</p>' },
    {id: "ex-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "laws of exponents",q: "<p>What is the value of (2<sup>5</sup> + 2<sup>5</sup> + 2<sup>5</sup> + 2<sup>5</sup>) ÷ 2<sup>3</sup>?</p>",options: ["16","20","32","64","128"],answer: 0,sol: "<p>Four copies of 2<sup>5</sup> make 4 × 2<sup>5</sup> = 2<sup>2</sup> × 2<sup>5</sup> = 2<sup>7</sup>. Then 2<sup>7</sup> ÷ 2<sup>3</sup> = 2<sup>4</sup> = 16.</p>",trap: "Adding the exponents of the four terms to 20, or reading 4 × 2<sup>5</sup> as 2<sup>20</sup>."},
    {id: "ex-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "roots",q: "<p>What is the value of √48 + √12?</p>",options: ["5√3","10√3","6√3","√60","12√3"],answer: 2,sol: "<p>√48 = √(16 × 3) = 4√3 and √12 = √(4 × 3) = 2√3. Adding like terms: 4√3 + 2√3 = 6√3.</p>",trap: "Adding inside the root (√60) is not allowed: √a + √b is not √(a + b)."},
    {id: "ex-007",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "equal bases",q: "<p>If 4<sup>x</sup> = 8<sup>x − 1</sup>, what is x?</p>",options: ["2","3","4","6","5"],answer: 1,sol: "<p>Write both sides with base 2: 2<sup>2x</sup> = 2<sup>3(x − 1)</sup>. Equal bases mean equal exponents: 2x = 3x − 3, so x = 3. Check: 4<sup>3</sup> = 64 = 8<sup>2</sup>.</p>",trap: "Forgetting to multiply the whole (x − 1) by 3."},
    {id: "ex-008",type: "nat",level: 4,exams: ["gmat","gre"],sub: "factoring powers",q: "<p>What is the value of (2<sup>10</sup> − 2<sup>8</sup>) ÷ 2<sup>6</sup>?</p>",answer: 12,tol: 0,calc: () => (2 ** 10 - 2 ** 8) / 2 ** 6,sol: "<p>Factor out 2<sup>8</sup>: 2<sup>10</sup> − 2<sup>8</sup> = 2<sup>8</sup>(2<sup>2</sup> − 1) = 2<sup>8</sup> × 3. Divide by 2<sup>6</sup>: 2<sup>2</sup> × 3 = <b>12</b>.</p>",trap: "Cancelling to 2<sup>4</sup> − 2<sup>2</sup> in the wrong order, or treating 2<sup>10</sup> − 2<sup>8</sup> as 2<sup>2</sup>."},
    {id: "ex-009",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "units digits",q: "<p>What is the units digit of 3<sup>100</sup> + 4<sup>101</sup>?</p>",options: ["2","3","4","5","7"],answer: 3,sol: "<p>Powers of 3 end in 3, 9, 7, 1 repeating; 100 is a multiple of 4, so 3<sup>100</sup> ends in 1. Powers of 4 end in 4, 6, 4, 6, ...: odd exponents give 4, so 4<sup>101</sup> ends in 4. The sum ends in 1 + 4 = 5.</p>",trap: "Using 3 for the first power (exponent 100 is a multiple of 4, which gives 1)."},
    {"id":"ex-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"rules","q":"<p>What is the value of (3<sup>8</sup> × 9<sup>2</sup>) ÷ 27<sup>3</sup>?</p>","options":["3","9","21","24","27"],"answer":4,"sol":"<p>Write everything in base 3: 9<sup>2</sup> = 3<sup>4</sup> and 27<sup>3</sup> = 3<sup>9</sup>. Then 3<sup>8</sup> × 3<sup>4</sup> ÷ 3<sup>9</sup> = 3<sup>8 + 4 − 9</sup> = 3<sup>3</sup> = 27.</p>","trap":"Subtracting exponents on the wrong side or multiplying bases."},
    {"id":"ex-011","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"roots","q":"<p>What is the value of √12 × √75?</p>","options":["15","30","60","87","90"],"answer":1,"sol":"<p>Combine under one root: √12 × √75 = √900 = 30. Or simplify first: 2√3 × 5√3 = 10 × 3 = 30.</p>","trap":"Adding the roots, or treating √12 × √75 as 12 × 75."},
    {"id":"ex-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"negative exponents","q":"<p>What is the value of (2<sup>−1</sup> + 3<sup>−1</sup>)<sup>−1</sup>?</p>","options":["5/6","6","5","6/5","1/6"],"answer":3,"sol":"<p>2<sup>−1</sup> + 3<sup>−1</sup> = 1/2 + 1/3 = 5/6. The −1 exponent on the whole bracket flips it: (5/6)<sup>−1</sup> = 6/5.</p>","trap":"Applying the inverse inside the bracket but not outside (answer 5/6)."},
    {"id":"ex-013","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"factoring powers","q":"<p>If 2<sup>x + 3</sup> − 2<sup>x</sup> = 112, what is x?</p>","options":["4","5","6","7","8"],"answer":0,"sol":"<p>Factor out 2<sup>x</sup>: 2<sup>x</sup>(2<sup>3</sup> − 1) = 2<sup>x</sup> × 7 = 112, so 2<sup>x</sup> = 16 and x = 4.</p>","trap":"Subtracting exponents to get 2<sup>3</sup> = 8."},
    {"id":"ex-014","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"comparing powers","q":"<p>Which of the following is the greatest?</p>","options":["3<sup>60</sup>","5<sup>40</sup>","2<sup>100</sup>","10<sup>30</sup>","7<sup>35</sup>"],"answer":2,"sol":"<p>Compare the base-10 logarithms: 2<sup>100</sup> has log ≈ 30.10; 3<sup>60</sup> has log ≈ 28.63; 5<sup>40</sup> has log ≈ 27.96; 10<sup>30</sup> has log ≈ 30.00; 7<sup>35</sup> has log ≈ 29.58. The largest is 2<sup>100</sup>, only just ahead of 10<sup>30</sup> (2<sup>10</sup> = 1,024 is a little more than 10<sup>3</sup>, so 2<sup>100</sup> is a little more than 10<sup>30</sup>).</p>","trap":"Judging by the size of the base or by the exponent alone."},
    {"id":"ex-015","type":"nat","level":5,"exams":["gmat","gre"],"sub":"hidden quadratics","q":"<p>If 4<sup>x</sup> − 2<sup>x + 1</sup> = 48, what is x?</p>","answer":3,"tol":0,calc: () => { for (let x = 0; x < 12; x++) if (4 ** x - 2 ** (x + 1) === 48) return x; },"sol":"<p>Let y = 2<sup>x</sup>. Then 4<sup>x</sup> = y<sup>2</sup> and 2<sup>x + 1</sup> = 2y, so y<sup>2</sup> − 2y − 48 = 0, which factors as (y − 8)(y + 6) = 0. Since y = 2<sup>x</sup> is positive, y = 8 and x = <b>3</b>. Check: 64 − 16 = 48.</p>","trap":"Using y = −6, which no power of 2 can equal."},
    {"id":"ex-016","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"prime bases","q":"<p>What is the value of (6<sup>5</sup> × 4<sup>3</sup>) ÷ (3<sup>5</sup> × 2<sup>8</sup>)?</p>","options":["8","9","10","12","16"],"answer":0,"sol":"<p>6<sup>5</sup> = 2<sup>5</sup> × 3<sup>5</sup> and 4<sup>3</sup> = 2<sup>6</sup>. The numerator is 2<sup>11</sup> × 3<sup>5</sup>, so dividing by 3<sup>5</sup> × 2<sup>8</sup> leaves 2<sup>3</sup> = 8.</p>","trap":"Cancelling the 3<sup>5</sup> but then mishandling the powers of 2 (2<sup>11</sup> ÷ 2<sup>8</sup> = 2<sup>3</sup>)."},
    {"id":"ex-017","type":"nat","level":3,"exams":["gmat","gre"],"sub":"exponential equations","q":"<p>If 3<sup>2x − 1</sup> = 81, what is x?</p>","answer":2.5,"tol":0,"sol":"<p>81 = 3<sup>4</sup>, so 2x − 1 = 4 and x = 5 ÷ 2 = <b>2.5</b>.</p>","trap":"Treating 2x − 1 = 4 as x = 4 ÷ 2.","calc":() => (4+1)/2},
    {"id":"ex-018","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"radicals","q":"<p>If x > 0 and x<sup>2</sup> = 7 + 4√3, what is x?</p>","options":["3 + √3","1 + 2√3","2 + √3","√7 + 2","4 + √3"],"answer":2,"sol":"<p>Look for (a + b√3)<sup>2</sup> = a<sup>2</sup> + 3b<sup>2</sup> + 2ab√3. We need 2ab = 4 and a<sup>2</sup> + 3b<sup>2</sup> = 7: a = 2, b = 1 works (4 + 3 = 7). So x = 2 + √3. Check: (2 + √3)<sup>2</sup> = 4 + 4√3 + 3 = 7 + 4√3.</p>","trap":"Taking the square root of each term separately (√7 + 2)."},
    {"id":"ex-019","type":"nat","level":4,"exams":["gmat","gre"],"sub":"powers of ten","q":"<p>What is the sum of the digits of 10<sup>20</sup> − 7?</p>","answer":174,"tol":0,"sol":"<p>10<sup>20</sup> is 1 followed by 20 zeros. Subtracting 7 gives 99,999,999,999,999,999,993: nineteen 9s followed by a 3. The digit sum is 19 × 9 + 3 = <b>174</b>.</p>","trap":"Counting twenty 9s.","calc":() => 19*9+3},
    {"id":"ex-020","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"logarithm-style exponents","q":"<p>If 2<sup>a</sup> = 3 and 3<sup>b</sup> = 8, what is the value of ab?</p>","options":["1","2","3","4","6"],"answer":2,"sol":"<p>Since 3 = 2<sup>a</sup>, we have 3<sup>b</sup> = (2<sup>a</sup>)<sup>b</sup> = 2<sup>ab</sup>. Also 3<sup>b</sup> = 8 = 2<sup>3</sup>. So 2<sup>ab</sup> = 2<sup>3</sup> and ab = 3.</p>","trap":"Multiplying 3 × 8 = 24 or adding the exponents."},
    {"id":"ex-021","type":"nat","level":5,"exams":["gmat","gre"],"sub":"units digits","q":"<p>What is the units digit of 2<sup>2024</sup> × 3<sup>2023</sup>?</p>","answer":2,"tol":0,"sol":"<p>Powers of 2 end in 2, 4, 8, 6 (period 4); 2,024 is a multiple of 4, so 2<sup>2024</sup> ends in 6. Powers of 3 end in 3, 9, 7, 1; 2,023 leaves remainder 3 on division by 4, so 3<sup>2023</sup> ends in 7. Then 6 × 7 = 42 ends in <b>2</b>.</p>","trap":"Using the first digit of the cycle (2) for the multiple of 4.","calc":() => 2},
  ],
  gens: [
    { id: 'ex-g01', type: 'mcq', level: 2, exams: E, sub: 'same base', title: 'solve for the exponent',
      make(r) {
        const b = choose(r, [2, 3]), p = choose(r, [2, 3]), qq = choose(r, [2, 3, 4].filter((x) => x !== p)), m = int(r, 2, 6);
        let c = (p - ((qq * m) % p)) % p; if (c === 0) c = p;
        const A = b ** p, B = b ** qq, value = (qq * m + c) / p;
        return { q: `<p>If ${A}<sup><i>x</i></sup> = ${B}<sup>${m}</sup> × ${b}<sup>${c}</sup>, what is the value of <i>x</i>?</p>`, ...numOpts(r, value, [m + c, Math.round((qq * m) / p), value + 1]), value, p, qq, m, c,
          hint: `Write every number as a power of ${b}, then set the exponents equal.`,
          sol: steps(`${A} = ${b}<sup>${p}</sup> and ${B} = ${b}<sup>${qq}</sup>.`, `Left: ${b}<sup>${p}x</sup>. Right: ${b}<sup>${qq * m}</sup> × ${b}<sup>${c}</sup> = ${b}<sup>${qq * m + c}</sup>.`, `${p}x = ${qq * m + c}, so <b>x = ${value}</b>.`) };
      }, check: (p) => (p.qq * p.m + p.c) / p.p },
    { id: 'ex-g02', type: 'mcq', level: 2, exams: E, sub: 'roots', title: 'simplify a square root',
      make(r) {
        const s = choose(r, [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]), f = choose(r, [2, 3, 5, 6, 7]), n = s * s * f, k = int(r, 2, 5);
        const value = k * s;
        return { q: `<p>If ${k}√${n} = <i>a</i>√${f}, where <i>a</i> is an integer, what is <i>a</i>?</p>`, ...numOpts(r, value, [s, k + s, k * s * s]), value, n, k, f,
          hint: `Find the largest perfect square that divides ${n}.`,
          sol: steps(`${n} = ${s * s} × ${f}, and ${s * s} is a perfect square.`, `√${n} = √${s * s} × √${f} = ${s}√${f}.`, `${k} × ${s}√${f} = ${value}√${f}, so <b>a = ${value}</b>.`) };
      }, check: (p) => p.k * Math.sqrt(p.n / p.f) },
    { id: 'ex-g03', type: 'mcq', level: 3, exams: E, sub: 'factor out', title: 'factor out the common power',
      make(r) {
        const b = choose(r, [2, 3, 5]), n = int(r, 10, 40), d = choose(r, [1, 2, 3]), sign = r() < 0.5 ? 1 : -1;
        const value = b ** d + sign;
        return { q: `<p>(${b}<sup>${n + d}</sup> ${sign > 0 ? '+' : '−'} ${b}<sup>${n}</sup>) ÷ ${b}<sup>${n}</sup> = ?</p>`, ...numOpts(r, value, [b ** d, d, b ** (d + 1)]), value, b, d, sign,
          hint: `Take ${b}<sup>${n}</sup> out of both terms.`,
          sol: steps(`${b}<sup>${n + d}</sup> = ${b}<sup>${n}</sup> × ${b}<sup>${d}</sup>.`, `So the top is ${b}<sup>${n}</sup>(${b ** d} ${sign > 0 ? '+' : '−'} 1).`, `Dividing by ${b}<sup>${n}</sup> leaves <b>${value}</b>.`), trap: 'Adding or subtracting exponents across a + or − sign.' };
      }, check: (p) => p.b ** p.d + p.sign },
    { id: 'ex-g04', type: 'mcq', level: 2, exams: E, sub: 'powers of ten', title: 'powers of ten',
      make(r) {
        const a = choose(r, [2, 4, 5, 8, 25, 125]), k = choose(r, [2, 4, 5, 8]), x = int(r, 3, 6), y = int(r, 1, x - 1);
        const value = a * k * 10 ** (x - y);
        return { q: `<p>What is (${a} × 10<sup>${x}</sup>) × (${k} × 10<sup>−${y}</sup>)?</p>`, ...numOpts(r, value, [value * 10, value / 10, a * k * 10 ** (x + y)]), value, a, k, x, y,
          hint: 'Multiply the plain numbers and add the powers of ten separately.',
          sol: steps(`${a} × ${k} = ${a * k}.`, `10<sup>${x}</sup> × 10<sup>−${y}</sup> = 10<sup>${x - y}</sup>.`, `${a * k} × 10<sup>${x - y}</sup> = <b>${fmt(value)}</b>.`) };
      }, check: (p) => p.a * p.k * 10 ** (p.x - p.y) },
  ],
};
