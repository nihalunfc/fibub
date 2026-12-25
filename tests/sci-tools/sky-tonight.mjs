// #T13 Sky tonight (night() in src/lib/astro/sky.ts: sunset, twilight, Moon phase, rise and set at a place).
// New with the article on NELIOTA's lunar impact flash monitoring (Liakos et al. 2024, A&A 687: A14,
// doi:10.1051/0004-6361/202449542, CC BY 4.0): the paper's Moon-phase rules, checked at an assumed Kryoneri site
// (37.98 N, 22.63 E, 930 m). Used in /blog/discoveries/neliota-lunar-impact-flashes-moon-illumination-observing-windows/.
// sky.ts imports its neighbours without a file extension, so a small loader hook is registered before it is imported.
import { register } from 'node:module';

const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;

export default async (check) => {
  register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
  const { night, A } = await import('../../src/lib/astro/sky.ts');
  const P = { name: 'Kryoneri', lat: 37.98, lon: 22.63, elev: 930, tz: 'Europe/Athens' };
  const illum = (i) => (1 + Math.cos((i * Math.PI) / 180)) / 2;
  check(`sky-tonight: NELIOTA's phase angles 110 and 150 degrees are 0.329 and 0.067 lit (${illum(110).toFixed(3)}, ${illum(150).toFixed(3)})`,
    Math.abs(illum(110) - 0.329) < 0.001 && Math.abs(illum(150) - 0.067) < 0.001);
  const a = night(P, '2026-12-13'), b = night(P, '2026-12-16');
  const hm = (d) => d.toLocaleTimeString('en-GB', { timeZone: 'Europe/Athens', hour: '2-digit', minute: '2-digit' });
  check(`sky-tonight: 13 December 2026 at Kryoneri is a waxing crescent 20 % lit and the Moon sets at 21:05 (${a.moonName}, ${(a.moonIllum * 100).toFixed(0)} %, ${hm(a.moonset)})`,
    a.moonName === 'Waxing crescent' && Math.round(a.moonIllum * 100) === 20 && hm(a.moonset) === '21:05');
  check(`sky-tonight: 16 December is first quarter, 47 % lit, Moon sets 00:06 (${b.moonName}, ${(b.moonIllum * 100).toFixed(0)} %, ${hm(b.moonset)})`,
    b.moonName === 'First quarter' && Math.round(b.moonIllum * 100) === 47 && hm(b.moonset) === '00:06');
  const nm = A.SearchMoonPhase(0, new Date('2026-12-01T00:00:00Z'), 40).date;
  const age = (f) => { for (let h = 0; h < 360; h += 0.25) if (A.Illumination(A.Body.Moon, new Date(nm.getTime() + h * 3600e3)).phase_fraction >= f) return h / 24; return NaN; };
  check(`sky-tonight: after the new Moon of 9 December 2026 the Moon is 0.07, 0.18 and 0.33 lit after 2.8, 4.6 and 6.5 days (${age(0.07).toFixed(2)}, ${age(0.18).toFixed(2)}, ${age(0.33).toFixed(2)})`,
    Math.abs(age(0.07) - 2.81) < 0.05 && Math.abs(age(0.18) - 4.64) < 0.05 && Math.abs(age(0.33) - 6.45) < 0.05);
  check('sky-tonight: NELIOTA time budget adds up: 172.9 + 217.2 + 39.5 = 429.6 h and 172.9 h is 40.3 %', Math.abs(172.9 + 217.2 + 39.5 - 429.6) < 0.05 && Math.abs((172.9 / 429.56) * 100 - 40.25) < 0.1);
};
