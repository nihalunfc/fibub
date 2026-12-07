import { int, choose, fmt, money, numOpts, steps } from './_q.js';
const E = ['gmat', 'gre'];
export default {
  topic: 'percents',
  items: [
    { id: 'pc-001', type: 'mcq', level: 2, exams: E, sub: 'successive',
      q: '<p>A price rises by 20% and then falls by 20%. Compared with the original price, the final price is:</p>', options: ['4% lower', '2% lower', 'the same', '2% higher', '4% higher'], answer: 0,
      sol: '<p>Use 100: up 20% gives 120; down 20% of 120 (24) gives 96. That is 4% below the original.</p>', trap: 'The two 20% changes are of different amounts, so they do not cancel.' },
    { id: 'pc-002', type: 'mcq', level: 2, exams: E, sub: 'reverse',
      q: '<p>After a 25% discount a jacket costs &#36;90. What was the price before the discount?</p>', options: ['&#36;67.50', '&#36;112.50', '&#36;115', '&#36;120', '&#36;125'], answer: 3,
      sol: '<p>&#36;90 is 75% of the old price, so the old price is 90 ÷ 0.75 = &#36;120.</p>', trap: 'Adding 25% of &#36;90 gives &#36;112.50; the 25% was of the old price, not the new one.' },
    { id: 'pc-003', type: 'mcq', level: 3, exams: E, sub: 'percent of percent',
      q: '<p>In a company, 40% of employees work remotely, and 30% of the remote workers live in another country. What percent of all employees are remote workers living in another country?</p>', options: ['10%', '12%', '28%', '70%', '75%'], answer: 1,
      sol: '<p>30% of 40% is 0.3 × 0.4 = 0.12, or 12% of all employees.</p>' },
    {id: "pc-004",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "successive changes",q: "<p>A price is increased by 20% and the new price is then decreased by 20%. What is the net change from the original price?</p>",options: ["no change","4% increase","2% decrease","4% decrease","20% decrease"],answer: 3,sol: "<p>Multiply the factors: 1.2 × 0.8 = 0.96, which is 96% of the original, a 4% decrease. The 20% decrease is taken from a larger number than the 20% increase.</p>",trap: "Adding +20% and −20% to get zero."},
    {id: "pc-005",type: "mcq",level: 3,exams: ["gmat","gre"],sub: "reverse percent",q: "<p>After a 30% discount, a jacket costs &#36;98. What was the original price?</p>",options: ["&#36;130","&#36;140","&#36;147","&#36;150","&#157;140"],answer: 1,sol: "<p>The sale price is 70% of the original: 0.7 × price = 98, so price = 98 ÷ 0.7 = &#36;140.</p>",trap: "Adding 30% to 98 instead of dividing by 0.7 (that gives about &#36;127)."},
    {id: "pc-006",type: "mcq",level: 4,exams: ["gmat","gre"],sub: "successive growth",q: "<p>A town's population grew by 10% in the first year and by 20% in the second year, reaching 13,200. What was the population at the start?</p>",options: ["8,800","9,000","9,900","10,000","10,200"],answer: 3,sol: "<p>The overall factor is 1.10 × 1.20 = 1.32. So the starting population is 13,200 ÷ 1.32 = 10,000.</p>",trap: "Treating the growth as 30% in total (13,200 ÷ 1.3 ≈ 10,154)."},
    {id: "pc-007",type: "nat",level: 4,exams: ["gmat","gre"],sub: "percent equations",q: "<p>40% of a number is 18 more than 25% of the same number. What is the number?</p>",answer: 120,tol: 0,calc: () => 18 / 0.15,sol: "<p>Let the number be n. 0.40n = 0.25n + 18, so 0.15n = 18 and n = 18 ÷ 0.15 = <b>120</b>. Check: 40% of 120 = 48 and 25% of 120 = 30, a difference of 18.</p>",trap: "Dividing 18 by 0.40 or by 0.25."},
    {id: "pc-008",type: "mcq",level: 5,exams: ["gmat","gre"],sub: "up then down",q: "<p>The price of an item is increased by x% and the new price is then reduced by x%. The final price is 96% of the original price. What is x?</p>",options: ["20","25","22","24","26"],answer: 0,sol: "<p>The factor is (1 + x/100)(1 − x/100) = 1 − x<sup>2</sup>/10,000. Setting this equal to 0.96 gives x<sup>2</sup>/10,000 = 0.04, so x<sup>2</sup> = 400 and x = 20.</p>",trap: "Taking x = 4 (the loss) directly."},
  ],
  gens: [
    { id: 'pc-g01', type: 'mcq', level: 1, exams: E, sub: 'percent change', title: 'percent change',
      make(r) {
        const old = int(r, 4, 40) * 5, ch = choose(r, [-40, -30, -25, -20, -15, -12, -10, 8, 10, 15, 20, 25, 30, 40, 50, 60, 75]), nw = old * (1 + ch / 100), value = ch;
        return { q: `<p>The number of members of a club changed from ${old} to ${fmt(nw)}. What was the percent change? (A decrease is negative.)</p>`, ...numOpts(r, value, [((nw - old) / nw) * 100, -value, nw - old].map((x) => +x.toFixed(1))), value, old, nw, unit: '%',
          hint: 'Percent change = (new − old) ÷ old × 100.',
          sol: steps(`Change: ${fmt(nw)} − ${old} = ${fmt(nw - old)}.`, `Divide by the old value: ${fmt(nw - old)} ÷ ${old} = ${fmt((nw - old) / old)}.`, `× 100 = <b>${value}%</b>.`), trap: 'Dividing by the new value instead of the old one.' };
      }, check: (p) => ((p.nw - p.old) / p.old) * 100 },
    { id: 'pc-g02', type: 'mcq', level: 2, exams: E, sub: 'successive', title: 'two changes in a row',
      make(r) {
        const a = choose(r, [10, 20, 25, 30, 40, 50]), b = choose(r, [10, 20, 25, 30, 40]), up = r() < 0.5;
        const f = (1 + (up ? a : -a) / 100) * (1 + (up ? -b : b) / 100), value = +((f - 1) * 100).toFixed(4);
        return { q: `<p>A stock price ${up ? 'rose' : 'fell'} ${a}% on Monday and then ${up ? 'fell' : 'rose'} ${b}% on Tuesday. What was the overall percent change over the two days? (A decrease is negative.)</p>`, ...numOpts(r, value, [up ? a - b : b - a, -value, (up ? a - b : b - a) + 5]), value, a, b, up, unit: '%',
          hint: 'Start from 100 and apply the changes one after the other.',
          sol: steps(`Start at 100. Monday: ${fmt(100 * (1 + (up ? a : -a) / 100))}.`, `Tuesday: ${fmt(100 * (1 + (up ? a : -a) / 100))} × ${fmt(1 + (up ? -b : b) / 100)} = ${fmt(100 * f)}.`, `Overall change: <b>${fmt(value)}%</b>.`), trap: `Simply adding the two percents gives ${up ? a - b : b - a}%.` };
      }, check: (p) => ((1 + (p.up ? p.a : -p.a) / 100) * (1 + (p.up ? -p.b : p.b) / 100) - 1) * 100 },
    { id: 'pc-g03', type: 'mcq', level: 2, exams: E, sub: 'reverse', title: 'find the original amount',
      make(r) {
        const pct = choose(r, [5, 10, 15, 20, 25, 30, 40]), up = r() < 0.5, orig = int(r, 4, 60) * 20, nw = orig * (1 + (up ? pct : -pct) / 100), value = orig;
        return { q: `<p>After a ${pct}% ${up ? 'raise' : 'pay cut'}, a monthly salary is ${money(nw)}. What was the salary before the change, in dollars?</p>`, ...numOpts(r, value, [nw * (1 - (up ? pct : -pct) / 100), nw - pct, nw], (x) => money(x)), value, nw, pct, up,
          hint: `The new salary is ${up ? 100 + pct : 100 - pct}% of the old one.`,
          sol: steps(`New = old × ${fmt(1 + (up ? pct : -pct) / 100)}.`, `Old = ${money(nw)} ÷ ${fmt(1 + (up ? pct : -pct) / 100)}.`, `= <b>${money(value)}</b>.`), trap: `Taking ${pct}% of the new salary instead.` };
      }, check: (p) => p.nw / (1 + (p.up ? p.pct : -p.pct) / 100) },
    { id: 'pc-g04', type: 'mcq', level: 3, exams: E, sub: 'percent of', title: 'what percent of',
      make(r) {
        const whole = int(r, 4, 50) * 20, pct = choose(r, [2.5, 5, 7.5, 12.5, 15, 35, 45, 62.5, 80, 120, 150]), part = (whole * pct) / 100, value = pct;
        return { q: `<p>${fmt(part)} is what percent of ${fmt(whole)}?</p>`, ...numOpts(r, value, [(whole / part) * 100, pct / 10, pct * 2].map((x) => +x.toFixed(2))), value, part, whole, unit: '%',
          hint: 'Percent = part ÷ whole × 100.',
          sol: steps(`${fmt(part)} ÷ ${fmt(whole)} = ${fmt(part / whole)}.`, `× 100 = <b>${fmt(value)}%</b>.`), trap: 'Dividing the whole by the part.' };
      }, check: (p) => (p.part / p.whole) * 100 },
  ],
};
