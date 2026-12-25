// Figure for src/blog/guides/oncology-questions.md: number of questions per topic in the tool's bank
// (QUESTIONS in src/lib/health/oncq.ts). Run: node scripts/blog-figures/oncology-questions-guide.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { QUESTIONS } from '../../src/lib/health/oncq.ts';

const ART = new URL('../../src/blog/guides/oncology-questions.md', import.meta.url);
const short = { diagnosis: 'Diagnosis', plan: 'Plan', side: 'Side effects', life: 'Daily life', fertility: 'Fertility', money: 'Practical', after: 'After' };
const x = QUESTIONS.map((_, i) => i + 1), y = QUESTIONS.map((g) => g.qs.length);
const svg = chart({
  title: 'Questions in each topic', xLabel: 'Topic', yLabel: 'Questions',
  series: [{ name: 'Questions offered', kind: 'dots', x, y }],
  xDomain: [0.5, QUESTIONS.length + 0.5], yDomain: [0, 12], xTicks: x, xFmt: (v) => short[QUESTIONS[v - 1]?.id] ?? '', yTicks: [0, 2, 4, 6, 8, 10, 12],
  desc: `Questions per topic: ${QUESTIONS.map((g) => `${g.name} ${g.qs.length}`).join(', ')}.`, height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'topics', figure(svg, `How many ready-written questions the tool offers in each of its ${QUESTIONS.length} topics (${y.reduce((a, b) => a + b, 0)} in all), counted from its own question bank.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB', y.reduce((a, b) => a + b, 0));
