// Figures for src/blog/discoveries/lambert-w-and-newton-raphson-pv-module-identical.md.
// The Lambert W function comes from src/lib/sci/special-functions.ts (Special functions); the single-diode
// model's own Lambert W route comes from src/lib/sci/solarcell.ts (Solar cell IV).
// Run: node scripts/blog-figures/lambert-w-and-newton-raphson-pv-module-identical.mjs
import fs from 'node:fs';
import { lambertW } from '../../src/lib/sci/special-functions.ts';
import { currentAt, modelMpp } from '../../src/lib/sci/solarcell.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/lambert-w-and-newton-raphson-pv-module-identical.md', import.meta.url);

const Q = 1.602176634e-19, KB = 1.380649e-23;
const NS = 96, TSTC = 298.15;                       // 96 cells in series (the paper's Table 3), 25 degrees C
const DATASHEET = { Isc: 3.65, Voc: 66.4, Vmp: 54, Imp: 3.33, Pnom: 180 };
const N_IDEALITY = 1.3;                             // OUR assumption: the paper prints no parameter values
const aOf = (n, T) => (n * NS * KB * T) / Q;

/** The single-diode equation solved by the Lambert W closed form, with Special functions' lambertW. */
function iLambert(V, p) {
  const { Iph, I0, Rs, Rsh, a } = p;
  const theta = ((Rs * I0 * Rsh) / (a * (Rs + Rsh))) * Math.exp((Rsh * (Rs * Iph + Rs * I0 + V)) / (a * (Rs + Rsh)));
  return (Rsh * (Iph + I0) - V) / (Rs + Rsh) - (a / Rs) * lambertW(theta);
}
/** The same equation solved by Newton-Raphson on its implicit form. */
function iNewton(V, p) {
  const { Iph, I0, Rs, Rsh, a } = p;
  let I = Iph;
  for (let k = 0; k < 400; k++) {
    const u = (V + I * Rs) / a;
    const f = Iph - I0 * (Math.exp(u) - 1) - (V + I * Rs) / Rsh - I;
    const df = (-I0 * Math.exp(u) * Rs) / a - Rs / Rsh - 1;
    const d = f / df; I -= d;
    if (Math.abs(d) < 1e-16 * (1 + Math.abs(I))) break;
  }
  return I;
}

/** Fit Iph, I0, Rs and Rsh to the four datasheet points (short circuit, open circuit, the MPP and dP/dV = 0). */
function extract(n) {
  const a = aOf(n, TSTC), { Isc, Voc, Vmp, Imp } = DATASHEET;
  const P = (x) => ({ Iph: Math.exp(x[0]), I0: Math.exp(x[1]), Rs: Math.exp(x[2]), Rsh: Math.exp(x[3]), a });
  const res = (x) => {
    const p = P(x), h = 1e-4;
    return [iLambert(0, p) - Isc, iLambert(Voc, p), iLambert(Vmp, p) - Imp,
      ((Vmp + h) * iLambert(Vmp + h, p) - (Vmp - h) * iLambert(Vmp - h, p)) / (2 * h)];
  };
  let x = [Math.log(3.65), Math.log(1e-10), Math.log(0.4), Math.log(400)];
  for (let it = 0; it < 400; it++) {
    const r = res(x), cols = [];
    for (let j = 0; j < 4; j++) { const e = [...x], d = 1e-6 * (1 + Math.abs(x[j])); e[j] += d; const r2 = res(e); cols.push(r2.map((v, i) => (v - r[i]) / d)); }
    const M = [0, 1, 2, 3].map((i) => [...[0, 1, 2, 3].map((j) => cols[j][i]), -r[i]]);
    for (let c = 0; c < 4; c++) {
      let piv = c; for (let i = c + 1; i < 4; i++) if (Math.abs(M[i][c]) > Math.abs(M[piv][c])) piv = i;
      [M[c], M[piv]] = [M[piv], M[c]];
      const pv = M[c][c];
      for (let i = 0; i < 4; i++) { if (i === c) continue; const f = M[i][c] / pv; for (let j = c; j < 5; j++) M[i][j] -= f * M[c][j]; }
    }
    const dx = [0, 1, 2, 3].map((i) => M[i][4] / M[i][i]);
    const sc = Math.min(1, 0.5 / Math.max(...dx.map(Math.abs)));
    x = x.map((v, i) => v + sc * dx[i]);
    if (Math.max(...res(x).map(Math.abs)) < 1e-12) break;
  }
  return { p: P(x), residual: Math.max(...res(x).map(Math.abs)) };
}

// ---------------------------------------------------------------- work

const { p: P13, residual } = extract(N_IDEALITY);
const D13 = { Iph: P13.Iph, I0: P13.I0, Rs: P13.Rs, Rsh: P13.Rsh, n: N_IDEALITY };
const mpp = modelMpp(D13, P13.a);

const lines = [];
lines.push(`extracted at n = ${N_IDEALITY}: Iph ${P13.Iph.toFixed(5)} A, I0 ${P13.I0.toExponential(4)} A, Rs ${P13.Rs.toFixed(5)} ohm, Rsh ${P13.Rsh.toFixed(2)} ohm, a ${P13.a.toFixed(4)} V; worst residual ${residual.toExponential(2)}`);
lines.push(`solar-cell-iv modelMpp: Isc ${mpp.Isc.toFixed(4)} Voc ${mpp.Voc.toFixed(3)} Vmp ${mpp.V.toFixed(3)} Imp ${mpp.I.toFixed(4)} Pmax ${mpp.P.toFixed(3)} FF ${mpp.FF.toFixed(5)}`);
lines.push(`datasheet: Vmp x Imp = ${(DATASHEET.Vmp * DATASHEET.Imp).toFixed(2)} W against a nominal ${DATASHEET.Pnom} W; FF ${(DATASHEET.Vmp * DATASHEET.Imp / (DATASHEET.Voc * DATASHEET.Isc)).toFixed(5)}`);
const aI = (1.10e-3 / DATASHEET.Isc) * 100, aV = (-0.173 / DATASHEET.Voc) * 100;
lines.push(`temperature coefficients: alpha_I ${aI.toFixed(4)} %/C, alpha_V ${aV.toFixed(4)} %/C, printed alpha_P -0.33 %/C, so alpha_FF = ${(-0.33 - aI - aV).toFixed(4)} %/C`);

// Three routes along the curve.
const Vs = Array.from({ length: 801 }, (_, i) => (DATASHEET.Voc * i) / 800);
const A = Vs.map((V) => iLambert(V, P13)), B = Vs.map((V) => currentAt(V, D13, P13.a)), C = Vs.map((V) => iNewton(V, P13));
const gapAC = Vs.map((_, i) => Math.abs(A[i] - C[i]));
const maxAB = Math.max(...Vs.map((_, i) => Math.abs(A[i] - B[i])));
const maxAC = Math.max(...gapAC);
const rmseAC = Math.sqrt(gapAC.reduce((s, d) => s + d * d, 0) / gapAC.length);
lines.push(`max |Special functions route - Solar cell IV route| = ${maxAB.toExponential(3)} A`);
lines.push(`max |Lambert W - Newton-Raphson| = ${maxAC.toExponential(3)} A; RMSE ${rmseAC.toExponential(3)} A`);
lines.push(`paper RMSE gap 0.3409 - 0.1852 = 0.1557 A, which is ${(0.1557 / rmseAC).toExponential(2)} times our RMSE`);

// The operating point the paper names.
const T = 47.84 + 273.15, G = 766.04, dT = T - TSTC, EG = 1.121;
const pOp = {
  Iph: (G / 1000) * (DATASHEET.Isc + 1.10e-3 * dT) * (P13.Iph / DATASHEET.Isc),
  I0: P13.I0 * (T / TSTC) ** 3 * Math.exp(((EG * Q) / (N_IDEALITY * KB)) * (1 / TSTC - 1 / T)),
  Rs: P13.Rs, Rsh: (P13.Rsh * 1000) / G, a: aOf(N_IDEALITY, T),
};
const mppOp = modelMpp({ Iph: pOp.Iph, I0: pOp.I0, Rs: pOp.Rs, Rsh: pOp.Rsh, n: N_IDEALITY }, pOp.a);
const pmaxCoef = (G / 1000) * DATASHEET.Pnom * (1 - 0.0033 * dT);
lines.push(`operating point ${G} W/m2, ${(T - 273.15).toFixed(2)} C: model Isc ${mppOp.Isc.toFixed(4)} Voc ${mppOp.Voc.toFixed(3)} Pmax ${mppOp.P.toFixed(3)} W`);
lines.push(`datasheet-coefficient route: Pmax ${pmaxCoef.toFixed(3)} W, Voc ${(DATASHEET.Voc - 0.173 * dT).toFixed(3)} V, Isc ${((G / 1000) * (DATASHEET.Isc + 1.10e-3 * dT)).toFixed(4)} A`);
lines.push(`Voc gap ${(DATASHEET.Voc - 0.173 * dT - mppOp.Voc).toFixed(4)} V against a x ln(G/1000) = ${(P13.a * Math.log(1000 / G)).toFixed(4)} V`);

// Lambert W's own accuracy.
const xs0 = [], res0 = [];
for (let e = -14; e <= 14; e += 0.5) { const x = 10 ** e; const w = lambertW(x); xs0.push(e); res0.push(Math.log10(Math.max(Math.abs(w * Math.exp(w) - x) / x, 1e-18))); }
const xsm = [], resm = [];
for (let i = 1; i <= 110; i++) { const x = -Math.exp(-1) * (1 - i / 111); const w = lambertW(x, -1); xsm.push(Math.log10(-x)); resm.push(Math.log10(Math.max(Math.abs(w * Math.exp(w) - x) / Math.abs(x), 1e-18))); }
lines.push(`lambertW worst relative residual: branch 0 ${(10 ** Math.max(...res0)).toExponential(3)}, branch -1 ${(10 ** Math.max(...resm)).toExponential(3)}`);
lines.push(`W(1) = ${lambertW(1)} (Omega = 0.5671432904097838), W(e) = ${lambertW(Math.E)}, W(-1/e) = ${lambertW(-Math.exp(-1))}`);

// 2,000 random parameter sets.
let seed = 987;
const rnd = () => { seed = (1103515245 * seed + 12345) % 2147483648; return seed / 2147483648; };
let worstRel = 0;
for (let k = 0; k < 2000; k++) {
  const p = { Iph: 1 + 8 * rnd(), I0: 10 ** (-12 + 5 * rnd()), Rs: 0.05 + 2 * rnd(), Rsh: 50 + 900 * rnd(), a: aOf(0.9 + 0.8 * rnd(), TSTC) };
  const V = 5 + 55 * rnd(), w = iLambert(V, p), nr = iNewton(V, p);
  if (Number.isFinite(w) && Number.isFinite(nr)) worstRel = Math.max(worstRel, Math.abs(w - nr) / Math.max(1, Math.abs(nr)));
}
lines.push(`2000 random parameter sets: worst relative gap between the routes ${worstRel.toExponential(3)}`);
console.log(lines.join('\n'));

// ---------------------------------------------------------------- figures

let md = fs.readFileSync(ART, 'utf8');

const VsOp = Array.from({ length: 121 }, (_, i) => (mppOp.Voc * i) / 120);
const keep = (arr) => arr.filter((_, i) => i % 5 === 0);   // thin the 801-point grids for drawing
const VsP = keep(Vs), AP = keep(A), gapP = keep(gapAC);
const fig1 = chart({
  title: 'The module curve from the Lambert W closed form',
  xLabel: 'Module voltage (V)', yLabel: 'Current (A) and power ÷ 20 (W)',
  desc: 'Current against voltage and power against voltage for a 96-cell module, at standard test conditions and at the irradiance and temperature the paper reports, computed from the Lambert W closed form.',
  xDomain: [0, 68], yDomain: [0, 9.6],
  series: [
    { name: 'Current, 1000 W/m², 25 °C', x: VsP, y: AP, kind: 'line' },
    { name: 'Power ÷ 20, same', x: VsP, y: VsP.map((V, i) => (V * AP[i]) / 20), kind: 'line', dash: '5 3' },
    { name: 'Current, 766 W/m², 47.8 °C', x: VsOp, y: VsOp.map((V) => currentAt(V, { Iph: pOp.Iph, I0: pOp.I0, Rs: pOp.Rs, Rsh: pOp.Rsh, n: N_IDEALITY }, pOp.a)), kind: 'line' },
    { name: 'Datasheet points', x: [0, DATASHEET.Vmp, DATASHEET.Voc], y: [DATASHEET.Isc, DATASHEET.Imp, 0], kind: 'dots', size: 4.5 },
  ],
});
md = inject(md, 'iv', figure(fig1, 'Figure 1. The 96-cell module’s curve, drawn from the five-parameter set we fitted to its four datasheet points (short circuit, open circuit and the maximum power point, where dP/dV = 0). The dots are the datasheet values; the lower curve is the same module translated to the 766.04 W/m² and 47.84 °C the paper names. Power is divided by 20 to share the axis.'));

const fig2 = chart({
  title: 'Lambert W against Newton–Raphson, same equation',
  xLabel: 'Module voltage (V)', yLabel: 'Difference in current (A, log scale)',
  desc: 'The difference between the Lambert W closed form and a Newton-Raphson solution of the same implicit equation, never more than about one part in a hundred million million, against the two root-mean-square errors the paper reports for the two methods.',
  xDomain: [0, 66.4], yDomain: [-17, 0.4],
  yFmt: (v) => '10' + String(Math.round(v)).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]),
  hlines: [{ y: Math.log10(0.3409), text: 'paper: 0.3409 A' }, { y: Math.log10(0.1852), text: 'paper: 0.1852 A' }],
  series: [{ name: 'Difference between the two routes', x: VsP, y: gapP.map((d) => Math.log10(Math.max(d, 1e-17))), kind: 'line' }],
});
md = inject(md, 'gap', figure(fig2, 'Figure 2. Both routes solve the same single-diode equation, so they can only differ by rounding. The largest gap along the whole curve is 9.33 × 10⁻¹⁵ A. The two dashed lines are the root-mean-square errors the paper reports for its "Lambert W" and "Newton-Raphson" rows, fourteen decades higher.'));

const fig3 = chart({
  title: 'How exactly the tool inverts W e^W = x',
  xLabel: 'log₁₀ of the argument (|x| on the lower branch)', yLabel: 'Relative residual (log scale)',
  desc: 'The relative size of W times e to the W minus x, for the principal branch over twenty-eight decades and for the lower branch, never above two parts in a thousand million million.',
  yDomain: [-18, -13.6],
  yFmt: (v) => '10' + String(Math.round(v)).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]),
  series: [
    { name: 'Principal branch W₀', x: xs0, y: res0, kind: 'line' },
    { name: 'Lower branch W₋₁', x: xsm, y: resm, kind: 'line' },
  ],
});
md = inject(md, 'residual', figure(fig3, 'Figure 3. The Lambert W function is defined by W e^W = x, so putting the answer back gives a free accuracy test. Over twenty-eight decades of argument on the principal branch and across the whole lower branch, fibub’s implementation never leaves more than two parts in 10¹⁵. Values at the floor of the plot are exact in double precision.'));

fs.writeFileSync(ART, md);
console.log('\nwritten:', ART.pathname);
