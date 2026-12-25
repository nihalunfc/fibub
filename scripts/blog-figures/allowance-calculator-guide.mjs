// Chart for src/blog/guides/allowance-calculator.md, made with src/lib/everyday/allowance-calculator.ts (the calculator's own maths).
// Run: node --experimental-transform-types scripts/blog-figures/allowance-calculator-guide.mjs
import fs from 'node:fs';
import { baseWeekly, weeklyTotal, weeksToGoal } from '../../src/lib/everyday/allowance-calculator.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/allowance-calculator.md', import.meta.url);
const week = weeklyTotal(baseWeekly(9, 1), 3, 0.5); // 10.5 a week
const pct = Array.from({ length: 19 }, (_, i) => 5 + i * 5);
const weeks = pct.map((p) => weeksToGoal(120, 10, (week * p) / 100));
const fig = chart({
  title: 'Weeks to reach a 120 goal', xLabel: 'Share of pocket money saved (%)', yLabel: 'Weeks',
  series: [{ name: 'Weeks', kind: 'line', x: pct, y: weeks }, { name: 'Examples', kind: 'dots', x: [10, 20, 40, 60], y: [10, 20, 40, 60].map((p) => weeksToGoal(120, 10, (week * p) / 100)), size: 4.5, colour: 'var(--c-tools)' }],
  xDomain: [5, 100], yDomain: [0, 220], desc: `A child with ${week} a week saving a 110 gap takes ${weeksToGoal(120, 10, week * 0.1)} weeks at 10 % saved, ${weeksToGoal(120, 10, week * 0.4)} at 40 % and ${weeksToGoal(120, 10, week * 0.6)} at 60 %.`, height: 300,
});
console.log(JSON.stringify({ week, w10: weeksToGoal(120, 10, week * 0.1), w20: weeksToGoal(120, 10, week * 0.2), w40: weeksToGoal(120, 10, week * 0.4), w60: weeksToGoal(120, 10, week * 0.6) }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'weeks', figure(fig, 'Figure 1. Whole weeks to save 110 more towards a 120 goal (10 already saved) when 10.50 a week comes in, against the share that is saved. The dots mark 10, 20, 40 and 60 percent.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
