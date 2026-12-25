// Figure for src/blog/guides/read-aloud.md, made with the Read aloud tool's own code
// (src/lib/docs/readaloud.ts: readMinutes, splitSentences). The rounding (at least 1, nearest whole minute) is copied from
// the status line in src/tools/read-aloud/Tool.astro.
// Run: node --experimental-transform-types scripts/blog-figures/read-aloud-guide.mjs
import fs from 'node:fs';
import { readMinutes, splitSentences } from '../../src/lib/docs/readaloud.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/read-aloud.md', import.meta.url);
const chapter = Array.from({ length: 1800 }, (_, i) => 'word' + i).join(' ');
const shown = (rate) => Math.max(1, Math.round(readMinutes(chapter, rate))); // from Tool.astro
console.log([0.8, 1, 1.3, 2].map((r) => [r, readMinutes(chapter, r).toFixed(2), shown(r)]), splitSentences('Photosynthesis needs light. Dr. Rao showed this in class! Did the leaf in the dark box make starch?\nNo.'));

const R = Array.from({ length: 16 }, (_, i) => +(0.5 + i * 0.1).toFixed(1)); // the slider's steps
const fig = chart({
  title: 'Listening time for an 1,800-word chapter', xLabel: 'Speed setting', yLabel: 'Minutes',
  series: [
    { name: 'Exact estimate', kind: 'line', x: R, y: R.map((r) => +readMinutes(chapter, r).toFixed(2)) },
    { name: 'Shown on the page', kind: 'dots', x: R, y: R.map(shown), size: 3.5 },
  ],
  xDomain: [0.5, 2], yDomain: [0, 26], xTicks: [0.5, 0.8, 1, 1.3, 1.5, 2], xFmt: (t) => t + 'x', height: 250,
  desc: `At 150 words a minute, 1,800 words take ${shown(0.5)} minutes at 0.5x, ${shown(1)} at 1x, ${shown(1.3)} at 1.3x and ${shown(2)} at 2x.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'speed', figure(fig, 'The tool\'s readMinutes() for 1,800 words at each step of the speed slider (0.5x to 2x), and the whole minutes the page shows. Doubling the speed halves the time, so the first steps above 1x save the most minutes. Real voices vary around the 150 words a minute it assumes.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
