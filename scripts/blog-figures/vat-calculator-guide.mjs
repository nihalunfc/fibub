// Figures for src/blog/guides/vat-calculator.md, made with the tool's own code (src/lib/money/vat-calculator.ts: line, REGIONS).
// Run: node --experimental-transform-types scripts/blog-figures/vat-calculator-guide.mjs   (rewrites the chart inside the guide)
// Rates are only used as inputs to the sums; check the official source for the rate that applies to you.
import fs from 'node:fs';
import { line, total, REGIONS } from '../../src/lib/money/vat-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/vat-calculator.md', import.meta.url);
const rates = Array.from({ length: 51 }, (_, i) => i * 0.5); // 0 to 25 %
const share = (r) => +(100 * line(1000, r, 'remove').vat / 1000).toFixed(3); // VAT as % of a 1,000 price that already includes it
const fig = chart({
  title: 'The VAT rate against the VAT share of the shelf price', xLabel: 'VAT rate (%)', yLabel: 'VAT inside the price (%)',
  series: [
    { name: 'Share of a price with VAT in it', kind: 'line', x: rates, y: rates.map(share) },
    { name: 'Rate (the same number)', kind: 'line', x: rates, y: rates, dash: '4 4', colour: 'var(--muted)' },
  ],
  xDomain: [0, 25], yDomain: [0, 25], desc: 'Because VAT is worked on the price without VAT, the share of a VAT-inclusive price is always smaller than the rate: 20 percent VAT is one sixth, about 16.7 percent, of the shelf price.', height: 300,
});
const ir = REGIONS.find((r) => r.id === 'ie'), nl = REGIONS.find((r) => r.id === 'nl');
const lines = [line(80, 21, 'add'), line(34.5, 21, 'add')];
console.log(JSON.stringify({ ie: ir.rates, nl: nl.rates, add80: line(80, 21, 'add'), rem250: line(250, 23, 'remove'), naive: 250 * 0.23, tot: total(lines), share20: share(20), share23: share(23), rem99: line(99.99, 20, 'remove') }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'share', figure(fig, 'Figure 1. line() from the VAT calculator in "Remove VAT" mode, run on a 1,000.00 price for every rate from 0 to 25 percent in half-percent steps. The dashed line is the rate itself. Rates here are inputs to the sums only; check the official source for the rate that applies to what you sell.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
