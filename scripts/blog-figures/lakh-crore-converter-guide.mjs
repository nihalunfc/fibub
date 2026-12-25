// Figure for src/blog/guides/lakh-crore-converter.md, from src/lib/docs/numwords.ts (groupDigits) via the converter's maths.
// Run: node --experimental-transform-types scripts/blog-figures/lakh-crore-converter-guide.mjs
import fs from 'node:fs';
import { groupDigits } from '../../src/lib/docs/numwords.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/lakh-crore-converter.md', import.meta.url);
const D = [4, 5, 6, 7, 8, 9, 10, 11, 12];
const commas = (sys) => D.map((d) => (groupDigits('1' + '0'.repeat(d - 1), sys).match(/,/g) || []).length);
const ind = commas('indian'), intl = commas('intl');
console.log(D.join(','), ind.join(','), intl.join(','), groupDigits('1500000000', 'indian'), groupDigits('1500000000', 'intl'));
const fig = chart({
  title: 'Commas needed as a number grows', xLabel: 'Digits in the number', yLabel: 'Commas',
  series: [{ name: 'Indian grouping', kind: 'step', x: D, y: ind }, { name: 'International grouping', kind: 'step', x: D, y: intl, colour: 'var(--c-tools)' }],
  xDomain: [4, 12], yDomain: [0, 5], yTicks: [0, 1, 2, 3, 4, 5], xTicks: D, height: 280,
  desc: `Indian grouping needs ${ind[0]} comma at 4 digits and ${ind[8]} at 12; international grouping needs ${intl[0]} and ${intl[8]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'main', figure(fig, 'Commas counted in the output of groupDigits() for 1, 10, 100 ... up to 12 digits. Indian grouping puts a comma after every two digits once past the first three, so it is never behind international grouping and reaches 5 commas at 12 digits against 3.'));
fs.writeFileSync(ART, md);
