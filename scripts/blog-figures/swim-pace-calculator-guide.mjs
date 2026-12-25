// Figure for src/blog/guides/swim-pace-calculator.md, made with the Swim pace calculator's own code
// (src/lib/everyday/swim.ts: css, fmt). Shows how the CSS pace per 100 m moves with the 400 m test time, for three
// 200 m times. Test times are made-up examples.
// Run: node scripts/blog-figures/swim-pace-calculator-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { css, fmt } from '../../src/lib/everyday/swim.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/swim-pace-calculator.md', import.meta.url);
const t400 = Array.from({ length: 31 }, (_, i) => 360 + i * 6); // 6:00 to 9:00
const two = [190, 210, 230]; // 3:10, 3:30, 3:50
const pace = (t4, t2) => { const c = css(t4, t2); return c > 0 ? +(100 / c).toFixed(2) : NaN; };
console.log(two.map((t2) => `${fmt(t2)}: ` + [400, 420, 440, 460, 480].map((t4) => `${fmt(t4)}->${fmt(pace(t4, t2))}`).join(' ')).join('\n'));

const fig = chart({
  title: 'CSS pace from a 400 m and a 200 m test', xLabel: '400 m time', yLabel: 'CSS pace per 100 m',
  series: two.map((t2, i) => ({ name: `200 m in ${fmt(t2)}`, kind: 'line', x: t400, y: t400.map((t4) => pace(t4, t2)), dash: i === 2 ? '5 4' : undefined })),
  xDomain: [360, 540], yDomain: [60, 180], xTicks: [360, 390, 420, 450, 480, 510, 540], xFmt: (t) => fmt(t), yFmt: (t) => fmt(t),
  vlines: [{ x: 440, text: 'example 7:20' }],
  desc: 'CSS pace per 100 m equals half the gap between the two test times, so each extra 10 s on the 400 slows it by 5 s.', height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'css', figure(fig, 'Figure 1. CSS pace per 100 m from the calculator\'s own css() for 400 m times of 6:00 to 9:00 and three 200 m times. The lines are straight and parallel: the pace is half the gap between the two times. The example swimmer (7:20 and 3:30) gets 1:55 per 100 m. Made-up test times.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
