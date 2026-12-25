// Chart for src/blog/guides/craft-pricing-calculator.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/craft-pricing-calculator-guide.mjs
import { craftPrice, hourlyAt } from '../../src/lib/everyday/craft-pricing-calculator.ts';
import { range, writeChart } from './list-r.mjs';
const C = { materials: [{ name: 'Leather', price: 48, pack: 12, used: 1.5 }, { name: 'Thread', price: 9, pack: 100, used: 4 }, { name: 'Snap', price: 6, pack: 20, used: 1 }], minutes: 50, hourly: 20, packaging: 0.9, overheadPct: 15, profitPct: 25, feePct: 8, feeFixed: 0.3, wholesalePct: 50 };
const r = craftPrice(C); console.log(r, hourlyAt(25, C), hourlyAt(30, C), craftPrice({ ...C, minutes: 40 }).price);
const X = range(12, 48, 2), y = X.map((p) => hourlyAt(p, C)); console.log(X, y.map((v) => v.toFixed(2)));
writeChart('craft-pricing-calculator', 'hourly', { title: 'What a price really pays you per hour', xLabel: 'Price of the wallet ($)', yLabel: 'Pay per hour ($)', xDomain: [12, 48], yDomain: [-5, 45], series: [{ name: 'What you earn', x: X, y }, { name: 'The $20 you wanted', x: [12, 48], y: [20, 20], dash: '5 4' }], desc: `Pay per hour rises in a straight line from ${y[0].toFixed(2)} at a price of 12 to ${y.at(-1).toFixed(2)} at 48.` }, 'hourlyAt() in src/lib/everyday/craft-pricing-calculator.ts for the wallet in this guide.');
