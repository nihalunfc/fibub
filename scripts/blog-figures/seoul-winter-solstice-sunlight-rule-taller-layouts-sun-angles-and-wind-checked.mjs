// Figures and numbers for src/blog/discoveries/seoul-winter-solstice-sunlight-rule-taller-layouts-sun-angles-and-wind-checked.md,
// made with the maths of the Sun position calculator (src/lib/astro/sun.ts: sunAltAz, sunDay) and the Wind energy
// yield tool's height law (src/lib/sci/eng-wind.ts: shear). Run:
//   node scripts/blog-figures/seoul-winter-solstice-sunlight-rule-taller-layouts-sun-angles-and-wind-checked.mjs
import fs from 'node:fs';
import { sunAltAz, sunDay } from '../../src/lib/astro/sun.ts';
import { shear } from '../../src/lib/sci/eng-wind.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/seoul-winter-solstice-sunlight-rule-taller-layouts-sun-angles-and-wind-checked.md', import.meta.url);

// From the paper: Kim, Gil, Ko (2026), Sustainability 18(22) 11645, doi:10.3390/su182211645 (CC BY). Helio City,
// Songpa-gu, Seoul: 84 blocks, 9,510 dwellings, site 346,570 m2, BCR 19.28 %, FAR 288.83 %, blocks about 10-35 storeys,
// 3 m floor to floor. Alternatives on a 33 m grid, minimum spacing 10 m; S1 BCR 14.53 %, FAR 271.32 %, up to 45 storeys
// (135 m). Sunlight: 21 December, 09:00-15:00, 15-minute steps (25 sun vectors), at least two consecutive hours
// (nine consecutive instants) at living-room windows 1.5 m above the floor; also four cumulative hours in 08:00-16:00
// (32 intervals, 16 sunlit). Share of windows passing: Original 49.62 %, P1 49.34 %, PL1 48.61 %, S1 67.46 %, S2 66.18 %,
// S3 65.41 %. Wind: winter WNW 5.4 m/s at 10 m (95th percentile), z0 = 0.3 m, evaluation at 1.5 m; Original winter
// maximum 8.29 m/s ("amplification about 1.54"), 95th percentile 3.76 m/s; reference length 1400 m, nu 1.529e-5 m2/s,
// simulated Reynolds number about 5e6; domain 3,400 m wide, 1,400 m high; blockage 1.80 % (Original) and 2.21 % (S1).
// Our assumptions: Helio City at 37.497 N, 127.107 E (map position of the complex); Korea Standard Time (UTC+9);
// a flat site, a long east-west slab to the south, shadows projected on the north-south line.
const SITE = { name: 'Helio City, Seoul', lat: 37.497, lon: 127.107, elev: 20, tz: 'Asia/Seoul' };
const KST = (iso, h, m = 0) => { const [y, mo, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, mo - 1, d, h - 9, m)); };
const deg = Math.PI / 180;
const R = {};
const day = sunDay(SITE, '2026-12-21');
const hm = (t) => new Date(t.getTime() + 9 * 3600e3).toISOString().slice(11, 16);
R.noonKST = hm(day.noon); R.noonAlt = day.noonAlt; R.rise = hm(day.rise); R.set = hm(day.set); R.dayH = day.dayH; R.decl = day.decl;
R.summerNoonAlt = sunDay(SITE, '2026-06-21').noonAlt;
// The 25 sun vectors of the rule.
const vec = (iso, from = 9, to = 15) => { const out = []; for (let m = from * 60; m <= to * 60; m += 15) { const t = KST(iso, 0, m), s = sunAltAz(SITE, t); out.push({ h: m / 60, alt: s.alt, az: s.az }); } return out; };
const V = vec('2026-12-21');
R.nVectors = V.length; R.v0900 = V[0]; R.v1500 = V[V.length - 1];
R.before = (day.noon.getTime() - KST('2026-12-21', 9).getTime()) / 3600e3; R.after = (KST('2026-12-21', 15).getTime() - day.noon.getTime()) / 3600e3;
// Best two consecutive hours (nine instants): the window whose lowest sun is highest.
let best = null;
for (let i = 0; i + 8 < V.length; i++) { const w = V.slice(i, i + 9), lo = Math.min(...w.map((v) => v.alt)); if (!best || lo > best.lo) best = { from: w[0].h, to: w[8].h, lo, ends: [w[0], w[8]] }; }
R.best = best;
const V8 = vec('2026-12-21', 8, 16); R.v0800 = V8[0]; R.v1600 = V8[V8.length - 1];
// North-south shadow reach of a block H tall over a window 1.5 m up, at a given sun.
const reach = (H, v, win = 1.5) => ((H - win) / Math.tan(v.alt * deg)) * Math.abs(Math.cos((v.az - 180) * deg));
// Spacing a south-side slab must keep so the ground-floor window gets the best two hours (worst of the nine instants).
const need = (H, win = 1.5) => Math.max(...V.filter((v) => v.h >= best.from - 1e-9 && v.h <= best.to + 1e-9).map((v) => reach(H, v, win)));
R.need = Object.fromEntries([10, 15, 25, 35, 45].map((st) => [st, need(st * 3)]));
R.needNoon = Object.fromEntries([10, 35, 45].map((st) => [st, reach(st * 3, { alt: day.noonAlt, az: 180 })]));
R.ratioNoon = 1 / Math.tan(day.noonAlt * deg); R.ratioBest = need(101.5) / 100; // spacing per metre of height above the window
// Density: floor area and average storeys.
const site = 346570;
R.floor = 2.8883 * site; R.perDwelling = R.floor / 9510; R.footprint = 0.1928 * site;
R.storeys = { original: 288.83 / 19.28, S1: 271.32 / 14.53, S3: 270.95 / 15.10 };
R.gain = { S1: 67.46 - 49.62, S2: 66.18 - 49.62, S3: 65.41 - 49.62, PL1: 48.61 - 49.62, P1: 49.34 - 49.62 };
// Wind: the log law from 10 m to 1.5 m, and the paper's amplification.
R.u15 = shear(5.4, 10, 1.5, 'log', 0.3); R.u15ann = shear(2.73, 10, 1.5, 'log', 0.3);
R.ampRef10 = 8.29 / 5.4; R.ampLocal = 8.29 / R.u15; R.p95ratio = 3.76 / R.u15; R.p95alt = [4.40 / R.u15, 5.42 / R.u15];
R.ReFull = (5.4 * 1400) / 1.529e-5; R.scale = 5e6 / R.ReFull;
R.frontal = { original: 0.018 * 3400 * 1400, S1: 0.0221 * 3400 * 1400 };

// Figure 1: the Sun's height across the rule's window on 21 December, against 21 June.
const VJ = vec('2026-06-21');
const f1 = figure(chart({
  title: 'The Sun over Helio City, Seoul, in the rule\'s 09:00-15:00 window', xLabel: 'Korea Standard Time (hours)', yLabel: 'Sun altitude (degrees)',
  series: [
    { name: '21 December', x: V.map((v) => v.h), y: V.map((v) => v.alt), colour: 'var(--c-blog)' },
    { name: '21 June', x: VJ.map((v) => v.h), y: VJ.map((v) => v.alt), colour: 'var(--c-tools)', dash: '6 4' },
  ],
  bands: [{ x0: best.from, x1: best.to }],
  vlines: [{ x: (day.noon.getTime() - KST('2026-12-21', 0).getTime()) / 3600e3, text: `solar noon ${R.noonKST}`, dy: 120 }],
  xDomain: [9, 15], yDomain: [0, 80], xTicks: [9, 10, 11, 12, 13, 14, 15],
  desc: `On 21 December the Sun is ${V[0].alt.toFixed(1)} degrees up at 09:00, peaks at ${day.noonAlt.toFixed(1)} degrees at ${R.noonKST} and is ${V[V.length - 1].alt.toFixed(1)} degrees up at 15:00 KST.`,
}), `Figure 1. Sun altitude at Helio City (37.5° N) through the 25 fifteen-minute instants of the Korean winter-solstice rule, from the Sun position calculator's maths. Solar noon comes at ${R.noonKST} KST because Seoul lies ${(135 - SITE.lon).toFixed(1)}° west of the time zone's meridian, so the window holds ${R.before.toFixed(1)} hours of morning and ${R.after.toFixed(1)} of afternoon. The two consecutive hours with the highest lowest Sun (shaded) run ${hm(KST('2026-12-21', 0, best.from * 60))} to ${hm(KST('2026-12-21', 0, best.to * 60))}, when the Sun never drops below ${best.lo.toFixed(1)}°. In June the noon Sun stands ${R.summerNoonAlt.toFixed(1)}° high.`);

// Figure 2: spacing a south block must keep for a ground-floor window to get those two hours.
const Hs = Array.from({ length: 46 }, (_, i) => i + 1);
const f2 = figure(chart({
  title: 'Gap a south-side block needs for two hours of solstice sun', xLabel: 'Height of the block to the south (storeys of 3 m)', yLabel: 'North-south gap (m)',
  series: [
    { name: 'Ground-floor window (1.5 m)', x: Hs, y: Hs.map((st) => need(st * 3, 1.5)), colour: 'var(--c-blog)' },
    { name: '10th-floor window (28.5 m)', x: Hs, y: Hs.map((st) => (st * 3 > 28.5 ? need(st * 3, 28.5) : 0)), colour: 'var(--c-tools)', dash: '6 4' },
  ],
  hlines: [{ y: 33, text: 'one 33 m grid step' }, { y: 99, text: 'three grid steps' }],
  xDomain: [1, 46], yDomain: [0, 270], xTicks: [1, 10, 20, 30, 35, 45],
  desc: `A 35-storey block to the south needs a ${need(105).toFixed(0)} m gap and a 45-storey block ${need(135).toFixed(0)} m for a ground-floor window to get two hours of sun on 21 December.`,
}), `Figure 2. The north-south distance a long east-west block must keep from a window to the north so that the window sees the Sun for the best two hours of 21 December (${hm(KST('2026-12-21', 0, best.from * 60))} to ${hm(KST('2026-12-21', 0, best.to * 60))} KST), from the Sun's altitude and azimuth at the nine instants. About ${R.ratioBest.toFixed(2)} m of gap per metre of height above the window: ${need(30).toFixed(0)} m behind a 10-storey block, ${need(105).toFixed(0)} m behind 35 storeys and ${need(135).toFixed(0)} m behind 45. Real layouts beat this by putting towers in gaps, not in rows: that is what the paper's tall, thin alternatives do.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sun', f1); md = inject(md, 'gap', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v), 1));
