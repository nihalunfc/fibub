// #T50 Meteor shower planner: the IMO rate HR = ZHR × sin(h) / r^(6.5 − LM) in src/lib/sci/meteorrate.ts.
// New with the λ-Sculptorids article (A&A 682, L20, 2024): ZHR 0.65, r = 3.0, worked by hand.
// New with the Quadrantids article (PSJ 2, 31, 2021): peak times from the solar longitude against the IMO calendar.
// sky.ts imports its neighbours without a file extension, so a small loader hook is registered before it is imported.
import { register } from 'node:module';
import { hourlyRate } from '../../src/lib/sci/meteorrate.ts';

const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;

export default async (check) => {
  const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  check('meteors: ZHR 0.65, r 3, LM 6.0, radiant 45°: 0.65 × 0.70711 / √3 = 0.26536', near(hourlyRate(0.65, 3, 6, 45), 0.65 * Math.SQRT1_2 / Math.sqrt(3)) && near(hourlyRate(0.65, 3, 6, 45), 0.265361, 1e-5));
  check('meteors: radiant overhead under a perfect sky gives the ZHR itself', near(hourlyRate(0.65, 3, 6.5, 90), 0.65));
  check('meteors: LM 5.42 with r 3 cuts the rate 3.276 times', near(hourlyRate(0.65, 3, 6.5, 90) / hourlyRate(0.65, 3, 5.42, 90), 3 ** 1.08) && near(3 ** 1.08, 3.27560, 1e-5));
  check('meteors: rate scales with ZHR (forecast 10 against 0.65)', near(hourlyRate(10, 3, 6, 44.8) / hourlyRate(0.65, 3, 6, 44.8), 10 / 0.65));
  register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
  const { SHOWERS, showerPeak } = await import('../../src/lib/astro/sky.ts');
  const { nextPeak, peakNight } = await import('../../src/lib/astro/meteors.ts');
  const sh = (n) => SHOWERS.find((x) => x.name === n), min = (d, iso) => Math.abs(d - new Date(iso)) / 6e4;
  const q27 = showerPeak(sh('Quadrantids'), 2027);
  check('meteors: Quadrantids 2027 peak within 15 min of the IMO time, 4 January 03:25 UT', min(q27, '2027-01-04T03:25Z') < 15);
  // IMO 2027 calendar, dates of the maxima.
  const days = { Lyrids: '04-23', 'Eta Aquariids': '05-06', 'Southern Delta Aquariids': '07-31', Perseids: '08-13', Draconids: '10-09', Orionids: '10-22', 'Northern Taurids': '11-13', Leonids: '11-18', Geminids: '12-14', Ursids: '12-23' };
  check('meteors: every 2027 peak falls on the IMO calendar date', Object.entries(days).every(([n, d]) => showerPeak(sh(n), 2027).toISOString().slice(5, 10) === d));
  check('meteors: the 2027 Quadrantid night is 3 to 4 January in London, Toronto and Delhi', [-0.13, -79.38, 77.21].every((lon) => peakNight(q27, lon) === '2027-01-03'));
  check('meteors: the next peak after 29 December 2026 is in 2027, and after it in 2028', nextPeak(sh('Quadrantids'), new Date('2026-12-29T00:00Z')).getTime() === q27.getTime() && nextPeak(sh('Quadrantids'), new Date('2027-01-05T00:00Z')).getUTCFullYear() === 2028);
};
