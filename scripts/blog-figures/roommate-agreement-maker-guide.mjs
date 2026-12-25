// Chart for src/blog/guides/roommate-agreement-maker.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/roommate-agreement-maker-guide.mjs
import { agreement } from '../../src/lib/everyday/roommate-agreement-maker.ts';
import { range, writeChart } from './list-r.mjs';
const T = { address: '', start: '', end: '', rent: 2700, dueDay: '1', bills: 'x', guests: 'x', quiet: 'x', cleaning: 'x', food: '', smoking: '', pets: '', notice: '60 days', extra: '' }, M = [['Priya', 1000], ['Leo', 900], ['Mina', 800]].map(([name, rent]) => ({ name, room: '', rent, deposit: rent }));
const at = (p) => agreement(M, { ...T, rent: 2700 * (1 + p / 100) });
console.log(at(0).diff, at(4).diff, at(4).diff * 12, agreement(M, T).clauses.length, agreement(M, T).deposits);
const X = range(0, 10), y = X.map((p) => -at(p).diff);
console.log(y);
writeChart('roommate-agreement-maker', 'gap', { title: 'What is missing if rent goes up and shares do not', xLabel: 'Rent increase (%)', yLabel: 'Missing per month ($)', xDomain: [0, 10], yDomain: [0, 300], series: [{ x: X, y }], desc: 'The monthly gap grows by 27 for each 1%, from 0 to 270 at 10%.' }, 'The mismatch agreement() in src/lib/everyday/roommate-agreement-maker.ts reports for the three housemates in this guide.');
