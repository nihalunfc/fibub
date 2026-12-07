// Figures for src/blog/discoveries/reduced-salt-fibre-bread-recipes-bakers-percentages-checked-1-2-percent-salt-is-1-0-in-the-dough.md,
// made with the maths of the Baker's percentage calculator (#T1226, src/lib/everyday/bakers-percentage-calculator.ts).
// Run: node scripts/blog-figures/reduced-salt-fibre-bread-recipes-bakers-percentages-checked-1-2-percent-salt-is-1-0-in-the-dough.mjs
import fs from 'node:fs';
import { fromDough, totalPct } from '../../src/lib/everyday/bakers-percentage-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/reduced-salt-fibre-bread-recipes-bakers-percentages-checked-1-2-percent-salt-is-1-0-in-the-dough.md', import.meta.url);

// From the paper: Boudrag, Arendt and Zannini (2026), Foods 15: 2343, doi:10.3390/foods15132343 (CC BY 4.0), Table A1.
// Each recipe is given twice: on a flour + fibre basis (FF, the baker's percentage, flour + fibres = 100) and as a
// percentage of the whole recipe (WR). Here we type the FF column into the tool and compare its answer with WR.
// In the tool, "flour" is the 100 % base, so for the fibre breads it stands for flour + oat fibre + beta-glucan +
// cellulose + pectin (82.8 + 7.6 + 5.2 + 3.0 + 1.4 = 100.0 FF); gluten, sugar and oil are "other ingredients".
const FIBRES = [['flour', 82.8], ['oat fibre', 7.6], ['beta-glucan', 5.2], ['cellulose', 3.0], ['pectin', 1.4]];
const R = [
  { id: 'White, 0 %', fibre: false, hyd: 64.4, salt: 0, wr: { flour: 58.3, salt: 0, sugar: 1.2, yeast: 1.2, oil: 1.9, water: 37.5 } },
  { id: 'White, 0.3 %', fibre: false, hyd: 62.8, salt: 0.4, wr: { flour: 58.7, salt: 0.3, sugar: 1.2, yeast: 1.2, oil: 1.9, water: 36.9 } },
  { id: 'White, 1.2 %', fibre: false, hyd: 60.3, salt: 1.9, wr: { flour: 59.0, salt: 1.1, sugar: 1.2, yeast: 1.2, oil: 1.9, water: 35.6 } },
  { id: 'Fibre, 0 %', fibre: true, hyd: 88.4, salt: 0, wr: { flour: 41.4, 'oat fibre': 3.8, 'beta-glucan': 2.6, cellulose: 1.5, pectin: 0.7, gluten: 2.2, salt: 0, sugar: 1.0, yeast: 1.0, oil: 1.6, water: 44.2 } },
  { id: 'Fibre, 0.3 %', fibre: true, hyd: 85.6, salt: 0.5, wr: { flour: 41.9, 'oat fibre': 3.8, 'beta-glucan': 2.6, cellulose: 1.5, pectin: 0.7, gluten: 2.2, salt: 0.3, sugar: 1.0, yeast: 1.0, oil: 1.6, water: 43.3 } },
  { id: 'Fibre, 1.2 %', fibre: true, hyd: 83.1, salt: 2.0, wr: { flour: 42.1, 'oat fibre': 3.9, 'beta-glucan': 2.6, cellulose: 1.5, pectin: 0.7, gluten: 2.2, salt: 1.0, sugar: 1.0, yeast: 1.0, oil: 1.6, water: 42.3 } },
];
const formula = (x, salt = x.salt) => ({ hydration: x.hyd, salt, yeast: 2, starter: 0, starterHyd: 100, extras: [{ name: 'sugar', pct: 2 }, { name: 'oil', pct: 3.2 }, ...(x.fibre ? [{ name: 'gluten', pct: 4.4 }] : [])] });
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;

const LOAF = 450; // g of dough per tin, from the paper's Methods
let entries = 0, match = 0; const misses = [];
const recipes = R.map((x) => {
  const f = formula(x), per100 = fromDough(100, f), loaf = fromDough(LOAF, f);
  const tool = { salt: per100.salt, sugar: per100.extras[0].g, yeast: per100.yeast, oil: per100.extras[1].g, water: per100.water };
  if (x.fibre) { tool.gluten = per100.extras[2].g; for (const [n, p] of FIBRES) tool[n] = (per100.flour * p) / 100; } else tool.flour = per100.flour;
  for (const [k, v] of Object.entries(x.wr)) { entries++; if (Math.abs(r1(tool[k]) - v) < 1e-9) match++; else misses.push({ recipe: x.id, item: k, paper: v, tool: r3(tool[k]) }); }
  return { id: x.id, total: r1(totalPct(f)), saltDough: r3(per100.salt), saltLoaf: r2(loaf.salt), flourLoaf: r1(loaf.flour), waterLoaf: r1(loaf.water) };
});
// Rounding budget for the one salt cell that does not match: FF salt printed 0.4 could be 0.35 to 0.45.
const w03 = R[1], wrOf = (s) => fromDough(100, formula(w03, s)).salt;
const budget = { ffLo: 0.35, ffHi: 0.45, wrLo: r3(wrOf(0.35)), wrHi: r3(wrOf(0.45)) };
let lo = 0.35, hi = 0.45; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (wrOf(m) < 0.25) lo = m; else hi = m; }
budget.ffNeeded = r3(lo); // smallest FF salt that prints as WR 0.3
// What the "1.2 %" label would mean per 100 g of baked bread: bake loss that turns dough salt into 1.2 g/100 g.
const loss = (saltDough) => r1((1 - saltDough / 1.2) * 100);
const label = { white: loss(recipes[2].saltDough), fibre: loss(recipes[5].saltDough) };
const out = { entries, match, misses, recipes, budget, label, fibreVsWhite: r1((1 - recipes[5].saltLoaf / recipes[2].saltLoaf) * 100) };
console.log(JSON.stringify(out, null, 1));

// Figure 1: salt in a 450 g dough piece against the baker's-percentage salt, for the white and the fibre formula.
const ss = Array.from({ length: 41 }, (_, i) => i * 0.05);
const fig1 = chart({
  title: 'Salt in one 450 g dough piece',
  xLabel: "Salt as a baker's percentage (% of flour + fibre)", yLabel: 'Salt in the tin (g)',
  series: [
    { name: 'White (water 60.3 %)', x: ss, y: ss.map((s) => r3(fromDough(LOAF, formula(R[2], s)).salt)), kind: 'line' },
    { name: 'Fibre (water 83.1 %)', x: ss, y: ss.map((s) => r3(fromDough(LOAF, formula(R[5], s)).salt)), kind: 'line' },
    { name: 'Paper recipes', x: [0.4, 1.9, 0.5, 2.0], y: [recipes[1].saltLoaf, recipes[2].saltLoaf, recipes[4].saltLoaf, recipes[5].saltLoaf], kind: 'dots', colour: 'var(--ink)', size: 3.4 },
  ],
  xDomain: [0, 2], yDomain: [0, 5.5],
  desc: 'Salt in a 450 g piece of dough rises in a straight line with the baker’s percentage, but the wetter fibre formula holds less salt per gram of dough: the two recipes called 1.2 % hold 5.05 g and 4.58 g.',
});
// Figure 2: the same salt as a share of the dough, for the four salted recipes, against the label.
const fig2 = chart({
  title: 'What the salt labels hold, per 100 g of dough',
  xLabel: 'Salt level named in the paper (% w/w)', yLabel: 'Salt in the dough (g per 100 g)',
  series: [
    { name: 'Label = dough', x: [0, 1.3], y: [0, 1.3], kind: 'line', colour: 'var(--muted)', dash: '5 4' },
    { name: 'White', x: [0.3, 1.2], y: [recipes[1].saltDough, recipes[2].saltDough], kind: 'dots', size: 4 },
    { name: 'Fibre', x: [0.3, 1.2], y: [recipes[4].saltDough, recipes[5].saltDough], kind: 'dots', size: 4 },
  ],
  xDomain: [0, 1.3], yDomain: [0, 1.3],
  desc: 'Both 0.3 % recipes hold about 0.24 to 0.25 g of salt per 100 g of dough, and the 1.2 % recipes hold 1.12 g (white) and 1.02 g (fibre), below the line where label and dough agree.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'loaf', figure(fig1, "Figure 1. Salt in one 450 g piece of dough against the salt percentage on a flour + fibre basis, worked out with the Baker's percentage calculator's maths for the paper's white and fibre formulas. Dots: the paper's four salted recipes."));
md = inject(md, 'labels', figure(fig2, "Figure 2. Grams of salt per 100 g of dough in the paper's salted recipes, from the same maths, against the salt level each recipe is named for. On the dashed line the name and the dough would agree."));
fs.writeFileSync(ART, md);
