// Figures for src/blog/discoveries/hard-candy-glass-transition-couchman-karasz-recovered.md, made with the maths
// of the Glass transition calculator (src/lib/sci/glass.ts: fox, linear, gordonTaylor, simhaBoyer, solveGT).
// Run: node scripts/blog-figures/hard-candy-glass-transition-couchman-karasz-recovered.mjs
import fs from 'node:fs';
import { fox, linear, gordonTaylor, simhaBoyer, solveGT, material, K0 } from '../../src/lib/sci/glass.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/hard-candy-glass-transition-couchman-karasz-recovered.md', import.meta.url);

// --- Values stated in the paper (Ozel et al. 2024, Front. Food Sci. Technol. 4: 1263380) ---
// Table 2: component glass transition (degC) and change in heat capacity (J/(g degC)).
const COMP = ['water', 'fructose', 'glucose', 'maltose', 'sucrose', 'DP3', 'DPn'];
const TG = [-135, 5, 31, 87, 66, 112, 180];
const DCP = [1.94, 0.75, 0.63, 0.61, 0.60, 0.47, 0.40];
const TGK = TG.map((t) => t + K0);
// Table 3: composition (% w/w) in the order above. Table 5: the glass transition printed for each candy.
const CANDY = [
  ['100:0 FS', [4.97, 38.40, 50.81, 3.87, 0.00, 1.21, 0.75], 2.13],
  ['75:25 FS', [7.08, 25.44, 33.65, 2.56, 29.97, 0.80, 0.49], 4.03],
  ['50:50 FS', [6.43, 15.57, 20.60, 1.57, 55.04, 0.49, 0.30], 15.21],
  ['25:75 FS', [5.83, 7.20, 9.53, 0.73, 76.35, 0.23, 0.14], 25.61],
  ['100 S', [2.04, 0, 0, 0, 97.96, 0, 0], 53.32],
  ['25:75 GS', [5.93, 0.12, 6.15, 7.80, 73.88, 2.27, 3.85], 34.30],
  ['50:50 GS', [4.64, 0.25, 13.09, 16.59, 52.40, 4.84, 8.19], 44.02],
  ['75:25 GS', [5.31, 0.39, 20.51, 26.00, 27.37, 7.58, 12.83], 43.38],
  ['100:0 GS', [5.60, 0.55, 28.76, 36.46, 0.00, 10.63, 18.00], 45.23],
];

// --- The four mixing rules ---
const wsum = (w, f) => w.reduce((a, wi, i) => a + wi * f(i), 0);
const ckLinear = (w) => wsum(w, (i) => DCP[i] * TGK[i]) / wsum(w, (i) => DCP[i]) - K0;   // Gordon-Taylor, extended
const ckLog = (w) => Math.exp(wsum(w, (i) => DCP[i] * Math.log(TGK[i])) / wsum(w, (i) => DCP[i])) - K0;
const foxC = (w) => fox(w, TGK) - K0;
const linC = (w) => linear(w, TGK) - K0;

const rows = CANDY.map(([name, w, meas]) => ({ name, w, meas, ck: ckLinear(w), ckl: ckLog(w), fox: foxC(w), lin: linC(w), sum: w.reduce((a, b) => a + b, 0) }));
const rmse = (key) => Math.sqrt(rows.reduce((s, r) => s + (r[key] - r.meas) ** 2, 0) / rows.length);
const bias = (key) => rows.reduce((s, r) => s + (r[key] - r.meas), 0) / rows.length;
const worst = (key) => Math.max(...rows.map((r) => Math.abs(r[key] - r.meas)));

// --- Chart 1: printed against predicted ---
const lo = -12, hi = 62;
const fig1 = figure(
  chart({
    title: 'Printed glass transition against three mixing rules',
    xLabel: 'Printed in the paper (°C)', yLabel: 'Predicted (°C)',
    xDomain: [lo, hi], yDomain: [lo, hi],
    series: [
      { name: 'Equal line', x: [lo, hi], y: [lo, hi], colour: 'var(--muted)', dash: '4 4' },
      { name: 'Couchman–Karasz, linear', x: rows.map((r) => r.meas), y: rows.map((r) => r.ck), kind: 'dots', size: 4.5 },
      { name: 'Fox', x: rows.map((r) => r.meas), y: rows.map((r) => r.fox), kind: 'dots', size: 4.5 },
      { name: 'Weight average', x: rows.map((r) => r.meas), y: rows.map((r) => r.lin), kind: 'dots', size: 3.2, colour: 'var(--ink)' },
    ],
    desc: 'Nine candies. The linear Couchman-Karasz points sit exactly on the equal line; the Fox points sit about seven degrees above it and the weight average far above.',
  }),
  `Figure 1. The nine candies' printed glass transitions against what each mixing rule gives from the paper's own composition table and its own component constants. The linear Couchman–Karasz points lie on the equal line to ${worst('ck').toFixed(2)} °C; Fox is high by ${bias('fox').toFixed(1)} °C on average and the plain weight average by ${bias('lin').toFixed(1)} °C.`,
);

// --- Chart 2: the residuals, sample by sample ---
const xi = rows.map((_, i) => i + 1);
const fig2 = figure(
  chart({
    title: 'How far each rule is from the printed value',
    xLabel: 'Candy (1 to 9, in the paper’s order)', yLabel: 'Prediction − printed (°C)',
    xDomain: [0.6, 9.4], yDomain: [-25, 35], xTicks: xi,
    series: [
      { name: 'Couchman–Karasz, linear', x: xi, y: rows.map((r) => r.ck - r.meas), kind: 'dots', size: 4.5 },
      { name: 'Fox', x: xi, y: rows.map((r) => r.fox - r.meas), kind: 'dots', size: 4.5 },
      { name: 'Couchman–Karasz, logarithmic', x: xi, y: rows.map((r) => r.ckl - r.meas), kind: 'dots', size: 3.2, colour: 'var(--ink)' },
    ],
    hlines: [{ y: 0, text: '' }],
    desc: 'Residuals for nine candies. The linear Couchman-Karasz residuals are all zero; Fox is three to nine degrees high; the logarithmic form is eight to eighteen degrees low.',
  }),
  `Figure 2. Residuals against the printed column. The linear Couchman–Karasz form is exact for every candy (largest gap ${worst('ck').toFixed(3)} °C), which is what identifies it as the formula behind the column. The logarithmic form that Couchman and Karasz originally derived is ${(-bias('ckl')).toFixed(1)} °C low on average.`,
);

// --- Chart 3: the one-sugar candy, as a two-component mixture ---
const Tg1 = 66 + K0, Tg2 = -135 + K0, kDcp = DCP[0] / DCP[4];
const suc = material('SUC'), wat = material('H2O');
const kSB = simhaBoyer(suc.rho, Tg1, wat.rho, Tg2);
const ws = []; for (let w = 0; w <= 8 + 1e-9; w += 0.1) ws.push(+w.toFixed(2));
const fig3 = figure(
  chart({
    title: 'Sucrose candy: glass transition against water',
    xLabel: 'Water (weight %)', yLabel: 'Glass transition (°C)',
    xDomain: [0, 8], yDomain: [10, 70],
    series: [
      { name: `Gordon–Taylor, k = ${kDcp.toFixed(3)}`, x: ws, y: ws.map((w) => gordonTaylor(w / 100, Tg1, Tg2, kDcp) - K0) },
      { name: `Gordon–Taylor, Simha–Boyer k = ${kSB.toFixed(2)}`, x: ws, y: ws.map((w) => gordonTaylor(w / 100, Tg1, Tg2, kSB) - K0), dash: '5 3' },
      { name: 'Fox', x: ws, y: ws.map((w) => fox([w, 100 - w], [Tg2, Tg1]) - K0), colour: 'var(--ink)' },
      { name: 'The paper’s candy', x: [2.04], y: [53.32], kind: 'dots', size: 5, colour: 'var(--c-blog)' },
    ],
    desc: 'Three falling curves. At 2.04 per cent water the Gordon-Taylor curve with k = 3.233 passes through the printed 53.32 degrees; Fox is three degrees above and the Simha-Boyer curve two degrees below.',
  }),
  `Figure 3. For the candy made from sucrose alone the multicomponent equation collapses to Gordon–Taylor with k = Δcp(water)/Δcp(sucrose) = ${kDcp.toFixed(5)}, which reproduces the printed 53.32 °C. Estimating k from the two densities instead gives ${kSB.toFixed(2)} and a Tg ${(53.32 - (gordonTaylor(0.0204, Tg1, Tg2, kSB) - K0)).toFixed(2)} °C lower.`,
);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'parity', fig1);
md = inject(md, 'resid', fig2);
md = inject(md, 'water', fig3);
fs.writeFileSync(ART, md);

// --- Numbers quoted in the article ---
const p = (k, v) => console.log(k.padEnd(44), v);
console.log('candy      sum    printed     CK-lin        Fox      CK-log    weight-av');
for (const r of rows) console.log(r.name.padEnd(10), r.sum.toFixed(2), [r.meas, r.ck, r.fox, r.ckl, r.lin].map((x) => x.toFixed(2).padStart(10)).join(' '));
for (const k of ['ck', 'fox', 'ckl', 'lin']) p(`RMSE / bias / worst, ${k}`, `${rmse(k).toFixed(3)} / ${bias(k).toFixed(2)} / ${worst(k).toFixed(2)}`);
p('k = dcp(water)/dcp(sucrose)', kDcp.toFixed(5));
p('GT at 2.04 % water with that k', (gordonTaylor(0.0204, Tg1, Tg2, kDcp) - K0).toFixed(4));
p('Simha-Boyer k from the two densities', kSB.toFixed(4));
p('GT with the Simha-Boyer k', (gordonTaylor(0.0204, Tg1, Tg2, kSB) - K0).toFixed(2));
p('water the printed Tg implies, k = 3.23333', (100 * solveGT(53.32 + K0, Tg1, Tg2, kDcp)).toFixed(4));
p('dTg/dwater near 2 % (degC per wt %)', ((gordonTaylor(0.025, Tg1, Tg2, kDcp) - gordonTaylor(0.015, Tg1, Tg2, kDcp)) / 1).toFixed(3));
p('Fox on the one-sugar candy', (fox([2.04, 97.96], [Tg2, Tg1]) - K0).toFixed(3));
p('water weighting per gram vs sucrose', (DCP[0] / DCP[4]).toFixed(3));
p('non-monotonic pair 50:50 GS vs 75:25 GS', `${rows[6].meas} and ${rows[7].meas} degC, water ${rows[6].w[0]} and ${rows[7].w[0]} %`);
p('components in the paper vs the Fox card', `${COMP.length} vs 4`);
