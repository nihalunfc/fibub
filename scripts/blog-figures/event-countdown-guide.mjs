// Figure for src/blog/guides/event-countdown.md. The countdown's maths lives only in
// src/tools/event-countdown/Tool.astro, so offsetAt() and toUtc() are copied from there line for line.
// Run: node scripts/blog-figures/event-countdown-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/event-countdown.md', import.meta.url);
// --- copied from Tool.astro ---
const offsetAt = (zone, ts) => {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const p = {};
  for (const x of f.formatToParts(new Date(ts))) if (x.type !== 'literal') p[x.type] = +x.value;
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ts / 1000) * 1000;
};
const toUtc = (v, zone) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(v);
  if (!m) return null;
  const guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  try {
    let t = guess - offsetAt(zone, guess);
    const o2 = offsetAt(zone, t);
    t = guess - o2;
    return t;
  } catch { return null; }
};
// --- end of copy ---
const Z = 'America/Toronto';
const now = toUtc('2026-12-06T00:00', Z), race = toUtc('2027-03-14T09:00', Z), since = toUtc('2026-11-01T00:00', Z);
let secs = Math.floor((race - now) / 1000); const d = Math.floor(secs / 86400); secs -= d * 86400;
console.log('days', d, 'hours', secs / 3600, 'total h', (race - now) / 3600000, 'UTC', new Date(race).toISOString(), 'bar', ((now - since) / (race - since) * 100).toFixed(2), (now - since) / 3600000, (race - since) / 3600000);
const pad = (n) => String(n).padStart(2, '0');
const days = Array.from({ length: 31 }, (_, i) => i + 1);
const len = (zone) => days.map((dd) => { const a = toUtc(`2027-03-${pad(dd)}T00:00`, zone), b = toUtc(dd < 31 ? `2027-03-${pad(dd + 1)}T00:00` : '2027-04-01T00:00', zone); return (b - a) / 3600000; });
const tor = len('America/Toronto'), lon = len('Europe/London'), kol = len('Asia/Kolkata');
console.log(tor.join(','), lon.join(','), kol.join(','));
const svg = chart({
  title: 'Hours in each day of March 2027, midnight to midnight', xLabel: 'Day of March 2027', yLabel: 'Hours in the day',
  series: [{ name: 'Toronto', kind: 'line', x: days, y: tor }, { name: 'London', kind: 'line', x: days, y: lon, dash: '6 4' }, { name: 'Kolkata', kind: 'line', x: days, y: kol, dash: '2 4', colour: 'var(--ink)' }],
  xDomain: [1, 31], yDomain: [22.5, 24.5], yTicks: [23, 24], xTicks: [1, 7, 14, 21, 28],
  desc: `Every day is 24 hours except 14 March in Toronto (${tor[13]} hours) and 28 March in London (${lon[27]} hours); Kolkata stays at 24.`, height: 260,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'days', figure(svg, 'Length of each local day in March 2027, from one midnight to the next, worked out with the countdown\'s own toUtc() and the IANA time zone data in Node. The spring-forward days have 23 hours.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
