import { int, choose, fmt, numOpts, digitOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
const digitSum = (n) => String(n).split('').reduce((s, d) => s + +d, 0);
export default {
  topic: 'integers',
  items: [
    { id: 'in-001', type: 'mcq', level: 1, exams: E, sub: 'divisibility',
      q: '<p>Which of these numbers is divisible by 9?</p>', options: ['3,717', '4,321', '5,550', '6,104', '7,012'], answer: 0,
      sol: '<p>A number is divisible by 9 exactly when its digit sum is. Digit sums: 3+7+1+7 = 18 (divisible by 9), 10, 15, 11 and 10. Only 3,717 works (3,717 = 9 × 413).</p>', trap: '5,550 has digit sum 15, which is divisible by 3 but not by 9.' },
    { id: 'in-002', type: 'mcq', level: 2, exams: E, sub: 'divisibility',
      q: '<p>If <i>n</i> is divisible by both 6 and 10, which of the following must <i>n</i> be divisible by?</p>', options: ['12', '20', '30', '60', '120'], answer: 2,
      sol: '<p>Divisible by 6 = 2 × 3 and by 10 = 2 × 5 means <i>n</i> holds the primes 2, 3 and 5 at least once each, so <i>n</i> is a multiple of the LCM, 30. <i>n</i> = 30 itself is not divisible by 12, 20, 60 or 120, so only 30 must work.</p>', trap: 'Multiplying 6 × 10 = 60 counts the shared 2 twice.' },
    { id: 'in-003', type: 'mcq', level: 2, exams: E, sub: 'consecutive',
      q: '<p>The product of any three consecutive integers must be divisible by which of the following?</p>', options: ['4', '5', '6', '9', '12'], answer: 2,
      sol: '<p>Among any three consecutive integers one is a multiple of 3 and at least one is even, so the product is a multiple of 2 × 3 = 6. Test 1 × 2 × 3 = 6: it is not divisible by 4, 5, 9 or 12.</p>' },
    { id: 'in-004', type: 'mcq', level: 3, exams: E, sub: 'units digit',
      q: '<p>What is the units digit of 7<sup>43</sup>?</p>', options: ['1', '3', '5', '7', '9'], answer: 1,
      sol: '<p>Units digits of powers of 7 repeat in a cycle of 4: 7, 9, 3, 1. 43 = 4 × 10 + 3, so 7<sup>43</sup> ends like 7<sup>3</sup> = 343: units digit 3.</p>', trap: 'Using remainder 3 but counting the cycle from 0 gives 1.' },
    {id: "in-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "counting multiples",q: "<p>How many integers from 100 to 500, inclusive, are divisible by 12?</p>",options: ["29","32","33","34","35"],answer: 2,sol: "<p>The first multiple of 12 that is at least 100 is 108 = 12 × 9. The last one at most 500 is 492 = 12 × 41. The multiples are 12 × 9 up to 12 × 41, which is 41 − 9 + 1 = 33 numbers.</p>",trap: "Forgetting the \"+ 1\" when counting both ends gives 32."},
    {id: "in-006",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "consecutive integers",q: "<p>The sum of three consecutive even integers is 138. What is the greatest of the three?</p>",options: ["42","44","46","48","50"],answer: 3,sol: "<p>The middle number is the average: 138 ÷ 3 = 46. The integers are 44, 46 and 48, and the greatest is 48.</p>",trap: "46 is the middle number, not the greatest."},
    {id: "in-007",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "perfect squares",q: "<p>If n is a positive integer and 15n is the square of an integer, what is the smallest possible value of n?</p>",options: ["5","15","30","60","17"],answer: 1,sol: "<p>15 = 3 × 5. A perfect square has every prime in an even power, so 15n needs another 3 and another 5, which means n must supply 3 × 5 = 15. Then 15 × 15 = 225 = 15<sup>2</sup>.</p>",trap: "Choosing 3 or 5 supplies only one missing prime."},
    {id: "in-008",type: "nat",level: 4,exams: ["gmat","gre"],sub: "remainders",q: "<p>What is the smallest integer greater than 3 that leaves a remainder of 3 when divided by 4, by 5, and by 6?</p>",answer: 63,tol: 0,calc: () => 60 + 3,sol: "<p>A number that leaves remainder 3 on division by 4, 5 and 6 is 3 more than a common multiple of all three. The least common multiple of 4, 5 and 6 is 60. So the smallest such number is 60 + 3 = <b>63</b> (the number 3 itself is excluded).</p>",trap: "Giving 3 or 123 (using 4 × 5 × 6)."},
    {id: "in-009",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "inclusion-exclusion",q: "<p>How many three-digit positive integers are divisible by neither 3 nor 5?</p>",options: ["364","422","420","450","480"],answer: 4,sol: "<p>There are 900 three-digit integers (100 to 999). Multiples of 3: 333 − 33 = 300. Multiples of 5: 199 − 19 = 180. Multiples of 15 (both): 66 − 6 = 60. Divisible by 3 or 5: 300 + 180 − 60 = 420. Neither: 900 − 420 = 480.</p>",trap: "420 is the number divisible by 3 or 5, not the number divisible by neither. Forgetting that multiples of 15 are counted twice also leads to 420."},
    {"id":"in-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"common multiples","q":"<p>How many positive integers less than 200 are divisible by both 6 and 8?</p>","options":["7","8","9","25","33"],"answer":1,"sol":"<p>A number divisible by 6 and 8 is divisible by their LCM, 24. The multiples of 24 below 200 are 24, 48, ..., 192, which is ⌊199 ÷ 24⌋ = 8 numbers.</p>","trap":"Using 6 × 8 = 48 instead of the LCM 24."},
    {"id":"in-011","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"consecutive integers","q":"<p>The sum of five consecutive integers is 145. What is the product of the smallest and the largest of the five?</p>","options":["58","753","812","837","841"],"answer":3,"sol":"<p>The middle number is 145 ÷ 5 = 29, so the integers are 27, 28, 29, 30, 31. The product of the smallest and largest is 27 × 31 = 837. (A shortcut: 29² − 2² = 841 − 4 = 837.)</p>","trap":"Taking 29 × 29 = 841, which is the square of the middle, not the product of the ends."},
    {"id":"in-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"factorials","q":"<p>What is the greatest integer k such that 3<sup>k</sup> divides 20! evenly?</p>","options":["8","9","10","11","12"],"answer":0,"sol":"<p>Count the factors of 3 in 20!: ⌊20 ÷ 3⌋ = 6 multiples of 3, plus ⌊20 ÷ 9⌋ = 2 multiples of 9 (each gives one extra 3). Total = 6 + 2 = 8.</p>","trap":"Counting only the multiples of 3 (6)."},
    {"id":"in-013","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"digit sums","q":"<p>How many three-digit positive integers have digits that add up to 4?</p>","options":["6","9","10","12","15"],"answer":2,"sol":"<p>List by the hundreds digit. Hundreds 1: the other two digits add to 3 (03, 12, 21, 30), 4 numbers. Hundreds 2: other digits add to 2 (02, 11, 20), 3 numbers. Hundreds 3: add to 1 (01, 10), 2 numbers. Hundreds 4: 00, 1 number. Total = 4 + 3 + 2 + 1 = 10.</p>","trap":"Forgetting that the first digit cannot be 0, or missing numbers like 103."},
    {"id":"in-014","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"perfect cubes","q":"<p>What is the smallest positive integer n such that 180n is a perfect cube?</p>","options":["15","30","90","135","150"],"answer":4,"sol":"<p>180 = 2<sup>2</sup> × 3<sup>2</sup> × 5. In a cube every prime has an exponent that is a multiple of 3. So n must supply 2<sup>1</sup> × 3<sup>1</sup> × 5<sup>2</sup> = 2 × 3 × 25 = 150. Then 180n = 2<sup>3</sup> × 3<sup>3</sup> × 5<sup>3</sup> = 30<sup>3</sup>.</p>","trap":"Making it a perfect square instead (n = 5)."},
    {"id":"in-015","type":"nat","level":5,"exams":["gmat","gre"],"sub":"remainders","q":"<p>What is the sum of all integers between 100 and 200 that leave a remainder of 3 when divided by 7 and a remainder of 2 when divided by 5?</p>","answer":471,"tol":0,calc: () => { let s = 0; for (let n = 101; n < 200; n++) if (n % 7 === 3 && n % 5 === 2) s += n; return s; },"sol":"<p>The numbers that fit both conditions repeat every 35 (the LCM of 7 and 5). The smallest is 17 (17 = 2 × 7 + 3 = 3 × 5 + 2). Adding 35 each time: 17, 52, 87, 122, 157, 192. Between 100 and 200: 122 + 157 + 192 = <b>471</b>.</p>","trap":"Including 87, which is below 100."},
    {"id":"in-016","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"inclusion-exclusion","q":"<p>How many integers from 1 to 300, inclusive, are multiples of 4 or of 7 (or both)?</p>","options":["68","85","107","120","133"],"answer":2,"sol":"<p>Multiples of 4: ⌊300 ÷ 4⌋ = 75. Multiples of 7: ⌊300 ÷ 7⌋ = 42. Multiples of both are multiples of 28: ⌊300 ÷ 28⌋ = 10, counted twice. So 75 + 42 − 10 = 107.</p>","trap":"Adding 75 + 42 = 117 without removing the double-counted multiples of 28."},
    {"id":"in-017","type":"nat","level":3,"exams":["gmat","gre"],"sub":"consecutive odd integers","q":"<p>The sum of five consecutive odd integers is 135. What is the greatest of the five?</p>","answer":31,"tol":0,"sol":"<p>The middle number is the mean, 135 ÷ 5 = 27. The five numbers are 23, 25, 27, 29, 31, so the greatest is <b>31</b>.</p>","trap":"Using steps of 1 instead of 2 between odd integers.","calc":() => 135/5+4},
    {"id":"in-018","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"perfect squares","q":"<p>What is the smallest positive integer n such that 540n is the square of an integer?</p>","options":["3","5","10","13","15"],"answer":4,"sol":"<p>540 = 2<sup>2</sup> × 3<sup>3</sup> × 5. In a perfect square every prime has an even exponent, so n must supply one more 3 and one more 5: n = 3 × 5 = 15. Check: 540 × 15 = 8,100 = 90<sup>2</sup>.</p>","trap":"Fixing only one prime (3 or 5) instead of both."},
    {"id":"in-019","type":"nat","level":4,"exams":["gmat","gre"],"sub":"counting multiples","q":"<p>How many positive integers less than 1,000 are multiples of 3 but not multiples of 5?</p>","answer":267,"tol":0,"sol":"<p>Multiples of 3 below 1,000: ⌊999 ÷ 3⌋ = 333. Of these, the multiples of 15 are also multiples of 5: ⌊999 ÷ 15⌋ = 66. So 333 − 66 = <b>267</b>.</p>","trap":"Subtracting the multiples of 5 (199) instead of the multiples of 15.","calc":() => 333-66},
    {"id":"in-020","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"consecutive integers","q":"<p>The product of three consecutive positive integers is 8 times their sum. What is the sum of the squares of the three integers?</p>","options":["68","77","90","110","225"],"answer":1,"sol":"<p>Let the integers be n, n + 1 and n + 2. Their sum is 3n + 3 = 3(n + 1), so n(n + 1)(n + 2) = 24(n + 1). Dividing by n + 1: n(n + 2) = 24, so n = 4. The integers are 4, 5, 6 and 16 + 25 + 36 = 77.</p>","trap":"Forgetting that n + 1 can be cancelled, and trying to solve a cubic."},
    {"id":"in-021","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"sums and remainders","q":"<p>The first 40 positive multiples of 7 are added together. What is the remainder when the sum is divided by 11?</p>","options":["4","5","7","9","10"],"answer":3,"sol":"<p>The sum is 7 × (1 + 2 + … + 40) = 7 × 820 = 5740. Now 5740 = 11 × 521 + 9, so the remainder is 9.</p>","trap":"Computing the remainder of 820 only and forgetting to multiply by 7."},
  ],
  gens: [
    { id: 'in-g01', type: 'mcq', level: 2, exams: E, sub: 'multiples in a range', title: 'count the multiples in a range',
      make(r) {
        const k = choose(r, [3, 4, 6, 7, 8, 9, 11, 12, 13]), a = int(r, 10, 90), b = a + int(r, 60, 400);
        const first = Math.ceil(a / k) * k, last = Math.floor(b / k) * k, value = (last - first) / k + 1;
        return { q: `<p>How many multiples of ${k} are there from ${a} to ${b}, inclusive?</p>`, ...numOpts(r, value, [value - 1, value + 1, Math.round((b - a) / k)]), value, a, b, k,
          hint: 'Find the first and last multiple inside the range, then use (last − first) ÷ step + 1.',
          sol: steps(`First multiple of ${k} at or above ${a}: ${first}.`, `Last multiple at or below ${b}: ${last}.`, `Count = (${last} − ${first}) ÷ ${k} + 1 = ${(last - first) / k} + 1 = <b>${value}</b>.`), trap: 'Forgetting the +1 (counting gaps instead of numbers).' };
      }, check: (p) => Math.floor(p.b / p.k) - Math.floor((p.a - 1) / p.k) },
    { id: 'in-g02', type: 'mcq', level: 2, exams: E, sub: 'units digit', title: 'units digit of a power',
      make(r) {
        const b = choose(r, [2, 3, 7, 8, 12, 13, 17, 18]), e = int(r, 21, 99), u = b % 10;
        const cyc = [1, 2, 3, 4].map((i) => (u ** i) % 10), value = cyc[(e - 1) % 4];
        const rest = e % 4;
        return { q: `<p>What is the units digit of ${b}<sup>${e}</sup>?</p>`, ...digitOpts(r, value, cyc), value, b, e,
          hint: `Only the units digit ${u} matters. Write its powers until the units digits repeat.`,
          sol: steps(`Units digits of ${u}<sup>1</sup>, ${u}<sup>2</sup>, ${u}<sup>3</sup>, ${u}<sup>4</sup>: ${cyc.join(', ')}; then the cycle repeats every 4.`, `${e} ÷ 4 leaves remainder ${rest}${rest === 0 ? ', which means the 4th place in the cycle' : ''}.`, `So the units digit is <b>${value}</b>.`), trap: 'Counting a remainder of 0 as the first place in the cycle instead of the last.' };
      }, check: (p) => { let d = 1; for (let i = 0; i < p.e; i++) d = (d * (p.b % 10)) % 10; return d; } },
    { id: 'in-g03', type: 'mcq', level: 2, exams: E, sub: 'digit sum', title: 'find the missing digit',
      make(r) {
        const k = choose(r, [3, 9]); let n, d, value;
        do { n = int(r, 100, 999) * 10; d = int(r, 0, 9); } while ((digitSum(n) % k) === 0);
        const s = digitSum(n); value = (k - (s % k)) % k; // smallest digit
        const all = []; for (let x = 0; x <= 9; x++) if ((s + x) % k === 0) all.push(x);
        const shown = String(n).slice(0, 3);
        return { q: `<p>The four-digit number ${shown}<i>d</i>, where <i>d</i> is its units digit, is divisible by ${k}. What is the smallest possible value of <i>d</i>?</p>`, ...digitOpts(r, value, [value + 1, value + 3, 9 - value]), value, s, k,
          hint: `A number is divisible by ${k} when its digit sum is.`,
          sol: steps(`Digit sum without <i>d</i>: ${shown.split('').join(' + ')} = ${s}.`, `${s} + <i>d</i> must be a multiple of ${k}: <i>d</i> can be ${all.join(', ')}.`, `The smallest is <b>${value}</b>.`) };
      }, check: (p) => (p.k - (p.s % p.k)) % p.k },
    { id: 'in-g04', type: 'mcq', level: 3, exams: E, sub: 'consecutive', title: 'sum of consecutive integers',
      make(r) {
        const n = choose(r, [5, 7, 9, 11]), a = int(r, -6, 40), sum = n * (2 * a + n - 1) / 2, value = a + n - 1;
        return { q: `<p>The sum of ${n} consecutive integers is ${fmt(sum)}. What is the largest of the integers?</p>`, ...numOpts(r, value, [a, sum / n, value + 1]), value, sum, n,
          hint: 'For an odd count of consecutive integers, the middle one is the average: sum ÷ count.',
          sol: steps(`The middle integer is the average: ${fmt(sum)} ÷ ${n} = ${fmt(sum / n)}.`, `There are ${(n - 1) / 2} integers above the middle one.`, `Largest = ${fmt(sum / n)} + ${(n - 1) / 2} = <b>${fmt(value)}</b>.`), trap: `Stopping at the average (${fmt(sum / n)}).` };
      }, check: (p) => p.sum / p.n + (p.n - 1) / 2 },
  ],
};
