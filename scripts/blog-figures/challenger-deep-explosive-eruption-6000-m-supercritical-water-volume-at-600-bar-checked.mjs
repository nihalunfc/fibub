// Figures and numbers for src/blog/discoveries/challenger-deep-explosive-eruption-6000-m-supercritical-water-volume-at-600-bar-checked.md,
// made with the maths of the Real gas calculator (src/lib/sci/phrealgas.ts: solveTP, GASES), Liquid pressure
// (src/lib/sci/j3-liquid.ts: gauge, ATM, LIQUIDS) and the Slope calculator (src/lib/everyday/slope-calculator.ts: slope). Run:
//   node scripts/blog-figures/challenger-deep-explosive-eruption-6000-m-supercritical-water-volume-at-600-bar-checked.mjs
import fs from 'node:fs';
import { GASES, solveTP } from '../../src/lib/sci/phrealgas.ts';
import { gauge, ATM, LIQUIDS } from '../../src/lib/sci/j3-liquid.ts';
import { slope } from '../../src/lib/everyday/slope-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/challenger-deep-explosive-eruption-6000-m-supercritical-water-volume-at-600-bar-checked.md', import.meta.url);

// From the paper: Stern et al. (2026), Front. Earth Sci. 14, doi:10.3389/feart.2026.1929806 (CC BY 4.0), Discussion and Table of dives.
// Critical points: H2O 218 bar (~2,200 m), CO2 73.8 bar (~730 m). Explosive volcanism at > 600 bar; pyroclastics from > 6,000 m.
// "Specific volume of supercritical water at 0.6 kbar and 600 C is ~0.87 L/mol"; steam at 100 C and 1 bar ~30.6 L/mol; ~3 %.
// Dives (start and end depth m, traverse m, stated average slope deg): J2-1671 2867-2148, 3300, 12.3; J2-1674 6500-6066, 1250, ~18;
// J2-1675 6329-5999, 640, 27; J2-1676 6398-5958, 2000, 12; J2-1677 5760-5432, 1030, ~18; J2-1679 4079-3673, 600, 35.
// Brucite chimney grew ~140 cm in 8 years (~18 cm/yr).
const DIVES = [['J2-1671 (Seamount X)', 2867, 2148, 3300, 12.3], ['J2-1674 (west)', 6500, 6066, 1250, 18], ['J2-1675 (west)', 6329, 5999, 640, 27],
  ['J2-1676 (west)', 6398, 5958, 2000, 12], ['J2-1677 (east)', 5760, 5432, 1030, 18], ['J2-1679 (east)', 4079, 3673, 600, 35]];
const sea = LIQUIDS.find((l) => l.id === 'sea').rho; // 1030 kg/m³ in the Liquid pressure tool (g = 9.8)
const bar = (d) => (gauge(sea, d) + ATM) / 1e5;
const depthFor = (Pbar) => (Pbar * 1e5 - ATM) / (sea * 9.8);
const W = GASES.find((g) => g.id === 'h2o');
const V = (eos, Tc, Pbar) => solveTP(eos, W, Tc + 273.15, Pbar * 1e5).V * 1e3; // L/mol
const R = {};

// 1. Depth and pressure.
R.depthCritH2O = depthFor(218); R.depthCritH2O_2206 = depthFor(220.6); R.depthCritCO2 = depthFor(73.8); R.depth600 = depthFor(600);
R.P = [5958, 6000, 6148, 6500, 10935].map((d) => [d, bar(d)]);
// 2. Molar volume of water at 600 C: at 600 bar, at 80 bar, and steam at 100 C and 1 bar.
R.v600 = Object.fromEntries(['ideal', 'vdw', 'srk', 'pr'].map((e) => [e, V(e, 600, 600)]));
R.v80 = Object.fromEntries(['ideal', 'vdw', 'srk', 'pr'].map((e) => [e, V(e, 600, 80)]));
R.steam = { ideal: V('ideal', 100, 1), vdw: V('vdw', 100, 1) };
R.ratioPaper = 0.87 / 30.6; R.ratioPR = R.v600.pr / R.steam.ideal; R.ratioIdeal = R.v600.ideal / R.steam.ideal;
// Pressure at which Peng-Robinson gives 0.87 L/mol at 600 C (bisection on pressure).
let lo = 10, hi = 600; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (V('pr', 600, m) > 0.87) lo = m; else hi = m; } R.P087 = (lo + hi) / 2;
R.Z600 = solveTP('pr', W, 873.15, 600e5).Z; R.rho600 = 18.02 / R.v600.pr; // g/L = kg/m³
// 3. Dive slopes with the Slope calculator: angle of the straight line from start to end (horizontal traverse, our assumption).
R.dives = DIVES.map(([n, a, b, t, s]) => ({ n, drop: a - b, angle: slope(0, 0, t, a - b).angle, stated: s }));
R.chimney = 140 / 8;

// Figure 1: pressure against depth with the two critical points.
const ds = [], ps = []; for (let d = 0; d <= 7000; d += 100) { ds.push(d); ps.push(bar(d)); }
const f1 = figure(chart({
  title: 'Water pressure against depth in the sea', xLabel: 'Depth below sea level (m)', yLabel: 'Pressure (bar)',
  series: [{ name: 'P = 1 atm + ρgh, ρ = 1030 kg/m³', colour: 'var(--c-blog)', x: ds, y: ps }],
  bands: [{ x0: 5958, x1: 6500, text: 'west dives' }],
  hlines: [{ y: 218, text: 'water critical point 218 bar' }, { y: 73.8, text: 'CO₂ critical 73.8 bar' }],
  xDomain: [0, 7000], yDomain: [0, 750], xTicks: [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000], xFmt: (v) => v.toLocaleString('en'),
  desc: `Pressure reaches 218 bar at ${R.depthCritH2O.toFixed(0)} m and ${bar(6000).toFixed(0)} bar at 6,000 m.`,
}), `Figure 1. Hydrostatic pressure from the Liquid pressure tool's formula with its sea-water density (1,030 kg/m³) and g = 9.8 m/s². Water's critical pressure (218 bar in the paper) is passed at about ${(Math.round(R.depthCritH2O / 10) * 10).toLocaleString('en')} m and CO₂'s (73.8 bar) at about ${Math.round(R.depthCritCO2 / 10) * 10} m. The shaded band is where the western dives sampled (5,958 to 6,500 m): ${bar(5958).toFixed(0)} to ${bar(6500).toFixed(0)} bar, more than ${Math.floor(bar(5958) / 218 * 10) / 10} times water's critical pressure.`);

// Figure 2: molar volume of water at 600 C against pressure (log scale).
const pp = [], vi = [], vp = [], vs = []; for (let p = 20; p <= 700; p += 10) { pp.push(p); vi.push(Math.log10(V('ideal', 600, p))); vp.push(Math.log10(V('pr', 600, p))); vs.push(Math.log10(V('srk', 600, p))); }
const f2 = figure(chart({
  title: 'Molar volume of water at 600 °C against pressure', xLabel: 'Pressure (bar)', yLabel: 'Molar volume (L/mol, log scale)',
  series: [
    { name: 'Ideal gas', colour: 'var(--muted)', x: pp, y: vi, dash: '5 4' },
    { name: 'Peng-Robinson', colour: 'var(--c-blog)', x: pp, y: vp },
    { name: 'Soave-Redlich-Kwong', colour: 'var(--c-tools)', x: pp, y: vs, dash: '2 3' },
    { name: 'Paper: 0.87 L/mol at 600 bar', kind: 'dots', size: 5, colour: 'var(--ink)', x: [600], y: [Math.log10(0.87)] },
  ],
  vlines: [{ x: 600, text: '600 bar', left: true }],
  xDomain: [0, 700], yDomain: [-1.3, 0.6], yFmt: (v) => (10 ** v).toPrecision(2),
  desc: `Peng-Robinson gives ${R.v600.pr.toFixed(3)} L/mol at 600 bar and 0.87 L/mol at ${R.P087.toFixed(0)} bar.`,
}), `Figure 2. The Real gas calculator's molar volume of water at 600 °C. At 600 bar Peng-Robinson gives ${R.v600.pr.toFixed(3)} L/mol and even the ideal gas, which always overestimates the volume here, gives only ${R.v600.ideal.toFixed(3)} L/mol. The paper's 0.87 L/mol (black dot) sits about ten times above the curves; Peng-Robinson reaches 0.87 L/mol at about ${R.P087.toFixed(0)} bar.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'depth', f1); md = inject(md, 'volume', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v)));
