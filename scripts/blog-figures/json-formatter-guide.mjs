// Figure for src/blog/guides/json-formatter.md, made with the JSON formatter's own code
// (src/lib/dev/json.ts: tryParse, sortKeys, pretty).
// Run: node --experimental-transform-types scripts/blog-figures/json-formatter-guide.mjs
import fs from 'node:fs';
import { tryParse, sortKeys, pretty } from '../../src/lib/dev/json.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/json-formatter.md', import.meta.url);
const ORDER = '{"order":1042,"items":[{"sku":"A7","qty":2},{"sku":"B3","qty":1}],"paid":true,"customer":{"name":"Asha","city":"Pune"}}';
const v = tryParse(ORDER).value;
const broken = '{"order": 1042,\n "items": [{"sku": "A7", "qty": 2}, {"sku": "B3" "qty": 1}],\n "paid": true}';
console.log({ min: ORDER.length, two: pretty(v, 2).length, lines: pretty(v, 2).split('\n').length, four: pretty(v, 4).length, sorted: JSON.stringify(sortKeys(v)), err1: tryParse(broken), err2: tryParse(`{"order": 1042, "note": 'gift'}`) });

// The order with 1 to 40 items in its list (each item like {"sku":"A7","qty":2}).
const N = Array.from({ length: 40 }, (_, i) => i + 1);
const order = (n) => ({ ...v, items: Array.from({ length: n }, (_, i) => ({ sku: 'A' + (i % 10), qty: (i % 9) + 1 })) });
const len = (n, ind) => (ind === 0 ? JSON.stringify(order(n)) : pretty(order(n), ind)).length;
const fig = chart({
  title: 'Same order, four layouts', xLabel: 'Items in the order', yLabel: 'Characters',
  series: [
    { name: '4 spaces', kind: 'line', x: N, y: N.map((n) => len(n, 4)), dash: '2 3' },
    { name: '2 spaces', kind: 'line', x: N, y: N.map((n) => len(n, 2)) },
    { name: 'Tab', kind: 'line', x: N, y: N.map((n) => len(n, '\t')), dash: '6 4' },
    { name: 'Minified', kind: 'line', x: N, y: N.map((n) => len(n, 0)) },
  ],
  xDomain: [1, 40], height: 270,
  desc: `With 40 items the order is ${len(40, 0)} characters minified, ${len(40, '\t')} with tabs, ${len(40, 2)} with 2 spaces and ${len(40, 4)} with 4 spaces.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'size', figure(fig, 'The example order with 1 to 40 items in its list, written by the tool\'s pretty() at each indent and minified. The data is the same in every line; the gap is white space, and it grows with every nested item.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
