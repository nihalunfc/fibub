// Chart for src/blog/guides/repair-or-replace-calculator.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/repair-or-replace-calculator-guide.mjs
import { repairOrReplace } from '../../src/lib/everyday/repair-or-replace-calculator.ts';
import { range, writeChart } from './list-r.mjs';
const I = { repair: 340, extra: 4, oldRun: 95, price: 1100, life: 11, newRun: 55 };
console.log(repairOrReplace(I), repairOrReplace({ ...I, extra: 8 }));
const X = range(2, 12), r = X.map((extra) => repairOrReplace({ ...I, extra }).repairYear), n = X.map(() => repairOrReplace(I).replaceYear);
console.log(r.map((v) => v.toFixed(2)));
writeChart('repair-or-replace-calculator', 'years', { title: 'The repair has to last long enough', xLabel: 'Years the repair lasts', yLabel: 'Cost per year ($)', xDomain: [2, 12], yDomain: [100, 280], series: [{ name: 'Repair', x: X, y: r }, { name: 'Replace', x: X, y: n, dash: '5 4' }], desc: 'Repairing costs 265 a year if it lasts 2 years, 180 at 4 and 123 at 12; replacing is 155 a year. The lines cross at 5.7 years.' }, 'repairOrReplace() in src/lib/everyday/repair-or-replace-calculator.ts for the fridge in this guide, for repairs that last 2 to 12 years.');
