// #T15 Polar alignment helper (Polaris hour angle, distance from the pole and polar-scope clock position: lst() and toJNow()
// in src/lib/astro/sky.ts, astronomy-engine underneath). New with the article on the Sirius azimuth observation of May 1998
// in Rolbiecki (2025), EGUsphere preprint, doi:10.5194/egusphere-2025-5180 (CC BY 4.0), used in
// /blog/discoveries/rolbiecki-astrogeodetic-sirius-azimuth-1998-hour-angle-polaris-polar-scope/.
// sky.ts imports its neighbours without a file extension, so a small loader hook is registered before it is imported.
import { register } from 'node:module';

const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;

export default async (check) => {
  register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
  const { toJNow, lst, altAzJ2000, A } = await import('../../src/lib/astro/sky.ts');
  const dms = (d, m, s) => d + (m + s / 60) / 60, norm = (x) => ((x % 360) + 360) % 360;
  const LAT = dms(33, 41, 50), LON = -dms(89, 42, 38), obs = new A.Observer(LAT, LON, 70);
  const t = new Date(Date.UTC(1998, 4, 2, 1, 40, 8, 200));
  const dy = (t - Date.UTC(2000, 0, 1, 12)) / (365.25 * 864e5), dec0 = -dms(16, 42, 58.02), ra0 = (6 + 45 / 60 + 8.917 / 3600) * 15;
  const ra = ra0 - (546.01 / 3.6e6 / Math.cos((dec0 * Math.PI) / 180)) * dy, dec = dec0 - (1223.07 / 3.6e6) * dy; // Hipparcos proper motion (mas/yr), both negative
  const now = toJNow(ra, dec, t), gha = norm(lst(t, 0) * 15 - now.ra), lha = norm(gha + LON), az = altAzJ2000(ra, dec, t, obs).az;
  const arc = (a, b) => Math.abs(a - b) * 3600;
  check(`polar-alignment: Sirius on 2 May 1998 01:40:08 UT1 has apparent declination −16° 42′ 57″ (paper −16° 42′ 57″), within 2″ (${arc(now.dec, -dms(16, 42, 57)).toFixed(1)}″)`, arc(now.dec, -dms(16, 42, 57)) < 2);
  check(`polar-alignment: its local hour angle is 53° 49′ 54″ at 33° 41′ 50″ N, 89° 42′ 38″ W, within 30″ of the paper's 53° 50′ 16″ (${arc(lha, dms(53, 50, 16)).toFixed(1)}″)`, arc(lha, dms(53, 50, 16)) < 30);
  check(`polar-alignment: its azimuth is 234° 25′ 55″, within 20″ of the paper's 234° 26′ 11″ (${arc(az, dms(234, 26, 11)).toFixed(1)}″)`, arc(az, dms(234, 26, 11)) < 20);
  const P = { ra: (2 + 31 / 60 + 49.09 / 3600) * 15, dec: dms(89, 15, 50.8) }, pn = toJNow(P.ra, P.dec, t), pha = norm(lst(t, LON) * 15 - pn.ra);
  check(`polar-alignment: Polaris at that moment: hour angle 117.5° (7 h 50 m), 44.7′ from the pole (${pha.toFixed(2)}°, ${((90 - pn.dec) * 60).toFixed(1)}′)`, Math.abs(pha - 117.5) < 0.05 && Math.abs((90 - pn.dec) * 60 - 44.7) < 0.1);
  const p26 = toJNow(P.ra, P.dec, new Date('2026-11-30T00:00:00Z'));
  check(`polar-alignment: on 30 November 2026 Polaris is 37.4′ from the pole, closer than in 1998 (${((90 - p26.dec) * 60).toFixed(1)}′)`, Math.abs((90 - p26.dec) * 60 - 37.4) < 0.1);
};
