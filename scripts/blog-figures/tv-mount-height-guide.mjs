// Figure for src/blog/guides/tv-mount-height.md, made with the tool's own maths (src/lib/everyday/tv-mount-height.ts).
// Run: node --experimental-transform-types scripts/blog-figures/tv-mount-height-guide.mjs
import fs from 'node:fs';
import { IN_CM, placement, lookAngle, tiltFor, screenAngle } from '../../src/lib/everyday/tv-mount-height.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/tv-mount-height.md', import.meta.url);
const inch = (v) => (v / IN_CM).toFixed(1);
const p = placement(55 * IN_CM, 42 * IN_CM);
console.log('55 in: w', inch(p.width), 'h', inch(p.height), 'bottom', inch(p.bottom), 'top', inch(p.top));
console.log('middle at 60 in, 108 in away:', lookAngle(18 * IN_CM, 108 * IN_CM).toFixed(1), 'top edge', lookAngle((60 + p.height / IN_CM / 2 - 42) * IN_CM, 108 * IN_CM).toFixed(1));
const q = placement(65 * IN_CM, 66 * IN_CM);
console.log('65 in at 66 in middle: bottom', inch(q.bottom), 'top', inch(q.top), 'w', inch(q.width), 'h', inch(q.height), 'look up 120 in', lookAngle(24 * IN_CM, 120 * IN_CM).toFixed(1), 'tilt', tiltFor(66 * IN_CM, 42 * IN_CM, 120 * IN_CM).toFixed(1));
console.log('screen angle 55 in at 108 in', screenAngle(p.width, 108 * IN_CM).toFixed(1));
const H = Array.from({ length: 13 }, (_, i) => 42 + i * 4); // middle of the screen, inches
const D = [72, 108, 144];
const series = D.map((d, i) => ({ name: `${d / 12} ft away`, kind: 'line', x: H, y: H.map((h) => +lookAngle((h - 42) * IN_CM, d * IN_CM).toFixed(2)), dash: i === 0 ? '5 4' : undefined, colour: i === 2 ? 'var(--ink)' : undefined }));
const fig = chart({
  title: 'How far you look up, by height of the screen middle', xLabel: 'Middle of the screen above the floor (in), eyes at 42 in', yLabel: 'Look-up angle (degrees)', series,
  xDomain: [42, 90], yDomain: [0, 35], hlines: [{ y: 10, text: 'about 10 degrees' }], height: 290,
  desc: `With eyes at 42 in, a screen middle at 66 in is ${lookAngle(24 * IN_CM, 72 * IN_CM).toFixed(0)} degrees up from 6 ft, ${lookAngle(24 * IN_CM, 108 * IN_CM).toFixed(0)} from 9 ft and ${lookAngle(24 * IN_CM, 144 * IN_CM).toFixed(0)} from 12 ft.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'angle', figure(fig, 'Angle you look up to the middle of the screen from seated eyes at 42 in, from lookAngle() in the calculator, for three viewing distances. The dashed line marks the tool\'s 10 degree rule of thumb: sitting farther back lets you hang a TV higher.'));
fs.writeFileSync(ART, md); console.log('Chart', (fig.length / 1024).toFixed(1), 'KB');
