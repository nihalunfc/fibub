// Figures for src/blog/discoveries/bark-mulch-300-cubic-metres-a-hectare-is-3-cm-deep-weed-seedlings-down-40-percent.md,
// made with the Mulch calculator's own maths. That maths lives inside src/tools/mulch-calculator/Tool.astro (calc), so
// the lines that matter are copied here line for line in `mulch()` below.
// Run: node scripts/blog-figures/bark-mulch-300-cubic-metres-a-hectare-is-3-cm-deep-weed-seedlings-down-40-percent.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/bark-mulch-300-cubic-metres-a-hectare-is-3-cm-deep-weed-seedlings-down-40-percent.md', import.meta.url);

// Copied from src/tools/mulch-calculator/Tool.astro (calc), metric units (lf = 1, depth in cm x 0.01):
//   const areas = beds.map((b) => (b.s === 'r' ? b.a * b.b : b.s === 'c' ? Math.PI * (b.a / 2) ** 2 : (b.a * b.b) / 2));
//   const area = areas.reduce((x, y) => x + y, 0), v0 = area * d, v = v0 * (1 + ex / 100);
//   const bags = Math.ceil(v * 1000 / bag - 1e-9), t = v * dens;
//   ... d < 0.03 with bark mulch -> 'Mulch under 3 cm deep will not hold back weeds well; 5 to 8 cm is usual. ...'
export const mulch = (beds, cm, ex = 5, bag = 50, dens = 0.30) => {
  const d = cm * 0.01;
  const areas = beds.map((b) => (b.s === 'r' ? b.a * b.b : b.s === 'c' ? Math.PI * (b.a / 2) ** 2 : (b.a * b.b) / 2));
  const area = areas.reduce((x, y) => x + y, 0), v0 = area * d, v = v0 * (1 + ex / 100);
  const bags = Math.ceil(v * 1000 / bag - 1e-9), t = v * dens;
  const warn = dens === 0.30 && d < 0.03;
  return { area, v0, v, bags, t, warn };
};

// Paper: Fontana et al. (2026), Frontiers in Agronomy 8: 1789426, doi:10.3389/fagro.2026.1789426 (CC BY 4.0).
// Step 1: the doses. Field 300 m3/ha as a 3 cm layer; greenhouse pots 15 cm across, 300 and 600 m3/ha = 530 and 1060 cm3.
const ha = mulch([{ s: 'r', a: 100, b: 100 }], 3, 0), ha6 = mulch([{ s: 'r', a: 100, b: 100 }], 6, 0);
console.log('1 ha at 3 cm:', ha.v0.toFixed(3), 'm3; at 6 cm:', ha6.v0.toFixed(3), 'm3; bark weight at 0.30 t/m3:', ha.t.toFixed(1), 't/ha');
const pot3 = mulch([{ s: 'c', a: 0.15 }], 3, 0), pot6 = mulch([{ s: 'c', a: 0.15 }], 6, 0);
console.log('pot 15 cm at 3 cm:', (pot3.v0 * 1e6).toFixed(1), 'cm3; at 6 cm:', (pot6.v0 * 1e6).toFixed(1), 'cm3; pot area', (pot3.area * 1e4).toFixed(2), 'cm2');
const plot = mulch([{ s: 'r', a: 8, b: 8 }], 3, 0), plot5 = mulch([{ s: 'r', a: 8, b: 8 }], 3, 5);
console.log('8 x 8 m plot at 3 cm:', plot.v0.toFixed(3), 'm3,', plot.bags, 'bags of 50 L,', plot.t.toFixed(3), 't; with default 5 %:', plot5.v.toFixed(3), 'm3,', plot5.bags, 'bags,', plot5.t.toFixed(3), 't');
// 16 of the 20 plots received residue (4 replicates x 4 residue treatments, at the same rate whether spread or dug in).
const all = mulch(Array.from({ length: 16 }, () => ({ s: 'r', a: 8, b: 8 })), 3, 0);
console.log('16 plots:', all.area, 'm2,', all.v0.toFixed(2), 'm3,', all.bags, 'bags, bark weight', all.t.toFixed(2), 't');
// Ramial wood chips: 50-200 m3/ha typical, the paper says; as depth.
for (const r of [50, 200, 300]) console.log(r, 'm3/ha =', (r / 10000 * 100).toFixed(2), 'cm');
console.log('tool warning at 3 cm bark?', ha.warn, '; at 2.9 cm?', mulch([{ s: 'r', a: 1, b: 1 }], 2.9).warn, '; at 2 cm?', mulch([{ s: 'r', a: 1, b: 1 }], 2).warn);

// Step 2: Table 3 (weed seedlings per m2, October 2022): Total = Dicot + Monocot; wheat regrowth is part of Monocot.
const T3 = [
  { k: 'Control', tot: 64.5, dic: 38.25, mon: 26.25, wh: 25 },
  { k: 'Composted wood, dug in', tot: 64.75, dic: 39.75, mon: 25, wh: 24.25 },
  { k: 'Composted wood, mulch', tot: 52, dic: 28.5, mon: 23.5, wh: 23.25 },
  { k: 'Bark, dug in', tot: 38.75, dic: 28.25, mon: 10.5, wh: 10.25 },
  { k: 'Bark, mulch', tot: 38.25, dic: 26.75, mon: 11.5, wh: 6.25 },
];
const C = T3[0];
for (const r of T3) {
  const sum = r.dic + r.mon, q = (x) => Number.isInteger(x * 4);
  console.log(r.k.padEnd(24), 'dic+mon', sum, sum === r.tot ? 'ok' : 'MISMATCH', 'quarters', [r.tot, r.dic, r.mon, r.wh].every(q) ? 'ok' : 'NO',
    '| vs control total', ((r.tot / C.tot - 1) * 100).toFixed(1), '% | without wheat', (r.tot - r.wh), ((r.tot - r.wh) / (C.tot - C.wh) * 100 - 100).toFixed(1), '% | wheat', ((r.wh / C.wh - 1) * 100).toFixed(1), '%');
}
const bm = T3[4];
console.log('bark mulch: drop', C.tot - bm.tot, 'of which wheat', C.wh - bm.wh, '=', ((C.wh - bm.wh) / (C.tot - bm.tot) * 100).toFixed(1), '%');
// Table 4 (weed biomass g/m2, April 2023): no significant effect.
const T4 = [['Control', 109.3], ['Bark, mulch', 79.2], ['Bark, dug in', 83.4], ['Composted wood, mulch', 133.9], ['Composted wood, dug in', 144.0]];
for (const [k, v] of T4) console.log('biomass', k, v, ((v / 109.3 - 1) * 100).toFixed(1), '%');

// Figure 1: mulch depth against application rate, with the paper's doses and the tool's 3 cm warning line.
const rs = Array.from({ length: 71 }, (_, i) => i * 10);
const perCm = mulch([{ s: 'r', a: 100, b: 100 }], 1, 0).v0; // m3 in one hectare per cm of depth (100)
const fig1 = chart({
  title: 'Application rate and mulch depth',
  xLabel: 'Application rate (m³ per hectare)', yLabel: 'Depth of the layer (cm)',
  series: [
    { name: 'Depth', kind: 'line', x: rs, y: rs.map((r) => +(r / perCm).toFixed(3)) },
    { name: 'Paper', kind: 'dots', x: [300, 600], y: [3, 6], size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [0, 700], yDomain: [0, 7], xTicks: [0, 100, 200, 300, 400, 500, 600, 700], yTicks: [0, 1, 2, 3, 4, 5, 6, 7],
  bands: [{ x0: 50, x1: 200, text: 'wood chips, usual' }],
  hlines: [{ y: 3, text: 'tool warns below 3 cm' }, { y: 5, text: 'tool: 5 to 8 cm usual' }],
  desc: 'Depth in centimetres is the rate in cubic metres per hectare divided by 100. The paper\'s 300 and 600 m³/ha are 3 and 6 cm; the usual 50 to 200 m³/ha of wood chips are 0.5 to 2 cm, under the tool\'s 3 cm warning line.',
});
// Figure 2: weed seedlings per m2 by treatment, split into wheat regrowth and other weeds (from Table 3).
const xs = T3.map((_, i) => i + 1);
const fig2 = chart({
  title: 'Weed seedlings per m², October 2022 (Table 3)',
  xLabel: 'Treatment (300 m³/ha of residue, spread as mulch or dug in)', xFmt: (t) => ['', 'Control', 'Compost in', 'Compost mulch', 'Bark in', 'Bark mulch'][t], yLabel: 'Seedlings per m²',
  series: [
    { name: 'All seedlings', kind: 'dots', x: xs, y: T3.map((r) => r.tot), size: 5 },
    { name: 'Without wheat regrowth', kind: 'dots', x: xs, y: T3.map((r) => r.tot - r.wh), size: 5 },
    { name: 'Wheat regrowth', kind: 'dots', x: xs, y: T3.map((r) => r.wh), size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [0.5, 5.5], yDomain: [0, 70], xTicks: [1, 2, 3, 4, 5], yTicks: [0, 10, 20, 30, 40, 50, 60, 70],
  desc: 'Total seedlings fall from 64.5 per m² in the control to 38.75 and 38.25 under dug-in bark and bark mulch. Without the wheat regrowth the fall is smaller: 39.5 to 28.5 and 32.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'depth', figure(fig1, 'Figure 1. Layer depth against application rate, from the Mulch calculator\'s own formula (area × depth) on one hectare. Black dots: the paper\'s 300 and 600 m³/ha. The shaded band is the 50 to 200 m³/ha the paper quotes for wood chips; the dashed lines are the tool\'s depth advice for bark.'));
md = inject(md, 'weeds', figure(fig2, 'Figure 2. Weed seedlings per square metre in each treatment (the paper\'s Table 3), split into wheat sprouting from the previous crop and everything else. Bark lowered both, but most of its effect was on the wheat.'));
fs.writeFileSync(ART, md);
