// Figure for src/blog/guides/asphalt-calculator.md, made with the tool's own maths (src/lib/everyday/asphalt-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/asphalt-calculator-guide.mjs
import fs from 'node:fs';
import { tons } from '../../src/lib/everyday/asphalt-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/asphalt-calculator.md', import.meta.url);
const TH = [1, 1.5, 2, 2.5, 3, 3.5, 4];
const line = (extra, name, dash) => ({ name, kind: 'line', x: TH, y: TH.map((t) => +tons(1440, t, 145, extra).total.toFixed(2)), dash });
const fig = chart({
  title: 'Asphalt for a 1,440 sq ft driveway', xLabel: 'Compacted thickness (in)', yLabel: 'Asphalt (US tons)',
  series: [line(0, 'Exact weight', '5 4'), line(10, 'With 10% extra')],
  xDomain: [1, 4], yDomain: [0, 40], height: 300,
  desc: 'Tons rise in a straight line with thickness. At 3 inches the drive needs 26.1 tons exactly, or 28.7 tons with 10% extra.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'thickness', figure(fig, 'US tons for a 1,440 sq ft driveway at 145 lb/ft3 from tons() in src/lib/everyday/asphalt-calculator.ts. The dashed line is the exact weight; the solid line adds the 10% allowance.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
