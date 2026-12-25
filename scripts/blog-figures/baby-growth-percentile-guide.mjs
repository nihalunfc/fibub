// Figures for src/blog/guides/baby-growth-percentile.md, made with the Baby growth tool's own code
// (src/lib/everyday/growth.ts: lms, assess, valueAtZ, with the WHO LMS tables in src/lib/everyday/whogrowth.ts).
// Run: node scripts/blog-figures/baby-growth-percentile-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { register } from 'node:module';
// growth.ts imports its table without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { lms, assess, valueAtZ } = await import('../../src/lib/everyday/growth.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/baby-growth-percentile.md', import.meta.url);
// Our own made-up boy, weighed at five visits (months, kg).
const visits = [[2, 5.2], [4, 6.6], [6, 7.6], [9, 8.6], [12, 9.2]];
const res = visits.map(([a, w]) => ({ a, w, ...assess('wfa', 'b', w, a) }));
console.log(JSON.stringify(res.map((r) => ({ age: r.a, kg: r.w, z: +r.z.toFixed(3), pct: +r.pct.toFixed(1), median: +r.median.toFixed(2) }))), JSON.stringify(lms('wfa', 'b', 9)));

// Figure 1: WHO weight-for-age for boys, 3rd, 50th and 97th percentile lines, with the visits as dots.
const ages = Array.from({ length: 49 }, (_, i) => i / 2);
const line = (z) => ages.map((a) => +valueAtZ(z, lms('wfa', 'b', a)).toFixed(2));
const fig1 = chart({
  title: 'Weight for age, boys (WHO), with one baby\'s visits', xLabel: 'Age (months)', yLabel: 'Weight (kg)',
  series: [{ name: '97th', kind: 'line', x: ages, y: line(1.8808), colour: 'var(--muted)', dash: '4 4', noLegend: true, label: { text: '97th' } },
    { name: '50th', kind: 'line', x: ages, y: line(0), colour: 'var(--muted)', noLegend: true, label: { text: '50th' } },
    { name: '3rd', kind: 'line', x: ages, y: line(-1.8808), colour: 'var(--muted)', dash: '4 4', noLegend: true, label: { text: '3rd' } },
    { name: 'Baby', kind: 'dots', x: visits.map((v) => v[0]), y: visits.map((v) => v[1]), size: 4.5, colour: 'var(--c-blog)', noLegend: true }],
  xDomain: [0, 24], yDomain: [2, 16], xTicks: [0, 3, 6, 9, 12, 15, 18, 21, 24], width: 560, height: 280,
  desc: 'The made-up boy\'s five weights sit between the 29th and 38th percentile, just under the WHO median line, from 2 to 12 months.',
});
// Figure 2: at 6 months, how the percentile changes with weight (boys).
const kg = Array.from({ length: 41 }, (_, i) => 6 + i * 0.1);
const pc = kg.map((w) => +assess('wfa', 'b', w, 6).pct.toFixed(1));
console.log('9.5 ->', pc[35], '7.9 ->', pc[19], '8.0 ->', pc[20], '6 mo: 7.6 ->', pc[16], '8.1 ->', pc[21], '7.1 ->', pc[11], '9.6 ->', pc[36]);
const fig2 = chart({
  title: 'Percentile for each weight, boys at 6 months', xLabel: 'Weight (kg)', yLabel: 'Percentile',
  series: [{ name: 'Percentile', kind: 'line', x: kg, y: pc }], xDomain: [6, 10], yDomain: [0, 100], hlines: [{ y: 50, text: 'median 7.93 kg' }], height: 250,
  desc: 'Near the median, 100 grams moves a 6-month-old boy about 4.5 percentiles; near the 97th percentile the same 100 grams moves it less than 1.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'curves', figure(fig1, 'WHO weight-for-age lines for boys at the 3rd, 50th and 97th percentiles, worked out from the official LMS values by the tool\'s valueAtZ(), and a made-up baby\'s five visits. An illustration, not a real child.'));
  md = inject(md, 'scurve', figure(fig2, 'The percentile the tool\'s assess() gives for each weight of a 6-month-old boy. Percentiles bunch up in the middle and spread out at the ends.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
