// Figure for src/blog/guides/heic-to-jpg.md. Uses the tool's helpers (src/lib/image/batch.ts: fmtSize, uniqueNames, baseName, extFor)
// and the size limit copied from src/tools/heic-to-jpg/Tool.astro (toCanvas): `if (w * h > 120e6) throw ...`.
// A decoded picture is RGBA image data, 4 bytes per pixel (createImageData in the same function).
// Run: node scripts/blog-figures/heic-to-jpg-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { fmtSize, uniqueNames, baseName, extFor } from '../../src/lib/image/batch.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/heic-to-jpg.md', import.meta.url);
const LIMIT = 120e6; // copied from Tool.astro
const tooBig = (w, h) => w * h > LIMIT; // copied from Tool.astro
const bytes = (w, h) => w * h * 4;
console.log(4032 * 3024, bytes(4032, 3024), fmtSize(bytes(4032, 3024)), (LIMIT / (4032 * 3024)).toFixed(2));
console.log(baseName('IMG_2041.HEIC') + '.' + extFor('image/jpeg'), uniqueNames(['IMG_2041.jpg', 'IMG_2042.jpg', 'img_2041.jpg', 'IMG_2041.jpg']));

// Common phone photo sizes (12, 24 and 48 megapixel 4:3 shots) and a few larger stitched panoramas.
const sizes = [['12 MP', 4032, 3024], ['24 MP', 5712, 4284], ['48 MP', 8064, 6048], ['Panorama 63 MP', 16000, 3944], ['Panorama 130 MP', 26000, 5000]];
const rows = sizes.map(([n, w, h]) => ({ n, mp: +(w * h / 1e6).toFixed(1), mb: +(bytes(w, h) / 1048576).toFixed(1), ok: !tooBig(w, h) }));
console.log(JSON.stringify(rows));
const okRows = rows.filter((r) => r.ok), noRows = rows.filter((r) => !r.ok);
const fig = chart({
  title: 'Pixel data for one decoded photo', xLabel: 'Megapixels', yLabel: 'Decoded pixel data (MB)',
  series: [
    { name: 'Memory = 4 bytes × pixels', kind: 'line', x: [0, 140], y: [0, 140e6 * 4 / 1048576], noLegend: true, colour: 'var(--line)' },
    { name: 'Converted', kind: 'dots', x: okRows.map((r) => r.mp), y: okRows.map((r) => r.mb), size: 5 },
    { name: 'Refused (over 120 MP)', kind: 'dots', x: noRows.map((r) => r.mp), y: noRows.map((r) => r.mb), size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 140], yDomain: [0, 560], vlines: [{ x: 120, text: '120 MP limit', left: true }], height: 280,
  desc: rows.map((r) => `${r.n}: ${r.mb} MB${r.ok ? '' : ' (refused)'}`).join('; ') + '.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'memory', figure(fig, `The decoded pixel data for one photo while the tool converts it (4 bytes per pixel; the browser needs at least this much memory), for 12, 24 and 48 megapixel phone photos and two made-up panoramas. Maya's 12 MP photos take ${rows[0].mb} MB each; a 48 MP photo takes ${rows[2].mb} MB. The tool refuses anything over 120 megapixels, about ${(LIMIT * 4 / 1048576).toFixed(0)} MB, and converts one photo at a time so the memory is freed before the next.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
