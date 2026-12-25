// Figures for src/blog/discoveries/solar-voltage-divider-mean-error-averages-only-half-the-table.md,
// made with the maths of the Resistor colour code tool (src/lib/sci/eng-resistor.ts: E-series preferred
// numbers and the voltage-divider designer with its worst-case output).
// Run: node scripts/blog-figures/solar-voltage-divider-mean-error-averages-only-half-the-table.mjs
import fs from 'node:fs';
import * as R from '../../src/lib/sci/eng-resistor.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/solar-voltage-divider-mean-error-averages-only-half-the-table.md', import.meta.url);

// Tables 2 and 3 of E3S Web of Conferences 473, 01009 (2024), doi:10.1051/e3sconf/202447301009 (CC BY 4.0):
// [reference instrument reading (V), ADC count, sensor reading (V), printed %Error].
const T2 = [[3, 76, 0.96, 68.00], [4, 148, 1.87, 53.25], [5, 227, 2.87, 42.60], [6, 304, 3.85, 35.83], [7, 371, 4.73, 32.43], [8, 449, 5.76, 28.00], [9, 531, 6.76, 24.89], [10, 609, 7.71, 22.90], [11, 682, 8.66, 21.27], [12, 764, 9.64, 19.67], [13, 841, 10.59, 18.54], [14, 915, 11.61, 17.07], [15, 990, 12.53, 16.47], [16, 1072, 13.64, 14.75], [17, 1153, 14.59, 14.18], [18, 1230, 15.58, 13.44], [19, 1307, 16.54, 12.95], [20, 1382, 17.59, 12.05], [21, 1460, 18.48, 12.00], [22, 1552, 19.64, 10.73]];
const T3 = [[3, 70, 3.02, 0.67], [4, 151, 3.98, 0.50], [5, 233, 5, 0.00], [6, 302, 6, 0.00], [7, 377, 6.98, 0.29], [8, 449, 7.91, 1.13], [9, 531, 8.97, 0.33], [10, 609, 9.98, 0.20], [11, 693, 10.94, 0.55], [12, 755, 11.90, 0.83], [13, 839, 12.97, 0.23], [14, 908, 13.90, 0.71], [15, 991, 14.99, 0.07], [16, 1072, 15.96, 0.25], [17, 1153, 16.99, 0.06], [18, 1227, 18.01, 0.06], [19, 1307, 18.99, 0.05], [20, 1377, 20, 0.00], [21, 1463, 21, 0.00], [22, 1535, 22.04, 0.18]];
const PRINTED_MEAN = { 'Table 2 (uncalibrated)': 34.88, 'Table 3 (calibrated)': 0.45 };
const R1 = 100e3, R2 = 6.8e3, VFS = 51.89, VREF = 3.3;

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const ratio = (R1 + R2) / R2;

// ---- 1. Does the %Error column reproduce, and what is the mean actually over? ----
const worst = (T) => Math.max(...T.map(([v, , s, e]) => Math.abs(Math.abs(s - v) / v * 100 - e)));
const cum = (T) => T.map((_, i) => mean(T.slice(0, i + 1).map((r) => r[3])));
const fig1 = chart({
  title: 'Running mean of the printed error column, against the mean the paper states',
  xLabel: 'Rows averaged, from the top of the table', yLabel: 'Running mean ÷ the mean the paper prints',
  xDomain: [1, 20], yDomain: [0.5, 2.1], xTicks: [1, 5, 10, 15, 20],
  series: [
    { name: 'Table 2 (no calibration, printed mean 34.88 %)', x: T2.map((_, i) => i + 1), y: cum(T2).map((v) => v / 34.88), kind: 'line' },
    { name: 'Table 3 (with calibration, printed mean 0.45 %)', x: T3.map((_, i) => i + 1), y: cum(T3).map((v) => v / 0.45), kind: 'line', colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 1, text: 'the printed mean' }],
  vlines: [{ x: 10, text: 'row 10' }],
  desc: 'For both tables the running mean of the printed error column passes through exactly the stated mean at ten rows, then keeps falling to about 0.70 and 0.68 of it by row twenty.',
});

// ---- 2. The sensor column against the ADC count: the divider's own scale, and the calibration's ----
const nominal = VFS / 4095; // volts per count implied by a 12-bit converter at the paper's stated full scale
let sxy = 0, sxx = 0; for (const [, a, s] of T2) { sxy += a * s; sxx += a * a; }
const kFit = sxy / sxx;
let ss = 0; for (const [, a, s] of T2) ss += (s - kFit * a) ** 2;
const kSE = Math.sqrt(ss / (T2.length - 1) / sxx);
const n3 = T3.length; const mx = mean(T3.map((r) => r[1])), my = mean(T3.map((r) => r[2]));
let s1 = 0, s2 = 0; for (const r of T3) { s1 += (r[1] - mx) * (r[2] - my); s2 += (r[1] - mx) ** 2; }
const aFit = s1 / s2, bFit = my - aFit * mx;
let r3 = 0; for (const r of T3) r3 = Math.max(r3, Math.abs(aFit * r[1] + bFit - r[2]));
const counts = [0, 1600];
const fig2 = chart({
  title: 'Sensor reading against converter count',
  xLabel: 'Converter count', yLabel: 'Reading (V)',
  xDomain: [0, 1600], yDomain: [0, 23],
  series: [
    { name: '100 kΩ / 6.8 kΩ divider, 4095 counts', x: counts, y: counts.map((c) => c * nominal), kind: 'line', colour: 'var(--muted)', dash: '5 4' },
    { name: 'Table 2, as printed', x: T2.map((r) => r[1]), y: T2.map((r) => r[2]), kind: 'dots' },
    { name: 'Table 3, as printed', x: T3.map((r) => r[1]), y: T3.map((r) => r[2]), kind: 'dots', colour: 'var(--c-tools)' },
    { name: 'the calibration line Table 3 implies', x: counts, y: counts.map((c) => aFit * c + bFit), kind: 'line', colour: 'var(--ink)' },
  ],
  desc: 'The uncalibrated readings lie on the line the divider and a 4095-count converter predict; the calibrated readings lie on a line of their own that reads about 2.05 V when the count is zero.',
});

// ---- 3. What the resistor tolerance does to the full scale, from the tool's own divider designer ----
const best24 = R.divider(VFS, VREF, 24, 5e4, 2e5, Infinity, 5, 5);
const best96 = R.divider(VFS, VREF, 96, 5e4, 2e5, Infinity, 1, 3);
const vin = Array.from({ length: 61 }, (_, i) => i);
const band = (tol) => { const k = tol / 100; return { lo: vin.map((v) => v * (R2 * (1 - k)) / (R2 * (1 - k) + R1 * (1 + k))), hi: vin.map((v) => v * (R2 * (1 + k)) / (R2 * (1 + k) + R1 * (1 - k))) }; };
const b5 = band(5), b1 = band(1);
const fig3 = chart({
  title: 'Divider output against panel voltage, with resistor tolerance',
  xLabel: 'Panel voltage (V)', yLabel: 'Divider output (V)',
  xDomain: [0, 60], yDomain: [0, 4.3],
  series: [
    { name: '±5 % parts, worst case', x: vin.concat(vin.slice().reverse()), y: b5.hi.concat(b5.lo.slice().reverse()), kind: 'line', colour: 'var(--muted)', dash: '3 3' },
    { name: '±1 % parts, worst case', x: vin.concat(vin.slice().reverse()), y: b1.hi.concat(b1.lo.slice().reverse()), kind: 'line', colour: 'var(--c-tools)' },
    { name: 'nominal 100 kΩ / 6.8 kΩ', x: vin, y: vin.map((v) => v / ratio), kind: 'line' },
  ],
  hlines: [{ y: 3.3, text: '3.3 V, the top of the converter’s range' }],
  desc: 'With five per cent resistors the divider output at any panel voltage spans a band about nine per cent wide either side of nominal, so the voltage that fills the converter ranges from 47.2 to 56.9 V; one per cent parts narrow that to 50.9 to 52.8 V.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'means', figure(fig1, 'Figure 1. The running mean of each table’s printed error column, divided by the mean the paper states for it. Both curves pass through 1.000 at exactly ten rows of twenty.'));
md = inject(md, 'scale', figure(fig2, 'Figure 2. Both tables’ readings against their converter counts, with the line a 100 kΩ / 6.8 kΩ divider and a 4095-count converter predict (dashed) and the straight line that fits the calibrated table.'));
md = inject(md, 'tolerance', figure(fig3, 'Figure 3. The worst-case output of the paper’s divider with ±5 % and ±1 % resistors, worked out by the Resistor colour code tool’s divider designer.'));
fs.writeFileSync(ART, md);

console.log('divider ratio', ratio.toFixed(6), 'full scale at 3.3 V', (VREF * ratio).toFixed(4), 'V');
console.log('%Error column reproduces: worst gap T2', worst(T2).toFixed(4), 'T3', worst(T3).toFixed(4));
for (const [name, T, p] of [['Table 2', T2, 34.88], ['Table 3', T3, 0.45]]) {
  const e = T.map((r) => r[3]);
  console.log(name, 'printed mean', p, '| first 10', mean(e.slice(0, 10)).toFixed(5), '| all 20', mean(e).toFixed(5), '| last 10', mean(e.slice(10)).toFixed(5));
}
console.log('improvement factor: as printed', (34.88 / 0.45).toFixed(1), '| over the whole tables', (mean(T2.map((r) => r[3])) / mean(T3.map((r) => r[3]))).toFixed(1));
console.log('Table 2 slope', kFit.toFixed(7), '+/-', kSE.toFixed(7), 'V per count -> step count at 51.89 V full scale', (VFS / kFit).toFixed(1), '+/-', (VFS * kSE / kFit / kFit).toFixed(1));
console.log('a 1023-count converter would need', (VFS / 1023).toFixed(6), 'V per count:', ((VFS / 1023 - kFit) / kSE).toFixed(0), 'standard errors away');
console.log('Table 3 line: V =', aFit.toFixed(7), 'x count +', bFit.toFixed(5), '| worst residual', r3.toFixed(4), 'V | slope', ((aFit / kFit - 1) * 100).toFixed(2), '% above nominal');
console.log('that line at count 4095:', (aFit * 4095 + bFit).toFixed(2), 'V, against the divider\'s own', (VREF * ratio).toFixed(2), 'V');
console.log('best E24 pairs for 51.89 -> 3.3 V:', best24.slice(0, 3).map((p) => `${R.ohmText(p.r1)}/${R.ohmText(p.r2)} err ${p.err.toFixed(4)} % worst [${p.lo.toFixed(3)}, ${p.hi.toFixed(3)}] V`).join(' | '));
console.log('best E96 pair:', best96.slice(0, 1).map((p) => `${R.ohmText(p.r1)}/${R.ohmText(p.r2)} err ${p.err.toFixed(4)} % worst [${p.lo.toFixed(3)}, ${p.hi.toFixed(3)}] V`).join(''));
console.log('6.8 kΩ in E12?', R.inSeries(6800, 12), 'in E96?', R.inSeries(6800, 96), '| bands for 6.8 kΩ:', JSON.stringify(R.encode(6800, 2).digits.concat(R.encode(6800, 2).mult)));
console.log('R2 needed with R1 = 100 kΩ for a 51.89 V full scale:', (R1 / (VFS / VREF - 1)).toFixed(2), 'Ω; nearest E24', R.nearest(R1 / (VFS / VREF - 1), 24).best);
console.log('full scale with +-5 % parts: [', (VREF / band(5).hi[60] * 60).toFixed(2), ',', (VREF / band(5).lo[60] * 60).toFixed(2), '] V; with +-1 %: [', (VREF / band(1).hi[60] * 60).toFixed(2), ',', (VREF / band(1).lo[60] * 60).toFixed(2), '] V');
