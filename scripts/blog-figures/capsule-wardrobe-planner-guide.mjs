// Figure for src/blog/guides/capsule-wardrobe-planner.md, made with the tool's own maths (src/lib/everyday/capsule-wardrobe-planner.ts).
// Run: node --experimental-transform-types scripts/blog-figures/capsule-wardrobe-planner-guide.mjs
import fs from 'node:fs';
import { outfits } from '../../src/lib/everyday/capsule-wardrobe-planner.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/capsule-wardrobe-planner.md', import.meta.url);
const base = { tops: 5, bottoms: 3, dresses: 0, shoes: 2, layers: 2 };
const X = [0, 1, 2, 3, 4, 5];
const add = (k) => X.map((n) => outfits({ ...base, [k]: base[k] + n }));
const S = { tops: add('tops'), bottoms: add('bottoms'), shoes: add('shoes'), layers: add('layers') };
console.log(S);
const fig = chart({
  title: 'Outfits as you add pieces to 5 tops, 3 bottoms, 2 shoes, 2 layers', xLabel: 'Pieces added of one kind', yLabel: 'Outfits',
  series: [
    { name: 'Add bottoms', x: X, y: S.bottoms },
    { name: 'Add shoes', x: X, y: S.shoes, dash: '5 4' },
    { name: 'Add layers', x: X, y: S.layers, dash: '2 3' },
    { name: 'Add tops', x: X, y: S.tops },
  ],
  xDomain: [0, 5], yDomain: [0, 360], xTicks: X, height: 300,
  desc: `Outfits from outfits(): starting at 90. Adding 5 bottoms gives ${S.bottoms[5]}, 5 pairs of shoes ${S.shoes[5]}, 5 layers ${S.layers[5]}, 5 tops ${S.tops[5]}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'adds', figure(fig, 'Outfit counts from outfits() in src/lib/everyday/capsule-wardrobe-planner.ts: (tops x bottoms + dresses) x shoes x (layers + 1), adding up to 5 pieces of one kind at a time to a 12-piece start.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
