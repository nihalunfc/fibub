// Figures for src/blog/discoveries/stranded-cable-conductor-ac-resistance-skin-effect-factor-iec-60287-check.md, made with the maths of the
// Skin depth calculator (src/lib/sci/ph-skin.ts: skinDepth, wireRatio exact Bessel solution, wireRdc).
// Run: node scripts/blog-figures/stranded-cable-conductor-ac-resistance-skin-effect-factor-iec-60287-check.mjs
import fs from 'node:fs';
import { skinDepth, wireRatio, wireRdc } from '../../src/lib/sci/ph-skin.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/stranded-cable-conductor-ac-resistance-skin-effect-factor-iec-60287-check.md', import.meta.url);
// Inputs from the paper: Jiang, Yang and Zhu (2019), MATEC Web Conf. 260: 02004, doi:10.1051/matecconf/201926002004 (CC BY 4.0).
// 50 Hz, copper conductor of 1800 mm2 (both designs), penetration depth 9.4 mm, y_s printed 1.37 (conventional) and 0.14 (layered enamelled),
// S_r = 0.31, k_s = 0.55, "AC/DC ratio at 20 C = 1 + y_s = 1.14", reduction 16 %.
// OUR assumptions: copper resistivity 1.7241e-8 ohm m at 20 C and temperature coefficient 0.00393 per K (the standard IEC copper values);
// the IEC 60287 form of the skin effect factor, y_s = x^4 / (192 + 0.8 x^4), x^2 = 8 pi f 1e-7 k_s / R'.
const F = 50, A = 1800e-6, RHO20 = 1.7241e-8, ALPHA = 0.00393, KS_LESC = 0.245 + 0.967 * 0.31;
const rho = (T) => RHO20 * (1 + ALPHA * (T - 20));
const x2 = (T, ks) => 8 * Math.PI * F * 1e-7 * ks / (rho(T) / A);
const ys = (x) => (x * x) / (192 + 0.8 * x * x);
const iec = (T, ks) => 1 + ys(x2(T, ks));
const a = Math.sqrt(A / Math.PI);
const bessel = (T) => wireRatio(a, skinDepth(rho(T), F)).r;
const Ts = Array.from({ length: 19 }, (_, i) => 20 + i * 5);
const d20 = skinDepth(RHO20, F), d172 = skinDepth(1.72e-8, F);
const T20 = { x2: +x2(20, 1).toFixed(2), ys: +ys(x2(20, 1)).toFixed(3), ratio: +iec(20, 1).toFixed(3), bessel: +bessel(20).toFixed(3), lesc: +ys(x2(20, KS_LESC)).toFixed(3), red: +(100 * (1 - iec(20, KS_LESC) / iec(20, 1))).toFixed(1) };
const T98 = { x2: +x2(98, 1).toFixed(2), ys: +ys(x2(98, 1)).toFixed(3), ratio: +iec(98, 1).toFixed(3), bessel: +bessel(98).toFixed(3), lesc: +ys(x2(98, KS_LESC)).toFixed(3), red: +(100 * (1 - iec(98, KS_LESC) / iec(98, 1))).toFixed(1) };
const T90 = { ratio: +iec(90, 1).toFixed(3), bessel: +bessel(90).toFixed(3), lesc: +ys(x2(90, KS_LESC)).toFixed(3), delta: +(skinDepth(rho(90), F) * 1000).toFixed(2) };
// the temperature at which the common conductor gives exactly 1.37, and the LESC y_s there
let Tm = 20; for (let t = 20; t <= 130; t += 0.05) if (iec(t, 1) >= 1.37) Tm = t;
const out = { d20mm: +(d20 * 1000).toFixed(2), d172mm: +(d172 * 1000).toFixed(2), dEq: +(2 * a * 1000).toFixed(1), aOverD: +(a / d20).toFixed(2), Rdc: +(wireRdc(RHO20, a) * 1e6).toFixed(2), ks: +KS_LESC.toFixed(4), T20, T90, T98, Tm: +Tm.toFixed(1), lescAtTm: +ys(x2(Tm, KS_LESC)).toFixed(3), cap: 1 / 0.8, paperRed: +(100 * (1 - 1.14 / 1.37)).toFixed(1), lescFix: +(100 * (1 - 1.14 / iec(20, 1))).toFixed(1) };
console.log(JSON.stringify(out));

const fig1 = chart({
  title: 'AC/DC resistance ratio of a 1800 mm² copper conductor at 50 Hz', xLabel: 'Conductor temperature (°C)', yLabel: 'R_ac / R_dc',
  series: [
    { name: 'Conventional, IEC form (k_s = 1)', kind: 'line', x: Ts, y: Ts.map((t) => +iec(t, 1).toFixed(4)) },
    { name: 'Conventional, exact Bessel (calculator)', kind: 'line', x: Ts, y: Ts.map((t) => +bessel(t).toFixed(4)), dash: true },
    { name: 'Layered enamelled (k_s = 0.545)', kind: 'line', x: Ts, y: Ts.map((t) => +iec(t, KS_LESC).toFixed(4)), colour: 'var(--c-tools)' },
  ],
  xDomain: [20, 110], yDomain: [1, 1.6], hlines: [{ y: 1.37, text: 'paper: 1.37' }, { y: 1.14, text: 'paper: 1.14' }],
  desc: `At 20 °C the equations give ${T20.ratio} for the conventional conductor and ${(1 + T20.lesc).toFixed(3)} for the layered one. They give the paper's 1.37 and 1.14 only near ${out.Tm} °C.`, height: 270,
});
const X = Array.from({ length: 61 }, (_, i) => i * 0.5);
const fig2 = chart({
  title: 'Skin effect factor y_s against x_s²: it can never pass 1.25', xLabel: 'x_s² = 8π f 10⁻⁷ k_s / R′', yLabel: 'y_s',
  series: [
    { name: 'y_s = x⁴ / (192 + 0.8 x⁴)', kind: 'line', x: X, y: X.map((x) => +ys(x).toFixed(4)) },
    { name: 'The 1800 mm² conductor at 20 °C and 98 °C', kind: 'dots', x: [T20.x2, T98.x2], y: [T20.ys, T98.ys], size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 30], yDomain: [0, 1.5], hlines: [{ y: 1.25, text: 'upper limit 1/0.8 = 1.25' }, { y: 1.37, text: 'printed y_s = 1.37' }],
  desc: `The IEC skin factor rises towards 1.25 and no further. At 20 °C the 1800 mm² conductor sits at ${T20.ys}; the printed 1.37 is above the limit but equals the AC/DC ratio at about ${out.Tm} °C.`, height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'ratio', figure(fig1, 'Figure 2. The ratio of AC to DC resistance of a 1800 mm² copper conductor at 50 Hz against its temperature: the IEC form with k_s = 1 (solid), the exact round-wire solution of the Skin depth calculator for a solid conductor of the same area (dashed), and the layered enamelled design (blue). The dashed horizontal lines are the paper\'s printed 1.37 and 1.14. Our assumptions: standard copper resistivity and temperature coefficient.'));
  md = inject(md, 'cap', figure(fig2, 'Figure 1. The IEC skin effect factor against its argument. The curve flattens towards 1.25, so a printed y_s of 1.37 cannot come from this equation; the two dots mark the 1800 mm² conductor at 20 °C and at 98 °C (our assumptions for copper).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
