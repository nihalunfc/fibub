// Figures and numbers for src/blog/discoveries/ftp-95-percent-of-20-minute-power-sits-7-watts-below-critical-power.md,
// made with the Cycling power zones tool's own maths (src/lib/everyday/cyclezones.ts: ftpFrom20, ftpFromRamp, zones, wPerKg, category).
// Run: node scripts/blog-figures/ftp-95-percent-of-20-minute-power-sits-7-watts-below-critical-power.mjs
import { ftpFrom20, ftpFromRamp, zones, wPerKg, category } from '../../src/lib/everyday/cyclezones.ts';
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ftp-95-percent-of-20-minute-power-sits-7-watts-below-critical-power.md', import.meta.url);
// From the paper (Karsten et al. 2021, Front. Physiol. 11: 613151, CC BY 4.0), means of 17 cyclists:
// Table 1: CP 256 ± 50 W, FTP 249 ± 44 W, 20-min mean power (20MMP) 262 ± 46 W; W' 16.974 ± 6.907 kJ (Table 2; 16.6 kJ in the Discussion);
// body mass 80 ± 10 kg and maximal aerobic power 350 ± 56 W (Participants); Bland-Altman bias 7 ± 13 W, LoA −19 to 33 W (Results).
const CP = 256, FTP = 249, P20 = 262, Wp = 16974, MAP = 350, KG = 80;
const pModel = (t) => CP + Wp / t; // inverse-time CP model, t in seconds; linear in CP and W', so it holds for the group means too
const fNeeded = (ratio) => 1 / (1 + ratio / 1200); // the 20-min factor that makes FTP equal CP, for W'/CP = ratio seconds
const res = {
  ftp: ftpFrom20(P20).toFixed(1), bias: (CP - ftpFrom20(P20)).toFixed(1), cpPctFtp: (CP / FTP * 100).toFixed(1), cpOverP20: (CP / P20).toFixed(3),
  pred20: pModel(1200).toFixed(1), pred20disc: (CP + 16600 / 1200).toFixed(1), ftpOfPred: ftpFrom20(pModel(1200)).toFixed(1), shortfall: (pModel(1200) - P20).toFixed(1),
  wOverCp: (Wp / CP).toFixed(1), breakEven: (1200 * 0.05 / 0.95).toFixed(1), fAtStudy: fNeeded(Wp / CP).toFixed(3),
  loa: [(7 - 1.96 * 13).toFixed(1), (7 + 1.96 * 13).toFixed(1)], swc: (CP * 0.01).toFixed(2),
  ramp: ftpFromRamp(MAP).toFixed(1), wkgFtp: wPerKg(FTP, KG).toFixed(2), wkgCp: wPerKg(CP, KG).toFixed(2), cat: category(wPerKg(FTP, KG)),
  disc231: ftpFrom20(231).toFixed(1), disc: ((236 - 231) / 231 * 100).toFixed(1),
  zFtp: zones(FTP, null).map((z) => [z.n, z.lo, z.hi]), zCp: zones(CP, null).map((z) => [z.n, z.lo, z.hi]),
  p: [180, 420, 720, 1200, 3600].map((t) => [t / 60, pModel(t).toFixed(1)]),
};
console.log(JSON.stringify(res));

const ts = Array.from({ length: 115 }, (_, i) => 180 + i * 30); // 3 to 60 min
const fig1 = chart({
  title: 'Mean rider: critical power model, 20-minute test and FTP',
  xLabel: 'Effort duration (minutes)', yLabel: 'Power (W)',
  series: [
    { name: 'CP model P = CP + W′/t', kind: 'line', x: ts.map((t) => t / 60), y: ts.map(pModel), colour: 'var(--ink)' },
    { name: 'Measured 20-min power', kind: 'dots', x: [20], y: [P20], size: 4.5 },
  ],
  hlines: [{ y: CP, text: 'CP 256 W' }, { y: FTP, text: '' }],
  vlines: [{ x: 20, text: '' }],
  xDomain: [0, 60], yDomain: [240, 360], xTicks: [0, 10, 20, 30, 40, 50, 60], yTicks: [240, 260, 280, 300, 320, 340, 360],
  desc: 'Power-duration curve of the study’s mean rider from the inverse-time critical power model (CP 256 W, W′ 16.97 kJ): 350 W at 3 minutes, 270 W at 20 minutes, 261 W at 60 minutes. The measured 20-minute mean, 262 W, sits 8 W below the curve. FTP (95% of 262 = 249 W) is the lower dashed line, CP the upper.',
  height: 280,
});
const rs = Array.from({ length: 131 }, (_, i) => 20 + i);
const fig2 = chart({
  title: 'The 20-minute factor that would make FTP equal CP',
  xLabel: 'W′ ÷ CP (seconds)', yLabel: 'CP ÷ 20-min power',
  series: [
    { name: 'From the CP model', kind: 'line', x: rs, y: rs.map(fNeeded), colour: 'var(--ink)' },
    { name: 'This study, measured', kind: 'dots', x: [Wp / CP], y: [CP / P20], size: 4.5 },
    { name: 'This study, modelled', kind: 'dots', x: [Wp / CP], y: [fNeeded(Wp / CP)], size: 4.5, colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 0.95, text: '0.95 (Allen and Coggan)' }],
  xDomain: [20, 150], yDomain: [0.88, 1], xTicks: [20, 40, 60, 80, 100, 120, 140], yTicks: [0.88, 0.9, 0.92, 0.94, 0.96, 0.98, 1],
  yFmt: (v) => v.toFixed(2),
  desc: 'In the CP model, CP ÷ (20-minute power) = 1 ÷ (1 + (W′/CP)/1200). It equals 0.95 when W′/CP is 63 s. The study’s mean rider has W′/CP = 66 s, so the model puts the factor at 0.948; the measured 20-minute power gives 0.977.',
  height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'curve', figure(fig1, 'Figure 1. The study’s mean rider, recomputed from the published group means: the inverse-time critical power curve (line), the measured 20-minute mean power (dot), CP = 256 W (upper dashed line) and FTP = 0.95 × 262 = 249 W from the Cycling power zones tool (lower dashed line). The model is linear in CP and W′, so the curve of the means is the mean of the riders’ curves.'));
md = inject(md, 'factor', figure(fig2, 'Figure 2. The factor that turns 20-minute power into CP, as a function of a rider’s W′ ÷ CP (line). The Allen and Coggan 0.95 is the dashed line. “This study, modelled”: the mean rider by the CP model (0.948). “This study, measured”: what the measured 20-minute power needs (0.977).'));
fs.writeFileSync(ART, md);
