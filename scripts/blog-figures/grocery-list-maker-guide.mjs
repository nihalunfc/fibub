// Figure for src/blog/guides/grocery-list-maker.md, made with the Grocery list maker's own code
// (src/lib/everyday/grocery.ts: parseItems, aisleOf, AISLES).
// Run: node scripts/blog-figures/grocery-list-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { parseItems, aisleOf, AISLES } from '../../src/lib/everyday/grocery.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/grocery-list-maker.md', import.meta.url);
// The worked example.
const ex = '6 bananas\n1 l oat milk\npeanut butter\n2 tins chickpeas\nfrozen peas\nsourdough loaf\ndish soap\ncoffee x2\nfeta\nkale';
console.log(parseItems(ex).map((i) => `${i.qty} ${i.name} -> ${aisleOf(i.name)}`).join('\n'));
// Our own made-up 40-item weekly list.
const list = '2 kg potatoes, onions, garlic, 6 apples, bananas, carrots, spinach, tomatoes x4, lemons, fresh basil, '
  + 'bread, 6 bagels, tortilla wraps, 2 l milk, 12 eggs, butter, greek yogurt, cheddar, '
  + 'chicken thighs, minced beef, salmon fillets, frozen peas, ice cream, oven fries, '
  + '1 kg rice, pasta, olive oil, tinned tomatoes, cereal, honey, '
  + 'crisps, dark chocolate, orange juice, tea bags, '
  + 'toilet paper, washing up liquid, bin bags, '
  + 'toothpaste, shampoo, razor blades';
const items = parseItems(list), counts = AISLES.map((a) => items.filter((i) => aisleOf(i.name) === a).length);
console.log(items.length, JSON.stringify(Object.fromEntries(AISLES.map((a, i) => [a, counts[i]]))), items.filter((i) => aisleOf(i.name) === 'Other').map((i) => i.name));
const short = ['Produce', 'Bakery', 'Dairy', 'Meat', 'Frozen', 'Pantry', 'Snacks', 'House', 'Care', 'Other'];
const svg = chart({
  title: `Where a ${items.length}-item test list was sorted`, xLabel: 'Aisle group', yLabel: 'Items',
  series: [{ name: 'Items', kind: 'dots', x: counts.map((_, i) => i + 1), y: counts, size: 5 }],
  xTicks: counts.map((_, i) => i + 1), xFmt: (t) => short[t - 1] ?? '', xDomain: [0.5, 10.5], yDomain: [0, 12], yTicks: [0, 3, 6, 9, 12],
  desc: AISLES.map((a, i) => `${a} ${counts[i]}`).join(', '), height: 260, width: 600,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'aisles', figure(svg, `Our own ${items.length}-item weekly list run through the tool's parseItems() and aisleOf(): ${counts[9]} item${counts[9] === 1 ? '' : 's'} (${items.filter((i) => aisleOf(i.name) === 'Other').map((i) => i.name.toLowerCase()).join(', ')}) went to Other.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
