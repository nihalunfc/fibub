// Figure for src/blog/guides/blood-pressure-checker.md, made with the checker's own code (src/lib/health/blood-pressure.ts).
// Run: node scripts/blog-figures/blood-pressure-checker-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { parseReadings, summarise, category } from '../../src/lib/health/blood-pressure.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/blood-pressure-checker.md', import.meta.url);
const { readings, bad } = parseReadings('142/88\n136/86 pulse 70\n138/84\n133/83');
console.log(bad, JSON.stringify(summarise(readings)), readings.map((r) => category(r.sys, r.dia)).join(','));

// Each morning's reading, and the average of the readings so far (what summarise() would show after that day).
const X = readings.map((_, i) => i + 1);
const run = X.map((n) => summarise(readings.slice(0, n)));
console.log(run.map((s) => `${s.sys}/${s.dia} ${s.cat}`).join(' | '));
const fig = chart({
  title: "Mina's four mornings and her average so far", xLabel: 'Morning', yLabel: 'mmHg',
  series: [
    { name: 'Top reading', kind: 'dots', x: X, y: readings.map((r) => r.sys), size: 4 },
    { name: 'Top average', kind: 'line', x: X, y: run.map((s) => s.sys), colour: 'var(--c-blog)' },
    { name: 'Bottom reading', kind: 'dots', x: X, y: readings.map((r) => r.dia), size: 4, colour: 'var(--c-tools)' },
    { name: 'Bottom average', kind: 'line', x: X, y: run.map((s) => s.dia), colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [0.6, 5], xTicks: X, yDomain: [75, 150], hlines: [{ y: 140, text: '140 top: stage 2' }, { y: 130, text: '130 top: stage 1' }, { y: 90, text: '90 bottom: stage 2' }],
  height: 300,
  desc: `Mina's top readings are ${readings.map((r) => r.sys).join(', ')} and bottom readings ${readings.map((r) => r.dia).join(', ')}. After morning 1 the average is ${run[0].sys}/${run[0].dia} (stage 2); after morning 4 it is ${run[3].sys}/${run[3].dia} (stage 1).`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'average', figure(fig, "Mina's readings (dots) and the average of all readings so far (lines), each from summarise() in the Blood pressure checker. Morning 1 alone is stage 2; by morning 4 the average has settled at 137/85, stage 1. An estimate to talk over with a doctor, not medical advice."));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
