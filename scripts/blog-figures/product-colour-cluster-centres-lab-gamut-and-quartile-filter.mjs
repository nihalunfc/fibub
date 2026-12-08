// Figures for src/blog/discoveries/product-colour-cluster-centres-lab-gamut-and-quartile-filter.md, made with the
// maths of the Delta E calculator (src/lib/sci/colourdiff.ts: labToSrgb, labToLch, lchToLab, dE76/dE94/dE00) and
// the colour-blind views of src/lib/sci/palette.ts. Every input is a number printed in the paper's Table 1.
// Run: node scripts/blog-figures/product-colour-cluster-centres-lab-gamut-and-quartile-filter.mjs
import fs from 'node:fs';
import { labToSrgb, labToLch, lchToLab, labToXyz, xyzToSrgb, adapt, dE76, dE94, dE00 } from '../../src/lib/sci/colourdiff.ts';
import { srgbToLab, de2000, grey, simulateRgb, rgbToHex } from '../../src/lib/sci/palette.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/product-colour-cluster-centres-lab-gamut-and-quartile-filter.md', import.meta.url);

// Table 1 of Tsai C-M and Gao X (2020), E3S Web of Conferences 179, 02064 (CC BY 4.0): "Results of cluster
// analysis". Columns Image, Object, L* Q1, L* Q3, then the cluster centre's L*, a*, b*. Q1 and Q3 are printed on
// each image's first row only and belong to the whole image.
const Q = { 1: [38.81, 65.65], 2: [52.39, 98.27], 3: [74.49, 99.50] };
const C = [
  { img: 1, obj: 1, lab: [51.17, 54.61, -14.52] }, { img: 1, obj: 2, lab: [49.94, -6.72, -49.39] }, { img: 1, obj: 3, lab: [57.49, 44.16, 49.73] },
  { img: 2, obj: 1, lab: [67.06, -15.74, -38.87] }, { img: 2, obj: 2, lab: [55.02, 70.33, 43.92] }, { img: 2, obj: 3, lab: [91.88, 19.54, 21.11] }, { img: 2, obj: 4, lab: [55.21, 14.95, 44.63] },
  { img: 3, obj: 1, lab: [56.40, 69.70, 17.14] }, { img: 3, obj: 2, lab: [80.75, 9.59, 37.52] }, { img: 3, obj: 3, lab: [78.64, -22.92, -37.56] }, { img: 3, obj: 4, lab: [86.41, -29.66, 53.12] },
];
const raw = (lab, w) => xyzToSrgb(adapt(labToXyz(lab, w), w, 'D65'));
const outBy = (lab, w) => Math.max(0, ...raw(lab, w).map((v) => Math.max(-v, v - 255)));
// Largest in-gamut chroma at a lightness and hue (bisection on the tool's own labToSrgb gamut flag).
const maxChroma = (L, hue) => { let lo = 0, hi = 200; for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; labToSrgb(lchToLab([L, m, hue]), 'D65').inGamut ? (lo = m) : (hi = m); } return lo; };
const maxLightnessAtChroma = (hue, Cmin) => { let lo = 0, hi = 100; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; maxChroma(m, hue) >= Cmin ? (lo = m) : (hi = m); } return lo; };

const rows = C.map((r) => {
  const lch = labToLch(r.lab), g65 = labToSrgb(r.lab, 'D65'), g50 = labToSrgb(r.lab, 'D50');
  const [q1, q3] = Q[r.img];
  return { ...r, lch, g65, g50, q1, q3, inQ: r.lab[0] >= q1 && r.lab[0] <= q3, out65: outBy(r.lab, 'D65'), out50: outBy(r.lab, 'D50') };
});

// ---- Figure 1: every centre's L* against its own image's quartile window ----
const xi = rows.map((_, i) => i + 1);
const EDGES = [[0.5, 3.5, 1], [3.5, 7.5, 2], [7.5, 11.5, 3]];
const stepX = EDGES.flatMap(([a, b]) => [a, b]);
const rows65q1 = EDGES.flatMap(([, , im]) => [Q[im][0], Q[im][0]]);
const rows65q3 = EDGES.flatMap(([, , im]) => [Q[im][1], Q[im][1]]);
const fig1 = chart({
  title: 'Cluster-centre lightness against the paper’s own quartile filter',
  xLabel: 'Table 1 row (image / object)', yLabel: 'CIE L*',
  // Q1 and Q3 drawn as flat steps across the rows of each image.
  series: [
    { name: 'Q1 and Q3 of the image', kind: 'line', x: stepX, y: rows65q1, colour: 'var(--muted)', dash: '5 4' },
    { name: '', noLegend: true, kind: 'line', x: stepX, y: rows65q3, colour: 'var(--muted)', dash: '5 4' },
    { name: 'Cluster centre L* (inside)', kind: 'dots', x: xi.filter((_, i) => rows[i].inQ), y: rows.filter((r) => r.inQ).map((r) => r.lab[0]), size: 4 },
    { name: 'Cluster centre L* (impossible)', kind: 'dots', x: xi.filter((_, i) => !rows[i].inQ), y: rows.filter((r) => !r.inQ).map((r) => r.lab[0]), size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [0.5, 11.5], yDomain: [30, 105], xTicks: xi,
  xFmt: (v) => `${rows[v - 1].img}/${rows[v - 1].obj}`,
  desc: 'The lightness of each of the paper’s eleven cluster centres, with the Q1 and Q3 lines of the image it came from. The paper says pixels below Q1 and above Q3 were removed before clustering, so every centre must fall between the two lines. Ten do; image 3 object 1 sits 18.09 below its own Q1.',
  height: 290,
});

// ---- Figure 2: the sRGB gamut in the lightness-chroma plane at two of the paper's hues ----
const Ls = Array.from({ length: 101 }, (_, i) => i);
const slice = (hue) => Ls.map((L) => +maxChroma(L, hue).toFixed(2));
const red3 = rows[7], red2 = rows[4];
const fig2 = chart({
  title: 'How light a colour of that hue and chroma can be',
  xLabel: 'CIE L*', yLabel: 'Largest C*ab inside sRGB',
  series: [
    { name: `Hue ${red3.lch[2].toFixed(1)}° (image 3, object 1)`, kind: 'line', x: Ls, y: slice(red3.lch[2]) },
    { name: `Hue ${red2.lch[2].toFixed(1)}° (image 2, object 2)`, kind: 'line', x: Ls, y: slice(red2.lch[2]) },
    { name: '', noLegend: true, kind: 'dots', x: [red3.lab[0], red2.lab[0]], y: [+red3.lch[1].toFixed(2), +red2.lch[1].toFixed(2)], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [0, 100], yDomain: [0, 130],
  vlines: [{ x: 74.49, text: 'image 3: Q1 = 74.49' }, { x: 52.39, text: 'image 2: Q1 = 52.39', left: true, dy: 16 }],
  hlines: [{ y: +red3.lch[1].toFixed(2), text: `C* = ${red3.lch[1].toFixed(2)}` }],
  desc: 'The largest chroma an sRGB colour can have at each lightness, for the two reddest hues in the paper. At the hue and chroma of image 3 object 1 no displayable colour is lighter than L* 59.72, so none could survive that image’s Q1 of 74.49. The control, image 2 object 2, fits in a window only 5.26 wide and its reported lightness is inside it.',
  height: 290,
});

// ---- Figure 3: how far outside sRGB each centre falls, under two reference whites ----
const fig3 = chart({
  title: 'How far each published centre falls outside sRGB',
  xLabel: 'Table 1 row (image / object)', yLabel: 'Worst channel, outside 0 to 255 by',
  series: [
    { name: 'Read as D65', kind: 'dots', x: xi, y: rows.map((r) => +r.out65.toFixed(2)), size: 4 },
    { name: 'Read as D50', kind: 'dots', x: xi, y: rows.map((r) => +r.out50.toFixed(2)), size: 4 },
  ],
  xDomain: [0.5, 11.5], yDomain: [0, 180], xTicks: xi,
  xFmt: (v) => `${rows[v - 1].img}/${rows[v - 1].obj}`,
  desc: 'For each cluster centre, how far the worst red, green or blue channel lands outside the 0 to 255 range when the CIELAB values are converted to sRGB. Read against the D65 white, image 1 object 2 misses by 165 levels; read against D50 it lands on the gamut face at 0.24.',
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'quartiles', figure(fig1, 'Figure 1. Each cluster centre’s lightness with the Q1 and Q3 lines of its own image. Because the paper removes every pixel outside [Q1, Q3] before clustering, and an average of numbers inside an interval stays inside it, every centre must lie between the lines. Ten of the eleven do.'));
md = inject(md, 'gamut', figure(fig2, 'Figure 2. The sRGB gamut sliced at the paper’s two reddest hues, worked out by bisection with the Delta E calculator’s own gamut test. The horizontal line is image 3 object 1’s chroma; the gamut only reaches it below L* 59.72, well left of that image’s Q1 at 74.49.'));
md = inject(md, 'outside', figure(fig3, 'Figure 3. How far outside sRGB each published centre lands. Under D65 three centres miss, one of them by 165 of 255 levels; under D50 that one lands on the gamut face at 0.24, which is why we think the table is D50-referenced.'));
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article ----
console.log('row  L*     a*     b*    C*     h     hex(D65) inGamut out65   out50  inQ');
for (const r of rows) console.log(`${r.img}/${r.obj}  ${r.lab.map((v) => v.toFixed(2).padStart(6)).join(' ')} ${r.lch[1].toFixed(2).padStart(6)} ${r.lch[2].toFixed(1).padStart(5)}  ${r.g65.hex} ${String(r.g65.inGamut).padStart(5)} ${r.out65.toFixed(2).padStart(7)} ${r.out50.toFixed(2).padStart(6)}  ${r.inQ ? 'in' : 'BELOW Q1 by ' + (r.q1 - r.lab[0]).toFixed(2)}`);
console.log('raw D65 1/2:', raw(rows[1].lab, 'D65').map((v) => v.toFixed(2)).join(', '), ' raw D50 1/2:', raw(rows[1].lab, 'D50').map((v) => v.toFixed(2)).join(', '));
console.log('raw D65 2/3:', raw(rows[5].lab, 'D65').map((v) => v.toFixed(2)).join(', '), ' raw D65 3/3:', raw(rows[9].lab, 'D65').map((v) => v.toFixed(2)).join(', '));
console.log('max in-gamut L* at image3 red hue/chroma:', maxLightnessAtChroma(red3.lch[2], red3.lch[1]).toFixed(2), '; at image2 red:', maxLightnessAtChroma(red2.lch[2], red2.lch[1]).toFixed(2));
for (const img of [1, 2, 3]) {
  const g = rows.filter((r) => r.img === img);
  for (let i = 0; i < g.length; i++) for (let j = i + 1; j < g.length; j++)
    console.log(`dE ${g[i].img}/${g[i].obj} vs ${g[j].img}/${g[j].obj}: 76=${dE76(g[i].lab, g[j].lab).toFixed(2)} 94=${dE94(g[i].lab, g[j].lab).toFixed(2)} 00=${dE00(g[i].lab, g[j].lab).toFixed(2)} ratio76/00=${(dE76(g[i].lab, g[j].lab) / dE00(g[i].lab, g[j].lab)).toFixed(2)}`);
}
const ing = rows.filter((r) => r.g65.inGamut);
for (const r of ing) {
  const rgb = r.g65.rgb.map((v) => v / 255);
  console.log(`${r.img}/${r.obj} ${r.g65.hex} grey ${rgb && rgbToHex(grey(rgb))} deutan ${rgbToHex(simulateRgb(rgb, 'deutan'))}`);
}
const a = rows[4].g65.rgb.map((v) => v / 255), b = rows[6].g65.rgb.map((v) => v / 255);
console.log('2/2 vs 2/4  grey ΔE00', de2000(srgbToLab(grey(a)), srgbToLab(grey(b))).toFixed(2), ' deutan ΔE00', de2000(srgbToLab(simulateRgb(a, 'deutan')), srgbToLab(simulateRgb(b, 'deutan'))).toFixed(2));
const K = 24389 / 27;
console.log('kappa/116 =', (K / 116).toFixed(6), ' paper prints 7.87; 903.3/116 =', (903.3 / 116).toFixed(6));
const EPS = 216 / 24389, f = (t, s) => (t > EPS ? Math.cbrt(t) : (s * 116 * t + 16) / 116);
let wa = 0; for (let i = 0; i <= 2000; i++) { const t = (EPS * i) / 2000; wa = Math.max(wa, Math.abs(500 * (f(t, 7.87) - f(t, K / 116)))); }
console.log('largest a* shift from using 7.87:', wa.toFixed(4), ' b* shift:', (wa * 200 / 500).toFixed(4));
console.log('figures written');
