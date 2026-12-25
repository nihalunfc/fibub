// Figure for src/blog/guides/microwave-time-converter.md, made with the tool's own code (src/lib/everyday/microwave-time-converter.ts).
// Run: node --experimental-transform-types scripts/blog-figures/microwave-time-converter-guide.mjs
import fs from 'node:fs';
import { convert } from '../../src/lib/everyday/microwave-time-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/microwave-time-converter.md', import.meta.url);
for (const w of [700, 800, 900, 1000, 1200]) { const r = convert({ min: 3, sec: 30, recipeW: 1100, yourW: w }); console.log(w, r.clock, r.steps); }
console.log(convert({ min: 0, sec: 30, recipeW: 1100, yourW: 700 }).clock, convert({ min: 3, sec: 0, recipeW: 1100, yourW: 700 }).clock);
const w = [600, 700, 800, 900, 1000, 1100, 1200];
const line = (min, sec) => w.map((y) => convert({ min, sec, recipeW: 1100, yourW: y }).seconds);
const fig = chart({
  title: 'Time for packages written for 1,100 W', xLabel: 'Your microwave (watts)', yLabel: 'Seconds',
  series: [
    { name: '3:30 package', kind: 'line', x: w, y: line(3, 30) },
    { name: '1:00 package', kind: 'line', x: w, y: line(1, 0) },
  ],
  xDomain: [600, 1200], yDomain: [0, 400], height: 280,
  desc: `A 3:30 package at 1,100 W takes ${convert({ min: 3, sec: 30, recipeW: 1100, yourW: 800 }).clock} at 800 W and ${convert({ min: 3, sec: 30, recipeW: 1100, yourW: 600 }).clock} at 600 W; a 1:00 package takes ${convert({ min: 1, sec: 0, recipeW: 1100, yourW: 800 }).clock} at 800 W.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'watts', figure(fig, 'Seconds needed at 600 to 1,200 watts for a 3:30 and a 1:00 package written for 1,100 W, from the converter\'s own code. The curve bends because time is in proportion to one over the watts.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
