// Figures for src/blog/guides/cron-explainer.md, made with the Cron explainer's own code
// (src/lib/dev/cron.ts: parseCron, explain, nextRuns). Times are worked out in UTC.
// Run: node scripts/blog-figures/cron-explainer-guide.mjs   (rewrites the charts inside the guide)
process.env.TZ = 'UTC';
import fs from 'node:fs';
import { parseCron, explain, nextRuns } from '../../src/lib/dev/cron.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/cron-explainer.md', import.meta.url);
const from = new Date(Date.UTC(2026, 11, 5, 12, 0));
const show = (line, n = 10) => { const c = parseCron(line); return { line, text: explain(c), runs: nextRuns(c, from, n).map((d) => d.toISOString().slice(0, 16)) }; };
console.log(JSON.stringify([show('0 3 1-7 * 1'), show('0 3 1-7 * *', 9), show('30 8 * 1,4,7,10 1-5', 1), show('0 0 */7 * *', 5)], null, 1));

// Figure: runs in each month of 2027 for the trap line, the fixed line, and what was meant (first Monday only).
const months = Array.from({ length: 12 }, (_, i) => i + 1);
const runs2027 = (line) => { const all = nextRuns(parseCron(line), new Date(Date.UTC(2026, 11, 31, 23, 59)), 400).filter((d) => d.getUTCFullYear() === 2027); return months.map((m) => all.filter((d) => d.getUTCMonth() + 1 === m).length); };
const trap = runs2027('0 3 1-7 * 1'), fixed = runs2027('0 3 1-7 * *');
const MON = 'JFMAMJJASOND';
const fig = chart({
  title: 'Runs per month in 2027 for a "first Monday" job', xLabel: 'Month', yLabel: 'Runs at 03:00',
  series: [{ name: '0 3 1-7 * 1', kind: 'line', x: months, y: trap }, { name: '0 3 1-7 * *', kind: 'line', x: months, y: fixed }, { name: 'Wanted: first Monday', kind: 'line', x: months, y: months.map(() => 1), dash: '5 4' }],
  xDomain: [1, 12], yDomain: [0, 12], xTicks: months, xFmt: (t) => MON[t - 1], height: 260,
  desc: `In 2027 the line 0 3 1-7 * 1 runs ${trap.reduce((a, b) => a + b)} times (${Math.min(...trap)} to ${Math.max(...trap)} a month), 0 3 1-7 * * runs 7 times a month, and the job was meant to run once a month.`,
});
console.log(JSON.stringify({ trap, fixed }));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'runs', figure(fig, 'Every run in 2027 listed with nextRuns() in UTC and counted by month. The first line runs on days 1 to 7 or any Monday; the second on days 1 to 7, with the script checking for Monday itself.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
