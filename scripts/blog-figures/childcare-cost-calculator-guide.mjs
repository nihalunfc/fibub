// Chart for src/blog/guides/childcare-cost-calculator.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/childcare-cost-calculator-guide.mjs
import { childcare } from '../../src/lib/everyday/childcare-cost-calculator.ts';
import { range, writeChart } from './list-r.mjs';
const I = { kids: 1, weeks: 50, dayWeek: 340, sibling: 15, dayHelp: 2500, nannyHour: 21, nannyHours: 38, nannyTax: 9, nannyHelp: 2500, pay: 44000, extras: 4000, saved: 5000 };
const X = range(1, 4), at = (kids) => childcare({ ...I, kids }), s = (id) => X.map((k) => at(k).find((w) => w.id === id).net);
for (const k of X) console.log(k, at(k).map((w) => [w.id, w.gross.toFixed(0), w.net.toFixed(0)]));
writeChart('childcare-cost-calculator', 'children', { title: 'Each extra child changes the picture', xLabel: 'Children in care', yLabel: 'Net cost a year ($)', xDomain: [1, 4], yDomain: [0, 65000], yFmt: (v) => v.toLocaleString('en'), series: [{ name: 'Daycare', x: X, y: s('daycare') }, { name: 'Nanny', x: X, y: s('nanny') }, { name: 'Parent at home', x: X, y: s('home') }], desc: `Daycare rises from ${s('daycare')[0]} for one child to ${s('daycare')[3]} for four. A nanny stays at ${s('nanny')[0].toFixed(0)} and a parent at home at ${s('home')[0]}.` }, 'childcare() in src/lib/everyday/childcare-cost-calculator.ts for the family in this guide with 1 to 4 children.');
