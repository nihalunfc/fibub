// Figures for src/blog/discoveries/guayaquil-air-conditioner-seasonal-block-discount-15-to-94-dollars-a-year-recomputed.md,
// made with the maths of the Electricity bill calculator (#T1114, src/lib/india/elecbill.ts, the bill() the tool runs on).
// Run: node scripts/blog-figures/guayaquil-air-conditioner-seasonal-block-discount-15-to-94-dollars-a-year-recomputed.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { bill } from '../../src/lib/india/elecbill.ts';
import { npv as npvT, irrAll } from '../../src/lib/sci/npv.ts'; // the NPV and IRR calculator's maths (#T511)

const ART = new URL('../../src/blog/discoveries/guayaquil-air-conditioner-seasonal-block-discount-15-to-94-dollars-a-year-recomputed.md', import.meta.url);

// From the paper's running text: Alvarado-Arias & Moya-Almeida (2026), Energies 19: 5554, doi:10.3390/en19225554 (CC BY 4.0).
// Sections 2.1, 3.1 and 5.1: 351-500 kWh is USD 0.105/kWh in every schedule; in Guayaquil from December to May the
// 501-700 kWh block is 0.1050 instead of 0.1285 and the 701-1000 kWh block 0.1109 instead of 0.1450; June-November
// prices match the (non-seasonal) Andean schedule. Contribution: 10 % everywhere except CNEL Guayaquil, 5 % above
// 250 kWh/month. Commercialisation charge USD 1.414 a month. Section 4.2: the baseline air conditioner uses 2279 kWh a
// year at EER 3.2, and each alternative uses 2279 x 3.2 / EER. Abstract: EER 4.38 -> 5.59 costs USD 352 more and saves
// 360 kWh a year; 12-year life; 8 % discount rate; theta (share of the saving in December-May) = 0.65, cases 0.50-0.80.
// Our assumption: blocks below 351 kWh are not in the text (Table 1 is an image), so the first slab is 0-500 kWh at
// 0.105 in every schedule. Absolute bills are therefore not the paper's; only differences between bills are used,
// and every quantity below is a difference within the 351-1000 kWh range, where the text gives every price.
const slabsOf = (b2, b3) => [{ upTo: 500, rate: 0.105, fixed: 0 }, { upTo: 700, rate: b2, fixed: 0 }, { upTo: Infinity, rate: b3, fixed: 0 }];
const T = {
  dm: { teleUpTo: Infinity, extraFixed: 1.414, dutyPct: 5, slabs: slabsOf(0.1050, 0.1109) }, // Guayaquil, December-May
  jn: { teleUpTo: Infinity, extraFixed: 1.414, dutyPct: 5, slabs: slabsOf(0.1285, 0.1450) }, // Guayaquil, June-November
  andean: { teleUpTo: Infinity, extraFixed: 1.414, dutyPct: 10, slabs: slabsOf(0.1285, 0.1450) }, // non-seasonal, 10 %
};
const noContrib = (t) => ({ ...t, dutyPct: 0 });
const r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 1e4) / 1e4;
const B = (q, t) => bill(q, t).total;

// 1. Air-conditioner energy, Section 4.2.
const uec = (eer) => 2279 * 3.2 / eer;
const dE = uec(4.38) - uec(5.59);
// 2. The seasonal discount D(q): the December-May bill under the June-November schedule minus the actual one, x 6 months.
const D = (q, contrib = true) => 6 * (contrib ? B(q, T.jn) - B(q, T.dm) : B(q, noContrib(T.jn)) - B(q, noContrib(T.dm)));
const PAPER_D = { 600: 15, 700: 30, 850: 62, 1000: 94 };
const dTable = Object.keys(PAPER_D).map(Number).map((q) => ({ q, paper: PAPER_D[q], tool: r2(D(q)), noContribution: r2(D(q, false)) }));
// 3. The upgrade's yearly bill saving: theta of the 360 kWh in the six December-May months, the rest in June-November.
const saving = (q, theta, seasonal = true) => {
  const a = seasonal ? T.dm : T.andean, b = seasonal ? T.jn : T.andean;
  return 6 * (B(q, a) - B(q - theta * dE / 6, a)) + 6 * (B(q, b) - B(q - (1 - theta) * dE / 6, b));
};
const perKwh = (q, theta, s = true) => saving(q, theta, s) / dE;
const ranges = [600, 750].map((q) => ({ q, at080: r4(perKwh(q, 0.8)), at050: r4(perKwh(q, 0.5)), nonSeasonal: r4(perKwh(q, 0.65, false)) }));
// 4. IRR over 12 years (irrAll from src/lib/sci/npv.ts) for the USD 352 premium, and the largest premium recoverable at 8 %.
// Cash flows as the NPV and IRR calculator takes them: -352 today, then the saving at the end of each of 12 years.
const flows = (s, cost = 352) => [-cost, ...Array(12).fill(s)];
const npv = (rate, s) => npvT(rate, flows(s, 0));
const irr = (s, cost = 352) => irrAll(flows(s, cost))[0];
const case_ = (q, theta, s) => { const sv = saving(q, theta, s); return { q, theta, seasonal: s, saving: r2(sv), irrPct: r2(100 * irr(sv)), maxPremium8: Math.round(npv(0.08, sv)) }; };
const cases = [case_(600, 0.65, false), case_(600, 0.65, true), case_(750, 0.65, false), case_(750, 0.65, true)];
// 5. The theta above which the upgrade earns less than 8 % (Guayaquil, 600 kWh).
let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (npv(0.08, saving(600, m)) > 352) lo = m; else hi = m; }
const thetaStar = r4(lo);
const out = { uecBase: r2(uec(3.2)), uec438: r2(uec(4.38)), uec559: r2(uec(5.59)), dE: r2(dE), dTable, ranges, cases, thetaStar,
  bills600: { jn: B(600, T.jn), dm: B(600, T.dm) }, annuity8: r4(npv(0.08, 1)) };
console.log(JSON.stringify(out, null, 1));

// Figure 1: the seasonal discount by monthly consumption, with the paper's four values.
const qs = Array.from({ length: 61 }, (_, i) => 400 + 10 * i);
const fig1 = chart({
  title: 'Value of the December-May discount, Guayaquil',
  xLabel: 'Monthly consumption (kWh)', yLabel: 'Discount (USD a year)',
  series: [
    { name: 'Tool, with 5 % contribution', x: qs, y: qs.map((q) => r2(D(q))), kind: 'line' },
    { name: 'Tool, no contribution', x: qs, y: qs.map((q) => r2(D(q, false))), kind: 'line', dash: '5 4' },
    { name: 'Paper', x: dTable.map((d) => d.q), y: dTable.map((d) => d.paper), kind: 'dots', size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [400, 1000], yDomain: [0, 100], xTicks: [400, 500, 600, 700, 800, 900, 1000], yTicks: [0, 20, 40, 60, 80, 100],
  desc: `The discount is zero up to 500 kWh a month and rises to ${dTable[0].tool} USD a year at 600, ${dTable[1].tool} at 700, ${dTable[2].tool} at 850 and ${dTable[3].tool} at 1000 with the 5 % contribution, against the paper's 15, 30, 62 and 94. Without the contribution the values are ${dTable.map((d) => d.noContribution).join(', ')}.`,
});
// Figure 2: IRR of the upgrade at 600 kWh/month against theta.
const th = Array.from({ length: 21 }, (_, i) => i / 20);
const fig2 = chart({
  title: 'Return on the USD 352 efficiency premium at 600 kWh a month',
  xLabel: 'Share of the saving in December-May (theta)', yLabel: 'Internal rate of return (%)',
  series: [
    { name: 'Guayaquil, seasonal discount', x: th, y: th.map((t) => r2(100 * irr(saving(600, t)))), kind: 'line' },
    { name: 'Non-seasonal schedule', x: th, y: th.map((t) => r2(100 * irr(saving(600, t, false)))), kind: 'line', dash: '5 4' },
  ],
  xDomain: [0, 1], yDomain: [0, 12], xTicks: [0, 0.2, 0.4, 0.6, 0.8, 1], xFmt: (t) => t.toFixed(1),
  hlines: [{ y: 8, text: '8 % hurdle' }], vlines: [{ x: thetaStar, text: `theta ${thetaStar.toFixed(2)}` }],
  desc: `Under the non-seasonal schedule the return is ${cases[0].irrPct} % whatever theta is. Under Guayaquil's seasonal schedule it falls as more of the saving lands in December-May: ${cases[1].irrPct} % at theta 0.65, and below 8 % for theta above ${thetaStar.toFixed(2)}.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'discount', figure(fig1, 'Figure 1. The yearly value of Guayaquil’s December-May discount: six months of the bill under the June-November prices minus the bill under the discounted prices, worked out with the Electricity bill calculator’s bill(). Dots: the four values printed in the paper.'));
md = inject(md, 'irr', figure(fig2, 'Figure 2. Internal rate of return over 12 years on the USD 352 premium for the EER 5.59 unit at 600 kWh a month, from the bill savings the calculator gives, against the share theta of the 360 kWh saving that falls in December-May.'));
fs.writeFileSync(ART, md);
