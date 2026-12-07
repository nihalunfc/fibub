// Figures for src/blog/discoveries/insulated-concrete-block-bahrain-r-value-plaster-adds-more-than-series-sum.md, made with the maths of the
// Insulation calculator (#T1213). Its maths lives inside src/tools/insulation-calculator/Tool.astro; the lines below marked COPIED are
// copied from that file line for line (the RSI constant, rOf, the layer sum, U = RSI / R and the heat flow at 20 degrees).
// Run: node scripts/blog-figures/insulated-concrete-block-bahrain-r-value-plaster-adds-more-than-series-sum.mjs   (rewrites the chart inside the article)
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/insulated-concrete-block-bahrain-r-value-plaster-adds-more-than-series-sum.md', import.meta.url);

// COPIED from src/tools/insulation-calculator/Tool.astro
const RSI = 5.678263, IN = 25.4;
const rOf = (m, t) => (m[2] !== null ? m[2] : (m[1] * t) / IN); // metric mode: thickness in mm, k = IN
const total = (layers) => layers.map((l) => rOf(l.m, l.t)).reduce((a, b) => a + b, 0);
const uOf = (R) => RSI / R; // W/m2K from an R in ft2·°F·h/BTU
const wattsAt20 = (R, area) => (RSI / R) * area * 20;
// (end of copied lines)

// Inputs from the paper: Modi P. A. et al. (2024), Buildings 14(7): 2012, doi:10.3390/buildings14072012 (CC BY 4.0).
// 400 x 200 x 200 mm insulated concrete block; EPS k 0.034, concrete k 2.25 W/m K; plaster 2 x 25 mm at k 0.08 W/m K;
// numerical R 0.9124 (block), 1.6363 (with plaster); optimised block (+30 mm rear insert) 1.0583 and 1.8110; experimental 0.8908,
// manufacturer 0.86 m2 K/W; numerical cold face 20.741 C, heat flux 21.974 W/m2; hot face 40.79 C (numerical), 40.318 C (experimental);
// printed: plaster improves R by 79.34 %; optimisation by 10.67 %; deviations 2.411 % and 5.743 %.
const P = { block: 0.9124, blockP: 1.6363, opt: 1.0583, optP: 1.8110, exp: 0.8908, man: 0.86, tc: 20.741, q: 21.974, thN: 40.79, thE: 40.318, kP: 0.08, tP: 25 };
const toIP = (rsi) => rsi * RSI;
// Fixed-R layers carry the paper's own block R (the tool's "air film" kind of entry): [name, R per inch, fixed R]
const blockLayer = (rsi) => ({ m: ['block (paper)', 0, toIP(rsi)], t: 0 });
const plaster = (k) => ({ m: ['plaster', (IN / 1000 / k) * RSI, null], t: P.tP }); // R per inch for conductivity k
const series = (rsi, k) => total([blockLayer(rsi), plaster(k), plaster(k)]) / RSI;
const plasterR = 2 * (P.tP / 1000) / P.kP;
const res = {
  plasterR: +plasterR.toFixed(4),
  seriesBlock: +series(P.block, P.kP).toFixed(4), seriesOpt: +series(P.opt, P.kP).toFixed(4),
  extraBlock: +(P.blockP - series(P.block, P.kP)).toFixed(4), extraOpt: +(P.optP - series(P.opt, P.kP)).toFixed(4),
  addedBlock: +(P.blockP - P.block).toFixed(4), addedOpt: +(P.optP - P.opt).toFixed(4),
  kForPrinted: +(2 * P.tP / 1000 / (P.blockP - P.block)).toFixed(4), kForPrintedOpt: +(2 * P.tP / 1000 / (P.optP - P.opt)).toFixed(4),
  pctPlaster: +((P.blockP / P.block - 1) * 100).toFixed(2), pctOptBare: +((P.opt / P.block - 1) * 100).toFixed(2), pctOptPlastered: +((P.optP / P.blockP - 1) * 100).toFixed(2),
  rNum: +((P.thN - P.tc) / P.q).toFixed(4), rExp: +((P.thE - P.tc) / P.q).toFixed(4),
  devExp: +((P.block - P.exp) / P.exp * 100).toFixed(3), devExp2: +((P.block - 0.8909) / 0.8909 * 100).toFixed(3), devMan: +((P.block - P.man) / P.block * 100).toFixed(3),
  U: Object.fromEntries(Object.entries({ block: P.block, blockP: P.blockP, opt: P.opt, optP: P.optP }).map(([k, r]) => [k, +uOf(toIP(r)).toFixed(3)])),
  w20: +wattsAt20(toIP(P.block), 1).toFixed(2),
  cement: { k: 0.72, series: +series(P.block, 0.72).toFixed(4), pct: +((series(P.block, 0.72) / P.block - 1) * 100).toFixed(2) },
  // Check-it-yourself layers in the real tool: polyiso (R 6 per inch) standing in for the block, EPS (R 4 per inch) for the plaster
  tool: (() => { const tb = +(toIP(P.block) / 6 * IN).toFixed(1), tp = +(toIP(plasterR) / 4 * IN).toFixed(1); const R1 = 6 * tb / IN, R2 = R1 + 4 * tp / IN; return { polyisoMm: tb, epsMm: tp, R1: +R1.toFixed(2), RSI1: +(R1 / RSI).toFixed(2), U1: +(RSI / R1).toFixed(3), add: +(4 * tp / IN).toFixed(2), R2: +R2.toFixed(2), RSI2: +(R2 / RSI).toFixed(2), U2: +(RSI / R2).toFixed(3), w20: Math.round(RSI / R1 * 20) }; })(),
};
console.log(JSON.stringify(res, null, 1));

const K = Array.from({ length: 60 }, (_, i) => 0.04 + i * 0.016);
const fig1 = chart({
  title: 'Block plus 2 x 25 mm plaster: R against plaster conductivity', xLabel: 'Plaster conductivity k (W/m K)', yLabel: 'R (m² K/W)',
  series: [
    { name: 'Series sum, original block', kind: 'line', x: K, y: K.map((k) => +series(P.block, k).toFixed(4)) },
    { name: 'Series sum, optimised block', kind: 'line', x: K, y: K.map((k) => +series(P.opt, k).toFixed(4)) },
    { name: 'Paper (3D model)', kind: 'dots', x: [P.kP, P.kP], y: [P.blockP, P.optP], colour: 'var(--ink)', size: 4 },
  ],
  xDomain: [0, 1], yDomain: [0.8, 2.2],
  hlines: [{ y: P.block, text: 'Bare block 0.9124' }],
  desc: `R-value of the block with two 25 mm plaster layers, by the Insulation calculator's series rule, as the plaster conductivity changes. At the paper's 0.08 W/m K the rule gives ${series(P.block, P.kP).toFixed(3)} and ${series(P.opt, P.kP).toFixed(3)}; the paper's model gives 1.636 and 1.811. At 0.72, a dense plaster (our assumption), the plaster adds only ${(series(P.block, 0.72) - P.block).toFixed(3)}.`, height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'plaster', figure(fig1, 'Figure 1. The Insulation calculator\'s series rule (lines) and the paper\'s 3D results (dots) for the plastered blocks. The paper\'s values sit 0.10 and 0.13 m² K/W above the simple sum, and the whole gain shrinks to a few per cent if the plaster is a dense one. Recomputation from the paper\'s stated values.'));
  fs.writeFileSync(ART, md);
  console.log('Chart written:', (fig1.length / 1024).toFixed(1) + ' KB');
}
