// Figure for src/blog/guides/cgpa-to-percentage.md, made with the converter's own code (src/lib/everyday/cgpa-to-percentage.ts).
// Run: node scripts/blog-figures/cgpa-to-percentage-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { byId, toPercent, toCgpa, marks } from '../../src/lib/everyday/cgpa-to-percentage.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/cgpa-to-percentage.md', import.meta.url);
const IDS = [['cbse', 'CBSE × 9.5'], ['vtu', 'VTU'], ['mu10', 'Mumbai 10-pt'], ['x10', 'CGPA × 10']];
for (const [id] of IDS) console.log(id, JSON.stringify(toPercent(byId(id), 7.6)), JSON.stringify(toCgpa(byId(id), 70)));
console.log(JSON.stringify(marks([{ got: 68, of: 100 }, { got: 41, of: 50 }, { got: 55, of: 75 }, { got: 88, of: 100 }])));

const C = Array.from({ length: 11 }, (_, i) => 5 + i * 0.5);
const fig = chart({
  title: 'The same CGPA under four rules', xLabel: 'CGPA out of 10', yLabel: 'Percentage',
  series: IDS.map(([id, name], i) => ({ name, kind: 'line', x: C, y: C.map((c) => toPercent(byId(id), c).value), dash: i % 2 ? '5 4' : undefined })),
  xDomain: [5, 10], yDomain: [35, 100], hlines: [{ y: 70, text: '70 % cut-off' }], vlines: [{ x: 7.6, text: 'Ananya, 7.6' }], height: 290,
  desc: `At CGPA 7.6: ${IDS.map(([id, n]) => `${n} ${toPercent(byId(id), 7.6).value} %`).join(', ')}. At CGPA 10 the Mumbai rule gives ${toPercent(byId('mu10'), 10).value} % and VTU ${toPercent(byId('vtu'), 10).value} %.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rules', figure(fig, 'Percentage for CGPA 5 to 10 under four of the rules in the converter, from toPercent(). The lines are not parallel: Mumbai\'s 10-point rule is the flattest, so it is just above VTU below a CGPA of about 6.4 and below the other three above it. Only your own university\'s rule counts.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
