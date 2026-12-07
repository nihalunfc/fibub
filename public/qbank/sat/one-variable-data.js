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
    { id: 'sat-ov-010', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "mean, median and mode", facets: F,
      q: "<p>A data set is 4, 6, 6, 9, 11, 12, 15. Which statement about the data set is true?</p>",
      options: ["The mean is greater than the median.","The mean equals the median.","The mode is greater than the mean.","The median equals the mode."], answer: 1,
      sol: "<p>The sum is 63, so the mean is 63/7 = 9. The median (middle value of seven) is 9. So the mean equals the median. The mode is 6, which is less than the mean and different from the median, so the other statements are false.</p>",
      trap: "Confusing the mode (most frequent value) with the median (middle value)." },
    { id: 'sat-ov-011', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "weighted mean", facets: F,
      q: "<p>A teacher calculates a final grade from three parts: tests count 60%, homework counts 25% and a project counts 15%. A student scored 82 on tests, 90 on homework and 96 on the project. What is the student's final grade?</p>",
      options: ["89.3","88.0","85.0","86.1"], answer: 3,
      sol: "<p>Weight each score: 0.60(82) + 0.25(90) + 0.15(96) = 49.2 + 22.5 + 14.4 = <b>86.1</b>. The simple average of the three scores is (82 + 90 + 96)/3 = 89.3, which would be right only if the three parts counted equally.</p>",
      trap: "Averaging the scores without their weights." },
    { id: 'sat-ov-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "resistant measures", facets: F,
      q: "<p>A data set of 9 values has a median of 14. The greatest value is replaced by a new value that is 50 greater. Which of the following is guaranteed to stay the same?</p>",
      options: ["The median","The mean","The range","The standard deviation"], answer: 0,
      sol: "<p>The median is the fifth value in order. Making the largest value even larger does not change which value is in the middle, so the <b>median</b> stays at 14. The sum of the values rises by 50, so the mean changes. The range (greatest minus least) rises by 50, and the standard deviation increases because the data become more spread out.</p>",
      trap: "Thinking the mean is unaffected by one extreme value." },
    { id: 'sat-ov-013', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "grouped data", facets: F,
      q: "<p>The table shows the number of customers of a shop by the amount spent.</p><table class=\"qb-table\"><tr><th>Amount (dollars)</th><td>0–10</td><td>10–20</td><td>20–30</td><td>30–40</td></tr><tr><th>Customers</th><td>4</td><td>6</td><td>8</td><td>2</td></tr></table><p>Using the midpoint of each interval, what is the estimated mean amount spent per customer, in dollars?</p>",
      options: ["20","19","17.5","15"], answer: 1,
      sol: "<p>Use the midpoints 5, 15, 25 and 35. The sum of amount × customers is 5(4) + 15(6) + 25(8) + 35(2) = 20 + 90 + 200 + 70 = 380. There are 4 + 6 + 8 + 2 = 20 customers. The estimated mean is 380/20 = <b>19</b>. The value 17.5 is the average of the four midpoints, which ignores how many customers are in each interval.</p>",
      trap: "Averaging the midpoints without weighting by frequency." },
    { id: 'sat-ov-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "outliers", facets: F,
      q: "<p>The first quartile of a data set is 22, the median is 30 and the third quartile is 41. By the 1.5 × IQR rule, an outlier is any value more than 1.5 × IQR above the third quartile or below the first quartile by more than that amount. Which of the following values is an outlier?</p>",
      options: ["66","4","70","10"], answer: 2,
      sol: "<p>The IQR is 41 − 22 = 19, and 1.5 × 19 = 28.5. The upper fence is 41 + 28.5 = 69.5. The lower fence is 22 − 28.5 = −6.5. Only <b>70</b> is above 69.5, so it is an outlier. The values 66, 4 and 10 are inside the fences.</p>",
      trap: "Measuring the fences from the median instead of from the quartiles." },
    { id: 'sat-ov-015', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "reconstruct a data set", facets: F,
      q: "<p>Five whole numbers have a mean of 13, a median of 11, a single mode of 9, and a greatest value of 20. What is the second-greatest of the five numbers?</p>",
      options: ["11","14","15","16"], answer: 3,
      sol: "<p>Order them <i>a</i> ≤ <i>b</i> ≤ <i>c</i> ≤ <i>d</i> ≤ <i>e</i>. The median is <i>c</i> = 11 and <i>e</i> = 20. The sum is 5 × 13 = 65. The mode is 9 and must appear at least twice; as the numbers <i>c</i>, <i>d</i>, <i>e</i> are 11 or larger, the 9s must be <i>a</i> and <i>b</i>. So 9 + 9 + 11 + <i>d</i> + 20 = 65 gives <i>d</i> = <b>16</b>. Check: the mode 9 appears twice and every other value once, so it is the only mode.</p>",
      trap: "Letting <i>d</i> equal 11, which would create a second mode." },
    { id: 'sat-ov-016', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "new value and mean", facets: F,
      q: "<p>The mean of 6 numbers is 14. A seventh number, 28, is added to the data set. What is the mean of the 7 numbers?</p>", answer: 16, tol: 0, calc: ()=>(84+28)/7,
      sol: "<p>The sum of the first 6 numbers is 6 × 14 = 84. After adding 28 the sum is 112 and there are 7 numbers, so the mean is 112/7 = <b>16</b>.</p>",
      trap: "Averaging 14 and 28 to get 21." },
    { id: 'sat-ov-017', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "z-scores", facets: F,
      q: "<p>On a first exam with a mean of 60 and a standard deviation of 12, a student scored 78. On a second exam the mean is 50 and the standard deviation is 8. What score on the second exam would be the same number of standard deviations from the mean as the 78 was on the first exam?</p>", answer: 62, tol: 0, calc: ()=>50+(78-60)/12*8,
      sol: "<p>On the first exam the score is (78 − 60)/12 = 1.5 standard deviations above the mean. On the second exam that is 50 + 1.5 × 8 = 50 + 12 = <b>62</b>. Adding the same 18 points (to get 68) ignores that the exams have different spreads.</p>",
      trap: "Adding the same number of points instead of the same number of standard deviations." },
    { id: 'sat-ov-018', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "variance", facets: F,
      q: "<p>Five numbers have a mean of 8, and the sum of the squares of their deviations from the mean is 40. A sixth number equal to the mean, 8, is added. What is the population variance of the six numbers, to the nearest hundredth?</p>", answer: 6.67, tol: 0.005, calc: ()=>40/6,
      sol: "<p>The new value 8 equals the mean, so the mean stays 8 and its deviation is 0. The sum of squared deviations is still 40. The population variance divides by the number of values, 6: 40/6 = 6.666… ≈ <b>6.67</b>. (Before adding the value it was 40/5 = 8.)</p>",
      trap: "Dividing by 5 because the added value has no deviation." },
    /*r3*/
    { id: 'sat-ov-019', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "median", facets: F,
      q: "<p>The values 8, 3, 12, 5, 9, 14, 6 form a data set. What is the median of the data set?</p>",
      options: ["9","8","5","8.1"], answer: 1,
      sol: "<p>First put the values in order: 3, 5, 6, 8, 9, 12, 14. With 7 values, the median is the 4th one, <b>8</b>. The value 9 is the middle value of the unsorted list as written, 5 is the second value in order, and 8.1 is the mean (57/7 ≈ 8.14), not the median.</p>",
      trap: "Taking the middle number without sorting the list first." },
    { id: 'sat-ov-020', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "frequency table", facets: F,
      q: "<p>The table shows the number of books 20 students read last month.</p><table class=\"qb-table\"><tr><th>Books read</th><td>1</td><td>2</td><td>3</td><td>4</td></tr><tr><th>Number of students</th><td>5</td><td>8</td><td>4</td><td>3</td></tr></table><p>What is the mean number of books read per student?</p>",
      options: ["2.5","2","2.25","2.4"], answer: 2,
      sol: "<p>Multiply each number of books by its frequency and add: 1(5) + 2(8) + 3(4) + 4(3) = 5 + 16 + 12 + 12 = 45. Divide by the 20 students: 45/20 = <b>2.25</b>. The value 2.5 is the plain average of 1, 2, 3 and 4, which ignores how many students read each amount. The value 2 is the median (the 10th and 11th students both read 2 books), not the mean.</p>",
      trap: "Averaging the four values 1, 2, 3, 4 without weighting by the frequencies." },
    { id: 'sat-ov-021', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "outlier", facets: F,
      q: "<p>A data set is 22, 25, 27, 28, 29, 95. The value 95 is removed. Which statement about the effect of removing it is true?</p>",
      options: ["The median decreases by about 11","The mean decreases by less than the median does","The median is unchanged","The range decreases by 66"], answer: 3,
      sol: "<p>With 95 included, the range is 95 − 22 = 73; without it, the range is 29 − 22 = 7, a decrease of <b>66</b>. The median goes from (27 + 28)/2 = 27.5 to 27, a decrease of only 0.5, so the median is changed (slightly) and does not drop by 11. The mean goes from 226/6 ≈ 37.7 to 131/5 = 26.2, a decrease of about 11.5, much more than the median's drop. The outlier pulls the mean and the range strongly but the median hardly at all.</p>",
      trap: "Assuming the median reacts to an extreme value as strongly as the mean." },
    { id: 'sat-ov-022', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "spread", facets: F,
      q: "<p>Four data sets each have 4 values, a mean of 20 and a range of 20. Which of the following has the greatest standard deviation?</p>",
      options: ["10, 10, 30, 30","10, 20, 20, 30","10, 15, 25, 30","10, 18, 22, 30"], answer: 0,
      sol: "<p>Standard deviation measures how far the values are, on average, from the mean (20). In 10, 10, 30, 30 every value is 10 away from the mean, so the typical distance is 10. In the other sets, some values sit at or near the mean: 10, 20, 20, 30 has two values exactly at 20; 10, 15, 25, 30 and 10, 18, 22, 30 have two values within 5 and 2 of the mean. Because the largest spread comes from having all values at the extremes, <b>10, 10, 30, 30</b> has the greatest standard deviation (exactly 10, versus about 7.1, 7.9 and 7.2 for the others, depending on how many values sit near the mean).</p>",
      trap: "Comparing the ranges, which are all equal, instead of the distances from the mean." },
    { id: 'sat-ov-023', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "combined mean", facets: F,
      q: "<p>The mean of 9 numbers is 21. Five of the numbers have a mean of 18. What is the mean of the other four numbers?</p>",
      options: ["24","24.75","19.5","21"], answer: 1,
      sol: "<p>The 9 numbers add up to 9 × 21 = 189. The five numbers add up to 5 × 18 = 90. So the other four add up to 189 − 90 = 99, and their mean is 99/4 = <b>24.75</b>. The value 24 comes from a rounding slip, 19.5 is the average of 21 and 18, and 21 would be correct only if the five numbers also had a mean of 21.</p>",
      trap: "Averaging 21 and 18 or subtracting the means directly." },
    { id: 'sat-ov-024', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "unique mode", facets: F,
      q: "<p>Seven integers have a mean of 14, a median of 12, a range of 18, and a smallest value of 5. The number 9 appears exactly twice in the set, and 9 is the only mode. What is the greatest possible value of the second-largest of the seven numbers?</p>",
      options: ["23","21","22","20"], answer: 2,
      sol: "<p>The largest value is 5 + 18 = 23. The total of the seven numbers is 7 × 14 = 98. In order the set is 5, 9, 9, 12, <i>a</i>, <i>b</i>, 23 (the median 12 is the 4th value, and the two 9s must be below it). Then 5 + 9 + 9 + 12 + 23 = 58, so <i>a</i> + <i>b</i> = 40, with 12 ≤ <i>a</i> ≤ <i>b</i> ≤ 23. If <i>b</i> = 23 then 23 would appear twice and 9 would no longer be the only mode; if <i>a</i> = <i>b</i> = 20 the number 20 would appear twice, again breaking the unique mode. The next best is <i>b</i> = 22 with <i>a</i> = 18, which works: 5, 9, 9, 12, 18, 22, 23 has mean 98/7 = 14. So the greatest possible second-largest value is <b>22</b>. The value 23 is not allowed, and 21 and 20 are possible but not the greatest.</p>",
      trap: "Letting the second-largest equal the largest, which creates a second mode." },
    { id: 'sat-ov-025', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: "mean", facets: F,
      q: "<p>What is the mean of the data set 4, 9, 11, 16?</p>", answer: 10, tol: 0, calc: ()=>(4+9+11+16)/4,
      sol: "<p>Add the values: 4 + 9 + 11 + 16 = 40. Divide by 4: 40/4 = <b>10</b>.</p>",
      trap: "Dividing the total by 3 instead of 4, which gives 13.3." },
    { id: 'sat-ov-026', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "changing a mean", facets: F,
      q: "<p>The mean of 12 numbers is 25. One of the numbers, 40, is removed and a new number, 10, is added. What is the mean of the 12 numbers now?</p>", answer: 22.5, tol: 0, calc: ()=>(12*25-40+10)/12,
      sol: "<p>The original total is 12 × 25 = 300. After removing 40 and adding 10 the total is 300 − 40 + 10 = 270. The mean is 270/12 = <b>22.5</b>.</p>",
      trap: "Dividing by 11 after removing the number, forgetting that one is added back." },
    { id: 'sat-ov-027', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "median constraints", facets: F,
      q: "<p>Five numbers in increasing order have a mean of 12 and a median of 10. The two smallest numbers are 4 and 8, and the largest number is 20. What is the fourth number in the list?</p>", answer: 18, tol: 0, calc: ()=>5*12-4-8-10-20,
      sol: "<p>The five numbers total 5 × 12 = 60. The median of five ordered numbers is the third, which is 10. So 4 + 8 + 10 + <i>x</i> + 20 = 60, and <i>x</i> = 60 − 42 = <b>18</b>. It fits the order: 10 ≤ 18 ≤ 20.</p>",
      trap: "Forgetting that the median is the third number, and using it as the sum of the others." },
  ],
}, ['sat-ov-g01']);
