// SAT Math · Advanced math · exponential growth and decay. Original (fibub).
import { int, choose, shuffleOpts, fmt, v, usd, steps } from './_util.js';
const F = { section: 'math', domain: 'advanced' };

export default {
  topic: 'exponential-functions',
  gens: [
    { id: 'sat-ex-g01', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'growth', facets: F, format: 'numeric',
      make(r) {
        const P = int(r, 2, 40) * 100, pct = choose(r, [2, 3, 4, 5, 6, 8, 10, 12, 15]), t = int(r, 2, 6), dec = r() < 0.35;
        const b = dec ? 1 - pct / 100 : 1 + pct / 100, val = Math.round(P * b ** t);
        const what = dec ? `A car worth ${usd(P)} loses ${pct}% of its value each year.` : `A savings account starts with ${usd(P)} and earns ${pct}% interest each year, compounded once a year.`;
        return { q: `<p>${what} To the nearest dollar, what is it worth after ${t} years?</p>`, answer: val, tol: 1, P, b, t,
          sol: steps(`Each year multiplies the value by ${fmt(b)} (that is 100% ${dec ? '−' : '+'} ${pct}%).`, `After ${t} years: ${P} × ${fmt(b)}<sup>${t}</sup>.`, `= <b>${val.toLocaleString('en-US')}</b> dollars, to the nearest dollar.`),
          trap: `Adding ${pct}% of the starting amount each year (that is linear, not exponential).` };
      },
      verify: (p) => Math.round(p.P * p.b ** p.t) },
    { id: 'sat-ex-g02', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'half-life', facets: F, format: 'numeric',
      make(r) {
        const n = int(r, 1, 5), hl = choose(r, [2, 3, 5, 6, 8, 10, 12]), A0 = 2 ** n * int(r, 3, 25), t = n * hl;
        return { q: `<p>A medicine leaves the body so that the amount left halves every ${hl} hours. A patient takes ${A0} milligrams. How many milligrams are left after ${t} hours?</p>`, answer: A0 / 2 ** n, tol: 0, A0, hl, t,
          sol: steps(`${t} hours is ${t} ÷ ${hl} = ${n} half-lives.`, `Halve ${n} time${n > 1 ? 's' : ''}: ${A0} × (1/2)<sup>${n}</sup>.`, `= <b>${fmt(A0 / 2 ** n)}</b> mg.`) };
      },
      verify: (p) => p.A0 * 0.5 ** (p.t / p.hl) },
    { id: 'sat-ex-g03', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'read the rate', facets: F, format: 'single',
      make(r) {
        const a = int(r, 2, 90) * 10, pct = choose(r, [3, 4, 5, 7, 8, 12, 15, 20, 25, 35]), dec = r() < 0.5;
        const b = dec ? (100 - pct) / 100 : (100 + pct) / 100;
        const right = `It ${dec ? 'decreases' : 'increases'} by ${pct}% each year.`;
        const o = shuffleOpts(r, right, [`It ${dec ? 'decreases' : 'increases'} by ${dec ? 100 - pct : 100 + pct}% each year.`, `It ${dec ? 'increases' : 'decreases'} by ${pct}% each year.`, `It ${dec ? 'decreases' : 'increases'} by ${fmt(b)} each year.`, `It ${dec ? 'decreases' : 'increases'} by ${a} each year.`]);
        return { q: `<p>The number of birds in a park ${v('t')} years after a survey is modelled by ${v('B')}(${v('t')}) = ${a}(${fmt(b)})<sup>${v('t')}</sup>. Which statement describes how the number changes?</p>`, ...o,
          sol: steps(`In ${v('a')}·${v('b')}<sup>${v('t')}</sup>, the base ${v('b')} is what the amount is multiplied by each year.`, `${fmt(b)} = 1 ${dec ? '−' : '+'} ${fmt(pct / 100)}, so each year the number is ${dec ? (100 - pct) + '% of' : (100 + pct) + '% of'} the year before.`, `That is <b>${right.toLowerCase().replace('it ', 'a change: ')}</b>`),
          trap: `Reading ${fmt(b)} as a ${dec ? 100 - pct : 100 + pct}% change: subtract it from 1 (or 1 from it) first.` };
      } },
    { id: 'sat-ex-g04', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'doubling', facets: F, format: 'numeric',
      make(r) {
        const d = choose(r, [3, 4, 5, 6, 8, 10, 20, 30]), n = int(r, 2, 6), N0 = int(r, 1, 12) * 50, unit = choose(r, ['minutes', 'hours', 'days']);
        return { q: `<p>A population of bacteria doubles every ${d} ${unit}. It starts at ${N0}. After how many ${unit} will it reach ${(N0 * 2 ** n).toLocaleString('en-US')}?</p>`, answer: n * d, tol: 0, N0, d, target: N0 * 2 ** n,
          sol: steps(`${(N0 * 2 ** n).toLocaleString('en-US')} ÷ ${N0} = ${2 ** n} = 2<sup>${n}</sup>, so it has to double ${n} times.`, `${n} doublings × ${d} ${unit} = <b>${n * d}</b> ${unit}.`) };
      },
      verify: (p) => Math.log2(p.target / p.N0) * p.d },
    { id: 'sat-ex-g05', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'percent per period', facets: F, format: 'numeric',
      make(r) {
        const pct = choose(r, [10, 20, 21, 44, 69, 96]), a = int(r, 2, 20) * 100;
        const pairs = { 21: [10, 2], 44: [20, 2], 69: [30, 2], 96: [40, 2], 10: [10, 1], 20: [20, 1] };
        const [per, k] = pairs[pct];
        return { q: `<p>A town's population ${v('P')} is modelled by ${v('P')} = ${a}(${fmt(1 + per / 100)})<sup>${k === 1 ? v('t') : k + v('t')}</sup>, where ${v('t')} is the number of years since 2020. By what percent does the population grow each <b>year</b>?</p>`, answer: pct, tol: 0.01, per, k,
          sol: k === 1 ? steps(`The base ${fmt(1 + per / 100)} means ×${fmt(1 + per / 100)} each year: a <b>${pct}%</b> increase.`)
            : steps(`The exponent is ${k}${v('t')}, so the factor ${fmt(1 + per / 100)} is applied twice per year.`, `Per year: ${fmt(1 + per / 100)}<sup>2</sup> = ${fmt((1 + per / 100) ** 2)}.`, `That is a <b>${pct}%</b> increase per year (not ${per}%).`),
          trap: 'Reading the percent straight from the base when the exponent is not just t.' };
      },
      verify: (p) => Math.round(((1 + p.per / 100) ** p.k - 1) * 10000) / 100 },
  ],
  items: [
    { id: 'sat-ex-001', type: 'mcq', marks: 1, level: 1, exams: ['sat'], sub: 'linear or exponential', facets: F,
      q: '<p>A quantity increases by the same <b>percentage</b> every month. Which kind of model fits it best?</p>',
      options: ['Exponential growth', 'Linear growth', 'Exponential decay', 'Linear decay'], answer: 0,
      sol: '<p>The same percentage each time means the same multiplier each time: exponential. The same <i>amount</i> each time would be linear.</p>' },
    { id: 'sat-ex-002', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'equivalent form', facets: F,
      q: '<p>The value of a machine is modelled by <i>V</i>(<i>t</i>) = 9,000(0.81)<sup><i>t</i></sup>, where <i>t</i> is in years. Which equivalent model shows the percent change every half year?</p>',
      options: ['<i>V</i>(<i>t</i>) = 9,000(0.9)<sup>2<i>t</i></sup>', '<i>V</i>(<i>t</i>) = 9,000(0.405)<sup>2<i>t</i></sup>', '<i>V</i>(<i>t</i>) = 9,000(0.9)<sup><i>t</i>/2</sup>', '<i>V</i>(<i>t</i>) = 4,500(0.81)<sup>2<i>t</i></sup>'], answer: 0,
      sol: '<p>0.9<sup>2</sup> = 0.81, so (0.9)<sup>2<i>t</i></sup> = (0.81)<sup><i>t</i></sup>. With 2<i>t</i> half-years, the base 0.9 shows a 10% drop every half year. Halving the base (0.405) is a common wrong move.</p>' },
    { id: 'sat-ex-003', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: 'interpret', facets: F,
      q: '<p>The value, in dollars, of a savings account <i>t</i> years after it is opened is given by <i>V</i>(<i>t</i>) = 500(1.04)<sup><i>t</i></sup>. Which statement is the best interpretation of 1.04?</p>',
      options: ['The account grows by &#36;1.04 each year', 'The account was opened with &#36;1.04', 'The account grows by 4% each year', 'The account grows by 104% each year'], answer: 2,
      sol: '<p>The base of an exponential model is the yearly multiplier. 1.04 = 1 + 0.04, so the value is multiplied by 1.04 each year, which is a <b>4% increase</b>. A fixed &#36;1.04 per year would be a linear model, and 500 is the opening amount.</p>' },
    { id: 'sat-ex-004', type: 'nat', marks: 1, level: 2, exams: ['sat'], sub: 'doubling', facets: F,
      q: '<p>A colony of bacteria has 1,200 cells and doubles in number every 3 hours. How many cells will there be after 9 hours?</p>', answer: 9600, tol: 0, calc: () => 1200 * 2 ** (9 / 3),
      sol: '<p>9 hours is 3 doubling periods, so the count is multiplied by 2<sup>3</sup> = 8: 1,200 × 8 = <b>9,600</b>. Doubling only once or multiplying by 9 would be wrong.</p>',
      trap: 'Multiplying by 2 only once or by 9/3 = 3.' },
    { id: 'sat-ex-005', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'half-life', facets: F,
      q: '<p>A sample of a radioactive isotope has a mass of 80 grams. The isotope has a half-life of 6 days. Which function gives the mass, in grams, of the isotope remaining after <i>t</i> days?</p>',
      options: ['80(1/2)<sup>6<i>t</i></sup>', '80(1/2)<sup><i>t</i>/6</sup>', '80(1/6)<sup><i>t</i></sup>', '40(1/2)<sup><i>t</i>/6</sup>'], answer: 1,
      sol: '<p>The mass halves once every 6 days, so the number of halvings is <i>t</i>/6 and the mass is 80(1/2)<sup><i>t</i>/6</sup>. Check <i>t</i> = 6: 80 × 1/2 = 40. The second option halves 6 times a day; the third divides by 6 each day; the fourth starts with 40 g instead of 80 g.</p>' },
    { id: 'sat-ex-006', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'compound growth', facets: F,
      q: '<p>A deposit of &#36;2,000 earns 5% interest compounded annually. If no money is added or withdrawn, what is the balance, in dollars, after 3 years? (Round to the nearest cent if necessary.)</p>', answer: 2315.25, tol: 0.01, calc: () => 2000 * 1.05 ** 3,
      sol: '<p>Balance = 2,000(1.05)<sup>3</sup> = 2,000 × 1.157625 = <b>2,315.25</b>. Simple interest (2,000 + 3 × 100 = 2,300) would ignore interest earned on interest.</p>',
      trap: 'Using simple interest and getting 2,300.' },
    { id: 'sat-ex-007', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: 'build a model', facets: F,
      q: '<p>A culture contains 600 bacteria at the start of an experiment. After 2 hours it contains 1,350 bacteria. If the culture grows by the same factor each hour, which equation models the number of bacteria after <i>h</i> hours?</p>',
      options: ['<i>N</i> = 600(2.25)<sup><i>h</i></sup>', '<i>N</i> = 600(1.125)<sup><i>h</i></sup>', '<i>N</i> = 600 + 375<i>h</i>', '<i>N</i> = 600(1.5)<sup><i>h</i></sup>'], answer: 3,
      sol: '<p>Over 2 hours the count is multiplied by 1,350/600 = 2.25. That is the factor for two hours, so the hourly factor <i>b</i> satisfies <i>b</i><sup>2</sup> = 2.25, giving <i>b</i> = 1.5. The model is <b><i>N</i> = 600(1.5)<sup><i>h</i></sup></b>. Using 2.25 as the hourly factor would give 3,037.5 after 2 hours; 1.125 halves the factor; and the linear option does not grow by a constant factor.</p>',
      trap: 'Using the two-hour factor as the one-hour factor.' },
    { id: 'sat-ex-008', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: 'find a value', facets: F,
      q: '<p>The function <i>f</i> is defined by <i>f</i>(<i>x</i>) = <i>a</i> · <i>b</i><sup><i>x</i></sup>, where <i>a</i> and <i>b</i> are positive constants. The graph of <i>y</i> = <i>f</i>(<i>x</i>) passes through (0, 6) and (2, 54). What is the value of <i>f</i>(3)?</p>', answer: 162, tol: 0, calc: () => 6 * 3 ** 3,
      sol: '<p><i>f</i>(0) = <i>a</i> = 6. Then 6<i>b</i><sup>2</sup> = 54, so <i>b</i><sup>2</sup> = 9 and <i>b</i> = 3 (positive). So <i>f</i>(3) = 6 × 27 = <b>162</b>.</p>',
      trap: 'Using b = 9 (the factor for two steps).' },
    { id: 'sat-ex-009', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: 'equivalent form', facets: F,
      q: '<p>The number of mice on an island is modelled by <i>P</i>(<i>t</i>) = 200(2)<sup><i>t</i>/5</sup>, where <i>t</i> is the number of months. Which of the following is equivalent to <i>P</i>(<i>t</i>)?</p>',
      options: ['200(2<sup>1/5</sup>)<sup><i>t</i></sup>', '200(2<sup>5</sup>)<sup><i>t</i></sup>', '200(2/5)<sup><i>t</i></sup>', '200(10)<sup><i>t</i></sup>'], answer: 0,
      sol: '<p>By the power rule, 2<sup><i>t</i>/5</sup> = (2<sup>1/5</sup>)<sup><i>t</i></sup>. So <i>P</i>(<i>t</i>) = <b>200(2<sup>1/5</sup>)<sup><i>t</i></sup></b>, where 2<sup>1/5</sup> ≈ 1.149 is the monthly growth factor. The other bases (2<sup>5</sup> = 32, 2/5, 10) are not equal to 2<sup>1/5</sup>.</p>' },
    { id: 'sat-ex-010', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: 'yearly rate', facets: F,
      q: '<p>The population of a town is modelled by <i>P</i>(<i>t</i>) = 500(3)<sup><i>t</i>/6</sup>, where <i>t</i> is the number of years. Which of the following is closest to the percent by which the population grows each year?</p>',
      options: ['50%', '200%', '20%', '33%'], answer: 2,
      sol: '<p>Rewrite using one year as the unit: 3<sup><i>t</i>/6</sup> = (3<sup>1/6</sup>)<sup><i>t</i></sup>. Since 3<sup>1/6</sup> ≈ 1.2009, the population is multiplied by about 1.20 each year, a growth of about <b>20%</b>. The population triples every 6 years (that is 200% growth per 6 years), not every year, and dividing 3 by 6 or 200% by 6 does not work for compound growth.</p>',
      trap: 'Dividing the growth by 6 as if it were linear.' },
    { id: 'sat-ex-011', type: 'mcq', marks: 1, level: 2, exams: ['sat'], sub: "build a model", facets: F,
      q: "<p>A video is posted with 50 views on the first day, and the number of views triples every day after that. Which function gives the number of views, <i>v</i>, <i>d</i> days after the first day?</p>",
      options: ["<i>v</i> = 50 + 3<i>d</i>","<i>v</i> = 50(3)<sup><i>d</i></sup>","<i>v</i> = 3(50)<sup><i>d</i></sup>","<i>v</i> = 50(1.3)<sup><i>d</i></sup>"], answer: 1,
      sol: "<p>Tripling each day means multiplying by 3 each day, so the model is exponential with starting value 50 and growth factor 3: <i>v</i> = 50(3)<sup><i>d</i></sup>. The linear model 50 + 3<i>d</i> adds 3 views a day. The option 3(50)<sup><i>d</i></sup> has the starting value and factor swapped. A growth factor of 1.3 is a 30% increase, not tripling.</p>",
      trap: "Using 1.3 or adding 3 when the quantity triples." },
    { id: 'sat-ex-012', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "from a table", facets: F,
      q: "<p>The table shows values of an exponential function <i>f</i>: <i>f</i>(0) = 80, <i>f</i>(1) = 96, <i>f</i>(2) = 115.2. Which equation defines <i>f</i>?</p>",
      options: ["<i>f</i>(<i>x</i>) = 80 + 16<i>x</i>","<i>f</i>(<i>x</i>) = 80(16)<sup><i>x</i></sup>","<i>f</i>(<i>x</i>) = 96(1.2)<sup><i>x</i></sup>","<i>f</i>(<i>x</i>) = 80(1.2)<sup><i>x</i></sup>"], answer: 3,
      sol: "<p>The starting value is <i>f</i>(0) = 80. The ratio of consecutive values is 96/80 = 1.2 and 115.2/96 = 1.2, so the growth factor is 1.2: <i>f</i>(<i>x</i>) = 80(1.2)<sup><i>x</i></sup>. A linear function 80 + 16<i>x</i> would give 112 at <i>x</i> = 2, not 115.2. The option 96(1.2)<sup><i>x</i></sup> starts at 96 when <i>x</i> = 0.</p>",
      trap: "Using the difference 16 (linear) instead of the ratio 1.2." },
    { id: 'sat-ex-013', type: 'mcq', marks: 1, level: 3, exams: ['sat'], sub: "compound interest", facets: F,
      q: "<p>An investor deposits &#36;5,000 in an account that pays 4% annual interest compounded quarterly. If no money is added or withdrawn, which expression gives the balance, in dollars, after 3 years?</p>",
      options: ["5,000(1.04)<sup>12</sup>","5,000(1.01)<sup>12</sup>","5,000(1.01)<sup>3</sup>","5,000(1.04)<sup>3</sup>"], answer: 1,
      sol: "<p>Quarterly compounding means 4 periods a year, each earning 4%/4 = 1%. In 3 years there are 3 × 4 = 12 periods, so the balance is 5,000(1.01)<sup>12</sup>. The option with 1.04 and exponent 12 charges the full 4% every quarter; the option with exponent 3 and 1.04 would be annual compounding; and 1.01 with exponent 3 uses the quarterly rate for only three periods.</p>",
      trap: "Mixing the annual rate with the number of quarters." },
    { id: 'sat-ex-014', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "non-whole exponent", facets: F,
      q: "<p>A medicine leaves the body so that 18% of the amount in the bloodstream is eliminated every hour. A patient has 300 milligrams in the bloodstream at the start. Which expression gives the amount, in milligrams, remaining after 90 minutes?</p>",
      options: ["300(0.82)<sup>90</sup>","300(0.18)<sup>1.5</sup>","300(0.82)<sup>1.5</sup>","300(1 − 0.18 × 1.5)"], answer: 2,
      sol: "<p>Each hour the amount is multiplied by 1 − 0.18 = 0.82. Ninety minutes is 1.5 hours, so the amount is 300(0.82)<sup>1.5</sup> milligrams. Using 90 as the exponent would apply the hourly factor 90 times (the factor is per hour, not per minute). The factor 0.18 is the amount eliminated, not the amount remaining. The last option treats the decay as linear, which it is not.</p>",
      trap: "Using minutes as the exponent for an hourly factor." },
    { id: 'sat-ex-015', type: 'mcq', marks: 1, level: 4, exams: ['sat'], sub: "two points", facets: F,
      q: "<p>The exponential function <i>f</i>(<i>x</i>) = <i>ab</i><sup><i>x</i></sup>, where <i>a</i> and <i>b</i> are positive constants, satisfies <i>f</i>(2) = 18 and <i>f</i>(5) = 486. What is the value of <i>f</i>(4)?</p>",
      options: ["54","243","324","162"], answer: 3,
      sol: "<p>Divide the two values: <i>f</i>(5)/<i>f</i>(2) = <i>b</i>³ = 486/18 = 27, so <i>b</i> = 3. Then 18 = <i>a</i>(3)² gives <i>a</i> = 2. So <i>f</i>(4) = 2(3)⁴ = 2(81) = <b>162</b>. Quicker: <i>f</i>(4) = <i>f</i>(5)/<i>b</i> = 486/3 = 162. The option 54 is <i>f</i>(3).</p>",
      trap: "Reading the ratio over three steps (27) as the growth factor." },
    { id: 'sat-ex-016', type: 'mcq', marks: 1, level: 5, exams: ['sat'], sub: "exponential equation", facets: F,
      q: "<p>3<sup>2<i>x</i></sup> − 4(3<sup><i>x</i></sup>) − 45 = 0</p><p>What is the solution to the equation above?</p>",
      options: ["2","9","−5","3"], answer: 0,
      sol: "<p>Let <i>u</i> = 3<sup><i>x</i></sup>. Since 3<sup>2<i>x</i></sup> = (3<sup><i>x</i></sup>)², the equation becomes <i>u</i>² − 4<i>u</i> − 45 = 0, which factors as (<i>u</i> − 9)(<i>u</i> + 5) = 0. So <i>u</i> = 9 or <i>u</i> = −5. A power of 3 is always positive, so only <i>u</i> = 9 works: 3<sup><i>x</i></sup> = 9, giving <i>x</i> = <b>2</b>. The value 9 is <i>u</i>, not <i>x</i>, and −5 is rejected because 3<sup><i>x</i></sup> cannot be negative.</p>",
      trap: "Stopping at <i>u</i> = 9, or keeping the impossible <i>u</i> = −5." },
    { id: 'sat-ex-017', type: 'nat', marks: 1, level: 3, exams: ['sat'], sub: "half-life", facets: F,
      q: "<p>A 640-milligram sample of a substance has a half-life of 10 days, meaning its mass halves every 10 days. How many milligrams of the substance remain after 30 days?</p>", answer: 80, tol: 0, calc: ()=>640/2**3,
      sol: "<p>Thirty days is 3 half-lives. The mass is halved three times: 640 → 320 → 160 → <b>80</b>. As a function, <i>m</i> = 640(1/2)<sup><i>t</i>/10</sup>, and at <i>t</i> = 30 this is 640/8 = 80.</p>",
      trap: "Dividing by 3 (or halving only once)." },
    { id: 'sat-ex-018', type: 'nat', marks: 1, level: 4, exams: ['sat'], sub: "first year to exceed", facets: F,
      q: "<p>The population of a town is 25,000 and grows by 8% each year. In what year after today will the population first be greater than 40,000? Give the number of whole years from today.</p>", answer: 7, tol: 0, calc: ()=>{let n=0,p=25000;while(p<=40000){p*=1.08;n++;}return n;},
      sol: "<p>After <i>n</i> years the population is 25,000(1.08)<sup><i>n</i></sup>. We need 1.08<sup><i>n</i></sup> > 40,000/25,000 = 1.6. Try values: 1.08⁶ ≈ 1.587 (population about 39,672, not yet above 40,000) and 1.08⁷ ≈ 1.714 (about 42,845). So the first whole number of years is <b>7</b>.</p>",
      trap: "Adding 8% of 25,000 each year (simple growth), which would give 8 years." },
    { id: 'sat-ex-019', type: 'nat', marks: 1, level: 5, exams: ['sat'], sub: "find the starting value", facets: F,
      q: "<p>An exponential function <i>f</i>(<i>x</i>) = <i>ab</i><sup><i>x</i></sup> has <i>f</i>(2) = 36 and <i>f</i>(4) = 16, and <i>b</i> is positive. What is the value of <i>f</i>(0)?</p>", answer: 81, tol: 0, calc: ()=>36/((4/9)**0.5)**2,
      sol: "<p>The ratio <i>f</i>(4)/<i>f</i>(2) = <i>b</i>² = 16/36 = 4/9, so <i>b</i> = 2/3 (positive). Then 36 = <i>a</i>(2/3)² = <i>a</i>(4/9), so <i>a</i> = 36 × 9/4 = 81. Since <i>f</i>(0) = <i>a</i>, the answer is <b>81</b>. Check: 81(2/3)² = 36 and 81(2/3)⁴ = 16.</p>",
      trap: "Taking <i>b</i>² = 4/9 as <i>b</i> itself." },
  ],
};
