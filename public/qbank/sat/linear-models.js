// SAT Math · Algebra · building and reading linear models from words, tables and graphs. Original (fibub).
import { int, nz, choose, shuffleOpts, fmt, lin, v, usd, steps } from './_util.js';
const F = { section: 'math', domain: 'algebra' };

export default {
  topic: 'linear-models',
  gens: [
    { id: 'sat-lm-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'rate of change', facets: F, format: 'numeric',
      make(r) {
        const start = int(r, 10, 80) * 10, rate = int(r, 2, 30) * 5 * (r() < 0.4 ? -1 : 1), d = choose(r, [2, 3, 4, 5]);
        const t = [0, d, 2 * d, 3 * d], y = t.map((x) => start + rate * x);
        return { q: `<table class="qb-table"><tr><th>Day</th>${t.map((x) => `<td>${x}</td>`).join('')}</tr><tr><th>Litres in tank</th>${y.map((x) => `<td>${x.toLocaleString('en-US')}</td>`).join('')}</tr></table><p>The table shows the amount of water in a tank, which changes at a constant rate. By how many litres does the amount change each day? (Give a negative number for a decrease.)</p>`, answer: rate, tol: 0, y, d,
          sol: steps(`Between rows the day goes up by ${d} and the water changes by ${fmt(y[1] - y[0])}.`, `Per day: ${fmt(y[1] - y[0])} ÷ ${d} = <b>${fmt(rate)}</b> litres.`),
          trap: `Giving the change per row (${fmt(rate * d)}) instead of per day.` };
      },
      verify: (p) => (p.y[1] - p.y[0]) / p.d },
    { id: 'sat-lm-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'break-even', facets: F, format: 'numeric',
      make(r) {
        const m = int(r, 2, 15), ra = int(r, 10, 40), rb = ra + int(r, 2, 12);
        const k = rb - ra, fee = k * m;
        return { q: `<p>Plan A costs a ${usd(fee)} sign-up fee plus ${usd(ra)} per month. Plan B has no sign-up fee and costs ${usd(rb)} per month. After how many months do the two plans cost the same in total?</p>`, answer: m, tol: 0, fee, ra, rb,
          sol: steps(`Plan A after ${v('n')} months: ${fee} + ${ra}${v('n')}. Plan B: ${rb}${v('n')}.`, `Set them equal: ${fee} + ${ra}${v('n')} = ${rb}${v('n')}, so ${fee} = ${k}${v('n')}.`, `${v('n')} = ${fee} ÷ ${k} = <b>${m}</b> months.`) };
      },
      verify: (p) => p.fee / (p.rb - p.ra) },
    { id: 'sat-lm-g03', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'when empty', facets: F, format: 'numeric',
      make(r) {
        const rate = int(r, 2, 12) * 5, t = int(r, 4, 30), V = rate * t, ask = int(r, 1, t - 1);
        const kind = choose(r, ['empty', 'left']);
        return { q: `<p>A pool holds ${V.toLocaleString('en-US')} gallons and is drained at a constant ${rate} gallons per minute. ${kind === 'empty' ? 'How many minutes does it take to empty?' : `How many gallons are left after ${ask} minutes?`}</p>`, answer: kind === 'empty' ? t : V - rate * ask, tol: 0, V, rate, ask, kind,
          sol: steps(`Model: ${v('G')} = ${V} − ${rate}${v('t')}.`, kind === 'empty' ? `Empty means ${v('G')} = 0: ${rate}${v('t')} = ${V}, so ${v('t')} = <b>${t}</b>.` : `${v('G')} = ${V} − ${rate}(${ask}) = <b>${V - rate * ask}</b>.`) };
      },
      verify: (p) => (p.kind === 'empty' ? p.V / p.rate : p.V - p.rate * p.ask) },
    { id: 'sat-lm-g04', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'interpret', facets: F, format: 'single',
      make(r) {
        const s = choose(r, [
          ['A candle\'s height, in centimetres, <i>t</i> hours after it is lit is', 'h', 'the number of centimetres the candle burns down each hour', 'the height of the candle before it is lit', 'the number of hours the candle burns'],
          ['The balance, in dollars, on a gift card after <i>t</i> coffees are bought is', 'B', 'the cost of one coffee', 'the starting value of the card', 'the number of coffees that can be bought'],
          ['The fuel, in litres, left in a truck after it drives <i>t</i> hundred kilometres is', 'F', 'the litres used per hundred kilometres', 'the fuel in the tank at the start', 'the distance the truck can drive'],
        ]);
        const a = int(r, 20, 90), b = int(r, 2, 9), which = choose(r, ['slope', 'start']);
        const right = which === 'slope' ? s[2] : s[3];
        const o = shuffleOpts(r, right, [s[2], s[3], s[4], `the value of ${s[1]} after ${b} hours`]);
        return { q: `<p>${s[0]} given by ${v(s[1])} = ${a} − ${b}${v('t')}. What is the best interpretation of ${which === 'slope' ? b : a} in this context?</p>`, ...o,
          sol: `<p>In ${v(s[1])} = ${a} − ${b}${v('t')}, the number on its own (${a}) is the value when ${v('t')} = 0, the start. The number multiplied by ${v('t')} (${b}) is how much the value drops each time ${v('t')} goes up by 1. So ${which === 'slope' ? b : a} is <b>${right}</b>.</p>` };
      } },
  ],
  items: [
    { id: 'sat-lm-001', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'build', facets: F,
      q: '<p>A taxi charges &#36;3.50 to start a ride and &#36;1.80 for each mile. Which function gives the cost <i>C</i>, in dollars, of a ride of <i>m</i> miles?</p>',
      options: ['<i>C</i>(<i>m</i>) = 1.80<i>m</i> + 3.50', '<i>C</i>(<i>m</i>) = 3.50<i>m</i> + 1.80', '<i>C</i>(<i>m</i>) = 5.30<i>m</i>', '<i>C</i>(<i>m</i>) = 1.80(<i>m</i> + 3.50)'], answer: 0,
      sol: '<p>The start charge is paid once: + 3.50. Each mile adds 1.80: 1.80<i>m</i>. The last option would multiply the start charge by 1.80 too.</p>' },
    { id: 'sat-lm-002', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'two points', facets: F,
      q: '<p>A plant was 12 centimetres tall 3 weeks after planting and 26 centimetres tall 10 weeks after planting. If it grew at a constant rate, how tall, in centimetres, was it when it was planted?</p>', answer: 6, tol: 0,
      sol: '<p>Rate: (26 − 12) ÷ (10 − 3) = 2 cm per week. Going back 3 weeks from 12 cm: 12 − 3 × 2 = <b>6</b> cm.</p>' },
    { id: 'sat-lm-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'interpret', facets: F,
      q: '<p>A swimming pool holds <i>V</i> gallons of water <i>t</i> minutes after a pump is switched on, where <i>V</i> = 150 + 12<i>t</i>. What does the number 12 represent in this model?</p>',
      options: ['The number of gallons in the pool at the start', 'The number of minutes the pump runs', 'The gallons added to the pool each minute', 'The total gallons after 12 minutes'], answer: 2,
      sol: '<p>In <i>V</i> = 150 + 12<i>t</i>, the volume rises by 12 for every extra minute, so 12 is the rate: <b>gallons added each minute</b>. The 150 is the amount at <i>t</i> = 0. The total after 12 minutes would be 150 + 144 = 294, not 12.</p>' },
    { id: 'sat-lm-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'solve for time', facets: F,
      q: '<p>A candle is 20 centimetres tall when lit. Its height, <i>h</i>, in centimetres, after burning for <i>t</i> hours is modelled by <i>h</i> = 20 − 0.8<i>t</i>. After how many hours will the candle be 4 centimetres tall?</p>', answer: 20, tol: 0, calc: () => (20 - 4) / 0.8,
      sol: '<p>Set 20 − 0.8<i>t</i> = 4. Then 0.8<i>t</i> = 16 and <i>t</i> = <b>20</b> hours.</p>',
      trap: 'Dividing 4 by 0.8 and getting 5 hours, which is not the time to reach 4 cm.' },
    { id: 'sat-lm-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'line of best fit', facets: F,
      q: '<p>A teacher models the relationship between hours studied, <i>x</i>, and a quiz score, <i>y</i> (out of 100), with the line of best fit <i>y</i> = 4.2<i>x</i> + 56. According to the model, how many more points is a student predicted to score for 2 additional hours of study?</p>',
      options: ['4.2', '8.4', '64.4', '2.1'], answer: 1,
      sol: '<p>The slope 4.2 is the predicted change in score per extra hour. Two extra hours give 2 × 4.2 = <b>8.4</b> points. The value 4.2 is for one hour, 64.4 is the predicted score for 2 hours, and 2.1 divides instead of multiplying.</p>' },
    { id: 'sat-lm-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'build a model', facets: F,
      q: '<p>A used delivery van was worth &#36;18,400 two years after it was bought and &#36;14,800 five years after it was bought. If the van\'s value changes linearly, what will it be worth eight years after it was bought?</p>',
      options: ['&#36;10,600', '&#36;12,400', '&#36;9,800', '&#36;11,200'], answer: 3,
      sol: '<p>From year 2 to year 5 (3 years) the value fell by 18,400 − 14,800 = 3,600, so it falls &#36;1,200 per year. From year 5 to year 8 is another 3 years: 14,800 − 3,600 = <b>&#36;11,200</b>. The other values come from using the wrong number of years.</p>' },
    { id: 'sat-lm-007', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'two gyms', facets: F,
      q: '<p>One gym had 340 members at the start of January and loses 6 members each month. A second gym had 210 members at the start of January and gains 7 members each month. In how many months after the start of January will the two gyms have the same number of members?</p>', answer: 10, tol: 0, calc: () => (340 - 210) / (6 + 7),
      sol: '<p>Let <i>t</i> be the number of months. 340 − 6<i>t</i> = 210 + 7<i>t</i>, so 130 = 13<i>t</i> and <i>t</i> = <b>10</b>. Both gyms then have 280 members.</p>',
      trap: 'Subtracting the two rates (7 − 6 = 1) instead of adding the rates at which the gap closes.' },
    { id: 'sat-lm-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'change of units', facets: F,
      q: '<p>A drone\'s altitude, <i>A</i>, in metres, is modelled by <i>A</i> = 120 + 3<i>t</i>, where <i>t</i> is the time in seconds after take-off. Which equation gives the altitude in terms of <i>m</i>, the time in minutes after take-off?</p>',
      options: ['<i>A</i> = 120 + 180<i>m</i>', '<i>A</i> = 120 + 0.05<i>m</i>', '<i>A</i> = 7,200 + 180<i>m</i>', '<i>A</i> = 2 + 3<i>m</i>'], answer: 0,
      sol: '<p>There are 60 seconds in a minute, so <i>t</i> = 60<i>m</i>. Then <i>A</i> = 120 + 3(60<i>m</i>) = 120 + <b>180</b><i>m</i>. The starting altitude is still 120 m, because only the time unit changed. Dividing by 60 (0.05) goes the wrong way, and multiplying 120 by 60 or dividing it changes the altitude, which should not change.</p>',
      trap: 'Converting the starting altitude as if it were a time.' },
    { id: 'sat-lm-009', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'compare plans', facets: F,
      q: '<p>Plan A charges &#36;85 a month plus &#36;0.12 per minute of calls. Plan B charges &#36;40 a month plus &#36;0.20 per minute. For which monthly call time, <i>m</i>, minutes, is Plan A cheaper than Plan B?</p>',
      options: ['<i>m</i> &lt; 562.5', '<i>m</i> &gt; 140.6', '<i>m</i> &gt; 562.5', '<i>m</i> &lt; 140.6'], answer: 2,
      sol: '<p>Plan A is cheaper when 85 + 0.12<i>m</i> &lt; 40 + 0.20<i>m</i>. Subtract 40 and 0.12<i>m</i>: 45 &lt; 0.08<i>m</i>, so <i>m</i> &gt; <b>562.5</b>. Makes sense: Plan A has the higher fee but the lower rate, so it wins for heavy callers. The value 140.6 comes from 45/0.32, which adds the two rates by mistake.</p>',
      trap: 'Adding the per-minute rates instead of subtracting them.' },
    { id: 'sat-lm-010', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'piecewise', facets: F,
      q: '<p>The water level in a reservoir is 14.2 metres. It falls 0.6 metre per day for the first 10 days, and after that it falls 0.5 metre per day. After how many days from now does the level reach 6.7 metres?</p>', answer: 13, tol: 0, calc: () => 10 + (14.2 - 6 - 6.7) / 0.5,
      sol: '<p>After 10 days the level is 14.2 − 6 = 8.2 m. It must fall another 8.2 − 6.7 = 1.5 m at 0.5 m per day, which takes 3 days. Total: 10 + 3 = <b>13</b> days. Using 0.6 for the whole time would give about 12.5 days, ignoring the slower rate.</p>',
      trap: 'Using one rate for the whole fall.' },
  ],
};
