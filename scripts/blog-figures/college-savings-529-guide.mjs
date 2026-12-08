// Figure for src/blog/guides/college-savings-529.md, made with the 529 tool's own maths (src/lib/money/college-savings-529.ts).
// Run: node --experimental-transform-types scripts/blog-figures/college-savings-529-guide.mjs
import fs from 'node:fs';
import { plan } from '../../src/lib/money/college-savings-529.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/college-savings-529.md', import.meta.url);
const base = { childAge: 3, startAge: 18, yearsIn: 4, costToday: 30000, inflation: 4, ret: 6, balance: 5000, covers: 100, monthly: 300, stateRate: 0 };
const e = plan(base);
console.log(e.monthlyNeeded.toFixed(2), e.need.toFixed(2), e.total.toFixed(2), e.covered.toFixed(1));
// Monthly saving needed by years until college, starting from nothing and from $5,000.
const Y = Array.from({ length: 17 }, (_, i) => i + 2);
const at = (b) => Y.map((y) => Math.round(plan({ ...base, childAge: 18 - y, balance: b }).monthlyNeeded));
const zero = at(0), five = at(5000);
console.log(zero.join(','), '\n', five.join(','));
const fig = chart({
  title: 'Monthly saving needed by years until college', xLabel: 'Years until college starts', yLabel: 'Saving needed ($ a month)',
  series: [{ name: 'Starting with $0', kind: 'line', x: Y, y: zero }, { name: 'Starting with $5,000', kind: 'line', x: Y, y: five, dash: '5 4' }],
  xDomain: [2, 18], yDomain: [0, 3000], height: 280,
  desc: `For a $30,000-a-year college rising 4 % a year and a 6 % return, saving from nothing takes $${zero[16]} a month with 18 years to go and $${zero[0]} a month with 2 years to go.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'years', figure(fig, 'Monthly saving needed to pay four years of college that cost $30,000 a year today, with costs rising 4 % a year and a 6 % return, by years until college starts, from plan() in the 529 tool. Each year of waiting raises the monthly amount a lot, because there is less time for growth. Returns are an assumption, not a forecast.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
