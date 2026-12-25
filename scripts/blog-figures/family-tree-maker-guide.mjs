// Figure for src/blog/guides/family-tree-maker.md, made with the family tree maker's own code (src/lib/everyday/family-tree-maker.ts).
// Run: node --experimental-transform-types scripts/blog-figures/family-tree-maker-guide.mjs
import fs from 'node:fs';
import { parseTree, layout, toGedcom, fromGedcom } from '../../src/lib/everyday/family-tree-maker.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/family-tree-maker.md', import.meta.url);
const example = `Anna Lee, 1930-2010, f\nRaj Rao, 1928-2001, m\nAnna Lee + Raj Rao = Meera Rao, Dev Rao\nMeera Rao, 1955, f\nTom Becker, 1953, m\nMeera Rao + Tom Becker = Sara Becker, Leo Becker\nDev Rao + Pia Shah = Ian Rao`;
const t = parseTree(example), l = layout(t), ged = toGedcom(t, new Date(Date.UTC(2026, 11, 8))), back = fromGedcom(ged);
console.log('example', t.people.length, t.fams.length, l.gens, l.width, l.height, 'gedcom lines', ged.trim().split('\n').length, 'roundtrip', back.people.length, back.fams.length);
const N = Array.from({ length: 10 }, (_, i) => i + 1);
const kids = (n, partner) => { const c = Array.from({ length: n }, (_, i) => 'Child' + (i + 1)); return parseTree(['Mum + Dad = ' + c.join(', '), ...(partner ? c.map((x, i) => `${x} + Partner${i + 1}`) : [])].join('\n')); };
const alone = N.map((n) => layout(kids(n, false)).width), paired = N.map((n) => layout(kids(n, true)).width);
console.log('alone', alone.join(','), '\npaired', paired.join(','));
const fig = chart({
  title: 'Drawing width by number of children', xLabel: 'Children of one couple', yLabel: 'Width of the drawing (px)',
  series: [{ name: 'Children alone', kind: 'line', x: N, y: alone }, { name: 'Each child with a partner', kind: 'line', x: N, y: paired, dash: '5 4' }],
  xDomain: [1, 10], yDomain: [0, 3500], yFmt: (v) => String(v), height: 280,
  desc: `The drawing is ${alone[0]} px wide with 1 child, ${alone[3]} px with 4 and ${alone[9]} px with 10; when every child also has a partner it grows to ${paired[3]} px with 4 children and ${paired[9]} px with 10.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'width', figure(fig, 'Width of the family tree drawing from layout() for one couple with 1 to 10 children. Each child is a 150 px box with a 30 px gap; adding a partner for every child makes each family twice as wide, so wide families need the PDF or a larger paper size.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
