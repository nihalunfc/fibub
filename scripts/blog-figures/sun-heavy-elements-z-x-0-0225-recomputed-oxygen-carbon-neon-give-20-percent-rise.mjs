// Figures for src/blog/discoveries/sun-heavy-elements-z-x-0-0225-recomputed-oxygen-carbon-neon-give-20-percent-rise.md,
// made with the maths of the Stellar ionisation tool (src/lib/sci/stellar-ionisation.ts).
// Run: node scripts/blog-figures/sun-heavy-elements-z-x-0-0225-recomputed-oxygen-carbon-neon-give-20-percent-rise.mjs
import fs from 'node:fs';
import { stages, solvePe, abundances, electronsPerAtom, ELEMENTS } from '../../src/lib/sci/stellar-ionisation.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sun-heavy-elements-z-x-0-0225-recomputed-oxygen-carbon-neon-give-20-percent-rise.md', import.meta.url);

// "Paper" = Magg et al. (2022), A&A 661, A140, doi:10.1051/0004-6361/202142971 (CC BY 4.0): Z/X = 0.0225 and its
// headline abundances (log eps, H = 12). "A21" = Asplund, Amarsi and Grevesse (2021), A&A 653, A141 (CC BY 4.0):
// Z/X = 0.0187; the same values the Stellar ionisation tool already uses, plus Ne, Ar and Ni, which the tool does not list.
export const PAPER = { ZX: 0.0225, C: 8.56, N: 7.98, O: 8.77, Ne: 8.15, Mg: 7.55, Si: 7.59, Fe: 7.51 };
const ZX21 = 0.0187;
const extra = { Ne: 8.06, Ar: 6.38, Ni: 6.20 }; // A21 values for elements outside the tool
// Standard atomic weights (IUPAC, abridged).
const M = { H: 1.008, He: 4.0026, C: 12.011, N: 14.007, O: 15.999, Ne: 20.180, Na: 22.990, Mg: 24.305, Al: 26.982, Si: 28.085, S: 32.06, Ar: 39.948, K: 39.098, Ca: 40.078, Ti: 47.867, Cr: 51.996, Fe: 55.845, Ni: 58.693, Sr: 87.62, Ba: 137.33 };

const A21 = { ...Object.fromEntries(Object.entries(ELEMENTS).filter(([e]) => e !== 'H' && e !== 'He').map(([e, v]) => [e, v.eps])), ...extra };
const { ZX: _zx, ...heads } = PAPER;
const M22 = { ...A21, ...heads };
const massPerH = (scale, e) => 10 ** (scale[e] - 12) * M[e] / M.H;
const zx = (scale) => Object.keys(scale).reduce((s, e) => s + massPerH(scale, e), 0);
export const R = { zx21: zx(A21), zx22: zx(M22) };
R.ratio = R.zx22 / R.zx21; R.ratioPaper = PAPER.ZX / ZX21;
R.err21 = R.zx21 / ZX21 - 1; R.err22 = R.zx22 / PAPER.ZX - 1;
const rise = R.zx22 - R.zx21;
R.parts = Object.fromEntries(['O', 'C', 'Ne', 'N', 'Fe', 'Si'].map((e) => [e, (massPerH(M22, e) - massPerH(A21, e)) / rise]));
R.share21 = Object.fromEntries(['O', 'C', 'Ne', 'Fe', 'N', 'Si', 'Mg'].map((e) => [e, massPerH(A21, e) / R.zx21]));
// Hydrogen mass fraction X and metal fraction Z for a helium share: Y is not in the paper's abstract, so we use
// the 2021 paper's present-day helium mass fraction, Y = 0.2423, for both scales (our assumption for the 2022 scale).
const Y = 0.2423; R.Z21 = R.zx21 * (1 - Y) / (1 + R.zx21); R.Z22 = R.zx22 * (1 - Y) / (1 + R.zx22);

// Electron donors at the tool's Sun preset (5770 K, log Pe = 1.3), with the tool's own (A21) abundances.
const Pe0 = 10 ** 1.3, ab = abundances(0); let tot = 0; const don = {};
for (const e of Object.keys(ab)) { don[e] = ab[e] * electronsPerAtom(stages(e, 5770, Pe0)); tot += don[e]; }
R.donors = Object.fromEntries(Object.entries(don).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([e, v]) => [e, v / tot]));
// Electron pressure at a total gas pressure of 1e5 dyn/cm2 (our round value), tool mix vs the paper's headline values.
const PG = 1e5, Ts = []; for (let T = 4000; T <= 7000; T += 100) Ts.push(T);
const withPaper = (f) => { const save = {}; for (const e of ['C', 'N', 'O', 'Mg', 'Si', 'Fe']) { save[e] = ELEMENTS[e].eps; ELEMENTS[e].eps = PAPER[e]; } try { return f(); } finally { for (const e in save) ELEMENTS[e].eps = save[e]; } };
const dPe = Ts.map((T) => 100 * (withPaper(() => solvePe(T, PG)) / solvePe(T, PG) - 1));
const dPeCNO = Ts.map((T) => { const save = {}; for (const e of ['C', 'N', 'O']) { save[e] = ELEMENTS[e].eps; ELEMENTS[e].eps = PAPER[e]; } const v = solvePe(T, PG); for (const e in save) ELEMENTS[e].eps = save[e]; return 100 * (v / solvePe(T, PG) - 1); });
R.dPe = Object.fromEntries([4500, 5000, 5800, 6500].map((T) => [T, dPe[Ts.indexOf(T)]]));
R.dPeCNOmax = Math.max(...dPeCNO.map(Math.abs));
R.Pe5800 = [solvePe(5800, PG), withPaper(() => solvePe(5800, PG))];

// Figure 1: mass of each element per unit mass of hydrogen, both scales.
const els = ['O', 'C', 'Ne', 'Fe', 'N', 'Si', 'Mg', 'S'];
const f1 = figure(chart({
  title: 'Where the Sun\'s heavy-element mass sits', xLabel: 'Element', yLabel: 'Mass per mass of H (× 1000)',
  series: [
    { name: '2021 scale (Z/X 0.0187)', kind: 'dots', x: els.map((_, i) => i + 1), y: els.map((e) => 1000 * massPerH(A21, e)), size: 4.5 },
    { name: '2022 scale (Z/X 0.0225)', kind: 'dots', x: els.map((_, i) => i + 1.25), y: els.map((e) => 1000 * massPerH(M22, e)), size: 4.5 },
  ],
  xDomain: [0.5, els.length + 0.75], yDomain: [0, 10], xTicks: els.map((_, i) => i + 1), xFmt: (t) => els[t - 1] ?? '',
  desc: 'Oxygen, carbon and neon carry most of the heavy-element mass, and most of the rise from 0.0187 to 0.0225.',
}), 'Figure 1. Each element\'s mass per unit mass of hydrogen, from log ε and atomic weights, on the 2021 scale and with the 2022 paper\'s headline values. The sums over all elements give Z/X: our totals are 0.01863 and 0.02239, against the published 0.0187 and 0.0225.');

// Figure 2: change in the photosphere's electron pressure.
const f2 = figure(chart({
  title: 'The new mix barely moves the free electrons', xLabel: 'Temperature (K)', yLabel: 'Change in P_e (%)',
  series: [
    { name: 'All six revised elements', x: Ts, y: dPe },
    { name: 'C, N and O only', x: Ts, y: dPeCNO, dash: '5 4' },
  ],
  xDomain: [4000, 7000], xFmt: (t) => t.toLocaleString('en-GB'), yDomain: [0, 8],
  desc: 'With the 2022 values the electron pressure rises by a few per cent at most, although Z/X rises by 20 %.',
}), 'Figure 2. Change in electron pressure at a total gas pressure of 10⁵ dyn/cm² (our round value) when the Stellar ionisation tool\'s solar mix takes the 2022 values for C, N, O, Mg, Si and Fe. Carbon, nitrogen and oxygen alone change almost nothing: they are hard to ionise, so the free electrons come from magnesium, iron, silicon and hydrogen.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'mass', f1); md = inject(md, 'electrons', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, null, 1));
