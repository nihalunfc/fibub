// Figures and numbers for src/blog/discoveries/venus-chamber-test-magnesite-fluoro-micas-calcite-sulfur-dioxide-sink-checked.md,
// made with the maths of the Molar mass calculator (src/lib/sci/chem.ts: parseFormula, molarMass), the Planet data explorer
// (src/lib/sci/planets.ts: body, derived) and the Real gas calculator (src/lib/sci/phrealgas.ts: solveTP, GASES). Run:
//   node scripts/blog-figures/venus-chamber-test-magnesite-fluoro-micas-calcite-sulfur-dioxide-sink-checked.mjs
import fs from 'node:fs';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { body, derived } from '../../src/lib/sci/planets.ts';
import { GASES, solveTP } from '../../src/lib/sci/phrealgas.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/venus-chamber-test-magnesite-fluoro-micas-calcite-sulfur-dioxide-sink-checked.md', import.meta.url);

// From the paper: Port et al. (2026), Planet. Sci. J. 7, 247, doi:10.3847/PSJ/aea909 (CC BY 4.0).
// GEER: 460 C, 93 bar, 60 days, 811 L. Brucite powder +15.2 % mass, slab -0.9 %.
// 750 km³ of calcite (Baltis Vallis) fully reacted: SO2 down ~1.8 % (~3 ppmv), ~23,000 yr. All canali ~1.3e7 km³;
// ~4.15e4 km³ of calcite removes 99.9 % of SO2; 30 vol% calcite would be ~3.95e6 km³.
const M = (f) => molarMass(parseFormula(f));
const V = body('venus'), g = derived(V).gravity, Rm = V.radius * 1000;
const R = {};
// 1. The atmosphere: mass from surface pressure, moles from a 96.5 % CO2 / 3.5 % N2 mean molar mass (our assumption).
R.g = g; R.Rkm = V.radius; R.P = 93;
R.Matm = (93e5 * 4 * Math.PI * Rm * Rm) / g; // kg
R.mBar = 0.965 * M('CO2') + 0.035 * M('N2'); // g/mol
R.nAtm = (R.Matm * 1000) / R.mBar; // mol
// 2. Calcite: CaCO3 + SO2 -> CaSO4 + CO (one SO2 per CaCO3), density 2,710 kg/m³ (our assumption).
R.Mcal = M('CaCO3'); const rhoCal = 2710;
const molPerKm3 = (1e9 * rhoCal * 1000) / R.Mcal;
const ppmvRemoved = (km3) => (km3 * molPerKm3 / R.nAtm) * 1e6;
R.baltis = ppmvRemoved(750); R.canali = ppmvRemoved(4.15e4);
R.so2For18pct = R.baltis / 0.018; R.so2For999 = R.canali / 0.999;
R.pctAt150 = (R.baltis / 150) * 100; R.pctAt130 = (R.baltis / 130) * 100;
R.km3For3ppmv = 3 / ppmvRemoved(1);
R.canali30 = 0.3 * 1.3e7; R.margin = R.canali30 / 4.15e4;
// 3. Brucite to magnesite: Mg(OH)2 + CO2 -> MgCO3 + H2O. Mass gain on full conversion, and the share a 15.2 % gain would need.
R.Mbru = M('Mg(OH)2'); R.Mmgs = M('MgCO3'); R.fullGain = R.Mmgs / R.Mbru - 1; R.share = 0.152 / R.fullGain;
// 4. The chamber gas: CO2 at 460 C and 93 bar.
const co2 = GASES.find((x) => x.id === 'co2');
R.Z = Object.fromEntries(['ideal', 'vdw', 'srk', 'pr'].map((e) => [e, solveTP(e, co2, 733.15, 93e5).Z]));
R.rho = Object.fromEntries(['ideal', 'pr'].map((e) => [e, (co2.M / 1000) / solveTP(e, co2, 733.15, 93e5).V]));
R.Tr = 733.15 / co2.Tc; R.Pr = 93e5 / co2.Pc;
R.chamberMol = (93e5 * 0.811) / (8.314462618 * 733.15 * R.Z.pr);

// Figure 1: SO2 removed against calcite volume (log x).
const lx = [], yy = []; for (let e = 2; e <= 5.0001; e += 0.05) { lx.push(e); yy.push(Math.log10(ppmvRemoved(10 ** e))); }
const f1 = figure(chart({
  title: 'Sulfur dioxide calcite can remove from the Venus air', xLabel: 'Calcite reacted (km³, log scale)', yLabel: 'SO₂ removed (ppmv, log scale)',
  series: [
    { name: 'One SO₂ per CaCO₃, 2,710 kg/m³', colour: 'var(--c-blog)', x: lx, y: yy },
    { name: 'Paper: about 3 ppmv from 750 km³', kind: 'dots', size: 5, colour: 'var(--ink)', x: [Math.log10(750)], y: [Math.log10(3)] },
  ],
  hlines: [{ y: Math.log10(150), text: '150 ppmv, typical below the clouds' }, { y: Math.log10(100), text: '100 ppmv' }],
  xDomain: [2, 5], yDomain: [-0.5, 2.6], xFmt: (v) => (10 ** v).toLocaleString('en', { maximumSignificantDigits: 2 }), yFmt: (v) => (10 ** v).toPrecision(2),
  desc: `750 km³ removes ${R.baltis.toFixed(2)} ppmv; 4.15e4 km³ removes ${R.canali.toFixed(0)} ppmv.`,
}), `Figure 1. Moles of calcite (Molar mass calculator: CaCO₃ ${R.Mcal.toFixed(2)} g/mol; density 2,710 kg/m³, our assumption) against moles of Venus air (${(R.nAtm / 1e22).toFixed(3)} × 10²² mol from 93 bar, the Planet data explorer's radius and gravity, and a 96.5 % CO₂ mix). Baltis Vallis' 750 km³ takes out ${R.baltis.toFixed(2)} ppmv; the paper says about 3 ppmv (black dot). The canali figure of 4.15 × 10⁴ km³ takes out ${R.canali.toFixed(0)} ppmv, which is 99.9 % only if SO₂ is about ${R.so2For999.toFixed(0)} ppmv.`);

// Figure 2: Z of CO2 at 460 C against pressure.
const pp = [], zp = [], zs = [], zv = []; for (let p = 1; p <= 150; p += 2) { pp.push(p); zp.push(solveTP('pr', co2, 733.15, p * 1e5).Z); zs.push(solveTP('srk', co2, 733.15, p * 1e5).Z); zv.push(solveTP('vdw', co2, 733.15, p * 1e5).Z); }
const f2 = figure(chart({
  title: 'How far CO₂ at 460 °C is from an ideal gas', xLabel: 'Pressure (bar)', yLabel: 'Compressibility factor Z',
  series: [
    { name: 'Peng-Robinson', colour: 'var(--c-blog)', x: pp, y: zp },
    { name: 'Soave-Redlich-Kwong', colour: 'var(--c-tools)', x: pp, y: zs, dash: '2 3' },
    { name: 'van der Waals', colour: 'var(--muted)', x: pp, y: zv, dash: '5 4' },
  ],
  vlines: [{ x: 93, text: '93 bar, the chamber', left: true }], hlines: [{ y: 1, text: 'ideal gas' }],
  xDomain: [0, 150], yDomain: [0.96, 1.04],
  desc: `At 93 bar Peng-Robinson gives Z = ${R.Z.pr.toFixed(4)}.`,
}), `Figure 2. The Real gas calculator's compressibility factor for CO₂ at 733 K (460 °C), 2.4 times its critical temperature. At the chamber's 93 bar the three equations give Z = ${R.Z.vdw.toFixed(3)} (van der Waals), ${R.Z.srk.toFixed(3)} (Soave-Redlich-Kwong) and ${R.Z.pr.toFixed(3)} (Peng-Robinson): the gas is supercritical, about ${R.rho.pr.toFixed(0)} kg/m³, yet within 2 % of an ideal gas.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'so2', f1); md = inject(md, 'co2', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v)));
