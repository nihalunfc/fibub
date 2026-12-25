// Figures for src/blog/discoveries/rice-retail-margins-and-elasticities-imply-the-price-the-paper-never-prints.md
// Made with the maths of the Supply and demand tool (src/lib/sci/supplydemand.ts: constant-elasticity curves,
// market, policy and arcElasticity).
// Run: node scripts/blog-figures/rice-retail-margins-and-elasticities-imply-the-price-the-paper-never-prints.mjs
import fs from 'node:fs';
import { qAt, elasticity, market, policy, arcElasticity, elasticityWord } from '../../src/lib/sci/supplydemand.ts';
import { chart, figure, inject, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rice-retail-margins-and-elasticities-imply-the-price-the-paper-never-prints.md', import.meta.url);

// ---------------------------------------------------------------- inputs, all printed in the paper
// Herawati, Harianto, Putri TA, Dewi TG, Rosiana N (2024), BIO Web of Conferences 119: 02019,
// doi:10.1051/bioconf/202411902019 (CC BY 4.0).
const GRADE = ['Low grade I', 'Low grade II', 'Medium grade I', 'Medium grade II', 'Super grade I', 'Super grade II'];
const COL = ['Traditional, before', 'Traditional, during', 'Traditional, after', 'Modern, before', 'Modern, during', 'Modern, after'];
// Table 1: retail-to-wholesale marketing margin, IDR/kg.
const MARGIN = [[707, 747, 630, 2117, 1816, 1016], [546, 596, 477, 2479, 1914, 1101], [806, 852, 740, 2546, 2245, 1332],
  [829, 835, 782, 2543, 2125, 1245], [857, 863, 846, 3271, 2271, 1363], [738, 811, 804, 2926, 2141, 1151]];
// Table 3: own-price elasticity of demand, printed as positive numbers.
const ELAS = [[15.15, 14.49, 19.31, 5.91, 6.70, 12.46], [18.92, 17.59, 24.77, 5.16, 6.35, 11.45], [14.67, 13.94, 18.02, 5.51, 6.08, 10.57],
  [14.03, 13.96, 16.79, 5.43, 6.26, 11.01], [15.26, 15.25, 17.33, 4.93, 6.58, 11.24], [17.12, 15.73, 17.60, 5.27, 6.74, 12.69]];
// Table 2: nine reference studies, marketing margin and retailer profit (IDR/kg) and the printed profit margin (%).
const T2 = [['Banyuasin District', 500, 285.71, 57.14], ['Ciherang, Cianjur', 300, 200, 66.67], ['IR 64', 200, 179, 89.50],
  ['OKU Timur', 1300, 784.33, 60.33], ['Pandan Wangi, Cianjur', 1400, 1300, 92.86], ['Demak', 200, 185, 92.50],
  ['Organic rice', 2100, 1820, 86.67], ['Ciherang, Bogor', 300, 255, 85.00], ['Landak District', 1500, 1200, 80.00]];
const PRINTED_AVG = 78.96;

// ---------------------------------------------------------------- 1. what formula made the profit-margin column
const t2rows = T2.map(([nm, mg, pr, pm]) => ({ nm, mg, pr, pm, ratio: (100 * pr) / mg, diff: (100 * pr) / mg - pm }));
const meanOfRatios = t2rows.reduce((s, r) => s + r.ratio, 0) / 9;
const meanOfPrinted = t2rows.reduce((s, r) => s + r.pm, 0) / 9;
const pooled = (100 * t2rows.reduce((s, r) => s + r.pr, 0)) / t2rows.reduce((s, r) => s + r.mg, 0);
const K = meanOfRatios / 100;

// ---------------------------------------------------------------- 2. the Lerner markup each elasticity implies
const MARKUP = ELAS.map((r) => r.map((e) => 100 / e));
const EFLAT = ELAS.flat(), MFLAT = MARKUP.flat();

// ---------------------------------------------------------------- 3. close the two tables into an implied price
// The paper's own equation (5) is (P - MC)/P = 1/|e|.  Reading A: the whole marketing margin is the markup,
// so P = margin x |e|.  Reading B: only the retailer's profit is, so P = K x margin x |e| with K from Table 2.
const PA = MARGIN.map((r, i) => r.map((m, j) => m * ELAS[i][j]));
const PB = MARGIN.map((r, i) => r.map((m, j) => K * m * ELAS[i][j]));
const grades = (col, P) => P.map((r, i) => [GRADE[i], r[col]]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
const band = (i) => (i < 2 ? 0 : i < 4 ? 1 : 2);                      // Low, Medium, Super
const mono = (P) => COL.map((_, j) => {
  const g = [0, 1, 2].map((b) => P.map((r, i) => [band(i), r[j]]).filter(([bb]) => bb === b).map(([, v]) => v));
  return Math.max(...g[0]) < Math.min(...g[1]) && Math.max(...g[1]) < Math.min(...g[2]);
});
const rise = (P, b, a) => P.map((r) => r[a] / r[b] - 1);
const riseTrad = rise(PB, 0, 2), riseMod = rise(PB, 3, 5);
const gap = [[0, 3], [1, 4], [2, 5]].map(([t, m]) => PB.map((r) => r[m] / r[t]));

// ---------------------------------------------------------------- 4. the tool, on a constant-elasticity curve
// Price in units of 10,000 IDR/kg so the reference price is 1 and the numbers are typeable.
const D = (e) => ({ kind: 'ce', A: 1000, e: -e });
const S = { kind: 'ce', A: 1000, e: 1 };
const m0 = market(D(15.15), S);
const loss = [1.01, 1.02, 1.05, 1.1].map((p) => ({ p, q: qAt(D(15.15), p), rev: (p * qAt(D(15.15), p)) / 1000 }));
const incidence = [4.93, 15.15, 24.77].map((e) => {
  const r = policy(D(e), S, { kind: 'tax', amount: 0.001 });
  return { e, share: 100 * r.buyerShare, closed: 100 / (1 + e) };
});
const EE = Array.from({ length: 121 }, (_, i) => 4 + i * 0.2);

// ---------------------------------------------------------------- figures
const fig1 = chart({
  title: 'What the paper’s own markup rule allows',
  xLabel: 'own-price elasticity of demand |e|', yLabel: 'retailer markup, % of the retail price',
  width: 560, height: 310,
  xDomain: [4, 28], yDomain: [0, 22],
  bands: [{ x0: 4.93, x1: 7.17, text: 'modern markets, before and during' }],
  series: [
    { name: '1/|e| from equation (5)', x: EE, y: EE.map((e) => 100 / e) },
    { name: 'the 36 printed elasticities', x: EFLAT, y: MFLAT, kind: 'dots', size: 3 },
  ],
  desc: 'The Lerner markup 1 over the elasticity, with the paper’s 36 printed own-price elasticities marked on it. All fall between 4 and 21 per cent of the retail price.',
});
const fig2 = chart({
  title: 'Retail price implied by the margin and the elasticity together',
  xLabel: 'rice grade', yLabel: 'implied retail price, thousand IDR/kg',
  width: 560, height: 320,
  xDomain: [0.6, 6.4], yDomain: [7.5, 13.5],
  xTicks: [1, 2, 3, 4, 5, 6], xFmt: (v) => ['Low I', 'Low II', 'Med I', 'Med II', 'Sup I', 'Sup II'][v - 1] ?? '',
  series: [0, 1, 2, 3, 4, 5].map((j) => ({
    name: COL[j], x: GRADE.map((_, i) => i + 1), y: PB.map((r) => r[j] / 1000), kind: 'dots', size: 3.4,
    colour: j < 3 ? COLOURS[0] : COLOURS[1], noLegend: j % 3 !== 0, ...(j % 3 === 0 ? { name: j < 3 ? 'traditional markets' : 'modern markets' } : {}),
  })),
  desc: 'The retail price each cell of the paper implies, under the reading that only the retailer profit is the markup. Within every market and period the price rises with the rice grade.',
});
const fig3 = chart({
  title: 'Who absorbs a cost rise at these elasticities',
  xLabel: 'own-price elasticity of demand |e|', yLabel: 'share of a cost rise paid by buyers, %',
  width: 560, height: 300,
  xDomain: [4, 28], yDomain: [0, 20],
  series: [
    { name: 'tool, per-unit tax of 0.1 %', x: EE, y: EE.map((e) => 100 * policy(D(e), S, { kind: 'tax', amount: 0.001 }).buyerShare) },
    { name: 'closed form 1/(1 + |e|)', x: EE, y: EE.map((e) => 100 / (1 + e)), dash: '5 4' },
    { name: 'the 36 printed elasticities', x: EFLAT, y: EFLAT.map((e) => 100 / (1 + e)), kind: 'dots', size: 3, colour: 'var(--ink)' },
  ],
  desc: 'The share of a per-unit cost rise that buyers pay, against the demand elasticity, with a unit-elastic supply curve. At the paper’s elasticities buyers pay between 4 and 17 per cent.',
});

// ---------------------------------------------------------------- write
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'markup', figure(fig1, 'The paper’s equation (5) fixes the retailer markup at 1/|e| of the retail price. Its 36 printed elasticities put that markup between ' + Math.min(...MFLAT).toFixed(2) + ' % (low grade II, traditional, after) and ' + Math.max(...MFLAT).toFixed(2) + ' % (super grade I, modern, before).'));
md = inject(md, 'price', figure(fig2, 'Multiplying each printed marketing margin by its own printed elasticity, and by the profit share of 0.7896 that Table 2 supplies, gives a retail price for all 36 cells. In every one of the six market-and-period columns the three grade bands come out in the right order.'));
md = inject(md, 'incidence', figure(fig3, 'With a unit-elastic supply curve, the buyer’s share of a per-unit cost rise is 1/(1 + |e|). The tool’s numerical answer for a small tax sits on the closed form. At the paper’s elasticities retailers would absorb 83 to 96 % of any cost shock.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- console report
console.log('Table 2: profit / marketing margin against the printed profit margin %');
t2rows.forEach((r) => console.log(`  ${r.nm.padEnd(24)} ${r.mg} / ${r.pr} -> ${r.ratio.toFixed(4)} % (printed ${r.pm}) diff ${r.diff.toFixed(4)}`));
console.log('  worst row disagreement:', Math.max(...t2rows.map((r) => Math.abs(r.diff))).toFixed(4), 'percentage points');
console.log('  mean of the nine ratios  ', meanOfRatios.toFixed(4), ' mean of the nine printed', meanOfPrinted.toFixed(4), ' printed average', PRINTED_AVG);
console.log('  pooled total profit / total margin', pooled.toFixed(4), '(a ratio of means, not what the paper printed)');
console.log('markup 1/|e| across all 36 cells: min', Math.min(...MFLAT).toFixed(2), '% max', Math.max(...MFLAT).toFixed(2), '%');
console.log('  traditional columns:', MARKUP.map((r) => r.slice(0, 3)).flat().reduce((a, b) => Math.min(a, b)).toFixed(2), 'to', MARKUP.map((r) => r.slice(0, 3)).flat().reduce((a, b) => Math.max(a, b)).toFixed(2), '%');
console.log('  modern columns:     ', MARKUP.map((r) => r.slice(3)).flat().reduce((a, b) => Math.min(a, b)).toFixed(2), 'to', MARKUP.map((r) => r.slice(3)).flat().reduce((a, b) => Math.max(a, b)).toFixed(2), '%');
console.log('implied price, reading A (whole margin): ', Math.min(...PA.flat()).toFixed(0), 'to', Math.max(...PA.flat()).toFixed(0), 'IDR/kg');
console.log('implied price, reading B (profit only):  ', Math.min(...PB.flat()).toFixed(0), 'to', Math.max(...PB.flat()).toFixed(0), 'IDR/kg');
console.log('grade order correct in every column? A:', mono(PA).join(' '), ' B:', mono(PB).join(' '));
COL.forEach((c, j) => console.log(`  ${c.padEnd(21)} ${grades(j, PB).join(' < ')}`));
console.log('traditional before -> after price change:', riseTrad.map((v) => (100 * v).toFixed(1) + '%').join(' '), ' mean', (100 * riseTrad.reduce((a, b) => a + b, 0) / 6).toFixed(2) + '%');
console.log('modern before -> after price change:     ', riseMod.map((v) => (100 * v).toFixed(1) + '%').join(' '), ' mean', (100 * riseMod.reduce((a, b) => a + b, 0) / 6).toFixed(2) + '%');
console.log('modern / traditional price ratio, by period:', gap.map((g, k) => `${['before', 'during', 'after'][k]} ${(g.reduce((a, b) => a + b, 0) / 6).toFixed(3)}`).join('  '));
console.log('tool: market at |e| = 15.15 and supply elasticity 1 -> P', m0.P.toFixed(6), 'Q', m0.Q.toFixed(4), 'ed', m0.ed, 'es', m0.es);
loss.forEach((l) => console.log(`  price x${l.p}: quantity ${l.q.toFixed(4)} (${(100 * (l.q / 1000 - 1)).toFixed(2)} %), revenue index ${l.rev.toFixed(4)} (${(100 * (l.rev - 1)).toFixed(2)} %)`));
incidence.forEach((r) => console.log(`  |e| = ${r.e}: tool buyer share ${r.share.toFixed(4)} %, closed form ${r.closed.toFixed(4)} %`));
const aa = arcElasticity(1, 1000, 1.01, qAt(D(15.15), 1.01));
console.log('  arcElasticity(1,1000 -> 1.01,Q):', aa.arc.toFixed(4), ' simple', aa.simple.toFixed(4), ' word:', elasticityWord(elasticity(D(15.15), 1)));
console.log('chart bytes:', fig1.length, fig2.length, fig3.length);
