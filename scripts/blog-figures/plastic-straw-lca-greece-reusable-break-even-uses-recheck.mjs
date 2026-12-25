// Figures for src/blog/discoveries/plastic-straw-lca-greece-reusable-break-even-uses-recheck.md, made with the
// maths of LCA compare (src/lib/sci/lca.ts: totals, breakEven, flips).
// Run: node scripts/blog-figures/plastic-straw-lca-greece-reusable-break-even-uses-recheck.mjs
import fs from 'node:fs';
import { totals, breakEven, flips } from '../../src/lib/sci/lca.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/plastic-straw-lca-greece-reusable-break-even-uses-recheck.md', import.meta.url);

// Stage impacts in kg CO2 eq. per person per year, printed in Section 3.1 of Eleni and Boukouvalas (2025),
// Polymers 17(9): 1235, doi:10.3390/polym17091235 (CC BY 4.0). N = 50 straws is the paper's functional unit.
const N = 50;
const STAGE = {
  plastic: { raw: 5.07e-2, prod: 1.03e-2, eol: 2.30e-2 },
  paper: { raw: 6.64e-2, prod: 3.96e-2, eol: 1.00e-1 },
  metal: { raw: 5.90e-2, prod: 2.50e-2, use: 1.69e-1 },
  glass: { raw: 9.52e-2, prod: 2.55e-2, use: 1.69e-1, eol: 4.13e-2 },
};
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
const MASS = { plastic: 0.5 * N, paper: 2.5 * N, metal: 11, glass: 23 * 2 }; // grams of material behind the raw-materials stage

const life = { A: 100000, B: 1 };
const row = (p, stage, item, factor, perUse) => ({ p, stage, item, amount: 1, factor, perUse, unc: 0 });
const metalRows = (wash) => [
  row('A', 'Materials', 'Stainless steel straw', STAGE.metal.raw, false),
  row('A', 'Production', 'Straw making', STAGE.metal.prod, false),
  row('A', 'Use', 'Dishwashing one straw', wash, true),
  row('B', 'Materials', 'PP granulate', STAGE.plastic.raw / N, true),
  row('B', 'Production', 'Extrusion', STAGE.plastic.prod / N, true),
  row('B', 'End of life', 'Disposal', STAGE.plastic.eol / N, true),
];
const WASH = STAGE.metal.use / N, PERSTRAW = sum(STAGE.plastic) / N;
const base = metalRows(WASH);

const cuts = [0.5, 0.6, 0.7, 0.8, 0.9].map((c) => ({ cut: c, wash: WASH * (1 - c), n: breakEven(metalRows(WASH * (1 - c)), life, 200000) }));

console.log(JSON.stringify({
  sums: Object.fromEntries(Object.entries(STAGE).map(([k, v]) => [k, +sum(v).toFixed(4)])),
  useShare: { metal: +((100 * STAGE.metal.use) / sum(STAGE.metal)).toFixed(1), glass: +((100 * STAGE.glass.use) / sum(STAGE.glass)).toFixed(1) },
  paperOverPlastic: +(sum(STAGE.paper) / sum(STAGE.plastic)).toFixed(3),
  metalTotalIf85: +(0.169 / 0.85).toFixed(4), impliedNonUse: +(0.169 / 0.85 - 0.169).toFixed(4), rawAlone: STAGE.metal.raw,
  perUse: { plasticStraw: +PERSTRAW.toFixed(6), metalWash: +WASH.toFixed(6) },
  intensity: Object.fromEntries(Object.entries(MASS).map(([k, g]) => [k, +(STAGE[k].raw / (g / 1000)).toFixed(3)])),
  at: [1, 50, 100, 1000].map((n) => { const t = totals(base, life, n); return { n, metal: +t.A.toFixed(4), plastic: +t.B.toFixed(4) }; }),
  breakEven: breakEven(base, life, 200000), cutNeeded: +((1 - PERSTRAW / WASH) * 100).toFixed(1),
  cuts: cuts.map((c) => ({ cut: c.cut, wash: +c.wash.toFixed(6), n: c.n })),
  flipsAt50: flips(base, life, 50).map((v) => +v.toFixed(3)),
  costRatio: +(2.81 / 0.30).toFixed(2),
}));

// Figure 1: cumulative kg CO2e against number of uses, metal and glass against plastic and paper.
const ns = Array.from({ length: 101 }, (_, i) => i * 5).slice(1);
const cum = (one, per) => ns.map((n) => +(one + n * per).toFixed(5));
const fig1 = chart({
  title: 'Carbon added up over a straw\'s uses (kg CO₂e)',
  xLabel: 'Number of times a straw is used', yLabel: 'Total kg CO₂ eq.',
  series: [
    { name: 'Steel, washed', kind: 'line', x: ns, y: cum(STAGE.metal.raw + STAGE.metal.prod, WASH) },
    { name: 'Single-use plastic', kind: 'line', x: ns, y: cum(0, PERSTRAW) },
    { name: 'Single-use paper', kind: 'line', x: ns, y: cum(0, sum(STAGE.paper) / N), colour: 'var(--ink)' },
    { name: 'Steel, 70 % cleaner wash', kind: 'line', x: ns, y: cum(STAGE.metal.raw + STAGE.metal.prod, WASH * 0.3), dash: '5 4', colour: 'var(--muted)' },
  ],
  xDomain: [0, 500], yDomain: [0, 2.0],
  desc: 'Carbon added up against the number of uses. The steel straw line starts at 0.084 kg CO2 eq. and rises faster than the single-use plastic line, so the two never cross. With a 70 per cent cleaner wash the steel line crosses the plastic line at 127 uses.',
  height: 300,
});

// Figure 2: break-even number of uses against how much cleaner the wash is, straight from breakEven().
const sweep = [];
for (let c = 50; c <= 95; c += 1) { const n = breakEven(metalRows(WASH * (1 - c / 100)), life, 200000); if (Number.isFinite(n)) sweep.push([c, n]); }
const fig2 = chart({
  title: 'Break-even uses against a cleaner wash',
  xLabel: 'Cut in the washing carbon per use (%)', yLabel: 'Uses before steel beats plastic',
  series: [{ name: '', noLegend: true, kind: 'line', x: sweep.map((s) => s[0]), y: sweep.map((s) => s[1]) }],
  xDomain: [50, 95], yDomain: [0, 1200],
  vlines: [{ x: 50.3, text: 'below a 50.3 % cut: never', left: false }],
  desc: 'The break-even number of uses falls steeply as the washing burden is cut. Below a 50.3 per cent cut there is no break-even at all; a 60 per cent cut gives 257 uses, a 70 per cent cut 127 and a 90 per cent cut 63.',
  height: 290,
});

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cumulative', figure(fig1, 'Figure 1. The paper\'s own stage values added up over a straw\'s uses, with the LCA compare maths. The steel straw begins one plastic-straw-year ahead and then gains carbon twice as fast per use as a fresh plastic straw costs, so the lines never meet. The dashed line is the same steel straw with a 70 % cleaner wash (our scenario), which does cross, at 127 uses.'));
  md = inject(md, 'breakeven', figure(fig2, 'Figure 2. The break-even number of uses the tool finds as the washing burden per use is cut, from the paper\'s dishwashing figure. Our scenario, not the paper\'s.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
