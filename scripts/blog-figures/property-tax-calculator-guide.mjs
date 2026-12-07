// Figure for src/blog/guides/property-tax-calculator.md, made with the Property tax calculator's own maths
// (src/lib/money/property-tax.ts: propertyTax). Run: node scripts/blog-figures/property-tax-calculator-guide.mjs
import fs from 'node:fs';
import { propertyTax } from '../../src/lib/money/property-tax.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/property-tax-calculator.md', import.meta.url);
const base = { ratio: 100, rate: 1.2, kind: 'pct', fees: 0, insurance: 0, growth: 0, years: 0 };
// Our worked example: 320,000 home, 60% assessed, 28 mills, 25,000 exemption, 240 fees, 1,500 insurance, 3% a year.
const ex = propertyTax({ value: 320000, ratio: 60, rate: 28, kind: 'mills', exempt: 25000, fees: 240, insurance: 1500, growth: 3, years: 5 });
console.log(JSON.stringify(ex));
const values = Array.from({ length: 37 }, (_, i) => 100000 + i * 25000); // 100k to 1m
const eff = (exempt) => values.map((v) => +(100 * propertyTax({ ...base, value: v, exempt }).effective).toFixed(3));
const svg = chart({
  title: 'A fixed exemption at a 1.2% rate: share of value paid', xLabel: 'Home value ($ thousand)', yLabel: 'Tax as % of value',
  series: [
    { name: 'No exemption', kind: 'line', x: values.map((v) => v / 1000), y: eff(0) },
    { name: '$25,000 off', kind: 'line', x: values.map((v) => v / 1000), y: eff(25000) },
    { name: '$50,000 off', kind: 'line', x: values.map((v) => v / 1000), y: eff(50000) },
  ],
  xDomain: [100, 1000], yDomain: [0.5, 1.3],
  desc: `With a $50,000 exemption the tax is ${eff(50000)[0]}% of a $100,000 home and ${eff(50000).at(-1)}% of a $1,000,000 home; with none it is 1.2% throughout.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'exempt', figure(svg, 'Yearly property tax as a share of home value at a 1.2% rate, with no exemption and with $25,000 or $50,000 taken off first. A fixed exemption matters most on cheaper homes. Worked out with propertyTax() from the tool; the rate is an example, not any real town\'s.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
