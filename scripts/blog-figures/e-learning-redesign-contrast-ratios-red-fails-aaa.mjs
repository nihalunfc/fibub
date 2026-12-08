// Figures for src/blog/discoveries/e-learning-redesign-contrast-ratios-red-fails-aaa.md, made with the maths of the
// Contrast checker (src/lib/sci/contrast.ts: parseColour, luminance, contrast, ratioText, nearestPassing, LEVELS)
// and the Colour vision simulator (src/lib/sci/colourvision.ts: cvdMatrix, simulate, toSrgb).
// Run: node scripts/blog-figures/e-learning-redesign-contrast-ratios-red-fails-aaa.mjs
import fs from 'node:fs';
import * as C from '../../src/lib/sci/contrast.ts';
import { cvdMatrix, simulate, toSrgb } from '../../src/lib/sci/colourvision.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/e-learning-redesign-contrast-ratios-red-fails-aaa.md', import.meta.url);

// From the paper: Putra KR, Umaroh S, Rafina N (2024), E3S Web of Conferences 484, 02002,
// doi:10.1051/e3sconf/202448402002 (CC BY 4.0). Table 4 prints the colours and the ratios below; Table 5 prints two
// ratios with no colour codes; the abstract and conclusion claim "the highest contrast ratio of 15.16:1".
const WHITE = '#FFFFFF', INK = '#393939', RED = '#C80808', BLUE = '#0366D8';
const PAPER = [
  { row: 1, colours: [WHITE, INK, RED], ratio: 11.54, level: 'AAA' },
  { row: 2, colours: [WHITE, INK], ratio: 11.54, level: 'AAA' },
  { row: 3, colours: [BLUE, WHITE], ratio: 5.39, level: 'AA' },
];
const OLD = [2.3, 2.93];           // Table 5, the design before the redesign
const CLAIM = 15.16;               // abstract and conclusion

const rgb = (h) => C.parseColour(h);
const ratio = (a, b) => C.contrast(rgb(a), rgb(b));
const shown = (a, b) => C.ratioText(ratio(a, b));

// 1. Does every pair in each row reach the ratio and the level the row claims?
const pairs = (cs) => cs.flatMap((a, i) => cs.slice(i + 1).map((b) => [a, b]));
const rows = PAPER.map((r) => ({
  row: r.row, claimed: r.ratio, level: r.level,
  pairs: pairs(r.colours).map(([a, b]) => ({ a, b, got: +ratio(a, b).toFixed(4), shown: shown(a, b) })),
}));
// The AAA threshold for normal text and the AA threshold, from the tool's own level table.
const AAA = C.LEVELS.find((l) => l.id === 'aaa').need, AA = C.LEVELS.find((l) => l.id === 'aa').need, UI = C.LEVELS.find((l) => l.id === 'ui').need;

// 2. The grey a stated ratio against white implies: L = 1.05/ratio - 0.05, then back through the sRGB transfer curve.
const greyLevelFor = (r) => toSrgb(1.05 / r - 0.05) * 255;
const hexFor = (r) => C.hex([0, 0, 0].map(() => Math.round(greyLevelFor(r))));
const implied = [CLAIM, ...OLD, AAA, AA, UI].map((r) => ({ r, level: +greyLevelFor(r).toFixed(2), hex: hexFor(r), back: +C.contrast(rgb(hexFor(r)), rgb(WHITE)).toFixed(4) }));
const bestPair = Math.max(...pairs([WHITE, INK, RED, BLUE]).map(([a, b]) => ratio(a, b)));

// 3. Repairing the old design, and taking the two text colours to AAA.
const repairs = [...OLD.map((r) => hexFor(r)), BLUE, RED].map((h) => {
  const fix45 = C.nearestPassing(rgb(h), rgb(WHITE), AA), fix7 = C.nearestPassing(rgb(h), rgb(WHITE), AAA);
  return { from: h, at: +ratio(h, WHITE).toFixed(4), to45: C.hex(fix45), got45: +C.contrast(fix45, rgb(WHITE)).toFixed(4), to7: C.hex(fix7), got7: +C.contrast(fix7, rgb(WHITE)).toFixed(4) };
});

// 4. The same palette through simulated colour vision deficiency.
const KINDS = [['Normal', null], ['Protanopia', 'protan'], ['Deuteranopia', 'deutan'], ['Tritanopia', 'tritan']];
const cvd = KINDS.map(([name, kind]) => {
  const sim = (h) => (kind ? simulate(rgb(h), cvdMatrix(kind)) : rgb(h));
  const s = { white: sim(WHITE), ink: sim(INK), red: sim(RED), blue: sim(BLUE) };
  return { name, hex: Object.fromEntries(Object.entries(s).map(([k, v]) => [k, C.hex(v)])),
    redWhite: +C.contrast(s.red, s.white).toFixed(4), blueWhite: +C.contrast(s.blue, s.white).toFixed(4),
    inkWhite: +C.contrast(s.ink, s.white).toFixed(4), redBlue: +C.contrast(s.red, s.blue).toFixed(4), redInk: +C.contrast(s.red, s.ink).toFixed(4) };
});

// ---- Figure 1: contrast against white for every grey, with the paper's numbers on it.
const gx = [], gy = [];
for (let v = 0; v <= 255; v++) { gx.push(v); gy.push(+C.contrast([v, v, v], [255, 255, 255]).toFixed(4)); }
const fig1 = chart({
  title: 'Contrast against white, and what each stated ratio implies',
  xLabel: 'Grey level of the darker colour (0 to 255)', yLabel: 'Contrast ratio against white',
  series: [
    { name: 'every grey, by the WCAG formula', kind: 'line', x: gx, y: gy },
    { name: 'the paper’s stated ratios', kind: 'dots', size: 4, x: [Math.round(greyLevelFor(CLAIM)), 57, 150.75, 170.86], y: [CLAIM, 11.5492, 2.93, 2.3] },
  ],
  xDomain: [0, 255], yDomain: [1, 21],
  hlines: [{ y: AAA, text: 'AAA normal text, 7:1' }, { y: AA, text: 'AA normal text, 4.5:1' }, { y: UI, text: '1.4.11 non-text, 3:1' }],
  vlines: [{ x: 57, text: '#393939', dy: 14 }, { x: 38, text: '15.16:1 needs #262626', left: true }],
  desc: 'Contrast ratio against white for every grey level. The paper’s 11.54:1 lands exactly on its own #393939; its claimed highest ratio of 15.16:1 needs a grey of about #262626, darker than any colour the paper prints.',
  height: 300,
});

// ---- Figure 2: each text colour against white, under normal and simulated colour vision.
const xi = [0, 1, 2, 3];
const fig2 = chart({
  title: 'Each text colour on white, through simulated colour vision',
  xLabel: 'Colour vision', yLabel: 'Contrast ratio against white',
  series: [
    { name: '#393939 body text', kind: 'line', x: xi, y: cvd.map((c) => c.inkWhite) },
    { name: '#0366D8 button blue', kind: 'line', x: xi, y: cvd.map((c) => c.blueWhite) },
    { name: '#C80808 accent red', kind: 'line', x: xi, y: cvd.map((c) => c.redWhite) },
  ],
  xDomain: [-0.15, 3.15], yDomain: [3.5, 12.5], xTicks: xi, xFmt: (t) => ['Normal', 'Protan', 'Deutan', 'Tritan'][t] ?? '',
  hlines: [{ y: AAA, text: 'AAA normal text, 7:1' }, { y: AA, text: 'AA normal text, 4.5:1' }],
  desc: 'Contrast against white for the paper’s three text colours, as the Colour vision simulator renders them for protanopia, deuteranopia and tritanopia. The red swings from 7.36 to 4.62, crossing the AAA line.',
  height: 300,
});

// ---- Figure 3: pairs inside the palette, against the 3:1 non-text rule the paper names.
const fig3 = chart({
  title: 'Pairs inside the palette, against the 3:1 non-text rule',
  xLabel: 'Colour vision', yLabel: 'Contrast ratio of the pair',
  series: [
    { name: 'red against the button blue', kind: 'line', x: xi, y: cvd.map((c) => c.redBlue) },
    { name: 'red against the body grey', kind: 'line', x: xi, y: cvd.map((c) => c.redInk) },
  ],
  xDomain: [-0.15, 3.15], yDomain: [1, 3.6], xTicks: xi, xFmt: (t) => ['Normal', 'Protan', 'Deutan', 'Tritan'][t] ?? '',
  hlines: [{ y: UI, text: 'criterion 1.4.11 needs 3:1' }],
  desc: 'Contrast between the palette’s own colours. Red against the button blue is 1.11:1 normally and never passes 1.41:1 under simulated colour vision deficiency, far below the 3:1 the paper’s own named criterion asks for.',
  height: 280,
});

console.log(JSON.stringify({ rows, thresholds: { AAA, AA, UI }, implied, bestPair: +bestPair.toFixed(4), repairs, cvd }, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'greys', figure(fig1, 'Figure 1. Contrast ratio against white for every grey level, by the WCAG formula the Contrast checker uses. The paper’s 11.54:1 sits exactly on its own #393939 (grey level 57); the 15.16:1 its abstract calls the highest needs a grey near #262626, and the two failing ratios of the old design imply greys around #979797 and #ababab.'));
  md = inject(md, 'cvd', figure(fig2, 'Figure 2. The same three text colours on white, put through the Colour vision simulator’s full-dichromat matrices. Contrast depends on lightness alone, so the grey body text does not move, but the red’s ratio swings from 7.36:1 (protanopia) to 4.62:1 (deuteranopia).'));
  md = inject(md, 'pairs', figure(fig3, 'Figure 3. Contrast between the palette’s own colours, which is what criterion 1.4.11 measures for icons, borders and states. Red against the button blue stays between 1.11:1 and 1.41:1 for every vision type, well under 3:1.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
