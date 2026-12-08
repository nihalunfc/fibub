// Figures for src/blog/discoveries/low-ej-josephson-junction-shunt-capacitance-from-charging-energy.md,
// made with the maths of the Josephson junctions simulator (src/lib/sci/josephson-junctions.ts).
// Run: node scripts/blog-figures/low-ej-josephson-junction-shunt-capacitance-from-charging-energy.mjs
import fs from 'node:fs';
import * as J from '../../src/lib/sci/josephson-junctions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/low-ej-josephson-junction-shunt-capacitance-from-charging-energy.md', import.meta.url);

// Inputs from the paper: Lu et al. (2023), Electronics 12(2): 416, doi:10.3390/electronics12020416 (CC BY 4.0).
// EJ = 0.76 K (sample 3) and 0.43 K (sample 5); ISW = 9 nA; ICAB = 33 nA; EC = 8 mK written as (2e)^2/2Cg;
// Cg = 0.5 nF (Fig. 2 caption) and about 0.5 pF (Fig. A1 caption); zero-bias resistance about 500 MOhm; bath 20-50 mK.
const EC_PAPER_mK = 8, CG_CAPTION = 0.5e-9, CG_APPENDIX = 0.5e-12;
const ISW = 9e-9, ICAB = 33e-9, EJ_K = [0.76, 0.43], R0 = 5e8, TS = [0.02, 0.03, 0.05];

const kB = J.KB, pair = (C) => (4 * J.EC(C)) / kB; // the paper's (2e)^2 / 2C, in kelvin
const cgNeeded = (4 * J.E_CHARGE ** 2) / (2 * kB * EC_PAPER_mK * 1e-3);
const icFromEJ = (K) => (2 * J.E_CHARGE * kB * K) / J.HBAR;
const c = { Ic: ICAB, R: R0, C: CG_APPENDIX };
const iMeas = ISW / ICAB;

// Figure 1: charging energy against shunt capacitance, both conventions.
const lgC = Array.from({ length: 61 }, (_, k) => -13.4 + (k * (-8.6 - -13.4)) / 60); // log10 C/F
const fig1 = chart({
  title: 'Charging energy against shunt capacitance', xLabel: 'Shunt capacitance Cg (F)', yLabel: 'Charging energy (mK)',
  series: [
    { name: '(2e)²/2C (the paper)', kind: 'line', x: lgC, y: lgC.map((l) => +Math.log10(pair(10 ** l) * 1e3).toFixed(3)) },
    { name: 'e²/2C (fibub readout)', kind: 'line', x: lgC, y: lgC.map((l) => +Math.log10((J.EC(10 ** l) / kB) * 1e3).toFixed(3)) },
  ],
  xDomain: [-13.4, -8.6], yDomain: [-3.4, 2.4], xFmt: (v) => `1e${Math.round(v)}`, yFmt: (v) => `1e${Math.round(v)}`,
  hlines: [{ y: Math.log10(EC_PAPER_mK), text: 'paper: 8 mK' }],
  vlines: [{ x: Math.log10(CG_APPENDIX), text: '0.5 pF', dy: 30 }, { x: Math.log10(CG_CAPTION), text: '0.5 nF', left: true, dy: 44 }],
  desc: 'Charging energy against shunt capacitance on log axes, in the Cooper-pair and single-electron conventions. The paper\'s 8 mK meets the Cooper-pair curve at 0.465 pF, close to the 0.5 pF of its appendix and a thousand times away from the 0.5 nF of its Figure 2 caption.',
  height: 280,
});

// Figure 2: Kramers escape rate against bias current at three bath temperatures.
const iGrid = Array.from({ length: 81 }, (_, k) => 0.05 + (k * (0.9 - 0.05)) / 80);
const nA = iGrid.map((i) => +(i * ICAB * 1e9).toFixed(3));
const fig2 = chart({
  title: 'Thermal escape rate against bias current', xLabel: 'Bias current (nA)', yLabel: 'Escape rate (per second)',
  series: TS.map((T) => ({ name: `${Math.round(T * 1e3)} mK`, kind: 'line', x: nA, y: iGrid.map((i) => +Math.log10(Math.max(1e-30, J.escapeRate(c, i, T))).toFixed(3)) })),
  xDomain: [0, 30], yDomain: [-14, 9], yTicks: [-12, -9, -6, -3, 0, 3, 6, 9], yFmt: (v) => `1e${Math.round(v)}`,
  vlines: [{ x: ISW * 1e9, text: 'measured 9 nA', dy: 0 }, { x: 14.45, text: '1 per s', dy: 16 }],
  hlines: [{ y: 0, text: 'one per second' }],
  desc: 'Kramers escape rate out of the tilted washboard against bias current at 20, 30 and 50 mK, for Ic = 33 nA and C = 0.5 pF. At the measured switching current of 9 nA the rate is far below one per second at every bath temperature.',
  height: 280,
});

// Numbers quoted in the article.
const bias = (t) => { let lo = 1e-4, hi = 0.9999; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; J.escapeRate(c, m, 0.03) < t ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
const sd = J.switchingDistribution(c, 0.03, 1e-9, 500);
console.log(JSON.stringify({
  cgNeeded_pF: +(cgNeeded * 1e12).toFixed(4),
  ecPair_mK: { at0p5pF: +(pair(CG_APPENDIX) * 1e3).toFixed(4), at0p5nF: +(pair(CG_CAPTION) * 1e3).toExponential(4) },
  ecTool_mK: +((J.EC(CG_APPENDIX) / kB) * 1e3).toFixed(4),
  icFromEJ_nA: EJ_K.map((K) => +(icFromEJ(K) * 1e9).toFixed(3)),
  ejFromIcab_K: +(J.EJ(ICAB) / kB).toFixed(4), ejFromIcab_ueV: +((J.EJ(ICAB) / J.E_CHARGE) * 1e6).toFixed(3),
  iMeas: +iMeas.toFixed(4), barrier_EJ: +J.barrier(0.273).toFixed(4), barrier_K: +((J.barrier(0.273) * J.EJ(ICAB)) / kB).toFixed(4),
  barrierOverKT30: +((J.barrier(0.273) * J.EJ(ICAB)) / kB / 0.03).toFixed(3),
  rateAt9nA_30mK: +J.escapeRate(c, 0.273, 0.03).toExponential(3),
  biasFor: { one: +(bias(1) * ICAB * 1e9).toFixed(2), kilo: +(bias(1e3) * ICAB * 1e9).toFixed(2), mega: +(bias(1e6) * ICAB * 1e9).toFixed(2) },
  switching_nA: { mean: +(sd.mean * ICAB * 1e9).toFixed(2), sd: +(sd.sd * ICAB * 1e9).toFixed(2) },
  fp_GHz: +(J.plasmaFreq(c) / (2 * Math.PI) / 1e9).toFixed(4), betaC: +J.betaC(c).toExponential(3), Q: +J.qualityFactor(c).toExponential(3),
  tStar_mK: +(J.crossoverTemperature(c) * 1e3).toFixed(3),
  abRn_kOhm: [0.18, 0.2].map((d) => +(J.ambegaokarBaratoff(J.meVToJ(d)) / ICAB / 1e3).toFixed(2)),
  abIcRn_uV: [0.18, 0.2].map((d) => +(J.ambegaokarBaratoff(J.meVToJ(d)) * 1e6).toFixed(2)),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'ec', figure(fig1, 'Figure 1. Charging energy against shunt capacitance, on log axes, in the paper\'s Cooper-pair convention (2e)²/2C and in the single-electron convention e²/2C that fibub\'s tool prints. The paper\'s stated 8 mK meets the Cooper-pair curve at 0.465 pF.'));
  md = inject(md, 'escape', figure(fig2, 'Figure 2. Kramers escape rate out of the tilted washboard against bias current, at the paper\'s three bath temperatures, for Ic = 33 nA and Cg = 0.5 pF. The dashed line at 9 nA is the measured switching current; thermal escape there is slower than one per nine hours.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
