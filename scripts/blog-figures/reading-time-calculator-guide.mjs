// Figure for src/blog/guides/reading-time-calculator.md. The time maths lives inside src/tools/reading-time-calculator/Tool.astro,
// so the word count and the duration format below are copied from it line for line; the reading-ease numbers use the
// tool's own src/lib/sci/readability.ts (analyse).
// Run: node scripts/blog-figures/reading-time-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { analyse } from '../../src/lib/sci/readability.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/reading-time-calculator.md', import.meta.url);
// Copied from Tool.astro:
const countWords = (text) => (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
const dur = (min) => {
  const s = Math.round(min * 60);
  if (s < 60) return `${s} sec`;
  const m = Math.floor(s / 60), r = s % 60;
  if (m >= 60) return `${Math.floor(m / 60)} h ${m % 60} min`;
  return r ? `${m} min ${r} sec` : `${m} min`;
};
// Our own two versions of the same message (made up for this guide).
const LONG = 'Our team has completed the evaluation of the proposed reorganisation of the customer communication procedures, and the recommendations that were developed are summarised in the following document for consideration by management.';
const SHORT = 'We have looked at the plan to change how we talk to customers. Here is what we suggest. Please read it and tell us what you think.';
const ease = [LONG, SHORT].map((t) => { const a = analyse(t, { longSentence: 25 }); return { words: countWords(t), sentences: a.counts.sentences, syllables: a.counts.syllables, fre: +a.scores.fre.toFixed(1), fk: +Math.max(0, a.scores.fk).toFixed(1), passive: a.passive.map((p) => p.text) }; });
console.log(JSON.stringify({ ease, n1500: [238, 130, 150, 300].map((w) => dur(1500 / w)) }));

const words = Array.from({ length: 31 }, (_, i) => i * 100);
const speeds = [['Read 150 wpm', 150], ['Read 238 wpm', 238], ['Read 300 wpm', 300], ['Spoken 130 wpm', 130]];
const fig = chart({
  title: 'Minutes needed for a text of each length', xLabel: 'Words', yLabel: 'Minutes',
  series: speeds.map(([name, w]) => ({ name, kind: 'line', x: words, y: words.map((n) => +(Math.round((n / w) * 60) / 60).toFixed(2)), dash: name.startsWith('Spoken') ? '5 4' : undefined })),
  xDomain: [0, 3000], yDomain: [0, 24], height: 290,
  desc: `Time is words divided by speed: 1,500 words take ${dur(1500 / 238)} to read at 238 words a minute and ${dur(1500 / 130)} to say at 130.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'speeds', figure(fig, 'Reading and speaking time for 0 to 3,000 words, using the tool\'s formula (words divided by words a minute, rounded to the second). The dashed line is speech.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
