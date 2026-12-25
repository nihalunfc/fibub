// Figure for src/blog/guides/stain-removal-guide.md, made with the tool's own logic (src/lib/everyday/stain-removal-guide.ts).
// Run: node --experimental-transform-types scripts/blog-figures/stain-removal-guide-guide.mjs
import fs from 'node:fs';
import { plan, STAINS, FABRICS } from '../../src/lib/everyday/stain-removal-guide.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/stain-removal-guide.md', import.meta.url);
const ids = Object.keys(STAINS), fabs = Object.keys(FABRICS);
const changed = (f) => ids.filter((s) => JSON.stringify(plan(s, f).steps) !== JSON.stringify(STAINS[s].steps)).length;
const Y = fabs.map(changed);
fabs.forEach((f, i) => console.log(i + 1, f, Y[i], 'of', ids.length));
const fig = chart({
  title: `Stains (of ${ids.length}) whose steps change, by fabric`, xLabel: 'Fabric number (see caption)', yLabel: 'Stains with changed steps',
  series: [{ name: 'Stains changed', kind: 'dots', x: fabs.map((_, i) => i + 1), y: Y }],
  xDomain: [0, 8], yDomain: [0, 20], height: 300,
  desc: `Stains whose removal steps change for each fabric: ${fabs.map((f, i) => `${FABRICS[f].name} ${Y[i]}`).join('; ')}.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'fabrics', figure(fig, `From plan() in src/lib/everyday/stain-removal-guide.ts: fabrics 1 cotton, 2 polyester, 3 spandex, 4 wool, 5 silk, 6 acetate, 7 dry clean only. For each of the ${ids.length} stains, do the steps differ from the plain washable-cotton steps? Bleach rules, water temperature and dry-clean-only all count.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
