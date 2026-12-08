// Figure for src/blog/guides/sukanya-samriddhi-calculator.md, made with the calculator's own maths
// (src/lib/money/sukanya.ts: ssy()).
// Run: node --experimental-transform-types scripts/blog-figures/sukanya-samriddhi-calculator-guide.mjs
import fs from 'node:fs';
import { ssy } from '../../src/lib/money/sukanya.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/sukanya-samriddhi-calculator.md', import.meta.url);
const r0 = (v) => Math.round(v);
const run = (timing, rate = 8.2) => ssy({ deposit: 60000, rate, timing });
const m = run('monthly'), s = run('start'), e = run('end'), low = run('monthly', 7.5);
console.log({ y1: r0(m[0].interest), y15: r0(m[14].balance), y21: r0(m[20].balance), paid: m[20].deposits, grow: r0(m[14].balance * 1.082 ** 6), start: r0(s[20].balance), end: r0(e[20].balance), low: r0(low[20].balance) });
const yrs = Array.from({ length: 22 }, (_, i) => i);
const lakh = (rows) => yrs.map((y) => (y === 0 ? 0 : +(rows[y - 1].balance / 1e5).toFixed(2)));
const paid = yrs.map((y) => +(Math.min(y, 15) * 0.6).toFixed(2));
const svg = chart({
  title: '₹60,000 a year at 8.2%, paid monthly', xLabel: 'Years since opening', yLabel: 'Balance (₹ lakh)',
  series: [{ name: 'Balance', kind: 'line', x: yrs, y: lakh(m) }, { name: 'Paid in', kind: 'line', x: yrs, y: paid, dash: '6 4', colour: 'var(--muted)' }, { name: '7.5% instead', kind: 'line', x: yrs, y: lakh(low), dash: '2 3', colour: 'var(--c-tools)' }],
  xDomain: [0, 21], yDomain: [0, 30], height: 260, xTicks: [0, 3, 6, 9, 12, 15, 18, 21], vlines: [{ x: 15, text: 'Last deposit', left: true }],
  desc: `Paying ₹60,000 a year monthly at 8.2%, the balance reaches ₹${lakh(m)[15]} lakh after 15 years and ₹${lakh(m)[21]} lakh at 21, against ₹9 lakh paid in; at 7.5% it would be ₹${lakh(low)[21]} lakh.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'growth', figure(svg, 'The account balance at the end of each year for ₹60,000 a year paid monthly, at 8.2% and at 7.5%, with the money paid in. Worked out with the calculator\'s ssy() function; rates change every quarter, so check the official source.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
