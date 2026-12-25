// Figures for src/blog/discoveries/rooftop-pv-23-4-kwp-malaysia-yield-performance-ratio-not-applied.md, made with the maths of the
// Solar panel calculator (#T1215, src/lib/everyday/solar-panel-calculator.ts: solar()).
// Run: node scripts/blog-figures/rooftop-pv-23-4-kwp-malaysia-yield-performance-ratio-not-applied.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { solar } from '../../src/lib/everyday/solar-panel-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rooftop-pv-23-4-kwp-malaysia-yield-performance-ratio-not-applied.md', import.meta.url);

// Inputs from the paper: Dhanush G. et al. (2026), EPJ Web of Conferences 363: 01023, doi:10.1051/epjconf/202636301023 (CC BY 4.0).
// 36 modules of 650 W (23.4 kWp), 22.8 % module efficiency, 3.3 peak sun hours a day, performance ratio 0.75, tariff RM 0.5068 per kWh,
// capital cost RM 53,470, monthly bill RM 6,082; printed results 28,185 kWh a year, 2,317 kWh a month, RM 1,174 a month, RM 14,284 a year,
// simple payback 2.98 years, 19 % less grid energy, year-30 generation 25,141 kWh at 89.20 %.
const P = { n: 36, w: 650, eff: 22.8, psh: 3.3, pr: 0.75, tariff: 0.5068, capex: 53470, bill: 6082, yieldYr: 28185, month: 2317, saveMonth: 1174, saveYr: 14284, payback: 2.98, cut: 19, y30: 25141, y30pct: 89.2 };
const panelM2 = P.w / (P.eff / 100 * 1000); // area that gives the stated 22.8 % (the paper prints no area): OUR derivation
const useKwh = (P.bill * 12) / P.tariff; // the tool's own rule when a bill is typed instead of kWh
const cpw = P.capex / (P.n * P.w); // RM per watt
const run = (lossPct) => solar({ useKwh, sunHours: P.psh, panelW: P.w, panelM2, roofM2: P.n * panelM2, lossPct, costPerW: cpw, price: P.tariff });
const noLoss = run(0), withPR = run((1 - P.pr) * 100);
const res = {
  panelM2: +panelM2.toFixed(3), useKwh: Math.round(useKwh), cpw: +cpw.toFixed(4),
  noLoss: { panels: noLoss.panels, kw: noLoss.kw, yearKwh: +noLoss.yearKwh.toFixed(1), perKw: +noLoss.perKw.toFixed(1), saving: +noLoss.saving.toFixed(1), payback: +noLoss.payback.toFixed(3), cover: +noLoss.cover.toFixed(2), eff: +noLoss.eff.toFixed(2) },
  withPR: { yearKwh: +withPR.yearKwh.toFixed(1), perKw: +withPR.perKw.toFixed(1), saving: +withPR.saving.toFixed(1), payback: +withPR.payback.toFixed(3), cover: +withPR.cover.toFixed(2) },
  impliedPR: +(P.yieldYr / (P.n * P.w / 1000 * P.psh * 365)).toFixed(4),
  pshForPrintedAtPR: +(P.yieldYr / (P.n * P.w / 1000 * 365 * P.pr)).toFixed(3),
  month30: +(P.yieldYr / 365 * 30).toFixed(1), month12: +(P.yieldYr / 12).toFixed(1),
  saveYr: +(P.yieldYr * P.tariff).toFixed(1), saveMonth: +(P.month * P.tariff).toFixed(1), saveMonth12: +(P.yieldYr * P.tariff / 12).toFixed(1),
  paybackPrinted: +(P.capex / P.saveYr).toFixed(3), capexOver298: Math.round(P.capex / P.payback),
  y30: +(P.yieldYr * P.y30pct / 100).toFixed(1),
  cutNoLoss: +(P.yieldYr / useKwh * 100).toFixed(2), cutPR: +(withPR.yearKwh / useKwh * 100).toFixed(2), cutMoney: +(P.saveMonth / P.bill * 100).toFixed(2),
};
console.log(JSON.stringify(res, null, 1));

const L = Array.from({ length: 31 }, (_, i) => i);
const fig1 = chart({
  title: '23.4 kWp at 3.3 sun hours: yearly output against losses', xLabel: 'System losses typed into the tool (%)', yLabel: 'kWh a year',
  series: [{ name: 'Tool', kind: 'line', x: L, y: L.map((l) => +run(l).yearKwh.toFixed(0)) }],
  xDomain: [0, 30], yDomain: [18000, 30000],
  hlines: [{ y: P.yieldYr, text: 'Paper: 28,185 kWh' }],
  vlines: [{ x: 0, text: '' }, { x: 25, text: 'PR 0.75 = 25 % losses', left: true }],
  desc: `The Solar panel calculator's yearly output for 36 panels of 650 W at 3.3 peak sun hours, as system losses go from 0 to 30 %. The paper's 28,185 kWh sits exactly on the 0 % end; with its stated performance ratio of 0.75 (25 % losses) the tool gives ${Math.round(withPR.yearKwh).toLocaleString('en-US')} kWh.`, height: 270,
});
const fig2 = chart({
  title: 'Simple payback against losses (RM 53,470 system)', xLabel: 'System losses typed into the tool (%)', yLabel: 'Simple payback (years)',
  series: [{ name: 'Tool', kind: 'line', x: L, y: L.map((l) => +run(l).payback.toFixed(3)) }],
  xDomain: [0, 30], yDomain: [2.5, 5.5],
  hlines: [{ y: P.payback, text: 'Paper: 2.98 years' }],
  vlines: [{ x: 25, text: 'PR 0.75', left: true }],
  desc: `Simple payback (cost divided by yearly saving at RM 0.5068 per kWh) from the tool: ${noLoss.payback.toFixed(2)} years with no losses and ${withPR.payback.toFixed(2)} years at the paper's performance ratio. The paper prints 2.98 years, below even the no-loss value.`, height: 250,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'yield', figure(fig1, 'Figure 1. Yearly output of the 23.4 kWp system from the Solar panel calculator\'s maths, as the system losses change. The paper\'s printed 28,185 kWh matches 0 % losses, not the 25 % its performance ratio of 0.75 implies. Recomputed from the paper\'s stated inputs.'));
  md = inject(md, 'payback', figure(fig2, 'Figure 2. Simple payback from the same maths. Even with no losses at all the system pays back in 3.74 years, not the 2.98 the paper prints; at its own performance ratio, about 5 years.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
