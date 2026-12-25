// Figure for src/blog/guides/vacation-pay-calculator.md, made with the Vacation pay calculator's own code (src/lib/everyday/vacation-pay-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/vacation-pay-calculator-guide.mjs
import fs from 'node:fs';
import { vacation, money } from '../../src/lib/everyday/vacation-pay-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/vacation-pay-calculator.md', import.meta.url);
const v = (region, years, wages = '52000') => vacation({ region, years: String(years), wages, paid: '', override: '' });
console.log(money(v('ON', 3).amount), money(v('ON', 6).amount), v('ON', 6, '52000').perWeek, money(v('FED', 10).amount), money(v('NL', 10).amount), money(v('NB', 8).amount));
const Y = Array.from({ length: 31 }, (_, i) => i);
const series = [['ON', 'Ontario'], ['FED', 'Federal'], ['NB', 'New Brunswick'], ['NL', 'Newfoundland and Labrador']].map(([id, name], k) => ({ name, kind: 'step', x: Y, y: Y.map((y) => v(id, y).amount), dash: k === 0 ? undefined : k === 1 ? '6 3' : k === 2 ? '2 3' : '10 3 2 3' }));
const fig = chart({
  title: 'Vacation pay on $52,000 by years of service', xLabel: 'Years with the same employer', yLabel: 'Vacation pay ($)', series,
  xDomain: [0, 30], yDomain: [1500, 4500], height: 300,
  desc: `Vacation pay on $52,000 steps from ${money(v('ON', 0).amount)} to ${money(v('ON', 5).amount)} at 5 years in Ontario; the federal line reaches ${money(v('FED', 10).amount)} at 10 years; New Brunswick steps at 8 years and Newfoundland and Labrador at 15.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'vacation-steps', figure(fig, 'Vacation pay on $52,000 of gross wages, from the calculator\'s own vacation() function, for years of service 0 to 30. Each line steps up where that place\'s rule does: 5 years in Ontario, 5 and 10 federally, 8 in New Brunswick and 15 in Newfoundland and Labrador. Rates as read from the official pages on 2026-12-08; check the official source.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
