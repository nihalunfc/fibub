// Figure for src/blog/guides/egg-incubation-calendar.md, made with the tool's own data (src/lib/everyday/egg-incubation-calendar.ts).
// Run: node --experimental-transform-types scripts/blog-figures/egg-incubation-calendar-guide.mjs
import fs from 'node:fs';
import { SPECIES, schedule, parseYmd, niceDate } from '../../src/lib/everyday/egg-incubation-calendar.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/egg-incubation-calendar.md', import.meta.url);
const set = parseYmd('2026-12-08');
const rows = SPECIES.map((s) => { const st = schedule(set, s.days, s.lockdown, s.candle); return { id: s.id, days: s.days, lock: s.lockdown, hatch: niceDate(st[st.length - 1].date) }; }).sort((a, b) => a.days - b.days);
console.log(rows.map((r) => `${r.id} ${r.days} ${r.lock} ${r.hatch}`).join('\n'));
const x = rows.map((r) => r.days);
const fig = chart({
  title: 'Day to stop turning, by days to hatch', xLabel: 'Days to hatch', yLabel: 'Day number',
  series: [
    { name: 'Hatch day', kind: 'line', x: [15, 37], y: [15, 37], dash: '5 4' },
    { name: 'Stop turning (lockdown)', kind: 'dots', x, y: rows.map((r) => r.lock) },
  ],
  xDomain: [15, 37], yDomain: [12, 38], height: 300,
  desc: 'Lockdown day against days to hatch for quail, chicken, duck and turkey, goose and Muscovy. Every default stops turning 3 days before the hatch day.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'lockdown', figure(fig, 'Dots from the tool\'s species list in src/lib/everyday/egg-incubation-calendar.ts: quail 17 (stop day 14), chicken 21 (18), duck and turkey 28 (25), goose 30 (27), Muscovy 35 (32). The dashed line is the hatch day itself. All the defaults leave 3 days of still, shut-lid waiting at the end. These are rules of thumb and can be edited in the tool.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
