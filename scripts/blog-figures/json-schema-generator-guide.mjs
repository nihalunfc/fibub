// Chart for src/blog/guides/json-schema-generator.md, made with the tool's own code. Run: node --experimental-transform-types scripts/blog-figures/json-schema-generator-guide.mjs
import { infer, makeSchema, validate } from '../../src/lib/everyday/json-schema-generator.ts';
import { range, writeChart } from './list-r.mjs';
// 40 made-up products: id, name and price always; each other key missing at a fixed rhythm.
const item = (i) => ({ id: i, name: 'p' + i, price: i % 4 ? i : i + 0.5, ...(i % 3 ? { size: 'M' } : {}), ...(i % 7 ? { stock: i } : {}), ...(i % 11 ? { colour: 'red' } : {}), ...(i % 23 ? { weight: 1 } : {}) });
const X = range(1, 40), y = X.map((n) => infer(range(1, n).map(item), { required: true }).required.length); console.log(y.join(' '));
const ev = [{ id: 'e1', at: '2026-05-04T18:30:00Z', seats: 40, price: 0 }, { id: 'e2', at: '2026-06-01T19:00:00Z', seats: 25, price: 7.5, host: 'ana@example.com' }], S = makeSchema(ev, 'Events', { required: true, formats: true });
console.log(JSON.stringify(S)); console.log(validate(S, [{ id: 'e3', at: 'tomorrow', seats: 12.5 }]).faults);
writeChart('json-schema-generator', 'samples', { title: 'More samples, fewer keys wrongly required', xLabel: 'Sample items', yLabel: 'Keys marked as required', xDomain: [1, 40], yDomain: [0, 8], series: [{ name: 'From the generator', x: X, y, kind: 'step' }, { name: 'Really always there', x: [1, 40], y: [3, 3], dash: '5 4' }], desc: 'One item makes all 7 keys required. The count falls to 6 at 3 items, 5 at 7, 4 at 11 and 3 at 23.' }, 'infer() in src/lib/everyday/json-schema-generator.ts on 1 to 40 made-up products, where 3 of the 7 keys are always present.');
