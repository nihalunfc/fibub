// Figure for src/blog/guides/string-lights-calculator.md, from src/lib/everyday/string-lights-calculator.ts.
// Run: node --experimental-transform-types scripts/blog-figures/string-lights-calculator-guide.mjs
import fs from 'node:fs';
import { plan, KINDS } from '../../src/lib/everyday/string-lights-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/string-lights-calculator.md', import.meta.url);
const H = [3, 4, 5, 6, 7, 8, 9, 10, 12]; // tree heights, ft
const cost = (kind) => H.map((h) => { const k = KINDS[kind]; const r = plan({ place: 'tree', amount: h, kind, density: 100, spacingIn: 6, wrapped: false, perStrand: k.perStrand, wattsPerLight: k.wattsPerLight, maxStrands: k.maxStrands, volts: 120, hoursPerNight: 6, nights: 40, rate: 0.16 }); return +r.costSeason.toFixed(2); });
const led = cost('led-mini'), inc = cost('inc-mini');
console.log(led, inc);
const fig = chart({
  title: 'Season cost of lighting a tree (100 lights a foot)', xLabel: 'Tree height (ft)', yLabel: 'Season cost',
  series: [{ name: 'Incandescent mini', kind: 'line', x: H, y: inc }, { name: 'LED mini', kind: 'line', x: H, y: led }],
  xDomain: [3, 12], yDomain: [0, 14], height: 280,
  desc: `A 7 ft tree costs ${led[4]} a season in LED minis and ${inc[4]} in incandescent minis (6 hours, 40 nights, 0.16 per kWh).`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'season', figure(fig, `Season cost from plan() in the string lights calculator. A 7 ft tree is ${led[4]} in LED minis and ${inc[4]} in incandescent minis; the gap grows with every extra foot of tree.`));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
