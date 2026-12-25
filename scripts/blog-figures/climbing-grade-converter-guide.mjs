// Figures for src/blog/guides/climbing-grade-converter.md, made with src/lib/everyday/climbing-grade-converter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/climbing-grade-converter-guide.mjs
import fs from 'node:fs';
import { ROUTES, BOULDERS } from '../../src/lib/everyday/climbing-grade-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/climbing-grade-converter.md', import.meta.url);
const idx = ROUTES.map((_, i) => i);
const keyIdx = ['5a', '6a', '7a', '8a', '9a'].map((g) => ROUTES.findIndex((r) => r.french === g));
const fig1 = chart({
  title: 'Ewbank number against the French grade', xLabel: 'French grade', yLabel: 'Ewbank grade',
  series: [{ name: 'Ewbank', kind: 'line', x: idx, y: ROUTES.map((r) => r.ewbank) }],
  xDomain: [0, ROUTES.length - 1], xTicks: keyIdx, xFmt: (t) => ROUTES[t]?.french ?? '', desc: 'Ewbank rises roughly one number per French half-step from 5c up to 9c.', height: 280,
});
const bidx = BOULDERS.map((_, i) => i);
const vnum = BOULDERS.map((b) => (b.v === 'VB' ? -1 : Number(b.v.slice(1))));
const bkey = ['4', '6A', '7A', '8A'].map((g) => BOULDERS.findIndex((b) => b.font === g));
const fig2 = chart({
  title: 'V grade against the Font grade', xLabel: 'Fontainebleau grade', yLabel: 'V grade (number)',
  series: [{ name: 'V', kind: 'step', x: bidx, y: vnum }],
  xDomain: [0, BOULDERS.length - 1], xTicks: bkey, xFmt: (t) => BOULDERS[t]?.font ?? '', desc: 'The V grade has flat spots where two Font grades share one V grade, for example 6A and 6A+ are both V3.', height: 280,
});
const r = (f) => ROUTES.find((x) => x.french === f);
console.log(JSON.stringify({ b6: r('6b'), a7: r('7a'), rows: ROUTES.length, bould: BOULDERS.length }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'routes', figure(fig1, 'Figure 1. The converter\'s table: Ewbank number for each rope grade from French 4a to 9c. An approximate chart value, not a measurement.'));
  md = inject(md, 'boulders', figure(fig2, 'Figure 2. The converter\'s table for bouldering: the V grade for each Fontainebleau grade (VB shown as -1). Flat steps are Font grades that share one V grade.'));
  fs.writeFileSync(ART, md); console.log('Charts written', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
