// Figures for src/blog/discoveries/plasma-sprayed-coating-pore-circularity-bands-aspect-ratios.md, made with the
// maths of the Image measure tool (src/lib/sci/image-measure.ts: roiGeometry, polyArea, polyPerimeter,
// ellipsePerimeter and inside), which is what the tool itself calls for every shape it reports.
// Run: node scripts/blog-figures/plasma-sprayed-coating-pore-circularity-bands-aspect-ratios.mjs
import fs from 'node:fs';
import * as M from '../../src/lib/sci/image-measure.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/plasma-sprayed-coating-pore-circularity-bands-aspect-ratios.md', import.meta.url);

// From the paper: Michalak M, Latka L, Szymczyk P, Sokolowski P (2017), ITM Web of Conferences 15, 06004,
// doi:10.1051/itmconf/20171506004 (CC BY 4.0). Section 2.4 lists the circularity classes
// "0.00-0.25; 0.26-0,50; 0.51-0.75; 0.76-1.00; 0.00-1.00"; section 3.5.1 gives circularity = 4 pi area / perimeter^2;
// images were taken "at magnifications of x 2000 and x 8000"; Table 3 gives the average pore size per class.
const BANDS = [[0.0, 0.25], [0.26, 0.5], [0.51, 0.75], [0.76, 1.0]];
const T3 = [
  { cls: 'Fine (nano)', unit: 'nm', s1: [94.0, 45.0], s2: [97.0, 29.0] },
  { cls: 'Submicron', unit: 'nm', s1: [639.0, 599.0], s2: [578.0, 552.0] },
  { cls: 'Micrometre', unit: 'µm', s1: [4.9, 5.2], s2: [3.3, 2.9] },
];
const MAG = [2000, 8000];

// Circularity, exactly as the paper defines it, from whatever area and perimeter the tool reports.
const circ = (area, perimeter) => (4 * Math.PI * area) / (perimeter * perimeter);
const ofRoi = (roi) => { const g = M.roiGeometry(roi); return { ...g, c: circ(g.area, g.perimeter) }; };
const ellipse = (r, b = 1000) => ofRoi({ kind: 'ellipse', x0: 0, y0: 0, x1: b * r, y1: b });
const rect = (r, b = 1000) => ofRoi({ kind: 'rect', x0: 0, y0: 0, x1: b * r, y1: b });

// Reference shapes with exact closed forms.
const tri = [[0, 0], [1000, 0], [500, -500 * Math.sqrt(3)]];
const SHAPES = {
  circle: ellipse(1).c,                                   // exactly 1
  square: rect(1).c,                                      // pi/4
  rect21: rect(2).c,                                      // 2 pi / 9
  triangle: circ(M.polyArea(tri), M.polyPerimeter(tri)),   // pi / (3 sqrt 3)
  ellipse21: ellipse(2).c,
};

// The aspect ratio each band edge demands, by bisection on the tool's own geometry.
const aspectFor = (target, f) => { let lo = 1, hi = 1e4; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; f(m).c > target ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
const edges = [...new Set(BANDS.flat())].sort((a, b) => b - a).filter((v) => v > 0)
  .map((t) => ({ t, ellipse: +aspectFor(t, ellipse).toFixed(4), rect: +aspectFor(t, rect).toFixed(4) }));

// ---- A disc drawn on a pixel grid, measured as a polygon outline (what the Polygon tool gives).
function digitise(D, cx = 0.5, cy = 0.5) {
  const R = D / 2, roi = { kind: 'ellipse', x0: -R + cx, y0: -R + cy, x1: R + cx, y1: R + cy };
  const rows = [];
  for (let y = Math.floor(-R + cy) - 1; y <= Math.ceil(R + cy) + 1; y++) {
    let l = null, r = null;
    for (let x = Math.floor(-R + cx) - 1; x <= Math.ceil(R + cx) + 1; x++) if (M.inside(roi, x + 0.5, y + 0.5)) { if (l === null) l = x; r = x + 1; }
    if (l !== null) rows.push({ y, l, r });
  }
  if (!rows.length) return null;
  const pts = [];
  let prev = null;
  for (const row of rows) { if (prev === null || row.r !== prev) pts.push([row.r, row.y]); prev = row.r; pts.push([row.r, row.y + 1]); }
  prev = null;
  for (let i = rows.length - 1; i >= 0; i--) { const row = rows[i]; if (prev === null || row.l !== prev) pts.push([row.l, row.y + 1]); prev = row.l; pts.push([row.l, row.y]); }
  const area = M.polyArea(pts), per = M.polyPerimeter(pts);
  const w = Math.max(...rows.map((r) => r.r)) - Math.min(...rows.map((r) => r.l)), hgt = rows.length;
  return { D, area, per, w, hgt, c: circ(area, per), eqd: Math.sqrt((4 * area) / Math.PI) };
}
const OFFS = [0, 0.25, 0.5, 0.75];
const spread = (D) => {
  const all = OFFS.flatMap((i) => OFFS.map((j) => digitise(D, i, j))).filter(Boolean);
  const c = all.map((a) => a.c), e = all.map((a) => a.eqd / D);
  return { D, cMin: Math.min(...c), cMax: Math.max(...c), cMean: c.reduce((a, b) => a + b, 0) / c.length,
    eMin: Math.min(...e), eMax: Math.max(...e), boxExact: all.every((a) => a.per === 2 * (a.w + a.hgt)) };
};
const DS = [2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 25, 30, 40, 50, 70, 100, 150, 200, 300, 400];
const grid = DS.map(spread);
const PI2_16 = Math.PI ** 2 / 16;

// ---- The two magnifications: pixel size scales exactly as 1/magnification, so pixels at x8000 are 4x smaller.
const magRatio = MAG[1] / MAG[0];
const classes = T3.map((r) => ({ cls: r.cls, unit: r.unit, s1: +(r.s1[0] / r.s1[1]).toFixed(4), s2: +(r.s2[0] / r.s2[1]).toFixed(4) }));

// ---- Figure 1: circularity against aspect ratio, with the paper's band edges.
const AR = []; for (let i = 0; i <= 240; i++) AR.push(1 + (i * 14) / 240);
const fig1 = chart({
  title: 'Circularity against aspect ratio, and the paper’s four classes',
  xLabel: 'Aspect ratio (long side ÷ short side)', yLabel: 'Circularity, 4π × area ÷ perimeter²',
  series: [
    { name: 'ellipse', kind: 'line', x: AR, y: AR.map((r) => +ellipse(r).c.toFixed(5)) },
    { name: 'rectangle', kind: 'line', x: AR, y: AR.map((r) => +rect(r).c.toFixed(5)) },
  ],
  xDomain: [1, 15], yDomain: [0, 1.02],
  hlines: [{ y: 0.76, text: '0.76 to 1.00' }, { y: 0.51, text: '0.51 to 0.75' }, { y: 0.26, text: '0.26 to 0.50' }, { y: 0.25, text: '0.00 to 0.25' }],
  desc: 'Circularity falls from 1 for a circle as a shape is stretched. The paper’s lowest class, 0.00 to 0.25, is only reached by an ellipse of about 9.5 to 1 or a rectangle of about 10.5 to 1.',
  height: 300,
});

// ---- Figure 2: what a pixel grid does to circularity.
const fig2 = chart({
  title: 'Circularity of a circle drawn on a pixel grid',
  xLabel: 'True diameter (pixels, log scale)', yLabel: 'Measured circularity',
  series: [
    { name: 'highest over sub-pixel positions', kind: 'line', x: grid.map((g) => Math.log10(g.D)), y: grid.map((g) => +g.cMax.toFixed(5)) },
    { name: 'average over sub-pixel positions', kind: 'line', x: grid.map((g) => Math.log10(g.D)), y: grid.map((g) => +g.cMean.toFixed(5)), dash: '5 4' },
    { name: 'lowest over sub-pixel positions', kind: 'line', x: grid.map((g) => Math.log10(g.D)), y: grid.map((g) => +g.cMin.toFixed(5)) },
  ],
  xDomain: [Math.log10(2), Math.log10(400)], yDomain: [0.3, 0.85], xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  hlines: [{ y: +PI2_16.toFixed(5), text: 'π²/16 = 0.6169, the limit' }, { y: 0.76, text: 'the paper’s top class starts' }],
  desc: 'A perfect circle traced on the pixel grid never measures 1. Its circularity closes on pi squared over 16, about 0.617, and below about ten pixels across it swings between 0.41 and 0.79 with nothing but sub-pixel position.',
  height: 300,
});

// ---- Figure 3: size survives where shape does not.
const fig3 = chart({
  title: 'Size survives the pixel grid; shape does not',
  xLabel: 'True diameter (pixels, log scale)', yLabel: 'Measured ÷ true diameter',
  series: [
    { name: 'equivalent diameter, highest', kind: 'line', x: grid.map((g) => Math.log10(g.D)), y: grid.map((g) => +g.eMax.toFixed(5)) },
    { name: 'equivalent diameter, lowest', kind: 'line', x: grid.map((g) => Math.log10(g.D)), y: grid.map((g) => +g.eMin.toFixed(5)) },
    { name: 'circularity ÷ π²/16', kind: 'line', x: grid.map((g) => Math.log10(g.D)), y: grid.map((g) => +(g.cMean / PI2_16).toFixed(5)), dash: '5 4' },
  ],
  xDomain: [Math.log10(2), Math.log10(400)], yDomain: [0.7, 1.3], xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  hlines: [{ y: 1, text: 'exact' }],
  desc: 'The equivalent diameter from the pixel count is within about 10 per cent of the truth above five pixels and within 1 per cent above twenty, while the measured circularity at ten pixels still runs from 0.53 to 0.68.',
  height: 290,
});

console.log(JSON.stringify({ SHAPES, exact: { pi4: Math.PI / 4, twoPi9: (2 * Math.PI) / 9, triExact: Math.PI / (3 * Math.sqrt(3)), PI2_16 }, edges,
  grid: grid.map((g) => [g.D, +g.cMin.toFixed(4), +g.cMean.toFixed(4), +g.cMax.toFixed(4), +g.eMin.toFixed(4), +g.eMax.toFixed(4), g.boxExact]),
  magRatio, classes }, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'bands', figure(fig1, 'Figure 1. Circularity against aspect ratio for an ellipse and a rectangle, worked out from the area and perimeter the Image measure tool reports. The dashed lines are the edges of the paper’s four classes. The lowest class, the one the paper says dominates both coatings, begins at an ellipse of 9.54 to 1.'));
  md = inject(md, 'pixels', figure(fig2, 'Figure 2. A perfect circle drawn on a pixel grid and traced as a polygon, measured with the same maths. Its circularity closes on π²/16 = 0.6169 and never reaches 1, so above about five pixels across the paper’s top class is out of reach; under about ten pixels the answer depends more on sub-pixel position than on shape.'));
  md = inject(md, 'size', figure(fig3, 'Figure 3. The same digitised circles measured for size instead of shape. The equivalent diameter from the pixel count is within 2.5 per cent of the truth from eight pixels up and within 1 per cent from twenty, while the measured circularity is still swinging widely at ten pixels.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
