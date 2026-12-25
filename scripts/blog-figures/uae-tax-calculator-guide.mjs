// Figure for src/blog/guides/uae-tax-calculator.md, made with the UAE tax calculator's own code (src/lib/money/uae-tax.ts: corporateTax, vatRemove).
// Run: node scripts/blog-figures/uae-tax-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { corporateTax, vatRemove } from '../../src/lib/money/uae-tax.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/uae-tax-calculator.md', import.meta.url);
console.log(JSON.stringify({ vat: vatRemove(12600), ct: corporateTax(820000, null, false), sbr: corporateTax(820000, 2800000, true).tax }));
const xs = Array.from({ length: 101 }, (_, i) => i * 50000); // AED 0 to 5,000,000
const eff = xs.map((x) => +(100 * corporateTax(x, null, false).effective).toFixed(3));
console.log(JSON.stringify({ at750k: eff[15], at5m: eff[100] }));
const svg = chart({
  title: 'UAE corporate tax as a share of taxable income', xLabel: 'Taxable income (AED million)', yLabel: 'Effective rate (%)',
  series: [{ name: 'Effective rate', kind: 'line', x: xs, y: eff }],
  xDomain: [0, 5000000], yDomain: [0, 10], xTicks: [0, 1e6, 2e6, 3e6, 4e6, 5e6], xFmt: (t) => String(t / 1e6),
  hlines: [{ y: 9, text: '9 % top rate' }], vlines: [{ x: 375000, text: 'AED 375,000' }],
  desc: `The effective rate is 0 up to AED 375,000, ${eff[15]} % at AED 750,000 and ${eff[100]} % at AED 5 million, always below 9 %.`, height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'effective', figure(svg, 'Tax divided by taxable income, from corporateTax() in the tool, without Small Business Relief. The first AED 375,000 is taxed at 0 %, so the line approaches 9 % but never reaches it.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
