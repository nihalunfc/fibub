// Figures for src/blog/discoveries/visplot-observation-scheduling-night-length-dark-time-la-palma-dst-switch.md, made with the maths
// behind the Observing session planner (src/lib/astro/sections.ts: tonightSections, targetSections; src/lib/astro/sky.ts: night()).
// Run: node scripts/blog-figures/visplot-observation-scheduling-night-length-dark-time-la-palma-dst-switch.mjs
import fs from 'node:fs';
import { register } from 'node:module';
import { chart, figure, inject } from './svg.mjs';
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
const { night } = await import('../../src/lib/astro/sky.ts');
const { tonightSections, targetSections } = await import('../../src/lib/astro/sections.ts');

const ART = new URL('../../src/blog/discoveries/visplot-observation-scheduling-night-length-dark-time-la-palma-dst-switch.md', import.meta.url);

// Inputs from the paper: Gafton and Losada (2026), A&A 714: A361, doi:10.1051/0004-6361/202660375 (CC BY 4.0), Sect. 3 and 4.2:
// a night with 11 h 24 min, of which 8 h 59 min dark, 10 h 24 min of observations and 1 h offline, 7 s unscheduled, 3 non-sidereal targets
// including Jupiter, and a switch from WET to WEST during the night. INT latitude 28.76 deg; minimum altitude arcsin(sin lat sin dec) above dec 45 18 02,
// and 20 deg between 45 18 02 and -30 09 30.
// OUR ASSUMPTIONS: the site is the Roque de los Muchachos observatory (INT and NOT), 28.7606 N, 17.8792 W, 2396 m, time zone Atlantic/Canary.
const P = { name: 'Roque de los Muchachos (our coordinates)', lat: 28.7606, lon: -17.8792, elev: 2396, tz: 'Atlantic/Canary' };
const dur = (a, b) => { const m = Math.round((b - a) / 60e3); return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };

// Dark time and night length for every night of 2026.
const rows = [];
for (let d = 0; d < 365; d++) {
  const iso = new Date(Date.UTC(2026, 0, 1 + d)).toISOString().slice(0, 10), n = night(P, iso);
  rows.push({ d, iso, dark: (n.astroDawn - n.astroDusk) / 3600e3, ss: (n.sunrise - n.sunset) / 3600e3, darkS: dur(n.astroDusk, n.astroDawn), ssS: dur(n.sunset, n.sunrise) });
}
const match = rows.filter((r) => r.darkS === '8h59' || r.darkS === '9h00' || r.darkS === '8h58');
console.log('nights with 8h59 +/- 1 min dark time in 2026:', match.map((r) => r.iso + ' ' + r.darkS).join(', '));
const eu = (y) => { const l = new Date(Date.UTC(y, 2, 31)); return new Date(Date.UTC(y, 2, 31 - l.getUTCDay())); }; // last Sunday of March
console.log('EU clocks go forward on', eu(2026).toISOString().slice(0, 10), '(so the night of 28 to 29 March)');
const the = '2026-03-28', n0 = night(P, the);
console.log('the night of', the, 'sunset-sunrise', dur(n0.sunset, n0.sunrise), 'astro dark', dur(n0.astroDusk, n0.astroDawn), 'nautical', dur(n0.nautDusk, n0.nautDawn), 'civil', dur(n0.civilDusk, n0.civilDawn));
const ts = tonightSections(P, the, 'small');
console.log('Observing session, tonight:', JSON.stringify(ts[0].facts));
console.log('Jupiter row:', JSON.stringify(ts[1].table.rows.find((r) => r[0] === 'Jupiter')));
const jt = targetSections(P, the, ['Jupiter'], 20).sections[0].table.rows;
console.log('Jupiter above 20 deg while dark:', JSON.stringify(jt));
// Sums in the paper's schedule.
const tot = 11 * 3600 + 24 * 60, obs = 10 * 3600 + 24 * 60, off = 3600, left = 7;
console.log('schedule: obs + offline =', (obs + off) / 3600, 'h; obs share', (obs / tot * 100).toFixed(1), '%, offline share', (off / tot * 100).toFixed(1), '%, unscheduled', (left / tot * 100).toFixed(3), '%');
// INT altitude rule: the declination where arcsin(sin lat sin dec) reaches the 20 degree floor.
const decLimit = (lat) => (Math.asin(Math.sin((20 * Math.PI) / 180) / Math.sin((lat * Math.PI) / 180)) * 180) / Math.PI;
const dm = (x) => { const t = Math.round(x * 3600); return `${Math.floor(t / 3600)} ${String(Math.floor((t % 3600) / 60)).padStart(2, '0')} ${String(t % 60).padStart(2, '0')}`; };
console.log('dec limit at lat 28.76:', dm(decLimit(28.76)), ' at lat 28.7606:', dm(decLimit(28.7606)), ' paper 45 18 02');
// Latitude that gives exactly 45 18 02:
const target = 45 + 18 / 60 + 2 / 3600; console.log('latitude that gives 45 18 02:', (Math.asin(Math.sin((20 * Math.PI) / 180) / Math.sin((target * Math.PI) / 180)) * 180 / Math.PI).toFixed(4));

const days = rows.map((r) => r.d), dayFmt = (t) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][new Date(Date.UTC(2026, 0, 1 + Math.round(t))).getUTCMonth()];
const doy = (iso) => rows.find((r) => r.iso === iso).d;
const f1 = chart({
  title: 'Dark time per night, La Palma, 2026', xLabel: 'Night starting on (2026)', yLabel: 'Astronomical darkness (hours)',
  series: [{ name: 'dark time', kind: 'line', x: days, y: rows.map((r) => r.dark) }],
  xDomain: [0, 364], yDomain: [6.5, 11], xTicks: [0, 59, 120, 181, 243, 304], xFmt: dayFmt,
  hlines: [{ y: 8 + 59 / 60, text: '8 h 59 min in the paper' }],
  vlines: [{ x: doy(the), text: '28 Mar: clocks change', dy: 0 }],
  desc: 'Hours between the end and start of astronomical twilight at the Roque de los Muchachos observatory for every night of 2026, with the paper’s 8 hours 59 minutes marked. The line crosses it in late March and mid September; only the March crossing coincides with the clock change from WET to WEST.',
  height: 280,
});
const near = rows.filter((r) => r.d >= doy('2026-03-14') && r.d <= doy('2026-04-12'));
const f2 = chart({
  title: 'The weeks around the clock change', xLabel: 'Night starting on (day of the year 2026)', yLabel: 'Hours',
  series: [
    { name: 'sunset to sunrise', kind: 'line', x: near.map((r) => r.d), y: near.map((r) => r.ss) },
    { name: 'dark (astronomical)', kind: 'line', x: near.map((r) => r.d), y: near.map((r) => r.dark) },
  ],
  xDomain: [doy('2026-03-14'), doy('2026-04-12')], yDomain: [8, 12.5], xFmt: (t) => String(Math.round(t)),
  hlines: [{ y: 11.4, text: '11 h 24 min' }, { y: 8 + 59 / 60, text: '8 h 59 min' }], vlines: [{ x: doy(the), text: '28 Mar' }],
  desc: 'Sunset to sunrise and astronomical darkness, in hours, for the nights around 28 March 2026. Darkness is 8 hours 59 minutes on the 28th; sunset to sunrise is 11 hours 39 minutes, a quarter of an hour longer than the paper’s 11 hours 24 minutes.',
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'year', figure(f1, 'Figure 1. Hours of astronomical darkness at the Roque de los Muchachos observatory for every night of 2026. The paper’s 8 h 59 min is reached near the March equinox and again in September.'));
  md = inject(md, 'march', figure(f2, 'Figure 2. Night lengths in the weeks around the spring clock change (the x axis counts days from 1 January 2026 as day 0, so 86 is 28 March). Dark time hits 8 h 59 min on the night of the change.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '), 'doy', doy(the));
}
