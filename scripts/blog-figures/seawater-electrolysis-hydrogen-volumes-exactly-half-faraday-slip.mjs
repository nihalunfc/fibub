// Figures for src/blog/discoveries/seawater-electrolysis-hydrogen-volumes-exactly-half-faraday-slip.md.
// Maths: src/lib/sci/gas.ts (solveIdeal, MOLAR_VOLUME, R), which powers the Gas law calculator, and
// src/lib/sci/faraday.ts (F, moles, gasVolume), which powers the Electroplating calculator and Electrolysis lab.
// Every volume here comes out of those functions; nothing is typed in by hand.
// Run: node scripts/blog-figures/seawater-electrolysis-hydrogen-volumes-exactly-half-faraday-slip.mjs
import fs from 'node:fs';
import { solveIdeal, MOLAR_VOLUME, R, P_UNITS } from '../../src/lib/sci/gas.ts';
import * as FAR from '../../src/lib/sci/faraday.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/seawater-electrolysis-hydrogen-volumes-exactly-half-faraday-slip.md', import.meta.url);

// From the paper: Wahyono Y., Hadiyanto H., Baihaqi R.A. and Indrawan W. (2023), E3S Web of Conferences 448: 04008,
// doi:10.1051/e3sconf/202344804008 (CC BY 4.0). Table 1: electric charge (C), hydrogen mass (g), hydrogen volume (L).
// Stated conditions: 6 V for 300 s, T = 300 K, P = 1 atm. Their constants: Ar = 1 g/mol, n = 2, F = 96500 C,
// Mr = 2 g/mol, R = 0.0821 L atm /(K mol).
const RUNS = [
  { name: 'Seawater only', Q: 128.82, mass: 6.68e-4, vol: 8.22e-3 },
  { name: 'Acetic 0.4 L', Q: 121.60, mass: 6.30e-4, vol: 7.76e-3 },
  { name: 'Acetic 0.8 L', Q: 113.82, mass: 5.90e-4, vol: 7.26e-3 },
  { name: 'Acetic 1.2 L', Q: 93.29, mass: 4.83e-4, vol: 5.95e-3 },
  { name: 'Sulfuric 0.4 L', Q: 181.77, mass: 9.42e-4, vol: 1.16e-2 },
  { name: 'Sulfuric 0.8 L', Q: 221.93, mass: 1.15e-3, vol: 1.42e-2 },
  { name: 'Sulfuric 1.2 L', Q: 263.72, mass: 1.37e-3, vol: 1.68e-2 },
];
const T = 300, P_PAPER = P_UNITS.atm, V_APPLIED = 6, F_PAPER = 96500, R_PAPER = 0.0821;
// Standard enthalpy of combustion of hydrogen to liquid water (higher heating value), CODATA/NIST: 285.83 kJ/mol.
const DH = 285830;

const H2 = FAR.sub('H2'); // n = 2 electrons per H2, M = 2.016 g/mol
// The fibub route: moles of H2 from charge (Faraday), then volume from PV = nRT (the Gas law calculator).
const molOf = (Q) => FAR.moles(Q, H2.n);
const litresAt = (Q, Pa, Tk) => solveIdeal({ P: Pa, n: molOf(Q), T: Tk }).V * 1000;
// The paper's own arithmetic, written out exactly as its equations 2, 4 and 3.
const paperMass = (Q) => (Q * 1) / (2 * F_PAPER);
const paperLitres = (Q) => (paperMass(Q) / 2) * R_PAPER * T;

const rows = RUNS.map((r) => ({
  ...r,
  molTool: molOf(r.Q),
  massTool: molOf(r.Q) * H2.M,
  volTool: litresAt(r.Q, P_PAPER, T),
  volPaperFormula: paperLitres(r.Q),
  massPaperFormula: paperMass(r.Q),
  effTool: (100 * molOf(r.Q) * DH) / (V_APPLIED * r.Q),
  effPrinted: (100 * (r.vol / 1000) * (P_PAPER / (R * T)) * DH) / (V_APPLIED * r.Q),
}));

// Figure 1: volume against charge. Two straight lines through the origin, a factor of two apart.
const qq = Array.from({ length: 61 }, (_, i) => 60 + i * 4);
const fig1 = chart({
  title: 'Hydrogen volume against charge passed', xLabel: 'Electric charge (C)', yLabel: 'Hydrogen volume (mL)',
  series: [
    { name: 'PV = nRT on Q/2F mol of H₂', kind: 'line', x: qq, y: qq.map((q) => +(litresAt(q, P_PAPER, T) * 1000).toFixed(4)) },
    { name: "The paper's own equations", kind: 'line', x: qq, y: qq.map((q) => +(paperLitres(q) * 1000).toFixed(4)), dash: '5 4', colour: 'var(--c-tools)' },
    { name: 'Table 1, as printed', kind: 'dots', x: rows.map((r) => r.Q), y: rows.map((r) => r.vol * 1000), size: 4, colour: 'var(--c-tools)' },
    { name: 'Table 1, recomputed', kind: 'dots', x: rows.map((r) => r.Q), y: rows.map((r) => +(r.volTool * 1000).toFixed(4)), size: 4, colour: 'var(--c-blog)' },
  ],
  xDomain: [60, 300], yDomain: [0, 40],
  desc: 'Hydrogen volume against charge passed. The volumes printed in the paper lie on a straight line exactly half as steep as the line the ideal gas law gives for Q over 2F moles of hydrogen.',
  height: 290,
});

// Figure 2: the energy balance. The corrected runs all sit on the thermoneutral/applied voltage ratio.
const thermoneutral = DH / (2 * FAR.F);
const fig2 = chart({
  title: 'Energy out as hydrogen, as a share of energy in', xLabel: 'Electric charge (C)', yLabel: 'Share of 6 V × Q recovered (%)',
  series: [
    { name: 'From the recomputed volumes', kind: 'dots', x: rows.map((r) => r.Q), y: rows.map((r) => +r.effTool.toFixed(3)), size: 4 },
    { name: 'From the printed volumes', kind: 'dots', x: rows.map((r) => r.Q), y: rows.map((r) => +r.effPrinted.toFixed(3)), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [60, 300], yDomain: [0, 32],
  hlines: [{ y: (100 * thermoneutral) / V_APPLIED, text: '1.4812 V ÷ 6 V, all the charge becoming H₂' }],
  desc: 'Share of the electrical energy recovered as hydrogen for each run. The recomputed volumes all land on the thermoneutral voltage divided by the applied voltage; the printed volumes land at half of it.',
  height: 290,
});

// Figure 3: molar volume against temperature at 1 atm and 1 bar, from the Gas law calculator's own solver.
const tt = Array.from({ length: 81 }, (_, i) => 263.15 + i);
const vmAt = (Pa) => (Tk) => +(solveIdeal({ P: Pa, n: 1, T: Tk }).V * 1000).toFixed(4);
const fig3 = chart({
  title: 'Molar volume of an ideal gas', xLabel: 'Temperature (K)', yLabel: 'Molar volume (L/mol)',
  series: [
    { name: '1 atm (101.325 kPa)', kind: 'line', x: tt, y: tt.map(vmAt(P_UNITS.atm)) },
    { name: '1 bar (100 kPa)', kind: 'line', x: tt, y: tt.map(vmAt(P_UNITS.bar)), colour: 'var(--c-tools)' },
  ],
  xDomain: [263.15, 343.15], yDomain: [21, 29],
  vlines: [{ x: 273.15, text: '0 °C' }, { x: 300, text: '300 K', left: true }, { x: 298.15, text: '25 °C' }],
  desc: 'Molar volume of an ideal gas against temperature at one atmosphere and at one bar, with zero Celsius, 25 Celsius and the 300 kelvin used by the paper marked.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'charge', figure(fig1, 'Figure 1. Hydrogen volume against charge. The dashed line is the paper’s own three equations written out; the solid line is Faraday’s law with two electrons per H₂ molecule followed by PV = nRT in the Gas law calculator. Both are straight through the origin, and the slopes differ by exactly two.'));
md = inject(md, 'energy', figure(fig2, 'Figure 2. What share of the electrical energy (6 V × charge) comes back as hydrogen, using the higher heating value 285.83 kJ/mol. The recomputed runs sit on 1.4812 ÷ 6 = 24.69 %, which is what every electron becoming hydrogen means at 6 V. The printed volumes sit at half that.'));
md = inject(md, 'molar', figure(fig3, 'Figure 3. Molar volume from the Gas law calculator’s own PV = nRT solver. The paper’s 300 K and 1 atm give 24.617 L/mol; the three usual “standard” conditions give 22.414, 22.711 and 24.790 L/mol, so quoting a gas volume without its conditions leaves a 10 % hole.'));
fs.writeFileSync(ART, md);

const g = (x, n = 6) => String(+x.toPrecision(n));
console.log('F (fibub) =', FAR.F, ' F (paper) = ', F_PAPER, ' R =', R, ' R (paper) =', R_PAPER);
console.log('H2 entry:', H2.id, 'n =', H2.n, 'M =', H2.M);
console.log('thermoneutral voltage = dH/2F =', g(thermoneutral), 'V; /6 V =', g((100 * thermoneutral) / V_APPLIED, 5), '%');
console.log('molar volumes (L/mol): paper 0.0821x300 =', g(R_PAPER * T), ' exact 300 K 1 atm =', g(litresAt(2 * FAR.F, P_PAPER, T)),
  ' STP(atm)', g(MOLAR_VOLUME.stpOld * 1000), ' STP(bar)', g(MOLAR_VOLUME.stpIupac * 1000), ' SATP', g(MOLAR_VOLUME.satp * 1000));
for (const r of rows) {
  console.log(r.name.padEnd(15), 'Q', r.Q,
    '| their eq2 mass', r.massPaperFormula.toExponential(3), 'printed', r.mass.toExponential(3),
    '| their eq3 V', r.volPaperFormula.toExponential(3), 'printed', r.vol.toExponential(3),
    '| tool mol', r.molTool.toExponential(5), 'mass', r.massTool.toExponential(4), 'V(mL)', g(r.volTool * 1000),
    '| printed/tool', (r.vol / r.volTool).toFixed(5), '| eff', g(r.effTool, 5), '% vs', g(r.effPrinted, 5), '%');
}
console.log('mean current (A):', rows.map((r) => +(r.Q / 300).toFixed(4)).join(' '));
console.log('best run under four conventions (mL):', [[P_UNITS.atm, 300], [P_UNITS.atm, 273.15], [P_UNITS.bar, 273.15], [P_UNITS.bar, 298.15]]
  .map(([p, t]) => g(litresAt(263.72, p, t) * 1000)).join(' | '));
console.log('faraday.gasVolume cross-check (L):', g(FAR.gasVolume(molOf(263.72), 300, 101.325)));
console.log('sizes:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' kB').join(' '));
