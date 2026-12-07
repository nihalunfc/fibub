// SAT Math · Problem-solving and data analysis · mean, median, range, spread and outliers. Original (fibub).
import { int, choose, shuffleOpts, fmt, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'data' };
const sum = (a) => a.reduce((s, x) => s + x, 0);
const median = (a) => { const b = [...a].sort((x, y) => x - y), n = b.length; return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2; };

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'one-variable-data',
  gens: [
    { id: 'sat-ov-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'mean', facets: F, format: 'numeric',
      make(r) {
        const n = int(r, 4, 7), m = int(r, 10, 90), a = Array.from({ length: n - 1 }, () => m + int(r, -9, 9));
        a.push(m * n - sum(a));
        return { q: `<p>What is the mean of these numbers?</p><p>${a.join(', ')}</p>`, answer: m, tol: 0, a,
          sol: steps(`Add them: ${a.join(' + ')} = ${sum(a)}.`, `Divide by how many there are (${n}): ${sum(a)} ÷ ${n} = <b>${m}</b>.`) };
      },
      verify: (p) => sum(p.a) / p.a.length },
    { id: 'sat-ov-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'median', facets: F, format: 'numeric',
      make(r) {
        const n = choose(r, [5, 6, 7, 8]), a = Array.from({ length: n }, () => int(r, 1, 60));
        return { q: `<p>What is the median of these values?</p><p>${a.join(', ')}</p>`, answer: median(a), tol: 0, a,
          sol: steps(`Sort them: ${[...a].sort((x, y) => x - y).join(', ')}.`, n % 2 ? `With ${n} values the middle one is number ${(n + 1) / 2}: <b>${fmt(median(a))}</b>.` : `With ${n} values there are two middle ones; the median is their mean: <b>${fmt(median(a))}</b>.`),
          trap: 'Taking the middle value before sorting.' };
      },
      verify: (p) => median(p.a) },
    { id: 'sat-ov-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'missing value', facets: F, format: 'numeric',
      make(r) {
        const n = int(r, 4, 6), m = int(r, 70, 90), a = Array.from({ length: n - 1 }, () => m + int(r, -12, 8));
        const need = m * n - sum(a);
        return { q: `<p>Ana's first ${n - 1} test scores are ${a.join(', ')}. What score does she need on test ${n} so that the mean of all ${n} scores is ${m}?</p>`, answer: need, tol: 0, a, m,
          sol: steps(`A mean of ${m} over ${n} tests needs a total of ${m} × ${n} = ${m * n}.`, `She has ${sum(a)} so far.`, `She needs ${m * n} − ${sum(a)} = <b>${need}</b>.`) };
      },
      verify: (p) => p.m * (p.a.length + 1) - sum(p.a) },
    { id: 'sat-ov-g04', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'outlier effect', facets: F, format: 'single',
      make(r) {
        const a = Array.from({ length: 6 }, () => int(r, 20, 40)), big = int(r, 90, 150), dir = choose(r, ['added', 'removed']);
        const right = dir === 'added' ? 'The mean increases more than the median.' : 'The mean decreases more than the median.';
        const o = shuffleOpts(r, right, [dir === 'added' ? 'The median increases more than the mean.' : 'The median decreases more than the mean.', 'Both stay exactly the same.', 'The mean and median change by the same amount.']);
        const list = dir === 'added' ? a : [...a, big];
        return { q: `<p>A data set is ${list.join(', ')}. If the value ${big} is ${dir} ${dir === 'added' ? 'to' : 'from'} the data set, which statement is true?</p>`, ...o,
          sol: `<p>${big} is far from the rest, an outlier. The mean uses every value, so one far-off value pulls it a long way. The median only depends on the middle position, which moves by at most half a step. So <b>${right.toLowerCase()}</b></p>` };
      } },
    { id: 'sat-ov-g05', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'spread', facets: F, format: 'single',
      make(r) {
        const c = int(r, 30, 70), k = int(r, 1, 3), w = int(r, 6, 12);
        const A = [c - k, c, c, c + k, c - k, c + k], B = [c - w, c - w / 2 | 0, c, c, c + (w / 2 | 0), c + w];
        const right = 'Data set B has the larger standard deviation.';
        const o = shuffleOpts(r, right, ['Data set A has the larger standard deviation.', 'The two data sets have the same standard deviation.', 'There is not enough information to compare them.']);
        return { q: `<p>Data set A: ${A.join(', ')}<br>Data set B: ${B.join(', ')}</p><p>Which statement about the two data sets is true?</p>`, ...o,
          sol: `<p>Standard deviation measures how far values typically are from the mean. Both sets centre on ${c}, but B\'s values are spread up to ${w} away while A\'s are within ${k}. So <b>B has the larger standard deviation</b>. You do not need to calculate it on the SAT.</p>` };
      } },
  ],
  items: [
    { id: 'sat-ov-001', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'frequency table', facets: F,
      q: '<table class="qb-table"><tr><th>Pets owned</th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th>Number of students</th><td>6</td><td>9</td><td>4</td><td>1</td></tr></table><p>The table shows how many pets each of 20 students owns. What is the median number of pets?</p>',
      options: ['1', '1.5', '2', '0.5'], answer: 0,
      sol: '<p>20 values, so the median is the mean of the 10th and 11th. The first 6 values are 0; values 7 to 15 are 1. Both the 10th and 11th are 1, so the median is <b>1</b>.</p>' },
    { id: 'sat-ov-002', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'mean and median', facets: F,
      q: '<p>A data set contains the values 4, 7, 7, 9, 13. Which statement about the mean and median of the data set is true?</p>',
      options: ['The mean is less than the median.', 'The mean equals the median.', 'The mean is greater than the median.', 'The mean is twice the median.'], answer: 2,
      sol: '<p>The median is the middle value of the ordered list: 7. The mean is (4 + 7 + 7 + 9 + 13)/5 = 40/5 = 8. Since 8 &gt; 7, <b>the mean is greater than the median</b>. The large value 13 pulls the mean upward.</p>' },
    { id: 'sat-ov-003', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'missing value', facets: F,
      q: '<p>The mean score on six quizzes is 82. The first five scores are 78, 85, 90, 74 and 80. What is the sixth score?</p>', answer: 85, tol: 0, calc: () => 6 * 82 - (78 + 85 + 90 + 74 + 80),
      sol: '<p>The six scores add to 6 × 82 = 492. The first five add to 78 + 85 + 90 + 74 + 80 = 407. The sixth score is 492 − 407 = <b>85</b>.</p>',
      trap: 'Averaging the five scores and stopping.' },
    { id: 'sat-ov-004', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'effect of an outlier', facets: F,
      q: '<p>A data set is 12, 14, 15, 15, 16. A new value, 100, is added to the data set. Which of the following is true about the effect of the new value?</p>',
      options: ['The median increases by more than the mean does.', 'The mean increases by more than the median does.', 'The mean and the median increase by the same amount.', 'The range stays the same.'], answer: 1,
      sol: '<p>Before: mean = 72/5 = 14.4, median = 15. After adding 100 the six values have mean 172/6 ≈ 28.7 (up by 14.3) and median (15 + 15)/2 = 15 (no change). So <b>the mean increases by far more than the median</b>. The range increases from 4 to 88.</p>' },
    { id: 'sat-ov-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'frequency table', facets: F,
      q: '<p>The table shows how many of 24 shoppers gave a store each rating from 1 to 5.</p><table><tr><th>Rating</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td></tr><tr><th>Shoppers</th><td>3</td><td>5</td><td>8</td><td>6</td><td>2</td></tr></table><p>What is the median rating?</p>',
      options: ['3.5', '4', '8', '3'], answer: 3,
      sol: '<p>With 24 values the median is the mean of the 12th and 13th values. Cumulative counts: ratings of 1 cover places 1 to 3; ratings of 2 cover 4 to 8; ratings of 3 cover 9 to 16. So both the 12th and 13th values are 3, and the median is <b>3</b>. The value 8 is the most common frequency, not the median, and 3.5 would be the mean of the middle two categories.</p>',
      trap: 'Using the middle of the ratings list or the largest frequency.' },
    { id: 'sat-ov-006', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'interquartile range', facets: F,
      q: '<p>The data set 6, 9, 11, 12, 15, 18, 22, 25 has eight values. What is the interquartile range (IQR) of the data set?</p>', answer: 10, tol: 0, calc: () => 20 - 10,
      sol: '<p>The lower half is 6, 9, 11, 12, with median (9 + 11)/2 = 10 = Q1. The upper half is 15, 18, 22, 25, with median (18 + 22)/2 = 20 = Q3. IQR = 20 − 10 = <b>10</b>. (The range, 25 − 6 = 19, is a different measure.)</p>',
      trap: 'Giving the range.' },
    { id: 'sat-ov-007', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'removing a value', facets: F,
      q: '<p>The mean of 8 numbers is 14. When one of the numbers is removed, the mean of the remaining 7 numbers is 12. What is the value of the number that was removed?</p>', answer: 28, tol: 0, calc: () => 8 * 14 - 7 * 12,
      sol: '<p>The 8 numbers add to 8 × 14 = 112. The remaining 7 add to 7 × 12 = 84. The removed number is 112 − 84 = <b>28</b>.</p>',
      trap: 'Subtracting the means (14 − 12 = 2).' },
    { id: 'sat-ov-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'linear transformation', facets: F,
      q: '<p>A data set of exam scores has a mean of 40 and a standard deviation of 6. Each score is multiplied by 2 and then increased by 5 to make a new data set. What are the mean and standard deviation of the new data set?</p>',
      options: ['Mean 85, standard deviation 12', 'Mean 85, standard deviation 17', 'Mean 80, standard deviation 12', 'Mean 90, standard deviation 17'], answer: 0,
      sol: '<p>The mean follows the same arithmetic as each value: 2 × 40 + 5 = 85. The standard deviation measures spread, so adding 5 shifts every value and does not change the spread, while multiplying by 2 doubles it: 2 × 6 = 12. The answer is <b>mean 85, standard deviation 12</b>.</p>',
      trap: 'Adding the 5 to the standard deviation.' },
    { id: 'sat-ov-009', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: 'combined mean', facets: F,
      q: '<p>Class A has 24 students with a mean test score of 78. Class B has 36 students with a mean score of 86. A third class, class C, has 20 students. When all three classes are combined, the mean score is 84. What is the mean score of class C?</p>',
      options: ['84', '85.4', '87.6', '90.4'], answer: 2,
      sol: '<p>All three classes together have 80 students and a total of 84 × 80 = 6,720. Class A total: 24 × 78 = 1,872. Class B total: 36 × 86 = 3,096. Class C total: 6,720 − 1,872 − 3,096 = 1,752. Class C mean: 1,752/20 = <b>87.6</b>. The value 84 wrongly assumes class C matches the overall mean.</p>',
      trap: 'Averaging the means without weighting by class size.' },
  ],
}, ['sat-ov-g01']);
