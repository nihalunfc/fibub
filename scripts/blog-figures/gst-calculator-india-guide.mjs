// Figure for src/blog/guides/gst-calculator-india.md, made with the calculator's own maths
// (src/lib/india/gst.ts: gstLine, gstTotals).
// Run: node --experimental-transform-types scripts/blog-figures/gst-calculator-india-guide.mjs
import fs from 'node:fs';
import { gstLine, gstTotals } from '../../src/lib/india/gst.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/gst-calculator-india.md', import.meta.url);
const lines = [{ name: 'Bag', amount: 2450, rate: 18 }, { name: 'Notebooks', amount: 1280, rate: 5 }];
console.log(JSON.stringify({ intra: gstTotals(lines, 'add', false), inter: gstTotals(lines, 'add', true), rm: gstLine(2891, 18, 'remove'), wrong: [2891 * 0.18, 2891 - 2891 * 0.18], r40: gstLine(1999, 40, 'remove') }));
// Share of an all-in price that is GST, done the right way (remove) and the wrong way (rate% of the all-in price).
const rates = Array.from({ length: 41 }, (_, i) => i);
const right = rates.map((r) => +(gstLine(10000, r, 'remove').gst / 100).toFixed(2));
const wrong = rates.map((r) => r);
const slabs = [5, 18, 40];
const svg = chart({
  title: 'How much of a GST-inclusive price is tax', xLabel: 'GST rate (%)', yLabel: 'Share of the price (%)',
  series: [{ name: 'Right: price × rate ÷ (100 + rate)', kind: 'line', x: rates, y: right }, { name: 'Wrong: rate % of the price', kind: 'line', x: rates, y: wrong, dash: '6 4' },
    { name: 'slabs', noLegend: true, kind: 'dots', x: slabs, y: slabs.map((r) => right[r]), size: 4 }],
  xDomain: [0, 40], yDomain: [0, 40], height: 260,
  desc: `Of an all-in price, GST is ${right[5].toFixed(1)}% at the 5% rate, ${right[18].toFixed(1)}% at 18% and ${right[40].toFixed(1)}% at 40%; taking the rate straight off the price would say 5, 18 and 40%.`,
});
console.log(slabs.map((r) => right[r]));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'share', figure(svg, 'GST as a share of a GST-inclusive price, for every rate from 0 to 40%, worked out with the calculator\'s gstLine() in "remove" mode on ₹10,000; the dots are the 5, 18 and 40% slabs. The dashed line is the common mistake of taking the rate straight off the inclusive price.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
