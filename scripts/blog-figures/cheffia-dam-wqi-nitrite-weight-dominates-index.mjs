// Figures for src/blog/discoveries/cheffia-dam-wqi-nitrite-weight-dominates-index.md.
// The CCME curve uses the real maths of the Water quality index tool (src/lib/sci/wqi.ts: scope F1, frequency F2,
// amplitude F3 and the 1.732 scaling). The Weighted Arithmetic WQI is recomputed here from the paper's own printed
// weights and limits, because no fibub tool implements that index.
// Run: node scripts/blog-figures/cheffia-dam-wqi-nitrite-weight-dominates-index.mjs
import fs from 'node:fs';
import { wqi, excursion, category } from '../../src/lib/sci/wqi.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/cheffia-dam-wqi-nitrite-weight-dominates-index.md', import.meta.url);

// Inputs from the paper: Bordjihene F, Tachi SE, Bouguerra H, Arrar J (2026), Frontiers in Earth Science 14: 1761770,
// doi:10.3389/feart.2026.1761770 (CC BY 4.0). Table 2 (parameter, WHO 1993 standard Sn, 1/Sn, relative weight) and
// Table 3 (measured means). The ideal value Vi0 is 0 for everything except pH, where it is 7.0, as the paper states.
// [name, Sn, unit, mean, Vi0]
const PAR = [
  ['pH', 8.5, '', 7.92, 7.0],
  ['DR', 1500, 'mg/L', 299.02, 0],
  ['DO', 5, 'mg/L', 8.52, 0],
  ['NO3', 50, 'mg/L', 4.41, 0],
  ['NO2', 0.1, 'mg/L', 0.04, 0],
  ['NH4', 0.5, 'mg/L', 0.06, 0],
  ['PO4', 0.5, 'mg/L', 0.29, 0],
  ['BOD5', 5, 'mg/L', 3.07, 0],
  ['COD', 20, 'mg/L', 24.04, 0],
  ['OM', 7, 'mg/L', 6.43, 0],
];
const w = PAR.map(([, Sn]) => 1 / Sn);
const sumW = w.reduce((a, b) => a + b, 0);
const Wi = w.map((v) => v / sumW);
const qOf = (i, c) => (100 * (c - PAR[i][4])) / (PAR[i][1] - PAR[i][4]);
const waWqi = (vals) => vals.reduce((s, c, i) => s + Wi[i] * qOf(i, c), 0);
const means = PAR.map(([, , , m]) => m);
const SI = means.map((c, i) => Wi[i] * qOf(i, c));
const total = SI.reduce((a, b) => a + b, 0);
// Kish's effective sample size, applied to the ten weights: how many equally weighted parameters this index is worth.
const nEff = sumW ** 2 / w.reduce((a, v) => a + v * v, 0);

// The same ten limits as CCME objectives, which is how the fibub tool takes them: an upper limit for a pollutant,
// a lower limit for dissolved oxygen, and both for pH.
const OBJS = [
  { name: 'pH', min: 6.5, max: 8.5 },
  { name: 'DR', min: NaN, max: 1500 },
  { name: 'DO', min: 5, max: NaN },
  { name: 'NO3', min: NaN, max: 50 },
  { name: 'NO2', min: NaN, max: 0.1 },
  { name: 'NH4', min: NaN, max: 0.5 },
  { name: 'PO4', min: NaN, max: 0.5 },
  { name: 'BOD5', min: NaN, max: 5 },
  { name: 'COD', min: NaN, max: 20 },
  { name: 'OM', min: NaN, max: 7 },
];
const ccme = (vals) => wqi(OBJS, vals.map((v, i) => ({ v: i, value: v })));
const ccmeMeans = ccme(means);

// ---- Figure 1: how concentrated the weighting is ---------------------------------------------
const order = [...PAR.keys()].sort((a, b) => Wi[b] - Wi[a]);
let cw = 0, cs = 0;
const cumW = [0], cumS = [0];
for (const i of order) { cw += Wi[i]; cs += SI[i] / total; cumW.push(100 * cw); cumS.push(100 * cs); }
const xs = cumW.map((_, k) => k);
const fig1 = chart({
  title: 'Ten parameters, but the weights of about two',
  xLabel: 'Parameters, heaviest weight first',
  yLabel: 'Share of the index (%)',
  series: [
    { name: 'Share of the weight', kind: 'line', x: xs, y: cumW.map((v) => +v.toFixed(2)) },
    { name: 'Share of the index value', kind: 'line', x: xs, y: cumS.map((v) => +v.toFixed(2)) },
    { name: 'If all ten weighed the same', kind: 'line', x: [0, 10], y: [0, 100], colour: 'var(--muted)', dash: '4 4' },
  ],
  xDomain: [0, 10], yDomain: [0, 100],
  xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
  desc: `Nitrite alone carries ${(100 * Wi[4]).toFixed(1)} per cent of the index weight; the three heaviest parameters carry ${(100 * (Wi[4] + Wi[5] + Wi[6])).toFixed(1)} per cent between them.`,
  height: 290,
});

// ---- Figure 2: the two indices against nitrite ------------------------------------------------
const no2 = Array.from({ length: 201 }, (_, i) => (i * 0.2) / 200);
const withNo2 = (c) => means.map((v, i) => (i === 4 ? c : v));
const fig2 = chart({
  title: 'The same water, two indices, one parameter moving',
  xLabel: 'Nitrite (mg/L), the other nine parameters at their means',
  yLabel: 'Index value',
  series: [
    { name: 'Weighted Arithmetic WQI (0 = best)', kind: 'line', x: no2, y: no2.map((c) => +waWqi(withNo2(c)).toFixed(2)) },
    { name: 'CCME WQI (100 = best)', kind: 'line', x: no2, y: no2.map((c) => +ccme(withNo2(c)).index.toFixed(2)) },
  ],
  xDomain: [0, 0.2], yDomain: [0, 155],
  vlines: [{ x: 0.1, text: 'WHO limit', left: true }, { x: 0.04, text: "mean" }],
  hlines: [{ y: 100, text: 'unsuitable for drinking (Weighted Arithmetic)' }],
  desc: 'The Weighted Arithmetic index rises by 679 units per mg/L of nitrite and crosses 100 just above the WHO limit, while the CCME index barely moves until nitrite exceeds the limit and then steps down.',
  height: 300,
});

console.log(JSON.stringify({
  sum1OverSn: +sumW.toFixed(4), K: +(1 / sumW).toFixed(4),
  table: PAR.map(([name, Sn, unit, mean], i) => ({
    name, Sn, unit, mean, Wi: +Wi[i].toFixed(6), qi: +qOf(i, mean).toFixed(3), SIi: +SI[i].toFixed(4), sharePc: +((100 * SI[i]) / total).toFixed(2),
  })),
  weightsSumToOne: +Wi.reduce((a, b) => a + b, 0).toFixed(10),
  wqiFromMeans: +total.toFixed(3),
  effectiveParameters: +nEff.toFixed(3),
  topThreeWeightPc: +(100 * (Wi[4] + Wi[5] + Wi[6])).toFixed(2),
  topThreeIndexPc: +((100 * (SI[4] + SI[5] + SI[6])) / total).toFixed(2),
  doSharePc: +((100 * SI[2]) / total).toFixed(2),
  slopePerMgL: { NO2: +((100 * Wi[4]) / 0.1).toFixed(1), PO4: +((100 * Wi[6]) / 0.5).toFixed(1), NO3: +((100 * Wi[3]) / 50).toFixed(4), DR: +((100 * Wi[1]) / 1500).toFixed(7) },
  ccmeAtMeans: { index: +ccmeMeans.index.toFixed(2), F1: +ccmeMeans.F1.toFixed(2), F2: +ccmeMeans.F2.toFixed(2), F3: +ccmeMeans.F3.toFixed(3), nse: +ccmeMeans.nse.toFixed(4), failedVars: ccmeMeans.failedVars, category: ccmeMeans.category },
  ccmeCodExcursion: +excursion(OBJS[8], 24.04).toFixed(4),
  ccmeAtNo2_0_2: (() => { const r = ccme(withNo2(0.2)); return { index: +r.index.toFixed(2), F1: +r.F1.toFixed(2), F3: +r.F3.toFixed(3), category: r.category }; })(),
  waAtNo2_0: +waWqi(withNo2(0)).toFixed(2),
  waAtNo2_limit: +waWqi(withNo2(0.1)).toFixed(2),
  categoryBoundaryCheck: [95, 80, 65, 45, 0].map((v) => [v, category(v)]),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'weights', figure(fig1, `Figure 1. The ten parameters of the paper's index, heaviest weight first, as a cumulative share of the index weight and of the index value at the measured means. Three of ten parameters carry ${(100 * (Wi[4] + Wi[5] + Wi[6])).toFixed(1)} per cent of the weight. The dashed line is what an equally weighted index would look like. Computed from the paper's Tables 2 and 3.`));
  md = inject(md, 'nitrite', figure(fig2, `Figure 2. The Weighted Arithmetic WQI the paper uses (recomputed from its own weights and limits) and the CCME WQI the fibub tool computes, for the same water with only nitrite varied. The two indices run in opposite directions, and they disagree completely about how much nitrite matters.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
