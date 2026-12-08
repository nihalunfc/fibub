// Figure for src/blog/guides/bike-tyre-pressure.md, made with src/lib/everyday/bike-tyre-pressure.ts.
// Run: node --experimental-transform-types scripts/blog-figures/bike-tyre-pressure-guide.mjs
import fs from 'node:fs';
import { pressures } from '../../src/lib/everyday/bike-tyre-pressure.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/bike-tyre-pressure.md', import.meta.url);
const W = [25, 28, 32, 35, 38, 40, 42, 45];
const base = { riderKg: 75, bikeKg: 9, kitKg: 2, rearPct: 55 };
const rear = (w, surface, tubeless) => pressures({ ...base, widthMm: w, surface, tubeless }).rear;
const s = (name, surface, tubeless, dash) => ({ name, kind: 'line', x: W, y: W.map((w) => rear(w, surface, tubeless)), dash });
console.log(rear(25, 'road', false), rear(32, 'road', false), rear(40, 'road', false), rear(40, 'gravel', true));
const fig = chart({
  title: 'Rear tyre pressure by tyre width (86 kg total)', xLabel: 'Tyre width (mm)', yLabel: 'Rear pressure (psi)',
  series: [s('Road, tubes', 'road', false), s('Gravel, tubeless', 'gravel', true, '5 4')], xDomain: [25, 45], xTicks: [25, 30, 35, 40, 45],
  desc: `For an 86 kg load the rear tyre pressure falls from ${rear(25, 'road', false).toFixed(0)} psi at 25 mm to ${rear(32, 'road', false).toFixed(0)} psi at 32 mm on the road.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'width', figure(fig, 'Made with pressures() in src/lib/everyday/bike-tyre-pressure.ts. fibub\'s own estimate, not the Berto or SILCA method.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
