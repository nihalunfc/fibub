// Figures for src/blog/discoveries/ai-art-palettes-colour-blind-safe-ciede2000.md, made with the maths of the
// Science colour palette maker (src/lib/sci/palette.ts: hexToRgb, oklch, srgbToLab, de2000, seen, closestPairs,
// lchToSrgb). Every number comes from the paper's own printed hex codes; nothing is simulated.
// Run: node scripts/blog-figures/ai-art-palettes-colour-blind-safe-ciede2000.mjs
import fs from 'node:fs';
import { hexToRgb, rgbToHex, oklch, lchToSrgb, closestPairs, srgbToLab, de2000, VISIONS, VISION_NAMES } from '../../src/lib/sci/palette.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ai-art-palettes-colour-blind-safe-ciede2000.md', import.meta.url);

// The eight palettes exactly as printed in Cui L (2025), SHS Web of Conferences 219, 02002 (CC BY 4.0),
// Table 1 (three artworks) and Table 2 (five "dimensions"). Five hex codes per row, in the printed order.
const PAL = {
  'Artwork 1': ['#0442BF', '#F0CEB5', '#0487D9', '#03658C', '#43CAD9'],
  'Artwork 2': ['#3749C5', '#3530BF', '#B52E2B', '#545BA9', '#ABD98B'],
  'Artwork 3': ['#056CF2', '#003F84', '#EDF6F6', '#05AFF2', '#05C7F2'],
  '1st Dimension': ['#034FA9', '#ECBCAE', '#E6EAFC', '#69D9F9', '#A175EC'],
  '2nd Dimension': ['#0243EE', '#030A54', '#031E95', '#93D7FC', '#ED7A17'],
  '3rd Dimension': ['#1FA2F0', '#972609', '#E2012F', '#4AE0F9', '#010304'],
  '4th Dimension': ['#3061F2', '#6DDAF2', '#50A638', '#EAF205', '#9366DE'],
  '5th Dimension': ['#BDAAF9', '#A8E0FB', '#DEE7F8', '#D3B8EF', '#37BEF8'],
};
const ORPHAN = '#2dd2ec'; // the one hex code in the paper's running text (section 5.2)
const WARN = 10;          // the tool's own default "too close" threshold, in CIEDE2000 units

const names = Object.keys(PAL);
const rows = names.map((k) => {
  const cols = PAL[k].map((h) => hexToRgb(h));
  const cp = closestPairs(cols);
  const by = Object.fromEntries(cp.map((p) => [p.vision, p]));
  const impaired = cp.filter((p) => p.vision !== 'normal');
  const worst = impaired.reduce((a, b) => (b.min < a.min ? b : a));
  return { k, hex: PAL[k], cols, by, normal: by.normal.min, worst };
});

// ---- Figure 1: normal vision against the worst of the four impaired views ----
const xi = names.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Smallest colour difference inside each published palette',
  xLabel: 'Palette, as the paper lists it', yLabel: 'Smallest ΔE00 between any two colours',
  series: [
    { name: 'Normal colour vision', kind: 'dots', x: xi, y: rows.map((r) => +r.normal.toFixed(2)), size: 4 },
    { name: 'Worst of the four other views', kind: 'dots', x: xi, y: rows.map((r) => +r.worst.min.toFixed(2)), size: 4 },
  ],
  xDomain: [0.5, 8.5], yDomain: [0, 24], xTicks: xi,
  xFmt: (v) => ['A1', 'A2', 'A3', 'D1', 'D2', 'D3', 'D4', 'D5'][v - 1],
  hlines: [{ y: WARN, text: 'the tool’s “too close” line, ΔE00 10' }],
  desc: `Smallest CIEDE2000 difference between any two colours in each of the paper's eight five-colour palettes, under normal vision and under the worst of deuteranopia, protanopia, tritanopia and greyscale. Every palette falls below 10 in at least one view, and three fall below 1.`,
  height: 280,
});

// ---- Figure 2: where the 40 colours sit in hue and lightness ----
const flat = names.flatMap((k) => PAL[k].map((h) => ({ k, h, lch: oklch(hexToRgb(h)) })));
const blues = flat.filter((f) => f.lch[2] >= 180 && f.lch[2] < 320);
const fig2 = chart({
  title: 'All 40 published colours, by hue and lightness',
  xLabel: 'OKLCH hue (degrees)', yLabel: 'OKLCH lightness (0 to 100)',
  series: [
    { name: `Hue 180° to 320° (${blues.length} of 40)`, kind: 'dots', x: blues.map((f) => +f.lch[2].toFixed(1)), y: blues.map((f) => +(f.lch[0] * 100).toFixed(1)), size: 4 },
    { name: 'Every other hue', kind: 'dots', x: flat.filter((f) => !(f.lch[2] >= 180 && f.lch[2] < 320)).map((f) => +f.lch[2].toFixed(1)), y: flat.filter((f) => !(f.lch[2] >= 180 && f.lch[2] < 320)).map((f) => +(f.lch[0] * 100).toFixed(1)), size: 4 },
  ],
  xDomain: [0, 360], yDomain: [0, 100], xTicks: [0, 60, 120, 180, 240, 300, 360],
  bands: [{ x0: 180, x1: 320, text: 'blue to violet' }],
  desc: `The 40 colours the paper prints, placed by OKLCH hue and lightness. ${blues.length} of the 40 lie between 180 and 320 degrees, the blue-to-violet band, which is why the palettes lose so much under tritanopia and in greyscale.`,
  height: 280,
});

// ---- Figure 3: keep every hue and chroma, re-space the lightness ----
const fixed = rows.map((r) => {
  const lch = r.cols.map((c) => oklch(c));
  const order = lch.map((_, i) => i).sort((a, b) => lch[a][0] - lch[b][0]);
  const out = new Array(5);
  order.forEach((idx, rank) => { out[idx] = lchToSrgb(0.30 + (0.60 * rank) / 4, lch[idx][1], lch[idx][2]); });
  const cp = closestPairs(out);
  return { k: r.k, cols: out, hex: out.map(rgbToHex), worst: Math.min(...cp.filter((p) => p.vision !== 'normal').map((p) => p.min)), cp };
});
const fig3 = chart({
  title: 'Same hues, lightness spread evenly from 30 to 90',
  xLabel: 'Palette, as the paper lists it', yLabel: 'Worst-case smallest ΔE00',
  series: [
    { name: 'As published', kind: 'dots', x: xi, y: rows.map((r) => +r.worst.min.toFixed(2)), size: 4 },
    { name: 'Lightness re-spaced', kind: 'dots', x: xi, y: fixed.map((f) => +f.worst.toFixed(2)), size: 4 },
  ],
  xDomain: [0.5, 8.5], yDomain: [0, 16], xTicks: xi,
  xFmt: (v) => ['A1', 'A2', 'A3', 'D1', 'D2', 'D3', 'D4', 'D5'][v - 1],
  hlines: [{ y: WARN, text: 'ΔE00 10' }],
  desc: `For each palette, the worst-case smallest CIEDE2000 difference across deuteranopia, protanopia, tritanopia and greyscale, as published and after keeping every hue and chroma but spreading the five lightnesses evenly from 30 to 90. The worst case rises from between 0.39 and 8.21 to between 9.95 and 12.62.`,
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'mins', figure(fig1, `Figure 1. The smallest CIEDE2000 difference between any two colours in each published palette, worked out with the Science colour palette maker's own colour-blind check. A1 to A3 are Table 1's artworks, D1 to D5 are Table 2's dimensions. Under normal vision three palettes are already under ΔE00 10; under the worst of the four other views all eight are.`));
md = inject(md, 'hues', figure(fig2, `Figure 2. The 40 printed colours in OKLCH hue and lightness. ${blues.length} of 40 sit in the blue-to-violet band, 180° to 320°, and most of those also sit in a narrow lightness range, which is what the colour-blind check reacts to.`));
md = inject(md, 'fixed', figure(fig3, `Figure 3. Keeping every colour's hue and chroma and spreading the five lightnesses evenly from 30 to 90 lifts the worst case of every palette, seven of the eight clear of the ΔE00 10 line. Nothing about the hues changed.`));
fs.writeFileSync(ART, md);

// ---- numbers quoted in the article ----
const f2 = (v) => v.toFixed(2);
console.log('palette        ' + VISIONS.map((v) => VISION_NAMES[v].slice(0, 8).padStart(9)).join(' '));
for (const r of rows) console.log(r.k.padEnd(15) + VISIONS.map((v) => f2(r.by[v].min).padStart(9)).join(' ') + `   worst: ${VISION_NAMES[r.worst.vision]} ${r.hex[r.worst.i]}/${r.hex[r.worst.j]}`);
console.log('under 10 in normal vision:', rows.filter((r) => r.normal < WARN).map((r) => r.k).join(', '));
console.log('worst-case under 1:', rows.filter((r) => r.worst.min < 1).map((r) => `${r.k} ${f2(r.worst.min)}`).join(', '));
console.log('hues 180-320:', blues.length, 'of', flat.length, '; hue range', Math.min(...flat.map((f) => f.lch[2])).toFixed(1), 'to', Math.max(...flat.map((f) => f.lch[2])).toFixed(1));
const near = flat.map((f) => ({ ...f, d: de2000(srgbToLab(hexToRgb(ORPHAN)), srgbToLab(hexToRgb(f.h))) })).sort((a, b) => a.d - b.d);
console.log(`orphan ${ORPHAN} nearest:`, near.slice(0, 3).map((n) => `${n.h} (${n.k}) ΔE00 ${f2(n.d)}`).join(' | '));
const pairs = [];
for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) pairs.push({ a: flat[i], b: flat[j], d: de2000(srgbToLab(hexToRgb(flat[i].h)), srgbToLab(hexToRgb(flat[j].h))) });
pairs.sort((x, y) => x.d - y.d);
console.log('closest two of the 40 across palettes:', pairs.slice(0, 3).map((p) => `${p.a.h} (${p.a.k}) / ${p.b.h} (${p.b.k}) ΔE00 ${f2(p.d)}`).join(' | '));
for (const f of fixed) console.log('fixed', f.k.padEnd(15), f2(f.worst).padStart(6), f.hex.join(' '));
const greyPair = rows.find((r) => r.k === 'Artwork 2').by.grey;
console.log('Artwork 2 greyscale pair:', PAL['Artwork 2'][greyPair.i], PAL['Artwork 2'][greyPair.j], f2(greyPair.min));
console.log('figures written');
