// Figures for src/blog/discoveries/rankine-reheat-regenerative-cycle-same-parameters-10-mpa-500-c-efficiency-recheck.md, made with the maths of the
// Steam tables and Rankine cycle calculator (src/lib/sci/if97.ts: IAPWS-IF97 properties, isentropic states, rankine()).
// Run: node scripts/blog-figures/rankine-reheat-regenerative-cycle-same-parameters-10-mpa-500-c-efficiency-recheck.mjs
import fs from 'node:fs';
import * as W from '../../src/lib/sci/if97.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rankine-reheat-regenerative-cycle-same-parameters-10-mpa-500-c-efficiency-recheck.md', import.meta.url);
// Inputs from the paper: Wang and Wang (2021), E3S Web Conf. 245: 03015, doi:10.1051/e3sconf/202124503015 (CC BY 4.0).
// 10 MPa and 500 C, extraction and reheat pressure 3.5 MPa, reheat to 500 C, condenser 0.0035 MPa, pump work neglected.
// The paper's enthalpies (kJ/kg): h1 3373, hA 1972, h0 3070, hb 3453, h2 2142 (2143 in places), h'2 110.95 and h'0 1017.39 (= 4.1868 x t_s).
// Printed efficiencies: simple 42.95 %, reheat 44.28 %, regenerative 45.21 %, regenerative with reheat 46.27 %; printed exit quality 0.764 (text) and 0.746 (tables).
const K = 273.15, P1 = 10, T1 = 500, P0 = 3.5, PC = 0.0035;
const PAPER = { h1: 3373, hA: 1972, h0: 3070, hb: 3453, h2: 2142, hf2: 110.95, hf0: 1017.39 };
// Two ways to fill the same formulas: the paper's own enthalpies, or IF97 values for the same states.
const s1 = W.pT(P1, T1 + K), sat2 = W.satP(PC), sat0 = W.satP(P0);
const A = W.pX(PC, 's', s1.s), M = W.pX(P0, 's', s1.s), B = W.pT(P0, 500 + K), E = W.pX(PC, 's', B.s);
const IF = { h1: s1.h, hA: A.h, h0: M.h, hb: B.h, h2: E.h, hf2: sat2.liq.h, hf0: sat0.liq.h };
const cycles = (h, h2w = h.h2) => {
  const al = (h.hf0 - h.hf2) / (h.h0 - h.hf2);
  const simple = { q1: h.h1 - h.hf2, w: h.h1 - h.hA }, reheat = { q1: h.h1 - h.hf2 + h.hb - h.h0, w: h.h1 - h.h0 + h.hb - h2w };
  const reg = { q1: h.h1 - h.hf0, w: h.h1 - h.h0 + (1 - al) * (h.h0 - h.hA) }, rr = { q1: h.h1 - h.hf0 + (1 - al) * (h.hb - h.h0), w: h.h1 - h.h0 + (1 - al) * (h.hb - h2w) };
  const f = (c) => ({ q1: +c.q1.toFixed(2), w: +c.w.toFixed(2), eta: +(100 * c.w / c.q1).toFixed(2), d: +(3600 / c.w).toFixed(2) });
  return { al: +al.toFixed(4), simple: f(simple), reheat: f(reheat), reg: f(reg), rr: f(rr) };
};
const cp = cycles(PAPER), ci = cycles(IF);
const rk = W.rankine({ pBoil: P1, T3: T1 + K, pCond: PC, etaT: 1, etaP: 1 });
const rr = W.rankine({ pBoil: P1, T3: T1 + K, pCond: PC, etaT: 1, etaP: 1, reheat: { p: P0, T: 500 + K } });
const out = {
  IF: Object.fromEntries(Object.entries(IF).map(([k, v]) => [k, +v.toFixed(2)])), xA: +A.x.toFixed(4), x2: +E.x.toFixed(4), ts2: +(sat2.T - K).toFixed(2), ts0: +(sat0.T - K).toFixed(2), Tm: +(M.T - K).toFixed(1),
  shortcut2: +(4.1868 * (sat2.T - K)).toFixed(2), shortcut0: +(4.1868 * (sat0.T - K)).toFixed(2), cp, ci,
  rankineTool: { eta: +(rk.eta * 100).toFixed(2), wT: +rk.wT.toFixed(1), wP: +rk.wP.toFixed(1), x: +rk.xExit.toFixed(4) }, reheatTool: { eta: +(rr.eta * 100).toFixed(2), wT: +rr.wT.toFixed(1), x: +rr.xExit.toFixed(4) },
  check1613: +((PAPER.h1 - PAPER.h0 + PAPER.hb - 2143)).toFixed(0),
};
console.log(JSON.stringify(out));

const names = ['Simple', 'Reheat', 'Regenerative', 'Regen. + reheat'];
const fig1 = chart({
  title: 'Thermal efficiency of four cycles: paper against steam tables', xLabel: 'Cycle (1 simple, 2 reheat, 3 regenerative, 4 both)', yLabel: 'Efficiency (%)',
  series: [
    { name: 'Printed in the paper', kind: 'dots', x: [1, 2, 3, 4], y: [42.95, 44.28, 45.21, 46.27], size: 5 },
    { name: 'Same formulas, IF97 enthalpies', kind: 'dots', x: [1, 2, 3, 4], y: [ci.simple.eta, ci.reheat.eta, ci.reg.eta, ci.rr.eta], size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 4.5], yDomain: [42, 47], xTicks: [1, 2, 3, 4],
  desc: `Using exact steam-table enthalpies in the paper's formulas gives ${ci.simple.eta} %, ${ci.reheat.eta} %, ${ci.reg.eta} % and ${ci.rr.eta} % against the printed 42.95, 44.28, 45.21 and 46.27 %.`, height: 260,
});
const PR = Array.from({ length: 30 }, (_, i) => +(0.5 + i * 0.3).toFixed(2));
const eta = (p) => +(100 * W.rankine({ pBoil: P1, T3: T1 + K, pCond: PC, etaT: 1, etaP: 1, reheat: { p, T: 500 + K } }).eta).toFixed(3);
const fig2 = chart({
  title: 'Reheat efficiency against reheat pressure (10 MPa, 500 °C)', xLabel: 'Reheat pressure (MPa)', yLabel: 'Efficiency (%)',
  series: [
    { name: 'Calculator, reheat at 500 °C, pump work included', kind: 'line', x: PR, y: PR.map(eta) },
    { name: 'Paper: 3.5 MPa', kind: 'dots', x: [3.5], y: [eta(3.5)], size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 9], yDomain: [42, 46], hlines: [{ y: +(rk.eta * 100).toFixed(3), text: 'no reheat' }],
  desc: `Adding a 500 °C reheat raises the ideal efficiency above the no-reheat ${out.rankineTool.eta} % for every reheat pressure from 0.5 to 9 MPa; the paper's 3.5 MPa gives ${eta(3.5)} %.`, height: 260,
});
out.etaCurve = { e1: eta(1), e35: eta(3.5), e6: eta(6), emax: Math.max(...PR.map(eta)), pmax: PR[PR.map(eta).indexOf(Math.max(...PR.map(eta)))] };
console.log(JSON.stringify(out.etaCurve));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'eta', figure(fig1, 'Figure 1. Thermal efficiency of the paper\'s four cycles: the printed values (dark) and the paper\'s own formulas filled with IAPWS-IF97 enthalpies from the Steam tables calculator (blue).'));
  md = inject(md, 'reheat', figure(fig2, 'Figure 2. Ideal-cycle efficiency of 10 MPa, 500 °C steam expanding to 3.5 kPa with one reheat to 500 °C, against the reheat pressure, from the calculator (pump work included). The dot is the paper\'s 3.5 MPa.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
