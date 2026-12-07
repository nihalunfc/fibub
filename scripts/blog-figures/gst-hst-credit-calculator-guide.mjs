// Figures for src/blog/guides/gst-hst-credit-calculator.md, made with the GST/HST credit calculator's own code
// (src/lib/money/gst-credit.ts: gstCredit, GST, OSTC).
// Run: node scripts/blog-figures/gst-hst-credit-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { gstCredit } from '../../src/lib/money/gst-credit.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/gst-hst-credit-calculator.md', import.meta.url);
const leila = gstCredit({ afni: 48000, married: false, children: 1, ontario: true });
const tom = gstCredit({ afni: 15000, married: false, children: 0, ontario: true });
console.log(JSON.stringify({ leila: [leila.annual, leila.quarterly, leila.ostc], tom: [tom.annual, tom.quarterly, tom.ostc],
  chart: [gstCredit({ afni: 48000, married: true, children: 1 }).annual, gstCredit({ afni: 50000, married: false, children: 1 }).annual] }));

// Figure: yearly federal credit by family income for three households.
const inc = Array.from({ length: 101 }, (_, i) => i * 1000); // $0 to $100,000
const hh = [['Single, no children', { married: false, children: 0 }], ['Single parent, 1 child', { married: false, children: 1 }], ['Couple, 2 children', { married: true, children: 2 }]];
const ser = hh.map(([name, a]) => ({ name, kind: 'line', x: inc.map((v) => v / 1000), y: inc.map((v) => +gstCredit({ afni: v, ...a }).annual.toFixed(2)) }));
const zero = (a) => inc.find((v) => gstCredit({ afni: v, ...a }).annual === 0);
console.log(JSON.stringify(hh.map(([n, a]) => [n, gstCredit({ afni: 30000, ...a }).annual, zero(a)])));
const fig = chart({
  title: 'Federal GST/HST credit by family income, July 2026 to June 2027', xLabel: '2025 family net income ($ thousand)', yLabel: 'Credit a year ($)',
  series: ser, xDomain: [0, 100], yDomain: [0, 1500], vlines: [{ x: 46.432, text: '$46,432' }], height: 270,
  desc: 'A single person gets $445, rising to $679 between $11,564 and $23,264; a single parent with one child gets $1,124 and a couple with two children $1,358. Every line falls by 5 cents a dollar above $46,432.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'income', figure(fig, 'gstCredit() run every $1,000 of income from $0 to $100,000 for three households. Federal credit only, no provincial amounts. Rates for July 2026 to June 2027 as entered in the tool; check the official source.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
