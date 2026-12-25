// Figure for src/blog/guides/clb-converter.md, from src/lib/everyday/clb-converter.ts.
// Run: node --experimental-transform-types scripts/blog-figures/clb-converter-guide.mjs
import fs from 'node:fs';
import { byId, levelOf, SKILLS } from '../../src/lib/everyday/clb-converter.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/clb-converter.md', import.meta.url);
const t = byId('ielts');
const X = []; for (let b = 3.5; b <= 9; b += 0.5) X.push(b);
const series = SKILLS.map((s) => ({ name: s[0].toUpperCase() + s.slice(1), kind: 'step', x: X, y: X.map((b) => Math.max(3, levelOf(t, s, b) || 3)) }));
console.log(SKILLS.map((s) => `${s}: 7.0 -> ${levelOf(t, s, 7)}, 6.0 -> ${levelOf(t, s, 6)}`).join('; '));
const fig = chart({
  title: 'IELTS band to CLB level, by skill', xLabel: 'IELTS band', yLabel: 'CLB level (3 = below 4)',
  series, xDomain: [3.5, 9], yDomain: [3, 10.5], height: 300,
  desc: `The same IELTS band gives different CLB levels by skill: band 7 is CLB ${levelOf(t, 'listening', 7)} in listening, CLB ${levelOf(t, 'speaking', 7)} in speaking and CLB ${levelOf(t, 'reading', 7)} in reading.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bands', figure(fig, 'From levelOf() in the CLB converter, using the IRCC equivalency table for IELTS General Training (checked 2026-12-08 through a stored copy of the page). The lines do not sit on top of each other: listening and reading climb at different bands. Check the official source.'));
fs.writeFileSync(ART, md); console.log('chart KB', (fig.length / 1024).toFixed(1));
