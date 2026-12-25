// Figure for src/blog/guides/uk-isa-calculator.md, from src/lib/everyday/uk-isa-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/uk-isa-calculator-guide.mjs
import fs from 'node:fs';
import { simulate } from '../../src/lib/everyday/uk-isa-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/uk-isa-calculator.md', import.meta.url);
const base = { cashStart: 0, stocksStart: 0, lisaStart: 0, cashYear: 0, stocksYear: 0, lisaYear: 0, cashRate: 4, stocksRate: 5, lisaRate: 5, years: 20, age: 25, charge: 25 };
const Y = Array.from({ length: 20 }, (_, i) => i + 1);
const lisa = simulate({ ...base, lisaYear: 4000 }), lisaEarly = lisa.rows.map((r) => Math.round(r.lisa * 0.75));
const stocks = simulate({ ...base, stocksYear: 4000 }), cash = simulate({ ...base, cashYear: 4000 });
const k = (rows, f) => rows.map((r) => Math.round(r[f] / 1000));
console.log(lisa.total, lisa.bonus, lisaEarly[19], stocks.total, cash.total, lisa.warnings);
const fig = chart({
  title: '4,000 a year for 20 years', xLabel: 'Years', yLabel: 'Pot (thousands)',
  series: [
    { name: 'Lifetime ISA at 5%', kind: 'line', x: Y, y: k(lisa.rows, 'lisa') },
    { name: 'Lifetime ISA after 25% charge', kind: 'line', x: Y, y: lisaEarly.map((v) => Math.round(v / 1000)), dash: true },
    { name: 'Stocks and shares ISA at 5%', kind: 'line', x: Y, y: k(stocks.rows, 'stocks') },
    { name: 'Cash ISA at 4%', kind: 'line', x: Y, y: k(cash.rows, 'cash') },
  ],
  xDomain: [1, 20], yDomain: [0, 190], yFmt: (t) => t + 'k', height: 290,
  desc: `After 20 years: Lifetime ISA ${Math.round(lisa.total)}, the same after the 25% charge ${lisaEarly[19]}, stocks and shares ${Math.round(stocks.total)}, cash ${Math.round(cash.total)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pots', figure(fig, 'From simulate() in the UK ISA calculator: the same 4,000 a year paid monthly, starting at 25. The 25% bonus lifts the Lifetime ISA above the same money in stocks at the same 5%, but an early withdrawal charge pulls it down to 126,814 (below the stocks pot, still above cash here). Growth rates are assumptions, not forecasts.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
