// Figure for src/blog/guides/hazard-ratio-to-absolute-risk.md: absolute gain in event-free % against the control
// group's event-free %, for three hazard ratios, from hrToAbsolute() in src/lib/sci/survtools.ts.
// Run: node scripts/blog-figures/hazard-ratio-to-absolute-risk-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { hrToAbsolute } from '../../src/lib/sci/survtools.ts';

const ART = new URL('../../src/blog/guides/hazard-ratio-to-absolute-risk.md', import.meta.url);
const s0 = Array.from({ length: 50 }, (_, i) => 1 + i * 2); // 1 % to 99 %
const svg = chart({
  title: 'Absolute benefit of the same hazard ratio at different baselines', xLabel: 'Control group event-free (%)', yLabel: 'Extra event-free (percentage points)',
  series: [0.5, 0.7, 0.85].map((hr, i) => ({ name: `HR ${hr}`, kind: 'line', x: s0, y: s0.map((s) => +(hrToAbsolute(s / 100, hr).diff * 100).toFixed(3)), dash: i === 1 ? '5 4' : i === 2 ? '2 3' : undefined })),
  xDomain: [0, 100], yDomain: [0, 27], vlines: [{ x: 60, text: '60 %' }, { x: 90, text: '90 %' }],
  desc: 'For HR 0.7 the gain is 9.9 points when 60 per cent of the control group are event-free but 2.9 points at 90 per cent.', height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'abs', figure(svg, 'Extra percentage points event-free with treatment, S0^HR − S0, for hazard ratios 0.5, 0.7 and 0.85 across control event-free levels from 1 % to 99 %, from the tool\'s own code. Assumes the hazard ratio is constant over time.'));
fs.writeFileSync(ART, md);
const peak = Math.max(...s0.map((s) => hrToAbsolute(s / 100, 0.5).diff * 100));
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', 'peak HR0.5', peak.toFixed(1));
