// Figures for src/blog/discoveries/neliota-lunar-impact-flashes-moon-illumination-observing-windows.md, made with the maths
// behind Sky tonight (src/lib/astro/sky.ts: night(), altAzBody(), observer(); astronomy-engine underneath).
// Run: node scripts/blog-figures/neliota-lunar-impact-flashes-moon-illumination-observing-windows.mjs
import fs from 'node:fs';
import { register } from 'node:module';
import { chart, figure, inject } from './svg.mjs';
// sky.ts imports its neighbours without file extensions, so register a small loader hook first.
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
const { night, altAzBody, observer, A } = await import('../../src/lib/astro/sky.ts');

const ART = new URL('../../src/blog/discoveries/neliota-lunar-impact-flashes-moon-illumination-observing-windows.md', import.meta.url);

// Inputs from the paper: Liakos et al. (2024), A&A 687: A14, doi:10.1051/0004-6361/202449542 (CC BY 4.0).
// Phase-angle windows 110-150 and 210-250 degrees; illumination 0.1 and 0.45 typical; 0.18 and 0.33 thresholds; windows of 20 min to 5 h.
// OUR ASSUMPTIONS: the site is Kryoneri Observatory at about 37.98 N, 22.63 E, 930 m (the paper names the observatory, not its coordinates);
// "observable" = Sun lower than 12 degrees below the horizon and the Moon higher than 15 degrees above it.
const PLACE = { name: 'Kryoneri (our coordinates)', lat: 37.98, lon: 22.63, elev: 930, tz: 'Europe/Athens' };
const obs = observer(PLACE);
const illum = (i) => (1 + Math.cos((i * Math.PI) / 180)) / 2;

// Paper's phase-angle windows -> illumination.
const win = { a: [illum(150), illum(110)] };
console.log('illumination at phase angle 110, 150 deg:', illum(110).toFixed(3), illum(150).toFixed(3));

// Moon age (days after new Moon) when the illuminated fraction first reaches a value.
const nm = A.SearchMoonPhase(0, new Date('2026-12-01T00:00:00Z'), 40).date;
const ageAt = (f) => { for (let h = 0; h < 24 * 15; h += 0.25) { const t = new Date(nm.getTime() + h * 3600e3); if (A.Illumination(A.Body.Moon, t).phase_fraction >= f) return h / 24; } return NaN; };
const ages = Object.fromEntries([0.07, 0.1, 0.18, 0.2, 0.33, 0.35, 0.45].map((f) => [f, +ageAt(f).toFixed(2)]));
console.log('new moon', nm.toISOString(), 'age (days) at illumination', ages);

// One lunation of nights: Moon above 15 deg while Sun below -12 deg, minutes per night.
const rows = [];
for (let d = 0; d < 30; d++) {
  const iso = new Date(Date.UTC(2026, 11, 1 + d)).toISOString().slice(0, 10), n = night(PLACE, iso);
  let mins = 0;
  for (let t = n.start.getTime(); t < n.end.getTime(); t += 5 * 60e3) { const dt = new Date(t); if (altAzBody('Sun', dt, obs).alt <= -12 && altAzBody('Moon', dt, obs).alt >= 15) mins += 5; }
  rows.push({ iso, f: n.moonIllum, mins, name: n.moonName, waxing: /waxing|first/i.test(n.moonName) });
}
const wax = rows.filter((r) => r.waxing && r.f < 0.5), wan = rows.filter((r) => !r.waxing && r.f < 0.5 && !/new/i.test(r.name) || (!r.waxing && r.f < 0.5));
const pick = (f) => rows.filter((r) => Math.abs(r.f - f) < 0.03).map((r) => `${r.iso} ${r.f.toFixed(3)} ${r.mins}min`);
console.log('near 0.10:', pick(0.1), '\nnear 0.15:', pick(0.15), '\nnear 0.25:', pick(0.25), '\nnear 0.35:', pick(0.35), '\nnear 0.45:', pick(0.45));
const inBand = rows.filter((r) => r.f >= 0.07 && r.f <= 0.33 && r.mins > 0);
console.log('nights with illumination 0.07-0.33 and any dark Moon time:', inBand.length, inBand.map((r) => r.iso + ' ' + r.mins).join('; '));
const below18 = rows.filter((r) => r.f < 0.18 && r.mins > 0), above33 = rows.filter((r) => r.f > 0.33 && r.f <= 0.5);
console.log('<0.18 max window', Math.max(...below18.map((r) => r.mins)), 'minutes; 0.33-0.5 windows', Math.min(...above33.map((r) => r.mins)), '-', Math.max(...above33.map((r) => r.mins)));
const arith = { avail: 679, trueAvail: 429.56, obs: 172.9, weather: 217.2, tech: 39.5 };
console.log('shares of true available time:', (arith.obs / arith.trueAvail * 100).toFixed(1), (arith.weather / arith.trueAvail * 100).toFixed(1), (arith.tech / arith.trueAvail * 100).toFixed(1), 'true/available', (arith.trueAvail / arith.avail * 100).toFixed(1), 'sum', arith.obs + arith.weather + arith.tech);
console.log('flashes per observed hour (192 validated since 2017 in 283.4 h):', (192 / 283.4).toFixed(2), ' 2019-23:', (113 / 172.9).toFixed(2), (183 / 172.9).toFixed(2));

const f1 = chart({
  title: 'Dark-sky Moon time against illumination', xLabel: 'Illuminated fraction of the Moon', yLabel: 'Minutes per night',
  series: [
    { name: 'waxing (evening)', kind: 'dots', x: rows.filter((r) => r.waxing).map((r) => r.f), y: rows.filter((r) => r.waxing).map((r) => r.mins), size: 3.2 },
    { name: 'waning (morning)', kind: 'dots', x: rows.filter((r) => !r.waxing).map((r) => r.f), y: rows.filter((r) => !r.waxing).map((r) => r.mins), size: 3.2 },
  ],
  xDomain: [0, 0.6], yDomain: [0, 450], xFmt: (t) => t.toFixed(1), bands: [{ x0: 0.07, x1: 0.33, text: 'paper’s 0.07 to 0.33' }],
  vlines: [{ x: 0.45, text: '0.45' }, { x: 0.18, text: '0.18', dy: 14 }],
  desc: 'Minutes per night when the Moon is above 15 degrees while the Sun is below 12 degrees below the horizon, at a Greek mountain site, against the Moon’s illuminated fraction for one lunation. Crescent nights give under an hour; near 0.45 about four hours.',
  height: 280,
});
const ang = Array.from({ length: 81 }, (_, i) => 100 + i * 2);
const f2 = chart({
  title: 'From phase angle to illumination', xLabel: 'Lunar phase angle (degrees, 0 = full, 180 = new)', yLabel: 'Illuminated fraction',
  series: [{ name: 'illumination', kind: 'line', x: ang, y: ang.map(illum) }], xDomain: [100, 260], yDomain: [0, 0.4], xFmt: (t) => String(t),
  bands: [{ x0: 110, x1: 150, text: 'window' }, { x0: 210, x1: 250, text: 'window' }],
  hlines: [{ y: 0.18, text: '0.18' }, { y: 0.33, text: '0.33' }],
  desc: 'The Moon’s illuminated fraction, (1 plus cosine of the phase angle) over 2, between phase angles 100 and 260 degrees. The paper’s two windows, 110 to 150 and 210 to 250 degrees, span illuminations from 0.07 to 0.33.',
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'windows', figure(f1, 'Figure 1. One lunation (December 2026) at a mountain site in Greece: minutes per night with the Sun below 12° and the Moon above 15°, against the Moon’s illuminated fraction. Shaded: the illumination range the paper says is the sweet spot.'));
  md = inject(md, 'phase', figure(f2, 'Figure 2. The two phase-angle windows quoted in the paper, turned into illumination with the standard formula. Both sides of new Moon give the same 0.07 to 0.33.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
