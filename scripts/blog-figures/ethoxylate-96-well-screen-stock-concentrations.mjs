// Figures and every number for src/blog/discoveries/ethoxylate-96-well-screen-stock-concentrations.md
// Made with the maths of the Crystallisation screen designer (src/lib/sci/crystalscreen.ts): design, levels,
// stocksOf, factorErrors, baseFraction, highFraction, mixPH, withSpare, dropFactor.
// Run: node scripts/blog-figures/ethoxylate-96-well-screen-stock-concentrations.mjs
import fs from 'node:fs';
import { design, levels, stocksOf, factorErrors, baseFraction, highFraction, mixPH, withSpare, dropFactor } from '../../src/lib/sci/crystalscreen.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ethoxylate-96-well-screen-stock-concentrations.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs, all printed in Tables 1 and 2 and the Methods of
// Demmer U, Lemaire ON, Belhamri M, Ermler U (2023), Crystals 13(10): 1519,
// doi:10.3390/cryst13101519 (CC BY 4.0).
// ---------------------------------------------------------------------------
const POLYMERS = ['GE 1000', 'TMPE 1014', 'GEPT 2600'];
const POLY_LEVELS = [15, 25, 35, 45];      // % w/v in the reservoir
const POLY_STOCK = 60;                      // % w/v, the stated polymer stock
const BUFFERS = [
  { name: 'MES', pH: 6.5, pKa: 6.10 },
  { name: 'HEPES', pH: 7.5, pKa: 7.48 },
  { name: 'TRIS', pH: 8.5, pKa: 8.06 },
];
const BUFFER_FINAL = 0.1, BUFFER_STOCK = 1;  // M
const ADDITIVES = [                          // name, final concentration, unit
  { name: 'MgCl2', final: 0.05, unit: 'M' },
  { name: 'CaCl2', final: 0.1, unit: 'M' },
  { name: 'NDSB-256', final: 0.15, unit: 'M' },
  { name: '(NH4)2SO4', final: 0.2, unit: 'M' },
  { name: 'KSCN', final: 0.2, unit: 'M' },
  { name: 'TMAO', final: 0.2, unit: 'M' },
  { name: 'Ectoine', final: 0.25, unit: 'M' },
  { name: 'KCl', final: 0.4, unit: 'M' },
  { name: 'D-(+)-trehalose', final: 0.4, unit: 'M' },
  { name: 'L-arginine', final: 0.05, unit: 'M' },
  { name: 'L-glutamate', final: 0.05, unit: 'M' },
];
const NEAT = [                                // the two liquids, added from the neat liquid
  { name: 'Propane-1,2-diol', final: 10, unit: '% v/v', stock: 100 },
  { name: 'Glycerol', final: 5, unit: '% v/v', stock: 100 },
];
const DROPS = [[100, 100], [300, 300], [600, 600]];  // protein + reservoir, nanolitres
const CONDITIONS = 96, HITS = 63, PROTEINS = 13, STRUCTURES = 7;
const WELL = 100;                             // OUR ASSUMPTION: µL of reservoir solution per condition
const MIN_PIP = 1;                            // OUR ASSUMPTION: smallest volume pipetted by hand, µL

const r3 = (x) => Math.round(x * 1000) / 1000;
const sum = (a) => a.reduce((x, y) => x + y, 0);

// ---------------------------------------------------------------------------
// 1. The polymer axis. A 24-well plate has four rows, which is exactly the paper's four levels.
// ---------------------------------------------------------------------------
const fourLevels = levels(POLY_LEVELS[0], POLY_LEVELS[3], 4);
const levelsMatch = fourLevels.join(',') === POLY_LEVELS.join(',');
const logLevels = levels(POLY_LEVELS[0], POLY_LEVELS[3], 4, 'log').map(r3);

// One design per additive: polymer down the rows, buffer and additive the same in every well.
const build = (add, addStock, buffer = BUFFERS[1]) => [
  { kind: 'conc', name: 'Ethoxylate polymer', unit: '% w/v', stock: POLY_STOCK, from: POLY_LEVELS[0], to: POLY_LEVELS[3], dir: 'row', spacing: 'lin' },
  { kind: 'conc', name: `${buffer.name} pH ${buffer.pH}`, unit: 'M', stock: BUFFER_STOCK, from: BUFFER_FINAL, to: BUFFER_FINAL, dir: 'all', spacing: 'lin' },
  { kind: 'conc', name: add.name, unit: add.unit, stock: addStock, from: add.final, to: add.final, dir: 'all', spacing: 'lin' },
];
const atOneMolar = ADDITIVES.map((a) => {
  const d = design(build(a, 1), { size: 24, volume: WELL, minPip: MIN_PIP });
  const byRow = [0, 1, 2, 3].map((r) => d.wells.find((w) => w.r === r && w.c === 0));
  return { add: a, design: d, byRow, over: d.over.length, overRows: byRow.filter((w) => w.over).map((w) => w.values[0]) };
});
const neatRuns = NEAT.map((n) => {
  const d = design(build({ name: n.name, final: n.final, unit: n.unit }, n.stock), { size: 24, volume: WELL, minPip: MIN_PIP });
  const byRow = [0, 1, 2, 3].map((r) => d.wells.find((w) => w.r === r && w.c === 0));
  return { add: n, byRow, over: d.over.length };
});
// The room each polymer level leaves, and the stock strength an additive then needs.
const roomAt = (pct) => 1 - pct / POLY_STOCK - BUFFER_FINAL / BUFFER_STOCK;
const needStock = (final, pct) => final / roomAt(pct);
const needed = ADDITIVES.map((a) => ({ name: a.name, final: a.final, need: POLY_LEVELS.map((p) => r3(needStock(a.final, p))) }));
const overOneMolar = ADDITIVES.filter((a) => needStock(a.final, 45) > 1);
// What the stated 60 % polymer stock can carry at 45 %.
const polyMinStock = (addFinal, addStock) => 45 / (1 - BUFFER_FINAL / BUFFER_STOCK - addFinal / addStock);
const polyNeedFor02From1M = polyMinStock(0.2, 1);
const polyNeedFor04From1M = polyMinStock(0.4, 1);

// Water left in a 100 µL well, across the polymer range, for a few additive strengths from a 1 M stock.
const pcts = [];
for (let p = 15; p <= 45.001; p += 0.25) pcts.push(r3(p));
const waterFor = (final) => pcts.map((p) => {
  const w = WELL * (1 - p / POLY_STOCK - BUFFER_FINAL / BUFFER_STOCK - final / 1);
  return w >= -40 ? r3(w) : null;
});
const curves = [0.05, 0.2, 0.4].map((f) => ({ final: f, y: waterFor(f) }));
const zeroAt = (final) => r3(POLY_STOCK * (1 - BUFFER_FINAL / BUFFER_STOCK - final));

// ---------------------------------------------------------------------------
// 2. The pH side. Each buffer is used once, near its own pKa.
// ---------------------------------------------------------------------------
const bufRows = BUFFERS.map((b) => ({ ...b, f: baseFraction(b.pH, b.pKa), off: r3(Math.abs(b.pH - b.pKa)), cap: r3(baseFraction(b.pH, b.pKa) * (1 - baseFraction(b.pH, b.pKa)) / 0.25) }));
const worstOff = Math.max(...bufRows.map((b) => b.off));
// One buffer across the whole range instead: HEPES stocks at pH 6.5 and 8.5.
const hep = BUFFERS[1];
const oneBuffer = [6.5, 7.5, 8.5].map((pH) => ({ pH, f: r3(baseFraction(pH, hep.pKa)), cap: r3(baseFraction(pH, hep.pKa) * (1 - baseFraction(pH, hep.pKa)) / 0.25), x: r3(highFraction(pH, 6.5, 8.5, hep.pKa)) }));
const backPH = [0, 0.25, 0.5, 0.75, 1].map((x) => ({ x, pH: r3(mixPH(x, 6.5, 8.5, hep.pKa)) }));
const phGrid = [];
for (let p = 5.0; p <= 10.001; p += 0.05) phGrid.push(r3(p));
// A pH factor the tool would refuse: a 6.5 to 8.5 axis asked of stocks that do not reach it.
const badFactor = { kind: 'ph', name: 'HEPES', unit: 'M', stock: 1, final: 0.1, pHlo: 7.0, pHhi: 8.0, pKa: 7.48, from: 6.5, to: 8.5, dir: 'row', mix: 'hh' };
const refusal = factorErrors(badFactor, 1);
const weakStock = factorErrors({ kind: 'conc', name: 'Ethoxylate polymer', unit: '% w/v', stock: 40, from: 15, to: 45, dir: 'row', spacing: 'lin' }, 0);

// ---------------------------------------------------------------------------
// 3. The drop, and the plate's shopping list.
// ---------------------------------------------------------------------------
const factors = DROPS.map(([p, res]) => ({ drop: `${p} + ${res} nl`, f: dropFactor(p, res) }));
const startSees = POLY_LEVELS.map((p) => r3(p * dropFactor(100, 100)));
const kcl = atOneMolar.find((x) => x.add.name === 'KCl');
const demo = design(build({ name: 'KCl', final: 0.4, unit: 'M' }, 3), { size: 24, volume: WELL, minPip: MIN_PIP });
const demoStocks = stocksOf(build({ name: 'KCl', final: 0.4, unit: 'M' }, 3));
const plateTotals = demo.totals.map(r3);
const withSpare10 = demo.totals.map((t) => withSpare(t * (CONDITIONS / 24), 10));
const small = design(build({ name: 'MgCl2', final: 0.05, unit: 'M' }, 10), { size: 24, volume: WELL, minPip: MIN_PIP });

// ---------------------------------------------------------------------------
// Figure 1: water left in the well across the polymer range.
// ---------------------------------------------------------------------------
const fig1 = chart({
  title: 'Room left in a 100 µL condition',
  xLabel: 'polymer in the reservoir (% w/v, from a 60 % stock)',
  yLabel: 'water left (µL)',
  width: 560, height: 290,
  xDomain: [15, 45], yDomain: [-30, 60],
  series: curves.map((c, i) => ({ name: `additive ${c.final} M from a 1 M stock`, x: pcts, y: c.y, kind: 'line', colour: ['var(--muted)', 'var(--c-tools)', 'var(--ink)'][i] })),
  hlines: [{ y: 0, text: 'nothing left to add' }],
  vlines: POLY_LEVELS.map((p) => ({ x: p, text: `${p} %`, dy: 150 })),
  desc: 'With a 0.4 M additive from a 1 M stock the well is already full at 36 per cent polymer, below the screen top level of 45 per cent.',
});

// ---------------------------------------------------------------------------
// Figure 2: the stock each additive needs at each polymer level.
// ---------------------------------------------------------------------------
const fig2 = chart({
  title: 'Stock strength each additive needs',
  xLabel: 'additive, weakest final concentration first',
  yLabel: 'smallest usable stock (M)',
  width: 560, height: 300,
  xDomain: [0.5, needed.length + 0.5], yDomain: [0, 3.2],
  xTicks: [1, 3, 5, 7, 9, 11],
  series: POLY_LEVELS.map((p, i) => ({
    name: `${p} % polymer`,
    x: needed.map((_, k) => k + 1),
    y: needed.map((n) => (n.need[i] <= 3.2 ? n.need[i] : null)),
    kind: 'dots', size: 3.4 - i * 0.3, colour: ['var(--muted)', 'var(--muted)', 'var(--c-tools)', 'var(--ink)'][i],
    noLegend: i === 1 || i === 0,
  })),
  hlines: [{ y: 1, text: 'a 1 M stock' }],
  desc: `At 45 per cent polymer the two 0.4 M additives need stocks of 2.67 M, and ${overOneMolar.length - 2} more need stocks above 1 M.`,
});

// ---------------------------------------------------------------------------
// Figure 3: the three buffers, each used near its own pKa.
// ---------------------------------------------------------------------------
const fig3 = chart({
  title: 'Each buffer is used near its own pKa',
  xLabel: 'pH',
  yLabel: 'fraction in the base form',
  width: 560, height: 290,
  xDomain: [5, 10], yDomain: [0, 1],
  series: [
    ...BUFFERS.map((b, i) => ({ name: `${b.name} (pKa ${b.pKa})`, x: phGrid, y: phGrid.map((p) => baseFraction(p, b.pKa)), kind: 'line', colour: ['var(--muted)', 'var(--c-tools)', 'var(--ink)'][i] })),
    { name: 'the pH the paper uses it at', x: BUFFERS.map((b) => b.pH), y: bufRows.map((b) => b.f), kind: 'dots', size: 4.2, colour: 'var(--c-blog)' },
  ],
  hlines: [{ y: 0.5, text: 'half and half, where buffering is strongest' }],
  desc: 'MES at 6.5, HEPES at 7.5 and TRIS at 8.5 all sit within half a pH unit of their own pKa.',
});

// ---------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'room', figure(fig1, `Figure 1. How much water is left in a 100 µL condition after the polymer (from the paper's stated 60 % stock) and 0.1 M buffer (from a 1 M stock) have gone in, with an additive of three different strengths from a 1 M stock. A 0.4 M additive runs out of room at ${zeroAt(0.4)} % polymer, well below the screen's top level of 45 %.`));
md = inject(md, 'stocks', figure(fig2, `Figure 2. The weakest stock that can deliver each additive at each of the four polymer levels, worked out from the paper’s own stated polymer and buffer stocks. At 45 % polymer only a seventh of the condition is left for the additive, so ${overOneMolar.length} of the ${ADDITIVES.length} need a stock stronger than 1 M, and NDSB-256 needs exactly 1 M.`));
md = inject(md, 'buffers', figure(fig3, `Figure 3. The Henderson-Hasselbalch curve of each buffer the paper uses, from the screen designer's own \`baseFraction\`, with the pH each one is used at marked. None is more than ${worstOff} pH units from its pKa, so every point in the screen's pH axis is properly buffered.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('four levels from the tool', fourLevels.join(','), 'match the paper?', levelsMatch, '| log-spaced instead', logLevels.join(','));
console.log('room left at each polymer level (fraction of the well):', POLY_LEVELS.map((p) => `${p}%: ${r3(100 * roomAt(p))}%`).join(', '));
console.table(needed.map((n) => ({ additive: n.name, final: n.final, at15: n.need[0], at25: n.need[1], at35: n.need[2], at45: n.need[3] })));
console.log('additives needing more than a 1 M stock at 45 % polymer:', overOneMolar.length, overOneMolar.map((a) => `${a.name} ${a.final} M`).join(', '));
console.table(atOneMolar.map((x) => ({ additive: x.add.name, final: x.add.final, over_rows: x.overRows.join('/') || 'none', water_at_45: x.byRow[3].water, water_at_15: x.byRow[0].water })));
console.table(neatRuns.map((n) => ({ liquid: n.add.name, final: `${n.add.final} ${n.add.unit}`, over: n.over, water_at_45: n.byRow[3].water })));
console.log('a 60 % polymer stock at 45 % needs the rest of the well to be', r3(100 * (1 - 45 / 60)), '% -> with 0.1 M buffer from 1 M, only', r3(100 * roomAt(45)), '% is left');
console.log('to carry a 0.2 M additive from a 1 M stock at 45 %, the polymer stock must be at least', r3(polyNeedFor02From1M), '% w/v; for 0.4 M,', r3(polyNeedFor04From1M), '% w/v');
console.log('water runs out at', zeroAt(0.05), zeroAt(0.2), zeroAt(0.4), '% polymer for 0.05, 0.2 and 0.4 M additives');
console.table(bufRows.map((b) => ({ buffer: b.name, pH: b.pH, pKa: b.pKa, base_fraction: r3(b.f), pH_from_pKa: b.off, capacity_vs_best: b.cap })));
console.table(oneBuffer.map((o) => ({ pH: o.pH, HEPES_base_fraction: o.f, capacity_vs_best: o.cap, high_stock_fraction: o.x })));
console.log('mixPH back from the mixing fraction:', backPH.map((b) => `${b.x} -> pH ${b.pH}`).join(', '));
console.log('the tool refuses a pH axis wider than its stocks:', refusal);
console.log('and a polymer stock weaker than the top level:', weakStock);
console.table(factors.map((f) => ({ drop: f.drop, start_fraction: f.f })));
console.log('what the protein first sees (% polymer) in a 1 + 1 drop:', startSees.join(', '), 'rising to', POLY_LEVELS.join(', '), 'as the drop equilibrates');
console.log('KCl from 1 M: over wells', kcl.over, 'of 24; water at 45 %', kcl.byRow[3].water, 'µL');
console.log('KCl from a 3 M stock instead: over wells', demo.over.length, '| stocks', demoStocks.map((s) => `${s.label} ${s.conc} ${s.unit}`).join(', '));
console.log('per-row volumes at 15/25/35/45 %:', [0, 1, 2, 3].map((r) => demo.wells.find((w) => w.r === r && w.c === 0).vols.map(r3).join('+')).join(' | '));
console.log('plate totals for 24 conditions (µL):', plateTotals.join(', '), '| water', r3(demo.water));
console.log('scaled to 96 conditions with 10 % spare (µL):', withSpare10.map(r3).join(', '));
console.log('small-volume flags with a 10 M stock and a 1 µL minimum:', small.small.join(',') || 'none', '| volume', small.wells[0].vols.map(r3).join('+'));
console.log('paper: ', CONDITIONS, 'conditions,', HITS, 'gave crystals for', PROTEINS, 'proteins,', STRUCTURES, 'structures;', r3((100 * HITS) / CONDITIONS), '% of conditions');
console.log('fig sizes', fig1.length, fig2.length, fig3.length);
