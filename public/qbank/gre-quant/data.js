// GRE data analysis: quartiles and box plots, the normal curve (68-95-99.7), and percentiles.
import { int, choose, numOpts, fmt, steps } from '../grad-quant/_q.js';
const E = ['gre'];
const med = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
// Quartiles as the medians of the lower and upper halves (the method most US courses and the GRE use).
const quart = (a) => { const s = a.slice().sort((x, y) => x - y), n = s.length, h = Math.floor(n / 2); return [med(s.slice(0, h)), med(s), med(s.slice(n % 2 ? h + 1 : h))]; };
const nt = (id, level, sub, q, answer, calc, sol, trap, tol = 0) => ({ id, type: 'nat', level, exams: E, format: 'numeric', sub, q: `<p>${q}</p>`, answer, calc, tol, sol: `<p>${sol}</p>`, ...(trap ? { trap } : {}) });
const mc = (id, level, sub, q, options, answer, sol, trap) => ({ id, type: 'mcq', level, exams: E, format: 'single', sub, q: `<p>${q}</p>`, options, answer, sol: `<p>${sol}</p>`, ...(trap ? { trap } : {}) });
const ms = (id, level, sub, q, options, answer, sol, trap) => ({ id, type: 'msq', level, exams: E, format: 'multi', sub, q: `<p>${q}</p><p>Select <b>all</b> that apply.</p>`, options, answer, sol: `<p>${sol}</p>`, ...(trap ? { trap } : {}) });
const DATA_ITEMS = [
  nt('dat-001', 2, 'mean', 'The mean of five numbers is 14. A sixth number, 20, is added to the list. What is the mean of the six numbers?', 15, () => (5 * 14 + 20) / 6,
    'The first five numbers total 5 × 14 = 70. With 20 added, the total is 90 for six numbers, so the mean is 90 ÷ 6 = <b>15</b>.', 'Averaging 14 and 20 to get 17.'),
  nt('dat-002', 3, 'quartiles', 'The data set is 3, 5, 7, 8, 12, 13, 14, 18, 21. What is the interquartile range (Q3 − Q1)?', 10, () => { const lo = [3, 5, 7, 8], hi = [13, 14, 18, 21]; return (hi[1] + hi[2]) / 2 - (lo[1] + lo[2]) / 2; },
    'There are 9 values and the median is 12. The lower half (3, 5, 7, 8) has median (5 + 7) ÷ 2 = 6, so Q1 = 6. The upper half (13, 14, 18, 21) has median (14 + 18) ÷ 2 = 16, so Q3 = 16. IQR = 16 − 6 = <b>10</b>.', 'Including the median 12 in both halves, which changes both quartiles.'),
  nt('dat-003', 3, 'standard deviation', 'Exam scores are approximately normally distributed with a mean of 72 and a standard deviation of 6. How many standard deviations from the mean is a score of 63? Use a negative number for below the mean.', -1.5, () => (63 - 72) / 6,
    'z = (score − mean) ÷ standard deviation = (63 − 72) ÷ 6 = <b>−1.5</b>. The negative sign shows the score is below the mean.', 'Leaving out the negative sign.'),
  mc('dat-004', 3, 'normal distribution', 'Heights in a large group are approximately normal with a mean of 100 and a standard deviation of 15. About what percent of the group has a height between 70 and 130?', ['34%', '68%', '95%', '99.7%'], 2,
    '70 and 130 are exactly 2 standard deviations below and above the mean (100 ± 30). By the 68-95-99.7 rule, about <b>95%</b> lie within 2 standard deviations.', 'Using 68% (1 standard deviation) or 34% (one side only).'),
  nt('dat-005', 4, 'weighted mean', 'Class A has 20 students with a mean score of 80. Class B has 30 students with a mean score of 70. What is the mean score of all 50 students?', 74, () => (20 * 80 + 30 * 70) / 50,
    'Class A total: 20 × 80 = 1600. Class B total: 30 × 70 = 2100. Combined: 3700 ÷ 50 = <b>74</b>.', 'Averaging 80 and 70 to get 75: Class B has more students, so the mean sits nearer 70.'),
  mc('dat-006', 4, 'median', 'In the list 4, 6, 9, 11, 40, the largest value 40 is replaced by 14. Which statement about the new list is true?', ['The mean and the median both stay the same.', 'The median stays at 9 and the mean falls.', 'The mean stays the same and the median falls.', 'The median rises and the range stays the same.'], 1,
    'The median is the middle value, 9, in both lists. The mean falls from 70 ÷ 5 = 14 to 44 ÷ 5 = 8.8. The range also falls, from 36 to 10. So <b>the median stays at 9 and the mean falls</b>.', 'Thinking every statistic changes when one value changes: the median depends on position, not size, of the extremes.'),
  nt('dat-007', 4, 'standard deviation', 'What is the standard deviation (treating the list as a whole population) of 2, 4, 4, 4, 5, 5, 7, 9?', 2, () => { const a = [2, 4, 4, 4, 5, 5, 7, 9], m = a.reduce((x, y) => x + y) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); },
    'The mean is 40 ÷ 8 = 5. The squared distances are 9, 1, 1, 1, 0, 0, 4, 16, which total 32. The variance is 32 ÷ 8 = 4 and the standard deviation is √4 = <b>2</b>.', 'Taking the square root before averaging, or stopping at the variance, 4.'),
  ms('dat-008', 3, 'normal distribution', 'A set of values is approximately normal with a mean of 50 and a standard deviation of 10. Which of the following values lie within 1 standard deviation of the mean?', ['38', '44', '49', '55', '61', '41'], [1, 2, 3, 5],
    'Within 1 standard deviation means between 40 and 60. The values 44, 49, 55 and 41 are in that range. 38 is below 40 and 61 is above 60. Answers: <b>44, 49, 55 and 41</b>.', 'Using 2 standard deviations (30 to 70), which would admit every value.'),
  mc('dat-009', 4, 'probability', 'A bag holds 3 red and 5 blue marbles. Two marbles are drawn at random without replacement. What is the probability that both are red?', ['9/64', '3/28', '15/56', '3/56', '1/4'], 1,
    'The first marble is red with probability 3/8. With one red gone, 2 of the remaining 7 are red, so the second is red with probability 2/7. Both: 3/8 × 2/7 = 6/56 = <b>3/28</b>.', 'Using 3/8 for both draws, which would be right only with replacement (9/64).'),
  nt('dat-010', 2, 'percent', 'In a survey of 400 people, 35% said they prefer tea to coffee. How many of the people prefer tea?', 140, () => 0.35 * 400,
    '35% of 400 = 0.35 × 400 = <b>140</b>.', 'Giving the percentage, 35, rather than the number of people.'),
  nt('dat-011', 3, 'tables', 'A company\'s quarterly sales were 120, 150, 180 and 210 thousand dollars in Quarters 1 to 4. By what percent did sales rise from Quarter 1 to Quarter 4?', 75, () => ((210 - 120) / 120) * 100,
    'The rise is 210 − 120 = 90. As a percent of the starting value, 90 ÷ 120 = 0.75, so the increase is <b>75</b>%.', 'Dividing by the final value (90 ÷ 210 ≈ 43%).'),
  mc('dat-012', 3, 'correlation', 'Four scatter plots have correlation coefficients of 0.35, −0.92, 0.80 and −0.10. Which one shows the strongest linear relationship?', ['0.35', '−0.92', '0.80', '−0.10'], 1,
    'Strength depends on the size of r, ignoring the sign. |−0.92| is the largest, so <b>−0.92</b> is the strongest. The negative sign only means that one variable falls as the other rises.', 'Choosing 0.80 because it is the largest number: a negative r can be strong.'),
  nt('dat-013', 4, 'conditional percent', 'In a company, 60% of the employees work in sales and the rest do not. Of the sales staff, 30% work remotely; of the others, 20% work remotely. What percent of all employees work remotely?', 26, () => 0.6 * 30 + 0.4 * 20,
    'Imagine 100 employees. Sales: 60 × 0.30 = 18 remote. Others: 40 × 0.20 = 8 remote. Total remote = 26 out of 100, so <b>26</b>%.', 'Averaging 30% and 20% to get 25%: the groups have different sizes.'),
  ms('dat-014', 5, 'summary statistics', 'The data set is 1, 2, 2, 3, 3, 3, 4, 4, 4, 4. Which of the following statements are true?', ['The mean equals the median.', 'The mode is greater than the mean.', 'The range is 4.', 'The first quartile Q1 is 2.', 'The third quartile Q3 is 4.', 'The interquartile range is 3.'], [0, 1, 3, 4],
    'The total is 30, so the mean is 3. The median is (3 + 3) ÷ 2 = 3, so they are equal. The mode is 4, which is more than 3. The range is 4 − 1 = 3, not 4. The lower half 1, 2, 2, 3, 3 has median 2 and the upper half 3, 4, 4, 4, 4 has median 4, so Q1 = 2 and Q3 = 4, and the IQR is 2, not 3. Answers: <b>mean = median, mode &gt; mean, Q1 = 2 and Q3 = 4</b>.', 'Counting the number of values (4 values from 1 to 4) as the range instead of subtracting.'),
  mc('dat-015', 5, 'z-scores', 'Maya scored 640 on a test with a mean of 500 and a standard deviation of 100. Liam scored 28 on a different test with a mean of 20 and a standard deviation of 4. Relative to the people who took their own tests, who did better?', ['Maya, because 640 is greater than 28', 'Liam, because his score is 2 standard deviations above his mean while Maya\'s is 1.4', 'Maya, because she is 140 points above her mean', 'They did equally well'], 1,
    'Compare z-scores. Maya: (640 − 500) ÷ 100 = 1.4. Liam: (28 − 20) ÷ 4 = 2.0. Liam is further above his own group\'s mean, so <b>Liam</b> did better relative to his test-takers.', 'Comparing raw scores or raw gaps from the mean when the tests have different scales.'),
];
export default {
  topic: 'data',
  items: DATA_ITEMS,
  gens: [
    { id: 'dat-g01', type: 'nat', level: 3, exams: E, format: 'numeric', sub: 'quartiles',
      make(r) {
        const n = choose(r, [8, 9, 10, 11]), xs = Array.from({ length: n }, () => int(r, 2, 60)), ask = int(r, 0, 1), [q1, m, q3] = quart(xs), s = xs.slice().sort((a, b) => a - b);
        const ans = ask === 0 ? q3 - q1 : Math.max(...xs) - Math.min(...xs);
        return { q: `<p>The data set is: ${xs.join(', ')}.</p><p>What is the ${ask === 0 ? 'interquartile range (Q3 − Q1)' : 'range'}?</p>`, answer: ans, tol: 0, xs, ask,
          sol: steps(`Sort: ${s.join(', ')}.`, ask === 0 ? `Median = ${fmt(m)}. Lower half ${s.slice(0, Math.floor(n / 2)).join(', ')} → Q1 = ${fmt(q1)}. Upper half ${s.slice(n % 2 ? Math.floor(n / 2) + 1 : n / 2).join(', ')} → Q3 = ${fmt(q3)}.` : `Largest ${s[n - 1]}, smallest ${s[0]}.`,
            `${ask === 0 ? 'IQR = ' + fmt(q3) + ' − ' + fmt(q1) : 'Range = ' + s[n - 1] + ' − ' + s[0]} = <b>${fmt(ans)}</b>.`), trap: 'Forgetting to sort first, or including the median in both halves when the count is odd.' };
      },
      verify(p) { const [a, , b] = quart(p.xs); return p.ask === 0 ? b - a : Math.max(...p.xs) - Math.min(...p.xs); } },
    { id: 'dat-g02', type: 'mcq', level: 3, exams: E, sub: 'normal distribution',
      make(r) {
        const mu = choose(r, [50, 60, 70, 100, 500]), sd = choose(r, [5, 8, 10, 15, 20]), N = choose(r, [200, 400, 1000, 2000]), k = int(r, 0, 2);
        const [lo, hi, share, txt] = [[mu - sd, mu + sd, 0.68, 'within 1 standard deviation'], [mu, mu + 2 * sd, 0.475, 'from the mean to 2 standard deviations above'], [mu + sd, Infinity, 0.16, 'exactly 1 standard deviation above the mean, so the question asks for the upper tail beyond 1 SD']][k];
        const value = Math.round(share * N), o = numOpts(r, value, [Math.round(0.34 * N), Math.round(0.95 * N), Math.round(0.5 * N), Math.round(0.025 * N)].filter((v) => v !== value), (v) => String(Math.round(v)));
        return { q: `<p>The scores of ${N} people are approximately normally distributed with mean ${mu} and standard deviation ${sd}. About how many scored ${hi === Infinity ? 'above ' + lo : 'between ' + lo + ' and ' + hi}?</p>`, options: o.options, answer: o.answer, value,
          sol: steps(`${hi === Infinity ? lo + ' is' : lo + ' to ' + hi + ' is'} ${txt}.`, `The 68-95-99.7 rule: about 68% lie within 1 SD, 95% within 2 SD; so this region holds about ${share * 100}%.`, `${share * 100}% of ${N} ≈ <b>${value}</b>.`), trap: 'Using 68% or 95% for a region that is only one side of the mean: halve it.' };
      },
      check: (p) => p.value },
  ],
};
