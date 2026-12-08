// Figures for src/blog/discoveries/pallet-sawmill-durango-240-board-feet-per-cubic-metre-is-a-56-percent-yield.md,
// made with the Board foot calculator's own maths. That maths lives inside src/tools/board-foot-calculator/Tool.astro
// (calc), so the lines that matter are copied here line for line below.
// Run: node scripts/blog-figures/pallet-sawmill-durango-240-board-feet-per-cubic-metre-is-a-56-percent-yield.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/pallet-sawmill-durango-240-board-feet-per-cubic-metre-is-a-56-percent-yield.md', import.meta.url);

// Copied from src/tools/board-foot-calculator/Tool.astro (calc), thickness and width in inches, length in feet:
//   const each = rows.map((r) => (r.t * r.w * r.l) / 12), tot = rows.reduce((s, r, i) => s + each[i] * r.q, 0);
//   out('bf-m3').textContent = `= ${n(tot * 0.00235974, 4)} m³ (${n(tot * 0.083333, 2)} cubic feet)`;
export const boardFeet = (rows) => { const each = rows.map((r) => (r.t * r.w * r.l) / 12); return rows.reduce((s, r, i) => s + each[i] * r.q, 0); };
export const M3 = 0.00235974; // m3 per board foot, as the tool uses
const m3 = (bf) => bf * M3;

// Paper: Najera Luna, Sanchez Medrano, Mendez Gonzalez (2013), Forest Systems 22(3): 573-577, doi:10.5424/fs/2013223-02693.
// Abstract values: 388 logs, 32.91 m3 without bark; 5.8 h per 1000 bft of pallets; mean yield 56 %; 240 bft of pallets
// per m3 of log; 4.16 m3 of log per 1000 bft; mean productivity 0.54 m3/h.
const LOGS = 32.91, H_PER_1000 = 5.8, YIELD = 0.56, BF_PER_M3 = 240, M3_PER_1000 = 4.16, PROD = 0.54;

// The tool's own definition, checked: one board 1 in x 12 in x 1 ft is 1 board foot; 1 m3 is 1/0.00235974 bft.
console.log('1 x 12 x 1 ->', boardFeet([{ t: 1, w: 12, l: 1, q: 1 }]), 'bft; 1 m3 =', (1 / M3).toFixed(2), 'bft; 1000 bft =', m3(1000).toFixed(4), 'm3');
// Step 1: three numbers, one relationship.
console.log('240 bft per m3 of log -> yield', (m3(BF_PER_M3) * 100).toFixed(2), '%; 56 % -> bft per m3', (YIELD / M3).toFixed(1));
console.log('4.16 m3 per 1000 bft -> bft per m3', (1000 / M3_PER_1000).toFixed(1), '-> yield', (m3(1000) / M3_PER_1000 * 100).toFixed(2), '%; 1000/240 =', (1000 / BF_PER_M3).toFixed(3), 'm3');
for (const y of [0.555, 0.565]) console.log('rounding: yield', y, '->', (y / M3).toFixed(1), 'bft/m3 ->', (1000 / (y / M3)).toFixed(3), 'm3 per 1000');
// Step 2: the whole sample.
const bfAll = LOGS * BF_PER_M3;
console.log('32.91 m3 x 240 =', bfAll.toFixed(0), 'bft =', m3(bfAll).toFixed(2), 'm3 of pallet lumber; at 5.8 h per 1000:', (bfAll / 1000 * H_PER_1000).toFixed(1), 'h; at 0.54 m3/h of log:', (LOGS / PROD).toFixed(1), 'h');
// Step 3: time and productivity.
const perHourBf = 1000 / H_PER_1000;
console.log('5.8 h per 1000 bft ->', perHourBf.toFixed(1), 'bft/h =', m3(perHourBf).toFixed(3), 'm3/h of lumber; log input', (M3_PER_1000 / H_PER_1000).toFixed(3), 'm3/h');
console.log('0.54 m3/h as lumber ->', (m3(1000) / PROD).toFixed(2), 'h per 1000 bft; as log input ->', (M3_PER_1000 / PROD).toFixed(2), 'h per 1000 bft; ratio 0.54/0.717 =', (PROD / (M3_PER_1000 / H_PER_1000)).toFixed(3), '; 0.54/0.407 =', (PROD / m3(perHourBf)).toFixed(3));
// Step 4: an illustrative pallet deck board, 3/4 in x 4 in x 40 in (our assumption, not the paper's).
const deck = boardFeet([{ t: 0.75, w: 4, l: 40 / 12, q: 1 }]);
console.log('deck board 3/4 x 4 x 40 in =', deck.toFixed(4), 'bft; per 1000 bft', (1000 / deck).toFixed(0), '; per m3 of log', (BF_PER_M3 / deck).toFixed(0), '; tool display', boardFeet([{ t: 0.75, w: 4, l: 40 / 12, q: 1200 }]).toFixed(2), 'bft for 1200 boards =', m3(1000).toFixed(4), 'm3');

// Figure 1: lumber recovery (bft per m3 of log) against yield, from the tool's constant, with the paper's three numbers.
const ys = Array.from({ length: 61 }, (_, i) => 30 + i * 0.5);
const fig1 = chart({
  title: 'Board feet per cubic metre of log, by yield',
  xLabel: 'Yield (% of the log volume that becomes lumber)', yLabel: 'Board feet per m³ of log',
  series: [
    { name: 'Tool: 1 bft = 0.00235974 m³', kind: 'line', x: ys, y: ys.map((y) => +((y / 100) / M3).toFixed(2)) },
    { name: 'Paper', kind: 'dots', x: [56, +(m3(BF_PER_M3) * 100).toFixed(2), +(m3(1000) / M3_PER_1000 * 100).toFixed(2)], y: [+(0.56 / M3).toFixed(1), 240, +(1000 / M3_PER_1000).toFixed(1)], size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [30, 60], yDomain: [120, 260], xTicks: [30, 35, 40, 45, 50, 55, 60], yTicks: [120, 140, 160, 180, 200, 220, 240, 260],
  hlines: [{ y: 240, text: 'paper: 240 bft per m³' }],
  desc: 'Board feet per cubic metre of log rise in a straight line with yield, 4.24 bft for every percentage point. The paper\'s 56 % yield gives 237.3, its 240 bft per m³ gives 56.6 %, and its 4.16 m³ per 1000 bft gives 240.4 bft and 56.7 %: all three agree within rounding.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'yield', figure(fig1, 'Figure 1. Board feet of pallet lumber per cubic metre of log against yield, from the Board foot calculator\'s own conversion (1 board foot = 0.00235974 m³). Black dots: the paper\'s 56 % yield, 240 bft per m³ and 4.16 m³ per 1000 bft, each converted with the same constant.'));
fs.writeFileSync(ART, md);
