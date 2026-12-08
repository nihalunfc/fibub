// Figures for src/blog/discoveries/murabaha-car-25000-for-30000-flat-4-percent-is-6-4-percent-effective.md,
// made with the maths of the Simple interest calculator (#T1110, src/lib/money3/simple.ts) and the EMI calculator
// (#T1107, src/lib/money3/emi.ts).
// Run: node scripts/blog-figures/murabaha-car-25000-for-30000-flat-4-percent-is-6-4-percent-effective.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { solve, interest, compound } from '../../src/lib/money3/simple.ts';
import { emi } from '../../src/lib/money3/emi.ts';

const ART = new URL('../../src/blog/discoveries/murabaha-car-25000-for-30000-flat-4-percent-is-6-4-percent-effective.md', import.meta.url);

// From the paper's running text (Section 9): Moosa (2023), J. Risk Financial Manag. 16: 335, doi:10.3390/jrfm16070335
// (CC BY 4.0). The bank buys a car for 25,000 and sells it for 30,000, paid in five yearly instalments of 6,000;
// the paper gives the effective profit rate as 6.4 %.
const COST = 25000, PRICE = 30000, N = 5, PAY = 6000, PAPER_RATE = 6.4;
const r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 1e4) / 1e4;

// 1. The markup as a flat (simple-interest) rate: the Simple interest calculator in "find the rate" mode.
const flat = solve('rate', { P: COST, R: NaN, Y: N, I: PRICE - COST }).k.R;
// 2. The effective rate: the yearly rate at which the five payments are worth the cost today. Each payment is
//    discounted with the tool's compound(): 1 grown for t years at R % once a year.
const pv = (R) => Array.from({ length: N }, (_, i) => PAY / compound(1, R, i + 1, 1)).reduce((a, b) => a + b, 0);
let lo = 0, hi = 50; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pv(m) > COST) lo = m; else hi = m; }
const eff = lo;
// 3. Profit recognised each year. Effective-rate method: one year's simple interest on what is still owed.
//    Straight line: the same share of the 5,000 every year.
let bal = COST; const yearly = [];
for (let y = 1; y <= N; y++) { const p = interest(bal, eff, 1); bal = bal + p - PAY; yearly.push({ year: y, effective: r2(p), straight: (PRICE - COST) / N, owedAfter: r2(Math.max(0, bal)) }); }
// At the paper's rounded 6.4 % the five payments do not quite clear the cost:
let bal64 = COST; for (let y = 1; y <= N; y++) bal64 = bal64 + interest(bal64, PAPER_RATE, 1) - PAY;
// 4. The same 5,000 markup paid monthly (60 x 500): the EMI calculator's formula backwards, and its effective rate.
const monthly = (() => { let a = 0, b = 50; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (emi(COST, m, 60) > 500) b = m; else a = m; } return a; })();
const monthlyAer = compound(100, monthly, 1, 12) - 100;
// 5. Flat rate against effective rate for other terms, yearly and monthly payments, at the same 4 % flat.
const effYearly = (years, f) => { const pay = (COST + interest(COST, f, years)) / years; const p = (R) => Array.from({ length: years }, (_, i) => pay / compound(1, R, i + 1, 1)).reduce((a, b) => a + b, 0); let a = 0, b = 100; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (p(m) > COST) a = m; else b = m; } return a; };
const effMonthly = (years, f) => { const n = years * 12, pay = (COST + interest(COST, f, years)) / n; let a = 0, b = 100; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (emi(COST, m, n) > pay) b = m; else a = m; } return compound(100, a, 1, 12) - 100; };
const terms = [1, 2, 3, 5, 7, 10];
const table = terms.map((t) => ({ years: t, yearlyEff: r2(effYearly(t, 4)), monthlyAer: r2(effMonthly(t, 4)), rule: r2((2 * t) / (t + 1) * 4) }));
const out = { flat, flatCompoundYearly: r2(compound(COST, flat, N, 1) - COST), eff: r4(eff), pv64: r2(pv(PAPER_RATE)), left64: r2(bal64), yearly, year1Share: r2(yearly[0].effective / 5000 * 100), monthly: r4(monthly), monthlyAer: r4(monthlyAer), table };
console.log(JSON.stringify(out, null, 1));

// Figure 1: profit recognised each year, effective-rate method against straight line.
const ys = yearly.map((y) => y.year);
const fig1 = chart({
  title: 'Profit recognised each year on the 5,000 markup',
  xLabel: 'Year of the contract', yLabel: 'Profit (currency units)',
  series: [
    { name: 'Effective-rate method (6.40 %)', x: ys, y: yearly.map((y) => y.effective), kind: 'line' },
    { name: 'Straight line', x: ys, y: yearly.map((y) => y.straight), kind: 'line', dash: '5 4' },
    { name: '', x: ys, y: yearly.map((y) => y.effective), kind: 'dots', size: 3.4, noLegend: true },
  ],
  xDomain: [0.8, 5.2], yDomain: [0, 1800], xTicks: ys, xFmt: (t) => String(t),
  desc: `Under the effective-rate method the profit falls from ${yearly[0].effective} in year 1 to ${yearly[4].effective} in year 5; the straight-line method books 1,000 every year. Both add up to 5,000.`,
});
// Figure 2: effective yearly rate of a 4 % flat markup by term.
const tt = Array.from({ length: 10 }, (_, i) => i + 1);
const fig2 = chart({
  title: 'What a 4 % flat markup costs as an effective rate',
  xLabel: 'Term (years)', yLabel: 'Effective rate (% a year)',
  series: [
    { name: 'Monthly payments (AER)', x: tt, y: tt.map((t) => r2(effMonthly(t, 4))), kind: 'line' },
    { name: 'Yearly payments', x: tt, y: tt.map((t) => r2(effYearly(t, 4))), kind: 'line', dash: '5 4' },
    { name: 'Flat rate', x: tt, y: tt.map(() => 4), kind: 'line', colour: 'var(--muted)' },
  ],
  xDomain: [1, 10], yDomain: [0, 9], xTicks: tt, xFmt: (t) => String(t),
  desc: 'A 4 % flat markup is a 4 % effective rate only for a one-year contract paid at the end. Paid yearly, the effective rate rises from 4 % at one year to 6.40 % at five and 6.64 % at ten. Paid monthly, it stays between 7.34 and 7.77 % for every term from 1 to 10 years, 7.68 % at five.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'profit', figure(fig1, 'Figure 1. Profit booked each year on the paper’s car contract: one year’s simple interest at the effective rate on what is still owed (solid), worked out with the Simple interest calculator’s formula, against an equal 1,000 a year (dashed).'));
md = inject(md, 'terms', figure(fig2, 'Figure 2. The effective yearly rate of a markup of 4 % of the cost per year, for terms of 1 to 10 years, paid in equal yearly instalments (dashed) or equal monthly instalments (solid, as an effective annual rate). Same 25,000 cost throughout.'));
fs.writeFileSync(ART, md);
