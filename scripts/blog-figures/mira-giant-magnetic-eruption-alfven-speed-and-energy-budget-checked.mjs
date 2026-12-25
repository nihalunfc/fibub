// Figures and numbers for src/blog/discoveries/mira-giant-magnetic-eruption-alfven-speed-and-energy-budget-checked.md,
// made with the Magnetic reconnection tool's maths (src/lib/sci/magnetic-reconnection.ts: sheet, which takes its
// Alfvén speed and plasma beta from src/lib/sci/phplasma.ts). Run:
//   node scripts/blog-figures/mira-giant-magnetic-eruption-alfven-speed-and-energy-budget-checked.mjs
import fs from 'node:fs';
import { sheet } from '../../src/lib/sci/magnetic-reconnection.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mira-giant-magnetic-eruption-alfven-speed-and-energy-budget-checked.md', import.meta.url);

// From the paper: Vlemmings et al. (2026), A&A 716, A26, doi:10.1051/0004-6361/202662604 (CC BY 4.0).
// Field B >= 0.7 G (linear polarisation; circular polarisation gives 80 G, which the authors think is too high),
// mean density n(H2) > 2e9 cm^-3, launch speed ~35 km/s, escape speed 30-37 km/s, Alfvén speed >= 23 km/s,
// ejection volume ~3e41 cm^3, mass >= 1.1e-6 Msun, E_K = 1.4e40 erg, E_B > 0.6e40 erg, E_th > 1.0e40 erg,
// loop 15 x 14 au, stellar radius 15 mas ~ 1.5 au at ~100 pc, launched 1.3-2 years before the August 2025 images.
const P = { B: 0.7, n: 2e9, vLaunch: 35, vEsc: [30, 37], vA: 23, V: 3e41, M: 1.1e-6, EK: 1.4e40, EB: 0.6e40, Eth: 1.0e40, loop: 15, Rstar: 1.5 };
const AU = 1.495978707e11, MSUN = 1.98892e33, KB = 1.380649e-16, G = 6.674e-8;
// Our assumptions: gas temperature 0.2 eV (about 2300 K, near the star's 2000 K average; it only enters beta and the resistivity),
// mass per particle 2.33 u (H2 plus helium) or 2.0 u (H2 alone); the tool treats the gas as fully coupled to the field.
const Te = 0.2, run = (Bg, n, A, Lau) => sheet({ B: Bg * 1e-4, n: n * 1e6, Te, Ti: Te, L: Lau * AU, A });

const R = {};
R.vA233 = run(P.B, P.n, 2.33, P.Rstar).vA / 1e3;
R.vA2 = run(P.B, P.n, 2.0, P.Rstar).vA / 1e3;
R.vA80 = run(80, P.n, 2.33, P.Rstar).vA / 1e3;
R.beta = run(P.B, P.n, 2.33, P.Rstar).pl.beta;
R.Bfor35 = P.B * 35 / R.vA233; // vA scales as B
R.tauLoopYr = run(P.B, P.n, 2.33, P.loop).tauA / 3.15576e7; // Alfvén crossing of the loop
R.tauStarDays = run(P.B, P.n, 2.33, P.Rstar).tauA / 86400;
// Energies, CGS
R.EB = (P.B * P.B) / (8 * Math.PI) * P.V;
R.EK = 0.5 * P.M * MSUN * (P.vLaunch * 1e5) ** 2;
// The paper's thermal energy belongs to the June 2023 sub-mm hot spot, not the ejection: n ~ 1e12 cm^-3, T > 4200 K,
// a spot under 1.9 x 0.7 au with a vertical scale of ~0.8 au. A box of those sides (our reading) gives:
R.EthBox = 1.5 * 1e12 * (1.9 * 0.7 * 0.8 * (AU * 100) ** 3) * KB * 4200;
R.Mgas233 = P.n * P.V * 2.33 * 1.6605e-24 / MSUN;
R.Mgas2 = P.n * P.V * 2.0 * 1.6605e-24 / MSUN;
R.EB80 = (80 * 80) / (8 * Math.PI) * P.V;
// Escape speed sqrt(2GM/r) for a 1.2 Msun star (our assumption) at 1 and 1.5 stellar radii
R.vesc1 = Math.sqrt(2 * G * 1.2 * MSUN / (P.Rstar * AU * 100)) / 1e5;
R.vesc15 = Math.sqrt(2 * G * 1.2 * MSUN / (1.5 * P.Rstar * AU * 100)) / 1e5;

// Figure 1: Alfvén speed against field strength
const lb = [], v1 = [], v2 = [];
for (let i = 0; i <= 60; i++) { const lg = -1 + i * 3 / 60, B = 10 ** lg; lb.push(lg); v1.push(Math.log10(run(B, 2e9, 2.33, 1.5).vA / 1e3)); v2.push(Math.log10(run(B, 1e10, 2.33, 1.5).vA / 1e3)); }
const pow = (v) => { const p = Math.round(v); return Math.abs(v - p) < 1e-9 ? (p >= 0 ? String(10 ** p) : (10 ** p).toFixed(-p)) : ''; };
const f1 = figure(chart({
  title: 'Alfvén speed in the erupting gas around Mira', xLabel: 'Magnetic field B (gauss)', yLabel: 'Alfvén speed (km/s)',
  series: [
    { name: 'n(H₂) = 2 × 10⁹ cm⁻³', colour: 'var(--c-blog)', x: lb, y: v1 },
    { name: 'n(H₂) = 10¹⁰ cm⁻³', colour: 'var(--c-tools)', x: lb, y: v2, dash: '5 4' },
    { name: 'The paper’s two field values', kind: 'dots', size: 5, colour: 'var(--ink)', x: [Math.log10(0.7), Math.log10(80)], y: [Math.log10(R.vA233), Math.log10(R.vA80)], noLegend: true },
  ],
  xDomain: [-1, 2], yDomain: [0, 4], xTicks: [-1, 0, 1, 2], yTicks: [0, 1, 2, 3, 4], xFmt: pow, yFmt: pow,
  hlines: [{ y: Math.log10(35), text: 'launch speed 35 km/s' }], vlines: [{ x: Math.log10(0.7), text: '0.7 G' }, { x: Math.log10(80), text: '80 G' }],
  desc: `At 0.7 G and 2e9 cm^-3 the Alfvén speed is ${R.vA233.toFixed(1)} km/s; at 80 G it is ${R.vA80.toFixed(0)} km/s.`,
}), `Figure 1. The Magnetic reconnection tool's Alfvén speed, B/√(μ₀ρ), for the paper's mean density and five times more (2.33 u per particle, our assumption). The 0.7 G lower limit gives about ${R.vA233.toFixed(0)} km/s, close to the 35 km/s launch speed; the 80 G reading would give ${R.vA80.toFixed(0)} km/s, far faster than anything seen moving.`);

// Figure 2: energy budget, paper against recomputed
const E = [['Kinetic', P.EK, R.EK], ['Magnetic (0.7 G)', P.EB, R.EB]];
const f2 = figure(chart({
  title: 'Energy of the ejection (units of 10⁴⁰ erg)', xLabel: '1 kinetic, 2 magnetic', yLabel: 'Energy (10⁴⁰ erg)',
  series: [
    { name: 'Paper', kind: 'dots', size: 6, colour: 'var(--c-blog)', x: [0.9, 1.9], y: E.map((e) => e[1] / 1e40) },
    { name: 'Recomputed', kind: 'dots', size: 6, colour: 'var(--c-tools)', x: [1.1, 2.1], y: E.map((e) => e[2] / 1e40) },
  ],
  xDomain: [0.4, 2.6], yDomain: [0, 2], xTicks: [1, 2], xFmt: (v) => String(v),
  desc: E.map((e) => `${e[0]}: paper ${e[1].toExponential(1)}, recomputed ${e[2].toExponential(2)} erg`).join('; '),
}), `Figure 2. The paper's kinetic energy and its lower limit on the magnetic energy, against our recomputation from its own mass, speed, field and volume: ½Mv² gives ${(R.EK / 1e40).toFixed(2)} and B²V/8π gives ${(R.EB / 1e40).toFixed(2)} × 10⁴⁰ erg. The two are the same size, which is the paper's case that the field can drive the eruption.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'alfven', f1); md = inject(md, 'energy', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
