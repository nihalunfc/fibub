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
    { id: 'sat-tv-011', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "correlation", facets: F,
      q: "<p>A study finds that the correlation coefficient between the hours of screen time and the hours of sleep for a group of teenagers is −0.92. Which statement best describes the relationship?</p>",
      options: ["Teenagers with more screen time tend to sleep more, and the relationship is strong.","Teenagers with more screen time tend to sleep less, and the relationship is strong.","Screen time causes less sleep, and 92% of teenagers are affected.","There is almost no relationship between screen time and sleep."], answer: 1,
      sol: "<p>A negative sign means that as one variable rises the other tends to fall, and a value near −1 means a strong linear relationship. So more screen time goes with less sleep. A correlation alone does not show cause, and it is not a percentage of people affected. A value near 0 would mean almost no linear relationship.</p>",
      trap: "Reading a correlation as proof of cause or as a percentage." },
    { id: 'sat-tv-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "residual", facets: F,
      q: "<p>A line of best fit for a data set is <i>ŷ</i> = 3.1<i>x</i> + 20, where <i>ŷ</i> is the predicted value. For the data point at <i>x</i> = 12, the actual value of <i>y</i> is 61. What is the residual (actual minus predicted) for this point?</p>",
      options: ["−3.8","57.2","4.2","3.8"], answer: 3,
      sol: "<p>The predicted value at <i>x</i> = 12 is 3.1(12) + 20 = 57.2. The residual is the actual minus the predicted: 61 − 57.2 = <b>3.8</b>. The value 57.2 is the prediction itself, and −3.8 reverses the order of the subtraction.</p>",
      trap: "Reversing the order of subtraction." },
    { id: 'sat-tv-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "exponential model", facets: F,
      q: "<p>The population of a bacterial colony, in thousands, is modelled by <i>y</i> = 12(1.15)<sup><i>x</i></sup>, where <i>x</i> is the number of hours since the start of observation. According to the model, which of the following is closest to the population after 6 hours?</p>",
      options: ["21.6 thousand","27.8 thousand","13.8 thousand","83.0 thousand"], answer: 1,
      sol: "<p>Compute 1.15⁶ ≈ 2.313. Then 12 × 2.313 ≈ <b>27.8</b> thousand. Adding 15% of the starting value each hour (simple growth) would give 12 + 6(1.8) = 22.8, so compounding matters. The value 13.8 is the population after 1 hour (12 × 1.15), and 21.6 and 83.0 are not values of the model at 6 hours.</p>",
      trap: "Adding 15% of the starting value each hour instead of compounding." },
    { id: 'sat-tv-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "maximum of a model", facets: F,
      q: "<p>A quadratic model for the daily number of visitors, <i>y</i>, to a park as a function of the temperature, <i>x</i>, in degrees Celsius is <i>y</i> = −0.5<i>x</i>² + 6<i>x</i> + 3. According to the model, what is the greatest number of daily visitors?</p>",
      options: ["6","18","21","3"], answer: 2,
      sol: "<p>The maximum of −0.5<i>x</i>² + 6<i>x</i> + 3 is at the vertex <i>x</i> = −6/(2(−0.5)) = 6. Then <i>y</i> = −0.5(36) + 36 + 3 = −18 + 36 + 3 = <b>21</b>. The value 6 is the temperature at which the maximum occurs, not the maximum itself, and 3 is the value at <i>x</i> = 0.</p>",
      trap: "Giving the <i>x</i>-value of the vertex instead of its <i>y</i>-value." },
    { id: 'sat-tv-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "influential point", facets: F,
      q: "<p>A scatterplot of 12 points shows a weak positive trend, with a line of best fit with a small positive slope. A new point is added far to the right of all the others and well above the line. How will the line of best fit most likely change?</p>",
      options: ["Its slope will decrease.","Its slope will not change.","Its slope will become negative.","Its slope will increase."], answer: 3,
      sol: "<p>A point far to the right has a large influence on a least-squares line, because it lies far from the mean of the <i>x</i>-values. When that point is well above the existing line, the line tilts upward to move closer to it, so the slope increases. A point near the middle of the <i>x</i>-values would have much less effect on the slope.</p>",
      trap: "Assuming a single point cannot change a line fitted to many points." },
    { id: 'sat-tv-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "change of units", facets: F,
      q: "<p>A company models its monthly sales, <i>y</i>, in thousands of dollars, with the line of best fit <i>y</i> = 12 + 2.6<i>x</i>, where <i>x</i> is the amount spent on advertising in hundreds of dollars. According to the model, how much more in monthly sales is associated with an additional &#36;1,000 of advertising?</p>",
      options: ["&#36;26,000","&#36;2,600","&#36;260","&#36;2,600,000"], answer: 0,
      sol: "<p>An extra &#36;1,000 is 10 units of <i>x</i> (since <i>x</i> is in hundreds of dollars). The model predicts <i>y</i> rises by 2.6 × 10 = 26 thousand dollars, which is <b>&#36;26,000</b>. The slope 2.6 is in thousands of dollars of sales per hundred dollars of advertising, so reading it directly as &#36;2,600 mixes up both unit changes.</p>",
      trap: "Ignoring that <i>x</i> is measured in hundreds and <i>y</i> in thousands." },
    { id: 'sat-tv-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "residual", facets: F,
      q: "<p>A line of best fit is <i>ŷ</i> = 0.8<i>x</i> + 11. At <i>x</i> = 25 the actual value is <i>y</i> = 34. What is the residual (actual minus predicted) at this point?</p>", answer: 3, tol: 0, calc: ()=>34-(0.8*25+11),
      sol: "<p>The predicted value is 0.8(25) + 11 = 20 + 11 = 31. The residual is 34 − 31 = <b>3</b>.</p>",
      trap: "Reversing the subtraction, which gives −3." },
    { id: 'sat-tv-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "decay", facets: F,
      q: "<p>A model for the concentration of a pollutant in a lake, in parts per million, is <i>y</i> = 200(0.9)<sup><i>x</i></sup>, where <i>x</i> is the number of months since cleaning began. After how many whole months will the model first give a concentration below 100?</p>", answer: 7, tol: 0, calc: ()=>{let x=0;while(200*Math.pow(0.9,x)>=100)x++;return x;},
      sol: "<p>We need 200(0.9)<sup><i>x</i></sup> < 100, so 0.9<sup><i>x</i></sup> < 0.5. Try values: 0.9⁶ ≈ 0.531 (concentration about 106, still above 100) and 0.9⁷ ≈ 0.478 (about 95.7, below 100). So the first whole month is <b>7</b>.</p>",
      trap: "Stopping at 6 months, when the concentration (about 106) is still above 100." },
    { id: 'sat-tv-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "fit a quadratic", facets: F,
      q: "<p>The table shows three values of a quadratic function <i>f</i>: <i>f</i>(0) = 5, <i>f</i>(2) = 17, <i>f</i>(4) = 41. What is the value of <i>f</i>(6)?</p>", answer: 77, tol: 0, calc: ()=>1.5*36+3*6+5,
      sol: "<p>Write <i>f</i>(<i>x</i>) = <i>ax</i>² + <i>bx</i> + 5 (since <i>f</i>(0) = 5). From <i>f</i>(2): 4<i>a</i> + 2<i>b</i> = 12. From <i>f</i>(4): 16<i>a</i> + 4<i>b</i> = 36. Double the first equation: 8<i>a</i> + 4<i>b</i> = 24. Subtract from the second: 8<i>a</i> = 12, so <i>a</i> = 1.5 and <i>b</i> = 3. Then <i>f</i>(6) = 1.5(36) + 3(6) + 5 = 54 + 18 + 5 = <b>77</b>. (Check with second differences: values 5, 17, 41 and then 77 have differences 12, 24, 36, which increase by a constant 12.)</p>",
      trap: "Assuming the function is linear or exponential from the table." },
  ],
}, ['sat-tv-g01']);
