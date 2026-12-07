// SAT Math · Problem-solving and data analysis · probability and conditional probability. Original (fibub).
import { int, choose, frac, fmt, steps } from './_util.js';
const F = { section: 'math', domain: 'data' };

export default {
  topic: 'probability',
  gens: [
    { id: 'sat-pb-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'simple', facets: F, format: 'numeric',
      make(r) {
        const red = int(r, 2, 12), blue = int(r, 2, 12), green = int(r, 1, 10), c = choose(r, ['red', 'blue', 'green']);
        const k = { red, blue, green }[c], t = red + blue + green;
        return { q: `<p>A bag holds ${red} red, ${blue} blue and ${green} green marbles. One marble is picked at random. What is the probability that it is ${c}? Give your answer as a decimal or fraction.</p>`, answer: k / t, tol: 0.002, k, t,
          sol: steps(`Total marbles: ${t}. ${c[0].toUpperCase() + c.slice(1)} marbles: ${k}.`, `Probability = ${k}/${t} = <b>${frac(k, t)}</b> ≈ ${fmt(k / t, 3)}.`) };
      },
      verify: (p) => p.k / p.t },
    { id: 'sat-pb-g02', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'conditional from a table', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 5, 30), b = int(r, 5, 30), c = int(r, 5, 30), d = int(r, 5, 30);
        return { q: `<table class="qb-table"><tr><th></th><th>Likes the new menu</th><th>Does not</th></tr><tr><th>Adults</th><td>${a}</td><td>${b}</td></tr><tr><th>Teens</th><td>${c}</td><td>${d}</td></tr></table><p>A person is chosen at random from those who like the new menu. What is the probability that the person is a teen? Give a decimal or fraction.</p>`, answer: c / (a + c), tol: 0.002, a, c,
          sol: steps(`"From those who like the new menu" means the whole group is that column: ${a} + ${c} = ${a + c}.`, `Teens in it: ${c}. Probability = ${c}/${a + c} = <b>${frac(c, a + c)}</b>.`), trap: `Dividing by all ${a + b + c + d} people.` };
      },
      verify: (p) => p.c / (p.a + p.c) },
    { id: 'sat-pb-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'expected count', facets: F, format: 'numeric',
      make(r) {
        const p = choose(r, [0.02, 0.04, 0.05, 0.1, 0.15, 0.2, 0.25]), n = int(r, 4, 40) * 100;
        return { q: `<p>A factory finds that the probability a light bulb is faulty is ${p}. In a shipment of ${n.toLocaleString('en-US')} bulbs, how many would you expect to be faulty?</p>`, answer: p * n, tol: 0.001, p, n,
          sol: steps(`Expected number = probability × number of bulbs = ${p} × ${n} = <b>${fmt(p * n)}</b>.`) };
      },
      verify: (p) => p.p * p.n },
    { id: 'sat-pb-g04', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'two events', facets: F, format: 'numeric',
      make(r) {
        const s = choose(r, [6, 8, 10, 12]), k = int(r, 1, s / 2);
        return { q: `<p>A fair spinner has ${s} equal sections numbered 1 to ${s}. It is spun twice. What is the probability that both spins land on a number ${k === 1 ? 'equal to 1' : `less than or equal to ${k}`}? Give a decimal or fraction.</p>`, answer: (k / s) ** 2, tol: 0.0005, k, s,
          sol: steps(`One spin: ${k}/${s} = ${frac(k, s)}.`, `The spins are independent, so multiply: (${frac(k, s)})<sup>2</sup> = <b>${frac(k * k, s * s)}</b>.`) };
      },
      verify: (p) => (p.k / p.s) ** 2 },
  ],
  items: [
    { id: 'sat-pb-001', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'complement', facets: F,
      q: '<p>The probability that it rains on a given day is 0.35. What is the probability that it does not rain that day?</p>',
      options: ['0.65', '0.35', '0.5', '1.35'], answer: 0,
      sol: '<p>"Rains" and "does not rain" cover every case, so their probabilities add to 1: 1 − 0.35 = <b>0.65</b>.</p>' },
    { id: 'sat-pb-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'complement', facets: F,
      q: '<p>A bag holds 5 red, 3 blue and 2 green marbles. One marble is chosen at random. What is the probability that it is not red?</p>',
      options: ['1/5', '3/10', '1/2', '7/10'], answer: 2,
      sol: '<p>There are 10 marbles. The marbles that are not red are 3 + 2 = 5, so the probability is 5/10 = <b>1/2</b>. The probability of red is also 1/2, and the complement of red is the rest. 1/5 and 3/10 count only part of the non-red marbles.</p>' },
    { id: 'sat-pb-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'expected count', facets: F,
      q: '<p>A spinner lands on the shaded region with probability 3/8. If the spinner is spun 240 times, about how many times is it expected to land on the shaded region?</p>', answer: 90, tol: 0, calc: () => 3 / 8 * 240,
      sol: '<p>Expected count = (3/8) × 240 = <b>90</b>.</p>',
      trap: 'Dividing 240 by 3/8.' },
    { id: 'sat-pb-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'conditional probability', facets: F,
      q: '<p>A company has 150 employees.</p><table><tr><th></th><th>Manager</th><th>Staff</th></tr><tr><th>Remote</th><td>36</td><td>54</td></tr><tr><th>In the office</th><td>24</td><td>36</td></tr></table><p>If one employee who works remotely is chosen at random, what is the probability that the employee is a manager?</p>',
      options: ['6/25', '2/5', '3/5', '9/25'], answer: 1,
      sol: '<p>Only the 90 remote employees are possible, and 36 of them are managers: 36/90 = <b>2/5</b>. The fraction 6/25 = 36/150 divides by all employees, and 3/5 is the fraction of remote employees who are staff.</p>',
      trap: 'Dividing by the total number of employees.' },
    { id: 'sat-pb-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'union', facets: F,
      q: '<p>Events <i>A</i> and <i>B</i> are independent. The probability of <i>A</i> is 0.4 and the probability of <i>B</i> is 0.25. What is the probability that at least one of <i>A</i> and <i>B</i> occurs?</p>',
      options: ['0.65', '0.10', '0.45', '0.55'], answer: 3,
      sol: '<p>For independent events, P(<i>A</i> and <i>B</i>) = 0.4 × 0.25 = 0.10. Then P(<i>A</i> or <i>B</i>) = 0.4 + 0.25 − 0.10 = <b>0.55</b>. Adding without subtracting the overlap gives 0.65, and 0.10 is only the chance that both happen.</p>' },
    { id: 'sat-pb-006', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'without replacement', facets: F,
      q: '<p>A box holds 6 red tiles and 4 white tiles. Two tiles are drawn at random, one after the other, without putting the first back. What is the probability that both tiles are red? (Enter a fraction or a decimal rounded to three places.)</p>', answer: 0.3333333333333333, tol: 0.001, calc: () => 6 / 10 * 5 / 9,
      sol: '<p>P(first red) = 6/10. Then 5 red tiles remain among 9, so P(second red) = 5/9. Multiply: (6/10)(5/9) = 30/90 = <b>1/3</b> ≈ 0.333. With replacement the answer would be 0.36.</p>',
      trap: 'Using 6/10 for both draws.' },
    { id: 'sat-pb-007', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'at least one', facets: F,
      q: '<p>A fair six-sided die is rolled three times. What is the probability that at least one of the rolls shows a 6?</p>',
      options: ['91/216', '1/2', '1/216', '125/216'], answer: 0,
      sol: '<p>Use the complement. P(no 6 on one roll) = 5/6, so P(no 6 in three rolls) = (5/6)<sup>3</sup> = 125/216. Then P(at least one 6) = 1 − 125/216 = <b>91/216</b>. The value 125/216 is the chance of no sixes, and 1/2 comes from adding 1/6 three times.</p>',
      trap: 'Adding 1/6 three times.' },
    { id: 'sat-pb-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'expected value', facets: F,
      q: '<p>In a game at a fair, a player pays &#36;3 to spin a wheel. The wheel pays &#36;12 with probability 1/5, pays &#36;2 with probability 1/2, and pays nothing otherwise. What is the expected net gain per play, in dollars, for the player?</p>',
      options: ['3.40', '−0.40', '0.40', '0'], answer: 2,
      sol: '<p>Expected winnings = 12 × 1/5 + 2 × 1/2 + 0 × 0.3 = 2.40 + 1.00 = 3.40. The player pays 3, so the expected net gain is 3.40 − 3 = <b>0.40</b>. The value 3.40 forgets the cost to play.</p>',
      trap: 'Forgetting to subtract the cost of playing.' },
    { id: 'sat-pb-009', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'conditional', facets: F,
      q: '<p>Two fair six-sided dice are rolled. Given that at least one of the dice shows an even number, what is the probability that the sum of the two dice is 8? (Enter a fraction or a decimal rounded to three places.)</p>', answer: 0.1111111111111111, tol: 0.001, calc: () => 3 / 27,
      sol: '<p>Out of 36 outcomes, those with at least one even die are 36 − 9 (both odd) = 27. Among these, the sums of 8 are (2, 6), (6, 2) and (4, 4); the outcomes (3, 5) and (5, 3) have no even die, so they are excluded. That gives 3 outcomes, so the probability is 3/27 = <b>1/9</b> ≈ 0.111. Using the full list of 5 sums of 8 over 36 would ignore the condition.</p>',
      trap: 'Dividing by 36 instead of by the 27 outcomes that fit the condition.' },
  ],
};
