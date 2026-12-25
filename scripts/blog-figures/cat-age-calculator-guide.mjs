// Figure for src/blog/guides/cat-age-calculator.md, from the tool's own maths (src/lib/everyday/cat-age-calculator.ts).
// Run: node --experimental-transform-types scripts/blog-figures/cat-age-calculator-guide.mjs
import fs from 'node:fs';
import { humanYears } from '../../src/lib/everyday/cat-age-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/cat-age-calculator.md', import.meta.url);
console.log(humanYears(114), humanYears(60), humanYears(144), humanYears(240));
const M = Array.from({ length: 241 }, (_, i) => i);
const fig = chart({
  title: 'Cat age in human years', xLabel: 'Cat age (years)', yLabel: 'Human years',
  series: [{ name: 'Human years', kind: 'line', x: M.map((m) => m / 12), y: M.map((m) => +humanYears(m).toFixed(2)) }],
  vlines: [{ x: 1, text: 'Young adult' }, { x: 6, text: 'Mature', dy: 14 }, { x: 11, text: 'Senior', dy: 28 }],
  xDomain: [0, 20], yDomain: [0, 100], height: 300,
  desc: 'Human years climb steeply to 24 at age 2, then four a year: 36 at 5, 64 at 12 and 88 at 20.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cat', figure(fig, 'Human-equivalent age from humanYears() in src/lib/everyday/cat-age-calculator.ts, from birth to 20 years. Dashed lines mark the start of the AAHA/AAFP stages (young adult 1, mature 6 to 7, senior 11 years). An estimate, not veterinary advice.'));
fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
