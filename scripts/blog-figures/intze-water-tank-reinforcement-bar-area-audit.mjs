// Figures for src/blog/discoveries/intze-water-tank-reinforcement-bar-area-audit.md, made with the maths of the
// Rebar calculator (src/lib/sci/eng-rebar.ts: area, massPerM, barCount, splitBar, stockBars).
// Run: node scripts/blog-figures/intze-water-tank-reinforcement-bar-area-audit.mjs
import fs from 'node:fs';
import { area, massPerM, barCount, splitBar, stockBars, STEEL } from '../../src/lib/sci/eng-rebar.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/intze-water-tank-reinforcement-bar-area-audit.md', import.meta.url);

// Inputs quoted from the paper: Imadabathuni C, Sri Vardhan Goud P, Ravi Kiran N, Naveen B (2021),
// E3S Web of Conferences 309: 01178, doi:10.1051/e3sconf/202130901178 (CC BY 4.0). Tank 8.0 m internal
// diameter, 300,000 litres, 12 m staging, M30 concrete, wall 230 mm, bottom dome 200 mm thick with 0.3 %
// nominal steel at 8 mm / 100 mm c/c, top dome 100 mm thick with 300 mm2 of steel.
const PROVIDED = [
  { part: 'Top ring beam', n: 4, d: 12, printed: 452.39 },
  { part: 'Cylindrical wall, hoops', n: 10, d: 12, printed: 1130.97 },
  { part: 'Bottom ring beam', n: 6, d: 18, printed: 1526.81 },
  { part: 'Conical slab, hoops', n: 14, d: 16, printed: 2814.86 },
  { part: 'Staging column', n: 6, d: 20, printed: 1884.95 },
  { part: 'Circular girder, first pass', n: 4, d: 12, printed: 452.39 },
];
const audit = PROVIDED.map((r) => ({ ...r, tool: r.n * area(r.d), diff: r.n * area(r.d) - r.printed }));

// Distribution steel per metre of width: bars of diameter d every `spacing` mm.
const perMetre = (d, spacing) => (area(d) * 1000) / spacing;
const minSteel = (t, pct = 0.3) => (pct / 100) * t * 1000; // mm2 per metre of width

const domes = [
  { part: 'Top dome', t: 100, d: 8, spacing: null, printed: 300 },
  { part: 'Bottom dome', t: 200, d: 8, spacing: 100, printed: 600 },
];
const domeCheck = domes.map((r) => ({
  ...r, need: minSteel(r.t), got: r.spacing ? perMetre(r.d, r.spacing) : null,
  maxSpacing8: (area(8) * 1000) / minSteel(r.t), maxSpacing10: (area(10) * 1000) / minSteel(r.t),
}));

// Rule-of-thumb mass per metre against the real thing.
const RULES = [6, 8, 10, 12, 16, 18, 20, 25, 32].map((d) => ({
  d, tool: massPerM(d), r162: (d * d) / 162, r1622: (d * d) / 162.2,
  err162: (100 * ((d * d) / 162 - massPerM(d))) / massPerM(d),
  err1622: (100 * ((d * d) / 162.2 - massPerM(d))) / massPerM(d),
}));

// The quantity the paper never gives: hoop steel in the cylindrical wall.
const D_INT = 8000, T_WALL = 230, H_WALL = 4000, SPACING = 200, STOCK = 12000, LAP = 600;
const ringLen = Math.PI * (D_INT + T_WALL); // centre-line circumference, mm
const rings = barCount(H_WALL, SPACING);
const pieces = splitBar(ringLen, STOCK, LAP);
const perRing = pieces.reduce((a, b) => a + b, 0);
const hoops = { ringLen, rings, pieces, perRing, metres: (rings * perRing) / 1000, mass: ((rings * perRing) / 1000) * massPerM(12) };
const packed = stockBars(Array.from({ length: rings }, () => pieces).flat(), STOCK);
hoops.bars = packed.bars; hoops.wastePct = (100 * packed.waste) / (packed.bars * STOCK);

// Chart 1: distribution steel per metre against spacing, for 8 and 10 mm bars.
const SP = Array.from({ length: 96 }, (_, i) => 60 + i * 2);
const fig1 = chart({
  title: 'Distribution steel per metre of width',
  xLabel: 'Bar spacing (mm, centre to centre)', yLabel: 'Steel per metre (mm²)',
  xDomain: [60, 250], yDomain: [150, 1350],
  hlines: [{ y: 600, text: '0.3 % of a 200 mm dome' }, { y: 300, text: '0.3 % of a 100 mm dome' }],
  vlines: [{ x: 100, text: 'the paper: 100 mm' }],
  series: [
    { name: '8 mm bars', x: SP, y: SP.map((s) => perMetre(8, s)), kind: 'line' },
    { name: '10 mm bars', x: SP, y: SP.map((s) => perMetre(10, s)), kind: 'line' },
  ],
  desc: 'Steel area per metre of width against bar spacing. Eight millimetre bars at 100 mm centres give 502.7 mm2 per metre, short of the 600 mm2 that 0.3 per cent of a 200 mm dome needs; 10 mm bars reach it at 131 mm.',
});

// Chart 2: how much of a 12 m stock bar is offcut, against the ring diameter it is cut for.
const DIA = Array.from({ length: 101 }, (_, i) => 2000 + i * 100);
const offcut = (dia) => {
  const L = Math.PI * dia, ps = splitBar(L, STOCK, LAP);
  const p = stockBars(Array.from({ length: rings }, () => ps).flat(), STOCK);
  return (100 * p.waste) / (p.bars * STOCK);
};
const fig2 = chart({
  title: 'Offcut from 12 m bars, by ring diameter',
  xLabel: 'Ring diameter (m)', yLabel: 'Offcut (% of steel bought)',
  xDomain: [2, 12], yDomain: [0, 24],
  series: [{ name: 'offcut', x: DIA.map((d) => d / 1000), y: DIA.map(offcut), kind: 'line' }],
  vlines: [{ x: (D_INT + T_WALL) / 1000, text: 'this tank: 8.23 m', dy: 14 }],
  desc: 'Percentage of purchased 12 m bar that ends up as offcut when 21 hoops are cut and lapped for a ring of a given diameter, with 600 mm laps. The curve is a sawtooth; this tank at 8.23 m falls near a low point at 3.4 per cent.',
});

console.log(JSON.stringify({ audit, domeCheck, RULES, hoops, STEEL, girder: { nine16: 9 * area(16), four16: 4 * area(16), printed: 949.02, barsOf16: 949.02 / area(16) }, braces: { four18: 4 * area(18), two18: 2 * area(18), printed: 508.02 }, wall: { req: 552, got: perMetre(10, 100), pct: (100 * 552) / (T_WALL * 1000) } }, null, 1));

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'spacing', figure(fig1, `Figure 1. Steel per metre of width against bar spacing, from the Rebar calculator's bar-area maths. The paper's bottom dome needs 600 mm² per metre (0.3 % of 200 mm) but is detailed with 8 mm bars at 100 mm centres, which give 502.7 mm². Ten millimetre bars reach 600 mm² at 131 mm centres.`));
md = inject(md, 'offcut', figure(fig2, `Figure 2. Offcut as a share of the steel bought, when 21 hoops are cut from 12 m stock bars with 600 mm laps, for rings from 2 m to 12 m across. The pattern is a sawtooth, because a ring either nearly fills a whole number of stock lengths or leaves a long tail.`));
fs.writeFileSync(ART, md);
