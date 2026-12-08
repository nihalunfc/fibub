// Figures for src/blog/guides/quit-smoking-savings.md, made with the tool's own code (src/lib/money/quit-smoking-savings.ts: saved, projection, notSmoked).
// Run: node --experimental-transform-types scripts/blog-figures/quit-smoking-savings-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { saved, projection, notSmoked, perDayCost, packsPerWeek } from '../../src/lib/money/quit-smoking-savings.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/quit-smoking-savings.md', import.meta.url);
const days = Array.from({ length: 122 }, (_, i) => i * 3); // about a year
const mk = (perDay) => ({ x: days, y: days.map((d) => +saved({ days: d, perDay, packPrice: 9.5, packSize: 25 }).toFixed(2)) });
const fig = chart({
  title: 'Money saved in the first year', xLabel: 'Days since the quit date', yLabel: 'Saved (currency units)',
  series: [10, 15, 20].map((n) => ({ name: `${n} a day`, kind: 'line', ...mk(n) })),
  xDomain: [0, 365], desc: 'With a pack of 25 at 9.50, savings grow in a straight line: about 1,387 after a year for 10 a day, 2,081 for 15 a day and 2,774 for 20 a day.', height: 300,
});
const I = { days: 45, perDay: 15, packPrice: 9.5, packSize: 25 };
console.log(JSON.stringify({ saved45: saved(I), notSmoked: notSmoked(I), day: perDayCost(I), packsWeek: packsPerWeek(I), y1: projection(I, 1), y5: projection(I, 5), y10: projection(I, 10), y1x10: projection({ ...I, perDay: 10 }, 1), y1x20: projection({ ...I, perDay: 20 }, 1) }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'saved', figure(fig, "Figure 1. saved() from the quit smoking savings tool for a pack of 25 priced 9.50, at 10, 15 and 20 cigarettes a day, every 3 days for a year. The lines are straight because the tool uses today's price with no rises and no interest."));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
