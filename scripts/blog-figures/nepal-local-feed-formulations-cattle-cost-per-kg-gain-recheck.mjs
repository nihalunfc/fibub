// Figures for src/blog/discoveries/nepal-local-feed-formulations-cattle-cost-per-kg-gain-recheck.md, made with the maths of
// the Feed ration balancer (src/lib/sci/ration.ts: leastCost, pearson, readFeeds).
// Run: node scripts/blog-figures/nepal-local-feed-formulations-cattle-cost-per-kg-gain-recheck.mjs
import fs from 'node:fs';
import { leastCost, pearson, readFeeds, supply } from '../../src/lib/sci/ration.ts';
import { parseTable, num } from '../../src/lib/sci/num.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/nepal-local-feed-formulations-cattle-cost-per-kg-gain-recheck.md', import.meta.url);

// Values stated in Nepali (2026), Front. Sustain. Food Syst. 9: 1741602, doi:10.3389/fsufs.2025.1741602 (CC BY 4.0): feeding trial of 120 days;
// feed cost per animal and cost per kg of gain for control and three local feeds (cattle, buffalo, goats); average daily gain (kg/day) by region;
// cattle feed mixes (% of mix); ingredient crude protein and energy for five forages and bran.
const GROUPS = ['Control', 'High-cost', 'Medium-cost', 'Low-cost'];
const COST = { Cattle: [150, 112, 98, 75], Buffalo: [140, 105, 92, 70], Goats: [60, 45, 40, 30] };
const PERKG = { Cattle: [1.83, 1.32, 1.16, 0.94], Buffalo: [2.10, 1.65, 1.42, 1.08], Goats: [3.33, 2.50, 2.22, 1.67] };
const ADG = { // mid-hills, high hills, mountains (Table 6)
  Cattle: [[0.82, 0.80, 0.84, 0.85], [0.80, 0.79, 0.82, 0.83], [0.78, 0.77, 0.80, 0.81]],
  Buffalo: [[0.60, 0.58, 0.62, 0.63], [0.58, 0.57, 0.60, 0.61], [0.57, 0.56, 0.59, 0.60]],
  Goats: [[0.18, 0.17, 0.19, 0.20], [0.17, 0.16, 0.18, 0.19], [0.16, 0.15, 0.17, 0.18]],
};
const DAYS = 120;
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const out = {};
for (const sp of Object.keys(COST)) {
  const impliedGain = COST[sp].map((c, i) => c / PERKG[sp][i]);                       // kg gained, if cost / (cost per kg) is right
  const impliedAdg = impliedGain.map((g) => g / DAYS);
  const tableAdg = GROUPS.map((_, i) => mean(ADG[sp].map((r) => r[i])));              // mean of the three regions
  const costFromAdg = COST[sp].map((c, i) => c / (tableAdg[i] * DAYS));              // cost per kg if Table 6 gain were used
  const saving = COST[sp].map((c) => 100 * (1 - c / COST[sp][0]));
  out[sp] = { impliedGain: impliedGain.map((x) => +x.toFixed(1)), impliedAdg: impliedAdg.map((x) => +x.toFixed(3)), tableAdg: tableAdg.map((x) => +x.toFixed(3)), costFromAdg: costFromAdg.map((x) => +x.toFixed(2)), saving: saving.map((x) => +x.toFixed(1)) };
}
// Does each local feed raise ADG above the control (Table 6), in how many of 9 rows?
const beats = GROUPS.map((_, i) => ['Cattle', 'Buffalo', 'Goats'].reduce((n, sp) => n + ADG[sp].filter((r) => r[i] > r[0]).length, 0));
// Mix protein from ingredient values. Paper gives CP for rice bran 14.5 %, grass 8.0 %, Flemingia leaves 18.0 % (we take 'leguminous tree fodder' as Flemingia: our assumption);
// maize husk 3.5 % and mustard cake 35 % are rounded standard feed-table values (OUR ASSUMPTION, not in the paper).
const CP = { husk: 3.5, bran: 14.5, cake: 35, tree: 18.0, grass: 8.0 };
const MIX = { 'High-cost': [30, 25, 20, 15, 10], 'Medium-cost': [40, 20, 15, 15, 10], 'Low-cost': [50, 15, 10, 15, 10] };
const keys = ['husk', 'bran', 'cake', 'tree', 'grass'];
const mixCp = Object.fromEntries(Object.entries(MIX).map(([k, v]) => [k, v.reduce((s, p, i) => s + p * CP[keys[i]] / 100, 0)]));
// Pearson square: rice bran (14.5 % CP) with grass (8.0 %) for a 12 % mix.
const sq = pearson(14.5, 8.0, 12);
// Least-cost ration for a cattle ration of 8 kg DM a day with at least 12 % CP and 8.5 MJ per kg DM, from the paper's five ingredients.
// Prices (USD per kg as fed) and DM 90 % are OUR ASSUMPTION; Ca and P are left out (0 required).
const feedText = `Feed, DM %, CP % DM, Energy per kg DM, Ca % DM, P % DM, Price per kg as fed, Min kg DM, Max kg DM
Flemingia leaves, 90, 18.0, 10.5, 0, 0, 0.04, ,
Rice bran, 90, 14.5, 11.0, 0, 0, 0.20, ,
Grass, 90, 8.0, 8.5, 0, 0, 0.03, ,
Maize stalks, 90, 6.2, 7.8, 0, 0, 0.02, ,
Rice straw, 90, 5.1, 7.2, 0, 0, 0.02, ,`;
const { feeds } = readFeeds(parseTable(feedText), num);
const req = { dmMin: 8, dmMax: 8, cpMin: 960, cpMax: NaN, enMin: 68, enMax: NaN, caMin: 0, caMax: NaN, pMin: 0, pMax: NaN };
const ration = leastCost(feeds, req);
const rr = (v) => +v.toFixed(3);
console.log(JSON.stringify({ out, beats, mixCp: Object.fromEntries(Object.entries(mixCp).map(([k, v]) => [k, +v.toFixed(2)])), sq: { a: sq.partsA, b: sq.partsB, fa: rr(sq.fracA), fb: rr(sq.fracB) },
  ration: { status: ration.status, kg: ration.dmKg.map(rr), asFed: ration.asFedKg.map(rr), cost: rr(ration.cost), supplied: ration.supplied, binding: ration.binding } }));

const fig1 = chart({
  title: 'Cattle: cost per kg of gain, printed and implied', xLabel: 'Feed group (0 control, 1 high, 2 medium, 3 low cost)', yLabel: 'USD per kg of gain',
  series: [
    { name: 'As printed (Table 9)', kind: 'dots', x: [0, 1, 2, 3], y: PERKG.Cattle, size: 5 },
    { name: 'Cost ÷ (mean ADG × 120 d)', kind: 'dots', x: [0, 1, 2, 3], y: out.Cattle.costFromAdg, size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [-0.3, 3.3], yDomain: [0.5, 2.1], xTicks: [0, 1, 2, 3],
  desc: `Cost per kilogram of cattle gain as printed in the paper (1.83, 1.32, 1.16 and 0.94 US dollars) against the cost worked out from the printed feed cost and the printed average daily gains (${out.Cattle.costFromAdg.join(', ')}). The printed value is higher for the control and the high-cost feed.`, height: 280,
});
const fig2 = chart({
  title: 'Average daily gain from Table 6 and from Table 9', xLabel: 'Feed group (0 control, 1 high, 2 medium, 3 low cost)', yLabel: 'Cattle gain (kg per day)',
  series: [
    { name: 'Table 6, mean of 3 regions', kind: 'dots', x: [0, 1, 2, 3], y: out.Cattle.tableAdg, size: 5 },
    { name: 'Implied by Table 9', kind: 'dots', x: [0, 1, 2, 3], y: out.Cattle.impliedAdg, size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [-0.3, 3.3], yDomain: [0.6, 0.9], xTicks: [0, 1, 2, 3],
  desc: `Cattle gain per day from the paper's Table 6 (${out.Cattle.tableAdg.join(', ')} kg) against the gain implied by dividing the feed cost by the cost per kilogram of gain over 120 days (${out.Cattle.impliedAdg.join(', ')} kg).`, height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cost', figure(fig1, 'Figure 1. Cost per kilogram of cattle gain: the paper\'s printed values against the value worked out from its printed feed cost and daily gain (our recomputation).'));
  md = inject(md, 'adg', figure(fig2, 'Figure 2. Cattle daily gain read from Table 6 (mean of the three regions) and implied by Table 9 (feed cost divided by cost per kilogram of gain, over 120 days).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
