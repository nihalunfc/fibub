// Figure for src/blog/guides/morse-code-translator.md, made with the translator's own maths
// (src/lib/everyday/morse.ts: encode, schedule, totalMs).
// Run: node --experimental-transform-types scripts/blog-figures/morse-code-translator-guide.mjs
import fs from 'node:fs';
import { encode, schedule, totalMs } from '../../src/lib/everyday/morse.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/morse-code-translator.md', import.meta.url);
const morse = encode('SEND HELP').morse;
const ws = Array.from({ length: 21 }, (_, i) => i + 5); // overall speed 5..25 WPM
const same = ws.map((w) => +(totalMs(schedule(morse, w, w)) / 1000).toFixed(2));
const farn = ws.map((w) => (w <= 20 ? +(totalMs(schedule(morse, 20, w)) / 1000).toFixed(2) : NaN));
console.log({ morse, at20: same[15], farn10: farn[5], same, farn });
const svg = chart({
  title: 'Time to send SEND HELP', xLabel: 'Overall speed (WPM)', yLabel: 'Seconds',
  series: [
    { name: 'Letters at the same speed', kind: 'line', x: ws, y: same },
    { name: 'Letters held at 20 WPM (Farnsworth)', kind: 'line', x: ws.filter((w) => w <= 20), y: farn.filter(Number.isFinite), dash: '5 4' },
  ],
  xDomain: [5, 25], yDomain: [0, 18], height: 260,
  desc: `SEND HELP takes ${same[15]} s at 20 WPM. Lower overall speeds take longer; with Farnsworth spacing the letters stay fast and only the gaps grow, e.g. ${farn[5]} s at 20/10 WPM.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'time', figure(svg, 'Seconds to play SEND HELP (71 units) at overall speeds from 5 to 25 WPM, worked out with the translator\'s own timing code. Below 20 WPM the dashed line keeps each letter at 20 WPM and stretches only the gaps.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
