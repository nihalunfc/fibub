// Figure for src/blog/guides/swot-analysis-maker.md, made with the SWOT maker's own counting (src/lib/documents/swot-analysis-maker.ts:
// SWOT, LEAN, bullets, summary). There are no formulas to plot, so the chart counts the points in our worked example's two drafts.
// Run: node scripts/blog-figures/swot-analysis-maker-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { SWOT, LEAN, bullets, summary } from '../../src/lib/documents/swot-analysis-maker.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/swot-analysis-maker.md', import.meta.url);
// Worked example: a one-person maths tutoring service. First draft: everything that came to mind.
const draft = {
  s: '- Maths degree\n- Patient\n- Good reviews from 6 families\n- Own laptop\n- Friendly\n- Know the exam syllabus well\n- Live near two schools',
  w: '- Only free evenings and weekends\n- No website\n- Hard work',
  o: '- Exam season demand in spring\n- Parents want online lessons\n- A school asked about group sessions\n- Social media\n- The economy',
  t: '- Free video lessons online\n- Larger tutoring firms nearby',
};
// Second draft: vague points cut or made specific.
const final = {
  s: '- Good reviews from 6 families\n- Know the exam syllabus well\n- Live near two schools',
  w: '- Only free evenings and weekends\n- No website, so new parents cannot find me\n- No group teaching experience',
  o: '- Exam season demand in spring\n- Parents want online lessons\n- A school asked about group sessions',
  t: '- Free video lessons online\n- Larger tutoring firms nearby',
};
const count = (b) => SWOT.map((x) => bullets(b[x.id]).length);
console.log(JSON.stringify({ draft: count(draft), final: count(final), sumDraft: summary(draft, SWOT), sumFinal: summary(final, SWOT), lean: summary({ problem: 'Students lose marks on word problems\nSchool classes are large', segments: 'Year 10 and 11 students' }, LEAN) }));
const xs = SWOT.map((_, i) => i + 1);
const svg = chart({
  title: 'Points per box: first draft and final SWOT', xLabel: 'SWOT box', yLabel: 'Points',
  series: [
    { name: 'First draft', kind: 'dots', x: xs.map((x) => x - 0.12), y: count(draft), size: 5 },
    { name: 'Final', kind: 'dots', x: xs.map((x) => x + 0.12), y: count(final), size: 5 },
  ],
  xTicks: xs, xFmt: (t) => SWOT[t - 1]?.name ?? '', xDomain: [0.5, 4.5], yDomain: [0, 8], yTicks: [0, 2, 4, 6, 8],
  desc: `The first draft has ${count(draft).join(', ')} points in the four boxes; the final one ${count(final).join(', ')}.`, height: 250,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'points', figure(svg, 'Points in each box of the tutoring example, counted with the SWOT maker\'s own bullets() function: the first draft leans heavily on strengths; the final draft is shorter and more even.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
