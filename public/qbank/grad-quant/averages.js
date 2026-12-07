import { int, choose, fmt, numOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
export default {
  topic: 'averages',
  items: [
    { id: 'av-001', type: 'mcq', level: 1, exams: E, sub: 'missing value',
      q: '<p>The average of four numbers is 15. Three of them are 10, 12 and 20. What is the fourth?</p>', options: ['13', '15', '18', '20', '42'], answer: 2,
      sol: '<p>The four numbers add to 4 × 15 = 60. The three known ones add to 42, so the fourth is 60 − 42 = 18.</p>' },
    { id: 'av-002', type: 'mcq', level: 2, exams: E, sub: 'weighted',
      q: '<p>A class of 20 students averaged 70 on a test and another class of 30 students averaged 80. What was the average of all 50 students?</p>', options: ['74', '75', '76', '77', '78'], answer: 2,
      sol: '<p>Total points: 20 × 70 + 30 × 80 = 1,400 + 2,400 = 3,800. 3,800 ÷ 50 = 76. The bigger class pulls the average toward 80.</p>', trap: 'The plain average of 70 and 80 (75) ignores the class sizes.' },
    { id: 'av-003', type: 'mcq', level: 3, exams: E, sub: 'evenly spaced',
      q: '<p>What is the average of all the multiples of 7 from 14 to 140, inclusive?</p>', options: ['70', '73.5', '77', '80.5', '84'], answer: 2,
      sol: '<p>For evenly spaced numbers the average is the average of the first and last: (14 + 140) ÷ 2 = 77.</p>' },
    {id: "av-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "removing a value",q: "<p>The average of five numbers is 12. When one of the numbers is removed, the average of the remaining four is 10. What number was removed?</p>",options: ["18","20","22","24","26"],answer: 1,sol: "<p>The five numbers total 5 × 12 = 60; the remaining four total 4 × 10 = 40. The removed number is 60 − 40 = 20.</p>",trap: "Subtracting the averages (2)."},
    {id: "av-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "adding a value",q: "<p>The average age of four people is 30. When a fifth person joins, the average age becomes 32. How old is the fifth person?</p>",options: ["35","36","38","40","42"],answer: 3,sol: "<p>Total before: 4 × 30 = 120. Total after: 5 × 32 = 160. The new person is 160 − 120 = 40.</p>",trap: "Adding 2 to 30 (32) forgets the effect is spread over five people."},
    {id: "av-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "average of integers",q: "<p>The average of the first n positive integers is 17. What is n?</p>",options: ["33","34","35","37","41"],answer: 0,sol: "<p>The average of 1 to n is (n + 1)/2. Setting (n + 1)/2 = 17 gives n = 33. Check: the numbers 1 to 33 average (1 + 33)/2 = 17.</p>",trap: "Using n/2 = 17 (n = 34)."},
    {id: "av-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "missing value",q: "<p>The mean of six numbers is 14. Five of them have a mean of 13. What is the sixth number?</p>",answer: 19,tol: 0,calc: () => 6 * 14 - 5 * 13,sol: "<p>Total of all six: 6 × 14 = 84. Total of the five: 5 × 13 = 65. The sixth number is 84 − 65 = <b>19</b>.</p>",trap: "Averaging the two means (13.5) or reusing 14; always work with totals."},
    {id: "av-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "weighted average",q: "<p>In a class, the boys average 70 on a test and the girls average 80. The whole class averages 76. What is the ratio of boys to girls?</p>",options: ["2 : 3","3 : 4","4 : 5","1 : 1","3 : 2"],answer: 0,sol: "<p>The class average 76 is 6 above the boys' average and 4 below the girls' average, so the weights are in the ratio 4 : 6 = 2 : 3 (the average is closer to the larger group). Check with 2 boys and 3 girls: (140 + 240) ÷ 5 = 76.</p>",trap: "Swapping the ratio: 76 is closer to the girls' average of 80, so there are more girls than boys."},
  ],
  gens: [
    { id: 'av-g01', type: 'mcq', level: 1, exams: E, sub: 'missing value', title: 'score needed on the last test',
      make(r) {
        const n = int(r, 3, 6), scores = Array.from({ length: n }, () => int(r, 62, 95)), target = int(r, 75, 88), sum = scores.reduce((a, b) => a + b, 0), value = target * (n + 1) - sum;
        if (value > 100 || value < 40) return this.make(r);
        return { q: `<p>A student's first ${n} test scores are ${scores.join(', ')}. What must she score on the next test to make her average for all ${n + 1} tests exactly ${target}?</p>`, ...numOpts(r, value, [target * n - sum + target, Math.round(sum / n), target]), value, scores, target,
          hint: `An average of ${target} over ${n + 1} tests means a total of ${target} × ${n + 1}.`,
          sol: steps(`Total needed: ${target} × ${n + 1} = ${target * (n + 1)}.`, `Total so far: ${scores.join(' + ')} = ${sum}.`, `Needed: ${target * (n + 1)} − ${sum} = <b>${value}</b>.`) };
      }, check: (p) => p.target * (p.scores.length + 1) - p.scores.reduce((a, b) => a + b, 0) },
    { id: 'av-g02', type: 'mcq', level: 2, exams: E, sub: 'weighted', title: 'weighted average of two groups',
      make(r) {
        const n1 = int(r, 2, 12) * 5, n2 = int(r, 2, 12) * 5, a1 = int(r, 50, 75), a2 = a1 + int(r, 5, 25), value = (n1 * a1 + n2 * a2) / (n1 + n2);
        return { q: `<p>A company has ${n1} part-time staff earning an average of &#36;${a1} a day and ${n2} full-time staff earning an average of &#36;${a2} a day. What is the average daily pay of all the staff, in dollars?</p>`, ...numOpts(r, value, [(a1 + a2) / 2, (n1 * a2 + n2 * a1) / (n1 + n2), a2 - a1].map((x) => +x.toFixed(2))), value, n1, n2, a1, a2,
          hint: 'Find the total pay of each group, add, and divide by the total number of people.',
          sol: steps(`Totals: ${n1} × ${a1} = ${n1 * a1} and ${n2} × ${a2} = ${n2 * a2}.`, `All staff: ${n1 * a1 + n2 * a2} ÷ ${n1 + n2}.`, `= <b>&#36;${fmt(value, 2)}</b>.`), trap: 'Averaging the two averages ignores the group sizes.' };
      }, check: (p) => (p.n1 * p.a1 + p.n2 * p.a2) / (p.n1 + p.n2) },
    { id: 'av-g03', type: 'mcq', level: 2, exams: E, sub: 'change', title: 'average after one leaves',
      make(r) {
        const n = int(r, 6, 15), avg = int(r, 20, 60), leave = avg + int(r, -15, 25), value = (n * avg - leave) / (n - 1);
        if (leave === avg) return this.make(r);
        return { q: `<p>The average age of ${n} people in a room is ${avg}. One person, aged ${leave}, leaves. What is the average age of the people who remain?</p>`, ...numOpts(r, value, [avg - (leave - avg) / n, (n * avg - leave) / n, avg].map((x) => +x.toFixed(3))), value, n, avg, leave, tol: 0.003,
          hint: 'Work with totals: the total age goes down by the age of the person who leaves.',
          sol: steps(`Total age: ${n} × ${avg} = ${n * avg}.`, `After one leaves: ${n * avg} − ${leave} = ${n * avg - leave}, shared by ${n - 1} people.`, `${n * avg - leave} ÷ ${n - 1} = <b>${fmt(value, 2)}</b>.`), trap: `Dividing by ${n} instead of ${n - 1}.` };
      }, check: (p) => (p.n * p.avg - p.leave) / (p.n - 1) },
  ],
};
