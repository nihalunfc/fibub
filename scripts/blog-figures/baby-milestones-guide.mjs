// Figure for src/blog/guides/baby-milestones.md, from src/lib/everyday/baby-milestones.ts.
// Run: node --experimental-transform-types scripts/blog-figures/baby-milestones-guide.mjs
import fs from 'node:fs';
import { STAGES, CATS } from '../../src/lib/everyday/baby-milestones.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/baby-milestones.md', import.meta.url);
const x = STAGES.map((s) => s.months);
const s = Object.keys(CATS).map((c) => ({ name: CATS[c].split(' ')[0], kind: 'line', x, y: STAGES.map((st) => st.items[c].length) }));
console.log(STAGES.map((st) => st.months + ':' + Object.values(st.items).map((a) => a.length).join('/')).join(' '));
const fig = chart({ title: 'Milestones listed at each age', xLabel: 'Age (months)', yLabel: 'Items on the list', series: s, xDomain: [0, 60], yDomain: [0, 7], height: 280,
  desc: 'Number of milestones per area on each CDC 2022 checklist from 2 to 60 months.' });
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'counts', figure(fig, 'From STAGES in the baby milestones tool: how many milestones each of the four areas lists at every checklist age. The counts vary from list to list, which is only how the CDC wrote them; it is a count of listed items, not a measure of any child.'));
fs.writeFileSync(ART, md); console.log('KB', (fig.length / 1024).toFixed(1));
