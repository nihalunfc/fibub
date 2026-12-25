// Figure for src/blog/guides/life-in-weeks.md, made with the tool's own maths (src/lib/everyday/life-in-weeks.ts).
// Run: node --experimental-transform-types scripts/blog-figures/life-in-weeks-guide.mjs
import fs from 'node:fs';
import { calc, birthdayAt, parseDate, fmtDay } from '../../src/lib/everyday/life-in-weeks.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/life-in-weeks.md', import.meta.url);
const BIRTH = '1990-06-15', b = parseDate(BIRTH);
const left = (age, to) => { const r = calc(BIRTH, fmtDay(birthdayAt(b, age)), to); return 'error' in r ? 0 : r.left; };
const X = Array.from({ length: 21 }, (_, i) => i * 5);
console.log(calc(BIRTH, '2026-12-08', 80), left(36, 80), left(60, 90));
const fig = chart({
  title: 'Weeks still ahead on each birthday', xLabel: 'Age', yLabel: 'Weeks left on the grid',
  series: [100, 90, 80].map((to, i) => ({ name: `Grid to ${to}`, kind: 'line', x: X.filter((a) => a <= to), y: X.filter((a) => a <= to).map((a) => left(a, to)), dash: i === 2 ? undefined : i === 0 ? '6 3' : '2 3' })),
  xDomain: [0, 100], yDomain: [0, 5200], height: 300,
  desc: `Weeks left fall by 52 a year. On a grid to 80: ${left(0, 80) + 1} at birth, ${left(18, 80)} at 18, ${left(36, 80)} at 36, ${left(60, 80)} at 60. A grid to 90 or 100 adds 520 or 1,040.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'left', figure(fig, 'From calc() in src/lib/everyday/life-in-weeks.ts for someone born 15 June 1990, read on each fifth birthday (the week that has just started counts as lived). The end age is a choice, not a prediction.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
