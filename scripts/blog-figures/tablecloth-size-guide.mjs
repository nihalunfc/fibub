// Figure for src/blog/guides/tablecloth-size.md, made with the tool's own maths (src/lib/everyday/tablecloth-size.ts).
// Run: node --experimental-transform-types scripts/blog-figures/tablecloth-size-guide.mjs
import fs from 'node:fs';
import { need, nearestStd, seats, CM_PER_IN } from '../../src/lib/everyday/tablecloth-size.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/tablecloth-size.md', import.meta.url);
const r = { shape: 'round', w: 48, l: 48, drop: 8 };
const m = { shape: 'rect', w: 90 / CM_PER_IN, l: 180 / CM_PER_IN, drop: 30 / CM_PER_IN };
const ms = nearestStd(m);
console.log(need(r), nearestStd(r).pick, nearestStd(r).pickDrop, seats(r), (ms.need.w * CM_PER_IN).toFixed(1), (ms.need.l * CM_PER_IN).toFixed(1), ms.pick, (ms.pickDrop.side * CM_PER_IN).toFixed(1), (ms.pickDrop.end * CM_PER_IN).toFixed(1));
const X = Array.from({ length: 37 }, (_, i) => 48 + i * 2);
const fig = chart({
  title: 'Cloth length for a 30 in wide table, 8 in drop', xLabel: 'Table length (in)', yLabel: 'Cloth length (in)',
  series: [
    { name: 'Needed', kind: 'line', x: X, y: X.map((l) => need({ shape: 'rect', w: 30, l, drop: 8 }).l) },
    { name: 'Shop size', kind: 'step-before', x: X, y: X.map((l) => nearestStd({ shape: 'rect', w: 30, l, drop: 8 }).pick?.[1] ?? null), dash: '5 4' },
  ],
  xDomain: [48, 120], yDomain: [60, 160], height: 300,
  desc: 'The cloth needed grows in a straight line, table length plus 16 in. The shop cloth picked jumps in steps: 70, 84, 102, 120 and 144 in, so each end hangs 0 to 11 in further than the 8 in asked for.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'steps', figure(fig, 'need() and nearestStd() from src/lib/everyday/tablecloth-size.ts for a 30 in wide table, 48 to 120 in long, with an 8 in drop. The shop sizes are common retail sizes, not a standard.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
