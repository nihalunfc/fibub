// Figures for src/blog/guides/period-tracker.md, made with the Period tracker's own code
// (src/lib/everyday/period.ts: analyse).
// Run: node scripts/blog-figures/period-tracker-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { register } from 'node:module';
// period.ts imports ./pregnancy without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { analyse } = await import('../../src/lib/everyday/period.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/period-tracker.md', import.meta.url);
const log = [{ start: '2026-08-03', days: 5 }, { start: '2026-09-02', days: 4 }, { start: '2026-10-04', days: 5 }, { start: '2026-11-01', days: 5 }];
const full = analyse(log), missed = analyse(log.filter((e) => e.start !== '2026-10-04'));
const brief = (r) => ({ cycles: r.cycles, avgCycle: r.avgCycle, avgPeriod: r.avgPeriod, spread: r.spread, irregular: r.irregular, next: r.next.map((n) => n.start), ov: r.next[0]?.ovulation, fertile: [r.next[0]?.fertileFrom, r.next[0]?.fertileTo] });
console.log(JSON.stringify({ full: brief(full), missed: brief(missed) }));

// Figure: the cycle lengths the tracker sees, with and without the October entry, and the average each gives.
const day = (s) => Math.round((Date.parse(s) - Date.parse('2026-08-03')) / 864e5);
const ends = (r) => r.entries.slice(1).map((e) => day(e.start));
const fig = chart({
  title: 'What one missing log does to the average cycle', xLabel: 'Days since 3 August 2026 (cycle ending)', yLabel: 'Cycle length (days)',
  series: [
    { name: 'All four periods logged', kind: 'dots', x: ends(full), y: full.cycles, size: 5 },
    { name: '4 October left out', kind: 'dots', x: ends(missed), y: missed.cycles, size: 5 },
  ],
  xDomain: [0, 100], yDomain: [20, 65], hlines: [{ y: full.avgCycle, text: `average ${full.avgCycle} days` }, { y: missed.avgCycle, text: `average ${missed.avgCycle} days` }], height: 260,
  desc: `With all four starts logged the cycles are ${full.cycles.join(', ')} days, average ${full.avgCycle}; leaving out 4 October gives ${missed.cycles.join(' and ')} days, average ${missed.avgCycle}, and the irregular warning.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'missed', figure(fig, 'Priya\'s log run through analyse() twice. Each dot is one cycle, placed at the day it ended. An estimate, not medical advice.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
