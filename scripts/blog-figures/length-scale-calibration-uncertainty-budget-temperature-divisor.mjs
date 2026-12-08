// Figures for src/blog/discoveries/length-scale-calibration-uncertainty-budget-temperature-divisor.md,
// made with the exact decimal arithmetic of the Significant figures checker (src/lib/sci/phsigfig.ts).
// Run: node scripts/blog-figures/length-scale-calibration-uncertainty-budget-temperature-divisor.mjs
import fs from 'node:fs';
import * as S from '../../src/lib/sci/phsigfig.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/length-scale-calibration-uncertainty-budget-temperature-divisor.md', import.meta.url);

// ---- Inputs read from the paper: Wang T, Yang Y, Rong Z, Xiang X (2022), MATEC Web of Conferences 363: 01016,
// doi:10.1051/matecconf/202236301016 (CC BY 4.0). Table 2 holds eight contributions c_i u_i (micrometres) for eleven
// tested lengths L (millimetres) plus the combined standard uncertainty of each column.
const L = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
const PRINTED = {
  'c1 u(Ls)': [0.15, 0.26, 0.36, 0.47, 0.57, 0.68, 0.78, 0.89, 0.99, 1.10, 1.20],
  'c2 u(dLx)': [-1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35, -1.35],
  'c3 u(as)': [0, 0.06, 0.12, 0.17, 0.23, 0.29, 0.35, 0.40, 0.46, 0.52, 0.58],
  'c4 u(dts)': [0, 0.26, 0.53, 0.79, 1.06, 1.32, 1.59, 1.85, 2.12, 2.38, 2.65],
  'c5 u(ax)': [0, 0.06, 0.12, 0.17, 0.23, 0.29, 0.35, 0.40, 0.46, 0.52, 0.58],
  'c6 u(dtx)': [0, 0.25, 0.50, 0.75, 0.99, 1.24, 1.49, 1.74, 1.99, 2.24, 2.48],
  'c7 u(dla)': [1.30, 1.30, 1.30, 1.30, 1.30, 1.30, 1.30, 1.30, 1.30, 1.30, 1.30],
  'c8 u(dlb)': [0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29, 0.29],
};
const PRINTED_UC = [1.90, 1.95, 2.07, 2.25, 2.48, 2.74, 3.03, 3.34, 3.66, 4.00, 4.34];

// The paper's stated inputs: reference scale MPE 0.3 um + 2.1e-6 L at k = 2; repeatability s = 1.91 um;
// expansion coefficients known to +-1e-6 /K (rectangular); attached thermometer MPE +-0.2 degC (rectangular).
const U_ALPHA = 1 / Math.sqrt(3);     // 1e-6 /K, from a half-width of 1e-6 /K
const S_REPEAT = 1.91;                // um, standard deviation of a single reading
const U_T_PRINTED = 0.23;             // degC, the value the paper prints
const U_T_CORRECT = 0.2 / Math.sqrt(3); // degC, +-0.2 degC read as a half-width
// Recovered from the table itself (see the article): expansion coefficients and the 1 K temperature offset.
const A_S = 11.5, A_X = 10.8;         // 1e-6 /K
const DT = 1;                         // K
const ABBE = [1.30, 0.29];            // um, taken as printed

// Exact decimal rounding, through the Significant figures checker's own maths.
const place2 = (v) => +S.toPlain(S.roundPlace(S.parse(v.toFixed(12)), -2)).replace('−', '-');
const sig = (v, n) => +S.toPlain(S.roundSig(S.parse(v.toFixed(12)), n)).replace('−', '-');

const term = (alpha, Lmm, uT) => alpha * Lmm * 1e-3 * uT;   // um, for alpha in 1e-6/K and L in mm
function cells(Lmm, { uT = U_T_PRINTED, div = Math.SQRT2 } = {}) {
  return [0.15 + 1.05e-3 * Lmm, -S_REPEAT / div, term(U_ALPHA, Lmm, DT), term(A_S, Lmm, uT),
    term(U_ALPHA, Lmm, DT), term(A_X, Lmm, uT), ABBE[0], ABBE[1]];
}
const rss = (xs) => Math.hypot(...xs);
const uc = (Lmm, o) => rss(cells(Lmm, o));

// ---- Audit 1: every printed cell against the reconstruction.
const keys = Object.keys(PRINTED);
let hit = 0, miss = [];
L.forEach((Lmm, i) => cells(Lmm).forEach((v, j) => {
  (Math.abs(place2(v) - PRINTED[keys[j]][i]) < 1e-9) ? hit++ : miss.push([Lmm, keys[j], place2(v), PRINTED[keys[j]][i]]);
}));
// ---- Audit 2: the printed total against the root-sum-square of the exact cells and of the printed cells.
const exactUc = L.map((Lmm) => uc(Lmm));
const fromExact = exactUc.map(place2);
const fromPrinted = L.map((_, i) => place2(rss(keys.map((k) => PRINTED[k][i]))));
// ---- Audit 3: how far the expansion coefficients are pinned by the eleven printed cells of their own row.
function pin(rowKey, uT) {
  let lo = null, hi = null;
  for (let a = 5; a <= 20; a += 1e-4) {
    const ok = L.every((Lmm, i) => Math.abs(place2(term(+a.toFixed(6), Lmm, uT)) - PRINTED[rowKey][i]) < 1e-9);
    if (ok) { if (lo === null) lo = +a.toFixed(6); hi = +a.toFixed(6); }
  }
  return [lo, hi];
}
const pinS = pin('c4 u(dts)', U_T_PRINTED), pinX = pin('c6 u(dtx)', U_T_PRINTED);
// ---- Audit 4: the repairs.
const fixT = L.map((Lmm) => uc(Lmm, { uT: U_T_CORRECT }));
const fix4 = L.map((Lmm) => uc(Lmm, { div: 2 }));
const fixBoth = L.map((Lmm) => uc(Lmm, { uT: U_T_CORRECT, div: 2 }));
const lin16 = L.map((Lmm) => 1.9 + 2.5e-3 * Lmm);
let worst = { gap: 0 };
for (let Lmm = 0; Lmm <= 1000; Lmm += 1) { const g = 1.9 + 2.5e-3 * Lmm - uc(Lmm); if (g > worst.gap) worst = { Lmm, gap: g, uc: uc(Lmm), pct: (100 * g) / uc(Lmm) }; }

const out = {
  hit, miss, fromExact, fromPrinted, printed: PRINTED_UC, exactUc,
  pinS, pinX, worst,
  uT: [U_T_PRINTED, U_T_CORRECT, 0.4 / Math.sqrt(3)],
  repeat: [S_REPEAT / Math.SQRT2, S_REPEAT / 2],
  at1000: { printed: uc(1000), fixT: uc(1000, { uT: U_T_CORRECT }), fix4: uc(1000, { div: 2 }), fixBoth: uc(1000, { uT: U_T_CORRECT, div: 2 }) },
  U: [2 * uc(1000), 2 * uc(1000, { uT: U_T_CORRECT }), 8.8],
  figures: [sig(uc(1000), 2), sig(uc(1000), 1)],
};
console.log(JSON.stringify(out, null, 1));

// ---- Figure 1: the eight contributions against tested length.
const LL = Array.from({ length: 101 }, (_, i) => i * 10);
const SERIES = [
  { name: 'Temperature of the standard', pick: 3 },
  { name: 'Temperature of the scale', pick: 5 },
  { name: 'Repeatability', pick: 1 },
  { name: 'Reference scale', pick: 0 },
  { name: 'Abbe (horizontal)', pick: 6 },
];
const fig1 = chart({
  title: 'What the budget is made of',
  xLabel: 'Tested length L (mm)', yLabel: 'Contribution |cᵢ uᵢ| (µm)',
  desc: 'Five of the eight uncertainty contributions against tested length. The two temperature terms grow with length and overtake the fixed repeatability and Abbe terms beyond about 500 mm.',
  series: SERIES.map((s, i) => ({ name: s.name, x: LL, y: LL.map((Lmm) => Math.abs(cells(Lmm)[s.pick])), kind: 'line', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)', 'var(--c-learn)'][i], dash: i > 1 ? '5 4' : undefined })),
  xDomain: [0, 1000], yDomain: [0, 2.8], height: 300,
});

// ---- Figure 2: the printed totals, the reconstruction, the published envelope and the two repairs.
const fig2 = chart({
  title: 'Printed total, reconstruction and repairs',
  xLabel: 'Tested length L (mm)', yLabel: 'Combined standard uncertainty (µm)',
  desc: 'The eleven printed combined standard uncertainties sit exactly on the reconstruction. The published linear envelope runs above both, and repairing the temperature divisor pulls the whole curve down by about a third at the long end.',
  series: [
    { name: 'Printed in Table 2', x: L, y: PRINTED_UC, kind: 'dots', size: 3.4, colour: 'var(--ink)' },
    { name: 'Rebuilt from the inputs', x: LL, y: LL.map((Lmm) => uc(Lmm)), kind: 'line', colour: 'var(--c-blog)' },
    { name: 'Published linear form', x: LL, y: LL.map((Lmm) => 1.9 + 2.5e-3 * Lmm), kind: 'line', colour: 'var(--muted)', dash: '5 4' },
    { name: 'Temperature divisor repaired', x: LL, y: LL.map((Lmm) => uc(Lmm, { uT: U_T_CORRECT })), kind: 'line', colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 1000], yDomain: [1.5, 4.6], height: 300,
});

// ---- Figure 3: the rounding test. Root-sum-square of the printed cells minus the printed total, against the
// rounding band that the printed two decimals allow.
const gapPrinted = L.map((_, i) => rss(keys.map((k) => PRINTED[k][i])) - PRINTED_UC[i]);
const gapExact = L.map((Lmm, i) => uc(Lmm) - PRINTED_UC[i]);
const fig3 = chart({
  title: 'Were the cells rounded before they were summed?',
  xLabel: 'Tested length L (mm)', yLabel: 'Root-sum-square minus printed total (µm)',
  desc: 'The root-sum-square of the printed, rounded cells against the printed total, and the same for the unrounded reconstruction. At 800 and 1000 mm the rounded cells fall outside the half-unit rounding band while the unrounded ones stay inside it.',
  series: [
    { name: 'From the printed, rounded cells', x: L, y: gapPrinted, kind: 'dots', size: 3.4, colour: 'var(--c-blog)' },
    { name: 'From the unrounded reconstruction', x: L, y: gapExact, kind: 'dots', size: 3.4, colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 0.005, text: '+0.005 µm' }, { y: -0.005, text: '−0.005 µm' }],
  xDomain: [-30, 1030], yDomain: [-0.008, 0.008], yFmt: (v) => (+v.toFixed(3)).toString(), height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'budget', figure(fig1, 'Figure 1. Five of the eight contributions to the combined standard uncertainty, rebuilt from the paper’s stated inputs with the recovered expansion coefficients. The two temperature terms are flat at zero length and dominate everything beyond about half a metre.'));
md = inject(md, 'totals', figure(fig2, 'Figure 2. The eleven printed combined standard uncertainties (dots) against the reconstruction (solid), the paper’s own linear envelope (dashed) and the same budget with the temperature divisor repaired. Every printed dot lands on the reconstruction.'));
md = inject(md, 'rounding', figure(fig3, 'Figure 3. Adding up the printed cells does not give the printed total. At 800 and 1000 mm the root-sum-square of the rounded cells leaves the band that two printed decimals allow, while the unrounded reconstruction stays inside it at every length.'));
fs.writeFileSync(ART, md);
console.log('charts written');
