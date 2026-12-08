// Figures for src/blog/discoveries/st40-x2-ecrh-cutoff-density-104-and-137-ghz.md
// Maths: src/lib/sci/plasma-waves.ts (the Plasma waves tool). Every frequency is read off the tool's own
// cold-plasma dielectric tensor, not from a textbook formula typed in by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/plasma-waves.ts';
import { chart, figure, inject } from './svg.mjs';

const FILE = new URL('../../src/blog/discoveries/st40-x2-ecrh-cutoff-density-104-and-137-ghz.md', import.meta.url);
const TWOPI = 2 * Math.PI, GHZ = 1e9;
const DEUT = [{ A: 2, Z: 1, frac: 1 }];                 // ST40 runs deuterium; the ion mass barely matters above 100 GHz
const plasma = (ne, TeEV = 1000) => P.makePlasma(ne, DEUT, TeEV, TeEV);
const fce = (B) => Math.abs(P.omegaC(plasma(1e19)[0], B)) / TWOPI;
const named = (sp, B, re) => P.characteristics(sp, B).filter((c) => re.test(c.name)).map((c) => c.w / TWOPI);

console.log('f_ce per tesla =', (fce(1) / GHZ).toFixed(5), 'GHz/T;  omega_ce per tesla =', (fce(1) * TWOPI).toExponential(5), 'rad/s/T');
for (const f of [104, 137]) {
  const B = (f * GHZ) / 2 / fce(1);
  console.log(`X2 at ${f} GHz needs B = ${B.toFixed(4)} T, i.e. R = ${((0.40 * 1.8) / B * 100).toFixed(2)} cm when B = 1.8 T at R = 40 cm`);
}

// ---- Figure 1: cutoffs and resonances against density, at the 104 GHz second-harmonic layer ----
const B104 = (104 * GHZ) / 2 / fce(1);
const nes = [];
for (let i = 0; i <= 60; i++) nes.push(1e19 + (i * (2.0e20 - 1e19)) / 60);
const rows = nes.map((ne) => { const sp = plasma(ne); return { ne, R: named(sp, B104, /^R cutoff$/)[0], UH: named(sp, B104, /upper hybrid/)[0], P0: named(sp, B104, /plasma frequency/)[0] }; });
// the cutoff density: where the R cutoff passes 104 GHz
let lo = 1e19, hi = 2e20;
for (let k = 0; k < 60; k++) { const m = 0.5 * (lo + hi); if (named(plasma(m), B104, /^R cutoff$/)[0] < 104 * GHZ) lo = m; else hi = m; }
const nCut = 0.5 * (lo + hi);
console.log('104 GHz R-cutoff density at its own resonance layer:', nCut.toExponential(4), 'm^-3');
const neO = (104 * GHZ) ** 2 * TWOPI * TWOPI * P.E0 * P.ME / (P.QE * P.QE);
console.log('   O-mode cutoff density at 104 GHz:', neO.toExponential(4), 'm^-3; ratio', (neO / nCut).toFixed(4));

const fig1 = figure(chart({
  title: 'Cutoffs at the 104 GHz resonance layer, against density',
  xLabel: 'Electron density (10¹⁹ m⁻³)', yLabel: 'Frequency (GHz)',
  xTicks: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20],
  yDomain: [40, 170],
  hlines: [{ y: 104, text: 'the beam, 104 GHz' }],
  vlines: [{ x: nCut / 1e19, text: 'cutoff at 6.71', left: true, dy: 30 }, { x: 7, text: 'ST40 centre, 7' }],
  series: [
    { name: 'R cutoff', x: rows.map((r) => +(r.ne / 1e19).toFixed(3)), y: rows.map((r) => +(r.R / GHZ).toFixed(3)) },
    { name: 'upper-hybrid resonance', x: rows.map((r) => +(r.ne / 1e19).toFixed(3)), y: rows.map((r) => +(r.UH / GHZ).toFixed(3)), dash: '5 4' },
    { name: 'plasma frequency', x: rows.map((r) => +(r.ne / 1e19).toFixed(3)), y: rows.map((r) => +(r.P0 / GHZ).toFixed(3)), dash: '2 3' },
  ],
  desc: 'The right-hand cutoff frequency rises with density and passes 104 GHz at 6.71 times ten to the nineteen per cubic metre, just below ST40 central density of 7.',
}), `Figure 1. The cold-plasma cutoffs and the upper-hybrid resonance at B = ${B104.toFixed(3)} T, the field where 104 GHz is exactly twice the electron cyclotron frequency, as the density rises. The 104 GHz beam meets its right-hand cutoff at ${(nCut / 1e19).toFixed(2)} × 10¹⁹ m⁻³; the paper's central density is 7 × 10¹⁹ m⁻³.`);

// ---- Figure 2: the same thing laid out across the machine ----
const Rs = [];
for (let Rm = 0.20; Rm <= 0.6001; Rm += 0.01) Rs.push(+Rm.toFixed(3));
const B = (Rm) => (1.8 * 0.40) / Rm;                      // B times R is constant: 1.8 T at R = 40 cm
const NE = 7e19;                                          // flat central density: our assumption
const rows2 = Rs.map((Rm) => { const b = B(Rm), sp = plasma(NE); return { Rm, fce: fce(b), f2: 2 * fce(b), R: named(sp, b, /^R cutoff$/)[0] }; });
const xs = Rs.map((r) => +(r * 100).toFixed(1));
const resR = (f) => (0.40 * 1.8) / ((f * GHZ) / 2 / fce(1)) * 100;
const cutR = (f) => { // where the R cutoff equals f, at the flat density
  let a = 0.20, b2 = 0.60;
  for (let k = 0; k < 60; k++) { const m = 0.5 * (a + b2); if (named(plasma(NE), B(m), /^R cutoff$/)[0] > f * GHZ) a = m; else b2 = m; }
  return 0.5 * (a + b2) * 100;
};
console.log('104 GHz at ne = 7e19: resonance at R =', resR(104).toFixed(2), 'cm, R cutoff at R =', cutR(104).toFixed(2), 'cm');
console.log('137 GHz at ne = 7e19: resonance at R =', resR(137).toFixed(2), 'cm, R cutoff at R =', cutR(137).toFixed(2), 'cm');

const fig2 = figure(chart({
  title: 'Where each beam resonates and where it is reflected',
  xLabel: 'Major radius R (cm), beam arrives from the right', yLabel: 'Frequency (GHz)',
  xTicks: [20, 25, 30, 35, 40, 45, 50, 55, 60],
  yDomain: [20, 190],
  hlines: [{ y: 104, text: '104 GHz' }, { y: 137, text: '137 GHz' }],
  series: [
    { name: '2 × f_ce', x: xs, y: rows2.map((r) => +(r.f2 / GHZ).toFixed(3)) },
    { name: 'R cutoff at 7×10¹⁹ m⁻³', x: xs, y: rows2.map((r) => +(r.R / GHZ).toFixed(3)), dash: '5 4' },
    { name: 'f_ce', x: xs, y: rows2.map((r) => +(r.fce / GHZ).toFixed(3)), dash: '2 3' },
  ],
  desc: 'Twice the cyclotron frequency and the right-hand cutoff both fall with radius. The 104 GHz line crosses the cutoff at 40.5 cm, outboard of its resonance at 38.8 cm; the 137 GHz line crosses its cutoff at 21 cm, well inboard of its resonance at 29.4 cm.',
}), `Figure 2. The same calculation across the machine, with B R held at 0.72 T m (1.8 T at R = 40 cm) and a flat density of 7 × 10¹⁹ m⁻³ (our assumption). A beam launched from the outboard side travels right to left. The 104 GHz beam meets its cutoff at R = ${cutR(104).toFixed(1)} cm **before** its resonance at ${resR(104).toFixed(1)} cm; the 137 GHz beam reaches its resonance at ${resR(137).toFixed(1)} cm with its cutoff still ${(resR(137) - cutR(137)).toFixed(1)} cm further in.`);

let md = readFileSync(FILE, 'utf8');
md = inject(md, 'cutoff', fig1);
md = inject(md, 'machine', fig2);
writeFileSync(FILE, md);
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
