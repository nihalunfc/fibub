// Figure for src/blog/guides/teleprompter.md. The Teleprompter's maths lives only inside its page
// (src/tools/teleprompter/Tool.astro), so the two lines it uses are copied here word for word:
//   const secs = (distance: number, pxPerSec: number) => (pxPerSec > 0 ? distance / pxPerSec : 0);
//   words a minute = Math.round((w / t) * 60)
// The text height (5,400 px) is the worked example's own assumption; the page measures it on your screen.
// Run: node scripts/blog-figures/teleprompter-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const secs = (distance, pxPerSec) => (pxPerSec > 0 ? distance / pxPerSec : 0); // copied from Tool.astro
const wpm = (w, t) => (t > 0 ? Math.round((w / t) * 60) : 0); // copied from Tool.astro

const ART = new URL('../../src/blog/guides/teleprompter.md', import.meta.url);
const WORDS = 390;
const speeds = Array.from({ length: 39 }, (_, i) => 10 + i * 5); // the slider: 10 to 200 in steps of 5
const curve = (h) => speeds.map((s) => wpm(WORDS, secs(h, s)));
const at30 = { t: secs(5400, 30), w: wpm(WORDS, secs(5400, 30)) }, at40big = { t: secs(7200, 30), w: wpm(WORDS, secs(7200, 30)) };
console.log({ at30, at40big, s40: wpm(WORDS, secs(7200, 40)) });

const fig = chart({
  title: 'Speaking pace for a 390-word script', xLabel: 'Scroll speed (px a second)', yLabel: 'Words a minute',
  series: [
    { name: 'Text 5,400 px tall', kind: 'line', x: speeds, y: curve(5400) },
    { name: 'Same script, larger text: 7,200 px', kind: 'line', x: speeds, y: curve(7200), dash: '5 4' },
  ],
  xDomain: [10, 100], yDomain: [0, 450], hlines: [{ y: 130, text: '130' }, { y: 160, text: '160 words a minute' }],
  desc: 'Words a minute rise in a straight line with scroll speed; taller text needs a faster scroll for the same pace.', height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pace', figure(fig, 'Figure 1. The worked example\'s 390-word script, through the two formulas copied from the Teleprompter page. At 5,400 px tall, 30 px a second gives 130 words a minute; with larger text (7,200 px) the same pace needs 40 px a second. The dashed lines mark a usual speaking pace of 130 to 160 words a minute.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
