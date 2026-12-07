// SAT Math · Problem-solving and data analysis · ratios, rates, proportions and percentages. Original (fibub).
import { int, choose, shuffleOpts, fmt, usd, steps } from './_util.js';
const F = { section: 'math', domain: 'data' };

export default {
  topic: 'ratios-rates-percent',
  gens: [
    { id: 'sat-rp-g01', type: 'nat', marks: 1, level: 1, exams: ['sat'], sub: 'percent of', facets: F, format: 'numeric',
      make(r) {
        const p = choose(r, [5, 10, 12, 15, 20, 25, 30, 35, 40, 45, 60, 75]), n = int(r, 2, 40) * 20;
        return { q: `<p>What is ${p}% of ${n}?</p>`, answer: (p * n) / 100, tol: 0, p, n,
          sol: steps(`"Percent" means "out of 100", so ${p}% = ${p}/100 = ${fmt(p / 100)}.`, `${fmt(p / 100)} × ${n} = <b>${fmt((p * n) / 100)}</b>.`) };
      },
      verify: (p) => (p.p / 100) * p.n },
    { id: 'sat-rp-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'percent change', facets: F, format: 'numeric',
      make(r) {
        const old = int(r, 4, 40) * 25, p = choose(r, [4, 8, 10, 12, 16, 20, 24, 30, 40]), up = r() < 0.5;
        const now = old * (1 + (up ? p : -p) / 100);
        return { q: `<p>The price of a jacket changed from ${usd(old)} to ${usd(now)}. By what percent did the price ${up ? 'increase' : 'decrease'}?</p>`, answer: p, tol: 0, old, now,
          sol: steps(`Change: ${usd(Math.abs(now - old))}.`, `Percent change = change ÷ <i>original</i> × 100 = ${fmt(Math.abs(now - old))} ÷ ${old} × 100 = <b>${p}</b>%.`),
          trap: 'Dividing by the new price instead of the original.' };
      },
      verify: (p) => (Math.abs(p.now - p.old) / p.old) * 100 },
    { id: 'sat-rp-g03', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'successive percents', facets: F, format: 'single',
      make(r) {
        const a = choose(r, [10, 20, 25, 30, 40, 50]), b = choose(r, [10, 20, 25, 30, 40, 50]);
        const net = Math.round(((1 + a / 100) * (1 - b / 100) - 1) * 10000) / 100;
        const word = (x) => (x === 0 ? "no change" : x > 0 ? `a ${fmt(x)}% increase` : `a ${fmt(-x)}% decrease`);
        const o = shuffleOpts(r, word(net), [word(a - b), word(a + b === 0 ? 1 : a - b + 5), word(-(a * b) / 100), a === b ? 'no change' : word(b - a), word(a + b), word(-(a + b)), word(net + 10)]);
        return { q: `<p>A store raised the price of a lamp by ${a}%. A month later it lowered the new price by ${b}%. Which describes the overall change from the original price?</p>`, ...o,
          sol: steps(`Raising by ${a}% multiplies by ${fmt(1 + a / 100)}; lowering by ${b}% multiplies by ${fmt(1 - b / 100)}.`, `Overall: ${fmt(1 + a / 100)} × ${fmt(1 - b / 100)} = ${fmt((1 + a / 100) * (1 - b / 100))}.`, `So the overall change is <b>${word(net)}</b>.`),
          trap: `Adding the percents (${a} − ${b}): the second percent is taken of a different, larger price.` };
      } },
    { id: 'sat-rp-g04', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'proportion', facets: F, format: 'numeric',
      make(r) {
        const s = choose(r, [['cups of flour', 'muffins'], ['litres of paint', 'square metres of wall'], ['grams of salt', 'litres of soup'], ['hours of work', 'chairs built']]);
        const a = int(r, 2, 9), b = a * int(r, 2, 8), k = int(r, 2, 9);
        return { q: `<p>A recipe uses ${a} ${s[0]} for every ${b} ${s[1]}. At this rate, how many ${s[0]} are needed for ${b * k} ${s[1]}?</p>`, answer: a * k, tol: 0, a, b, n: b * k,
          sol: steps(`Set up a proportion: ${a}/${b} = <i>x</i>/${b * k}.`, `${b * k} is ${k} times ${b}, so <i>x</i> = ${a} × ${k} = <b>${a * k}</b>.`) };
      },
      verify: (p) => (p.a * p.n) / p.b },
    { id: 'sat-rp-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'ratio parts', facets: F, format: 'numeric',
      make(r) {
        const x = int(r, 1, 7), y = int(r, 1, 7) + (x === 1 ? 1 : 0), m = int(r, 3, 25), total = (x + y) * m;
        return { q: `<p>The ratio of red tiles to blue tiles in a box is ${x} to ${y}. There are ${total} tiles in all. How many blue tiles are there?</p>`, answer: y * m, tol: 0, x, y, total,
          sol: steps(`The ratio ${x} : ${y} splits the tiles into ${x + y} equal parts.`, `One part: ${total} ÷ ${x + y} = ${m}.`, `Blue = ${y} parts = <b>${y * m}</b>.`),
          trap: `Using ${total} ÷ ${y} instead of dividing by the total number of parts.` };
      },
      verify: (p) => (p.total * p.y) / (p.x + p.y) },
    { id: 'sat-rp-g06', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'reverse percent', facets: F, format: 'numeric',
      make(r) {
        const p = choose(r, [10, 20, 25, 40, 50, 60, 75]), orig = int(r, 2, 40) * 20, now = orig * (1 - p / 100);
        return { q: `<p>After a ${p}% discount, a bicycle costs ${usd(now)}. What was the price, in dollars, before the discount?</p>`, answer: orig, tol: 0, p, now,
          sol: steps(`After a ${p}% discount you pay ${100 - p}% of the original: ${fmt((100 - p) / 100)} × <i>P</i> = ${fmt(now)}.`, `<i>P</i> = ${fmt(now)} ÷ ${fmt((100 - p) / 100)} = <b>${orig}</b>.`),
          trap: `Adding ${p}% of the sale price back on (${fmt(now * (1 + p / 100))}).` };
      },
      verify: (p) => p.now / (1 - p.p / 100) },
  ],
  items: [
    { id: 'sat-rp-001', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'unit rate', facets: F,
      q: '<p>Store A sells 6 bottles of water for &#36;4.50. Store B sells 10 bottles for &#36;7.20. Which statement is true?</p>',
      options: ['Store B is cheaper by &#36;0.03 per bottle.', 'Store A is cheaper by &#36;0.03 per bottle.', 'Both stores charge the same per bottle.', 'Store B is cheaper by &#36;0.30 per bottle.'], answer: 0,
      sol: '<p>Price per bottle: A: 4.50 ÷ 6 = &#36;0.75. B: 7.20 ÷ 10 = &#36;0.72. B is cheaper by 0.75 − 0.72 = <b>&#36;0.03</b> per bottle.</p>' },
    { id: 'sat-rp-002', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'percent of a percent', facets: F,
      q: '<p>In a school, 40% of students play a sport. Of the students who play a sport, 25% play soccer. What percent of all the students in the school play soccer?</p>', answer: 10, tol: 0,
      sol: '<p>25% of 40% = 0.25 × 0.40 = 0.10, so <b>10</b>% of all students play soccer.</p>' },
    { id: 'sat-rp-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'ratio', facets: F,
      q: '<p>A bread recipe uses flour and sugar in the ratio 5 to 2 by mass. A baker uses 350 grams of flour. How many grams of sugar should the baker use?</p>',
      options: ['875', '175', '140', '70'], answer: 2,
      sol: '<p>Flour : sugar = 5 : 2, so 350 g of flour is 5 parts, one part is 70 g and sugar is 2 parts: 2 × 70 = <b>140</b> g. The value 875 inverts the ratio, and 175 divides the flour by 2.</p>',
      trap: 'Multiplying by 5/2 instead of 2/5.' },
    { id: 'sat-rp-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'percent off', facets: F,
      q: '<p>A winter jacket has a regular price of &#36;120. During a sale it is marked 25% off. What is the sale price, in dollars?</p>', answer: 90, tol: 0, calc: () => 120 * 0.75,
      sol: '<p>25% of 120 is 30, so the sale price is 120 − 30 = <b>90</b> dollars (or 0.75 × 120).</p>',
      trap: 'Giving the discount (30).' },
    { id: 'sat-rp-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'successive percent', facets: F,
      q: '<p>The price of a concert ticket was increased by 20%. Later, the new price was decreased by 20%. Compared with the original price, the final price is</p>',
      options: ['the same', '4% lower', '4% higher', '20% lower'], answer: 1,
      sol: '<p>Let the original price be 100. After +20% it is 120. A 20% decrease is 20% of 120 = 24, so the final price is 96. That is <b>4% lower</b> than the original. The second percentage applies to a larger number than the first, which is why the changes do not cancel.</p>',
      trap: 'Thinking +20% and −20% cancel.' },
    { id: 'sat-rp-006', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'rate', facets: F,
      q: '<p>A printer prints 45 pages every 90 seconds. At this rate, how many pages does it print in 12 minutes?</p>',
      options: ['270', '540', '90', '360'], answer: 3,
      sol: '<p>12 minutes = 720 seconds. The printer prints 45 pages per 90 s = 0.5 pages per second. In 720 s: 0.5 × 720 = <b>360</b> pages. Using 12 × 45 = 540 forgets that 90 s is not a minute; 90 is just the number of seconds.</p>',
      trap: 'Treating 90 seconds as one minute.' },
    { id: 'sat-rp-007', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: 'reverse percent', facets: F,
      q: '<p>A bicycle was discounted by 20%, and then an 8% sales tax was added to the discounted price. The final price was &#36;129.60. What was the original price, in dollars, before the discount?</p>', answer: 150, tol: 0, calc: () => 129.6 / (0.8 * 1.08),
      sol: '<p>Let <i>P</i> be the original price. The multipliers are 0.80 (discount) and 1.08 (tax), so 0.8 × 1.08 × <i>P</i> = 129.60, i.e. 0.864<i>P</i> = 129.60 and <i>P</i> = <b>150</b>. Combining the changes as +8% − 20% = −12% would give 147.27, which is wrong because the tax applies to the discounted price.</p>',
      trap: 'Adding the percents (−20% + 8%).' },
    { id: 'sat-rp-008', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'ratio change', facets: F,
      q: '<p>A shelter has cats and dogs in the ratio 3 to 5. After 4 more cats arrive and 4 dogs are adopted, the numbers of cats and dogs are equal. How many animals were in the shelter before the changes?</p>',
      options: ['32', '24', '36', '16'], answer: 0,
      sol: '<p>Let there be 3<i>k</i> cats and 5<i>k</i> dogs. Then 3<i>k</i> + 4 = 5<i>k</i> − 4, so 2<i>k</i> = 8 and <i>k</i> = 4. Before the changes there were 12 cats and 20 dogs, so <b>32</b> animals. Check: afterwards there are 16 cats and 16 dogs. The value 24 comes from 8 × 3, 36 from 9 × 4 and 16 is just the number of cats (or dogs) afterwards.</p>' },
    { id: 'sat-rp-009', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'fuel use', facets: F,
      q: '<p>Car A averages 32 miles per gallon and car B averages 24 miles per gallon. Each car makes a 480-mile trip. How many more gallons does car B use than car A?</p>',
      options: ['15', '20', '5', '8'], answer: 2,
      sol: '<p>Car A: 480/32 = 15 gallons. Car B: 480/24 = 20 gallons. Difference: 20 − 15 = <b>5</b> gallons. Subtracting the mileages (32 − 24 = 8) is not meaningful, and 15 and 20 are each car\'s own use.</p>' },
    { id: 'sat-rp-010', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: 'mark-up and sale', facets: F,
      q: '<p>A retailer buys a lamp for a certain cost and sets the price 40% above that cost. During a sale the retailer reduces the price by 25% and still makes a profit of &#36;21 on the lamp. What was the retailer\'s cost for the lamp, in dollars?</p>', answer: 420, tol: 0, calc: () => 21 / (0.75 * 1.4 - 1),
      sol: '<p>Let the cost be <i>C</i>. The regular price is 1.40<i>C</i>. After a 25% reduction the price is 0.75 × 1.40<i>C</i> = 1.05<i>C</i>. Profit = 1.05<i>C</i> − <i>C</i> = 0.05<i>C</i> = 21, so <i>C</i> = <b>420</b>. Checking: price 588, sale price 441, profit 21.</p>',
      trap: 'Assuming a 25% reduction cancels the 40% mark-up to leave 15%.' },
    { id: 'sat-rp-011', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "scaling a recipe", facets: F,
      q: "<p>A recipe for 8 servings of soup uses 3 cups of broth. At the same ratio, how many cups of broth are needed for 20 servings?</p>",
      options: ["6","7.5","8.5","60"], answer: 1,
      sol: "<p>The ratio is 3 cups to 8 servings. For 20 servings, multiply by 20/8 = 2.5: 3 × 2.5 = <b>7.5</b> cups. Adding the same amount per extra serving as before (3 cups for every 8) would give 6 cups, which is only 16 servings, and 60 multiplies 3 by 20.</p>",
      trap: "Using 2 batches instead of 2.5." },
    { id: 'sat-rp-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "reverse percent", facets: F,
      q: "<p>After a 6% raise, an employee's salary is &#36;53,000 a year. What was the salary before the raise?</p>",
      options: ["&#36;49,820","&#36;56,180","&#36;47,000","&#36;50,000"], answer: 3,
      sol: "<p>The new salary is 106% of the old one, so old = 53,000/1.06 = <b>&#36;50,000</b>. Taking 6% off &#36;53,000 gives &#36;49,820, which is not the original because the 6% was a percent of the old salary, not the new one. &#36;56,180 adds 6% instead.</p>",
      trap: "Subtracting 6% of the new amount." },
    { id: 'sat-rp-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "scale and area", facets: F,
      q: "<p>On a map, 1 centimetre represents 2.5 kilometres. A lake covers 18 square centimetres on the map. What is the actual area of the lake, in square kilometres?</p>",
      options: ["112.5","45","450","56.25"], answer: 0,
      sol: "<p>The scale applies to lengths. One map square centimetre represents 2.5 × 2.5 = 6.25 square kilometres. So the area is 18 × 6.25 = <b>112.5</b> km². Using 2.5 alone gives 45, which scales the area as if it were a length, and 450 would come from 25 × 18.</p>",
      trap: "Applying the length scale to an area without squaring it." },
    { id: 'sat-rp-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "average speed", facets: F,
      q: "<p>A driver covers the first 60 kilometres of a trip at 40 kilometres per hour and the next 60 kilometres at 60 kilometres per hour. What is her average speed for the whole 120 kilometres, in kilometres per hour?</p>",
      options: ["50","48","52","45"], answer: 1,
      sol: "<p>The first part takes 60/40 = 1.5 hours and the second takes 60/60 = 1 hour. The total time is 2.5 hours, so the average speed is 120/2.5 = <b>48</b> km/h. The value 50 is the simple average of 40 and 60, which would be right only if she drove for equal times, not equal distances.</p>",
      trap: "Averaging the two speeds." },
    { id: 'sat-rp-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "combined percents", facets: F,
      q: "<p>In a class, the ratio of girls to boys is 4 to 3. Of the girls, 25% wear glasses, and of the boys, 40% wear glasses. To the nearest tenth of a percent, what percent of the whole class wears glasses?</p>",
      options: ["32.5%","30.0%","31.4%","35.0%"], answer: 2,
      sol: "<p>Take 7 equal parts: 4 for girls and 3 for boys (or use 28 students: 16 girls and 12 boys). Girls with glasses: 25% of 16 = 4. Boys with glasses: 40% of 12 = 4.8. Total 8.8 out of 28 = 0.3142…, which is <b>31.4%</b>. The value 32.5% is the simple average of 25% and 40%, which ignores that there are more girls than boys.</p>",
      trap: "Averaging 25% and 40% without weighting by group size." },
    { id: 'sat-rp-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "successive changes", facets: F,
      q: "<p>The price of a share fell 20% on Monday and rose 30% on Tuesday. By what percent must it fall on Wednesday to return to its price before Monday? Give the answer to the nearest tenth of a percent.</p>",
      options: ["4.0%","10.0%","3.0%","3.8%"], answer: 3,
      sol: "<p>Starting at 100: after Monday 100(0.8) = 80, after Tuesday 80(1.3) = 104. To return to 100 it must fall by 4 out of 104, which is 4/104 = 0.03846…, or <b>3.8%</b>. The value 4.0% is the drop in points (4) taken as a percent of the original price, rather than of the current price 104.</p>",
      trap: "Taking the percent of the starting price instead of the current price." },
    { id: 'sat-rp-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "density", facets: F,
      q: "<p>A town has a population density of 3,000 people per square kilometre (12,600 people in 4.2 square kilometres). If a neighbouring area of 7.5 square kilometres has the same density, how many people live there?</p>", answer: 22500, tol: 0, calc: ()=>12600/4.2*7.5,
      sol: "<p>The density is 12,600/4.2 = 3,000 people per square kilometre. Multiply by the area: 3,000 × 7.5 = <b>22,500</b> people.</p>",
      trap: "Dividing the area by the density." },
    { id: 'sat-rp-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "two discounts", facets: F,
      q: "<p>A jacket is marked down 15%. A shopper then uses a coupon that takes a further 10% off the already reduced price, and pays &#36;61.20. What was the original price of the jacket, in dollars?</p>", answer: 80, tol: 0, calc: ()=>61.2/(0.85*0.9),
      sol: "<p>The two reductions multiply: 0.85 × 0.90 = 0.765 of the original price. Then 0.765 × (original) = 61.20, so the original is 61.20/0.765 = <b>80</b> dollars. (Adding the discounts to 25% off would give 61.20/0.75 = 81.60, which is incorrect because the 10% applies to the reduced price.)</p>",
      trap: "Adding 15% and 10% to get 25% off." },
    { id: 'sat-rp-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "equal rise and fall", facets: F,
      q: "<p>A price is increased by <i>p</i>% and the new price is then decreased by <i>p</i>%. The final price is 1% lower than the original price. What is the value of <i>p</i>?</p>", answer: 10, tol: 0, calc: ()=>Math.sqrt(100),
      sol: "<p>Multiplying the factors: (1 + <i>p</i>/100)(1 − <i>p</i>/100) = 1 − <i>p</i>²/10,000. This equals 0.99, so <i>p</i>²/10,000 = 0.01, <i>p</i>² = 100 and <i>p</i> = <b>10</b>. Check: 100 → 110 → 99.</p>",
      trap: "Assuming an equal rise and fall leaves the price unchanged." },
  ],
};
