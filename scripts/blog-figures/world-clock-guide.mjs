// Figure for src/blog/guides/world-clock.md, made with the World clock's own code
// (src/lib/world-clock-cities.ts: CITIES, offsetMin, zonedToUtc, fmtOffset, meetingFit), using Node's built-in IANA time zone data.
// Run: node --experimental-transform-types scripts/blog-figures/world-clock-guide.mjs
import fs from 'node:fs';
import { CITIES, offsetMin, zonedToUtc, fmtOffset, meetingFit } from '../../src/lib/world-clock-cities.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/world-clock.md', import.meta.url);
const tz = (name) => CITIES.find((c) => c.name === name).tz;
const HOME = tz('Toronto'), OTHERS = ['London', 'Dubai', 'Mumbai', 'Sydney'];
const local = (at, z) => { const m = at.getTime() / 60000 + offsetMin(z, at); const d = new Date(m * 60000); return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`; };
for (const [mo, d] of [[3, 2], [3, 16], [4, 13]]) {
  const at = zonedToUtc(HOME, 2026, mo, d, 10, 0);
  console.log(`${d}/${mo}`, fmtOffset(offsetMin(HOME, at)), OTHERS.map((c) => { const z = tz(c), h = (at.getTime() / 3600000 + offsetMin(z, at) / 60) % 24; return `${c} ${local(at, z)} ${fmtOffset(offsetMin(z, at))} ${meetingFit(Math.floor((h + 24) % 24))}`; }).join(' | '));
}

// Hours ahead of Toronto at 10:00 Toronto time on every day of 2026.
const days = Array.from({ length: 365 }, (_, i) => i);
const at = (i) => { const d = new Date(Date.UTC(2026, 0, 1 + i)); return zonedToUtc(HOME, 2026, d.getUTCMonth() + 1, d.getUTCDate(), 10, 0); };
const ahead = (c, i) => (offsetMin(tz(c), at(i)) - offsetMin(HOME, at(i))) / 60;
// Keep only the corners of each step (the day before and the day of each change) so the SVG stays small.
const steps = (c) => { const x = [0], y = [ahead(c, 0)]; for (const d of days.slice(1)) if (ahead(c, d) !== ahead(c, d - 1)) { x.push(d - 1, d); y.push(ahead(c, d - 1), ahead(c, d)); } x.push(364); y.push(ahead(c, 364)); return { x, y }; };
const MONTHS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const fig = chart({
  title: 'Hours ahead of Toronto through 2026', xLabel: 'Month', yLabel: 'Hours ahead',
  series: OTHERS.map((c, i) => ({ name: c, kind: 'line', ...steps(c), dash: [undefined, '6 4', '2 3', undefined][i], colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)'][i] })),
  xDomain: [0, 364], yDomain: [3, 17], xTicks: MONTHS, xFmt: (t) => 'JFMAMJJASOND'[MONTHS.indexOf(t)], yTicks: [4, 6, 8, 10, 12, 14, 16], height: 280,
  desc: `London is 5 hours ahead most of the year and 4 for three weeks in March and one week at the end of October; Mumbai is 10.5 or 9.5; Sydney swings between ${Math.min(...days.map((d) => ahead('Sydney', d)))} and ${Math.max(...days.map((d) => ahead('Sydney', d)))}.`,
});
const changes = (c) => days.filter((d) => d && ahead(c, d) !== ahead(c, d - 1)).map((d) => [new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(5, 10), ahead(c, d)]);
console.log(Object.fromEntries(OTHERS.map((c) => [c, changes(c)])));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'gap', figure(fig, 'How many hours ahead of Toronto each city is at 10:00 Toronto time, every day of 2026, from the world clock\'s offsetMin() and the IANA data built into Node. Each jump is one place changing its clocks; the short dips and bumps are the weeks when only one side has changed.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
