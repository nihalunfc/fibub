// Figure for src/blog/guides/nottingham-prognostic-index.md: NPI against size for three grade and node combinations,
// from npi() in src/lib/sci/breast.ts. Run: node scripts/blog-figures/nottingham-prognostic-index-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { npi } from '../../src/lib/sci/breast.ts';

const ART = new URL('../../src/blog/guides/nottingham-prognostic-index.md', import.meta.url);
const sizes = Array.from({ length: 60 }, (_, i) => i + 1);
const combos = [['Grade 3, 4 or more nodes', 3, 5], ['Grade 2, 1 to 3 nodes', 2, 2], ['Grade 1, no nodes', 1, 0]];
const svg = chart({
  title: 'NPI by size for three grade and node combinations', xLabel: 'Invasive size (mm)', yLabel: 'NPI',
  series: combos.map(([name, g, n], i) => ({ name, kind: 'line', x: sizes, y: sizes.map((s) => +npi(s, g, n).score.toFixed(3)), dash: i === 1 ? '5 4' : i === 2 ? '2 3' : undefined })),
  xDomain: [0, 60], yDomain: [1.5, 7.5],
  hlines: [{ y: 2.4, text: 'Excellent / Good' }, { y: 3.4, text: 'Good / Moderate I' }, { y: 4.4, text: 'Moderate I / II' }, { y: 5.4, text: 'Moderate II / Poor' }],
  desc: 'Three parallel lines, each rising 0.2 per centimetre; grade and nodes move a tumour across whole groups.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'npi', figure(svg, 'NPI from the tool\'s own code for sizes from 1 to 60 mm. Horizontal lines are the boundaries of the five Nottingham groups.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', npi(50, 1, 0).score, npi(10, 3, 4).score, npi(15, 1, 0).group.id);
