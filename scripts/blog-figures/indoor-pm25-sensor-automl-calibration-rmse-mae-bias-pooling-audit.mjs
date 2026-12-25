// Figures for src/blog/discoveries/indoor-pm25-sensor-automl-calibration-rmse-mae-bias-pooling-audit.md,
// made with the maths of the Sensor calibration tool (src/lib/sci/sensorcal.ts: metrics, ols, pearsonR2).
// Run: node scripts/blog-figures/indoor-pm25-sensor-automl-calibration-rmse-mae-bias-pooling-audit.mjs
import fs from 'node:fs';
import { metrics, ols, pearsonR2 } from '../../src/lib/sci/sensorcal.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/indoor-pm25-sensor-automl-calibration-rmse-mae-bias-pooling-audit.md', import.meta.url);

// --- The paper's printed tables (Qian et al. 2026, Atmos. Meas. Tech. 19: 603-615,
// doi:10.5194/amt-19-603-2026, CC BY 4.0). Each entry: [n, R2, RMSE, MAE, MBE] for the below-50,
// above-50 and All rows of one sensor at one stage. Units: micrograms per cubic metre.
const ROWS = {
  'Table 1, AirGradient ONE, raw': [[483, 0.65, 6.4, 3.7, 1.8], [64, 0.78, 91.3, 69.6, -40.9], [547, 0.95, 31.8, 11.4, -3.2]],
  'Table 1, AirGradient ONE, calibrated': [[483, 0.69, 3.8, 1.5, -0.1], [64, 0.92, 59, 44.6, -4.4], [547, 0.97, 20.5, 6.5, -0.6]],
  'Table 1, AtmoCube, raw': [[499, 0.57, 12.4, 5.1, -4.89], [48, 0.64, 182.7, 160.5, -150.8], [547, 0.90, 55.4, 18.7, -17.7]],
  'Table 1, AtmoCube, calibrated': [[499, 0.80, 7.4, 2.8, -0.27], [48, 0.76, 91.1, 72.3, -27.7], [547, 0.94, 27.9, 8.9, -2.68]],
  'Table 2, AirGradient ONE, raw': [[483, 0.45, 7.3, 4.3, 2.02], [64, 0.86, 83.1, 62.2, -42.5], [547, 0.94, 29.2, 11, -3.19]],
  'Table 2, AirGradient ONE, calibrated': [[483, 0.64, 4, 1.7, 0.1], [64, 0.89, 67.1, 48.7, 3.9], [547, 0.96, 23.3, 7.2, 0.5]],
  'Table 2, AtmoCube, raw': [[499, 0.75, 12.4, 4.9, -17.8], [48, 0.69, 180.3, 158.2, -152], [547, 0.88, 54.7, 18.3, -17.8]],
  'Table 2, AtmoCube, calibrated': [[499, 0.80, 7.5, 3.6, -0.15], [48, 0.76, 91.5, 72.6, -28.6], [547, 0.94, 28.1, 9.6, -2.65]],
};
// NRMSE as printed in brackets beside each RMSE, for the implied reference mean.
const NRMSE = {
  'Table 1, AirGradient ONE': [[6.4, 98.5], [3.8, 32.6], [91.3, 32.5], [59, 23.9], [31.8, 82.3], [20.5, 59.6]],
  'Table 1, AtmoCube': [[12.4, 140.3], [7.4, 122], [182.7, 52.5], [91.1, 23.3], [55.4, 143], [27.9, 67.7]],
  'Table 2, AirGradient ONE': [[7.3, 102], [4, 60.9], [83.1, 33.8], [67.1, 23.9], [29.2, 85.6], [23.3, 60.2]],
  'Table 2, AtmoCube': [[12.4, 141.6], [7.5, 82.1], [180.3, 53.5], [91.5, 24.5], [54.7, 146], [28.1, 67.9]],
};

// The three pooling identities: RMSE adds in squares weighted by n, MAE and MBE add linearly.
const pool = (b, a) => {
  const n = b[0] + a[0];
  return { n, rmse: Math.sqrt((b[0] * b[2] ** 2 + a[0] * a[2] ** 2) / n), mae: (b[0] * b[3] + a[0] * a[3]) / n, mbe: (b[0] * b[4] + a[0] * a[4]) / n };
};
const audit = [];
for (const [k, [b, a, all]] of Object.entries(ROWS)) {
  const p = pool(b, a);
  audit.push({ k, stat: 'RMSE', printed: all[2], pooled: p.rmse }, { k, stat: 'MAE', printed: all[3], pooled: p.mae }, { k, stat: 'MBE', printed: all[4], pooled: p.mbe });
  if (Math.abs(p.mbe - all[4]) > 0.15) audit.at(-1).needed = (all[0] * all[4] - a[0] * a[4]) / b[0];
}
const worst = audit.reduce((m, x) => (Math.abs(x.pooled - x.printed) > Math.abs(m.pooled - m.printed) ? x : m));

const fig1 = chart({
  title: 'Each printed total against the two regimes added back up', xLabel: 'Printed for the whole data set (µg m⁻³)', yLabel: 'Worked out from the two regimes (µg m⁻³)',
  series: [
    { name: 'If they agree', kind: 'line', x: [-160, 60], y: [-160, 60], colour: 'var(--muted)', dash: '5 4' },
    { name: 'RMSE, MAE and MBE (24 values)', kind: 'dots', x: audit.map((a) => a.printed), y: audit.map((a) => +a.pooled.toFixed(2)), size: 3.6 },
    { name: 'The one that disagrees', kind: 'dots', x: [worst.printed], y: [+worst.pooled.toFixed(2)], size: 6, colour: 'var(--ink)' },
  ],
  xDomain: [-160, 60], yDomain: [-160, 60],
  desc: `Twenty-three of the twenty-four whole-data-set figures in the paper's two tables are reproduced to the printed precision by adding the two concentration regimes back together. The outlier is the mean bias error of the raw AtmoCube in Table 2: printed ${worst.printed}, worked out ${worst.pooled.toFixed(1)} micrograms per cubic metre.`,
  height: 300,
});

// --- Our own simulation, to show why R2 over the whole range beats R2 in either regime.
// A single linear sensor with proportional noise, 499 points below 50 and 48 above. Not the paper's data.
let seed = 19603;
const u = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const g = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
const refLow = Array.from({ length: 499 }, () => 50 * u() ** 2.2);
const refHigh = Array.from({ length: 48 }, () => 50 + 650 * u() ** 1.3);
const read = (r) => 0.64 * r * (1 + 0.3 * g()) + 1.5 * g() + 2;
const sLow = refLow.map(read), sHigh = refHigh.map(read);
const mLow = metrics(sLow, refLow), mHigh = metrics(sHigh, refHigh);
const mAll = metrics([...sLow, ...sHigh], [...refLow, ...refHigh]);
const pLow = pearsonR2(sLow, refLow), pAll = pearsonR2([...sLow, ...sHigh], [...refLow, ...refHigh]);
const simPool = pool([499, mLow.r2, mLow.rmse, mLow.mae, mLow.bias], [48, mHigh.r2, mHigh.rmse, mHigh.mae, mHigh.bias]);
const fit = ols(refLow.concat(refHigh), [sLow.concat(sHigh)], ['sensor']);

const COUNTS = Array.from({ length: 49 }, (_, i) => i);
const growth = COUNTS.map((k) => {
  const p = [...sLow, ...sHigh.slice(0, k)], r = [...refLow, ...refHigh.slice(0, k)];
  return { k, ns: metrics(p, r).r2, pe: pearsonR2(p, r) };
});
const fig2 = chart({
  title: 'Why the whole-range R² beats the R² of either regime', xLabel: 'High-concentration points included (of 48)', yLabel: 'R² over the points included',
  series: [
    { name: 'R² as 1 − SSE/SST', kind: 'line', x: COUNTS, y: growth.map((x) => +x.ns.toFixed(4)) },
    { name: 'R² as the squared correlation', kind: 'line', x: COUNTS, y: growth.map((x) => +x.pe.toFixed(4)), dash: '5 4' },
  ],
  xDomain: [0, 48], yDomain: [0.6, 1],
  hlines: [{ y: +mLow.r2.toFixed(3), text: 'low regime alone' }],
  desc: 'In a simulation of ours, one unchanged linear sensor is scored on 499 low-concentration points plus a growing number of high-concentration ones. Adding a handful of high points lifts R squared from about 0.70 to about 0.85 without changing the sensor at all.',
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pool', figure(fig1, `Figure 1. The paper's whole-data-set RMSE, MAE and MBE against the same quantity worked out from its own two concentration regimes. Twenty-three of twenty-four agree to the printed precision; the raw AtmoCube's mean bias in Table 2 is printed as ${worst.printed} where the two regimes give ${worst.pooled.toFixed(1)} µg m⁻³.`));
md = inject(md, 'range', figure(fig2, `Figure 2. Our own simulation, not the paper's data: a single linear sensor with proportional noise, scored on 499 points below 50 µg m⁻³ plus a growing share of the 48 above it. The sensor never changes, yet R² climbs from ${mLow.r2.toFixed(2)} to ${mAll.r2.toFixed(2)} purely because the spread of the reference values grows.`));
fs.writeFileSync(ART, md);

console.log('audit (printed vs pooled):');
for (const a of audit) console.log(' ', a.k, a.stat, 'printed', a.printed, 'pooled', a.pooled.toFixed(2), 'diff', (a.pooled - a.printed).toFixed(3), a.needed !== undefined ? `-> below-50 value needed: ${a.needed.toFixed(3)}` : '');
console.log('worst', worst.k, worst.stat, worst.printed, worst.pooled.toFixed(2));
console.log('implied reference mean from RMSE and NRMSE:');
for (const [k, v] of Object.entries(NRMSE)) console.log(' ', k, v.map(([r, nr]) => (r / nr * 100).toFixed(2)).join(' / '), '(below raw/cal, above raw/cal, all raw/cal)');
console.log('implied sd(reference) if R2 = 1 - SSE/SST:');
for (const [k, v] of Object.entries(ROWS)) console.log(' ', k, v.map(([, r2, rmse]) => (rmse / Math.sqrt(1 - r2)).toFixed(1)).join(' / '));
console.log('simulation: low', JSON.stringify({ r2: +mLow.r2.toFixed(3), rmse: +mLow.rmse.toFixed(2), mae: +mLow.mae.toFixed(2), bias: +mLow.bias.toFixed(2), pearson: +pLow.toFixed(3) }));
console.log('simulation: high', JSON.stringify({ r2: +mHigh.r2.toFixed(3), rmse: +mHigh.rmse.toFixed(2) }), 'all', JSON.stringify({ r2: +mAll.r2.toFixed(3), rmse: +mAll.rmse.toFixed(2), pearson: +pAll.toFixed(3) }));
console.log('simulation pooling error: rmse', (simPool.rmse - mAll.rmse).toExponential(2), 'mae', (simPool.mae - mAll.mae).toExponential(2), 'mbe', (simPool.mbe - mAll.bias).toExponential(2));
console.log('simulation OLS of reference on sensor: slope', fit.coef[1].toFixed(4), 'intercept', fit.coef[0].toFixed(3), 'R2', fit.r2.toFixed(4));
console.log('sizes', fig1.length, fig2.length);
