// Figure for src/blog/guides/raci-matrix-maker.md, made with the RACI matrix maker's own code
// (src/lib/documents/raci-matrix-maker.ts: check, load, quadrant).
// Run: node scripts/blog-figures/raci-matrix-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { check, load, quadrant } from '../../src/lib/documents/raci-matrix-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/raci-matrix-maker.md', import.meta.url);
const tasks = ['Choose venue', 'Book catering', 'Send invitations', 'Run on the day'], people = ['Dana', 'Eli', 'Farah', 'Gus'];
const draft = { tasks, people, grid: [['A', 'R', 'C', ''], ['A', '', 'R', 'I'], ['', 'AR', 'C', 'A'], ['I', 'C', '', '']] };
const fixed = { tasks, people, grid: [['A', 'R', 'C', ''], ['A', '', 'R', 'I'], ['', 'AR', 'C', 'I'], ['I', 'C', 'R', 'A']] };
console.log('draft', check(draft).map((i) => i.text), JSON.stringify(load(draft)));
console.log('fixed', check(fixed).length, JSON.stringify(load(fixed)), quadrant(4, 2));
const L = load(fixed), letters = ['R', 'A', 'C', 'I'], off = [-0.18, -0.06, 0.06, 0.18];
const svg = chart({
  title: 'Letters each person holds in the fixed chart', xLabel: 'Person', yLabel: 'Number of letters',
  series: letters.map((k, j) => ({ name: { R: 'Responsible', A: 'Accountable', C: 'Consulted', I: 'Informed' }[k], kind: 'dots', size: 5, x: people.map((_, i) => i + 1 + off[j]), y: L.map((o) => o[k]) })),
  xTicks: [1, 2, 3, 4], xFmt: (t) => people[t - 1] ?? '', xDomain: [0.5, 4.5], yDomain: [0, 3], yTicks: [0, 1, 2, 3],
  desc: people.map((p, i) => `${p}: R ${L[i].R}, A ${L[i].A}, C ${L[i].C}, I ${L[i].I}`).join('; '), height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'load', figure(svg, 'R, A, C and I counts per person for the fixed fundraising-dinner chart, from the tool\'s load(). A/R counts as one R and one A. Our own example.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
