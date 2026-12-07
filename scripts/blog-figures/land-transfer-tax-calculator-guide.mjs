// Figure for src/blog/guides/land-transfer-tax-calculator.md, made with the calculator's own maths
// (src/lib/money/land-transfer-tax.ts: ontarioLtt, torontoMltt, ontarioRefund, torontoRefund, bcPtt, manitobaLtt).
// Run: node --experimental-transform-types scripts/blog-figures/land-transfer-tax-calculator-guide.mjs
import fs from 'node:fs';
import { ontarioLtt, torontoMltt, ontarioRefund, torontoRefund, bcPtt, manitobaLtt } from '../../src/lib/money/land-transfer-tax.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/land-transfer-tax-calculator.md', import.meta.url);
const on = ontarioLtt(650000), to = torontoMltt(650000);
console.log({ on, onRef: ontarioRefund(650000, on), to, toRef: torontoRefund(650000, to), toPay: on + to - ontarioRefund(650000, on) - torontoRefund(650000, to), bc: bcPtt(650000, true), bc850: bcPtt(850000, true), mb: manitobaLtt(350000), on35: ontarioLtt(3500000), to35: torontoMltt(3500000) });
const prices = Array.from({ length: 41 }, (_, i) => i * 50000); // 0 to 2,000,000
const k = (v) => +(v / 1000).toFixed(2);
const series = [
  { name: 'Toronto (Ontario + city)', kind: 'line', x: prices.map((p) => p / 1e6), y: prices.map((p) => k(ontarioLtt(p) + torontoMltt(p))), colour: 'var(--c-blog)' },
  { name: 'Ontario', kind: 'line', x: prices.map((p) => p / 1e6), y: prices.map((p) => k(ontarioLtt(p))), dash: '6 4', colour: 'var(--c-blog)' },
  { name: 'BC', kind: 'line', x: prices.map((p) => p / 1e6), y: prices.map((p) => k(bcPtt(p).tax)), colour: 'var(--c-tools)' },
  { name: 'Manitoba', kind: 'line', x: prices.map((p) => p / 1e6), y: prices.map((p) => k(manitobaLtt(p))), dash: '2 3', colour: 'var(--ink)' },
];
const at = (p) => series.map((s) => s.y[prices.indexOf(p)]);
console.log(at(650000), at(2000000));
const svg = chart({
  title: 'Land transfer tax before any first-time relief', xLabel: 'Price ($ million)', yLabel: 'Tax ($ thousand)',
  series, xDomain: [0, 2], yDomain: [0, 75], height: 270, vlines: [{ x: 0.65, text: '$650,000' }],
  desc: `On a $650,000 home the tax before relief is $${at(650000)[0]}k in Toronto, $${at(650000)[1]}k elsewhere in Ontario, $${at(650000)[2]}k in BC and $${at(650000)[3]}k in Manitoba; at $2 million it is $${at(2000000)[0]}k, $${at(2000000)[1]}k, $${at(2000000)[2]}k and $${at(2000000)[3]}k.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'prices', figure(svg, 'Tax on a home from $0 to $2 million in each place the tool covers, before first-time buyer refunds or exemptions, at the rates checked on 5 December 2026. Worked out with the tool\'s own functions; check the official source before you buy.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
