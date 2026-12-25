// Figures for src/blog/discoveries/well-test-printed-permeability-triple-recovers-net-thickness-oil-viscosity.md,
// made with the maths of the Pressure buildup analyser (src/lib/sci/eng-welltest.ts: pScale, lineSource,
// buildupPressure, bourdet, autoRange, analyse).
// Run: node scripts/blog-figures/well-test-printed-permeability-triple-recovers-net-thickness-oil-viscosity.mjs
import fs from 'node:fs';
import * as W from '../../src/lib/sci/eng-welltest.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/well-test-printed-permeability-triple-recovers-net-thickness-oil-viscosity.md', import.meta.url);

// Unit constants (defining values).
const FT = 3.280839895;           // ft per m
const BBL = 0.158987294928;       // m3 per barrel
const PSI = 145.0377377;          // psi per MPa
const UM2 = 1 / 0.9869233 * 1000; // mD per um2 (1 darcy = 0.9869233 um2)

// --- The three numbers the paper prints for well No. 32 (Satayeva et al. 2024, E3S 474, 01015) ---
const K_UM2 = 0.004;   // permeability, um2
const KH_UM2M = 0.056; // "conductivity coefficient" kh, um2 m
const MOB = 0.055;     // "hydraulic conductivity coefficient" kh/mu, um2 m per mPa s (printed as MPa s)
const S_LO = -0.92, S_HI = 18.4; // printed skin range
const PI_LO = 2, PI_HI = 4, PI_DESIGN = 9; // printed productivity index, m3/(day MPa)

// --- What the triple recovers, with no assumptions ---
const H_M = KH_UM2M / K_UM2;         // net thickness, m
const MU = KH_UM2M / MOB;            // viscosity, mPa s = cP
const K_MD = K_UM2 * UM2;            // permeability, mD
const KH_MDFT = KH_UM2M * UM2 * FT;  // kh, mD ft

// Reservoir record in the tool's own oilfield units. phi and ct are OUR assumptions (not printed);
// rw = 0.1 m is also ours. B = 1 rb/STB, so every rate below is a reservoir volume.
const RES = { q: 0, B: 1, mu: MU, h: H_M * FT, phi: 0.1, ct: 1.5e-5, rw: 0.1 * FT };
const RW_M = 0.1, RE_M = 250; // drainage radius, our assumption

// Productivity index from the tool's own pressure scale: PI = q / dp with
// dp = pScale(q = 1) * (ln(re/rw) + s), i.e. 141.2 B mu / kh per unit rate.
const SI = BBL * PSI; // rb/(d psi) -> m3/(day MPa) = 23.05916
const piOf = (re, s) => (1 / (W.pScale({ ...RES, q: 1 }, K_MD) * (Math.log(re / RW_M) + s))) * SI;
const skinFor = (re, pi) => 1 / ((pi / SI) * W.pScale({ ...RES, q: 1 }, K_MD)) - Math.log(re / RW_M);

const skins = Array.from({ length: 121 }, (_, i) => S_LO + (i * (S_HI - S_LO)) / 120);
const fig1 = chart({
  title: 'Productivity index against skin, from the paper’s own k, kh and mobility',
  xLabel: 'Skin factor s', yLabel: 'PI (m³ per day per MPa)',
  xDomain: [S_LO, S_HI], yDomain: [0, 9.6],
  bands: [{ x0: skinFor(RE_M, PI_HI), x1: skinFor(RE_M, PI_LO), text: 'measured PI 2 to 4' }],
  hlines: [{ y: PI_DESIGN, text: 'design PI 9' }],
  series: [
    { name: 'drainage radius 250 m', x: skins, y: skins.map((s) => piOf(RE_M, s)) },
    { name: '100 m', x: skins, y: skins.map((s) => piOf(100, s)), dash: '5 4' },
    { name: '1000 m', x: skins, y: skins.map((s) => piOf(1000, s)), dash: '2 3' },
  ],
  desc: 'The productivity index falls as the skin factor rises. Over the paper’s printed skin range of minus 0.92 to 18.4 it runs from about 4.3 down to about 1.1 cubic metres per day per megapascal, which covers the measured 2 to 4; the design value of 9 lies above the whole curve.',
});

// --- A buildup on this reservoir, built with the tool's own line-source solution ---
const Q_M3 = 25;                       // reservoir m3/day (our choice, to keep the drawdown sensible)
const RR = { ...RES, q: Q_M3 / BBL };
const TP = 2000;                       // producing hours before shut-in (our assumption)
const PI_PSI = 55.6 * PSI;             // the paper's initial reservoir pressure, 55.6 MPa
const DTS = Array.from({ length: 25 }, (_, i) => +(0.01 * Math.pow(10, (i * 4) / 24)).toPrecision(4));
const runs = [S_LO, 0, S_HI].map((s) => {
  const p = DTS.map((t) => W.buildupPressure(RR, K_MD, s, PI_PSI, TP, t));
  const pwf = W.buildupPressure(RR, K_MD, s, PI_PSI, TP, 0);
  const der = W.bourdet(DTS, DTS.map((t, i) => p[i] - pwf), TP, 0.2);
  const ar = W.autoRange(DTS, der);
  const a = W.analyse(DTS, p, pwf, TP, RR, ar.i0, ar.i1, 'horner');
  return { s, p, pwf, ar, a, drawdown: (PI_PSI - pwf) / PSI };
});
const hx = DTS.map((t) => Math.log10(W.hornerRatio(TP, t)));
const fig2 = chart({
  title: 'Simulated Horner plot: the same rock, three skins',
  xLabel: 'log₁₀ of the Horner ratio (tₚ + Δt) / Δt', yLabel: 'Shut-in pressure (psia)',
  series: runs.flatMap((rn, i) => [
    { name: `s = ${rn.s}`, x: hx, y: rn.p, kind: 'dots', size: 1.8, colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] },
    { x: [hx[rn.ar.i1], hx[rn.ar.i0]], y: [rn.a.line.intercept + rn.a.line.slope * hx[rn.ar.i1], rn.a.line.intercept + rn.a.line.slope * hx[rn.ar.i0]], noLegend: true, colour: 'var(--muted)', dash: '4 3' },
  ]),
  desc: 'Three simulated buildups for the same rock with skins of minus 0.92, zero and 18.4. The three curves are parallel: the straight-line slope, and so the permeability the tool reports, does not change with skin, only the pressure level does.',
});

// --- How much the unstated drainage radius matters ---
const res_m = Array.from({ length: 61 }, (_, i) => 30 * Math.pow(1000 / 30, i / 60));
const fig3 = chart({
  title: 'The skin each printed productivity index implies, against drainage radius',
  xLabel: 'Drainage radius (m, log scale)', yLabel: 'Implied skin factor s',
  xDomain: [Math.log10(30), 3], xTicks: [Math.log10(30), Math.log10(50), 2, Math.log10(300), Math.log10(500), 3],
  xFmt: (v) => String(Math.round(Math.pow(10, v))),
  hlines: [{ y: S_HI, text: 'printed maximum 18.4' }, { y: S_LO, text: 'printed minimum −0.92' }],
  series: [
    { name: 'PI = 2', x: res_m.map(Math.log10), y: res_m.map((re) => skinFor(re, 2)) },
    { name: 'PI = 4', x: res_m.map(Math.log10), y: res_m.map((re) => skinFor(re, 4)), dash: '5 4' },
    { name: 'PI = 9 (design)', x: res_m.map(Math.log10), y: res_m.map((re) => skinFor(re, 9)), dash: '2 3' },
  ],
  desc: 'The skin implied by each productivity index changes only slowly with the assumed drainage radius, because the radius enters through a logarithm. Over radii from 30 to 1000 m the design productivity index of 9 always needs a negative skin, while the measured 2 to 4 needs a skin between about minus 1 and plus 8.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pi-skin', figure(fig1, 'Figure 1. The productivity index the paper’s own printed permeability, conductivity and mobility imply, as a function of skin, for three drainage radii. The shaded band is the skin range that reproduces the measured 2 to 4 m³ per day per MPa at a 250 m drainage radius; the design value of 9 sits above every curve.'));
md = inject(md, 'horner', figure(fig2, 'Figure 2. Three buildups simulated with the tool’s own line-source solution for the recovered rock (4.05 mD over 14.0 m at 1.018 cP), at the paper’s lowest skin, at zero, and at its highest. The dashed segments are the straight lines the tool picked by itself. The slope is the same in all three, which is why the skin has to be found from the line’s position, not its steepness.'));
md = inject(md, 'skin-re', figure(fig3, 'Figure 3. How much the unstated drainage radius matters. The implied skin moves by about 3 across a thirtyfold change in radius, so the comparison between the measured and the design productivity index survives not knowing it.'));
fs.writeFileSync(ART, md);

// Numbers quoted in the article.
console.log('h =', H_M, 'm; mu =', MU.toFixed(5), 'cP; k =', K_MD.toFixed(4), 'mD; kh =', KH_MDFT.toFixed(3), 'mD ft');
console.log('SI factor', SI.toFixed(5), 'pScale(q=1)', W.pScale({ ...RES, q: 1 }, K_MD).toFixed(6));
for (const s of [S_LO, 0, 3, S_HI]) console.log('  s =', s, '-> PI =', piOf(RE_M, s).toFixed(3));
for (const pi of [PI_LO, 3, PI_HI, PI_DESIGN]) console.log('  PI =', pi, '-> s =', skinFor(RE_M, pi).toFixed(3), '(30 m:', skinFor(30, pi).toFixed(3), ', 1000 m:', skinFor(1000, pi).toFixed(3), ')');
for (const rn of runs) console.log('  buildup s =', rn.s, 'line', DTS[rn.ar.i0], 'to', DTS[rn.ar.i1], 'h; m =', rn.a.m.toFixed(3), 'psi/cycle; k =', rn.a.k.toFixed(4), 'mD; s =', rn.a.s.toFixed(4), '; p* =', rn.a.pStar.toFixed(1), '; FE =', rn.a.flowEff.toFixed(4), '; dpSkin =', rn.a.dpSkin.toFixed(1), 'psi; ri =', rn.a.ri.toFixed(0), 'ft; drawdown =', rn.drawdown.toFixed(2), 'MPa');
console.log('  theoretical m = 162.6 q B mu / kh =', (162.6 * RR.q * RR.B * MU / KH_MDFT).toFixed(3));
console.log('gradients: 55.6 MPa at 4830.5 m =', (55.6e3 / 4830.5).toFixed(3), 'kPa/m ->', (55.6e6 / (4830.5 * 9.80665)).toFixed(0), 'kg/m3; 38 MPa ->', (38e3 / 4830.5).toFixed(3), 'kPa/m,', (38e6 / (4830.5 * 9.80665)).toFixed(0), 'kg/m3');
console.log('drawdown pairs: 37.5 - 25 =', 37.5 - 25, '; 29.7 - 11 =', +(29.7 - 11).toFixed(1));
console.log('rate at 18.7 MPa drawdown, s = 18.4:', (piOf(RE_M, S_HI) * 18.7).toFixed(1), 'm3/day; at s = 0:', (piOf(RE_M, 0) * 18.7).toFixed(1));
