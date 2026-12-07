// Figures for src/blog/discoveries/fractured-granite-oil-viscosity-beggs-robinson-underprediction.md, made with the
// maths of the PVT correlations tool (src/lib/sci/eng-pvt.ts: Standing 1947 and Beggs-Robinson 1975).
// Run: node scripts/blog-figures/fractured-granite-oil-viscosity-beggs-robinson-underprediction.mjs
import fs from 'node:fs';
import { specificGravity, standingPb, standingBo, brDead, brLive } from '../../src/lib/sci/eng-pvt.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/fractured-granite-oil-viscosity-beggs-robinson-underprediction.md', import.meta.url);

// Inputs: Nie et al. (2023), Frontiers in Energy Research 10: 1008356, doi:10.3389/fenrg.2022.1008356 (CC BY 4.0).
// Table 4, "PVT data of injecting different volumes of the associated gas (96.8 °C)", exactly as printed:
// injection (mol %), GOR (m3/m3), expansion coefficient, bubble point (MPa), surface oil density, saturated oil
// density (g/cm3), saturated oil viscosity (mPa.s).
const T4 = [
  [0, 16.0, 1.0000, 2.5, 0.8036, 0.7216, 8.8681],
  [10, 29.1, 1.0350, 4.0, 0.8039, 0.7069, 6.2536],
  [20, 43.2, 1.0800, 5.6, 0.8041, 0.6898, 4.1419],
  [30, 61.4, 1.1370, 7.3, 0.8042, 0.6695, 2.6495],
  [40, 85.6, 1.2150, 9.2, 0.8042, 0.6449, 1.5673],
  [50, 119.5, 1.3260, 11.2, 0.8042, 0.6146, 0.8636],
  [60, 170.6, 1.4950, 13.4, 0.8042, 0.5761, 0.4445],
];
const TC = 96.8, TF = TC * 9 / 5 + 32;         // the table's own temperature
const SCF = 35.3146667 / 6.2898108;             // scf/STB per m3/m3 (exact unit definitions)
const PSIA = 145.037738;                        // psia per MPa
const apiOf = (rho) => 141.5 / rho - 131.5;     // our assumption: printed surface density is the 60/60 F relative density

const rows = T4.map(([inj, gor, exp, pb, rs, rsat, mu]) => ({
  inj, gor, exp, pb, rhoS: rs, rhoB: rsat, mu,
  api: apiOf(rs), Rs: gor * SCF, pbPsia: pb * PSIA,
}));

// --- Step 1: one gas gravity that reproduces every printed expansion coefficient --------------
// The tool's oil-density mass balance, run backwards: Bo = (62.4 SGo + 0.0136 Rs gg) / (62.4 SG_saturated).
const boMass = (r, gg) => (62.4 * r.rhoS + 0.0136 * r.Rs * gg) / (62.4 * r.rhoB);
const expFrom = (gg) => rows.map((r) => boMass(r, gg) / boMass(rows[0], gg));
const bisect = (f, lo, hi, n = 200) => { for (let i = 0; i < n; i++) { const m = (lo + hi) / 2; f(m) < 0 ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
const GG = bisect((gg) => expFrom(gg).reduce((s, e, i) => s + (e - rows[i].exp), 0), 0.3, 3);
const expFit = expFrom(GG);

// --- Step 2: the gas gravity each printed bubble point implies through Standing ----------------
const ggFromPb = (r) => bisect((gg) => r.pbPsia - standingPb(r.Rs, gg, TF, r.api), 0.3, 3);
rows.forEach((r) => { r.ggPb = ggFromPb(r); });

// --- Step 3: Beggs-Robinson, forwards and inverted --------------------------------------------
const deadFor = (r) => { let a = 1e-4, b = 1e5; for (let i = 0; i < 300; i++) { const m = Math.sqrt(a * b); brLive(m, r.Rs) < r.mu ? (a = m) : (b = m); } return Math.sqrt(a * b); };
rows.forEach((r) => { r.muDead = brDead(TF, r.api); r.muBR = brLive(r.muDead, r.Rs); r.deadImplied = deadFor(r); });
const DEAD0 = rows[0].deadImplied;
const apiForDead = bisect((api) => DEAD0 - brDead(TF, api), 1, 60); // brDead falls with API, so the sign is flipped

// --- Figures ----------------------------------------------------------------------------------
const fig1 = chart({
  title: 'The gas gravity each printed bubble point implies',
  xLabel: 'Associated gas injected (mol %)',
  yLabel: 'Gas specific gravity (air = 1)',
  series: [
    { name: 'From Standing’s bubble point', kind: 'line', x: rows.map((r) => r.inj), y: rows.map((r) => +r.ggPb.toFixed(4)) },
    { name: 'From Standing’s bubble point', noLegend: true, kind: 'dots', x: rows.map((r) => r.inj), y: rows.map((r) => +r.ggPb.toFixed(4)), size: 3, colour: 'var(--c-blog)' },
    { name: 'From the densities and swelling factors', kind: 'line', x: [0, 60], y: [+GG.toFixed(4), +GG.toFixed(4)], dash: '5 4' },
  ],
  xDomain: [0, 60], yDomain: [0.75, 1.3],
  desc: `At no injection Standing's bubble point implies a gas gravity of ${rows[0].ggPb.toFixed(3)}, close to the ${GG.toFixed(4)} the densities give, but it climbs to ${rows[6].ggPb.toFixed(2)} by 60 per cent injection.`,
  height: 280,
});

const fig2 = chart({
  title: 'Measured viscosity against Beggs-Robinson',
  xLabel: 'Solution gas-oil ratio (scf/STB)',
  yLabel: 'Saturated oil viscosity (mPa·s)',
  series: [
    { name: 'Paper’s Table 4', kind: 'dots', x: rows.map((r) => +r.Rs.toFixed(1)), y: rows.map((r) => r.mu), size: 3.4 },
    { name: `Beggs-Robinson, ${rows[0].api.toFixed(1)} °API`, kind: 'line', x: rows.map((r) => +r.Rs.toFixed(1)), y: rows.map((r) => +r.muBR.toFixed(4)) },
    { name: `Beggs-Robinson, dead oil ${DEAD0.toFixed(1)} cP`, kind: 'line', x: rows.map((r) => +r.Rs.toFixed(1)), y: rows.map((r) => +brLive(DEAD0, r.Rs).toFixed(4)), colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [0, 1000], yDomain: [0, 10],
  desc: 'The printed viscosities fall twentyfold while Beggs-Robinson falls only 2.3-fold, so neither the light-oil curve nor a heavy dead oil forced through the first point follows the measurements.',
  height: 290,
});

console.log(JSON.stringify({
  TF: +TF.toFixed(2), apiRow0: +rows[0].api.toFixed(2), ggFitted: +GG.toFixed(4),
  expansion: rows.map((r, i) => ({ inj: r.inj, paper: r.exp, fit: +expFit[i].toFixed(4), diff: +(expFit[i] - r.exp).toFixed(4) })),
  boMass0: +boMass(rows[0], GG).toFixed(5),
  standingBo0: +standingBo(rows[0].Rs, GG, TF, rows[0].api).toFixed(5),
  standingRhoB0: +((62.4 * rows[0].rhoS + 0.0136 * rows[0].Rs * GG) / standingBo(rows[0].Rs, GG, TF, rows[0].api) / 62.4).toFixed(4),
  standingPb0_MPa: +(standingPb(rows[0].Rs, GG, TF, rows[0].api) / PSIA).toFixed(4),
  standingPb0_MPa_gor159: +(standingPb(15.9 * SCF, GG, TF, rows[0].api) / PSIA).toFixed(4),
  ggFromPb: rows.map((r) => ({ inj: r.inj, Rs: +r.Rs.toFixed(1), pbPsia: +r.pbPsia.toFixed(1), gg: +r.ggPb.toFixed(4) })),
  viscosity: rows.map((r) => ({ inj: r.inj, Rs: +r.Rs.toFixed(1), paper: r.mu, br: +r.muBR.toFixed(3), ratio: +(r.mu / r.muBR).toFixed(1), deadImplied: +r.deadImplied.toFixed(2) })),
  muDead0: +rows[0].muDead.toFixed(5), muBR0: +rows[0].muBR.toFixed(5), apiForDeadImplied: +apiForDead.toFixed(2),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gg', figure(fig1, `Figure 1. Inverting Standing's (1947) bubble-point correlation row by row for the gas gravity each printed bubble point would need. The dashed line is the single gravity of ${GG.toFixed(4)} that reproduces all seven expansion coefficients from the two density columns. The two routes agree for the natural fluid and part company as gas is forced in.`));
  md = inject(md, 'visc', figure(fig2, `Figure 2. Table 4's saturated oil viscosities (dots) against Beggs-Robinson (1975) for the measured ${rows[0].api.toFixed(1)} °API oil (solid) and against the same correlation with the dead-oil viscosity raised to ${DEAD0.toFixed(2)} cP so that it passes through the first measurement (dashed). Neither follows the data: the implied dead-oil viscosity is not constant.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
