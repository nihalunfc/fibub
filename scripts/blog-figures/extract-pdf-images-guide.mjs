// Figures for src/blog/guides/extract-pdf-images.md, made with the Extract PDF images tool's own code
// (src/lib/docs/pdfimages.ts: listImages, imageFile, encodePng). Run: node scripts/blog-figures/extract-pdf-images-guide.mjs
import fs from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { listImages, imageFile, encodePng } from '../../src/lib/docs/pdfimages.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/extract-pdf-images.md', import.meta.url);
// A JPEG skeleton (SOI, SOF0, EOI) with a given size: enough for pdf-lib to embed it untouched as DCTDecode.
const jpg = (w, h) => new Uint8Array(Buffer.from(`ffd8ffc0001108${h.toString(16).padStart(4, '0')}${w.toString(16).padStart(4, '0')}03011100021100031100ffd9`, 'hex'));
// Our worked example: a 4-page leaflet. A 240 x 80 logo (PNG, with a soft edge) on every page, a 1,200 x 800 photo (JPEG) on page 2,
// a 2,000 x 1,500 photo (JPEG) on page 3, a 32 x 32 bullet icon (PNG) on pages 1 and 4.
const logoPx = new Uint8Array(240 * 80 * 4); for (let y = 0; y < 80; y++) for (let x = 0; x < 240; x++) logoPx.set([20, 60 + (x >> 2), 120, x < 8 || x > 231 ? 0 : 255], (y * 240 + x) * 4);
const iconPx = new Uint8Array(32 * 32 * 3).fill(30);
const doc = await PDFDocument.create();
const logo = await doc.embedPng(encodePng(240, 80, 6, logoPx)), icon = await doc.embedPng(encodePng(32, 32, 2, iconPx));
const p1 = await doc.embedJpg(jpg(1200, 800)), p2 = await doc.embedJpg(jpg(2000, 1500));
for (let i = 1; i <= 4; i++) {
  const pg = doc.addPage([595, 842]); pg.drawImage(logo, { x: 20, y: 780, width: 120, height: 40 });
  if (i === 2) pg.drawImage(p1, { x: 40, y: 300, width: 480, height: 320 });
  if (i === 3) pg.drawImage(p2, { x: 40, y: 300, width: 480, height: 360 });
  if (i === 1 || i === 4) pg.drawImage(icon, { x: 40, y: 700, width: 8, height: 8 });
}
const pdf = new Uint8Array(await doc.save());
const found = await listImages(pdf);
for (const im of found.images) { const s = await imageFile(pdf, im); console.log(im.id, im.width + 'x' + im.height, im.kind, 'pages', im.pages.join(','), s?.name, s?.bytes.length); }
console.log('pages', found.pageCount, 'shown at >= 64 px:', found.images.filter((i) => i.width >= 64).length, 'at >= 500:', found.images.filter((i) => i.width >= 500).length);

// Figure: size of the PNG the tool writes, for a smooth picture and a noisy one, against the raw RGB size.
const sides = [100, 200, 300, 400, 500, 600, 800];
let seed = 7; const rnd = () => { let t = (seed += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) & 255; }; // mulberry32
const rawK = [], smoothK = [], noisyK = [];
for (const s of sides) {
  const sm = new Uint8Array(s * s * 3), no = new Uint8Array(s * s * 3);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = (y * s + x) * 3; sm.set([Math.round(255 * x / s), 90, 160], i); no.set([rnd(), rnd(), rnd()], i); }
  rawK.push(+(s * s * 3 / 1024).toFixed(1)); smoothK.push(+(encodePng(s, s, 2, sm).length / 1024).toFixed(1)); noisyK.push(+(encodePng(s, s, 2, no).length / 1024).toFixed(1));
}
console.log({ rawK, smoothK, noisyK });
const fig = chart({
  title: 'How big the saved PNG is', xLabel: 'Picture width and height (pixels, square)', yLabel: 'File size (KB)',
  series: [{ name: 'Raw pixels (w x h x 3)', kind: 'line', x: sides, y: rawK, dash: '4 4' }, { name: 'PNG of random noise', kind: 'line', x: sides, y: noisyK }, { name: 'PNG of a smooth fade', kind: 'line', x: sides, y: smoothK }],
  xDomain: [100, 800], desc: `At 800 x 800 pixels the raw pixels are ${rawK.at(-1)} KB; the PNG is ${noisyK.at(-1)} KB for noise and ${smoothK.at(-1)} KB for a smooth fade.`, height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'png', figure(fig, 'Size of the PNG file the tool writes (its own encodePng) for square test pictures, against the raw RGB pixel count. Noise cannot be squeezed; smooth areas shrink a lot. Made-up test pictures, not real photos.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
