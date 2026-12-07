import { int, pick, choose, fmt, numOpts, steps } from './_q.js';
export default {
  topic: 'mental-maths',
  items: [
    { id: 'mm-001', type: 'mcq', level: 1, exams: ['gmat', 'gre'], sub: 'estimation',
      q: '<p>Which is closest to 49.7 × 20.3?</p>', options: ['100', '500', '1,000', '5,000', '10,000'], answer: 2,
      sol: '<p>Round: 49.7 ≈ 50 and 20.3 ≈ 20, so the product is about 50 × 20 = 1,000. The real value is 1,008.91.</p>', trap: 'Counting zeros wrongly gives 100 or 10,000.' },
    { id: 'mm-002', type: 'mcq', level: 2, exams: ['gmat', 'gre'], sub: 'fractions',
      q: '<p>Which is the largest?</p>', options: ['5/8', '3/5', '7/12', '2/3', '9/14'], answer: 3,
      sol: '<p>As decimals: 5/8 = 0.625, 3/5 = 0.6, 7/12 ≈ 0.583, 2/3 ≈ 0.667, 9/14 ≈ 0.643. The largest is 2/3.</p>', trap: 'Picking the fraction with the biggest numbers (9/14).' },
    { id: 'mm-003', type: 'mcq', level: 2, exams: ['gmat', 'gre'], sub: 'percent',
      q: '<p>What is 35% of 240?</p>', options: ['72', '78', '84', '90', '96'], answer: 2,
      sol: '<p>10% of 240 is 24, so 30% is 72 and 5% is 12. 35% = 72 + 12 = 84.</p>' },
    { id: 'mm-004', type: 'mcq', level: 2, exams: ['gmat', 'gre'], sub: 'squares',
      q: '<p>What is 45<sup>2</sup>?</p>', options: ['1,825', '2,025', '2,125', '2,225', '2,425'], answer: 1,
      sol: '<p>A number ending in 5: multiply the tens digit by the next number (4 × 5 = 20) and write 25 after it: 2,025.</p>' },
    {id: "mm-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "factoring first",q: "<p>What is 48 × 25 ÷ 12?</p>",options: ["96","100","120","112","124"],answer: 1,sol: "<p>Divide before you multiply: 48 ÷ 12 = 4, and 4 × 25 = 100. Working out 48 × 25 = 1,200 first and then dividing also gives 100, but takes longer.</p>",trap: "Dividing 1,200 by the wrong number, or forgetting that 48 ÷ 12 = 4."},
    {id: "mm-006",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "estimating",q: "<p>Which of the following is closest to 0.49 × 810?</p>",options: ["352","320","360","400","440"],answer: 3,sol: "<p>0.49 is just under one half, and half of 810 is 405. Since 0.49 is a little smaller than 0.5, the product is a little under 405: exactly 396.9. The closest choice is 400.</p>",trap: "Using 0.49 as 0.4 (giving about 324) or as 0.6."},
    {id: "mm-007",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "difference of squares",q: "<p>What is the value of 99<sup>2</sup> − 98<sup>2</sup>?</p>",options: ["197","198","221","245","269"],answer: 0,sol: "<p>Use a² − b² = (a − b)(a + b): (99 − 98)(99 + 98) = 1 × 197 = 197. Squaring 99 and 98 separately would work but is slow and error-prone.</p>",trap: "Thinking the difference of two squares is the difference of the numbers (1)."},
    {id: "mm-008",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "decimals",q: "<p>What is the value of 2.5 × 3.2 × 4?</p>",options: ["20","24","28","30","32"],answer: 4,sol: "<p>Pair the numbers that make a round product: 2.5 × 4 = 10, and 10 × 3.2 = 32. Multiplying left to right (8 × 4 = 32 after 2.5 × 3.2 = 8) gives the same answer.</p>",trap: "Misplacing the decimal point (320)."},
    {id: "mm-009",type: "nat",level: 5,exams: ["gmat","gre"],sub: "difference of squares",q: "<p>What is the value of 996 × 1,004 − 1,000<sup>2</sup>?</p>",answer: -16,tol: 0,calc: () => 996 * 1004 - 1000 * 1000,sol: "<p>996 = 1,000 − 4 and 1,004 = 1,000 + 4, so the product is 1,000<sup>2</sup> − 4<sup>2</sup> = 1,000,000 − 16. Subtracting 1,000<sup>2</sup> leaves <b>−16</b>.</p>",trap: "Forgetting the minus sign, or ending with +16."},
    {"id":"mm-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"percent shortcuts","q":"<p>What is 16% of 75?</p>","options":["12","13","14","18","120"],"answer":0,"sol":"<p>Swap the numbers: 16% of 75 = 75% of 16 = 3/4 of 16 = 12. Or 16% of 75 = 4% of 300 = 4 × 3 = 12.</p>","trap":"Mis-placing the decimal point (1.2 or 120)."},
    {"id":"mm-011","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"estimating","q":"<p>Which of the following is closest to (7.98 × 12.02) ÷ 3.99?</p>","options":["12","22","24","32","48"],"answer":2,"sol":"<p>Round: 7.98 ≈ 8, 12.02 ≈ 12, 3.99 ≈ 4. Then (8 × 12) ÷ 4 = 96 ÷ 4 = 24. The exact value is 24.04.</p>","trap":"Forgetting to divide (96) or dividing by 2 (48)."},
    {"id":"mm-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"difference of squares","q":"<p>What is the value of 1,005<sup>2</sup> − 995<sup>2</sup>?</p>","options":["2,000","10,000","16,000","18,000","20,000"],"answer":4,"sol":"<p>Use a² − b² = (a + b)(a − b): (1,005 + 995)(1,005 − 995) = 2,000 × 10 = 20,000.</p>","trap":"Subtracting the bases and squaring (100), or stopping at 2,000."},
    {"id":"mm-013","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"fractions of numbers","q":"<p>What is 3/8 of 2/5 of 640?</p>","options":["64","96","160","240","384"],"answer":1,"sol":"<p>2/5 of 640 = 256. Then 3/8 of 256 = 3 × 32 = 96. Or multiply the fractions first: 3/8 × 2/5 = 6/40 = 3/20, and 3/20 of 640 = 3 × 32 = 96.</p>","trap":"Taking only one of the two fractions (256 or 240)."},
    {"id":"mm-014","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"powers of ten","q":"<p>What is the value of (2.4 × 10<sup>5</sup> × 1.5 × 10<sup>−3</sup>) ÷ (0.9 × 10<sup>2</sup>)?</p>","options":["0.4","2.4","3.6","4","40"],"answer":3,"sol":"<p>Group the powers of ten: 10<sup>5</sup> × 10<sup>−3</sup> = 10<sup>2</sup>, which cancels the 10<sup>2</sup> below. What is left is (2.4 × 1.5) ÷ 0.9 = 3.6 ÷ 0.9 = 3.9999999999999996.</p>","trap":"Combining the powers of ten wrongly (5 and −3 give 10<sup>2</sup>, not 10<sup>8</sup>)."},
    {"id":"mm-015","type":"nat","level":5,"exams":["gmat","gre"],"sub":"patterns","q":"<p>What is the value of 1 − 2 + 3 − 4 + … + 99 − 100 + 101?</p>","answer":51,"tol":0,calc: () => { let s = 0; for (let i = 1; i <= 101; i++) s += i % 2 ? i : -i; return s; },"sol":"<p>Pair the first 100 terms: (1 − 2) + (3 − 4) + … + (99 − 100) = 50 × (−1) = −50. Then add the last term: −50 + 101 = <b>51</b>.</p>","trap":"Ending with −50 and forgetting the 101."},
    {"id":"mm-016","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"near squares","q":"<p>What is the value of 37 × 43?</p>","options":["1,400","1,591","1,782","1,973","2,164"],"answer":1,"sol":"<p>Write 37 × 43 as (40 − 3)(40 + 3) = 40<sup>2</sup> − 3<sup>2</sup> = 1,600 − 9 = 1,591.</p>","trap":"Estimating 40 × 40 = 1,600 and forgetting to subtract 9."},
    {"id":"mm-017","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"estimation","q":"<p>Which of the following is closest to 0.0198 × 5,030?</p>","options":["10","50","100","200","1,000"],"answer":2,"sol":"<p>0.0198 is about 0.02 and 5,030 is about 5,000, and 0.02 × 5,000 = 100. The exact product is 99.59, much closer to 100 than to the neighbouring choices.</p>","trap":"Misplacing the decimal point by one place."},
    {"id":"mm-018","type":"nat","level":4,"exams":["gmat","gre"],"sub":"powers of ten","q":"<p>What is the value of (2.5 × 10<sup>4</sup>) ÷ (5 × 10<sup>−2</sup>) × (4 × 10<sup>−3</sup>)?</p>","answer":2000,"tol":0.001,"sol":"<p>Handle the numbers and the powers of ten separately. Numbers: 2.5 ÷ 5 × 4 = 2. Powers: 10<sup>4</sup> ÷ 10<sup>−2</sup> × 10<sup>−3</sup> = 10<sup>4 + 2 − 3</sup> = 10<sup>3</sup>. So the value is 2 × 1,000 = <b>2000</b>.</p>","trap":"Subtracting exponents the wrong way when dividing by 10<sup>−2</sup>.","calc":() => (2.5e4)/(5e-2)*(4e-3)},
    {"id":"mm-019","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"fractions of numbers","q":"<p>What is 12.5% of 3/5 of 4,000?</p>","options":["300","336","500","600","3,000"],"answer":0,"sol":"<p>3/5 of 4,000 = 2,400. 12.5% is 1/8, and 2,400 ÷ 8 = 300.</p>","trap":"Treating 12.5% as 1/80 or 1/800."},
    {"id":"mm-020","type":"nat","level":5,"exams":["gmat","gre"],"sub":"patterns","q":"<p>What is the sum of all the odd integers from 1 to 59, inclusive?</p>","answer":900,"tol":0,"sol":"<p>The sum of the first n odd integers is n<sup>2</sup>. From 1 to 59 there are (59 + 1) ÷ 2 = 30 odd integers, so the sum is 30<sup>2</sup> = <b>900</b>.</p>","trap":"Using the average of the first and last term but counting 59 terms instead of 30.","calc":() => 30*30},
    {"id":"mm-021","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"multi-step decimals","q":"<p>What is the value of (0.375 × 0.8 × 80) ÷ 0.6?</p>","options":["24","32","40","48","400"],"answer":2,"sol":"<p>0.375 × 0.8 = 0.3, and 0.3 × 80 = 24. Then 24 ÷ 0.6 = 240 ÷ 6 = 40.</p>","trap":"Stopping at 24 and forgetting the division by 0.6."},
    {"id":"mm-022","type":"mcq","level":3,"sub":"distributive law","q":"<p>What is 18 × 35 − 18 × 15?</p>","options":["270","324","360","378","396"],"answer":2,"sol":"<p>Take out the common factor: 18 × (35 − 15) = 18 × 20 = 360.</p>","trap":"Doing both products first works but is slow and invites slips; the factor 18 is shared.","exams":["gmat","gre"]},
    {"id":"mm-023","type":"mcq","level":4,"sub":"decimal shift","q":"<p>What is (7.1 × 9.9) ÷ 0.71?</p>","options":["9.9","9.99","89","99","109"],"answer":3,"sol":"<p>7.1 ÷ 0.71 = 10, so the expression is 10 × 9.9 = 99.</p>","trap":"Moving the decimal the wrong way gives 9.9 or 990.","exams":["gmat","gre"]},
    {"id":"mm-024","type":"mcq","level":4,"sub":"square roots","q":"<p>What is √(0.0049 × 8,100)?</p>","options":["6.03","6.3","6.93","7.2","7.56"],"answer":1,"sol":"<p>√0.0049 = 0.07 and √8,100 = 90, so the root is 0.07 × 90 = 6.3. (Or: 0.0049 × 8,100 = 39.69 = 6.3<sup>2</sup>.)</p>","trap":"Misplacing the decimal point gives 63 or 0.63.","exams":["gmat","gre"]},
    {"id":"mm-025","type":"mcq","level":3,"sub":"percent of a percent","q":"<p>What is 15% of 15% of 4,000?</p>","options":["30","81","90","99","108"],"answer":2,"sol":"<p>15% of 4,000 = 600, and 15% of 600 = 90.</p>","trap":"Stopping after the first percent (600).","exams":["gmat","gre"]},
    {"id":"mm-026","type":"nat","level":5,"sub":"rearranging products","q":"<p>What is the value of 125 × 0.16 × 64 ÷ 0.8?</p>","answer":1600,"tol":0,calc: () => 125 * 0.16 * 64 / 0.8,"sol":"<p>125 × 0.16 = 20; 20 × 64 = 1,280; 1,280 ÷ 0.8 = 1,600.</p>","trap":"Dividing by 0.8 as if it were 8 (gives 160).","exams":["gmat","gre"]},
    {"id":"mm-027","type":"mcq","level":4,"sub":"near powers of ten","q":"<p>What is 1,001 × 99?</p>","options":["89,189","99,009","99,099","99,999","100,001"],"answer":2,"sol":"<p>1,001 × 99 = 1,001 × 100 − 1,001 = 100,100 − 1,001 = 99,099.</p>","trap":"Writing 99,999 by pattern without checking the subtraction.","exams":["gmat","gre"]},
  ],
  gens: [
    { id: 'mm-g01', type: 'mcq', level: 1, exams: ['gmat', 'gre'], sub: 'percent',
      make(r) {
        const p = choose(r, [5, 15, 25, 35, 45, 55, 65, 75]), n = pick(r, 40, 880, 20), value = (p * n) / 100;
        const tens = Math.floor(p / 10) * 10;
        return { q: `<p>What is ${p}% of ${fmt(n)}? (Work it out without a calculator.)</p>`, ...numOpts(r, value, [value * 10, (p - 5) * n / 100, n / p]), value, p, n,
          hint: 'Find 10% by moving the decimal point one place, then 5% as half of that.',
          sol: steps(`10% of ${fmt(n)} is ${fmt(n / 10)}, so ${tens}% is ${fmt((tens * n) / 100)}.`, `5% is half of 10%: ${fmt(n / 20)}.`, `${p}% = ${fmt((tens * n) / 100)} + ${fmt(n / 20)} = <b>${fmt(value)}</b>.`) };
      }, check: (p) => (p.p / 100) * p.n },
    { id: 'mm-g02', type: 'mcq', level: 1, exams: ['gmat', 'gre'], sub: 'multiplication',
      make(r) {
        const a = int(r, 12, 19), b = int(r, 11, 19), value = a * b;
        return { q: `<p>What is ${a} × ${b}?</p>`, ...numOpts(r, value, [value + 10, value - 10, a * 10 + b]), value, a, b,
          hint: `Split one number: ${a} × ${b} = ${a} × 10 + ${a} × ${b - 10}.`,
          sol: steps(`${a} × 10 = ${a * 10}.`, `${a} × ${b - 10} = ${a * (b - 10)}.`, `Add: ${a * 10} + ${a * (b - 10)} = <b>${value}</b>.`) };
      }, check: (p) => p.a * p.b },
    { id: 'mm-g03', type: 'mcq', level: 2, exams: ['gmat', 'gre'], sub: 'squares',
      make(r) {
        const m = int(r, 3, 9) * 10, d = choose(r, [1, 2, 3]), s = choose(r, [1, -1]), a = m + s * d, value = a * a;
        return { q: `<p>What is ${a}<sup>2</sup>?</p>`, ...numOpts(r, value, [m * m + d * d, m * m - d * d, value + 10]), value, a,
          hint: `Write ${a} as ${m} ${s > 0 ? '+' : '−'} ${d} and use (a ${s > 0 ? '+' : '−'} b)² = a² ${s > 0 ? '+' : '−'} 2ab + b².`,
          sol: steps(`${a} = ${m} ${s > 0 ? '+' : '−'} ${d}.`, `${m}² = ${m * m}; 2 × ${m} × ${d} = ${2 * m * d}; ${d}² = ${d * d}.`, `${m * m} ${s > 0 ? '+' : '−'} ${2 * m * d} + ${d * d} = <b>${value}</b>.`) };
      }, check: (p) => p.a * p.a },
    { id: 'mm-g04', type: 'mcq', level: 2, exams: ['gmat', 'gre'], sub: 'division',
      make(r) {
        const d = choose(r, [4, 5, 8, 12, 15, 25]), qn = int(r, 14, 96), n = d * qn;
        return { q: `<p>What is ${fmt(n)} ÷ ${d}?</p>`, ...numOpts(r, qn, [qn * 10, qn + d, qn - 1]), value: qn, n, d,
          hint: d === 25 ? 'Dividing by 25 is the same as multiplying by 4 and dividing by 100.' : d === 5 || d === 15 ? 'Double both numbers first: dividing by 5 becomes dividing by 10.' : 'Halve both numbers again and again until the division is easy.',
          sol: steps(`Check by multiplying back: ${d} × ${qn} = ${fmt(n)}.`, `So ${fmt(n)} ÷ ${d} = <b>${qn}</b>.`) };
      }, check: (p) => p.n / p.d },
  ],
};
