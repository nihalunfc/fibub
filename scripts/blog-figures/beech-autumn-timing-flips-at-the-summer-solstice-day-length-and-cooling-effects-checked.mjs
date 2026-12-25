// Figures and numbers for src/blog/discoveries/beech-autumn-timing-flips-at-the-summer-solstice-day-length-and-cooling-effects-checked.md,
// made with the maths of the Sun position calculator (src/lib/astro/sun.ts: yearOfDays, seasons), the Probability
// distribution calculator (src/lib/sci/distributions.ts: DIST.f, DIST.normal) and the Degree days calculator
// (src/lib/sci/degreedays.ts: growing). Run:
//   node scripts/blog-figures/beech-autumn-timing-flips-at-the-summer-solstice-day-length-and-cooling-effects-checked.mjs
import fs from 'node:fs';
import { yearOfDays, seasons } from '../../src/lib/astro/sun.ts';
import { DIST } from '../../src/lib/sci/distributions.ts';
import { growing } from '../../src/lib/sci/degreedays.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/beech-autumn-timing-flips-at-the-summer-solstice-day-length-and-cooling-effects-checked.md', import.meta.url);

// From the paper: Rebindaine, Crowther, Renner, Wu, Zou, Mo, Ma, Bucher, Zohner (2026), eLife 14 RP107554,
// doi:10.7554/eLife.107554 (CC BY 4.0). Zurich; experiment 2 (2022): pre-solstice window 22 May-21 June, post-solstice
// 22 June-21 July; control 20 C day and night, day cooling 8/20 C, night cooling 20/8 C, full-day cooling 8 C;
// 12 h day and night blocks. Bud set shifts (days, mean +- 2 SE; + = later, - = earlier): pre full 4.1 +- 3.6,
// pre night 4.2 +- 3.6, pre day 0.2 +- 3.7, post full -5.2 +- 3.6, post day -5.3 +- 4.3, post night 3.8 +- 3.5.
// Controls pooled after ANOVA F(2,136) = 0.346, p = 0.708. Experiment 1 (2023): July cooling (22 June-23 July)
// early-leafing 1.4 +- 2.6 and late-leafing 4.9 +- 2.6 days later; August cooling (24 July-25 August) 4.5 and 4.4 days
// earlier (+- 2.6); spring cooling delayed late-leafers' leaf-out 4.6 +- 1.3 days and bud set moved 0.24 +- 0.06 days
// per day of leaf-out delay. Chamber photoperiods: spring 13 h, July 16 h, August 15 h.
// Our assumptions: Zurich at 47.378 N, 8.540 E; growing degree days with a 5 C base by the mean method, 12 h blocks
// treated as a daily mean.
const ZH = { name: 'Zurich', lat: 47.378, lon: 8.54, elev: 408, tz: 'Europe/Zurich' };
const R = {};
const yr = yearOfDays(ZH, 2023), at = (iso) => yr.find((d) => d.iso === iso);
const k0 = (iso) => yr.findIndex((d) => d.iso === iso);
const slope = (iso) => { const k = k0(iso); return ((yr[k + 1].dayH - yr[k - 1].dayH) / 2) * 60; }; // minutes per day
R.solstice2022 = seasons(2022)[1][1].toISOString(); R.solstice2023 = seasons(2023)[1][1].toISOString();
R.dayH = Object.fromEntries(['2023-04-04', '2023-05-22', '2023-05-24', '2023-06-21', '2023-07-21', '2023-07-23', '2023-07-24', '2023-08-25', '2023-11-02', '2023-12-21'].map((d) => [d, at(d).dayH]));
R.slope = Object.fromEntries(['2023-05-22', '2023-06-21', '2023-07-21', '2023-08-25', '2023-09-23'].map((d) => [d, slope(d)]));
R.windowChange = { pre: at('2023-06-21').dayH - at('2023-05-22').dayH, post: at('2023-07-21').dayH - at('2023-06-21').dayH };

// Statistics: +- 2 SE to SE, then a two-sided z test of the difference between windows (independent groups).
const N = DIST.normal, Z1 = { mu: 0, sigma: 1 };
const diff = (a, e2a, b, e2b) => { const se = Math.hypot(e2a / 2, e2b / 2), z = (a - b) / se; return { d: a - b, se, z, p: 2 * N.sf(Math.abs(z), Z1) }; };
R.pVsPost = { full: diff(4.1, 3.6, -5.2, 3.6), day: diff(0.2, 3.7, -5.3, 4.3), night: diff(4.2, 3.6, 3.8, 3.5) };
R.single = Object.fromEntries([['preFull', 4.1, 3.6], ['preNight', 4.2, 3.6], ['preDay', 0.2, 3.7], ['postFull', -5.2, 3.6], ['postDay', -5.3, 4.3], ['postNight', 3.8, 3.5]].map(([k, m, e2]) => [k, { z: m / (e2 / 2), p: 2 * N.sf(Math.abs(m / (e2 / 2)), Z1) }]));
R.july = { ratio: 4.9 / 1.4, ...diff(4.9, 2.6, 1.4, 2.6) };
R.anovaP = DIST.f.sf(0.346, { d1: 2, d2: 136 });
R.spring = 4.6 * 0.24;

// Heat sums: growing degree days over each 30-day window (base 5 C, mean method).
const gdd = (tmin, tmax) => 30 * growing({ tmin, tmax, mean: (tmin + tmax) / 2 }, 5, null, 'mean');
R.gdd = { control: gdd(20, 20), day: gdd(8, 20), night: gdd(8, 20), full: gdd(8, 8) };

// Figure 1: day length at Zurich through the growing season, with the windows and chamber photoperiods.
const days = yr.filter((d) => d.iso >= '2023-03-15' && d.iso <= '2023-11-15');
const doy = (iso) => (Date.parse(iso) - Date.UTC(2023, 0, 1)) / 864e5 + 1;
const f1 = figure(chart({
  title: 'Day length at Zurich, 2023, and the treatment windows', xLabel: 'Day of year (2023)', yLabel: 'Hours from sunrise to sunset',
  series: [
    { name: 'Natural day length', x: days.map((d) => doy(d.iso)), y: days.map((d) => d.dayH), colour: 'var(--c-blog)' },
    ...[['2023-04-04', '2023-05-24', 13], ['2023-06-22', '2023-07-23', 16], ['2023-07-24', '2023-08-25', 15]].map(([a, b, h], i) => ({ name: 'Chamber photoperiod', noLegend: i > 0, colour: 'var(--c-tools)', x: [doy(a), doy(b)], y: [h, h] })),
  ],
  bands: [{ x0: doy('2023-05-22'), x1: doy('2023-06-21'), text: 'before' }, { x0: doy('2023-06-22'), x1: doy('2023-07-21'), text: 'after' }],
  vlines: [{ x: doy('2023-06-21'), text: 'solstice', dy: 170, left: true }],
  yDomain: [9, 17], xDomain: [doy('2023-03-15'), doy('2023-11-15')],
  desc: `Day length at Zurich peaks at ${R.dayH['2023-06-21'].toFixed(2)} h on 21 June; it changes ${R.slope['2023-06-21'].toFixed(2)} min a day at the solstice and ${R.slope['2023-07-21'].toFixed(1)} a month later.`,
}), `Figure 1. Day length at Zurich (47.4° N) from the Sun position calculator's maths, with the paper's before- and after-solstice treatment windows (shaded) and the photoperiods set in the growth chambers (spring 13 h, July 16 h, August 15 h). Over each 30-day window the natural day changes by only ${(R.windowChange.pre * 60).toFixed(0)} and ${(R.windowChange.post * 60).toFixed(0)} minutes, and at the solstice itself by ${R.slope['2023-06-21'].toFixed(2)} minutes a day.`);

// Figure 2: bud set shift before and after the solstice, mean +- 2 SE.
const cases = [['Full-day cooling', 4.1, 3.6, -5.2, 3.6], ['Day cooling', 0.2, 3.7, -5.3, 4.3], ['Night cooling', 4.2, 3.6, 3.8, 3.5]];
const f2 = figure(chart({
  title: 'Bud set shift from 30 days of cooling, before and after the solstice', xLabel: 'Treatment (left dot: before the solstice, right dot: after)', yLabel: 'Days later (+) or earlier (−)',
  series: [
    { name: 'Before the solstice', kind: 'dots', size: 4, x: cases.map((_, i) => i - 0.12), y: cases.map((c) => c[1]), errors: cases.map((c) => c[2]), colour: 'var(--c-blog)' },
    { name: 'After the solstice', kind: 'dots', size: 4, x: cases.map((_, i) => i + 0.12), y: cases.map((c) => c[3]), errors: cases.map((c) => c[4]), colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 0, text: 'no change' }], xDomain: [-0.5, 2.5], yDomain: [-12, 10], xTicks: [0, 1, 2], xFmt: (v) => cases[Math.round(v)][0],
  desc: 'Day cooling moves bud set 0.2 days before the solstice and 5.3 days earlier after it; night cooling delays it both times.',
}), `Figure 2. The paper's bud set shifts (mean ± 2 standard errors) for the three cooling treatments of 2022. Day and night cooling remove the same heat (${R.gdd.control - R.gdd.day} growing degree days over 30 days, base 5 °C, against ${R.gdd.control} for the 20 °C control) yet push autumn in opposite directions after the solstice. Our z test of before against after: full-day p = ${R.pVsPost.full.p.toPrecision(2)}, day p = ${R.pVsPost.day.p.toFixed(3)}, night p = ${R.pVsPost.night.p.toFixed(2)}.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'daylength', f1); md = inject(md, 'shifts', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v), 1));
