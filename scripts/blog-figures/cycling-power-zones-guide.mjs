// Figure for src/blog/guides/cycling-power-zones.md, made with the Cycling zones tool's own maths
// (src/lib/everyday/cyclezones.ts: ftpFrom20, ftpFromRamp, zones, wPerKg, category).
// Run: node scripts/blog-figures/cycling-power-zones-guide.mjs   (rewrites the chart inside the guide)
import fs from 'node:fs';
import { ftpFrom20, ftpFromRamp, zones, wPerKg, category } from '../../src/lib/everyday/cyclezones.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/cycling-power-zones.md', import.meta.url);
// Worked example (our own rider): ramp test best minute 320 W, 68 kg, threshold heart rate 165 bpm.
const ftp = ftpFromRamp(320);
console.log({ ftp, wkg: wPerKg(ftp, 68), cat: category(wPerKg(ftp, 68)), same20: ftp / 0.95, from20at250: ftpFrom20(250) });
console.log(zones(ftp, 165).map((z) => `${z.n} ${z.name}: ${z.lo}-${z.hi ?? ''} W, HR ${z.hrLo ?? ''}-${z.hrHi ?? ''}`).join('\n'));

// Figure: what one rider's zones look like before and after a training block, FTP 200 to 300 W.
const f = Array.from({ length: 21 }, (_, i) => 200 + i * 5);
const fig = chart({
  title: 'Every zone moves with FTP', xLabel: 'FTP (watts)', yLabel: 'Zone starts at (watts)',
  series: [2, 3, 4, 5, 6].map((n) => ({ name: `Z${n}`, kind: 'line', dash: n === 6 ? '4 4' : undefined, x: f, y: f.map((v) => zones(v, null)[n - 1].lo) })),
  xDomain: [200, 300], yDomain: [100, 460], height: 280, vlines: [{ x: 240, text: 'Example rider, 240 W' }],
  desc: 'The watts at which zones 2 to 6 start, for FTPs from 200 to 300 W. Zone 2 starts at 112 W for a 200 W FTP and 168 W for 300 W; zone 6 at 242 and 363 W.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'zones', figure(fig, 'Figure 1. Where zones 2 to 6 start, worked out by the Cycling zones tool for FTPs from 200 to 300 W. A 10% rise in FTP lifts every zone by 10%, so the higher zones gain the most watts.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB', zones(200, null)[1].lo, zones(300, null)[1].lo, zones(200, null)[5].lo, zones(300, null)[5].lo);
