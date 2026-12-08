// Figures for src/blog/discoveries/carrousel-oxidation-ditch-excess-sludge-twice-its-own-volume-and-mlss.md,
// made with the maths of the Activated sludge sizer (src/lib/sci/asludge.ts).
// Run: node scripts/blog-figures/carrousel-oxidation-ditch-excess-sludge-twice-its-own-volume-and-mlss.mjs
import fs from 'node:fs';
import { size, minSrt } from '../../src/lib/sci/asludge.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/carrousel-oxidation-ditch-excess-sludge-twice-its-own-volume-and-mlss.md', import.meta.url);

// From the paper: Duan (2023), E3S Web Conf. 370, 02002 (CC BY 4.0).
const Q = 333 * 24;        // m3/d per ditch, from the stated 333 m3/h
const S_REMOVABLE = 80;    // ditch inlet BOD5 90 minus effluent 10, mg/L
const SRT = 25;            // d
const MLSS = 3500;         // mg/L
const XR = 7350;           // mg/L return sludge
const V_PRINTED = 4267;    // m3
const DX_PRINTED = 1194.64; // kg SS/d (plant)
const QW_PRINTED = 162.54;  // m3/d (plant)
const AOR_PRINTED = 63;     // kg O2/h
const NITRIFIED = 7.43, DENITRIFIED = 3.10; // kg N/h per ditch
const O2_PER_N = 4.57, O2_CREDIT_PER_N = 2.86; // standard stoichiometry

// Our settings, so the tool's balance matches the paper's simpler formula (see the article).
const BASE = {
  Q, S0: S_REMOVABLE, srt: SRT, mlss: MLSS, Y: 1.01, kd: 0.00324, fd: 0,
  mumax: 5, Ks: 0.4, nbVSS: 0, iTSS: 0, vssRatio: 1, bcodRatio: 1.6, ote: 0.10, Xr: XR,
};
const TEXTBOOK = { ...BASE, Y: 0.6, kd: 0.06 };

const run = (p) => size(p);
const paper = run(BASE), text = run(TEXTBOOK);

// The decay rate the printed volume implies, from V = srt*Y*removed/(X*(1+kd*srt)).
const removed = paper.removed; // kg BOD/d
const kdImplied = (SRT * BASE.Y * removed * 1000 / (MLSS * V_PRINTED) - 1) / SRT;
const yNoDecay = V_PRINTED * MLSS / (1000 * SRT * removed);
// The yield a textbook decay rate would need to fill the printed volume.
const yForKd = (kd) => (V_PRINTED * MLSS * (1 + kd * SRT)) / (1000 * SRT * removed);

const totalO2PerH = (perDitchCarbonPerH, ditches) =>
  ditches * (perDitchCarbonPerH + O2_PER_N * NITRIFIED - O2_CREDIT_PER_N * DENITRIFIED);

// Figure 1: tank volume against sludge age, the paper's coefficients against a textbook pair.
const srts = Array.from({ length: 71 }, (_, i) => 5 + i * 0.5);
const fig1 = chart({
  title: 'Ditch volume against sludge age, same flow and MLSS',
  xLabel: 'Sludge age (days)', yLabel: 'Tank volume (m³)',
  series: [
    { name: 'Y 1.01, kd 0.0032/d (the paper)', kind: 'line', x: srts, y: srts.map((s) => run({ ...BASE, srt: s }).V) },
    { name: 'Y 0.6, kd 0.06/d (textbook)', kind: 'line', x: srts, y: srts.map((s) => run({ ...TEXTBOOK, srt: s }).V) },
  ],
  xDomain: [5, 40], yDomain: [0, 7200],
  hlines: [{ y: V_PRINTED, text: `printed 4267 m³` }],
  vlines: [{ x: SRT, text: '25 d' }],
  desc: `Tank volume from the activated sludge balances against sludge age, at the paper's flow of ${Q} cubic metres a day and 3500 mg per litre of MLSS. With the paper's coefficients a 25-day sludge age needs ${paper.V.toFixed(0)} cubic metres; with a textbook yield and decay rate it needs ${text.V.toFixed(0)}.`,
  height: 300,
});

// Figure 2: volume against yield at 25 days, for three decay rates.
const ys = Array.from({ length: 121 }, (_, i) => 0.3 + i * 0.02);
const fig2 = chart({
  title: 'Volume against yield at a 25-day sludge age',
  xLabel: 'Yield Y (kg VSS per kg BOD₅)', yLabel: 'Tank volume (m³)',
  series: [0, 0.03, 0.06].map((kd, i) => ({
    name: `kd ${kd}/d`, kind: 'line', x: ys, y: ys.map((Y) => run({ ...BASE, Y, kd }).V), dash: i ? (i === 1 ? '6 3' : '3 3') : undefined,
  })),
  xDomain: [0.3, 2.7], yDomain: [0, 7200],
  hlines: [{ y: V_PRINTED, text: 'printed 4267 m³' }],
  vlines: [{ x: 1.01, text: 'paper 1.01' }, { x: 0.75, text: '0.75', left: true, dy: 16 }],
  desc: `Tank volume against the yield coefficient at a 25-day sludge age for three endogenous decay rates. The printed volume is reached at the paper's yield of 1.01 only when the decay rate is zero; at 0.06 per day the same volume would need a yield of ${yForKd(0.06).toFixed(2)}.`,
  height: 300,
});

// Figure 3: oxygen demand against yield, carbon only and with the nitrogen terms, one ditch and two.
const o2carbon = ys.map((Y) => run({ ...BASE, Y }).o2 / 24); // kg O2/h per ditch
const fig3 = chart({
  title: 'Oxygen demand against yield, one ditch and two',
  xLabel: 'Yield Y (kg VSS per kg BOD₅)', yLabel: 'Oxygen demand (kg O₂/h)',
  series: [
    { name: 'Carbon only, one ditch', kind: 'line', x: ys, y: o2carbon },
    { name: 'With nitrogen, one ditch', kind: 'line', x: ys, y: o2carbon.map((c) => totalO2PerH(c, 1)), dash: '6 3' },
    { name: 'With nitrogen, two ditches', kind: 'line', x: ys, y: o2carbon.map((c) => totalO2PerH(c, 2)) },
  ],
  xDomain: [0.3, 1.6], yDomain: [0, 130],
  hlines: [{ y: AOR_PRINTED, text: 'printed AOR 63 kg O₂/h' }],
  vlines: [{ x: 1.01, text: 'paper 1.01' }],
  desc: `Oxygen demand against the yield coefficient. Carbonaceous demand falls as the yield rises, because more carbon leaves in the sludge. Adding the paper's own nitrification and denitrification loads, the printed demand of 63 kilograms an hour is matched by two ditches, not one.`,
  height: 300,
});

console.log(JSON.stringify({
  massInTank: V_PRINTED * MLSS / 1000,
  wasteOneDitch: +(V_PRINTED * MLSS / 1000 / SRT).toFixed(3),
  wasteTwoDitches: +(2 * V_PRINTED * MLSS / 1000 / SRT).toFixed(3),
  printedWaste: DX_PRINTED,
  ratio: +(DX_PRINTED / (V_PRINTED * MLSS / 1000 / SRT)).toFixed(5),
  volumeImpliedByPrintedWaste: +(DX_PRINTED * SRT * 1000 / (2 * MLSS)).toFixed(2),
  qwFromPrintedWaste: +(DX_PRINTED * 1000 / XR).toFixed(3), printedQw: QW_PRINTED,
  peakFactor: +(2 * Q / 10000).toFixed(4),
  hrtPrinted: 13, hrtFromVolume: +(V_PRINTED / 333).toFixed(3),
  returnRatio: +(100 * MLSS / (XR - MLSS)).toFixed(3),
  xrOverDonaldson: +(XR / (1e6 / 120)).toFixed(4),
  kdImplied: +kdImplied.toFixed(6), yNoDecay: +yNoDecay.toFixed(5),
  yieldNeededAtKd006: +yForKd(0.06).toFixed(3),
  fmFromPrinted: +(Q * 90 / (V_PRINTED * MLSS)).toFixed(5),
  volumeForPrintedFm: +(Q * 90 / (0.051 * MLSS)).toFixed(1),
  s0ForPrintedFm: +(0.051 * V_PRINTED * MLSS / Q).toFixed(2),
  paper: { V: +paper.V.toFixed(2), hrt: +paper.hrt.toFixed(3), removed: +paper.removed.toFixed(3), pxTSS: +paper.pxTSS.toFixed(3), Qw: +paper.Qw.toFixed(3), R: +(100 * paper.R).toFixed(3), yobs: +paper.yobs.toFixed(4), o2d: +paper.o2.toFixed(2), o2h: +(paper.o2 / 24).toFixed(3), S: +paper.S.toFixed(5) },
  textbook: { V: +text.V.toFixed(2), hrt: +text.hrt.toFixed(3), pxTSS: +text.pxTSS.toFixed(2), o2d: +text.o2.toFixed(2), o2h: +(text.o2 / 24).toFixed(3) },
  ratioVolumes: +(paper.V / text.V).toFixed(3),
  o2OneDitch: +totalO2PerH(paper.o2 / 24, 1).toFixed(3),
  o2TwoDitches: +totalO2PerH(paper.o2 / 24, 2).toFixed(3),
  o2TwoVsPrinted: +(100 * (totalO2PerH(paper.o2 / 24, 2) / AOR_PRINTED - 1)).toFixed(2),
  sorCheck: +(AOR_PRINTED * 1.59).toFixed(3),
  washoutSrt: +minSrt(BASE).toFixed(4),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'srt', figure(fig1, `Figure 1. Tank volume from the Activated sludge sizer's balances against sludge age, at the paper's per-ditch flow and MLSS. The upper line uses the coefficients the paper's own volume implies (yield 1.01, decay 0.0032 per day); the lower one a textbook pair (yield 0.6, decay 0.06 per day). At the paper's 25-day sludge age they differ by a factor of ${(paper.V / text.V).toFixed(1)}.`));
  md = inject(md, 'yield', figure(fig2, `Figure 2. The same volume against the yield coefficient at a fixed 25-day sludge age, for three endogenous decay rates. The printed 4,267 m³ is reached at the paper's yield of 1.01 only on the zero-decay curve; at 0.06 per day the volume would need a yield of ${yForKd(0.06).toFixed(2)}.`));
  md = inject(md, 'oxygen', figure(fig3, `Figure 3. Oxygen demand against the yield coefficient. The carbonaceous demand the tool computes falls as the yield rises. Adding the paper's own nitrified and denitrified loads with the standard 4.57 and 2.86 kg O₂ per kg N factors, the printed 63 kg O₂/h is met by two ditches (${totalO2PerH(paper.o2 / 24, 2).toFixed(1)} kg/h at the paper's yield), not one (${totalO2PerH(paper.o2 / 24, 1).toFixed(1)} kg/h).`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
