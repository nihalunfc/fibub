import { int, choose, fmt, frac, gcd, textOpts, numOpts, nearFracs, steps } from './_q.js';
const E = ['gmat', 'gre'];
const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));
const C = (n, k) => (k < 0 || k > n ? 0 : fact(n) / (fact(k) * fact(n - k)));
const wrongFracs = (a, b, alts) => alts.filter(([x, y]) => y > 0 && x >= 0 && x * b !== a * y).map(([x, y]) => frac(x, y));
export default {
  topic: 'probability',
  items: [
    { id: 'pb-001', type: 'mcq', level: 1, exams: E, sub: 'basic',
      q: '<p>Two fair coins are tossed. What is the probability of getting at least one head?</p>', options: ['1/4', '1/3', '1/2', '2/3', '3/4'], answer: 4,
      sol: '<p>The four equally likely outcomes are HH, HT, TH, TT. Only TT has no head, so P(at least one head) = 1 − 1/4 = 3/4.</p>' },
    { id: 'pb-002', type: 'mcq', level: 2, exams: E, sub: 'dice',
      q: '<p>Two fair dice are rolled. What is the probability that the total is 8?</p>', options: ['1/9', '5/36', '1/6', '7/36', '2/9'], answer: 1,
      sol: '<p>36 equally likely outcomes. Totals of 8: (2,6), (3,5), (4,4), (5,3), (6,2): 5 outcomes. P = 5/36.</p>' },
    { id: 'pb-003', type: 'mcq', level: 3, exams: E, sub: 'or',
      q: '<p>P(A) = 0.5, P(B) = 0.4 and P(A and B) = 0.2. What is P(A or B)?</p>', options: ['0.2', '0.5', '0.7', '0.9', '1'], answer: 2,
      sol: '<p>P(A or B) = P(A) + P(B) − P(A and B) = 0.5 + 0.4 − 0.2 = 0.7. Subtracting the overlap stops it being counted twice.</p>' },
    {id: "pb-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "dice",q: "<p>Two fair six-sided dice are rolled. What is the probability that the sum of the numbers is 8?</p>",options: ["1/9","5/36","1/6","7/36","5/18"],answer: 1,sol: "<p>There are 36 equally likely outcomes. The pairs summing to 8 are (2,6), (3,5), (4,4), (5,3) and (6,2): 5 outcomes. The probability is 5/36.</p>",trap: "1/6 is the probability of a sum of 7."},
    {id: "pb-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "without replacement",q: "<p>A bag holds 4 red and 6 blue marbles. Two marbles are drawn at random without replacement. What is the probability that both are red?</p>",options: ["2/15","4/25","1/6","1/5","2/5"],answer: 0,sol: "<p>P(first red) = 4/10 and P(second red | first red) = 3/9. Multiply: 4/10 × 3/9 = 12/90 = 2/15.</p>",trap: "4/25 = (4/10)<sup>2</sup> assumes the first marble is put back."},
    {id: "pb-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "at least one",q: "<p>A fair coin is tossed 4 times. What is the probability of getting at least one head?</p>",options: ["1/16","1/2","3/4","7/8","15/16"],answer: 4,sol: "<p>It is easier to use the complement: P(no heads) = (1/2)<sup>4</sup> = 1/16. So P(at least one head) = 1 − 1/16 = 15/16.</p>",trap: "1/16 is the probability of no heads (or of all heads)."},
    {id: "pb-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "independent events",q: "<p>A fair six-sided die is rolled twice. What is the probability that the product of the two numbers is even? Give your answer as a decimal.</p>",answer: 0.75,tol: 0,calc: () => 1 - 0.5 * 0.5,sol: "<p>The product is odd only when both numbers are odd: (3/6)(3/6) = 1/4. So P(even product) = 1 − 1/4 = 3/4 = <b>0.75</b>.</p>",trap: "Giving 0.25, the probability of an odd product."},
    {id: "pb-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "cards",q: "<p>Two cards are drawn at random, without replacement, from ten cards numbered 1 to 10. What is the probability that the sum of the two numbers is even?</p>",options: ["1/3","4/9","1/2","5/9","2/3"],answer: 1,sol: "<p>The sum is even when both cards are odd or both are even. Five odd and five even cards: P(both odd) = (5/10)(4/9) = 20/90; P(both even) = 20/90. Total = 40/90 = 4/9. It is below 1/2 because the second card cannot be the same card as the first, which leaves fewer cards of the same parity.</p>",trap: "Answering 1/2 assumes the second card is drawn from a fresh set of ten."},
    {"id":"pb-009","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"without replacement","q":"<p>A bag holds 5 red and 3 green marbles. Two marbles are drawn at random without replacement. What is the probability that both are the same colour?</p>","options":["5/14","1/2","15/28","13/28","17/32"],"answer":3,"sol":"<p>Both red: (5/8)(4/7) = 20/56. Both green: (3/8)(2/7) = 6/56. Together 26/56 = 13/28.</p>","trap":"Using 5/8 × 5/8 + 3/8 × 3/8 (with replacement)."},
    {"id":"pb-010","type":"mcq","level":3,"exams":["gmat","gre"],"sub":"dice","q":"<p>Two fair six-sided dice are rolled. What is the probability that the sum is a prime number?</p>","options":["5/12","1/3","7/18","1/2","4/9"],"answer":0,"sol":"<p>The prime sums are 2, 3, 5, 7 and 11, with 1, 2, 4, 6 and 2 ways respectively, 15 outcomes out of 36. 15/36 = 5/12.</p>","trap":"Forgetting that the sums 2 and 11 are prime or counting the sum 1."},
    {"id":"pb-011","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"binomial","q":"<p>A fair coin is tossed 5 times. What is the probability of getting exactly 3 heads?</p>","options":["3/10","3/8","5/16","1/4","1/2"],"answer":2,"sol":"<p>There are C(5, 3) = 10 ways to place the 3 heads, and each specific outcome has probability (1/2)<sup>5</sup> = 1/32. So the probability is 10/32 = 5/16.</p>","trap":"Multiplying (1/2)<sup>3</sup> and forgetting the arrangements."},
    {"id":"pb-012","type":"mcq","level":4,"exams":["gmat","gre"],"sub":"counting multiples","q":"<p>A three-digit positive integer is chosen at random. What is the probability that it is divisible by 7?</p>","options":["1/7","1/9","127/900","2/15","32/225"],"answer":4,"sol":"<p>There are 900 three-digit numbers. The multiples of 7 from 105 to 994 number (994 − 105) ÷ 7 + 1 = 128. The probability is 128/900 = 32/225.</p>","trap":"Using 1/7, which ignores the end effects of the range."},
    {"id":"pb-013","type":"mcq","level":5,"exams":["gmat","gre"],"sub":"at least one","q":"<p>Two cards are drawn at random, without replacement, from a standard deck of 52 cards. What is the probability that at least one of them is a heart?</p>","options":["7/16","15/34","3/7","9/20","13/34"],"answer":1,"sol":"<p>Use the complement. P(no heart) = (39/52)(38/51) = 1,482/2,652 = 19/34. So P(at least one heart) = 1 − 19/34 = 15/34 (about 0.441).</p>","trap":"Adding 13/52 + 13/52 = 1/2, which double counts the case of two hearts."},
    {"id":"pb-014","type":"nat","level":5,"exams":["gmat","gre"],"sub":"counting outcomes","q":"<p>A fair six-sided die is rolled three times. In how many of the 216 equally likely outcomes are the three numbers strictly increasing (each larger than the one before)?</p>","answer":20,"tol":0,calc: () => 6 * 5 * 4 / 6,"sol":"<p>Any 3 different numbers can be put in increasing order in exactly one way, so count the ways to choose 3 different numbers from 6: C(6, 3) = <b>20</b>.</p>","trap":"Counting 6 × 5 × 4 = 120, which counts every ordering of the same three numbers."},
  ],
  gens: [
    { id: 'pb-g01', type: 'mcq', level: 2, exams: E, sub: 'without replacement', title: 'draw two without putting back',
      make(r) {
        const red = int(r, 2, 8), blue = int(r, 2, 8), n = red + blue, a = red * (red - 1), b = n * (n - 1), value = a / b;
        return { q: `<p>A bag holds ${red} red and ${blue} blue marbles. Two are drawn at random without replacement. What is the probability that both are red?</p>`, ...textOpts(r, frac(a, b), wrongFracs(a, b, [[red * red, n * n], [red, n], [red * (red - 1), n * n], [C(red, 2) * 2 + 1, b]]).concat(nearFracs(a, b))), value, red, blue,
          hint: 'Multiply: P(first red) × P(second red, given the first was red).',
          sol: steps(`First red: ${red}/${n}.`, `Second red: ${red - 1}/${n - 1} (one red is gone).`, `${red}/${n} × ${red - 1}/${n - 1} = ${a}/${b} = <b>${frac(a, b)}</b>.`), trap: `Using ${red}/${n} twice forgets that the first marble is not put back.` };
      }, check: (p) => (p.red * (p.red - 1)) / ((p.red + p.blue) * (p.red + p.blue - 1)) },
    { id: 'pb-g02', type: 'mcq', level: 2, exams: E, sub: 'at least one', title: 'at least one success',
      make(r) {
        const p = choose(r, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5]]), n = choose(r, [2, 3]), [x, y] = p;
        const fa = (y - x) ** n, fb = y ** n, value = 1 - fa / fb;
        return { q: `<p>Each time a player shoots, the chance of scoring is ${x}/${y}, independent of other shots. If the player shoots ${n} times, what is the probability of scoring at least once?</p>`, ...textOpts(r, frac(fb - fa, fb), wrongFracs(fb - fa, fb, [[x * n, y], [x ** n, y ** n], [fa, fb], [x * n * (y - x), fb]]).concat(nearFracs(fb - fa, fb))), value, x, y, n,
          hint: 'At least once = 1 − (never scoring).',
          sol: steps(`Missing once has chance ${y - x}/${y}.`, `Missing all ${n}: (${y - x}/${y})<sup>${n}</sup> = ${fa}/${fb}.`, `At least once: 1 − ${fa}/${fb} = <b>${frac(fb - fa, fb)}</b>.`), trap: `Adding ${x}/${y} ${n} times can even give more than 1.` };
      }, check: (p) => 1 - ((p.y - p.x) / p.y) ** p.n },
    { id: 'pb-g03', type: 'mcq', level: 3, exams: E, sub: 'combinations', title: 'probability from combinations',
      make(r) {
        const m = int(r, 3, 7), w = int(r, 3, 7), k = 3, want = choose(r, [1, 2]), a = C(m, want) * C(w, k - want), b = C(m + w, k), value = a / b;
        return { q: `<p>Three people are picked at random from ${m} men and ${w} women. What is the probability that exactly ${want} of them ${want === 1 ? 'is a man' : 'are men'}?</p>`, ...textOpts(r, frac(a, b), wrongFracs(a, b, [[want, 3], [C(m, want), b], [m, m + w], [a, b * 2], [a * 2, b * 3]]).concat(nearFracs(a, b))), value, m, w, want,
          hint: 'Favourable groups ÷ all possible groups, both counted with combinations.',
          sol: steps(`All groups of 3: C(${m + w}, 3) = ${b}.`, `Exactly ${want} ${want === 1 ? 'man' : 'men'}: C(${m}, ${want}) × C(${w}, ${k - want}) = ${C(m, want)} × ${C(w, k - want)} = ${a}.`, `P = ${a}/${b} = <b>${frac(a, b)}</b>.`) };
      }, check: (p) => (C(p.m, p.want) * C(p.w, 3 - p.want)) / C(p.m + p.w, 3) },
  ],
};
