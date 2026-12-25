// Figures for src/blog/discoveries/ethyl-acetate-esterification-cstr-pfr-equilibrium-limit.md, made with the maths
// of the Reactor design tool (src/lib/sci/reactor.ts: the ideal CSTR, PFR and equal-tanks-in-series design
// equations for a reversible first-order rate law).
// Run: node scripts/blog-figures/ethyl-acetate-esterification-cstr-pfr-equilibrium-limit.mjs
import fs from 'node:fs';
import { cstrVolume, pfrVolume, cstrConversion, pfrConversion, seriesConversions, seriesVolume, xMax, RGAS } from '../../src/lib/sci/reactor.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ethyl-acetate-esterification-cstr-pfr-equilibrium-limit.md', import.meta.url);

// --- From the paper: Bakhtiyorov A, Elmanov A, Maksudov O, Norkobilov A (2023), Eng. Proc. 56: 236,
// doi:10.3390/ASEC2023-15913 (CC BY 4.0). Reactor volume 7.9 m3, CSTR residence time 36 min, feed 100 kmol/h of
// each of the acid and the ethanol stream (Table 1), CSTR conversion 63.6 % at 110 °C, PFR 65.9 % at about 70 °C.
const V_M3 = 7.9, TAU_H = 36 / 60, FEED_KMOL_H = 200;
const V = V_M3 * 1000, v0 = (V_M3 / TAU_H) * 1000;       // litres and litres per hour, the tool's units
const X_CSTR = 0.636, X_PFR = 0.659;

// --- The units audit: the volume, the residence time and the feed over-determine each other.
const molarVol_mL = (V_M3 / TAU_H) / FEED_KMOL_H * 1e6 / 1000;    // m3/h per kmol/h -> mL/mol
const mv20 = { HAc: 60.052 / 1.0492, EtOH: 46.068 / 0.7893 };     // mL/mol at 20 °C from standard densities
const mvMean20 = (mv20.HAc + mv20.EtOH) / 2;
const tauIfMolPerH = V_M3 / ((V_M3 / TAU_H) / 1000);               // hours, if the feed really were 100 mol/h

// --- The printed Arrhenius pair, read as a forward and a reverse rate constant.
const Kprint = (T) => (4619.43 / 3317.28) * Math.exp(-(60500 - 53740) / (RGAS * T));
const xeq2 = (K) => Math.sqrt(K) / (1 + Math.sqrt(K));   // equimolar A + B <=> C + D
const Kfrom2 = (X) => (X / (1 - X)) ** 2;
const printed = { K383: Kprint(383.15), x383: xeq2(Kprint(383.15)), K343: Kprint(343.15), x343: xeq2(Kprint(343.15)) };
const inverted = { cstr: Kfrom2(X_CSTR), pfr: Kfrom2(X_PFR), ratioNeeded: 4 / Math.exp(-6760 / (RGAS * 383.15)) };

// --- The ideal-reactor model. Ethanol is in excess in the paper's own sensitivity runs, so we lump the kinetics
// as reversible pseudo-first order in acetic acid (OUR assumption). K1st = 2 gives the same equilibrium
// conversion, 2/3, as the accepted second-order K ~ 4 for this esterification.
const K1 = 2, CA0 = 1;   // CA0 cancels for a first-order law
const rate = (k) => ({ kind: 'reversible', k, K: K1, CA0 });
const fit = (f, target) => { let lo = 1e-6, hi = 1e5; for (let i = 0; i < 400; i++) { const m = Math.sqrt(lo * hi); (f(m) < target) ? (lo = m) : (hi = m); } return Math.sqrt(lo * hi); };
const kFit = fit((k) => cstrConversion(rate(k), v0, V), X_CSTR);
const r = rate(kFit);
const out = {
  kFit, kTau: kFit * TAU_H,
  xCstr: cstrConversion(r, v0, V), xPfr: pfrConversion(r, v0, V), xEq: xMax(r),
  vPfrForCstrX: pfrVolume(r, v0, X_CSTR) / 1000, vCstrForPfrX: cstrVolume(r, v0, X_PFR) / 1000,
  series: [1, 2, 3, 4, 5].map((N) => ({ N, x: seriesConversions(r, v0, N, V / N).at(-1) })),
  vSeries3: seriesVolume(r, v0, 3, X_CSTR) / 1000,
  kForPfr: fit((k) => pfrConversion(rate(k), v0, V), X_PFR),
};

// --- Figure 1: conversion against reactor volume for the three ideal reactors.
const VV = Array.from({ length: 101 }, (_, i) => (i / 100) * 12000 + 1); // litres
const f1 = chart({
  title: 'Conversion against reactor volume, same feed',
  xLabel: 'Reactor volume (m³)', yLabel: 'Conversion of acetic acid',
  series: [
    { name: 'Plug flow', kind: 'line', x: VV.map((v) => v / 1000), y: VV.map((v) => +pfrConversion(r, v0, v).toFixed(5)) },
    { name: 'One stirred tank', kind: 'line', x: VV.map((v) => v / 1000), y: VV.map((v) => +cstrConversion(r, v0, v).toFixed(5)) },
    { name: 'Three equal tanks', kind: 'line', x: VV.map((v) => v / 1000), y: VV.map((v) => +seriesConversions(r, v0, 3, v / 3).at(-1).toFixed(5)), dash: '5 3' },
    { name: 'Paper', kind: 'dots', size: 4, colour: 'var(--ink)', x: [V_M3, V_M3], y: [X_CSTR, X_PFR] },
  ],
  xDomain: [0, 12], yDomain: [0, 0.72],
  hlines: [{ y: xMax(r), text: 'equilibrium, 0.667' }],
  vlines: [{ x: V_M3, text: '7.9 m³' }],
  desc: 'Conversion of acetic acid against reactor volume for a plug flow reactor, a single stirred tank and three equal tanks in series, all on the same feed, from the ideal design equations. The paper’s two reported conversions sit at 7.9 cubic metres, both close to the equilibrium line at 0.667.',
  height: 300,
});

// --- Figure 2: equilibrium conversion against the equilibrium constant, with the printed pair and the inverted values.
const KK = Array.from({ length: 141 }, (_, i) => 0.05 * Math.pow(10, i / 70)); // 0.05 to 5
const f2 = chart({
  title: 'What equilibrium constant fits the paper’s conversions?',
  xLabel: 'Equilibrium constant K (log scale)', yLabel: 'Equilibrium conversion, equimolar feed',
  series: [
    { name: 'Second order, A + B ⇌ C + D', kind: 'line', x: KK.map(Math.log10), y: KK.map((K) => +xeq2(K).toFixed(5)) },
    { name: 'First order, A ⇌ B', kind: 'line', x: KK.map(Math.log10), y: KK.map((K) => +xMax({ kind: 'reversible', k: 1, K, CA0: 1 }).toFixed(5)), dash: '5 3' },
    { name: 'Paper’s conversions', kind: 'dots', size: 4, colour: 'var(--ink)', x: [inverted.cstr, inverted.pfr].map(Math.log10), y: [X_CSTR, X_PFR] },
  ],
  xDomain: [Math.log10(0.05), Math.log10(5)], yDomain: [0, 0.75],
  xTicks: [0.05, 0.1, 0.2, 0.5, 1, 2, 5].map(Math.log10), xFmt: (v) => String(+Math.pow(10, v).toPrecision(2)),
  vlines: [{ x: Math.log10(printed.K383), text: 'printed pair at 110 °C', dy: 0 }],
  hlines: [{ y: printed.x383, text: '0.290' }],
  desc: 'Equilibrium conversion of an equimolar feed against the equilibrium constant, for a second-order and a first-order reversible reaction. The paper’s own conversions need K near 3 to 4, while the Arrhenius pair printed in the paper gives K = 0.167 and a ceiling of 0.290.',
  height: 300,
});

const r3 = (x) => +x.toFixed(3);
console.log(JSON.stringify({
  units: { v0_m3_h: r3(V_M3 / TAU_H), molarVol_mL: r3(molarVol_mL), mv20: { HAc: r3(mv20.HAc), EtOH: r3(mv20.EtOH), mean: r3(mvMean20) },
    expansion: r3(molarVol_mL / mvMean20), tau_if_mol_per_h_hours: r3(tauIfMolPerH) },
  printed: { K383: +printed.K383.toFixed(4), x383: r3(printed.x383), K343: +printed.K343.toFixed(4), x343: r3(printed.x343),
    dH_kJ: r3((60500 - 53740) / 1000), ratioNeededForK4: r3(inverted.ratioNeeded), ratioPrinted: r3(4619.43 / 3317.28) },
  inverted: { cstr: r3(inverted.cstr), pfr: r3(inverted.pfr), x667: r3(Kfrom2(2 / 3)) },
  model: { kFit: r3(out.kFit), kTau: r3(out.kTau), xCstr: +out.xCstr.toFixed(4), xPfr: +out.xPfr.toFixed(4), xEq: +out.xEq.toFixed(4),
    vPfrForCstrX: r3(out.vPfrForCstrX), volumeRatio: r3(V_M3 / out.vPfrForCstrX), vCstrForPfrX: r3(out.vCstrForPfrX),
    series: out.series.map((s) => ({ N: s.N, x: +s.x.toFixed(4) })), vSeries3: r3(out.vSeries3), kForPfr: r3(out.kForPfr) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'reactors', figure(f1, 'Figure 1. Conversion against volume for the three ideal reactors on the paper’s feed of 13.17 m³/h, with the rate constant fitted so that the single stirred tank reaches the paper’s 63.6 % at 7.9 m³. The paper’s two reported conversions are the dark points. Both sit within a few per cent of the equilibrium ceiling.'));
  md = inject(md, 'keq', figure(f2, 'Figure 2. Equilibrium conversion of an equimolar feed against the equilibrium constant. The paper’s own conversions of 63.6 % and 65.9 % need K of about 3.1 and 3.7; the Arrhenius pair printed in its Equations 2 and 3 gives K = 0.167 at 110 °C, whose ceiling is 29.0 %.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
