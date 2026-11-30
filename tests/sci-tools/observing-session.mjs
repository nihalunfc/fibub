// #T18 Observing session planner (tonightSections and targetSections in src/lib/astro/sections.ts, on night() in sky.ts).
// New with the article on Visplot (Gafton and Losada 2026, A&A 714: A361, doi:10.1051/0004-6361/202660375, CC BY 4.0), used in
// /blog/discoveries/visplot-observation-scheduling-night-length-dark-time-la-palma-dst-switch/: the paper's example night has
// 8 h 59 min of darkness and a WET to WEST clock change, which fits only the night of 28 March 2026 at La Palma.
// sections.ts and sky.ts import their neighbours without a file extension, so a small loader hook is registered first.
import { register } from 'node:module';

const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;

export default async (check) => {
  register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
  const { tonightSections, targetSections } = await import('../../src/lib/astro/sections.ts');
  const { night } = await import('../../src/lib/astro/sky.ts');
  const P = { name: 'Roque de los Muchachos', lat: 28.7606, lon: -17.8792, elev: 2396, tz: 'Atlantic/Canary' };
  const facts = Object.fromEntries(tonightSections(P, '2026-03-28', 'small')[0].facts);
  check(`observing-session: the night of 28 March 2026 on La Palma is properly dark for 8 h 59 min, shown as 20:46 to 06:45 because the clocks change that night (${facts['Properly dark']})`,
    facts['Properly dark'] === '20:46 to 06:45 (8 h 59 min)');
  check(`observing-session: sunset 19:26 and sunrise 08:05 local, Moon waxing gibbous 83 % lit (${facts.Sunset}, ${facts.Sunrise}, ${facts.Moon})`,
    facts.Sunset === '19:26' && facts.Sunrise === '08:05' && facts.Moon === 'Waxing gibbous, 83% lit');
  const n = night(P, '2026-03-28'), h = (a, b) => Math.round((b - a) / 60e3);
  check(`observing-session: that night is 699 min sunset to sunrise (11 h 39 min), 595 min nautical and 539 min astronomical (${h(n.sunset, n.sunrise)}, ${h(n.nautDusk, n.nautDawn)}, ${h(n.astroDusk, n.astroDawn)})`,
    h(n.sunset, n.sunrise) === 699 && h(n.nautDusk, n.nautDawn) === 595 && h(n.astroDusk, n.astroDawn) === 539);
  const dark = (iso) => { const m = night(P, iso); return h(m.astroDusk, m.astroDawn); };
  check(`observing-session: a week before and after 28 March the darkness is 552 and 525 min, so 539 min (8 h 59 min) crosses only at the clock change (${dark('2026-03-21')}, ${dark('2026-04-04')}; September's 13th gives ${dark('2026-09-13')})`,
    dark('2026-03-21') === 552 && dark('2026-04-04') === 525 && dark('2026-09-13') === 538);
  const j = targetSections(P, '2026-03-28', ['Jupiter'], 20).sections[0].table.rows[0];
  check(`observing-session: Jupiter is above 20° while dark from 20:51 to 02:06, crossing the meridian at 19:54 (84°), lowest airmass 1.03 (${j.slice(1).join(', ')})`,
    j[1] === '20:51 to 02:06' && j[2] === '19:54 (84°)' && j[3] === '1.03');
  const lim = (lat) => (Math.asin(Math.sin((20 * Math.PI) / 180) / Math.sin((lat * Math.PI) / 180)) * 180) / Math.PI;
  check(`observing-session: the 20° floor of an equatorial telescope at latitude 28.76° starts at declination 45° 18′ 15″, within 15″ of the paper's 45° 18′ 02″ (${lim(28.76).toFixed(4)}°)`,
    Math.abs(lim(28.76) - (45 + 18 / 60 + 2 / 3600)) * 3600 < 15);
};
