// Chart for src/blog/guides/lease-break-calculator.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/lease-break-calculator-guide.mjs
import { leaseBreak } from '../../src/lib/everyday/lease-break-calculator.ts';
import { range, writeChart } from './list-r.mjs';
const L = { rent: 1500, left: 5, notice: 2, fee: 1500, empty: 1.5, reletFee: 750, subRent: 1400, subGap: 1, subFee: 200 }, X = range(1, 12);
console.log(leaseBreak(L));
const s = (id) => X.map((left) => leaseBreak({ ...L, left }).options.find((o) => o.id === id).cost);
for (const x of [1, 2, 3, 12]) console.log(x, leaseBreak({ ...L, left: x }).options.map((o) => [o.id, o.cost]));
writeChart('lease-break-calculator', 'months', { title: 'Cost of each way out by months left', xLabel: 'Months left on the lease', yLabel: 'Cost ($)', xDomain: [1, 12], yDomain: [0, 18000], yFmt: (v) => v.toLocaleString('en'), series: [{ name: 'Pay to the end', x: X, y: s('stay') }, { name: 'Leaving fee', x: X, y: s('fee') }, { name: 'Re-let', x: X, y: s('relet') }, { name: 'Sublet', x: X, y: s('sublet') }], desc: 'Paying to the end rises by 1,500 a month to 18,000. The leaving fee levels off at 4,500, re-letting at 3,000 and subletting rises slowly to 2,800.' }, 'leaseBreak() in src/lib/everyday/lease-break-calculator.ts for the lease in this guide, with 1 to 12 months left.');
