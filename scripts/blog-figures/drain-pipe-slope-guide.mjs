// Figure for src/blog/guides/drain-pipe-slope.md, made with src/lib/everyday/drain-pipe-slope.ts.
// Run: node --experimental-transform-types scripts/blog-figures/drain-pipe-slope-guide.mjs
import fs from 'node:fs';
import { dropOver, minSlope, RUN_UNITS } from '../../src/lib/everyday/drain-pipe-slope.ts';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/guides/drain-pipe-slope.md', import.meta.url);
const ft = RUN_UNITS.ft.m, inch = 0.0254;
const runs = Array.from({ length: 11 }, (_, i) => i * 10); // 0..100 ft
const line = (size) => runs.map((r) => dropOver(r * ft, minSlope('ipc', size)) / inch);
console.log('20 ft: 2 in', line(2)[2], '3 in', line(3)[2], '8 in', line(8)[2], '100 ft 4 in', line(4)[10]);
const fig = chart({
  title: 'Least drop over a run, IPC minimums', xLabel: 'Run length (ft)', yLabel: 'Drop (in)',
  series: [{ name: 'up to 2.5 in pipe, 1/4 in per ft', kind: 'line', x: runs, y: line(2) }, { name: '3 to 6 in pipe, 1/8 in per ft', kind: 'line', x: runs, y: line(4), dash: '5 4' }, { name: '8 in and larger, 1/16 in per ft', kind: 'line', x: runs, y: line(8), dash: '2 3' }],
  xDomain: [0, 100], yDomain: [0, 25], height: 300,
  desc: 'Over a 20 foot run the least fall is 5 inches for a pipe up to 2.5 inches, 2.5 inches for a 3 to 6 inch pipe and 1.25 inches for an 8 inch pipe; over 100 feet the figures are 25, 12.5 and 6.25 inches.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'fall', figure(fig, 'Minimum drop = run x minimum slope, from dropOver() and minSlope(\'ipc\', size) in src/lib/everyday/drain-pipe-slope.ts. Other codes use other minimums: check the official source for your area.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
