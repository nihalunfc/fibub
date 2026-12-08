// Figure for src/blog/guides/yarn-calculator.md, made with the tool's own maths (src/lib/everyday/yarn-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/yarn-calculator-guide.mjs
import fs from 'node:fs';
import { calc, WEIGHTS, PROJECTS } from '../../src/lib/everyday/yarn-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/yarn-calculator.md', import.meta.url);
const dims = PROJECTS.sweater.sizes['Adult M (40 in)'];
const ws = Object.keys(WEIGHTS).sort((a, b) => WEIGHTS[a].gauge - WEIGHTS[b].gauge);
const X = ws.map((w) => WEIGHTS[w].gauge);
const yd = (w, craft) => Math.round(calc({ project: 'sweater', dimsIn: dims, weight: w, craft, skeinYd: 200 }).totalYd);
for (const w of ws) console.log(w, WEIGHTS[w].gauge, yd(w, 'knit'), yd(w, 'crochet'));
const fig = chart({
  title: 'Yarn for an adult medium sweater, by yarn weight', xLabel: 'Knit gauge (stitches in 4 inches)', yLabel: 'Yards with 10% spare',
  series: [
    { name: 'Crochet', kind: 'line', x: X, y: ws.map((w) => yd(w, 'crochet')), dash: '5 4' },
    { name: 'Knit', kind: 'line', x: X, y: ws.map((w) => yd(w, 'knit')) },
  ],
  xDomain: [0, 40], yDomain: [0, 4000], height: 300,
  desc: `Yards rise in a straight line with gauge. Knit: jumbo (6) ${yd('jumbo', 'knit')}, super bulky (9) ${yd('superbulky', 'knit')}, worsted (18) ${yd('medium', 'knit')}, fingering (30) ${yd('superfine', 'knit')}, lace (36) ${yd('lace', 'knit')} yards. Crochet is 1.3 times as much.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'weights', figure(fig, 'From calc() in src/lib/everyday/yarn-calculator.ts: a 40 inch chest sweater (1,399 square inches) at the middle of each Craft Yarn Council gauge range, 0.05 yards per square inch for each stitch in 4 inches, 10% spare. The 0.05 and the 1.3 for crochet are fibub estimates.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
