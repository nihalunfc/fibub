// Figures and numbers for src/blog/discoveries/global-carbon-budget-2026-fossil-co2-falls-0-4-percent-budget-and-ppm-checked.md,
// made with the maths of the Carbon cycle sandbox (src/lib/sci/carbon-cycle.ts: start2025, budget, run, ppm, GTC_PER_PPM),
// the Molar mass calculator (src/lib/sci/chem.ts: parseFormula, molarMass) and the Uncertainty calculator
// (src/lib/sci/uncertainty.ts: propagate). Run:
//   node scripts/blog-figures/global-carbon-budget-2026-fossil-co2-falls-0-4-percent-budget-and-ppm-checked.mjs
import fs from 'node:fs';
import { start2025, budget, run, ppm, GTC_PER_PPM } from '../../src/lib/sci/carbon-cycle.ts';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { propagate } from '../../src/lib/sci/uncertainty.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/global-carbon-budget-2026-fossil-co2-falls-0-4-percent-budget-and-ppm-checked.md', import.meta.url);

// From the paper: Friedlingstein et al., Global Carbon Budget 2026, ESSD Discussions, doi:10.5194/essd-2026-895 (CC BY 4.0, preprint).
// 2025 (GtC/yr, ±1σ): EFOS 10.5 ± 0.5 (up 1.2 % on 2024), ELUC 1.2 ± 0.7, total 11.7 ± 0.9 = 42.8 ± 3.2 GtCO2,
// GATM 4.4 ± 0.2 (2.06 ± 0.1 ppm), SOCEAN 3.2 ± 0.7, SLAND 3.6 ± 0.9, BIM 0.5. CO2 425.6 ppm (2025), 427.7 (2026, +2.2),
// 54 % above 278 ppm. 2026 EFOS projected −0.40 % (−1.5 to +0.6 %).
// From the press release (ScienceDaily, 8 Dec 2026): 2026 fossil 38.2 GtCO2, land use 5.1, total 43.3 GtCO2;
// remaining 1.5 °C budget 150 GtCO2 ("under four years").
const P = { EFOS: [10.5, 0.5], ELUC: [1.2, 0.7], GATM: [4.4, 0.2], SOCEAN: [3.2, 0.7], SLAND: [3.6, 0.9] };
const R = {};
const MCO2 = molarMass(parseFormula('CO2')), MC = molarMass(parseFormula('C'));
R.ratio = MCO2 / MC;

// 1. The budget closes: imbalance = EFOS + ELUC − GATM − SOCEAN − SLAND, with its error from the five ±1σ (independent).
const inp = Object.entries(P).map(([name, [value, spread]]) => ({ name, value, spread, dist: 'normal' }));
const bim = propagate((v) => v[0] + v[1] - v[2] - v[3] - v[4], inp);
R.BIM = bim.y; R.uBIM = bim.uc; R.bimShares = bim.rows.map((r) => [r.name, +(100 * r.share).toFixed(1)]);
const tot = propagate((v) => v[0] + v[1], inp.slice(0, 2));
R.total = tot.y; R.uTotal = tot.uc; R.totalCO2 = tot.y * R.ratio; R.uTotalCO2 = tot.uc * R.ratio;
R.fossilCO2_2025 = 10.5 * R.ratio; R.fossil2026 = 10.5 * (1 - 0.004); R.fossilCO2_2026 = R.fossil2026 * R.ratio;
R.range2026 = [10.5 * (1 - 0.015) * R.ratio, 10.5 * 1.006 * R.ratio];
R.press38_2_inGtC = 38.2 / R.ratio;
// 2. Shares of the 11.7 GtC: air, ocean, land, unexplained.
R.shares = { air: 4.4 / 11.7, ocean: 3.2 / 11.7, land: 3.6 / 11.7, bim: 0.5 / 11.7 };
// 3. GtC to ppm: the sandbox's 2.12 against the paper's 2.06 ppm.
R.ppmSandbox = 4.4 / GTC_PER_PPM; R.gtcPerPpmImplied = 4.4 / 2.06;
R.above = 427.7 / 278 - 1; R.rise = 427.7 - 425.6;
// 4. The sandbox's own 2025 year with the paper's emissions (10.5 burned, 1.2 cleared): where does the carbon go?
const s = start2025(), b = budget(s, { burn: 10.5, clear: 1.2, plant: 0 });
R.sandbox = { ppm2025: ppm(s.air), air: b.air, land: b.land, sea: b.sea, airFrac: b.air / 11.7, landFrac: b.land / 11.7, seaFrac: b.sea / 11.7 };
// 5. Remaining 1.5 °C budget: years left at 43.3 GtCO2/yr held flat, and with a 0.4 %/yr fall.
R.yearsFlat = 150 / 43.3;
let cum = 0, y = 0, e = 43.3; while (cum + e < 150) { cum += e; y++; e *= 0.996; } R.yearsFall = y + (150 - cum) / e;
R.fallNeeded = (() => { let lo = 0, hi = 1; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; let c = 0, ee = 43.3; for (let i = 0; i < 400; i++) { c += ee; ee *= 1 - m; } (c > 150) ? (lo = m) : (hi = m); } return lo; })();

// Figure 1: where each year's 11.7 GtC went in 2025, paper against the sandbox, as dots on a 0-60 % axis.
const f1 = figure(chart({
  title: 'Where 2025\'s carbon went: Global Carbon Budget against the sandbox',
  xLabel: 'Sink (1 air, 2 land, 3 ocean)', yLabel: 'Share of 11.7 GtC (%)',
  series: [
    { name: 'Global Carbon Budget 2026', kind: 'dots', size: 6, colour: 'var(--c-blog)', x: [1, 2, 3], y: [100 * R.shares.air, 100 * R.shares.land, 100 * R.shares.ocean] },
    { name: 'Carbon cycle sandbox', kind: 'dots', size: 6, colour: 'var(--c-tools)', x: [1.15, 2.15, 3.15], y: [100 * R.sandbox.airFrac, 100 * R.sandbox.landFrac, 100 * R.sandbox.seaFrac] },
  ],
  xDomain: [0.5, 3.6], yDomain: [0, 60], xTicks: [1, 2, 3], xFmt: (t) => ['', 'air', 'land', 'ocean'][t],
  desc: `Paper: air ${(100 * R.shares.air).toFixed(0)} %, land ${(100 * R.shares.land).toFixed(0)} %, ocean ${(100 * R.shares.ocean).toFixed(0)} %. Sandbox: air ${(100 * R.sandbox.airFrac).toFixed(0)} %, land ${(100 * R.sandbox.landFrac).toFixed(0)} %, ocean ${(100 * R.sandbox.seaFrac).toFixed(0)} %.`,
}), `Figure 1. Shares of 2025's 11.7 GtC of emissions. Orange: the paper's growth in the air (4.4), land sink (3.6) and ocean sink (3.2); the missing ${(100 * R.shares.bim).toFixed(0)} % is the budget imbalance. Blue: the Carbon cycle sandbox's 2025 year with 10.5 GtC burned and 1.2 cleared. The teaching model keeps ${(100 * R.sandbox.airFrac).toFixed(0)} % in the air, the textbook "about half", against ${(100 * R.shares.air).toFixed(0)} % measured in 2025.`);

// Figure 2: the remaining 1.5 °C budget, used up at today's rate and with a 0.4 %/yr fall.
const ys = [], c1 = [], c2 = []; let a = 0, bb = 0, e2 = 43.3;
for (let k = 0; k <= 6; k += 0.25) { ys.push(2026 + k); c1.push(43.3 * k); }
for (let k = 0; k <= 6; k += 0.25) { const yrs = Math.floor(k); let c = 0, ee = 43.3; for (let i = 0; i < yrs; i++) { c += ee; ee *= 0.996; } c += (k - yrs) * ee; c2.push(c); }
const f2 = figure(chart({
  title: 'Total CO2 emitted from the start of 2026', xLabel: 'Year', yLabel: 'Cumulative CO2 (Gt)',
  series: [
    { name: '43.3 Gt a year, flat', colour: 'var(--c-blog)', x: ys, y: c1 },
    { name: 'falling 0.4 % a year', colour: 'var(--c-tools)', x: ys, y: c2, dash: '5 4' },
  ],
  hlines: [{ y: 150, text: '1.5 °C budget left: 150 Gt' }],
  xDomain: [2026, 2032], yDomain: [0, 260], xFmt: (t) => String(t),
  desc: `Flat: ${R.yearsFlat.toFixed(2)} years. Falling 0.4 % a year: ${R.yearsFall.toFixed(2)} years.`,
}), `Figure 2. The 150 Gt of CO2 left for a 50 % chance of 1.5 °C (from the press release) runs out after ${R.yearsFlat.toFixed(2)} years at 2026's 43.3 Gt a year, and after ${R.yearsFall.toFixed(2)} years if emissions keep falling at this year's 0.4 %. To never use it up, emissions would have to fall about ${(100 * R.fallNeeded).toFixed(0)} % every year from now.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sinks', f1); md = inject(md, 'budget', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v)));
