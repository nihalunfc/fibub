// Figures for src/blog/discoveries/mymensingh-bangladesh-pm25-118-ugm3-us-and-india-aqi-categories-check.md, made with the
// maths of the Air quality calculator (src/lib/sci/aqi.ts: US AQI with the 2024 PM2.5 breakpoints, India National AQI).
// Run: node scripts/blog-figures/mymensingh-bangladesh-pm25-118-ugm3-us-and-india-aqi-categories-check.mjs
import fs from 'node:fs';
import { usSub, inSub, US_CATS, IN_CATS } from '../../src/lib/sci/aqi.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mymensingh-bangladesh-pm25-118-ugm3-us-and-india-aqi-categories-check.md', import.meta.url);

// Inputs from the paper: Hossain et al. (2025), Front. Sustain. Cities 7:1497768 (CC BY 4.0). Mymensingh, Bangladesh.
// Mean PM2.5 and PM10 in ug/m3 (field readings of 5 to 10 minutes and DoE station data).
const PM25 = [
  ['Whole study', 118], ['Residential', 98], ['Mixed land use', 158], ['Traffic', 118], ['Morning', 66], ['Evening', 151],
  ['January (station)', 237], ['July (station)', 107], ['Monsoon', 130], ['Summer', 184], ['Winter', 203],
];
const PM10 = [['Whole study', 200], ['Residential', 156], ['Mixed land use', 272], ['Traffic', 212], ['Morning', 87], ['Afternoon', 259]];
const WHO_24H = 15, WHO_YEAR = 5;                              // WHO 2021 guideline values quoted by the paper, ug/m3

const rows25 = PM25.map(([n, c]) => ({ n, c, us: usSub('PM2.5', c), ind: inSub('PM2.5', c) }));
const rows10 = PM10.map(([n, c]) => ({ n, c, us: usSub('PM10', c), ind: inSub('PM10', c) }));
const cat = (s, cats) => cats[s.cat].name;

const X25 = Array.from({ length: 131 }, (_, i) => i * 2); // 0 to 260
const curve = (f, key) => X25.map((c) => { const s = f(key, c); return s && Number.isFinite(s.index) ? Math.min(s.index, 500) : null; });
const usY = curve(usSub, 'PM2.5'), inY = curve(inSub, 'PM2.5');
const xs = X25.filter((_, i) => usY[i] != null && inY[i] != null);
const fig1 = chart({
  title: 'PM2.5 to air quality index', xLabel: 'PM2.5 (µg/m³, treated as a 24-hour mean)', yLabel: 'Index',
  series: [
    { name: 'US AQI (2024 breakpoints)', kind: 'line', x: xs, y: X25.map((c, i) => usY[i]).filter((v) => v != null) },
    { name: 'India National AQI', kind: 'line', dash: '5 4', x: xs, y: X25.map((c, i) => inY[i]).filter((v, i2) => usY[i2] != null && v != null) },
    { name: 'Whole-study mean, 118', kind: 'dots', x: [118], y: [rows25[0].us.index], size: 6 },
    { name: 'January and July station means', kind: 'dots', x: [237, 107], y: [usSub('PM2.5', 237).index, usSub('PM2.5', 107).index], size: 5 },
  ],
  xDomain: [0, 260], yDomain: [0, 420],
  desc: 'US and Indian air quality index against PM2.5. The paper\'s whole-study mean of 118 micrograms per cubic metre gives a US AQI of 195, which is Unhealthy, and an Indian AQI of 293, which is Poor.',
  height: 290,
});
const X10 = Array.from({ length: 101 }, (_, i) => i * 4);
const fig2 = chart({
  title: 'Paper\'s PM2.5 means against the WHO 24-hour guideline', xLabel: 'Group (see table)', yLabel: 'Multiple of WHO 15 µg/m³',
  series: [{ name: 'PM2.5 mean divided by 15', kind: 'dots', x: PM25.map((_, i) => i + 1), y: PM25.map(([, c]) => +(c / WHO_24H).toFixed(2)), size: 5 }],
  xDomain: [0, 12], yDomain: [0, 18], hlines: [{ y: 1, text: 'WHO 24-hour guideline' }], xFmt: (v) => String(Math.round(v)),
  desc: 'Every PM2.5 mean in the paper is between 4 and 16 times the WHO 24-hour guideline of 15 micrograms per cubic metre.',
  height: 260,
});

console.log(JSON.stringify({
  pm25: rows25.map((x) => ({ n: x.n, c: x.c, us: x.us.index, usCat: cat(x.us, US_CATS), in: x.ind.text, inCat: cat(x.ind, IN_CATS), xWHO: +(x.c / WHO_24H).toFixed(2) })),
  pm10: rows10.map((x) => ({ n: x.n, c: x.c, us: x.us.index, usCat: cat(x.us, US_CATS), in: x.ind.text, inCat: cat(x.ind, IN_CATS) })),
  xWhoYear: +(118 / WHO_YEAR).toFixed(1),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'aqi', figure(fig1, 'Figure 1. The two index scales the tool uses, with the paper\'s whole-study PM2.5 mean (large dot) and its January and July station means. The concentrations are the paper\'s; the index values are ours. The paper\'s readings were short snapshots, so treating them as 24-hour means is our assumption.'));
  md = inject(md, 'who', figure(fig2, 'Figure 2. Each PM2.5 mean in the paper divided by the WHO 24-hour guideline of 15 µg/m³, numbered in the order of the table below (1 = whole study, 2 = residential, and so on).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
