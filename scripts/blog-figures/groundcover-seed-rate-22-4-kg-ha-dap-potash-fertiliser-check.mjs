// Figures for src/blog/discoveries/groundcover-seed-rate-22-4-kg-ha-dap-potash-fertiliser-check.md, made with the
// Lawn seed calculator's own maths (GRASSES, seedNeeded, productFor, LB_1000_TO_KG_100M2, SQFT_PER_M2 in
// src/lib/everyday/lawn-seed-calculator.ts). Metric inputs are converted exactly as the page does (Tool.astro, calc).
// Run: node scripts/blog-figures/groundcover-seed-rate-22-4-kg-ha-dap-potash-fertiliser-check.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { GRASSES, seedNeeded, productFor, LB_1000_TO_KG_100M2, SQFT_PER_M2 } from '../../src/lib/everyday/lawn-seed-calculator.ts';
const ART = new URL('../../src/blog/discoveries/groundcover-seed-rate-22-4-kg-ha-dap-potash-fertiliser-check.md', import.meta.url);
const LB_KG = 0.45359237, KGHA_PER_LBAC = LB_KG / 0.40468564224; // 1 lb per acre = 1.12085 kg per ha

// The page in metric: area in m2, rates per 100 m2 in kg (Tool.astro, calc), so a hectare is 10,000 m2.
const toolSeedKg = (areaM2, kgPer100) => seedNeeded(areaM2 * SQFT_PER_M2, kgPer100 / LB_1000_TO_KG_100M2) * LB_KG;
const toolProductKg = (areaM2, kgNPer100, nPct) => productFor((areaM2 * SQFT_PER_M2) / 1000, kgNPer100 / LB_1000_TO_KG_100M2, nPct) * LB_KG;

// Paper: Moran, Goggi, Moore, Fei, Gruss (2025), Agronomy 15(8): 1927, doi:10.3390/agronomy15081927 (CC BY 4.0).
const RATES = [11.2, 22.4, 44.8]; // kg seed per ha
for (const r of RATES) console.log(`seed ${r} kg/ha = ${(r / 100).toFixed(3)} kg/100 m2 = ${(r / 100 / LB_1000_TO_KG_100M2).toFixed(4)} lb/1000 sq ft = ${(r / KGHA_PER_LBAC).toFixed(2)} lb/acre; tool for 1 ha: ${toolSeedKg(10000, r / 100).toFixed(3)} kg`);
const g = (id) => GRASSES.find((x) => x.id === id);
const kgha = (lb) => lb * LB_1000_TO_KG_100M2 * 100;
for (const id of ['kbg', 'ryegrass']) { const r = g(id).r; console.log(id, 'new', kgha(r[0]).toFixed(1), '-', kgha(r[1]).toFixed(1), 'kg/ha; overseed', kgha(r[2]).toFixed(1), '-', kgha(r[3]).toFixed(1)); }
const rec = 22.4;
console.log('recommended 22.4 kg/ha as a share of: KBG new low', (rec / kgha(2)).toFixed(3), 'KBG overseed low', (rec / kgha(1)).toFixed(3), 'PRG new low', (rec / kgha(6)).toFixed(3), 'PRG overseed low', (rec / kgha(3)).toFixed(3));
console.log('cost per kg: 22.4 ->', (85 / 22.4).toFixed(3), 'USD; 44.8 ->', (171 / 44.8).toFixed(3), 'USD; cost ratio', (171 / 85).toFixed(3));
console.log('tool seed for a 500 m2 plot at 0.224 kg/100 m2:', toolSeedKg(500, 0.224).toFixed(3), 'kg');

// Fertiliser: N-P-K 26.3-67.2-89.6 (autumn) and 43.7-112-123.3 kg/ha (spring) from DAP and muriate of potash; urea 28 kg N/ha.
const DAP = { n: 18, p2o5: 46 }, P_OF_P2O5 = 2 * 30.973762 / (2 * 30.973762 + 5 * 15.999), K_OF_K2O = 2 * 39.0983 / (2 * 39.0983 + 15.999);
console.log('P in P2O5', P_OF_P2O5.toFixed(4), '; K in K2O', K_OF_K2O.toFixed(4), '; DAP elemental P %', (DAP.p2o5 * P_OF_P2O5).toFixed(2));
const APPS = [{ k: 'Autumn', n: 26.3, p: 67.2, kk: 89.6 }, { k: 'Spring', n: 43.7, p: 112, kk: 123.3 }];
for (const a of APPS) {
  const dap = toolProductKg(10000, a.n / 100, DAP.n);
  const p2o5 = dap * DAP.p2o5 / 100;
  const dapIfElemental = a.p / (DAP.p2o5 * P_OF_P2O5 / 100), nIfElemental = dapIfElemental * DAP.n / 100;
  const mopOxide = a.kk / 0.60, mopElemental = a.kk / K_OF_K2O / 0.60;
  console.log(`${a.k}: tool DAP for ${a.n} kg N/ha = ${dap.toFixed(2)} kg -> P2O5 ${p2o5.toFixed(2)} (paper ${a.p}); N/P ratio ${(a.n / a.p).toFixed(4)} vs DAP ${(DAP.n / DAP.p2o5).toFixed(4)}; if P were elemental: DAP ${dapIfElemental.toFixed(1)} kg, N ${nIfElemental.toFixed(1)}; MOP (K2O basis) ${mopOxide.toFixed(1)} kg, (K basis) ${mopElemental.toFixed(1)} kg`);
  console.log(`  in lb/acre: N ${(a.n / KGHA_PER_LBAC).toFixed(2)}, P2O5 ${(a.p / KGHA_PER_LBAC).toFixed(2)}, K2O ${(a.kk / KGHA_PER_LBAC).toFixed(2)}; N per 1000 sq ft ${(a.n / 100 / LB_1000_TO_KG_100M2).toFixed(3)} lb`);
  // Rounding budget: P2O5 printed to 0.1 (autumn) or whole kg (spring)
  const h = a.p === 112 ? 0.5 : 0.05; console.log(`  N implied by P2O5 ${a.p}±${h}: ${((a.p - h) * 18 / 46).toFixed(2)} to ${((a.p + h) * 18 / 46).toFixed(2)}`);
}
// Starting from round lb/acre targets of P2O5 (60, 100) as our guess at the design:
for (const lbac of [60, 100]) { const p = lbac * KGHA_PER_LBAC, n = p * 18 / 46; console.log(`${lbac} lb P2O5/acre = ${p.toFixed(2)} kg/ha -> DAP N ${n.toFixed(2)} kg/ha`); }
const urea = toolProductKg(10000, 0.28, 46); console.log('urea for 28 kg N/ha:', urea.toFixed(2), 'kg; 28 kg/ha =', (0.28 / LB_1000_TO_KG_100M2).toFixed(3), 'lb N/1000 sq ft;', (28 / KGHA_PER_LBAC).toFixed(2), 'lb/acre');
console.log('check-it-yourself, 10,000 m2: DAP', toolProductKg(10000, 0.263, 18).toFixed(2), 'kg; spring', toolProductKg(10000, 0.437, 18).toFixed(2), '; urea', urea.toFixed(2), '; seed at 0.224:', toolSeedKg(10000, 0.224).toFixed(2));

// Figure 1: seed rates in kg/ha, the tool's lawn ranges (dot at the middle, bar to the ends) and the paper's three rates.
const cats = ['Bluegrass new', 'Bluegrass over', 'Ryegrass new', 'Ryegrass over', 'Paper'];
const rng = [[2, 3], [1, 2], [6, 8], [3, 5]].map(([a, b]) => [kgha(a), kgha(b)]);
const fig1 = chart({
  title: 'Seed rates: the tool\'s lawn ranges and the paper\'s groundcover',
  xLabel: 'Grass and job', yLabel: 'Seed (kg per hectare)',
  series: [
    { name: 'Tool range (lawn)', kind: 'dots', x: [1, 2, 3, 4], y: rng.map(([a, b]) => +((a + b) / 2).toFixed(1)), errors: rng.map(([a, b]) => +((b - a) / 2).toFixed(1)), size: 4 },
    { name: 'Paper: 11.2, 22.4, 44.8', kind: 'dots', x: [5, 5, 5], y: RATES, size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [0.4, 5.6], yDomain: [0, 400], xTicks: [1, 2, 3, 4, 5], xFmt: (t) => cats[t - 1] ?? '', yTicks: [0, 100, 200, 300, 400],
  hlines: [{ y: 22.4, text: 'recommended 22.4 kg/ha' }],
  desc: 'Tool lawn seed ranges in kg per hectare: Kentucky bluegrass 98 to 146 new and 49 to 98 overseed; perennial ryegrass 293 to 391 new and 146 to 244 overseed. The paper\'s groundcover rates of 11.2, 22.4 and 44.8 kg per hectare all sit below every lawn range.',
});
// Figure 2: nitrogen that comes with each kg of P2O5 from DAP (tool's productFor at 18 % N) against the elemental-P reading.
// Walk the nitrogen rate, let the tool work out the DAP for one hectare, and read the P2O5 that comes with it.
const ns = Array.from({ length: 29 }, (_, i) => i * 5);
const pOfN = (n) => toolProductKg(10000, n / 100, DAP.n) * DAP.p2o5 / 100;
const ps = ns.map(pOfN);
const fig2 = chart({
  title: 'Nitrogen delivered with the phosphorus, if all of it is DAP',
  xLabel: 'Phosphorus applied as printed (kg per hectare)', yLabel: 'Nitrogen (kg per hectare)',
  series: [
    { name: 'Printed P read as P2O5', kind: 'line', x: ps.map((p) => +p.toFixed(2)), y: ns },
    { name: 'Printed P read as elemental P', kind: 'line', x: ps.map((p) => +p.toFixed(2)), y: ps.map((p) => +(p / (DAP.p2o5 * P_OF_P2O5 / 100) * 0.18).toFixed(2)), dash: '6 4' },
    { name: 'Paper', kind: 'dots', x: APPS.map((a) => a.p), y: APPS.map((a) => a.n), size: 4, colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [0, 150], yDomain: [0, 140], xTicks: [0, 25, 50, 75, 100, 125, 150], yTicks: [0, 20, 40, 60, 80, 100, 120, 140],
  desc: 'If the printed phosphorus is P2O5, DAP brings 0.391 kg of nitrogen per kg; the paper\'s two pairs, 26.3 with 67.2 and 43.7 with 112, sit on that line. Read as elemental phosphorus the line is 2.3 times steeper and misses both.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'seed', figure(fig1, 'Figure 1. The Lawn seed calculator\'s seed ranges for Kentucky bluegrass and perennial ryegrass (dot at the middle, bar to each end), converted to kg per hectare, against the paper\'s three groundcover rates. Even the highest groundcover rate is below the lowest lawn overseeding rate.'));
md = inject(md, 'npk', figure(fig2, 'Figure 2. Nitrogen that diammonium phosphate (18-46-0) brings with the phosphorus, from the tool\'s product maths. Black dots: the paper\'s autumn and spring rates. They fit the reading in which the printed "P" is P2O5, the label convention, not elemental phosphorus.'));
fs.writeFileSync(ART, md);
