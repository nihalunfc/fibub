import { int, choose, fmt, frac, gcd, numOpts, textOpts, nearFracs, steps } from './_q.js';
const E = ['gmat', 'gre'];
export default {
  topic: 'fractions',
  items: [
    { id: 'fr-001', type: 'mcq', level: 1, exams: E, sub: 'operations',
      q: '<p>What is 2/3 + 3/4 − 5/6?</p>', options: ['0', '1/12', '7/12', '5/6', '1'], answer: 2,
      sol: '<p>Common denominator 12: 8/12 + 9/12 − 10/12 = 7/12.</p>' },
    { id: 'fr-002', type: 'mcq', level: 2, exams: E, sub: 'decimals',
      q: '<p>Which fraction has a terminating decimal?</p>', options: ['1/3', '5/12', '7/15', '9/40', '4/21'], answer: 3,
      sol: '<p>A fraction in lowest terms terminates only if its denominator has no prime factors other than 2 and 5. 40 = 2<sup>3</sup> × 5, so 9/40 = 0.225 terminates. The others have a 3 or a 7 in the denominator.</p>' },
    { id: 'fr-003', type: 'mcq', level: 3, exams: E, sub: 'complex fractions',
      q: '<p>What is 1 ÷ (1 + 1 ÷ (1 + 1/2))?</p>', options: ['2/5', '3/5', '2/3', '5/3', '5/2'], answer: 1,
      sol: '<p>Work from the inside out: 1 + 1/2 = 3/2; 1 ÷ 3/2 = 2/3; 1 + 2/3 = 5/3; 1 ÷ 5/3 = 3/5.</p>' },
    {id: "fr-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "operations",q: "<p>What is the value of 3/4 ÷ 5/8 − 1/5?</p>",options: ["1","6/5","7/5","2","3"],answer: 0,sol: "<p>Divide by multiplying by the reciprocal: 3/4 × 8/5 = 24/20 = 6/5. Then 6/5 − 1/5 = 5/5 = 1.</p>",trap: "Stopping at 6/5 or inverting the wrong fraction (3/4 × 5/8)."},
    {id: "fr-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "decimals to fractions",q: "<p>Which fraction, in lowest terms, equals 0.375?</p>",options: ["1/3","37/100","3/8","3/5","5/8"],answer: 2,sol: "<p>0.375 = 375/1,000. Divide top and bottom by 125: 3/8. Check: 3 ÷ 8 = 0.375.</p>",trap: "37/100 drops the last digit."},
    {id: "fr-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "complex fractions",q: "<p>What is the value of (1/2 + 1/3 + 1/6) ÷ (1/2 − 1/3)?</p>",options: ["5","1/6","5/6","1","6"],answer: 4,sol: "<p>Numerator: 1/2 + 1/3 + 1/6 = 3/6 + 2/6 + 1/6 = 1. Denominator: 1/2 − 1/3 = 3/6 − 2/6 = 1/6. Then 1 ÷ 1/6 = 6.</p>",trap: "Dividing by 1/6 as if it were multiplying by 1/6."},
    {id: "fr-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "proportion",q: "<p>A recipe uses 2<sup>1</sup>/<sub>4</sub> cups of flour for 9 muffins. How many cups of flour are needed for 20 muffins at the same rate?</p>",answer: 5,tol: 0,calc: () => (2.25 / 9) * 20,unit: "cups",sol: "<p>2<sup>1</sup>/<sub>4</sub> = 2.25 cups for 9 muffins is 0.25 cup per muffin. For 20 muffins: 20 × 0.25 = <b>5</b> cups.</p>",trap: "Adding instead of scaling: 2.25 + 11 = 13.25."},
    {id: "fr-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "comparing fractions",q: "<p>Which of the following fractions lies between 3/7 and 4/9?</p>",options: ["3/8","5/12","7/16","9/20","1/2"],answer: 2,sol: "<p>3/7 ≈ 0.4286 and 4/9 ≈ 0.4444. Check each choice: 3/8 = 0.375 and 5/12 = 0.4167 are below 3/7; 9/20 = 0.45 and 1/2 are above 4/9; 7/16 = 0.4375 lies in between. (7/16 is the \"mediant\" (3 + 4)/(7 + 9), which always lies between two fractions.)</p>",trap: "Comparing only numerators or only denominators."},
    {"id":"fr-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"telescoping","q":"<p>What is the value of 1/2 + 1/6 + 1/12 + 1/20 + 1/30?</p>","options":["5/6","3/4","4/5","31/60","7/8"],"answer":0,"sol":"<p>Each term is 1/(n(n + 1)) = 1/n − 1/(n + 1): 1/(1·2) + 1/(2·3) + 1/(3·4) + 1/(4·5) + 1/(5·6) = (1 − 1/2) + (1/2 − 1/3) + … + (1/5 − 1/6) = 1 − 1/6 = 5/6. (Decimal check: 0.8333.)</p>","trap":"Adding the denominators or stopping one term early (4/5)."},
    {"id":"fr-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"decimals","q":"<p>What is the value of 0.0036 ÷ 0.012?</p>","options":["0.03","0.036","0.3","3","30"],"answer":2,"sol":"<p>Multiply both numbers by 10,000: 36 ÷ 120 = 0.3. Or 0.0036 ÷ 0.012 = 3.6 ÷ 12 = 0.3.</p>","trap":"Misplacing the decimal point by a factor of 10."},
    {"id":"fr-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"repeating decimals","q":"<p>Which fraction is equal to the repeating decimal 0.181818…?</p>","options":["9/50","1/5","18/101","9/55","2/11"],"answer":4,"sol":"<p>Let x = 0.1818… Then 100x = 18.1818…, so 99x = 18 and x = 18/99 = 2/11. Check: 2 ÷ 11 = 0.1818…</p>","trap":"Writing 18/100 (9/50), which is the terminating decimal 0.18."},
    {"id":"fr-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"fractions of a whole","q":"<p>A tank is 3/5 full. After 40 litres are pumped out it is 7/20 full. What is the capacity of the tank, in litres?</p>","options":["100","160","176","192","200"],"answer":1,"sol":"<p>The 40 litres removed are 3/5 − 7/20 = 12/20 − 7/20 = 5/20 = 1/4 of the tank. So the capacity is 40 × 4 = 160 litres.</p>","trap":"Taking 40 as 3/5 of the tank (about 67)."},
    {"id":"fr-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"comparing fractions","q":"<p>Which of the following fractions is the greatest?</p>","options":["7/9","11/14","15/19","23/29","19/24"],"answer":3,"sol":"<p>Each fraction is 1 minus a small piece: 7/9 = 1 − 2/9; 11/14 = 1 − 3/14; 15/19 = 1 − 4/19; 19/24 = 1 − 5/24; 23/29 = 1 − 6/29. The pieces are 2/9 ≈ 0.222, 3/14 ≈ 0.214, 4/19 ≈ 0.211, 5/24 ≈ 0.208 and 6/29 ≈ 0.207. The smallest piece, 6/29, leaves the largest fraction, 23/29.</p>","trap":"Comparing numerators or denominators alone."},
    {"id":"fr-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"telescoping","q":"<p>What is the value of 1/(1 × 2) + 1/(2 × 3) + 1/(3 × 4) + … + 1/(49 × 50)? Give your answer as a decimal.</p>","answer":0.98,"tol":0.0001,calc: () => 1 - 1 / 50,"sol":"<p>Each term splits as 1/n − 1/(n + 1), so the sum telescopes to 1 − 1/50 = 49/50 = <b>0.98</b>.</p>","trap":"Adding all 49 terms as 1/50 each."},
    {"id":"fr-015","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"fraction arithmetic","q":"<p>What is the value of (3/4 − 2/5) ÷ (1/2 + 1/10)?</p>","options":["5/12","7/12","7/10","7/6","35/48"],"answer":1,"sol":"<p>Numerator: 3/4 − 2/5 = 15/20 − 8/20 = 7/20. Denominator: 1/2 + 1/10 = 5/10 + 1/10 = 6/10 = 3/5. Dividing: 7/20 ÷ 3/5 = 7/20 × 5/3 = 35/60 = 7/12.</p>","trap":"Forgetting to flip the second fraction when dividing."},
    {"id":"fr-016","type":"nat","level":3,"exams":["gmat","gre"],"sub":"decimal division","q":"<p>What is the value of 0.45 ÷ 0.0018?</p>","answer":250,"tol":0,"sol":"<p>Multiply both numbers by 10,000: 0.45 ÷ 0.0018 = 4,500 ÷ 18 = <b>250</b>.</p>","trap":"Shifting the decimal point by different amounts in the two numbers.","calc":() => 250},
    {"id":"fr-017","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"fractions of remainders","q":"<p>Ana cuts 3/8 of a rope. Ben then cuts 2/5 of the rope that is left, and 45 metres remain. How long was the rope originally, in metres?</p>","options":["50","75","100","120","150"],"answer":3,"sol":"<p>After Ana, 5/8 of the rope is left. Ben cuts 2/5 of that, leaving 3/5 of 5/8 = 3/8 of the original rope. So 3/8 of the rope = 45 m, and the rope was 45 × 8/3 = 120 m.</p>","trap":"Treating 2/5 as a fraction of the original rope."},
    {"id":"fr-018","type":"nat","level":4,"exams":["gmat","gre"],"sub":"telescoping sums","q":"<p>What is the value of 1/(1 × 3) + 1/(3 × 5) + 1/(5 × 7) + … + 1/(19 × 21), as a decimal rounded to three places?</p>","answer":0.476,"tol":0.0006,"sol":"<p>Each term is ½(1/k − 1/(k + 2)), so the sum telescopes: ½(1 − 1/21) = ½ × 20/21 = 10/21 ≈ <b>0.476</b>.</p>","trap":"Telescoping with 1/k − 1/(k + 2) without the factor ½.","calc":() => 0.476},
    {"id":"fr-019","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"comparing decimals","q":"<p>Which of the following is the greatest?</p>","options":["5/7","0.7143","0.714","0.71","10/14"],"answer":1,"sol":"<p>5/7 = 0.714285714…, and 10/14 is the same number. Compare 0.7143 with 0.714285…: 0.7143 is larger because at the fourth decimal place it has a 3 where 5/7 has a 2 (0.7142…). The other decimals are 0.714 and 0.71, both smaller than 5/7.</p>","trap":"Assuming that the fraction 5/7 must be larger than a four-digit decimal that rounds it."},
    {"id":"fr-020","type":"nat","level":5,"exams":["gmat","gre"],"sub":"repeating decimals","q":"<p>The decimal 3/7 = 0.428571428571… repeats the block 428571. What is the 2,025th digit after the decimal point?</p>","answer":8,"tol":0,"sol":"<p>The block has 6 digits. 2,025 = 6 × 337 + 3, so the 2,025th digit is the 3rd digit of the block 4-2-<b>8</b>-5-7-1, which is 8.</p>","trap":"Taking the remainder 3 as the answer instead of the third digit.","calc":() => 8},
  ],
  gens: [
    { id: 'fr-g01', type: 'mcq', level: 2, exams: E, sub: 'fraction of a whole', title: 'fraction of what is left',
      make(r) {
        const d1 = choose(r, [3, 4, 5]), n1 = int(r, 1, d1 - 1), d2 = choose(r, [2, 3, 4]), n2 = int(r, 1, d2 - 1);
        const total = d1 * d2 * int(r, 3, 12), first = (total * n1) / d1, second = ((total - first) * n2) / d2, value = total - first - second;
        return { q: `<p>Of the ${total} tickets for a concert, ${n1}/${d1} were sold in the first week and ${n2}/${d2} of the remaining tickets were sold in the second week. How many tickets were not sold?</p>`, ...numOpts(r, value, [total - first - (total * n2) / d2, first, second].filter((x) => x > 0)), value, total, n1, d1, n2, d2,
          hint: `"Of the remaining" means take ${n2}/${d2} of what is left after week 1, not of ${total}.`,
          sol: steps(`Week 1: ${n1}/${d1} × ${total} = ${first}. Left: ${total - first}.`, `Week 2: ${n2}/${d2} × ${total - first} = ${second}.`, `Not sold: ${total - first} − ${second} = <b>${value}</b>.`), trap: `Taking ${n2}/${d2} of the whole ${total}.` };
      }, check: (p) => p.total * (1 - p.n1 / p.d1) * (1 - p.n2 / p.d2) },
    { id: 'fr-g02', type: 'mcq', level: 2, exams: E, sub: 'operations', title: 'divide fractions',
      make(r) {
        const a = int(r, 1, 5), b = choose(r, [3, 4, 5, 8, 9].filter((x) => gcd(a, x) === 1 && x > a)), c = int(r, 1, 5), d = choose(r, [2, 3, 6, 7].filter((x) => gcd(c, x) === 1 && x > c));
        const value = (a * d) / (b * c);
        return { q: `<p>What is (${a}/${b}) ÷ (${c}/${d})? Give the answer as a decimal or fraction.</p>`, ...textOpts(r, frac(a * d, b * c), [frac(a * c, b * d), frac(b * c, a * d), frac(a + c, b + d), frac(a * d + 1, b * c), ...nearFracs(a * d, b * c)]), value, a, b, c, d,
          hint: 'Dividing by a fraction is multiplying by its flip.',
          sol: steps(`Flip the second fraction: ${d}/${c}.`, `${a}/${b} × ${d}/${c} = ${a * d}/${b * c}.`, `In lowest terms: <b>${frac(a * d, b * c)}</b> ≈ ${fmt(value, 3)}.`) };
      }, check: (p) => (p.a * p.d) / (p.b * p.c) },
    { id: 'fr-g03', type: 'mcq', level: 2, exams: E, sub: 'estimation', title: 'estimate a product',
      make(r) {
        const x = int(r, 18, 82) + choose(r, [0.1, 0.2, 0.3, -0.2, -0.1]), y = int(r, 11, 49) + choose(r, [0.1, 0.3, -0.2]), z = choose(r, [0.48, 0.52, 0.249, 0.251, 0.198, 0.202]);
        const est = Math.round(x) * Math.round(y) * (Math.round(z * 100) % 25 === 0 ? Math.round(z * 4) / 4 : Math.round(z * 5) / 5);
        const real = x * y * z;
        const nice = [real / 10, real / 3, real, real * 3, real * 10].map((v) => Math.round(v / 10 ** (Math.floor(Math.log10(v)) - 1)) * 10 ** (Math.floor(Math.log10(v)) - 1));
        const value = nice[2];
        return { q: `<p>Which is closest to ${fmt(x, 1)} × ${fmt(y, 1)} × ${z}?</p>`, ...numOpts(r, value, [nice[0], nice[1], nice[3], nice[4]]), value, x, y, z, abs: Math.abs(value) * 0.15,
          hint: 'Round each number to something easy, such as 0.48 ≈ 1/2 or 0.198 ≈ 1/5.',
          sol: steps(`Round: ${Math.round(x)} × ${Math.round(y)} × about ${z < 0.22 ? '1/5' : z < 0.3 ? '1/4' : '1/2'}.`, `That is about ${fmt(est)}.`, `The exact value is ${fmt(real, 2)}, so the closest choice is <b>${fmt(value)}</b>.`) };
      }, check: (p) => { const v = p.x * p.y * p.z, e = Math.floor(Math.log10(v)) - 1; return Math.round(v / 10 ** e) * 10 ** e; } },
  ],
};
