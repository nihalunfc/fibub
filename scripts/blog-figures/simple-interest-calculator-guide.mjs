// Figures for src/blog/guides/simple-interest-calculator.md, made with the Simple interest calculator's own code
// (src/lib/money3/simple.ts: solve, toYears, compound).
// Run: node scripts/blog-figures/simple-interest-calculator-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { solve, toYears, compound } from '../../src/lib/money3/simple.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/simple-interest-calculator.md', import.meta.url);
const P = 25000, R = 7.5;
const r2 = (v) => +v.toFixed(2);
console.log(JSON.stringify({
  I: solve('interest', { P, R, Y: 3, I: 0 }).k.I, R: solve('rate', { P, R: 0, Y: 3, I: 5625 }).k.R, T: solve('time', { P, R, Y: 0, I: 1000 }).k.Y,
  days: solve('time', { P, R, Y: 0, I: 1000 }).k.Y * 365, d90: r2(solve('interest', { P, R, Y: toYears(90, 'd'), I: 0 }).k.I),
  comp: [4, 1, 12].map((n) => r2(compound(P, R, 3, n))),
}));

// Figure: what Priya's 25,000 grows to over 20 years, simple v. compound.
const yrs = Array.from({ length: 21 }, (_, i) => i);
const simple = yrs.map((y) => r2(P + solve('interest', { P, R, Y: y, I: 0 }).k.I)), yearly = yrs.map((y) => r2(compound(P, R, y, 1))), qtr = yrs.map((y) => r2(compound(P, R, y, 4)));
const fig = chart({
  title: '25,000 at 7.5 % a year: simple v. compound', xLabel: 'Years', yLabel: 'Amount owed or held',
  series: [{ name: 'Simple interest', kind: 'line', x: yrs, y: simple }, { name: 'Compounded yearly', kind: 'line', x: yrs, y: yearly }, { name: 'Compounded quarterly', kind: 'line', x: yrs, y: qtr, dash: '5 4' }],
  xDomain: [0, 20], yDomain: [0, 120000], vlines: [{ x: 3, text: '3 years' }], height: 270,
  desc: `After 3 years simple interest gives ${simple[3].toLocaleString('en-US')} and quarterly compounding ${qtr[3].toLocaleString('en-US')}; after 20 years simple interest gives ${simple[20].toLocaleString('en-US')} and quarterly compounding ${Math.round(qtr[20]).toLocaleString('en-US')}.`,
});
console.log(JSON.stringify({ s20: simple[20], y20: yearly[20], q20: qtr[20], s10: simple[10], y10: yearly[10] }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'growth', figure(fig, 'solve() for interest and compound() run for each whole year from 0 to 20 on 25,000 at 7.5 %. Any currency.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
