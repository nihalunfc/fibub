// Figure for src/blog/guides/breast-screening-schedule.md: routine screens a woman has had by each age under each
// programme, from COUNTRIES and screenAges() in src/lib/screening.ts. Run: node scripts/blog-figures/breast-screening-schedule-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { COUNTRIES, screenAges } from '../../src/lib/screening.ts';

const ART = new URL('../../src/blog/guides/breast-screening-schedule.md', import.meta.url);
const label = { us: 'US (mammogram)', 'ca-on': 'Ontario (mammogram)', uk: 'UK (mammogram)', in: 'India (clinical exam)' };
const series = COUNTRIES.map((c, i) => {
  const ages = screenAges(c.rules[0], 0);
  const x = [25, ...ages, 80], y = [0, ...ages.map((_, k) => k + 1), ages.length];
  return { name: label[c.id], kind: 'step', x, y, dash: i === 1 ? '6 4' : i === 3 ? '2 3' : undefined };
});
const svg = chart({
  title: 'Routine screens by age, by programme', xLabel: 'Age (years)', yLabel: 'Screens so far',
  series, xDomain: [25, 80], yDomain: [0, 20],
  desc: 'US and Ontario reach 18 mammograms by 74; the UK reaches 8 by 71; India reaches 8 clinical examinations by 65.', height: 290,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'count', figure(svg, 'Number of routine screens by each age if a woman joins at the first eligible age and never misses one, from the rules in the tool (checked 19 December 2026). The US and Ontario lines overlap. India counts clinical breast examinations, not mammograms.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', series.map((s) => s.y.at(-1)).join(' '));
