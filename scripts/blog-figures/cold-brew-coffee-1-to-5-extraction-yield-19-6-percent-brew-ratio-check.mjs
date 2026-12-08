// Figures for src/blog/discoveries/cold-brew-coffee-1-to-5-extraction-yield-19-6-percent-brew-ratio-check.md, made with
// the Coffee ratio calculator's own maths (calc and strength in src/lib/everyday/coffee-ratio-calculator.ts).
// Run: node scripts/blog-figures/cold-brew-coffee-1-to-5-extraction-yield-19-6-percent-brew-ratio-check.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { calc, strength, METHODS, SCA_G_PER_L } from '../../src/lib/everyday/coffee-ratio-calculator.ts';
const ART = new URL('../../src/blog/discoveries/cold-brew-coffee-1-to-5-extraction-yield-19-6-percent-brew-ratio-check.md', import.meta.url);

// Paper: Batali et al. (2022), Foods 11(16): 2440, doi:10.3390/foods11162440 (CC BY 4.0).
// 100 g of grounds in 500 g of water (brew ratio 5) at every temperature; equilibrium averages over all coffees:
const R = 5;
const P = [
  { k: 'Hot (92 °C start)', tds: 4.27, pe: 22.28 },
  { k: 'Room (22 °C)', tds: 3.98, pe: 20.74 },
  { k: 'Fridge (4 °C)', tds: 3.76, pe: 19.55 },
];
// The paper's Equation (1): PE = TDS / (1 - TDS) x R, with TDS and PE as fractions (no retained-liquid term).
const peOf = (tds, r) => (tds / (1 - tds)) * r;
// Its inverse: the brew's TDS at brew ratio r for a given extraction yield.
const tdsOf = (pe, r) => pe / (r + pe);

// Step 1: the tool on the paper's recipe.
const t = calc({ method: 'cold', ratio: R, mode: 'coffee', value: 100, cupMl: 240 });
console.log('tool 100 g at 1:5 ->', t.water, 'ml water,', t.perL, 'g per litre,', (t.perL / SCA_G_PER_L).toFixed(2), 'x SCA;', t.strength);
const cold = METHODS.find((m) => m.id === 'cold');
console.log('tool cold-brew range 1:' + cold.low, 'to 1:' + cold.high, '; default 1:' + cold.ratio);
// Step 2: Equation (1) against the printed averages, with a rounding budget of half a unit in the TDS's last place.
for (const p of P) {
  const pe = 100 * peOf(p.tds / 100, R), lo = 100 * peOf((p.tds - 0.005) / 100, R), hi = 100 * peOf((p.tds + 0.005) / 100, R);
  console.log(p.k, 'PE from printed TDS', pe.toFixed(3), `(budget ${lo.toFixed(3)} to ${hi.toFixed(3)})`, 'paper', p.pe, 'diff', (pe - p.pe).toFixed(3), '; TDS from printed PE', (100 * tdsOf(p.pe / 100, R)).toFixed(3));
}
console.log('hot/fridge: PE ratio', (P[0].pe / P[2].pe).toFixed(4), 'TDS ratio', (P[0].tds / P[2].tds).toFixed(4), '; (hot-fridge)/hot', ((P[0].pe - P[2].pe) / P[0].pe).toFixed(4), '; room/fridge', (P[1].pe / P[2].pe).toFixed(4));
// Step 3: dilute each concentrate to the middle of the SCA Golden Cup band (1.25 % TDS) and express the result as a
// ratio of coffee to total water, which is what the tool's ratio box means. Density 1 g per ml, as in the tool.
const GOAL = 1.25;
const out = [];
for (const p of P) {
  const add = p.tds / GOAL - 1; // parts of water per part of concentrate by mass
  const drink = (100 * (p.pe / 100)) / (GOAL / 100); // g of finished drink from 100 g of grounds
  const water = drink - 100 * (p.pe / 100); // g of water in it
  const ratio = water / 100, perL = 1000 / ratio;
  const s = strength(ratio);
  out.push({ ...p, add, drink, water, ratio, perL });
  console.log(p.k, `dilute 1 : ${add.toFixed(2)}; drink ${drink.toFixed(0)} g from 100 g, total water ${water.toFixed(0)} g, effective ratio 1:${ratio.toFixed(2)} = ${perL.toFixed(1)} g/L (${(perL / SCA_G_PER_L * 100 - 100).toFixed(1)} % vs 55); tool: ${s}`);
}
console.log('more coffee for the fridge brew than the hot, same strength:', ((out[2].perL / out[0].perL - 1) * 100).toFixed(1), '%');
// Step 4: the tool's own cold-brew default, 1:8, at the fridge extraction, then diluted 1:1 as the tool's note suggests.
for (const r of [5, 8, 10]) console.log(`1:${r} fridge PE -> concentrate TDS ${(100 * tdsOf(0.1955, r)).toFixed(3)} %, diluted 1:1 -> ${(100 * tdsOf(0.1955, r) / 2).toFixed(3)} %, as one brew at 1:${2 * r} ${(100 * tdsOf(0.1955, 2 * r)).toFixed(3)} %; hot PE at 1:${r} ${(100 * tdsOf(0.2228, r)).toFixed(3)} %`);
console.log('tool at 1:16:', strength(16));
for (const p of out) console.log('check-it-yourself', p.k, calc({ method: 'cold', ratio: +p.ratio.toFixed(1), mode: 'coffee', value: 100, cupMl: 240 }).water.toFixed(0), 'ml,', strength(+p.ratio.toFixed(1)));

// Figure 1: brew TDS against brew ratio at the three equilibrium extraction yields (our assumption: the yield stays at
// its equilibrium value whatever the ratio, as in an immersion brew), with the paper's points and the tool's ratios.
const rs = Array.from({ length: 81 }, (_, i) => 4 + i * 0.2);
const fig1 = chart({
  title: 'Strength of an immersion brew against brew ratio',
  xLabel: 'Brew ratio, grams of water per gram of coffee (the tool\'s 1 : N)', yLabel: 'Brew strength, TDS (%)',
  series: [
    { name: 'Hot, 22.28 % yield', kind: 'line', x: rs, y: rs.map((r) => +(100 * tdsOf(0.2228, r)).toFixed(3)) },
    { name: 'Fridge, 19.55 % yield', kind: 'line', x: rs, y: rs.map((r) => +(100 * tdsOf(0.1955, r)).toFixed(3)), dash: '6 4' },
    { name: 'Paper', kind: 'dots', x: P.map(() => 5), y: P.map((p) => p.tds), size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [4, 20], yDomain: [0, 5.5], xTicks: [4, 6, 8, 10, 12, 14, 16, 18, 20], yTicks: [0, 1, 2, 3, 4, 5],
  vlines: [{ x: 8, text: 'tool cold brew 1:8' }, { x: 15, text: 'French press 1:15', dy: 16 }],
  bands: [], hlines: [{ y: 1.25, text: 'SCA Golden Cup middle, 1.25 %' }],
  desc: 'Brew strength falls with brew ratio. At ratio 5 the paper measured 4.27, 3.98 and 3.76 % TDS. At the fridge yield the tool\'s cold-brew default 1:8 gives 2.39 % and the hot yield 2.71 %; both lines cross 1.25 % near ratios 15.4 and 17.6.',
});
// Figure 2: coffee per litre of water for a 1.25 % TDS drink, against extraction yield; SCA 55 g/L as a line.
const pes = Array.from({ length: 71 }, (_, i) => 17 + i * 0.1);
const perLfor = (pe) => 1000 / ((pe / 100) / (GOAL / 100) - pe / 100);
const fig2 = chart({
  title: 'Coffee needed for a 1.25 % TDS cup, by extraction yield',
  xLabel: 'Extraction yield (%)', yLabel: 'Coffee per litre of water (g)',
  series: [
    { name: 'Needed', kind: 'line', x: pes, y: pes.map((p) => +perLfor(p).toFixed(2)) },
    { name: 'Paper', kind: 'dots', x: P.map((p) => p.pe), y: out.map((p) => +p.perL.toFixed(2)), size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [17, 24], yDomain: [50, 75], xTicks: [17, 18, 19, 20, 21, 22, 23, 24], yTicks: [50, 55, 60, 65, 70, 75],
  hlines: [{ y: 55, text: 'SCA Golden Cup, 55 g per litre' }],
  desc: 'Grams of coffee per litre of water needed to reach 1.25 % TDS fall as extraction rises. The paper\'s fridge, room and hot brews need 64.7, 61.0 and 56.8 g per litre, against the SCA 55 g per litre.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tds', figure(fig1, 'Figure 1. Strength (TDS) of an immersion brew at each brew ratio, from the paper\'s Equation (1) at its hot and fridge equilibrium yields. Black dots: the paper\'s three measured averages at ratio 5. Holding the yield fixed as the ratio changes is our assumption.'));
md = inject(md, 'dose', figure(fig2, 'Figure 2. Coffee per litre of water needed for a drink of 1.25 % TDS, once the concentrate is diluted, against extraction yield. Black dots: the paper\'s fridge, room and hot brews. Our arithmetic from Equation (1); 1 g of water taken as 1 ml, as in the tool.'));
fs.writeFileSync(ART, md);
