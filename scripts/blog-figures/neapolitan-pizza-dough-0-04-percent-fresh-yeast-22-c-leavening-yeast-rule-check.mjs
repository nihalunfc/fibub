// Figures for src/blog/discoveries/neapolitan-pizza-dough-0-04-percent-fresh-yeast-22-c-leavening-yeast-rule-check.md,
// made with the Pizza dough calculator's own maths (recipe, idyPercent, STYLES, YEAST_X in
// src/lib/everyday/pizza-dough-calculator.ts).
// Run: node scripts/blog-figures/neapolitan-pizza-dough-0-04-percent-fresh-yeast-22-c-leavening-yeast-rule-check.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { recipe, idyPercent, STYLES, YEAST_X } from '../../src/lib/everyday/pizza-dough-calculator.ts';
const ART = new URL('../../src/blog/discoveries/neapolitan-pizza-dough-0-04-percent-fresh-yeast-22-c-leavening-yeast-rule-check.md', import.meta.url);

// Paper: Covino, Sorrentino, Di Pierro, Masi (2023), Foods 12(7): 1407, doi:10.3390/foods12071407 (CC BY 4.0).
// Dough as % of the whole dough: 60.35 flour, 37.72 water, 1.88 salt, 0.04 fresh yeast; 250 g balls; 22 C, 80 % RH.
// Volume: Vt/V0 about 1.3 at 8 h, doubled at 16 h, tripled at 24 h (Conclusions) or 30 h (Results).
const D = { flour: 60.35, water: 37.72, salt: 1.88, yeast: 0.04 };
const sum = D.flour + D.water + D.salt + D.yeast;
const bp = (x) => (100 * x) / D.flour;
const B = { hyd: bp(D.water), salt: bp(D.salt), yeast: bp(D.yeast) };
console.log('sum of printed %', sum.toFixed(2), '; baker\'s %: hydration', B.hyd.toFixed(3), 'salt', B.salt.toFixed(3), 'fresh yeast', B.yeast.toFixed(4), '(instant-dry equivalent', (B.yeast / YEAST_X.fresh).toFixed(4), ')');
// Rounding budget for the yeast: 0.04 printed to two decimals could be 0.035 to 0.045.
console.log('fresh yeast range from rounding', bp(0.035).toFixed(4), 'to', bp(0.045).toFixed(4));
console.log('tool Neapolitan preset', JSON.stringify(STYLES.neapolitan));
// The paper's dough typed into the tool: 4 balls of 250 g, hydration 62.5, salt 3.12, 24 h at 22 C, fresh yeast.
const T = recipe({ balls: 4, ball: 250, hyd: 62.5, salt: 3.12, oil: 0, sugar: 0, hours: 24, tempC: 22, yeast: 'fresh' });
console.log('tool, 4 x 250 g at 62.5/3.12, 24 h 22 C fresh:', `flour ${T.flour.toFixed(2)} water ${T.water.toFixed(2)} salt ${T.salt.toFixed(2)} yeast ${T.yeast.toFixed(3)} g (${T.yeastPct.toFixed(4)} %, idy ${T.idyPct.toFixed(4)} %), total ${T.total.toFixed(3)} %`);
console.log('paper grams for 1000 g:', Object.entries(D).map(([k, v]) => `${k} ${(10 * v).toFixed(2)}`).join(', '));
for (const h of [16, 24, 30, 48]) {
  const t = recipe({ balls: 4, ball: 250, hyd: 62.5, salt: 3.12, oil: 0, sugar: 0, hours: h, tempC: 22, yeast: 'fresh' });
  console.log(`tool at ${h} h, 22 C: fresh ${t.yeastPct.toFixed(4)} % = ${(t.yeastPct / B.yeast).toFixed(2)} x the paper's; grams for 1 kg dough ${t.yeast.toFixed(2)}`);
}
// The rule is yeast x hours x 2^((T-20)/10) = K, with K = 2.4 for instant dry (7.2 for fresh). Invert it for the paper.
const K = 2.4 * YEAST_X.fresh, f22 = Math.pow(2, 0.2);
const hRule = K / (B.yeast * f22), tRule = 20 + 10 * Math.log2(K / (24 * B.yeast));
console.log('rule: paper yeast at 22 C matches a rise of', hRule.toFixed(1), 'h; for 24 h it would need', tRule.toFixed(1), 'C');
console.log('check idyPercent at that time:', (YEAST_X.fresh * idyPercent(hRule, 22)).toFixed(4));
for (const [h, what] of [[8, '1.3x'], [16, 'doubled'], [24, 'tripled (Conclusions)'], [30, 'tripled (Results)']]) {
  const k = B.yeast * h * f22;
  console.log(`paper ${what} at ${h} h: fresh yeast-hours at 20 C equivalent ${k.toFixed(3)}; rule K ${K} is ${(K / k).toFixed(2)} x`);
}
console.log('lower clamp: instant 0.02 % = fresh', (0.02 * YEAST_X.fresh).toFixed(3), '%; paper idy-equivalent', (B.yeast / 3).toFixed(4));
console.log('rule at 4 C 24 h', idyPercent(24, 4).toFixed(4), '; 20 C 24 h', idyPercent(24, 20).toFixed(4));
// A rule recalibrated to the paper (our suggestion): K so that the paper's yeast is "doubled" or "tripled" at 22 C.
for (const h of [16, 24]) { const k = (B.yeast / 3) * h * f22; console.log(`K_idy that makes the paper's dough a ${h} h rise: ${k.toFixed(3)}; 24 h at 4 C would then be ${(k / (24 * Math.pow(2, -1.6))).toFixed(3)} % idy`); }

// Figure 1: the tool's fresh-yeast % against rise time at 22 C and at 4 C, with the paper's yeast as a dot per milestone.
const hs = Array.from({ length: 89 }, (_, i) => 8 + i);
const fy = (h, t) => YEAST_X.fresh * idyPercent(h, t);
const fig1 = chart({
  title: 'Fresh yeast the tool asks for, against rise time',
  xLabel: 'Rise time (hours)', yLabel: 'Fresh yeast (% of flour)',
  series: [
    { name: 'Tool at 22 °C', kind: 'line', x: hs, y: hs.map((h) => +fy(h, 22).toFixed(4)) },
    { name: 'Tool at 4 °C (fridge)', kind: 'line', x: hs, y: hs.map((h) => +fy(h, 4).toFixed(4)), dash: '6 4' },
    { name: 'Paper, 22 °C', kind: 'dots', x: [16, 24, 30], y: [B.yeast, B.yeast, B.yeast], size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [8, 96], yDomain: [0, 1.2], xTicks: [8, 16, 24, 36, 48, 72, 96], yTicks: [0, 0.2, 0.4, 0.6, 0.8, 1, 1.2],
  vlines: [{ x: hRule, text: `rule's match: ${hRule.toFixed(0)} h`, left: true }],
  desc: `The tool's fresh-yeast amount falls with rise time. At 22 °C it asks for 0.26 % for 24 h; the paper used 0.066 % and its dough doubled at 16 h and tripled by 24 to 30 h. The rule only reaches the paper's amount at ${hRule.toFixed(0)} hours.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'yeast', figure(fig1, `Figure 1. Fresh yeast from the Pizza dough calculator's rule (idyPercent × 3) at 22 °C and at 4 °C. Black dots: the paper's 0.066 % of flour at 22 °C, placed at the times its dough doubled (16 h) and tripled (24 h in the Conclusions, 30 h in the Results). The rule meets the paper's amount only at about ${hRule.toFixed(0)} hours.`));
fs.writeFileSync(ART, md);
