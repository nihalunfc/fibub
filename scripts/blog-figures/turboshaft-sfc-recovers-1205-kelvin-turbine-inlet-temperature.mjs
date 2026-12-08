// Figures for src/blog/discoveries/turboshaft-sfc-recovers-1205-kelvin-turbine-inlet-temperature.md, made with the
// maths of the Heat engine cycles tool (src/lib/sci/phcycles.ts: cycle, path, formula).
// Run: node scripts/blog-figures/turboshaft-sfc-recovers-1205-kelvin-turbine-inlet-temperature.mjs
import fs from 'node:fs';
import * as CY from '../../src/lib/sci/phcycles.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/turboshaft-sfc-recovers-1205-kelvin-turbine-inlet-temperature.md', import.meta.url);

// Printed by the paper: Dobromirescu and Vilag (2019), E3S Web of Conferences 85: 01001,
// doi:10.1051/e3sconf/20198501001 (CC BY 4.0). Ambient 15 C and 101325 Pa are the paper's state 0.
const AIR = { R: 287, gamma: 1.4 };
const CP = (AIR.gamma * AIR.R) / (AIR.gamma - 1); // 1004.5 J/(kg K)
const T1 = 288.15, P1 = 101325;
const LHV = 43e6; // J/kg, kerosene lower heating value -- OUR assumption, the paper gives none.
const CASES = [
  { name: 'Initial', rp: 8, m: 8, kW: 1184.4, sfc: 0.38778 },
  { name: 'Final', rp: 7.56, m: 7.57, kW: 1122, sfc: 0.39337 },
];

// Recover the cycle each row implies: specific work, fuel flow, fuel-air ratio, heat added, turbine inlet
// temperature, then run the air-standard Brayton cycle at that temperature with the tool's own `cycle`.
const solve = (c, lhv = LHV) => {
  const w = (c.kW * 1000) / c.m;            // J/kg of air
  const mf = (c.kW * c.sfc) / 3600;         // kg/s of fuel
  const far = mf / c.m;
  const q = far * lhv;                      // J/kg of air
  const T2 = T1 * c.rp ** ((AIR.gamma - 1) / AIR.gamma);
  const T3 = T2 + q / CP;
  const cy = CY.cycle('brayton', { T1, P1, rp: c.rp, Tmax: T3 }, AIR);
  return { ...c, w, mf, far, q, eta: w / q, T2, T3, ideal: cy };
};
const R = CASES.map((c) => solve(c));
const TIT = (R[0].T3 + R[1].T3) / 2;

// --- Figure 1: the two air-standard cycles on a temperature-entropy diagram.
const tsOf = (cy) => {
  const v1 = cy.states[0].v, xs = [], ys = [];
  for (let i = 0; i < 4; i++) {
    const pts = CY.path(cy.states[i], cy.states[(i + 1) % 4], cy.procs[i].kind, AIR, T1, v1, 40);
    for (const p of pts) { xs.push(p.s); ys.push(p.T); }
  }
  xs.push(xs[0]); ys.push(ys[0]);
  return { x: xs, y: ys };
};
const ts0 = tsOf(R[0].ideal), ts1 = tsOf(R[1].ideal);
const fig1 = chart({
  title: 'The two recovered cycles, temperature against entropy', xLabel: 'Entropy relative to inlet (J/kg·K)', yLabel: 'Temperature (K)',
  series: [
    { name: 'Initial, pressure ratio 8', kind: 'line', x: ts0.x, y: ts0.y },
    { name: 'Final, pressure ratio 7.56', kind: 'line', x: ts1.x, y: ts1.y, dash: '5 4' },
  ],
  hlines: [{ y: R[0].T3, text: 'recovered turbine inlet, 1205 K' }],
  yDomain: [250, 1330],
  desc: 'Temperature-entropy diagrams of the two air-standard Brayton cycles recovered from the paper. Both reach almost exactly the same peak temperature near 1205 kelvin, the lower pressure ratio case starting its heat addition a little cooler and adding a little more heat.',
  height: 300,
});

// --- Figure 2: ideal specific work against pressure ratio at the recovered turbine inlet temperature.
const rps = Array.from({ length: 141 }, (_, k) => 2 + k * 0.2); // 2 to 30
const wIdeal = rps.map((rp) => CY.cycle('brayton', { T1, P1, rp, Tmax: TIT }, AIR).wnet / 1000);
let opt = rps[0], best = -1;
for (let rp = 2; rp <= 30; rp += 0.001) { const w = CY.cycle('brayton', { T1, P1, rp, Tmax: TIT }, AIR).wnet; if (w > best) { best = w; opt = rp; } }
const fig2 = chart({
  title: 'Ideal specific work against pressure ratio at 1205 K', xLabel: 'Compressor pressure ratio', yLabel: 'Specific work (kJ per kg of air)',
  series: [
    { name: 'Air-standard Brayton', kind: 'line', x: rps, y: wIdeal },
    { name: 'The engine (power ÷ air flow)', kind: 'line', x: rps, y: rps.map(() => R[0].w / 1000), colour: 'var(--ink)', dash: '2 3' },
  ],
  vlines: [{ x: 8, text: '8', left: true }, { x: opt, text: `peak at ${opt.toFixed(2)}` }],
  xDomain: [2, 30], yDomain: [0, 340],
  desc: 'Ideal specific work of the air-standard Brayton cycle against pressure ratio at a turbine inlet temperature of 1205 kelvin. The peak sits at a pressure ratio of 12.23, and the curve is flat enough that moving from 8 to 7.56 costs under one per cent. The engine delivers about 148 kilojoules per kilogram, roughly half the ideal.',
  height: 300,
});

// --- Figure 3: how the recovered turbine inlet temperature depends on the assumed fuel heating value.
const lhvs = Array.from({ length: 51 }, (_, k) => 40 + k * 0.1); // 40 to 45 MJ/kg
const fig3 = chart({
  title: 'Recovered turbine inlet temperature against assumed fuel energy', xLabel: 'Fuel lower heating value (MJ/kg)', yLabel: 'Turbine inlet temperature (K)',
  series: [
    { name: 'Initial case', kind: 'line', x: lhvs, y: lhvs.map((l) => solve(CASES[0], l * 1e6).T3) },
    { name: 'Final case', kind: 'line', x: lhvs, y: lhvs.map((l) => solve(CASES[1], l * 1e6).T3) },
  ],
  vlines: [{ x: 43, text: '43 MJ/kg (our choice)', left: true }],
  xDomain: [40, 45], yDomain: [1130, 1270],
  desc: 'The recovered turbine inlet temperature rises with the assumed fuel heating value, but the two cases stay within about three kelvin of each other across the whole range of kerosene heating values.',
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ts', figure(fig1, 'Figure 1. The two cycles the paper’s own numbers imply, drawn with the Heat engine cycles tool. The lower pressure ratio compresses to a cooler 513.6 K and then adds 1.6 % more heat, which lands it within 2.3 K of the same turbine inlet temperature.'));
md = inject(md, 'optimum', figure(fig2, 'Figure 2. Ideal specific work against pressure ratio at the recovered turbine inlet temperature. The peak is at 12.229, exactly the closed form (T3/T1) to the power 1.75, and the engine runs on the flat approach to it — which is why a 5.5 % cut in pressure ratio costs 0.8 %.'));
md = inject(md, 'lhv', figure(fig3, 'Figure 3. The turbine inlet temperature we recover depends on the fuel heating value we assume, but the gap between the two cases does not: it stays between 1.5 and 2.8 K over every plausible kerosene value.'));
fs.writeFileSync(ART, md);

console.log(R.map((r) => ({
  name: r.name, w_kJ: r.w / 1000, mf_kgs: r.mf, fuel_kgh: r.kW * r.sfc, far: r.far, q_kJ: r.q / 1000,
  eta: r.eta, T2: r.T2, T3: r.T3, idealEta: r.ideal.eta, idealW_kJ: r.ideal.wnet / 1000, bwr: r.ideal.bwr,
  fracOfIdeal: r.w / r.ideal.wnet, carnot: r.ideal.carnot,
})));
console.log({
  dW: R[1].w / R[0].w - 1, dQ: R[1].q / R[0].q - 1, dIdealW: R[1].ideal.wnet / R[0].ideal.wnet - 1,
  dIdealEta: R[1].ideal.eta / R[0].ideal.eta - 1, dTIT: R[1].T3 - R[0].T3, TIT,
  opt, optClosed: (TIT / T1) ** (AIR.gamma / (2 * (AIR.gamma - 1))),
  wAt8: CY.cycle('brayton', { T1, P1, rp: 8, Tmax: TIT }, AIR).wnet / 1000, wPeak: best / 1000,
  belowPeak: 1 - CY.cycle('brayton', { T1, P1, rp: 8, Tmax: TIT }, AIR).wnet / best,
  fixedTITdrop: CY.cycle('brayton', { T1, P1, rp: 7.56, Tmax: TIT }, AIR).wnet / CY.cycle('brayton', { T1, P1, rp: 8, Tmax: TIT }, AIR).wnet - 1,
  titGapAt40: solve(CASES[1], 40e6).T3 - solve(CASES[0], 40e6).T3,
  titGapAt45: solve(CASES[1], 45e6).T3 - solve(CASES[0], 45e6).T3,
});
