// Figure for src/blog/guides/amps-to-watts.md, from src/lib/everyday/amps-to-watts.ts.
// Run: node --experimental-transform-types scripts/blog-figures/amps-to-watts-guide.mjs
import fs from 'node:fs';
import { solve } from '../../src/lib/everyday/amps-to-watts.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/amps-to-watts.md', import.meta.url);
const A = Array.from({ length: 21 }, (_, i) => i);
const w = (sys, v, pf) => A.map((a) => +(solve(sys, v, pf, 'amps', a).watts / 1000).toFixed(3));
const s = { dc: w('dc', 12, 1), one: w('ac1', 230, 0.9), three: w('ac3', 400, 0.8) };
console.log(s.dc[20], s.one[10], s.three[20], solve('ac3', 400, 0.8, 'amps', 20).kva);
const fig = chart({
  title: 'Power drawn by 0 to 20 amps', xLabel: 'Current (amps)', yLabel: 'Power (kW)',
  series: [{ name: '3-phase 400 V, PF 0.8', kind: 'line', x: A, y: s.three }, { name: '1-phase 230 V, PF 0.9', kind: 'line', x: A, y: s.one }, { name: 'DC 12 V', kind: 'line', x: A, y: s.dc }],
  xDomain: [0, 20], yDomain: [0, 12], height: 280,
  desc: `At 20 A: ${s.three[20]} kW on three-phase 400 V (PF 0.8), ${s.one[20]} kW on single-phase 230 V (PF 0.9), ${s.dc[20]} kW on 12 V DC.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'power', figure(fig, 'Power from 0 to 20 A, from solve() in the amps to watts converter. Voltage is what separates the lines: the same 20 A is 0.24 kW on a 12 V battery, 4.14 kW at a 230 V socket and 11.09 kW on three-phase 400 V.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
