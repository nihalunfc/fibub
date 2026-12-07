import { int, choose, fmt, numOpts, textOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
export default {
  topic: 'spread',
  items: [
    { id: 'sp-001', type: 'mcq', level: 2, exams: E, sub: 'standard deviation',
      q: '<p>Each number in a list is increased by 10. What happens to the standard deviation?</p>', options: ['It increases by 10.', 'It increases by 100.', 'It is multiplied by 10.', 'It stays the same.', 'It cannot be determined.'], answer: 3,
      sol: '<p>Standard deviation measures how far values are from their mean. Adding 10 to every value moves the mean by 10 too, so every distance from the mean is unchanged.</p>' },
    { id: 'sp-002', type: 'mcq', level: 2, exams: E, sub: 'standard deviation',
      q: '<p>Which list has the largest standard deviation?</p>', options: ['5, 5, 5, 5', '4, 5, 5, 6', '1, 5, 5, 9', '3, 4, 6, 7', '2, 5, 5, 8'], answer: 2,
      sol: '<p>All five lists have mean 5, so compare distances from 5. In 1, 5, 5, 9 two values are 4 away, more than in any other list (2, 5, 5, 8 has two values 3 away; 3, 4, 6, 7 has distances 2, 1, 1, 2).</p>' },
    { id: 'sp-003', type: 'mcq', level: 3, exams: E, sub: 'median',
      q: '<p>The list 3, 8, <i>x</i>, 12, 15 is in increasing order, and its mean equals its median. What is <i>x</i>?</p>', options: ['9', '9.5', '10', '10.5', '11'], answer: 1,
      sol: '<p>The median is the middle value, <i>x</i>. The mean is (38 + <i>x</i>) ÷ 5. Setting them equal: 38 + <i>x</i> = 5<i>x</i>, so <i>x</i> = 9.5, which does sit between 8 and 12.</p>' },
    {id: "sp-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "median",q: "<p>What is the median of the numbers 3, 9, 5, 12, 7, 5?</p>",options: ["2","3","4","5","6"],answer: 4,sol: "<p>Sort: 3, 5, 5, 7, 9, 12. With six values the median is the mean of the 3rd and 4th: (5 + 7) ÷ 2 = 6.</p>",trap: "Not sorting first, or taking the 3rd value."},
    {id: "sp-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "range",q: "<p>The smallest number in a set is 6. The largest number is 4 more than three times the smallest. What is the range of the set?</p>",options: ["12","14","16","18","22"],answer: 2,sol: "<p>The largest is 3 × 6 + 4 = 22. Range = largest − smallest = 22 − 6 = 16.</p>",trap: "22 is the largest value, not the range."},
    {id: "sp-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "standard deviation",q: "<p>Each of the following sets of five numbers has a mean of 5. Which set has the greatest standard deviation?</p>",options: ["{5, 5, 5, 5, 5}","{3, 4, 5, 6, 7}","{4, 5, 5, 5, 6}","{2, 4, 5, 6, 8}","{1, 3, 5, 7, 9}"],answer: 4,sol: "<p>Standard deviation measures how far values lie from the mean. Sum of squared distances from 5: {1, 3, 5, 7, 9}: 16 + 4 + 0 + 4 + 16 = 40; {2, 4, 5, 6, 8}: 9 + 1 + 0 + 1 + 9 = 20; {3, 4, 5, 6, 7}: 10; {4, 5, 5, 5, 6}: 2; {5, 5, 5, 5, 5}: 0. The first set is the most spread out.</p>",trap: "The range alone is not the deviation, but here the widest set is also the most spread."},
    {id: "sp-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "mean and median",q: "<p>The ages of five people are 12, 15, 15, 18 and x. The mean of the five ages equals their median. What is x?</p>",answer: 15,tol: 0,calc: () => 75 - 60,sol: "<p>Whatever x is, the median of the five ages is 15: the two 15s guarantee that the middle value in order is 15 (for example x = 13 gives 12, 13, 15, 15, 18 and x = 100 gives 12, 15, 15, 18, 100). The mean is (60 + x) ÷ 5, and setting it equal to 15 gives 60 + x = 75, so x = <b>15</b>.</p>",trap: "Thinking that the median moves when x changes."},
    {id: "sp-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "extremes",q: "<p>A set of five different positive integers has a median of 7 and a mean of 9. What is the greatest possible value of the largest integer?</p>",options: ["20","25","26","27","30"],answer: 3,sol: "<p>The sum is 5 × 9 = 45. Order the numbers a &lt; b &lt; 7 &lt; d &lt; e. To make e as large as possible, make the others as small as possible: a = 1, b = 2, d = 8. That uses 1 + 2 + 7 + 8 = 18, leaving e = 45 − 18 = 27.</p>",trap: "Letting d equal 7 (not allowed, the numbers are different) gives 28."},
  ],
  gens: [
    { id: 'sp-g01', type: 'mcq', level: 1, exams: E, sub: 'median', title: 'median of a list',
      make(r) {
        const n = choose(r, [6, 7, 8, 9]), a = Array.from({ length: n }, () => int(r, 1, 60)), value = median(a), s = [...a].sort((x, y) => x - y);
        const mean = a.reduce((x, y) => x + y, 0) / n;
        return { q: `<p>What is the median of these numbers: ${a.join(', ')}?</p>`, ...numOpts(r, value, [a[n >> 1], +mean.toFixed(2), s[(n >> 1) - 1]]), value, a,
          hint: 'Put the numbers in order first; the median is the middle one (or the average of the two middle ones).',
          sol: steps(`In order: ${s.join(', ')}.`, n % 2 ? `With ${n} numbers the middle is number ${(n + 1) / 2}.` : `With ${n} numbers, average numbers ${n / 2} and ${n / 2 + 1}: (${s[n / 2 - 1]} + ${s[n / 2]}) ÷ 2.`, `Median = <b>${fmt(value)}</b>.`), trap: 'Taking the middle of the list without sorting it.' };
      }, check: (p) => median(p.a) },
    { id: 'sp-g02', type: 'mcq', level: 2, exams: E, sub: 'range', title: 'range after a change',
      make(r) {
        const n = int(r, 5, 8), a = Array.from({ length: n }, () => int(r, 10, 80)), k = choose(r, [2, 3, 0.5]), add = int(r, -10, 15);
        const lo = Math.min(...a), hi = Math.max(...a), value = Math.abs(k) * (hi - lo);
        return { q: `<p>The numbers ${a.join(', ')} are each multiplied by ${fmt(k)} and then ${add >= 0 ? 'increased' : 'decreased'} by ${Math.abs(add)}. What is the range of the new list?</p>`, ...numOpts(r, value, [hi - lo, value + add, k * (hi - lo) + 2 * add].map((x) => +x.toFixed(2)).filter((x) => x > 0)), value, a, k,
          hint: 'Adding the same number to every value does not change the range; multiplying does.',
          sol: steps(`Old range: ${hi} − ${lo} = ${hi - lo}.`, `Adding or subtracting ${Math.abs(add)} shifts everything equally: no effect on the range.`, `Multiplying by ${fmt(k)} scales it: ${fmt(k)} × ${hi - lo} = <b>${fmt(value)}</b>.`) };
      }, check: (p) => p.k * (Math.max(...p.a) - Math.min(...p.a)) },
    { id: 'sp-g03', type: 'mcq', level: 3, exams: E, sub: 'standard deviation', title: 'standard deviation of a small list',
      make(r) {
        const m = int(r, 5, 30), d = choose(r, [1, 2, 3, 4, 5]), n = choose(r, [2, 4]), a = []; for (let i = 0; i < n / 2; i++) a.push(m - d, m + d);
        const value = d; // every value is d from the mean
        return { q: `<p>What is the standard deviation of the list ${a.sort((x, y) => x - y).join(', ')}? (Use the population standard deviation: divide by the number of values.)</p>`, ...numOpts(r, value, [2 * d, d * d, d / 2]), value, a,
          hint: 'Find the mean, then how far each value is from it.',
          sol: steps(`Mean: ${m}. Every value is ${d} away from it.`, `Squared distances are all ${d * d}, so their average (the variance) is ${d * d}.`, `Standard deviation = √${d * d} = <b>${d}</b>.`), trap: `Answering the variance (${d * d}).` };
      }, check: (p) => { const m = p.a.reduce((x, y) => x + y, 0) / p.a.length; return Math.sqrt(p.a.reduce((s, x) => s + (x - m) ** 2, 0) / p.a.length); } },
  ],
};
