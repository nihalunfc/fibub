// Figure for src/blog/guides/reference-list-checker.md, made with the Reference list checker's own rules
// (src/lib/reference-list-checker.ts: checkList). Run: node scripts/blog-figures/reference-list-checker-guide.mjs
import fs from 'node:fs';
import { checkList } from '../../src/lib/reference-list-checker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/reference-list-checker.md', import.meta.url);
const show = (refs, st) => checkList(refs, st).results.map((r) => r.issues.map((i) => `${i.level}: ${i.msg}`));
// Our worked example (made-up sources).
const LIST = [
  'Okafor, Chinedu, and Lee, H. (2021) Urban trees and summer heat. *Journal of City Climate*, 8(2), 101-118. https://dx.doi.org/10.5555/jcc.2021.08',
  'Garcia, M. L. (2019). *Soil for beginners*. Green Press.',
  'Baker, T., & Ito, Y. (2022). Rainfall and roofs. *Water Notes*, 3(1), 12–20. https://doi.org/10.5555/wn.3.1',
];
console.log(JSON.stringify(show(LIST, 'apa'), null, 1));
// Figure: start from a clean APA reference and add one fault at a time; count what each style's rules report.
const steps = [
  ['Clean', 'Okafor, C., & Lee, H. (2021). Urban trees and summer heat. *Journal of City Climate*, 8(2), 101–118. https://doi.org/10.5555/jcc.2021.08'],
  ['+ full first name', 'Okafor, Chinedu, & Lee, H. (2021). Urban trees and summer heat. *Journal of City Climate*, 8(2), 101–118. https://doi.org/10.5555/jcc.2021.08'],
  ['+ "and"', 'Okafor, Chinedu, and Lee, H. (2021). Urban trees and summer heat. *Journal of City Climate*, 8(2), 101–118. https://doi.org/10.5555/jcc.2021.08'],
  ['+ no stop after year', 'Okafor, Chinedu, and Lee, H. (2021) Urban trees and summer heat. *Journal of City Climate*, 8(2), 101–118. https://doi.org/10.5555/jcc.2021.08'],
  ['+ hyphen in pages', 'Okafor, Chinedu, and Lee, H. (2021) Urban trees and summer heat. *Journal of City Climate*, 8(2), 101-118. https://doi.org/10.5555/jcc.2021.08'],
  ['+ dx.doi.org', 'Okafor, Chinedu, and Lee, H. (2021) Urban trees and summer heat. *Journal of City Climate*, 8(2), 101-118. https://dx.doi.org/10.5555/jcc.2021.08'],
];
const apaN = steps.map(([, s]) => checkList([s], 'apa').results[0].issues.length), mlaN = steps.map(([, s]) => checkList([s], 'mla').results[0].issues.length);
steps.forEach(([n, s], i) => console.log(n, 'APA', apaN[i], 'MLA', mlaN[i], show([s], 'mla')[0].join(' | ')));
const x = steps.map((_, i) => i);
const fig = chart({
  title: 'Faults found as mistakes are added', xLabel: 'Mistakes added to a clean APA reference', yLabel: 'Notes from the checker',
  series: [{ name: 'Checked as APA 7', kind: 'dots', x, y: apaN, size: 5 }, { name: 'Checked as MLA 9', kind: 'dots', x: x.map((v) => v + 0.12), y: mlaN, size: 4 }],
  xTicks: x, xFmt: (t) => String(t), xDomain: [-0.5, 5.6], yDomain: [0, 6], yTicks: [0, 1, 2, 3, 4, 5, 6],
  desc: `APA notes rise from ${apaN[0]} to ${apaN.at(-1)}; the same text checked as MLA gets ${mlaN[0]} to ${mlaN.at(-1)}.`, height: 250,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'faults', figure(fig, `One made-up reference, with mistakes added one at a time (${steps.slice(1).map(([n], i) => `${i + 1} ${n.replace('+ ', '')}`).join(', ')}), counted by the checker's own checkList(). A correct APA reference still draws MLA notes, because the two styles differ.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
