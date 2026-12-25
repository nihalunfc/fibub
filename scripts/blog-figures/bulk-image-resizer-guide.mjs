// Figure for src/blog/guides/bulk-image-resizer.md, made with the Bulk photo resizer's own maths
// (src/lib/image/bulk.ts: targetSize; src/lib/image/batch.ts: applyPattern, uniqueNames).
// Run: node --experimental-transform-types scripts/blog-figures/bulk-image-resizer-guide.mjs
import fs from 'node:fs';
import { targetSize } from '../../src/lib/image/bulk.ts';
import { applyPattern, uniqueNames } from '../../src/lib/image/batch.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/bulk-image-resizer.md', import.meta.url);
const base = { mode: 'long', long: 1600, width: 1080, height: 1080, fit: 'inside', percent: 50, noEnlarge: true };
const show = (iw, ih, o) => { const t = targetSize(iw, ih, { ...base, ...o }); return `${iw}x${ih} -> ${t.w}x${t.h}${t.crop ? ' crop ' + t.crop.map((v) => Math.round(v)).join(',') : ''}${t.note ? ' (' + t.note + ')' : ''}`; };
console.log(show(4032, 3024, {}), '|', show(3024, 4032, {}), '|', show(1280, 960, {}));
console.log(show(4032, 3024, { mode: 'exact', fit: 'fill' }), '|', show(4032, 3024, { mode: 'exact', fit: 'inside' }), '|', show(4032, 3024, { mode: 'exact', fit: 'stretch' }));
console.log(show(4032, 3024, { mode: 'percent', percent: 50 }), '| MP', (4032 * 3024 / 1e6).toFixed(2), (1600 * 1200 / 1e6).toFixed(2), (1600 * 1200 / (4032 * 3024) * 100).toFixed(1) + '%');
const d = new Date(2026, 11, 6);
console.log(uniqueNames([0, 1, 2, 39].map((i) => applyPattern('{date}-shop-{n}', 'IMG_' + i, i, 40, d) + '.jpg')).join(' '));
console.log(uniqueNames(['IMG_0001', 'IMG_0001'].map((n, i) => applyPattern('{name}', n, i, 2, d) + '.jpg')).join(' '));

// Figure: share of the original pixels kept, for a 12 MP phone photo (4032 x 3024), as the long edge setting changes.
const L = Array.from({ length: 41 }, (_, i) => 400 + i * 90);
const share = L.map((l) => { const t = targetSize(4032, 3024, { ...base, long: l }); return +(100 * t.w * t.h / (4032 * 3024)).toFixed(2); });
const marks = [1080, 1600, 2048].map((l) => { const t = targetSize(4032, 3024, { ...base, long: l }); return [l, t.w, t.h, (100 * t.w * t.h / (4032 * 3024)).toFixed(1)]; });
console.log('marks', JSON.stringify(marks));
const fig = chart({
  title: 'How much of a 12 MP photo is left after resizing', xLabel: 'Long edge setting (pixels)', yLabel: 'Pixels kept (% of original)',
  series: [{ name: 'Pixels kept', kind: 'line', x: L, y: share }],
  xDomain: [400, 4000], yDomain: [0, 100], vlines: [{ x: 1600, text: '1600: 15.7 %' }, { x: 2048, text: '2048: 25.8 %', dy: 16 }],
  desc: 'For a 4032 by 3024 photo, the share of pixels kept rises with the square of the long edge: 1600 pixels keeps 15.7 %, 2048 keeps 25.8 %, and 4032 keeps all of them.', height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pixels', figure(fig, 'Pixels kept from a 4032 by 3024 phone photo for each long edge setting, worked out with targetSize() from the Bulk photo resizer. Halve the long edge and you keep a quarter of the pixels.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
