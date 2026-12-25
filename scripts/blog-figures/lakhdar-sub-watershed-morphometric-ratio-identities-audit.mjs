// Figures for src/blog/discoveries/lakhdar-sub-watershed-morphometric-ratio-identities-audit.md.
// The tool side uses the real maths of the Watershed delineation tool (src/lib/sci/watershed.ts: Priority-Flood fill,
// D8 directions, flow accumulation, Strahler order, catchment, outline, longest flow path and area) on the tool's own
// example DEM (src/lib/sci/dem.ts), to show that the shape ratios are exact algebraic identities, not approximations.
// Run: node scripts/blog-figures/lakhdar-sub-watershed-morphometric-ratio-identities-audit.mjs
import fs from 'node:fs';
import { fill, d8, accumulate, strahler, streamLines, catchment, outline, longestFlowPath, maskArea } from '../../src/lib/sci/watershed.ts';
import { exampleGrid } from '../../src/lib/sci/dem.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/lakhdar-sub-watershed-morphometric-ratio-identities-audit.md', import.meta.url);

const K = 2 / Math.sqrt(Math.PI); // 1.1283791670955126: Re = K * sqrt(Rf), exactly

// ---- The paper's printed shape and linear indices -------------------------------------------
// Mofidi A, Layan B, El Aroussi O, Bougdira B, Eddoum I, El Yadari S, Rouiha A, Ben Abbou M, Benaabidate L (2025),
// E3S Web of Conferences 676, 01006, doi:10.1051/e3sconf/202567601006 (CC BY 4.0). Tables 2 to 5, as printed.
// [ID, name, Rf, Rc, Re, Cc, Rb, Dd, Fs, Rh]
const SW = [
  [1, 'Yssil', 0.333, 0.188, 0.651, 1.352, 3.375, 1.380, 0.732, 16.223],
  [2, 'Ayt Ajjani', 0.383, 0.219, 0.698, 2.135, 4.000, 1.866, 0.700, 24.457],
  [3, 'Mhassar', 0.284, 0.065, 0.601, 3.920, 5.505, 1.140, 0.886, 59.135],
  [4, 'Ghassaf', 0.245, 0.397, 0.558, 1.586, 5.147, 1.039, 0.959, 59.648],
  [5, 'Lakhdar', 0.269, 0.533, 0.585, 1.370, 6.551, 0.983, 0.815, 71.873],
  [6, 'Arouss', 0.327, 0.414, 0.645, 1.553, 6.688, 1.042, 0.761, 154.800],
  [7, 'Ait Hkim', 0.263, 0.467, 0.579, 1.463, 4.542, 1.059, 0.953, 56.159],
  [8, 'Asramt', 0.311, 0.421, 0.630, 1.541, 3.737, 0.977, 0.662, 93.658],
  [9, 'Barnat', 0.249, 0.273, 0.563, 1.915, 5.585, 1.108, 0.831, 38.907],
  [10, 'Tamarout', 0.342, 0.394, 0.660, 1.592, 5.000, 1.465, 0.633, 42.065],
  [11, 'Tainit', 0.269, 0.225, 0.586, 2.109, 5.637, 1.228, 0.744, 29.615],
  [12, 'Laghnadra', 0.372, 0.199, 0.688, 2.242, 13.000, 1.361, 0.527, 23.312],
  [13, 'Al Hofra', 0.391, 0.279, 0.706, 1.893, 3.500, 1.194, 0.708, 70.212],
  [14, 'Sahb Laghdar', 0.334, 0.178, 0.732, 2.367, 4.000, 1.077, 0.462, 31.142],
  [15, 'Chabet Al Guarrab', 0.483, 0.141, 0.784, 2.658, 2.000, 1.980, 1.284, 27.120],
  [16, 'Chabet Allwiza', 0.505, 0.134, 0.802, 2.726, 3.000, 5.760, 6.752, 54.631],
  [17, 'Ighram', 0.387, 0.504, 0.702, 1.409, 4.100, 1.666, 1.108, 121.287],
  [18, 'Oumia', 0.372, 0.264, 0.688, 1.946, 3.875, 1.256, 0.756, 66.178],
  [19, 'Sidi Boubker', 0.413, 0.361, 0.725, 1.664, 3.000, 1.708, 0.896, 46.232],
  [20, 'Assamsil', 0.416, 0.526, 0.728, 1.379, 2.875, 1.766, 1.039, 197.095],
  [21, 'Tacat', 0.392, 0.464, 0.706, 1.468, 3.000, 1.880, 0.715, 184.147],
  [22, 'Wasaw', 0.347, 0.476, 0.665, 1.450, 4.800, 0.928, 0.658, 140.376],
  [23, 'Tamtsmiykh', 0.406, 0.485, 0.720, 1.436, 3.125, 1.923, 1.012, 258.648],
  [24, 'Aqqa', 0.387, 0.279, 0.702, 1.892, 3.917, 1.064, 0.900, 188.596],
  [25, 'Tighbouwla', 0.390, 0.512, 0.705, 1.397, 3.250, 0.792, 0.639, 166.103],
  [26, 'Aqqa Sift', 0.400, 0.560, 0.714, 1.336, 3.500, 0.779, 1.023, 206.227],
  [27, 'Tissalliwine', 0.435, 0.386, 0.745, 1.609, 4.000, 1.119, 0.597, 168.702],
  [28, 'Ait Aqqa', 0.443, 1.720, 0.751, 0.762, 6.000, 0.978, 0.959, 94.870],
  [29, "A'fane", 0.421, 0.291, 0.732, 1.852, 3.000, 0.983, 0.376, 317.420],
  [30, 'oumchachlouw', 0.447, 0.659, 0.755, 1.232, 3.000, 0.924, 0.584, 328.465],
  [31, 'Tahzam', 0.442, 0.391, 0.751, 1.598, 5.000, 0.914, 0.808, 166.963],
  [32, 'Tafrawt', 0.459, 0.393, 0.765, 1.595, 3.000, 1.278, 0.705, 105.816],
  [33, 'Talant Sada', 0.450, 0.364, 0.757, 1.657, 3.000, 1.208, 0.608, 100.401],
  [34, 'Taghmout', 0.483, 0.484, 0.784, 1.437, 4.000, 2.186, 1.289, 89.622],
  [35, 'Awrir Tassaf', 0.418, 0.486, 0.730, 1.434, 3.000, 1.288, 0.982, 64.727],
  [36, 'Ait Sidi Mhammed', 0.443, 0.393, 0.751, 1.595, 6.000, 0.978, 0.959, 94.870],
  [37, 'Ntiza', 0.458, 0.497, 0.764, 1.419, 2.000, 1.096, 1.228, 426.273],
  [38, 'Taouwlt', 0.485, 0.537, 0.786, 1.364, 5.000, 1.248, 1.591, 457.175],
];
// Table 4 (Dd, Di, It, Lo) and Table 3 (Rl, Rb, Rho, Dt, Fs) spot values confirmed in a second, narrowly worded
// fetch of the same PDF, for the rows the shape audit flags plus three controls.
const T4 = [[1, 1.380, 0.530, 1.010, 0.362], [5, 0.983, 0.829, 0.800, 0.509], [16, 5.760, 1.172, 38.891, 0.087], [28, 0.978, 0.980, 0.938, 0.511], [36, 0.978, 0.980, 0.938, 0.511]];
const T3 = [[1, 0.615, 3.375, 0.182], [16, 0.635, 3.000, 0.212]];

const rows = SW.map(([id, name, Rf, Rc, Re, Cc, Rb, Dd, Fs, Rh]) => {
  const ReFromRf = K * Math.sqrt(Rf), CcFromRc = 1 / Math.sqrt(Rc);
  return { id, name, Rf, Rc, Re, Cc, Rb, Dd, Fs, Rh, ReFromRf, CcFromRc, dRe: Re - ReFromRf, dCc: Cc - CcFromRc, RcFromCc: 1 / Cc ** 2 };
});
// The paper prints three decimals, so each identity has a rounding budget: one unit in the last place of the input
// (the paper may have rounded it before using it), carried through the derivative, plus half a unit in the printed
// answer. Anything past that budget is arithmetic, not rounding.
const tolRe = (Rf) => 0.001 * ((0.5 * K) / Math.sqrt(Rf)) + 0.0006;
const tolCc = (Rc) => 0.001 * (0.5 * Math.pow(Rc, -1.5)) + 0.0006;
rows.forEach((r) => { r.nRe = Math.abs(r.dRe) / tolRe(r.Rf); r.nCc = Math.abs(r.dCc) / tolCc(r.Rc); });
const reFails = rows.filter((r) => r.nRe > 1);
const ccFails = rows.filter((r) => r.nCc > 1);
const rcImpossible = rows.filter((r) => r.Rc > 1);
const rank = (key, v) => 1 + rows.filter((r) => r[key] > v).length;

// ---- The tool side: the same indices from the Watershed delineation tool's own maths ----------
const g = exampleGrid();
const F = fill(g, true), dir = d8(F.z, g), acc = accumulate(dir, g.w);
const THRESH = 200;
const stream = Uint8Array.from(acc, (a) => (a >= THRESH ? 1 : 0));
const ord = strahler(dir, g.w, stream);
const OUT = 11605; // a tributary junction on the example DEM (row 49, column 86), chosen by us
const mask = catchment(dir, g.w, g.h, OUT);
const rings = outline(mask, g.w, g.h);
let Pm = 0;
for (const ring of rings) for (let i = 1; i < ring.length; i++) Pm += Math.hypot(ring[i][0] - ring[i - 1][0], ring[i][1] - ring[i - 1][1]) * g.dx;
const lines = streamLines(dir, g.w, stream, ord);
let Lm = 0, N = 0, maxOrd = 0;
for (const S of lines) {
  let inside = false;
  for (let k = 1; k < S.cells.length; k++) {
    const a = S.cells[k - 1], b = S.cells[k];
    if (!mask[a] || !mask[b]) continue;
    inside = true;
    const ra = Math.floor(a / g.w), rb = Math.floor(b / g.w), ca = a - ra * g.w, cb = b - rb * g.w;
    Lm += ra !== rb && ca !== cb ? Math.hypot(g.dx, g.dy) : ra !== rb ? g.dy : g.dx;
  }
  if (inside) { N++; if (S.order > maxOrd) maxOrd = S.order; }
}
const A = maskArea(g, mask) / 1e6, P = Pm / 1000, Lb = longestFlowPath(dir, g, mask, OUT) / 1000, L = Lm / 1000;
const T = {
  cells: mask.reduce((s, x) => s + x, 0), A, P, Lb, L, N, maxOrd,
  Rf: A / Lb ** 2, Rc: (4 * Math.PI * A) / P ** 2, Re: (2 * Math.sqrt(A / Math.PI)) / Lb,
  Cc: P / (2 * Math.sqrt(Math.PI * A)), Dd: L / A, Fs: N / A,
};
T.dRe = T.Re - K * Math.sqrt(T.Rf);
T.dCc = T.Cc - 1 / Math.sqrt(T.Rc);
T.Lo = 1 / (2 * T.Dd); T.It = T.Dd * T.Fs; T.Di = T.Fs / T.Dd;

// ---- Figures ---------------------------------------------------------------------------------
const rfGrid = Array.from({ length: 101 }, (_, i) => 0.2 + (i * 0.35) / 100);
const fig1 = chart({
  title: 'Elongation ratio against form factor: one curve, 38 basins',
  xLabel: 'Form factor Rf (printed)', yLabel: 'Elongation ratio Re (printed)',
  series: [
    { name: 'Re = 1.1284 √Rf (exact)', kind: 'line', x: rfGrid, y: rfGrid.map((v) => +(K * Math.sqrt(v)).toFixed(5)), colour: 'var(--ink)' },
    { name: "Paper's 38 sub-watersheds", kind: 'dots', x: rows.map((r) => r.Rf), y: rows.map((r) => r.Re), size: 3, colour: 'var(--c-blog)' },
    { name: 'Rows that miss the curve', kind: 'dots', x: reFails.map((r) => r.Rf), y: reFails.map((r) => r.Re), size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.2, 0.56], yDomain: [0.5, 0.85],
  desc: `Thirty-six of the paper's 38 sub-watersheds sit on the exact curve Re = 1.1284 times the square root of Rf; ${reFails.length} do not.`,
  height: 290,
});

const rcGrid = Array.from({ length: 121 }, (_, i) => 0.06 + (i * 0.72) / 120);
const fig2 = chart({
  title: 'Compactness against circularity: the same two numbers',
  xLabel: 'Circularity ratio Rc (printed)', yLabel: 'Compactness coefficient Cc (printed)',
  series: [
    { name: 'Cc = 1 / √Rc (exact)', kind: 'line', x: rcGrid, y: rcGrid.map((v) => +(1 / Math.sqrt(v)).toFixed(5)), colour: 'var(--ink)' },
    { name: "Paper's 38 sub-watersheds", kind: 'dots', x: rows.map((r) => r.Rc), y: rows.map((r) => r.Cc), size: 3, colour: 'var(--c-blog)' },
    { name: 'Rows that miss the curve', kind: 'dots', x: ccFails.map((r) => r.Rc), y: ccFails.map((r) => r.Cc), size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.05, 0.8], yDomain: [1.0, 4.3],
  vlines: [{ x: 1, text: '' }],
  desc: `Every printed pair but ${ccFails.length} lies on the exact curve Cc = 1 over the square root of Rc. One basin is printed with Rc above 1, which no catchment can have.`,
  height: 290,
});

console.log(JSON.stringify({
  reFails: reFails.map((r) => ({ id: r.id, name: r.name, Rf: r.Rf, RePrinted: r.Re, ReShouldBe: +r.ReFromRf.toFixed(4), diff: +r.dRe.toFixed(4) })),
  worstPassingRe: { n: +Math.max(...rows.filter((r) => !reFails.includes(r)).map((r) => r.nRe)).toFixed(2), diff: +Math.max(...rows.filter((r) => !reFails.includes(r)).map((r) => Math.abs(r.dRe))).toFixed(5) },
  ccFails: ccFails.map((r) => ({ id: r.id, name: r.name, Rc: r.Rc, CcPrinted: r.Cc, CcShouldBe: +r.CcFromRc.toFixed(4), RcImpliedByCc: +r.RcFromCc.toFixed(4) })),
  worstPassingCc: { n: +Math.max(...rows.filter((r) => !ccFails.includes(r)).map((r) => r.nCc)).toFixed(2), diff: +Math.max(...rows.filter((r) => !ccFails.includes(r)).map((r) => Math.abs(r.dCc))).toFixed(5) },
  sw1Ranks: { byRcPrinted: rank('Rc', 0.188), byRcFromCc: rank('Rc', 1 / 1.352 ** 2), of: rows.length },
  sw14Ranks: { byRePrinted: rank('Re', 0.732), byReFromRf: rank('Re', K * Math.sqrt(0.334)), of: rows.length },
  rcImpossible: rcImpossible.map((r) => ({ id: r.id, name: r.name, Rc: r.Rc })),
  duplicateRows: rows.filter((r) => r.id === 28 || r.id === 36).map((r) => [r.id, r.Rf, r.Rc, r.Re, r.Cc, r.Rb, r.Dd, r.Fs, r.Rh]),
  rcRankOf28: { asPrinted: 1 + rows.filter((r) => r.Rc > 1.720).length, corrected: 1 + rows.filter((r) => r.Rc > 0.393).length, of: rows.length },
  linearSpotChecks: T4.map(([id, Dd, Di, It, Lo]) => ({ id, Lo, LoShouldBe: +(1 / (2 * Dd)).toFixed(4), It, ItShouldBe: +(Dd * (SW.find((s) => s[0] === id)[8])).toFixed(4), Di, DiShouldBe: +((SW.find((s) => s[0] === id)[8]) / Dd).toFixed(4) })),
  hortonSpotChecks: T3.map(([id, Rl, Rb, Rho]) => ({ id, Rho, RhoShouldBe: +(Rl / Rb).toFixed(4) })),
  wholeBasin: (() => { const A = 3100, P = 369, Lb = 104.35; return { A, P, Lb, Rc: +((4 * Math.PI * A) / P ** 2).toFixed(4), Cc: +(P / (2 * Math.sqrt(Math.PI * A))).toFixed(4), Rf: +(A / Lb ** 2).toFixed(4), Re: +((2 * Math.sqrt(A / Math.PI)) / Lb).toFixed(4) }; })(),
  tool: {
    cells: T.cells, areaKm2: +T.A.toFixed(4), perimeterKm: +T.P.toFixed(3), longestFlowPathKm: +T.Lb.toFixed(3),
    streamLengthKm: +T.L.toFixed(3), segments: T.N, highestStrahler: T.maxOrd, rings: rings.length,
    Rf: +T.Rf.toFixed(4), Rc: +T.Rc.toFixed(4), Re: +T.Re.toFixed(4), Cc: +T.Cc.toFixed(4),
    Dd: +T.Dd.toFixed(3), Fs: +T.Fs.toFixed(2), Lo: +T.Lo.toFixed(4), It: +T.It.toFixed(2), Di: +T.Di.toFixed(4),
    identityResiduals: { Re: T.dRe, Cc: T.dCc },
  },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'refig', figure(fig1, `Figure 1. The paper's printed elongation ratio against its printed form factor, with the exact relation Re = (2/√π)·√Rf drawn through them. The relation is algebra, not a fit, so any point off the curve is an arithmetic slip. ${38 - reFails.length} of 38 rows sit on it to better than 0.0015; ${reFails.map((r) => `sub-watershed ${r.id} (${r.name})`).join(' and ')} does not.`));
  md = inject(md, 'ccfig', figure(fig2, `Figure 2. The printed compactness coefficient against the printed circularity ratio, with the exact relation Cc = 1/√Rc drawn through them. ${38 - ccFails.length} of 38 rows agree to better than 0.005. Sub-watershed 28's pair agrees with itself but sits at Rc = 1.72, beyond the largest value any closed shape can have.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
