// Figures for src/blog/discoveries/india-hfss-food-gst-28-and-40-percent-shelf-prices-rise-8-5-to-25-percent.md,
// made with the maths of the GST calculator India (#T1111, src/lib/india/gst.ts): gstLine() takes GST out of a
// GST-inclusive price and adds it back at another rate, exactly as the tool does with "Take GST out" then "Add GST".
// Run: node scripts/blog-figures/india-hfss-food-gst-28-and-40-percent-shelf-prices-rise-8-5-to-25-percent.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { gstLine } from '../../src/lib/india/gst.ts';

const ART = new URL('../../src/blog/discoveries/india-hfss-food-gst-28-and-40-percent-shelf-prices-rise-8-5-to-25-percent.md', import.meta.url);

// From the paper's running text: Roche et al. (2026), PLoS Med 23(1): e1004572, doi:10.1371/journal.pmed.1004572 (CC BY 4.0).
// Most HFSS items taxed at 12 % or 18 % at baseline; scenario 1 raises GST on HFSS items to 28 %, scenario 2 adds a
// 12 % top-up (40 %); "a 10- to 28-percentage-point increase, which represents a significant 43% to 122% relative
// rise in rates"; 100 % pass-through; own-price elasticity of packaged processed foods -0.92.
const BASE = [12, 18], NEW = [28, 40], E = -0.92, SHELF = 1000;
const r2 = (v) => Math.round(v * 100) / 100;
// Shelf price after the change, with the tool: take the old GST out of a 1,000 shelf price, add the new GST.
const after = (o, n) => gstLine(gstLine(SHELF, o, 'remove').base, n, 'add').total;
const pairs = [];
for (const o of [5, 12, 18, 28]) for (const n of NEW) if (n > o) {
  const ex = after(o, n);
  pairs.push({ o, n, pp: n - o, relRate: r2((n / o - 1) * 100), exOld: gstLine(SHELF, o, 'remove').base, shelf: ex, price: r2((ex / SHELF - 1) * 100),
    exact: r2(((1 + n / 100) / (1 + o / 100) - 1) * 100),
    buyConst: r2((Math.pow(1 + ((1 + n / 100) / (1 + o / 100) - 1), E) - 1) * 100), // our assumption: constant elasticity
    buyLin: r2(E * ((1 + n / 100) / (1 + o / 100) - 1) * 100) });                    // straight-line reading of the elasticity
}
// Scenario 2's top-up: 28 % GST plus 12 % on the same taxable value against one 40 % line.
const topUp = { split: r2(gstLine(SHELF, 28, 'add').gst + gstLine(SHELF, 12, 'add').gst), single: gstLine(SHELF, 40, 'add').gst };
const paperPairs = pairs.filter((p) => BASE.includes(p.o));
const relRange = [Math.min(...paperPairs.map((p) => p.relRate)), Math.max(...paperPairs.map((p) => p.relRate))];
const priceRange = [Math.min(...paperPairs.map((p) => p.price)), Math.max(...paperPairs.map((p) => p.price))];
console.log(JSON.stringify({ pairs, topUp, relRange, priceRange }, null, 1));

// Figure 1: shelf-price rise against the new GST rate, for items starting at 5, 12 and 18 %.
const xs = Array.from({ length: 41 }, (_, i) => i + 5);
const rise = (o) => xs.map((n) => (n < o ? NaN : r2((gstLine(gstLine(SHELF, o, 'remove').base, n, 'add').total / SHELF - 1) * 100)));
const fig1 = chart({
  title: 'Shelf-price rise when GST on a food goes up',
  xLabel: 'New GST rate (%)', yLabel: 'Shelf price rise (%)',
  series: [
    { name: 'From 12 %', x: xs, y: rise(12), kind: 'line' },
    { name: 'From 18 %', x: xs, y: rise(18), kind: 'line' },
    { name: 'From 5 % (what-if)', x: xs, y: rise(5), kind: 'line', colour: 'var(--muted)', dash: '5 4' },
  ],
  xDomain: [5, 45], yDomain: [0, 40], xTicks: [5, 12, 18, 28, 40, 45], xFmt: (t) => String(t),
  vlines: [{ x: 28, text: 'scenario 1' }, { x: 40, text: 'scenario 2', left: true }],
  desc: 'With full pass-through, moving from 18 % to 28 % raises the shelf price 8.5 %, 12 % to 28 % 14.3 %, 18 % to 40 % 18.6 % and 12 % to 40 % 25 %. From 5 %, 40 % would add a third.',
});
// Figure 2: the relative rise in the tax rate against the rise in the shelf price, pair by pair.
const lab = pairs.filter((p) => p.o !== 5);
const idx = lab.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Rise in the tax rate is not the rise in the price',
  xLabel: '1: 12→28  2: 12→40  3: 18→28  4: 18→40  5: 28→40', yLabel: 'Rise (%)',
  series: [
    { name: 'Relative rise in the GST rate', x: idx, y: lab.map((p) => p.relRate), kind: 'dots', size: 5, colour: 'var(--ink)' },
    { name: 'Rise in the shelf price', x: idx, y: lab.map((p) => p.price), kind: 'dots', size: 5 },
  ],
  xDomain: [0.5, 5.5], yDomain: [0, 250], xTicks: idx, xFmt: (t) => String(t),
  hlines: [{ y: 43, text: 'paper: 43 %' }, { y: 122, text: 'paper: 122 %' }],
  desc: 'Relative rises in the GST rate are 133, 233, 56, 122 and 43 % for the five moves; the shelf price rises 14.3, 25, 8.5, 18.6 and 9.4 %. The paper\'s 43 to 122 % range matches the moves 28 to 40 and 18 to 40.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rise', figure(fig1, 'Figure 1. How much a GST-inclusive shelf price rises when the GST rate goes up and the whole tax is passed on, worked out with the GST calculator’s own maths (take the old GST out of a ₹1,000 price, add the new rate). Dashed: an item starting at 5 %, a what-if, not one of the paper’s scenarios.'));
md = inject(md, 'pairs', figure(fig2, 'Figure 2. For each move between GST rates, the relative rise in the tax rate (black) and the rise in the shelf price with full pass-through (colour). Dashed lines: the two ends of the range printed in the paper.'));
fs.writeFileSync(ART, md);
