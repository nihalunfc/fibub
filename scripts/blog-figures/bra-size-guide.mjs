// Figures for src/blog/guides/bra-size.md, made with the tool's own code (src/lib/everyday/bra-size.ts: calc).
// Run: node --experimental-transform-types scripts/blog-figures/bra-size-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { calc } from '../../src/lib/everyday/bra-size.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/bra-size.md', import.meta.url);
const busts = Array.from({ length: 41 }, (_, i) => 80 + i); // 80 to 120 cm
const line = (under) => ({ x: busts, y: busts.map((b) => { const r = calc(under, b, 'cm'); return 'diff' in r ? r.diff : NaN; }) });
const unders = [70, 76, 82, 88];
const fig = chart({
  title: 'Cup step for the same bust with different bands', xLabel: 'Bust (cm)', yLabel: 'Cup step (0 = AA, 1 = A, 2 = B ...)',
  series: unders.map((u) => ({ name: `Under-bust ${u} cm`, kind: 'line', ...line(u) })),
  xDomain: [80, 120], yDomain: [0, 12], yTicks: [0, 2, 4, 6, 8, 10, 12], desc: 'For a fixed bust, a bigger under-bust gives a smaller cup step, because the cup step is the bust minus the band in inches.', height: 300,
});
const ex = (u, b) => calc(u, b, 'cm');
console.log(JSON.stringify({ ex: ex(82, 98), sameBust: unders.map((u) => { const r = ex(u, 98); return [u, r.uk, r.us, r.eu, r.au]; }) }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cupstep', figure(fig, 'Figure 1. calc() from the bra size tool, asked for every whole centimetre of bust from 80 to 120 with four under-bust measurements. The lines climb in steps because the band is a whole even number and the cup step is rounded to a whole inch.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
