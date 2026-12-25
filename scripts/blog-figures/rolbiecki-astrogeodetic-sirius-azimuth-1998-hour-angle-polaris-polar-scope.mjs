// Figures for src/blog/discoveries/rolbiecki-astrogeodetic-sirius-azimuth-1998-hour-angle-polaris-polar-scope.md, made with the maths
// behind the Polar alignment helper (src/lib/astro/sky.ts: lst(), toJNow(), altAzJ2000(); astronomy-engine underneath).
// Run: node scripts/blog-figures/rolbiecki-astrogeodetic-sirius-azimuth-1998-hour-angle-polaris-polar-scope.mjs
import fs from 'node:fs';
import { register } from 'node:module';
import { chart, figure, inject } from './svg.mjs';
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
const { toJNow, lst, altAzJ2000, A } = await import('../../src/lib/astro/sky.ts');

const ART = new URL('../../src/blog/discoveries/rolbiecki-astrogeodetic-sirius-azimuth-1998-hour-angle-polaris-polar-scope.md', import.meta.url);

// Inputs from the paper: Rolbiecki (2025), EGUsphere preprint egusphere-2025-5180, doi:10.5194/egusphere-2025-5180 (CC BY 4.0).
const dms = (d, m, s) => d + (m + s / 60) / 60;
const LAT = dms(33, 41, 50), LON = -dms(89, 42, 38);       // station, as printed in the paper (GPS, NAD27)
const PAPER = { dec: -dms(16, 42, 57), gha: dms(143, 32, 54), lha: dms(53, 50, 16), az: dms(54, 26, 11) + 180, mean: dms(99, 20, 5.7) };
const READ = [['01:36:02.8', dms(98, 36, 35)], ['01:37:17.0', dms(98, 49, 51)], ['01:38:36.7', dms(99, 4, 1)], ['01:41:34.2', dms(279, 35, 25) - 180], ['01:43:06.8', dms(279, 51, 41) - 180], ['01:44:11.9', dms(280, 3, 1) - 180]];
// OUR ASSUMPTIONS: Sirius at its Hipparcos J2000 position and proper motion (the paper prints only the declination from the almanac);
// station height 70 m; the times in the paper are UT1, which astronomy-engine takes as its UT; circle readings run clockwise like azimuth.
const SIRIUS = { ra: (6 + 45 / 60 + 8.917 / 3600) * 15, dec: -dms(16, 42, 58.02), pmra: -546.01, pmdec: -1223.07 };
const POLARIS = { ra: (2 + 31 / 60 + 49.09 / 3600) * 15, dec: dms(89, 15, 50.8) }; // the Polar alignment helper's own J2000 values
const obs = new A.Observer(LAT, LON, 70);
const at = (hms) => { const [h, m, s] = hms.split(':').map(Number); return new Date(Date.UTC(1998, 4, 2, h, m, 0) + s * 1000); };
const tMean = at('01:40:08.2');
const dy = (t) => (t - Date.UTC(2000, 0, 1, 12)) / (365.25 * 864e5);
const sirius = (t) => ({ ra: SIRIUS.ra + SIRIUS.pmra / 3.6e6 / Math.cos((SIRIUS.dec * Math.PI) / 180) * dy(t), dec: SIRIUS.dec + SIRIUS.pmdec / 3.6e6 * dy(t) });
const norm = (x) => ((x % 360) + 360) % 360;
const dmsStr = (x) => { const s = Math.sign(x); let tot = Math.round(Math.abs(x) * 3600); const d = Math.floor(tot / 3600), m = Math.floor((tot % 3600) / 60), sec = tot % 60; return `${s < 0 ? '−' : ''}${d}° ${String(m).padStart(2, '0')}′ ${String(sec).padStart(2, '0')}″`; };

// Step 1: the paper's worked line, recomputed.
const s0 = sirius(tMean), now = toJNow(s0.ra, s0.dec, tMean);
const gast = lst(tMean, 0) * 15;                       // Greenwich apparent sidereal time, degrees
const gha = norm(gast - now.ra), lha = norm(gha + LON);
const a = altAzJ2000(s0.ra, s0.dec, tMean, obs);
const R = { dec: now.dec, gha, lha, az: a.az, alt: a.alt };
console.log('Sirius apparent dec', dmsStr(R.dec), 'paper', dmsStr(PAPER.dec), '\nGHA', dmsStr(R.gha), 'paper', dmsStr(PAPER.gha), '\nLHA', dmsStr(R.lha), 'paper', dmsStr(PAPER.lha), '\nAz', dmsStr(R.az), 'paper', dmsStr(PAPER.az), 'alt', R.alt.toFixed(2));
const H = (R.lha * Math.PI) / 180, ph = (LAT * Math.PI) / 180, de = (R.dec * Math.PI) / 180;
const azFormula = norm((Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(ph) - Math.tan(de) * Math.cos(ph)) * 180) / Math.PI + 180);
console.log('textbook formula az from our LHA', dmsStr(azFormula), ' from the PAPER LHA and dec:', (() => { const h = (PAPER.lha * Math.PI) / 180, d = (PAPER.dec * Math.PI) / 180; return dmsStr(norm((Math.atan2(Math.sin(h), Math.cos(h) * Math.sin(ph) - Math.tan(d) * Math.cos(ph)) * 180) / Math.PI + 180)); })());
console.log('timing equivalent of GHA gap (s of time):', ((PAPER.gha - R.gha) * 3600 / 15).toFixed(2), ' az gap (arcsec):', ((PAPER.az - R.az) * 3600).toFixed(1));

// Step 2: six pointings -> the azimuth of the circle zero (the backsight).
const rows = READ.map(([ts, rd]) => { const t = at(ts), s = sirius(t), p = altAzJ2000(s.ra, s.dec, t, obs); return { ts, rd, az: p.az, alt: p.alt, zero: p.az - rd }; });
const meanRead = rows.reduce((x, r) => x + r.rd, 0) / 6, meanZero = rows.reduce((x, r) => x + r.zero, 0) / 6;
console.log('mean reading', dmsStr(meanRead), 'paper', dmsStr(PAPER.mean));
console.log('zero azimuths', rows.map((r) => dmsStr(r.zero)).join(' | '), '\nmean zero', dmsStr(meanZero), 'spread (arcsec)', ((Math.max(...rows.map((r) => r.zero)) - Math.min(...rows.map((r) => r.zero))) * 3600).toFixed(0));
console.log('paper azimuth at mean time minus paper mean angle:', dmsStr(PAPER.az - PAPER.mean), ' ours at mean time minus mean angle:', dmsStr(R.az - PAPER.mean));
const rate = (t0, t1) => { const s0_ = sirius(t0), s1_ = sirius(t1); return (altAzJ2000(s1_.ra, s1_.dec, t1, obs).az - altAzJ2000(s0_.ra, s0_.dec, t0, obs).az) * 3600 / ((t1 - t0) / 1000); };
console.log('Sirius az rate at mean time (arcsec per second):', rate(new Date(tMean - 5e3), new Date(+tMean + 5e3)).toFixed(2));

// Step 3: Polaris at the same place and moment, the polar-alignment way.
const pn = toJNow(POLARIS.ra, POLARIS.dec, tMean), pha = norm(lst(tMean, LON) * 15 - pn.ra);
const poff = 90 - pn.dec, pclock = (((-pha + 180) / 30) % 12 + 12) % 12, pclockSky = (((-pha) / 30) % 12 + 12) % 12;
const pa = altAzJ2000(POLARIS.ra, POLARIS.dec, tMean, obs);
const pAzRate = (() => { const t0 = new Date(tMean - 5e3), t1 = new Date(+tMean + 5e3); return (altAzJ2000(POLARIS.ra, POLARIS.dec, t1, obs).az - altAzJ2000(POLARIS.ra, POLARIS.dec, t0, obs).az) * 3600 / 10; })();
const nowP = toJNow(POLARIS.ra, POLARIS.dec, new Date('2026-11-30T00:00:00Z'));
console.log('Polaris on 2 May 1998 01:40 UT1: HA', (pha / 15).toFixed(3), 'h =', pha.toFixed(2), 'deg; distance from pole', (poff * 60).toFixed(1), "'", 'clock (scope)', pclock.toFixed(2), 'clock (sky)', pclockSky.toFixed(2), 'alt', pa.alt.toFixed(2), 'az', pa.az.toFixed(2), 'az rate "/s', pAzRate.toFixed(2));
console.log('Polaris distance from pole 30 Nov 2026:', ((90 - nowP.dec) * 60).toFixed(1), "'");

// Charts.
const mins = (t) => (t - at('01:30:00')) / 60e3;
const grid = Array.from({ length: 41 }, (_, i) => i * 0.5 + 0);
const az = (m) => { const t = new Date(+at('01:30:00') + m * 60e3), s = sirius(t); return altAzJ2000(s.ra, s.dec, t, obs).az; };
const zero0 = meanZero;
const f1 = chart({
  title: 'Sirius azimuth, and the six circle readings', xLabel: 'Minutes after 01:30 UT1, 2 May 1998', yLabel: 'Azimuth (degrees)',
  series: [
    { name: 'tool', kind: 'line', x: grid.map((g) => g + 3), y: grid.map((g) => az(g + 3)) },
    { name: 'readings + zero', kind: 'dots', x: rows.map((r) => mins(at(r.ts))), y: rows.map((r) => r.rd + zero0), size: 3.6 },
  ],
  xDomain: [3, 25], yDomain: [233.5, 235.5], xFmt: (t) => String(t),
  desc: 'The azimuth of Sirius from the station between 01:33 and 01:55 UT1 on 2 May 1998, as computed with the tool’s maths, and the six instrument readings placed on it by adding one fitted constant. The dots lie within a minute of arc of the line.',
  height: 280,
});
const f2 = chart({
  title: 'Azimuth moved by one second of clock error', xLabel: 'Minutes after 01:30 UT1', yLabel: 'Arcseconds per second',
  series: [
    { name: 'Sirius', kind: 'line', x: grid.map((g) => g + 3), y: grid.map((g) => (az(g + 3 + 1 / 120) - az(g + 3 - 1 / 120)) * 3600) },
    { name: 'Polaris', kind: 'line', x: [3, 25], y: [Math.abs(pAzRate), Math.abs(pAzRate)] },
  ],
  xDomain: [3, 25], yDomain: [0, 14], xFmt: (t) => String(t),
  desc: 'How many arcseconds of azimuth a one-second timing error causes. Sirius, low in the south-west, moves about ten arcseconds a second; Polaris, near the pole, only a fraction of an arcsecond.',
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'readings', figure(f1, 'Figure 1. Sirius’s azimuth over the observing window (line, from the tool’s maths) and the paper’s six circle readings (dots) shifted by one fitted constant, the circle’s zero.'));
  md = inject(md, 'clock', figure(f2, 'Figure 2. Azimuth error caused by a one-second clock error: about ten arcseconds for Sirius, a fraction of an arcsecond for Polaris. This is why surveyors liked the pole star.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
