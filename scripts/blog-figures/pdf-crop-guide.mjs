// Figures for src/blog/guides/pdf-crop.md, made with the PDF crop tool's own code
// (src/lib/docs/pdfcrop.ts: cropBoxFor, PT_PER_MM, grayInPlace).
// Run: node scripts/blog-figures/pdf-crop-guide.mjs   (rewrites the charts inside the guide)
import fs from 'node:fs';
import { cropBoxFor, PT_PER_MM, grayInPlace } from '../../src/lib/docs/pdfcrop.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/pdf-crop.md', import.meta.url);
const A4 = { x: 0, y: 0, width: 595.28, height: 841.89, rot: 0 }; // A4 in points

// Figure 1: an A4 page shown fitted to a phone's width. Cutting m mm from the left and right makes the text this much bigger.
const ms = Array.from({ length: 31 }, (_, i) => i * 2); // 0 to 60 mm per side
const zoom = ms.map((m) => { const b = cropBoxFor(A4, { t: 0, r: m * PT_PER_MM, b: 0, l: m * PT_PER_MM }); return +(100 * (A4.width / b.width - 1)).toFixed(1); });
const ex = cropBoxFor(A4, { t: 25 * PT_PER_MM, r: 22 * PT_PER_MM, b: 20 * PT_PER_MM, l: 22 * PT_PER_MM });
console.log(JSON.stringify({ zoom: Object.fromEntries(ms.map((m, i) => [m, zoom[i]])), example: ex, mm: [ex.width / PT_PER_MM, ex.height / PT_PER_MM] }));
const fig1 = chart({
  title: 'Text size gain on a phone after trimming an A4 page', xLabel: 'Margin cut from left and right (mm each)', yLabel: 'Text bigger by (%)',
  series: [{ name: 'Gain', kind: 'line', x: ms, y: zoom }], xDomain: [0, 60], yDomain: [0, 140], vlines: [{ x: 22, text: '22 mm: +26.5 %' }], height: 260,
  desc: 'Cutting 10 mm from each side of an A4 page makes it 10.5 percent bigger when fitted to a phone screen, 22 mm gives 26.5 percent and 50 mm gives 91 percent.',
});

// Figure 2: the grey each colour becomes in the black-and-white copy (Rec. 601 weights in grayInPlace).
const colours = [['Black', [0, 0, 0]], ['Blue', [0, 0, 255]], ['Dark red', [200, 0, 0]], ['Green', [0, 128, 0]], ['Red', [255, 0, 0]], ['Orange', [255, 165, 0]], ['Yellow', [255, 255, 0]]];
const grey = colours.map(([, c]) => { const a = new Uint8ClampedArray([...c, 255]); grayInPlace(a); return a[0]; });
console.log(JSON.stringify(Object.fromEntries(colours.map(([n], i) => [n, grey[i]]))));
const fig2 = chart({
  title: 'The grey each colour turns into', xLabel: 'Colour on the page', yLabel: 'Grey level (0 black, 255 white)',
  series: [{ name: 'Grey', kind: 'dots', x: colours.map((_, i) => i + 1), y: grey, size: 5 }], xTicks: colours.map((_, i) => i + 1), xFmt: (t) => colours[t - 1]?.[0] ?? '',
  xDomain: [0.5, colours.length + 0.5], yDomain: [0, 255], yTicks: [0, 50, 100, 150, 200, 255], height: 260,
  desc: 'In the black and white copy, red becomes grey 76 and web green grey 75, almost the same; blue becomes 29, close to black; yellow becomes 226, close to white.',
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'zoom', figure(fig1, 'An A4 page (595.28 x 841.89 points) run through the tool\'s cropBoxFor() with the same cut on the left and right. The gain is the old width over the new width, minus one: how much bigger everything looks when the page is fitted to a screen.'));
  md = inject(md, 'grey', figure(fig2, 'Pure colours run through the tool\'s grayInPlace(), which uses the Rec. 601 weights 0.299 red, 0.587 green and 0.114 blue.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
