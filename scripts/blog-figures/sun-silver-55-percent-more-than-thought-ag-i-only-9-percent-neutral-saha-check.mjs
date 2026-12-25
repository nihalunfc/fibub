// Figures for src/blog/discoveries/sun-silver-55-percent-more-than-thought-ag-i-only-9-percent-neutral-saha-check.md,
// made with the maths of the Stellar ionisation tool (src/lib/sci/stellar-ionisation.ts) and the EM spectrum tool
// (src/lib/sci/em-spectrum.ts).
// Run: node scripts/blog-figures/sun-silver-55-percent-more-than-thought-ag-i-only-9-percent-neutral-saha-check.mjs
import fs from 'node:fs';
import { stages, solvePe, sahaRatio, ELEMENTS, TGRID } from '../../src/lib/sci/stellar-ionisation.ts';
import { photon } from '../../src/lib/sci/em-spectrum.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sun-silver-55-percent-more-than-thought-ag-i-only-9-percent-neutral-saha-check.md', import.meta.url);

// "Paper" = Caliskan et al. (2026), A&A 711, A155, doi:10.1051/0004-6361/202659578 (CC BY 4.0).
export const PAPER = {
  newAg: 1.15, newErr: 0.08,      // recommended 3D non-LTE log eps(Ag)
  oldAg: 0.96, oldErr: 0.10,      // Grevesse et al. (2015) 3D LTE value the paper compares with
  shift: 0.19,                    // dex, the paper's stated rise
  meteorite: 1.21,                // CI chondrites, Lodders (2021) on the Si = 7.51 scale, as used by the paper
  gapOld: 0.25, gapNew: 0.06,     // dex, photosphere minus meteorites, before and after
  loggf: [-0.046, -0.356],        // NIST log gf of the 328 and 338 nm lines
  W: [3.06, 2.18],                // pm, the paper's equivalent widths
  corr: 0.28,                     // dex, 3D non-LTE minus 1D LTE, line-averaged (intensity)
};
// Not from the paper: Ag I levels and the ionisation energy from the NIST Atomic Spectra Database (read 2026-12-09).
// The Stellar ionisation tool does not list silver, so we add it here for this script only, with partition functions
// summed from the first ten NIST levels (Ag I) and the ground level alone (Ag II, next level 4.86 eV up).
const KEV = 8.617333262e-5;
const AG1 = [[0, 2], [3.663988150, 2], [3.77812896, 4], [3.7495671196, 6], [4.304015538, 4], [5.27628977, 2], [5.98811517, 2], [6.01333411, 4], [6.04348192, 4], [6.04599260, 6]];
const U1 = (T) => AG1.reduce((s, [e, g]) => s + g * Math.exp(-e / (KEV * T)), 0);
// Solve the electron pressure BEFORE adding silver, so the solar mix of 17 elements is exactly the tool's.
const PG = 1e5; // dyn/cm2, a round total gas pressure for the Sun's visible layers: our assumption
const Ts = []; for (let T = 4000; T <= 7000; T += 50) Ts.push(T);
const PeOf = new Map(Ts.map((T) => [T, solvePe(T, PG)]));
const PeSun = 10 ** 1.3; // the tool's own "Sun-like G2 star" preset: 5770 K, log Pe = 1.3
ELEMENTS.Ag = { chi: [7.576234, 21.4844], eps: PAPER.newAg, U: [TGRID.map(U1), TGRID.map(() => 1), TGRID.map(() => 1)] };

const neutral = (el, T, Pe) => stages(el, T, Pe)[0];
export const R = {
  agSun: neutral('Ag', 5770, PeSun), feSun: neutral('Fe', 5770, PeSun), mgSun: neutral('Mg', 5770, PeSun),
  agPg: neutral('Ag', 5770, solvePe(5770, PG)), PePg: solvePe(5770, PG),
  ag5000: neutral('Ag', 5000, PeOf.get(5000)), ag6500: neutral('Ag', 6500, PeOf.get(6500)),
  U5770: U1(5770),
  excited: (2 * Math.exp(-3.663988150 / (KEV * 5770)) + 4 * Math.exp(-3.77812896 / (KEV * 5770))) / U1(5770),
  ratio: 10 ** PAPER.shift, ratioLo: 10 ** (PAPER.newAg - PAPER.newErr - PAPER.oldAg), ratioHi: 10 ** (PAPER.newAg + PAPER.newErr - PAPER.oldAg),
  gap: PAPER.meteorite - PAPER.newAg, gapOld: PAPER.meteorite - PAPER.oldAg,
  perH: 1 / 10 ** (PAPER.newAg - 12), perHold: 1 / 10 ** (PAPER.oldAg - 12),
  e328: photon(1239.84198e-9 / 3.77812896).eV, lam328: 1239.84198 / 3.77812896, lam338: 1239.84198 / 3.663988150,
  gfRatio: 10 ** (PAPER.loggf[0] - PAPER.loggf[1]),
  weak: 10 ** (PAPER.loggf[0] - PAPER.loggf[1]) * (3.663988150 / 3.77812896) ** 2,
  obs: PAPER.W[0] / PAPER.W[1],
  red: PAPER.W.map((w, i) => Math.log10(w * 1e-3 / [1239.84198 / 3.77812896, 1239.84198 / 3.663988150][i])),
  corrFactor: 10 ** -PAPER.corr,
  agSaha: sahaRatio('Ag', 0, 5770, PeSun),
};
R.agNeeded = R.agSun * R.corrFactor;

// Figure 1: neutral share of silver, iron and magnesium through the Sun's visible layers.
const pct = (el) => Ts.map((T) => 100 * neutral(el, T, PeOf.get(T)));
const f1 = figure(chart({
  title: 'How much silver stays neutral (Saha, solar mix)', xLabel: 'Temperature (K)', yLabel: 'Neutral atoms (%)',
  series: [
    { name: 'Silver (Ag I)', x: Ts, y: pct('Ag') },
    { name: 'Iron (Fe I)', x: Ts, y: pct('Fe') },
    { name: 'Magnesium (Mg I)', x: Ts, y: pct('Mg'), dash: '5 4' },
  ],
  xDomain: [4000, 7000], xFmt: (t) => t.toLocaleString('en-GB'), yDomain: [0, 100], vlines: [{ x: 5770, text: 'Sun, 5770 K' }],
  desc: `At the Sun's 5770 K only about ${(100 * R.agPg).toFixed(0)} % of silver atoms are neutral; the rest are ionised, like iron and magnesium.`,
}), `Figure 1. The share of each element left neutral, from the Saha equation in the Stellar ionisation tool, with the electron pressure solved from the tool's 17-element solar mix at a total gas pressure of 10⁵ dyn/cm² (our round value). Silver is added for this chart with NIST energy levels. The paper's lines come from neutral silver, the minority.`);

// Figure 2: the solar silver abundance before and after, against meteorites.
const f2 = figure(chart({
  title: 'Silver in the Sun: before, after and in meteorites', xLabel: '', yLabel: 'log ε(Ag), hydrogen = 12',
  series: [
    { name: 'Photosphere', kind: 'dots', x: [1, 2], y: [PAPER.oldAg, PAPER.newAg], errors: [PAPER.oldErr, PAPER.newErr], size: 5 },
    { name: 'CI meteorites', kind: 'dots', x: [3], y: [PAPER.meteorite], size: 5 },
  ],
  xDomain: [0.5, 3.5], yDomain: [0.8, 1.3], xTicks: [1, 2, 3], xFmt: (t) => ['', '2015 value', 'New value', 'Meteorites'][t],
  hlines: [{ y: PAPER.meteorite, text: '' }],
  desc: 'The new value, 1.15, sits 0.06 dex below the meteorites; the 2015 value sat 0.25 dex below.',
}), `Figure 2. The paper's recommended solar silver abundance (1.15 ± 0.08) against the 2015 value it replaces (0.96 ± 0.10) and the meteorite value (1.21). Each 0.1 on this scale is a factor of 1.26.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'neutral', f1); md = inject(md, 'scale', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, null, 1));
