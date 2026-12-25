// Figures for src/blog/guides/rrif-minimum-withdrawal-calculator.md, made with the RRIF minimum withdrawal calculator's own code
// (src/lib/money/rrif.ts: schedule, factor, withholding).
// Run: node scripts/blog-figures/rrif-minimum-withdrawal-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { schedule, factor, withholding } from '../../src/lib/money/rrif.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/rrif-minimum-withdrawal-calculator.md', import.meta.url);
const gord = { balance: 320000, age: 68, spouseAge: 64, growth: 4, extra: 0, startYear: 2027 };
const own = schedule(gord), anne = schedule({ ...gord, useSpouse: true }), more = schedule({ ...gord, extra: 8000 });
const at = (rows, age) => rows.find((r) => r.age === age);
const r0 = (v) => Math.round(v);
console.log(JSON.stringify({
  f68: factor(68), f64: factor(64), min1: [own[0].min, anne[0].min], end1: own[0].end,
  at80: [own, anne].map((s) => [r0(at(s, 80).start), r0(at(s, 80).min), at(s, 80).factor]), left95: [own, anne].map((s) => r0(at(s, 95).end)),
  more: { withheld: more[0].withheld, last: more.at(-1).age, lastEnd: more.at(-1).end, lastTaken: more.at(-1).taken },
}));

// Figure: balance on 1 January at each age, three ways.
const line = (name, s, dash) => ({ name, kind: 'line', x: s.map((r) => r.age), y: s.map((r) => r0(r.start)), dash });
const fig = chart({
  title: 'Gord’s RRIF balance at 4 % growth', xLabel: 'Gord’s age on 1 January', yLabel: 'Balance at start of year ($)',
  series: [line('Minimum, his age', own), line('Minimum, Anne’s age', anne), line('Minimum + $8,000', more, '5 4')],
  xDomain: [68, 95], yDomain: [0, 350000], yFmt: (t) => (t ? `${t / 1000}k` : '0'), height: 270,
  desc: `Starting from $320,000 at 68: on the minimum with his own age the balance is about $${r0(at(own, 80).start).toLocaleString('en-US')} at 80; with Anne's age about $${r0(at(anne, 80).start).toLocaleString('en-US')}; taking $8,000 more each year it runs out in the year he turns ${more.at(-1).age}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'balance', figure(fig, 'schedule() run from age 68 to 95 for Gord\'s $320,000 at 4 % growth, with growth worked on the balance less half the year\'s withdrawal. Factors as entered in the tool; check the official source.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
