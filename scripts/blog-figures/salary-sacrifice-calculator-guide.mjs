// Figure for src/blog/guides/salary-sacrifice-calculator.md, made with the calculator's own maths
// (src/lib/money/salary-sacrifice.ts: salarySacrifice, built on uk-income-tax.ts, 2026/27).
// Run: node --experimental-transform-types scripts/blog-figures/salary-sacrifice-calculator-guide.mjs
import fs from 'node:fs';
import { salarySacrifice } from '../../src/lib/money/salary-sacrifice.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/salary-sacrifice-calculator.md', import.meta.url);
const base = { region: 'ruk', loans: [], hours: 37.5, age: '21', bik: 0, employerShare: 0 };
const sam = salarySacrifice({ ...base, salary: 38000, sacrifice: 2280, loans: ['plan2'], employerShare: 50 });
const priya = salarySacrifice({ ...base, salary: 110000, sacrifice: 10000 });
for (const [n, r] of [['Sam', sam], ['Priya', priya]]) console.log(n, { tax: r.taxSaved, ni: r.niSaved, loan: r.loanSaved, saved: r.savedTotal, fall: -r.takeHomeChange, perPound: (-r.takeHomeChange / r.sacrifice).toFixed(3), employer: r.employerNiSaved, passOn: r.employerPassOn });
const sal = Array.from({ length: 273 }, (_, i) => 14000 + i * 500);
const cost = (region) => sal.map((s) => { const r = salarySacrifice({ ...base, region, salary: s, sacrifice: 2000 }); return +(-r.takeHomeChange / r.sacrifice * 100).toFixed(1); });
const eng = cost('ruk'), sco = cost('scot');
const svg = chart({
  title: 'What £1 of salary sacrifice costs in take-home pay', xLabel: 'Salary before sacrifice (£ thousand)', yLabel: 'Pence per £1 given up',
  series: [{ name: 'England, Wales, NI', kind: 'line', x: sal.map((s) => s / 1000), y: eng }, { name: 'Scotland', kind: 'line', x: sal.map((s) => s / 1000), y: sco, dash: '5 4' }],
  xDomain: [14, 150], yDomain: [30, 80], height: 270, bands: [{ x0: 100, x1: 125.14, text: 'allowance taper' }],
  desc: `For a £2,000 sacrifice each £1 costs ${eng[sal.indexOf(30000)]}p at £30,000, ${eng[sal.indexOf(80000)]}p at £80,000 and ${eng[sal.indexOf(110000)]}p at £110,000 in England.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cost', figure(svg, 'The fall in take-home pay for each £1 of a £2,000 salary sacrifice, at salaries from £14,000 to £150,000, no student loan, 2026/27 rates, worked out with the calculator\'s own code. The shaded band is where the personal allowance is withdrawn.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
