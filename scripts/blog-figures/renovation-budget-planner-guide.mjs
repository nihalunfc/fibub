// Chart for src/blog/guides/renovation-budget-planner.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/renovation-budget-planner-guide.mjs
import { renovation } from '../../src/lib/everyday/renovation-budget-planner.ts';
import { range, writeChart } from './list-r.mjs';
const J = [['Tiling', 2600, 2900, 500], ['Plumbing', 1800, 1700, 0], ['Shower and sink', 1500, 0, 0], ['Electrician', 700, 0, 0]].map(([name, estimate, quote, paid]) => ({ name, estimate, quote, paid, done: false }));
console.log(renovation(J, 15, 8000)); console.log(renovation(J.map((j, i) => (i ? j : { ...j, paid: 3150, done: true })), 15, 8000));
const X = range(0, 30, 2), y = (c) => X.map((p) => renovation(J.map((j) => ({ ...j, quote: (j.quote || j.estimate) * (1 + p / 100) })), c, 8000).room);
console.log(y(0), y(15));
writeChart('renovation-budget-planner', 'overrun', { title: 'Budget left if every price creeps up', xLabel: 'Prices end up higher by (%)', yLabel: 'Left of the budget ($)', xDomain: [0, 30], yDomain: [-2500, 1500], yFmt: (v) => v.toLocaleString('en'), series: [{ name: 'Before a cushion', x: X, y: y(0) }, { name: 'With 15% kept back', x: X, y: y(15) }], desc: 'With no cushion counted the budget runs out when prices rise by about 18%. With 15% kept back it is used up at about 3%.' }, 'renovation() in src/lib/everyday/renovation-budget-planner.ts for the bathroom in this guide, with every price raised by 0 to 30%.');
