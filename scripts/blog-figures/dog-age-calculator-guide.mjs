// Figure for src/blog/guides/dog-age-calculator.md, made with the calculator's own code
// (src/lib/everyday/dog-age-calculator.ts: dogChart, dogFormula, dogStage, catHuman, catStage).
// Run: node --experimental-transform-types scripts/blog-figures/dog-age-calculator-guide.mjs
import fs from 'node:fs';
import { dogChart, dogFormula, dogStage, catHuman, catStage } from '../../src/lib/everyday/dog-age-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/dog-age-calculator.md', import.meta.url);
console.log({ f7: dogFormula(7).toFixed(2), f45: dogFormula(4.5).toFixed(2), large7: dogChart(7, 2), small7: dogChart(7, 0), med45: dogChart(4.5, 1), st7L: dogStage(7, 2), st7S: dogStage(7, 0), cat12: catHuman(12), catSt: catStage(12) });
const ages = Array.from({ length: 61 }, (_, i) => 1 + i * 0.25);
const sizes = ['Small chart', 'Medium chart', 'Large chart'];
const series = [
  ...sizes.map((name, s) => ({ name, kind: 'line', x: ages, y: ages.map((a) => +dogChart(a, s).toFixed(1)), dash: s === 0 ? '6 4' : s === 2 ? undefined : '2 3', colour: s === 2 ? 'var(--c-blog)' : s === 1 ? 'var(--muted)' : 'var(--c-blog)' })),
  { name: 'DNA formula', kind: 'line', x: ages, y: ages.map((a) => +dogFormula(a).toFixed(1)), colour: 'var(--c-tools)' },
];
const at = (a) => series.map((s) => s.y[ages.indexOf(a)]);
console.log('at 2, 7, 12, 16', at(2), at(7), at(12), at(16));
const svg = chart({
  title: 'Dog years to human years: chart vs DNA formula', xLabel: 'Dog age (years)', yLabel: 'Human years',
  series, xDomain: [1, 16], yDomain: [10, 100], height: 270,
  desc: `At 2 years the chart gives 24 for every size and the formula ${at(2)[3]}; at 7 the chart gives ${at(7).slice(0, 3).join(', ')} for small, medium and large dogs against ${at(7)[3]} from the formula; at 16 it is ${at(16).slice(0, 3).join(', ')} against ${at(16)[3]}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curves', figure(svg, 'Human-year equivalents from 1 to 16 dog years: the three size columns of the AVMA-style chart the tool uses (only the medium column confirmed against the poster) and the Wang et al. 2020 formula, 16 ln(age) + 31. Worked out with the tool\'s dogChart() and dogFormula().'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
