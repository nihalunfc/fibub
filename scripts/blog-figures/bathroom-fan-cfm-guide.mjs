// Figure for src/blog/guides/bathroom-fan-cfm.md, from src/lib/everyday/bathroom-fan-cfm.ts.
// Run: node --experimental-transform-types scripts/blog-figures/bathroom-fan-cfm-guide.mjs
import fs from 'node:fs';
import { bathroom } from '../../src/lib/everyday/bathroom-fan-cfm.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/bathroom-fan-cfm.md', import.meta.url);
const A = [30, 45, 60, 80, 100, 120, 140, 160];
const need = (ceilFt) => A.map((sqft) => Math.round(bathroom({ sqft, ceilFt, counts: { toilet: 1, shower: 1 } }).need));
const e8 = need(8), e10 = need(10);
console.log(e8.join(','), e10.join(','));
const fig = chart({
  title: 'Fan CFM for a bathroom with a toilet and a shower', xLabel: 'Floor area (sq ft)', yLabel: 'CFM needed',
  series: [{ name: '8 ft ceiling', kind: 'line', x: A, y: e8 }, { name: '10 ft ceiling', kind: 'line', x: A, y: e10 }],
  xDomain: [0, 160], yDomain: [0, 220], height: 280,
  desc: `A 60 sq ft room needs ${e8[2]} CFM with an 8 ft ceiling and ${e10[2]} with a 10 ft one; at 160 sq ft the figures are ${e8[7]} and ${e10[7]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cfm', figure(fig, `From bathroom() in the bathroom fan CFM tool, one toilet and one shower. Up to 100 sq ft the area rule applies (at least 50 CFM); above it the fixture total (100 CFM) is used, and ceilings over 8 ft also check 8 air changes an hour.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
