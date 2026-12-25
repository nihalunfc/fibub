// Figure for src/blog/guides/bnpl-calculator.md. The BNPL calculator's maths lives only inside
// src/tools/bnpl-calculator/Tool.astro, so `irr` and the body of `calc` are copied here line for line
// (DOM reads and writes removed, inputs passed as an object).
// Run: node scripts/blog-figures/bnpl-calculator-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/bnpl-calculator.md', import.meta.url);
const irr = (price, flows) => {
  const pv = (x) => flows.reduce((a, [d, c]) => a + c * Math.exp(-x * d / 365), 0);
  if (pv(0) <= price + 0.005) return 0;
  if (pv(60) >= price) return null;
  let lo = 0, hi = 60;
  for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (pv(mid) > price) lo = mid; else hi = mid; }
  return Math.exp((lo + hi) / 2) - 1;
};
function bnpl({ price, dp, n, gap, apr = 0, uf = 0, fi = 0, late = 0, lf = 7, card = 24.99 }) {
  const down = price * dp / 100, F = price - down;
  const i = apr / 100 * gap / 365;
  let A = n === 0 ? 0 : i > 0 ? F * i / (1 - Math.pow(1 + i, -n)) : F / n;
  const flows = [];
  const cf0 = down + uf;
  if (cf0 > 0) flows.push([0, cf0]);
  for (let k = 1; k <= n; k++) flows.push([gap * k, A + fi]);
  const lateTotal = late * lf;
  if (lateTotal > 0) flows.push([gap * Math.max(n, 1) + 7, lateTotal]);
  const total = flows.reduce((a, [, c]) => a + c, 0), cost = total - price;
  const r = irr(price, flows);
  const principal = [[0, down], ...Array.from({ length: n }, (_, k) => [gap * (k + 1), F / n])];
  let bal = price, prev = 0, cardInt = 0;
  for (const [d, p] of principal) { cardInt += bal * card / 100 * (d - prev) / 365; prev = d; bal -= p; }
  return { A, total, cost, apr: r, cardInt, flows };
}

const ex = [
  ['480 phone, pay in 4', { price: 480, dp: 25, n: 3, gap: 14 }],
  ['480 phone, one 10 late fee', { price: 480, dp: 25, n: 3, gap: 14, late: 1, lf: 10 }],
  ['900 sofa, 12 months at 15%', { price: 900, dp: 0, n: 12, gap: 30, apr: 15 }],
  ['900 sofa, 0% plus 3 a month', { price: 900, dp: 0, n: 12, gap: 30, fi: 3 }],
  ['900 sofa, 25 upfront fee', { price: 900, dp: 0, n: 12, gap: 30, uf: 25 }],
];
for (const [name, o] of ex) { const r = bnpl(o); console.log(name, { A: r.A.toFixed(2), total: r.total.toFixed(2), cost: r.cost.toFixed(2), apr: (r.apr * 100).toFixed(1) + '%', card: r.cardInt.toFixed(2) }); }

const fees = Array.from({ length: 20 }, (_, i) => (i + 1) / 2); // upfront fee, 0.5 % to 10 % of the price
const plans = [['Pay in 4 (6 weeks)', 25, 3, 14], ['6 monthly payments', 0, 6, 30], ['12 monthly payments', 0, 12, 30]];
const series = plans.map(([name, dp, n, gap], i) => ({ name, kind: 'line', x: fees, y: fees.map((f) => Math.log10(100 * bnpl({ price: 200, dp, n, gap, uf: 2 * f }).apr)), dash: i === 1 ? '5 4' : undefined }));
const at5 = plans.map(([, dp, n, gap]) => (100 * bnpl({ price: 200, dp, n, gap, uf: 10 }).apr).toFixed(1));
console.log('5 % fee APRs:', at5);
const ticks = [1, 2, 5, 10, 20, 50, 100, 200, 500];
const svg = chart({
  title: 'One upfront fee as a yearly rate', xLabel: 'Upfront fee (% of the price)', yLabel: 'Effective APR (%, log scale)',
  series, xDomain: [0.5, 10], yDomain: [Math.log10(0.8), Math.log10(700)], yTicks: ticks.map(Math.log10), yFmt: (t) => String(Math.round(10 ** t)), height: 290,
  desc: `A fee of 5% of the price is an effective APR of ${at5[0]}% on pay in 4, ${at5[1]}% over 6 months and ${at5[2]}% over 12 months.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'apr', figure(svg, 'Effective APR of an otherwise interest-free plan with one upfront fee, for fees from 0.5% to 10% of the price, on a log scale. Worked out with the calculator\'s own IRR code. The shorter the plan, the larger the same fee is as a yearly rate.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
