// Figure for src/blog/guides/heating-oil-tank.md, from src/lib/everyday/heating-oil-tank.ts.
// Run: node --experimental-transform-types scripts/blog-figures/heating-oil-tank-guide.mjs
import fs from 'node:fs';
import { fillFraction } from '../../src/lib/everyday/heating-oil-tank.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/heating-oil-tank.md', import.meta.url);
const D = Array.from({ length: 21 }, (_, i) => i * 5);
const pct = (shape, d) => +(fillFraction(shape, d / 100, 1, shape === 'oval' ? 27 / 44 : 1) * 100).toFixed(1);
const s = (name, shape, dash) => ({ name, kind: 'line', x: D, y: D.map((d) => pct(shape, d)), dash });
console.log([25, 50, 75].map((d) => [pct('oval', d), pct('hcyl', d), pct('vcyl', d)].join('/')).join(' | '));
const fig = chart({
  title: 'Share of oil in the tank by share of depth', xLabel: 'Oil depth as a share of tank height (%)', yLabel: 'Share of the oil (%)',
  series: [s('Straight sides (standing)', 'vcyl', '5 4'), s('Oval (275 or 330 gal)', 'oval'), s('Round, lying down', 'hcyl')],
  xDomain: [0, 100], yDomain: [0, 100], height: 300,
  desc: `On a standing round tank depth and oil go together. On an oval tank 25% of the depth holds ${pct('oval', 25)}% of the oil; on a round tank lying down it holds ${pct('hcyl', 25)}%.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'depth', figure(fig, 'Volume share from fillFraction() in src/lib/everyday/heating-oil-tank.ts, with the oval at 44 in high by 27 in wide. The oval and the lying round tank curve because they are narrower near the top and bottom; the dashed line is a straight-sided tank. All three cross at half depth and full.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
