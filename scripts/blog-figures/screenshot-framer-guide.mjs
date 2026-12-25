// Figure for src/blog/guides/screenshot-framer.md, made with the framer's own layout maths
// (src/lib/image/frame.ts: frameLayout).
// Run: node --experimental-transform-types scripts/blog-figures/screenshot-framer-guide.mjs
import fs from 'node:fs';
import { frameLayout } from '../../src/lib/image/frame.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/screenshot-framer.md', import.meta.url);
const base = { iw: 1440, ih: 900, frame: 'browser', caption: false, captionSize: 28 };
const pads = Array.from({ length: 31 }, (_, i) => i * 5);
const presets = [['1920x1080', '1920 x 1080'], ['1080x1080', '1080 x 1080'], ['1200x630', '1200 x 630']];
const series = presets.map(([id, name]) => ({ name, kind: 'line', x: pads, y: pads.map((pad) => +(100 * frameLayout({ ...base, pad, preset: id }).scale).toFixed(1)) }));
const at64 = Object.fromEntries(presets.map(([id]) => [id, +(100 * frameLayout({ ...base, pad: 64, preset: id }).scale).toFixed(1)]));
const cap = +(100 * frameLayout({ ...base, pad: 64, caption: true, preset: '1200x630' }).scale).toFixed(1);
console.log({ at64, cap, at150: series[2].y.at(-1) });
const svg = chart({
  title: 'How big a 1440 x 900 screenshot ends up', xLabel: 'Padding (px)', yLabel: 'Picture shown at (%)',
  series, xDomain: [0, 150], yDomain: [30, 140], hlines: [{ y: 100, text: 'full size' }], vlines: [{ x: 64, text: '64 px' }], height: 270,
  desc: `With 64 px padding and a browser frame the screenshot is shown at ${at64['1200x630']}% in 1200 x 630, ${at64['1080x1080']}% in 1080 x 1080 and ${at64['1920x1080']}% in 1920 x 1080.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'scale', figure(svg, 'The scale the framer uses for a 1440 x 900 screenshot in a browser frame, for paddings from 0 to 150 px in three output sizes, worked out with its own layout function. Above the dashed 100% line the picture is enlarged.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
