// Figure for src/blog/guides/aspect-ratio-calculator.md, made with the tool's own maths (src/lib/everyday/aspect-ratio-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/aspect-ratio-calculator-guide.mjs
import fs from 'node:fs';
import { simplify, nearestCommon, heightFor, fit } from '../../src/lib/everyday/aspect-ratio-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/aspect-ratio-calculator.md', import.meta.url);
console.log(simplify(1920, 1080), nearestCommon(1366, 768), heightFor(1600, 4 / 3));
for (const r of [2.39, 4 / 3, 9 / 16]) { const f = fit(1920, 1080, r); console.log(r.toFixed(2), f.kind, f.w.toFixed(1), f.h.toFixed(1), f.barX.toFixed(1), f.barY.toFixed(1), (f.w * f.h / (1920 * 1080) * 100).toFixed(0) + '%'); }
const R = Array.from({ length: 33 }, (_, i) => +(1 + i * 0.05).toFixed(2)).filter((r) => r <= 2.6);
const fill = R.map((r) => { const f = fit(1920, 1080, r); return +(f.w * f.h / (1920 * 1080) * 100).toFixed(1); });
const R2 = [0.5, 0.75, ...R]; const fill2 = [0.5, 0.75, ...R].map((r) => { const f = fit(1920, 1080, r); return +(f.w * f.h / (1920 * 1080) * 100).toFixed(1); });
const fig = chart({
  title: 'Share of a 1920 x 1080 screen a picture fills', xLabel: 'Picture ratio (width / height)', yLabel: 'Screen filled (%)',
  series: [{ name: 'Picture area', kind: 'line', x: R2, y: fill2 }], xDomain: [0.5, 2.6], yDomain: [0, 100],
  vlines: [{ x: 16 / 9, text: '16:9 fills all' }, { x: 2.39, text: '2.39:1', left: false }], xFmt: (t) => t.toFixed(1), height: 280,
  desc: `A 16:9 picture fills 100 % of a 16:9 screen. A 4:3 picture fills ${fill2[R2.indexOf(1.35) >= 0 ? R2.indexOf(1.35) : 0]} % near 1.35, a 2.39:1 film ${(fit(1920, 1080, 2.39).h / 10.8).toFixed(0)} % and a 9:16 phone video 32 %.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'fill', figure(fig, 'How much of a 1920 x 1080 screen a picture covers for each picture ratio, from fit() in the calculator. The curve peaks at 100 percent at 16:9 (1.78): wider pictures get letterbox bars, narrower ones get pillarbox bars.'));
fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
