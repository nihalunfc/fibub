// Figure for src/blog/guides/signature-maker.md, made with the tool's own code: bounds() and smoothPath() from
// src/lib/web/signature.ts, and the PNG size rule copied from make() in src/tools/signature-maker/Tool.astro:
//   c.width = Math.ceil((b.w + padPx * 2) * k); c.height = Math.ceil((b.h + padPx * 2) * k);   with padPx = 6
// Run: node --experimental-transform-types scripts/blog-figures/signature-maker-guide.mjs
import fs from 'node:fs';
import { bounds, smoothPath } from '../../src/lib/web/signature.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/signature-maker.md', import.meta.url);
const pt = (x, y) => ({ x, y });
const strokes = [{ pts: [pt(40, 120), pt(70, 60), pt(100, 130), pt(160, 80)], w: 4, color: '#000' }, { pts: [pt(180, 110), pt(240, 70), pt(300, 125)], w: 4, color: '#000' }];
const b = bounds(strokes), padPx = 6;
const size = (k) => [Math.ceil((b.w + padPx * 2) * k), Math.ceil((b.h + padPx * 2) * k)];
console.log(b, [1, 2, 4].map(size), smoothPath([pt(0, 0), pt(10, 10), pt(20, 0), pt(30, 10)]));
// Pixels per inch when the PNG is printed at a given width.
const mm = Array.from({ length: 26 }, (_, i) => 20 + i * 2);
const ppi = (k) => mm.map((w) => +(size(k)[0] / (w / 25.4)).toFixed(0));
console.log('50 mm', [1, 2, 4].map((k) => +(size(k)[0] / (50 / 25.4)).toFixed(0)));
const s1 = ppi(1), s2 = ppi(2), s4 = ppi(4);
const svg = chart({
  title: 'How sharp the signature prints', xLabel: 'Printed width (mm)', yLabel: 'Pixels per inch',
  series: [{ name: 'Large (4×)', kind: 'line', x: mm, y: s4 }, { name: 'Normal (2×)', kind: 'line', x: mm, y: s2, colour: 'var(--c-tools)' }, { name: 'Small (1×)', kind: 'line', x: mm, y: s1, dash: '6 4', colour: 'var(--ink)' }],
  xDomain: [20, 70], yDomain: [0, 1500], height: 260, hlines: [{ y: 300, text: '300 ppi, sharp on paper' }],
  desc: `Arjun's signature printed 50 mm wide has about ${s1[15]} pixels per inch from the Small PNG, ${s2[15]} from Normal and ${s4[15]} from Large.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ppi', figure(svg, 'Pixels per inch for Arjun\'s signature (276, 552 or 1,104 px wide) printed from 20 to 70 mm wide. Sizes from the tool\'s bounds() and the page\'s own PNG size rule, copied from Tool.astro.'));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
