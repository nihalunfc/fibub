// SAT Math · Problem-solving and data analysis · scatterplots, lines of best fit and two-way tables. Original (fibub).
import { int, choose, shuffleOpts, fmt, steps } from './_util.js';
import { tidyGens } from '../_util.js';
const F = { section: 'math', domain: 'data' };

// Sign display tidied ("+ -3" reads "- 3", "1x" reads "x"): signs() in ../_util.js.
export default tidyGens({
  topic: 'two-variable-data',
  gens: [
    { id: 'sat-tv-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'predict from a line', facets: F, format: 'numeric',
      make(r) {
        const m = int(r, 2, 12) / 2, b = int(r, 5, 40), x = int(r, 3, 20);
        return { q: `<p>The line of best fit for a scatterplot of plant height <i>y</i>, in centimetres, against weeks <i>x</i> is <i>y</i> = ${fmt(m)}<i>x</i> + ${b}. What height does the line predict at ${x} weeks?</p>`, answer: m * x + b, tol: 0.001, m, b, x,
          sol: steps(`Put <i>x</i> = ${x} into the line: ${fmt(m)}(${x}) + ${b} = <b>${fmt(m * x + b)}</b> cm.`) };
      },
      verify: (p) => p.m * p.x + p.b },
    { id: 'sat-tv-g02', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'interpret slope', facets: F, format: 'single',
      make(r) {
        const m = int(r, 2, 9) * 5, b = int(r, 100, 400);
        const right = `For each additional hour of advertising, the model predicts about ${m} more tickets sold.`;
        const o = shuffleOpts(r, right, [`The model predicts ${m} tickets sold with no advertising.`, `For each additional ticket, the model predicts ${m} more hours of advertising.`, `The model predicts ${b} more tickets for each hour of advertising.`]);
        return { q: `<p>A theatre models tickets sold <i>T</i> against hours of radio advertising <i>h</i> with the line of best fit <i>T</i> = ${m}<i>h</i> + ${b}. What is the best interpretation of ${m}?</p>`, ...o,
          sol: `<p>The slope (${m}) is the predicted change in <i>T</i> for each 1-unit increase in <i>h</i>. The constant (${b}) is the prediction at <i>h</i> = 0. Answer: <b>${right}</b></p>`,
          trap: 'Swapping the roles of slope and intercept.' };
      } },
    { id: 'sat-tv-g03', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'two-way table', facets: F, format: 'numeric',
      make(r) {
        const a = int(r, 10, 40), b = int(r, 10, 40), c = int(r, 10, 40), d = int(r, 10, 40);
        const ask = choose(r, ['row', 'col']);
        const q = `<table class="qb-table"><tr><th></th><th>Walks to school</th><th>Takes the bus</th></tr><tr><th>Grade 9</th><td>${a}</td><td>${b}</td></tr><tr><th>Grade 10</th><td>${c}</td><td>${d}</td></tr></table>`;
        const ans = ask === 'row' ? (100 * b) / (a + b) : (100 * c) / (a + c);
        return { q: q + (ask === 'row' ? '<p>What percent of grade 9 students take the bus? Round to the nearest whole percent.</p>' : '<p>Of the students who walk to school, what percent are in grade 10? Round to the nearest whole percent.</p>'), answer: Math.round(ans), tol: 0, a, b, c, d, ask,
          sol: ask === 'row' ? steps(`Grade 9 total: ${a} + ${b} = ${a + b}.`, `${b} ÷ ${a + b} × 100 ≈ <b>${Math.round(ans)}</b>%.`) : steps(`Walkers in total: ${a} + ${c} = ${a + c}.`, `${c} ÷ ${a + c} × 100 ≈ <b>${Math.round(ans)}</b>%.`),
          trap: 'Dividing by the grand total instead of the row or column the question names.' };
      },
      verify: (p) => Math.round(p.ask === 'row' ? (100 * p.b) / (p.a + p.b) : (100 * p.c) / (p.a + p.c)) },
    { id: 'sat-tv-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'residual', facets: F, format: 'numeric',
      make(r) {
        const m = int(r, 2, 8), b = int(r, 10, 30), x = int(r, 2, 12), res = int(r, -9, 9) || 4;
        const y = m * x + b + res;
        return { q: `<p>A line of best fit is <i>y</i> = ${m}<i>x</i> + ${b}. One data point is (${x}, ${y}). What is the actual <i>y</i>-value minus the value the line predicts at <i>x</i> = ${x}?</p>`, answer: res, tol: 0, m, b, x, y,
          sol: steps(`Predicted: ${m}(${x}) + ${b} = ${m * x + b}.`, `Actual − predicted = ${y} − ${m * x + b} = <b>${fmt(res)}</b>. (A positive answer means the point is above the line.)`) };
      },
      verify: (p) => p.y - (p.m * p.x + p.b) },
  ],
  items: [
    { id: 'sat-tv-001', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'association', facets: F,
      q: '<p>In a scatterplot of the age of used cars (in years) against their price, the points fall from upper left to lower right and lie close to a straight line. Which statement best describes the relationship?</p>',
      options: ['A strong negative linear association', 'A strong positive linear association', 'A weak positive association', 'No association'], answer: 0,
      sol: '<p>Falling from left to right: as age goes up, price goes down, so the association is negative. Points close to a line: strong and linear. Answer: <b>a strong negative linear association</b>.</p>' },
    { id: 'sat-tv-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'linear or exponential', facets: F,
      q: '<table class="qb-table"><tr><th><i>x</i></th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th><i>y</i></th><td>5</td><td>10</td><td>20</td><td>40</td></tr></table><p>Which kind of model fits the data in the table exactly?</p>',
      options: ['Exponential, because <i>y</i> doubles each time <i>x</i> increases by 1', 'Linear, because <i>y</i> increases by 5 each time', 'Linear, because <i>y</i> increases each time', 'Neither linear nor exponential'], answer: 0,
      sol: '<p>The differences are 5, 10, 20: not constant, so not linear. The ratios are 10/5 = 20/10 = 40/20 = 2: constant, so the data are <b>exponential</b>, <i>y</i> = 5 · 2<sup><i>x</i></sup>.</p>' },
    { id: 'sat-tv-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'interpret slope', facets: F,
      q: '<p>A café owner models daily sales of iced tea with the line of best fit <i>y</i> = 1.8<i>x</i> + 12, where <i>x</i> is the afternoon temperature in degrees Celsius and <i>y</i> is the number of cups sold. What does the slope 1.8 mean?</p>',
      options: ['At 0 degrees about 1.8 cups are predicted to sell.', 'Every cup sold raises the temperature by 1.8 degrees.', 'For each 1 degree rise in temperature, about 1.8 more cups are predicted to sell.', 'The café sells 1.8 cups on every day.'], answer: 2,
      sol: '<p>The slope is the predicted change in <i>y</i> for each 1-unit increase in <i>x</i>: 1.8 more cups per extra degree. The value 12 would be the prediction at 0 degrees. The model predicts sales from temperature, not the reverse.</p>' },
    { id: 'sat-tv-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'predict', facets: F,
      q: '<p>A line of best fit for a data set is <i>y</i> = 2.5<i>x</i> + 14. According to the model, what is the predicted value of <i>y</i> when <i>x</i> = 18?</p>', answer: 59, tol: 0, calc: () => 2.5 * 18 + 14,
      sol: '<p>2.5 × 18 + 14 = 45 + 14 = <b>59</b>.</p>',
      trap: 'Forgetting to add the intercept.' },
    { id: 'sat-tv-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'residual', facets: F,
      q: '<p>A model predicts the weight, in kilograms, of a puppy as <i>y</i> = 3.2<i>x</i> + 20, where <i>x</i> is its age in weeks. A puppy that is 10 weeks old actually weighs 47 kilograms. What is the residual (actual minus predicted) for this puppy?</p>',
      options: ['5', '−5', '−52', '27'], answer: 1,
      sol: '<p>Predicted: 3.2 × 10 + 20 = 52. Actual: 47. Residual = 47 − 52 = <b>−5</b>, so the model over-predicts by 5 kg. A positive 5 comes from subtracting in the wrong order.</p>',
      trap: 'Subtracting predicted minus actual.' },
    { id: 'sat-tv-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'two-way table', facets: F,
      q: '<p>A transit agency asked 200 riders whether they prefer plan A or plan B for a new bus route.</p><table><tr><th></th><th>Plan A</th><th>Plan B</th></tr><tr><th>Under 30</th><td>45</td><td>35</td></tr><tr><th>30 and over</th><td>30</td><td>90</td></tr></table><p>Of the riders who prefer plan B, what percent are under 30?</p>',
      options: ['17.5%', '43.75%', '72%', '28%'], answer: 3,
      sol: '<p>Riders who prefer plan B: 35 + 90 = 125. Those under 30: 35. So 35/125 = 0.28 = <b>28%</b>. The 17.5% is 35 out of all 200 riders, and 43.75% is 35 out of the 80 riders under 30, which answers a different question.</p>',
      trap: 'Dividing by the total of all riders or by the row total instead of the column total.' },
    { id: 'sat-tv-007', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'line through the mean', facets: F,
      q: '<p>A line of best fit has a slope of 0.6 and passes through the point (50, 40), which is the mean of the <i>x</i>-values and the mean of the <i>y</i>-values. According to the line, what is the predicted <i>y</i>-value when <i>x</i> = 80?</p>', answer: 58, tol: 0, calc: () => 40 + 0.6 * 30,
      sol: '<p>Moving from <i>x</i> = 50 to <i>x</i> = 80 is 30 units, and the line rises 0.6 per unit: 40 + 0.6 × 30 = 40 + 18 = <b>58</b>.</p>',
      trap: 'Multiplying 0.6 by 80 and adding 40.' },
    { id: 'sat-tv-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'outlier', facets: F,
      q: '<p>A scatterplot shows weekly hours of study and exam score for 30 students. The points follow a strong upward trend, except for one student who studied 20 hours and scored only 30 (far below the others). If that student is removed from the data set, which of the following is true?</p>',
      options: ['The correlation coefficient becomes closer to 1, and the slope of the line of best fit increases.', 'The correlation coefficient becomes closer to 0, and the slope of the line of best fit decreases.', 'The correlation coefficient and the slope do not change.', 'The correlation coefficient becomes negative.'], answer: 0,
      sol: '<p>The outlier is at a high <i>x</i>-value and a low <i>y</i>-value, so it drags the right end of the line down and weakens the trend. Removing it makes the pattern tighter, so the correlation coefficient gets <b>closer to 1</b> and the line gets steeper (slope increases). It cannot turn the correlation negative, because the remaining points trend upward.</p>' },
    { id: 'sat-tv-009', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'choose a model', facets: F,
      q: '<p>The table shows a measured quantity at four times.</p><table><tr><th><i>x</i></th><td>0</td><td>1</td><td>2</td><td>3</td></tr><tr><th><i>y</i></th><td>640</td><td>320</td><td>160</td><td>80</td></tr></table><p>Which equation best models the data?</p>',
      options: ['<i>y</i> = 640 − 320<i>x</i>', '<i>y</i> = 640(2)<sup><i>x</i></sup>', '<i>y</i> = 640(1/2)<sup><i>x</i></sup>', '<i>y</i> = 640 − 187<i>x</i>'], answer: 2,
      sol: '<p>Each step multiplies <i>y</i> by 1/2 (640 → 320 → 160 → 80), a constant ratio, which is exponential decay: <b><i>y</i> = 640(1/2)<sup><i>x</i></sup></b>. A linear model would lose a constant amount each step; here the losses are 320, 160 and 80. The option with 2<sup><i>x</i></sup> grows instead of shrinking.</p>' },
    { id: 'sat-tv-010', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'mean absolute residual', facets: F,
      q: '<p>A model predicted the values 12, 18 and 25 for three data points. The actual values were 14, 15 and 27. What is the mean of the absolute values of the three residuals? (Round to the nearest hundredth.)</p>', answer: 2.33, tol: 0.01, calc: () => 7 / 3,
      sol: '<p>The residuals (actual minus predicted) are 2, −3 and 2. Absolute values: 2, 3, 2. Their mean is 7/3 ≈ <b>2.33</b>. The ordinary mean of the residuals (1/3) is misleading because positive and negative residuals cancel.</p>',
      trap: 'Averaging the signed residuals, which gives 0.33.' },
  ],
}, ['sat-tv-g01']);
