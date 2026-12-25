// Chart for src/blog/guides/house-viewing-scorecard.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/house-viewing-scorecard-guide.mjs
import { scoreHomes } from '../../src/lib/everyday/house-viewing-scorecard.ts';
import { range, writeChart } from './list-r.mjs';
const H = [{ name: 'Station flat', price: 310000, size: 720, scores: { location: 5, condition: 2, layout: 3 } }, { name: 'Park house', price: 335000, size: 980, scores: { location: 2, condition: 5, layout: 4 } }];
const get = (w, n) => scoreHomes(H, w).find((h) => h.name === n);
for (const w of [{ location: 3, condition: 2, layout: 1 }, { location: 1, condition: 2, layout: 1 }]) console.log(w, scoreHomes(H, w).map((h) => [h.name, h.score.toFixed(1), h.perSize.toFixed(0), h.worst]));
const X = range(0, 3, 0.25), y = (n) => X.map((l) => get({ location: l, condition: 2, layout: 1 }, n).score);
console.log(y('Station flat').map((v) => v.toFixed(1)), y('Park house').map((v) => v.toFixed(1)));
writeChart('house-viewing-scorecard', 'weights', { title: 'How much location matters changes the winner', xLabel: 'Weight given to location (0 skip, 3 must be good)', yLabel: 'Score (%)', xDomain: [0, 3], yDomain: [40, 100], series: [{ name: 'Station flat', x: X, y: y('Station flat') }, { name: 'Park house', x: X, y: y('Park house') }], desc: 'The station flat rises from 47% to 73% and the park house falls from 93% to 67% as location gains weight; they cross between 2 and 3.' }, 'scoreHomes() in src/lib/everyday/house-viewing-scorecard.ts for the two homes in this guide, with condition at 2 and layout at 1.');
