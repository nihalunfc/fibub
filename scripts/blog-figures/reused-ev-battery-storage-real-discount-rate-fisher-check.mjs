// Figures for src/blog/discoveries/reused-ev-battery-storage-real-discount-rate-fisher-check.md, made with the
// maths of the Inflation calculator (src/lib/sci/inflation.ts: fisher, nominalFor, rateFactor, between).
// Run: node scripts/blog-figures/reused-ev-battery-storage-real-discount-rate-fisher-check.mjs
import fs from 'node:fs';
import { fisher, nominalFor, rateFactor } from '../../src/lib/sci/inflation.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/reused-ev-battery-storage-real-discount-rate-fisher-check.md', import.meta.url);

// Inputs printed by the paper: Meng (2021), E3S Web of Conferences 300: 01003, doi:10.1051/e3sconf/202130001003 (CC BY 4.0).
const D = 0.07;        // nominal ("discounted") rate, Table 3
const I = 0.0197;      // inflation rate, Table 3
const R_PRINTED = 0.047; // real ("discounted") rate, Table 3
const LIFE = 20;       // design life, Table 1
const kW = 100_000, kWh = 100_000; // 100 MW / 100 MWh, Table 1
const PEAK = 0.2253, OFF = 0.1568; // $/kWh, Table 2
const DOD = 0.8, RTE = 0.95, CYCLES_TOTAL = 3000, DEG = 0.028; // Table 1 (CBESS)
const OM = 60 * kW;    // fixed O&M, $/year, Table 3
const CAPEX = 250 * kWh + 270 * kW + 99 * kW + 100 * kWh; // Table 3 unit costs x Table 1 ratings
const NPV_PAPER = 23.23e6, IRR_PAPER = 0.0678; // Table 4, CBESS

const f = fisher(D, I);
const wrong = (D - I) / (1 + D); // the denominator that reproduces the printed 4.7 %
const annuity = (r, n) => { let s = 0; for (let t = 1; t <= n; t++) s += 1 / rateFactor(r, t); return s; };

// --- Figure 1: the real rate against inflation, three ways, at a fixed 7 % nominal rate.
const infl = Array.from({ length: 121 }, (_, k) => k * 0.0005); // 0 to 6 %
const fig1 = chart({
  title: 'Real rate from a 7 % nominal rate', xLabel: 'Inflation (% per year)', yLabel: 'Real rate (% per year)',
  series: [
    { name: 'Exact Fisher', kind: 'line', x: infl.map((p) => 100 * p), y: infl.map((p) => 100 * fisher(D, p).exact) },
    { name: 'nominal − inflation', kind: 'line', x: infl.map((p) => 100 * p), y: infl.map((p) => 100 * fisher(D, p).approx), dash: '5 4' },
    { name: 'gap ÷ (1 + nominal)', kind: 'line', x: infl.map((p) => 100 * p), y: infl.map((p) => (100 * (D - p)) / (1 + D)), colour: 'var(--ink)', dash: '2 3' },
  ],
  vlines: [{ x: 100 * I, text: 'paper: 1.97 %' }],
  hlines: [{ y: 100 * R_PRINTED, text: 'printed 4.7 %' }],
  xDomain: [0, 6], yDomain: [0, 7.4],
  desc: 'Three ways of turning a 7 per cent nominal rate into a real rate as inflation rises. At 1.97 per cent inflation the exact Fisher value is 4.93 per cent, the subtraction gives 5.03 per cent and dividing the gap by one plus the nominal rate gives 4.70 per cent.',
  height: 290,
});

// --- Figure 2: present value of $1 a year for 20 years, cumulative, at the three candidate real rates.
const yrs = Array.from({ length: LIFE + 1 }, (_, t) => t);
const cum = (r) => { let s = 0; return yrs.map((t) => (t === 0 ? 0 : (s += 1 / rateFactor(r, t)))); };
const fig2 = chart({
  title: 'Present value of $1 a year, built up year by year', xLabel: 'Year', yLabel: 'Cumulative present value ($)',
  series: [
    { name: 'at 4.70 % (printed)', kind: 'line', x: yrs, y: cum(R_PRINTED) },
    { name: 'at 4.93 % (exact)', kind: 'line', x: yrs, y: cum(f.exact) },
    { name: 'at 5.03 % (subtraction)', kind: 'line', x: yrs, y: cum(f.approx), colour: 'var(--ink)', dash: '2 3' },
  ],
  xDomain: [0, LIFE], yDomain: [0, 13.6], xTicks: [0, 5, 10, 15, 20],
  desc: 'Cumulative present value of one dollar a year for twenty years at the three candidate real discount rates. The printed 4.70 per cent rate reaches 12.79, the exact Fisher rate 12.53 and the subtraction 12.43.',
  height: 290,
});

// --- Figure 3: discounted cash position with tariff arbitrage as the only revenue (our model, not the paper's).
const marginPerCycle = kWh * DOD * PEAK - ((kWh * DOD) / RTE) * OFF;
const cyclesPerYear = CYCLES_TOTAL / LIFE;
const net = (t) => marginPerCycle * cyclesPerYear * (1 - DEG) ** (t - 1) - OM; // $ in year t
const position = (r) => { let s = -CAPEX; return yrs.map((t) => (t === 0 ? s : (s += net(t) / rateFactor(r, t)))); };
const fig3 = chart({
  title: 'Cash position on tariff arbitrage alone (our model)', xLabel: 'Year', yLabel: 'Discounted cash position (million $)',
  series: [
    { name: 'at 4.70 %', kind: 'line', x: yrs, y: position(R_PRINTED).map((v) => v / 1e6) },
    { name: 'at 4.93 %', kind: 'line', x: yrs, y: position(f.exact).map((v) => v / 1e6) },
  ],
  hlines: [{ y: 0, text: 'break even' }, { y: NPV_PAPER / 1e6, text: "paper's NPV, 23.23" }],
  xDomain: [0, LIFE], yDomain: [-140, 35], xTicks: [0, 5, 10, 15, 20],
  desc: 'Discounted cash position of the 100 MW / 100 MWh system when peak and off-peak tariff arbitrage is the only revenue. It starts at minus 71.9 million dollars and falls further, ending near minus 140 million, far below the published net present value of plus 23.23 million.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'fisher', figure(fig1, 'Figure 1. Three ways of turning the paper’s 7 % nominal rate into a real rate, drawn with the Inflation calculator’s Fisher function. At the paper’s 1.97 % inflation the exact value is 4.93 %, the subtraction 5.03 %, and dividing the gap by one plus the nominal rate 4.70 % — the printed figure.'));
md = inject(md, 'annuity', figure(fig2, 'Figure 2. What a dollar a year for twenty years is worth today at each candidate real rate. The printed 4.70 % gives 12.79; the exact Fisher rate gives 12.53, 2.0 % less. Every present value in the paper carries that 2.0 % overstatement.'));
md = inject(md, 'position', figure(fig3, 'Figure 3. Our own cash-position model (not the paper’s): the printed capital cost, the printed fixed O&M, and peak-to-off-peak arbitrage at 150 cycles a year as the only revenue. Arbitrage on the printed tariff cannot even cover the printed O&M, so the published positive NPV must rest on revenue the tables do not print.'));
fs.writeFileSync(ART, md);

const extra = (NPV_PAPER + CAPEX) / annuity(f.exact, LIFE) - (marginPerCycle * cyclesPerYear - OM);
console.log({
  exact: f.exact, approx: f.approx, wrong, printed: R_PRINTED,
  nominalImplied: nominalFor(R_PRINTED, I),
  A_printed: annuity(R_PRINTED, LIFE), A_exact: annuity(f.exact, LIFE), A_approx: annuity(f.approx, LIFE),
  overstated: annuity(R_PRINTED, LIFE) / annuity(f.exact, LIFE) - 1,
  capex: CAPEX, om: OM, marginPerCycle, cyclesPerYear, cyclesNeeded: OM / marginPerCycle,
  annualMargin: marginPerCycle * cyclesPerYear,
  endPosition: position(f.exact).at(-1), extraRevenueNeeded: extra,
  priceLevel20: rateFactor(I, LIFE), irr: IRR_PAPER,
});
