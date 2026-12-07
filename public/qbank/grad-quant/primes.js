import { int, choose, fmt, gcd, lcm, numOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
function factor(n) { const f = []; for (let p = 2; p * p <= n; p++) while (n % p === 0) { f.push(p); n /= p; } if (n > 1) f.push(n); return f; }
const powers = (n) => { const m = new Map(); for (const p of factor(n)) m.set(p, (m.get(p) || 0) + 1); return m; };
const show = (n) => [...powers(n)].map(([p, e]) => (e > 1 ? `${p}<sup>${e}</sup>` : `${p}`)).join(' × ');
export default {
  topic: 'primes',
  items: [
    { id: 'pr-001', type: 'mcq', level: 1, exams: E, sub: 'primes',
      q: '<p>How many prime numbers are between 30 and 50?</p>', options: ['3', '4', '5', '6', '7'], answer: 2,
      sol: '<p>Check the odd numbers: 31, 37, 41, 43 and 47 are prime; 33, 35, 39, 45 and 49 are not (3 × 11, 5 × 7, 3 × 13, 5 × 9, 7 × 7). That is 5 primes.</p>', trap: 'Counting 49 (= 7 × 7) as prime.' },
    { id: 'pr-002', type: 'mcq', level: 2, exams: E, sub: 'primes',
      q: '<p>Which statement about prime numbers is true?</p>', options: ['1 is the smallest prime.', 'Every prime is odd.', '2 is the only even prime.', 'The sum of two primes is always even.', 'There are exactly 100 primes below 1,000.'], answer: 2,
      sol: '<p>A prime has exactly two factors, 1 and itself. 1 has only one factor, so it is not prime. 2 is prime and even; every other even number has 2 as a factor, so 2 is the only even prime. 2 + 3 = 5 is odd. There are 168 primes below 1,000.</p>' },
    { id: 'pr-003', type: 'mcq', level: 3, exams: E, sub: 'trailing zeros',
      q: '<p>How many zeros are at the end of 30! (30 factorial)?</p>', options: ['3', '5', '6', '7', '10'], answer: 3,
      sol: '<p>Each trailing zero needs a 10 = 2 × 5, and 5s are rarer than 2s. Count the 5s in 1 × 2 × ... × 30: multiples of 5 give 30 ÷ 5 = 6, and 25 gives one extra 5. Total 7 zeros.</p>', trap: 'Forgetting that 25 = 5 × 5 holds two 5s gives 6.' },
    {id: "pr-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "GCD",q: "<p>What is the greatest common divisor of 84 and 126?</p>",options: ["42","84","47","52","57"],answer: 0,sol: "<p>84 = 2<sup>2</sup> × 3 × 7 and 126 = 2 × 3<sup>2</sup> × 7. Take the lower power of each shared prime: 2 × 3 × 7 = 42.</p>",trap: "21 misses a factor of 2; 84 does not divide 126."},
    {id: "pr-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "LCM",q: "<p>What is the least common multiple of 12, 18 and 30?</p>",options: ["158","90","180","360","540"],answer: 2,sol: "<p>12 = 2<sup>2</sup> × 3, 18 = 2 × 3<sup>2</sup>, 30 = 2 × 3 × 5. Take the highest power of each prime: 2<sup>2</sup> × 3<sup>2</sup> × 5 = 180.</p>",trap: "Multiplying all three numbers (6,480) is a common multiple, not the least."},
    {id: "pr-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "GCD times LCM",q: "<p>The product of two positive integers is 360 and their greatest common divisor is 6. What is their least common multiple?</p>",options: ["53","30","36","60","90"],answer: 3,sol: "<p>For two numbers, GCD × LCM = product. So LCM = 360 ÷ 6 = 60. (Example: 12 and 30 have product 360, GCD 6 and LCM 60.)</p>",trap: "Using LCM = product × GCD, or LCM = product ÷ GCD²."},
    {id: "pr-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "number of divisors",q: "<p>How many positive divisors does 360 have?</p>",answer: 24,tol: 0,calc: () => 4 * 3 * 2,sol: "<p>360 = 2<sup>3</sup> × 3<sup>2</sup> × 5. Add 1 to each exponent and multiply: (3 + 1)(2 + 1)(1 + 1) = 4 × 3 × 2 = <b>24</b>.</p>",trap: "Adding the exponents (6) or multiplying them (6) instead of adding 1 first."},
    {id: "pr-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "number of divisors",q: "<p>The number n = 2<sup>a</sup> × 3<sup>2</sup>, where a is a positive integer, has exactly 18 positive divisors. What is a?</p>",options: ["5","6","8","7","9"],answer: 0,sol: "<p>The number of divisors is (a + 1)(2 + 1) = 3(a + 1). Setting 3(a + 1) = 18 gives a + 1 = 6, so a = 5.</p>",trap: "Solving a + 1 = 18 ÷ 2, or forgetting the +1 in each factor."},
    {"id":"pr-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"LCM","q":"<p>Three bells ring every 12, 15 and 20 minutes. They ring together at 9:00. After how many minutes will they next ring together?</p>","options":["30","47","60","120","180"],"answer":2,"sol":"<p>The next time is the least common multiple of 12, 15 and 20. 12 = 2<sup>2</sup> × 3, 15 = 3 × 5, 20 = 2<sup>2</sup> × 5. Taking the highest power of each prime: 2<sup>2</sup> × 3 × 5 = 60 minutes, so at 10:00.</p>","trap":"Multiplying 12 × 15 × 20 or using the product of the largest two."},
    {"id":"pr-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"prime factors","q":"<p>What is the sum of the distinct prime factors of 2,310?</p>","options":["22","25","26","27","28"],"answer":4,"sol":"<p>2,310 = 2 × 3 × 5 × 7 × 11. These are five distinct primes, and their sum is 2 + 3 + 5 + 7 + 11 = 28.</p>","trap":"Adding 1 as a factor (29) or mixing up \"sum of factors\" with the sum of prime factors."},
    {"id":"pr-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"GCD","q":"<p>What is the greatest integer that divides each of 504, 756 and 1,134 with no remainder?</p>","options":["63","126","139","252","378"],"answer":1,"sol":"<p>Factor: 504 = 2<sup>3</sup> × 3<sup>2</sup> × 7, 756 = 2<sup>2</sup> × 3<sup>3</sup> × 7, 1,134 = 2 × 3<sup>4</sup> × 7. The GCD takes the smallest power of each prime: 2 × 3<sup>2</sup> × 7 = 126.</p>","trap":"Taking the larger powers (that gives the LCM)."},
    {"id":"pr-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"divisors","q":"<p>How many positive divisors of 720 are perfect squares?</p>","options":["3","4","5","6","8"],"answer":3,"sol":"<p>720 = 2<sup>4</sup> × 3<sup>2</sup> × 5. A divisor is a perfect square when every exponent is even. Exponent of 2: 0, 2 or 4 (3 choices); of 3: 0 or 2 (2 choices); of 5: 0 (1 choice). Total = 3 × 2 × 1 = 6.</p>","trap":"Counting all divisors (30) instead of the square ones."},
    {"id":"pr-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"number of divisors","q":"<p>A positive integer n has exactly 15 positive divisors and is a multiple of 12. What is the smallest possible value of n?</p>","options":["144","158","192","288","324"],"answer":0,"sol":"<p>A count of 15 = 3 × 5 means n = p<sup>4</sup>q<sup>2</sup> for two primes (or p<sup>14</sup>, which is too big and not divisible by two primes). To be a multiple of 12 = 2<sup>2</sup> × 3, use 2 and 3. Options: 2<sup>4</sup> × 3<sup>2</sup> = 144, or 2<sup>2</sup> × 3<sup>4</sup> = 324. The smaller is 144. Check: (4 + 1)(2 + 1) = 15.</p>","trap":"Choosing 324, which also works but is not the smallest."},
    {"id":"pr-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"coprime counting","q":"<p>How many integers from 1 to 100, inclusive, have no prime factor in common with 30?</p>","answer":26,"tol":0,calc: () => { let c = 0; const g = (a, b) => (b ? g(b, a % b) : a); for (let n = 1; n <= 100; n++) if (g(n, 30) === 1) c++; return c; },"sol":"<p>Numbers sharing no factor with 30 are not divisible by 2, 3 or 5. Out of 100: 50 are even, 33 multiples of 3, 20 multiples of 5. Add back the overlaps: multiples of 6 (16), of 10 (10), of 15 (6), then subtract the multiples of 30 (3). Divisible by at least one: 50 + 33 + 20 − 16 − 10 − 6 + 3 = 74. So 100 − 74 = <b>26</b>.</p>","trap":"Subtracting without adding back the overlaps."},
  ],
  gens: [
    { id: 'pr-g01', type: 'mcq', level: 2, exams: E, sub: 'number of factors', title: 'count the factors of a number',
      make(r) {
        const a = choose(r, [2, 3]), b = choose(r, [5, 7]), ea = int(r, 1, 4), eb = int(r, 1, 3), c = choose(r, [1, 11, 13]);
        const n = a ** ea * b ** eb * c, value = (ea + 1) * (eb + 1) * (c > 1 ? 2 : 1);
        return { q: `<p>How many positive factors does ${fmt(n)} have?</p>`, ...numOpts(r, value, [ea * eb * (c > 1 ? 1 : 1), ea + eb + (c > 1 ? 1 : 0), value / 2]), value, n,
          hint: 'Write the prime factorisation, add 1 to each exponent and multiply.',
          sol: steps(`${fmt(n)} = ${show(n)}.`, `Each factor chooses how many of each prime to take: ${[...powers(n).values()].map((e) => `${e + 1} choices`).join(', ')}.`, `Number of factors = ${[...powers(n).values()].map((e) => e + 1).join(' × ')} = <b>${value}</b>.`), trap: 'Multiplying the exponents without adding 1 first.' };
      }, check: (p) => { let c = 0; for (let i = 1; i <= p.n; i++) if (p.n % i === 0) c++; return c; } },
    { id: 'pr-g02', type: 'mcq', level: 2, exams: E, sub: 'gcd lcm', title: 'least common multiple',
      make(r) {
        const g = choose(r, [2, 3, 4, 5, 6]), x = choose(r, [2, 3, 5, 7]), y = choose(r, [3, 4, 5, 7, 9].filter((v) => gcd(v, x) === 1));
        const a = g * x, b = g * y, value = lcm(a, b);
        return { q: `<p>Two lights blink together at noon. One blinks every ${a} seconds and the other every ${b} seconds. After how many seconds do they next blink together?</p>`, ...numOpts(r, value, [a * b, gcd(a, b), a + b]), value, a, b,
          hint: 'They meet again at the least common multiple: take each prime the highest number of times it appears.',
          sol: steps(`${a} = ${show(a)} and ${b} = ${show(b)}.`, `LCM takes every prime at its highest power: ${show(value)}.`, `LCM = <b>${value}</b> seconds. (Check: ${a} × ${b} ÷ GCD ${gcd(a, b)} = ${value}.)`), trap: `Multiplying ${a} × ${b} = ${a * b} counts the shared factor ${g} twice.` };
      }, check: (p) => lcm(p.a, p.b) },
    { id: 'pr-g03', type: 'mcq', level: 2, exams: E, sub: 'gcd lcm', title: 'greatest common divisor',
      make(r) {
        const g = choose(r, [4, 6, 8, 9, 12, 14, 15, 18]), x = choose(r, [3, 5, 7, 11]), y = choose(r, [2, 4, 8, 13].filter((v) => gcd(v, x) === 1));
        const a = g * x, b = g * y, value = gcd(a, b);
        return { q: `<p>A teacher has ${a} pencils and ${b} erasers. She makes identical gift bags with no items left over, each bag holding the same number of pencils and the same number of erasers. What is the greatest number of bags she can make?</p>`, ...numOpts(r, value, [g / 2, lcm(a, b) / 10, x + y]), value, a, b,
          hint: 'The number of bags must divide both counts: find the greatest common divisor.',
          sol: steps(`${a} = ${show(a)}; ${b} = ${show(b)}.`, `GCD takes only the shared primes at their lowest power: ${show(value)} = ${value}.`, `So <b>${value}</b> bags, each with ${a / value} pencils and ${b / value} erasers.`) };
      }, check: (p) => gcd(p.a, p.b) },
    { id: 'pr-g04', type: 'mcq', level: 3, exams: E, sub: 'prime factors', title: 'smallest multiplier for a perfect square',
      make(r) {
        const base = choose(r, [2, 3, 5, 6, 7, 10]), extra = choose(r, [2, 3, 5, 6, 7, 10, 15, 14].filter((v) => v !== base));
        const n = base * base * extra * choose(r, [1, 4, 9]);
        let value = 1; for (const [p, e] of powers(n)) if (e % 2) value *= p;
        return { q: `<p>What is the smallest positive integer <i>k</i> such that ${fmt(n)}<i>k</i> is the square of an integer?</p>`, ...numOpts(r, value, [n, extra * 2, value * 2]), value, n,
          hint: 'In a perfect square every prime appears an even number of times.',
          sol: steps(`${fmt(n)} = ${show(n)}.`, `The primes with odd exponents must get one more: ${[...powers(n)].filter(([, e]) => e % 2).map(([p]) => p).join(' × ') || 'none'}.`, `So <b>k = ${value}</b>, making ${fmt(n * value)} = ${Math.sqrt(n * value)}<sup>2</sup>.`) };
      }, check: (p) => { for (let k = 1; ; k++) if (Number.isInteger(Math.sqrt(p.n * k))) return k; } },
  ],
};
