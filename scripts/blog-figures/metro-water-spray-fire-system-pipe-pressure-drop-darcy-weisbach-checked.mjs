// Figures for src/blog/discoveries/metro-water-spray-fire-system-pipe-pressure-drop-darcy-weisbach-checked.md, made with the maths
// of the Pipe network tool (src/lib/sci/pipenet.ts).
// Run: node scripts/blog-figures/metro-water-spray-fire-system-pipe-pressure-drop-darcy-weisbach-checked.mjs
import fs from 'node:fs';
import { pipeFlow } from '../../src/lib/sci/pipenet.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/metro-water-spray-fire-system-pipe-pressure-drop-darcy-weisbach-checked.md', import.meta.url);

// Paper (Filippov, Yusupdzhanov, Zybina, Klochihin and Chalovskaya 2021, EPJ Web of Conferences 248: 02006,
// doi:10.1051/epjconf/202124802006, CC BY 4.0): high-pressure water spray for a metro rolling-stock zone. Water 1000 kg/m3,
// 0.001 Pa s; relative roughness "3e-5"; tap pipe 12 mm with 1.5 mm wall, other pipes 38 mm with 3 mm wall; guaranteed pump
// outlet 8.5 MPa, 6 MPa wanted at the sprayers, 2.5 MPa allowed loss. Table 1 gives for 9 sections: flow Q (l/min), length L (m),
// numbers of sharp and smooth bends, velocity V (m/s), Reynolds number and pressure loss (bar, as read from the text).
const ROWS = [
  // Q, L, bends each kind, inner diameter mm, paper V, paper Re, paper dp (bar)
  [34.2, 0.5, 2, 9, 8.96, 80679, 1.56], [34.2, 9, 2, 32, 0.71, 22691, 0.03], [68.4, 9, 2, 32, 1.42, 45382, 0.09],
  [85.5, 380, 15, 32, 1.77, 56728, 4.73], [171, 5, 8, 32, 3.55, 113455, 0.79], [342, 5, 8, 32, 7.09, 226911, 3.12],
  [171, 3, 8, 32, 3.55, 113455, 0.70], [128.25, 425, 45, 32, 2.66, 85092, 12.50], [256.5, 3, 6, 32, 5.32, 170183, 1.25],
];
const PAPER_TOTAL = 24.79, LIMIT = 25, PUMP = 85, MIN_SPRAY = 60;
const fl = { rho: 1000, mu: 0.001 };
const BAR = (fl.rho * 9.80665) / 1e5; // bar per metre of water head
const EPS = 3e-5; // m. OUR READING of the paper's "3e-5": an absolute roughness of 0.03 mm (it fits; a relative 3e-5 does not)
const KPAIR = 1.19; // loss coefficient of one sharp plus one smooth bend, fitted by us to Table 1
function sections(eps, kpair, qScale = 1, method = 'colebrook') {
  return ROWS.map(([Q, L, nb, d]) => {
    const p = pipeFlow({ L, D: d / 1000, eps, K: nb * kpair }, (Q * qScale) / 60000, fl, method);
    return { V: p.V, Re: p.Re, f: p.f, dp: p.h * BAR, fric: p.hMajor * BAR, minor: p.hMinor * BAR };
  });
}
const base = sections(EPS, KPAIR);
const total = (s) => s.reduce((a, r) => a + r.dp, 0);
// Least-squares fit of the bend coefficient to the paper's Table 1 (so the 1.19 is checkable).
{
  const parts = sections(EPS, 0), unit = sections(EPS, 1);
  let s1 = 0, s2 = 0;
  parts.forEach((p, i) => { const k = unit[i].dp - p.dp; s1 += (ROWS[i][6] - p.dp) * k; s2 += k * k; });
  var kFit = s1 / s2;
}
const rms = (s) => Math.sqrt(s.reduce((a, r, i) => a + (r.dp - ROWS[i][6]) ** 2, 0) / 9);
const swamee = sections(EPS, KPAIR, 1, 'swamee');
const smooth = sections(0, KPAIR);
const out = {
  kFit: +kFit.toFixed(3), rms: +rms(base).toFixed(3), rmsSwamee: +rms(swamee).toFixed(3), rmsSmooth: +rms(smooth).toFixed(3),
  maxVdiffPct: +Math.max(...base.map((r, i) => Math.abs(r.V / ROWS[i][4] - 1) * 100)).toFixed(2),
  maxRediffPct: +Math.max(...base.map((r, i) => Math.abs(r.Re / ROWS[i][5] - 1) * 100)).toFixed(2),
  rows: base.map((r, i) => ({ V: +r.V.toFixed(2), Re: Math.round(r.Re), f: +r.f.toFixed(4), dp: +r.dp.toFixed(2), paper: ROWS[i][6], fric: +r.fric.toFixed(2), minor: +r.minor.toFixed(2) })),
  total: +total(base).toFixed(2), totalSwamee: +total(swamee).toFixed(2), paperTotal: PAPER_TOTAL,
  fricShare: +(base.reduce((a, r) => a + r.fric, 0) / total(base) * 100).toFixed(0),
  s8share: +(base[7].dp / total(base) * 100).toFixed(0),
  atPump: +(PUMP - total(base)).toFixed(1),
  flowPlus10: +total(sections(EPS, KPAIR, 1.1)).toFixed(2), flowPlus20: +total(sections(EPS, KPAIR, 1.2)).toFixed(2),
  rough: [0, 0.03e-3, 0.1e-3, 0.2e-3].map((e) => ({ eps_mm: e * 1e3, total: +total(sections(e, KPAIR)).toFixed(2) })),
};
// Roughness at which the 25 bar allowance is reached, and flow scale at which it is reached.
const solveFor = (fn, lo, hi) => { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (fn(m) > LIMIT) hi = m; else lo = m; } return (lo + hi) / 2; };
out.roughLimit_mm = +(solveFor((e) => total(sections(e, KPAIR)), 0, 2e-3) * 1e3).toFixed(3);
out.flowLimit = +solveFor((q) => total(sections(EPS, KPAIR, q)), 0.9, 1.5).toFixed(3);
console.log(JSON.stringify(out, null, 1));

const idx = ROWS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Pressure loss in each section: paper and tool', xLabel: 'Section (paper\'s Table 1, from pump to farthest sprayer)', yLabel: 'Pressure loss (bar)',
  series: [
    { name: 'paper (Table 1)', kind: 'dots', size: 5, x: idx, y: ROWS.map((r) => r[6]), colour: 'var(--ink)' },
    { name: 'tool, 0.03 mm, K 1.19', kind: 'dots', size: 3, x: idx, y: base.map((r) => r.dp), colour: 'var(--c-blog)' },
  ],
  xDomain: [0.5, 9.5], yDomain: [0, 14], xTicks: idx, yTicks: [0, 2, 4, 6, 8, 10, 12, 14],
  desc: `Section by section the Pipe network maths with a 0.03 mm roughness and one fitted bend coefficient lands within ${out.rms} bar (rms) of the paper's printed pressure losses; the long sections 4 and 8 carry most of the loss.`,
  height: 290,
});
const rs = Array.from({ length: 41 }, (_, i) => i * 0.005);
const fig2 = chart({
  title: 'Total loss against pipe roughness and flow', xLabel: 'Absolute roughness of the 38 mm and 12 mm pipes (mm)', yLabel: 'Total pressure loss (bar)',
  series: [
    { name: 'design flow', kind: 'line', x: rs, y: rs.map((e) => total(sections(e / 1000, KPAIR))) },
    { name: 'flow + 10 %', kind: 'line', x: rs, y: rs.map((e) => total(sections(e / 1000, KPAIR, 1.1))), dash: '6 4' },
  ],
  xDomain: [0, 0.2], yDomain: [15, 40], yTicks: [15, 20, 25, 30, 35, 40],
  hlines: [{ y: LIMIT, text: 'allowed loss 25 bar' }], vlines: [{ x: 0.03, text: 'paper: 0.03', left: true }],
  desc: `The total loss is ${out.total} bar at the paper's roughness, just under the 25 bar allowance; it reaches 25 bar at a roughness of ${out.roughLimit_mm} mm, and with 10 % more flow it is ${out.flowPlus10} bar.`,
  height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sections', figure(fig1, 'Figure 1. Pressure loss in each of the nine sections: the paper\'s Table 1 (black) and the Pipe network maths with Darcy-Weisbach, the Colebrook-White friction factor, a 0.03 mm roughness and a fitted bend coefficient (coloured).'));
  md = inject(md, 'rough', figure(fig2, 'Figure 2. Total pressure loss from the pump to the farthest sprayer as the pipe roughness grows, at the design flow and with 10 % more flow. The design sits close under the 25 bar allowance, so the margin is thin.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
