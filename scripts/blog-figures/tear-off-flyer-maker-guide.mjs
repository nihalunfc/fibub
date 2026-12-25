// Figure for src/blog/guides/tear-off-flyer-maker.md, made with the flyer maker's own code (src/lib/everyday/tear-off-flyer-maker.ts).
// Run: node --experimental-transform-types scripts/blog-figures/tear-off-flyer-maker-guide.mjs
import fs from 'node:fs';
import { tabLayout, flyer, DEFAULTS, MIN_TAB_W, PT } from '../../src/lib/everyday/tear-off-flyer-maker.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/tear-off-flyer-maker.md', import.meta.url);
const N = Array.from({ length: 20 }, (_, i) => i + 1);
const a4 = N.map((n) => +tabLayout('a4', n, 55).tabW.toFixed(1)), letter = N.map((n) => +tabLayout('letter', n, 55).tabW.toFixed(1));
console.log('A4', a4.join(','), '\nLetter', letter.join(','));
const f = flyer(DEFAULTS, (t, s, b) => t.length * s * (b ? 0.56 : 0.5) * PT);
console.log('default flyer', f.tabW, f.overflow, f.lines, 'rotated lines', f.ops.filter((o) => o.k === 'text' && o.rot === 90).length);
const fig = chart({
  title: 'Width of each tab by number of tabs', xLabel: 'Tabs across the page', yLabel: 'Width of one tab (mm)',
  series: [{ name: 'A4', kind: 'line', x: N, y: a4 }, { name: 'US Letter', kind: 'line', x: N, y: letter, dash: '5 4' }],
  xDomain: [1, 20], yDomain: [0, 200], hlines: [{ y: MIN_TAB_W, text: `${MIN_TAB_W} mm: the narrowest the tool allows` }], height: 280,
  desc: `Tab width falls from ${a4[0]} mm with 1 tab to ${a4[9]} mm with 10 and ${a4[19]} mm with 20 on A4 (US Letter: ${letter[9]} mm with 10).`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tabs', figure(fig, 'Tab width from tabLayout(): (paper width minus 12 mm margins each side) divided by the number of tabs, for A4 and US Letter. Ten tabs are 18.6 mm wide on A4, enough for two short lines of 12 pt text turned sideways; twenty tabs are 9.3 mm, just over the 9 mm minimum, and fit one narrow line.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
