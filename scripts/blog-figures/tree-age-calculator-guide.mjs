// Figure for src/blog/guides/tree-age-calculator.md, from src/lib/everyday/tree-age-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/tree-age-calculator-guide.mjs
import fs from 'node:fs';
import { treeAge } from '../../src/lib/everyday/tree-age-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/tree-age-calculator.md', import.meta.url);
const C = [20, 50, 100, 150, 200, 250];
const age = (f) => C.map((c) => Math.round(treeAge(c, 'cm', f).age));
const a = age(3), b = age(4), d = age(7.5);
console.log(a.join(), b.join(), d.join());
const fig = chart({
  title: 'Estimated age by trunk size and species', xLabel: 'Trunk circumference at 1.4 m (cm)', yLabel: 'Estimated age (years)',
  series: [{ name: 'Silver maple (3)', kind: 'line', x: C, y: a }, { name: 'Red oak (4)', kind: 'line', x: C, y: b }, { name: 'Shagbark hickory (7.5)', kind: 'line', x: C, y: d }],
  xDomain: [20, 250], yDomain: [0, 650], height: 290,
  desc: `A trunk 150 cm around is ${a[3]} years old as a silver maple, ${b[3]} as a red oak and ${d[3]} as a shagbark hickory.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'species', figure(fig, `From treeAge() in the tree age calculator with growth factors 3, 4 and 7.5 years per inch. The same 150 cm trunk is ${a[3]}, ${b[3]} or ${d[3]} years old depending on the species factor, which is why the species matters more than the tape.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
