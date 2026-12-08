// Figures for src/blog/guides/pace-band.md, made with the tool's own code (src/lib/everyday/pace-band.ts: splits, fmt).
// Run: node --experimental-transform-types scripts/blog-figures/pace-band-guide.mjs   (rewrites the chart inside the guide)
// pace-band.ts imports './body' without an extension, so this script registers a one-line resolver for it first.
import fs from 'node:fs';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent("export async function resolve(s,c,n){try{return await n(s,c)}catch(e){if(s.startsWith('.'))return n(s+'.ts',c);throw e}}"));
const { splits, fmt } = await import('../../src/lib/everyday/pace-band.ts');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/guides/pace-band.md', import.meta.url);
const DIST = 8, T = 44 * 60; // 8 km in 44:00, so 5:30 per km on average
const even = splits(DIST, T, 'even');
const series = [0, 6, 12].map((sh) => {
  const s = splits(DIST, T, sh ? 'neg' : 'even', sh);
  return { sh, s, d: s.map((r, i) => +(r.total - even[i].total).toFixed(1)) };
});
const ks = [0, ...even.map((r) => r.at)];
const fig = chart({
  title: 'Clock time compared with an even-paced band', xLabel: 'Kilometre marker', yLabel: 'Seconds ahead (-) or behind (+) even pace',
  series: series.map(({ sh, d }) => ({ name: sh ? `Negative split, ${sh} s` : 'Even pace', kind: 'line', x: ks, y: [0, ...d] })),
  xDomain: [0, DIST], desc: 'A negative split starts behind the even-pace clock, is furthest behind at halfway, then catches up and finishes level at the goal time.', height: 300,
});
const hm = splits(21.0975, 6600, 'even');
console.log(JSON.stringify({ even: even.map((r) => fmt(r.total)).join(' '), neg6: series[1].s.map((r) => fmt(r.split) + '/' + fmt(r.total)).join(' '), maxBehind12: Math.max(...series[2].d), hmRows: hm.length, hmLast: [hm[21].at, fmt(hm[21].split), fmt(hm[21].total)], hmFirst: fmt(hm[0].split) }));
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'gap', figure(fig, 'Figure 1. splits() from the pace band tool for 8 km in 44:00: the running total at each kilometre marker for a negative split, minus the total for an even pace. Every line ends at 0 because the finish time does not change.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1), 'KB');
