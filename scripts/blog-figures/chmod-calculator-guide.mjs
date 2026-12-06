// Figure for src/blog/guides/chmod-calculator.md, made with the Chmod calculator's own code (src/lib/everyday/chmod.ts: umaskFile).
// Run: node scripts/blog-figures/chmod-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { umaskFile } from '../../src/lib/everyday/chmod.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/chmod-calculator.md', import.meta.url);
// Last umask digit d = 0..7 (the "others" digit); new files start at 666.
const d = [0, 1, 2, 3, 4, 5, 6, 7];
const real = d.map((x) => umaskFile(x) & 7);   // bits switched off: 6 AND NOT d
const naive = d.map((x) => 6 - x);             // plain subtraction, for comparison only
console.log(JSON.stringify({ real, naive }));
const svg = chart({
  title: 'New file\'s "others" digit for each umask digit', xLabel: 'Last digit of the umask', yLabel: 'Others digit of new files',
  series: [{ name: 'Real rule (bits removed)', kind: 'dots', x: d, y: real, size: 4.5 }, { name: 'Plain subtraction (wrong)', kind: 'line', x: d, y: naive, dash: '5 4' }],
  xTicks: d, yTicks: [-1, 0, 1, 2, 3, 4, 5, 6], xDomain: [-0.3, 7.3], yDomain: [-1.3, 6.5], hlines: [{ y: 0, text: '' }],
  desc: 'For umask digits 0, 2, 4 and 6 the two agree; for 1, 3, 5 and 7 subtraction gives 5, 3, 1 and -1 while the real rule gives 6, 4, 2 and 0.', height: 270,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'umask', figure(svg, 'Files start at 6 (rw-) for others. umaskFile() from the tool switches off the umask\'s bits; subtraction is shown only to compare. They differ whenever the umask digit is odd.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
