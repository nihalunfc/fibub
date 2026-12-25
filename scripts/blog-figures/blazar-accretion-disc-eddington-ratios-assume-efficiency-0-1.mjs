// Figures for src/blog/discoveries/blazar-accretion-disc-eddington-ratios-assume-efficiency-0-1.md,
// made with the maths of the Accretion disks calculator (src/lib/sci/accretion-disks.ts) and Kerr orbits.
// Run: node scripts/blog-figures/blazar-accretion-disc-eddington-ratios-assume-efficiency-0-1.mjs
import fs from 'node:fs';
import * as A from '../../src/lib/sci/accretion-disks.ts';
import { isco } from '../../src/lib/sci/kerr-orbits.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/blazar-accretion-disc-eddington-ratios-assume-efficiency-0-1.md', import.meta.url);

// Inputs from the paper: Kyriopoulos et al. (2026), A&A, doi 10.1051/0004-6361/202557154 (CC BY).
// Table B.1, extinction-corrected sub-column: name, log10 M/Msun, log10 Mdot/(Msun/yr), log10 lambda_Edd,
// then the number of decimals printed in each of the three (for the rounding budget), and whether lambda is a lower limit.
const ROWS = [
  ['PSO J0309+27', 9.25, 0.75, -0.8, [2, 2, 1], false],
  ['B2 1023+25', 9.26, 1.60, -0.007, [2, 2, 3], false],
  ['SDSS J0131-0321', 9.72, 1.76, -0.30, [2, 2, 2], false],
  ['GB6 B1428+4217', 8.90, 1.09, -0.3, [2, 2, 1], true],
  ['PMN J2134-0419', 9.13, 1.15, -0.32, [2, 2, 2], false],
  ['J151002+570243', 8.8, 0.95, -0.20, [1, 2, 2], false],
  ['J222032.50+002537.5', 9.08, 0.83, -0.59, [2, 2, 2], false],
  ['J142048.01+120545.9', 8.65, 0.97, -0.02, [2, 2, 2], false],
  ['J135406-020603', 9.2, 1.06, -0.5, [1, 2, 1], false],
  ['J020346+113445', 9.59, 0.99, -0.95, [2, 2, 2], false],
  ['J013126-100931', 9.46, 0.47, -1.33, [2, 2, 2], false],
  ['J064632+445116', 9.65, 1.33, -0.66, [2, 2, 2], false],
  ['S5 0014+813', 9.95, 2.29, -0.033, [2, 2, 3], true],
  ['J212912-153841', 9.95, 1.93, -0.36, [2, 2, 2], false],
  ['PKS 0537-286', 9.29, 0.92, -0.71, [2, 2, 2], false],
  ['GB6 0805+614', 9.76, 0.74, -1.12, [2, 2, 2], false],
  ['PKS 0519+01', 9.1, 0.3, -1.12, [1, 1, 2], false],
  ['PMN J1344-1723', 8.4, 0.50, -0.5, [1, 2, 1], true],
  ['TXS 1149-084', 8.52, 0.74, -0.2, [2, 2, 1], true],
  ['PKS 2149-306', 9.55, 1.21, -0.68, [2, 2, 2], false],
  ['4C 71.07', 9.59, 1.543, -0.40, [2, 3, 2], false],
  ['PKS 0227-369', 8.5, 0.56, -0.3, [1, 2, 1], false],
  ['PKS 0528+134', 9.29, 1.46, -0.2, [2, 2, 1], false],
];
const ETA_PAPER = 0.1, RIN = 6, ROUT = 2000;

const gPerMsunYr = A.MSUN / A.YR;                    // g/s for one solar mass per year
const leddPerMsun = A.eddington(1);                  // erg/s per solar mass
const K = Math.log10((ETA_PAPER * gPerMsunYr * A.C * A.C) / leddPerMsun);
const budget = (d) => 0.5 * (10 ** -d[0] + 10 ** -d[1] + 10 ** -d[2]);
const audit = ROWS.map(([name, lM, lMd, lLam, dec, limit]) => {
  const calc = lMd - lM + K, resid = lLam - calc, b = budget(dec);
  return { name, lM, lMd, lLam, limit, calc: +calc.toFixed(4), resid: +resid.toFixed(4), budget: +b.toFixed(4), ok: limit ? calc >= lLam - b : Math.abs(resid) <= b };
});
const plain = audit.filter((r) => !r.limit);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[(s.length - 1) >> 1]; };

// Figure 1: residual against the printed Eddington ratio, with each row's own rounding budget.
const byX = [...plain].sort((a, b) => a.lLam - b.lLam);
const fig1 = chart({
  title: 'Printed minus recomputed Eddington ratio', xLabel: 'Printed log₁₀ λ_Edd', yLabel: 'Residual (dex)',
  series: [
    { name: 'Residual', kind: 'dots', x: plain.map((r) => r.lLam), y: plain.map((r) => r.resid), size: 3.4 },
    { name: 'Rounding budget', kind: 'line', x: byX.map((r) => r.lLam), y: byX.map((r) => r.budget), colour: 'var(--muted)', dash: '4 4' },
    { name: '', noLegend: true, kind: 'line', x: byX.map((r) => r.lLam), y: byX.map((r) => -r.budget), colour: 'var(--muted)', dash: '4 4' },
  ],
  xDomain: [-1.45, 0.05], yDomain: [-0.13, 0.29], hlines: [{ y: 0, text: '' }],
  vlines: [{ x: -1.12, text: 'GB6 0805+614', left: true, dy: 0 }],
  desc: 'Residual between each printed log Eddington ratio and the value recomputed from the same row mass and accretion rate, against the printed ratio, with the per-row rounding budget as dashed lines. Eighteen of nineteen rows fall inside their budget; GB6 0805+614 sits 0.246 dex above it.',
  height: 280,
});

// Figure 2: radiative efficiency against spin, with the paper's two incompatible assumptions marked.
const sw = A.spinSweepEff(121);
let lo = 0, hi = 0.998; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; A.efficiency(m) < ETA_PAPER ? (lo = m) : (hi = m); }
const spinFor01 = (lo + hi) / 2;
const fig2 = chart({
  title: 'Thin-disc efficiency against black hole spin', xLabel: 'Spin a', yLabel: 'Radiative efficiency η',
  series: [
    { name: 'Novikov-Thorne η(a)', kind: 'line', x: sw.a.map((v) => +v.toFixed(3)), y: sw.eta.map((v) => +v.toFixed(4)) },
    { name: 'The paper\'s two assumptions', kind: 'dots', x: [0, +spinFor01.toFixed(4)], y: [+A.efficiency(0).toFixed(4), ETA_PAPER], size: 4.5 },
  ],
  xDomain: [-1, 1], yDomain: [0, 0.35],
  hlines: [{ y: ETA_PAPER, text: 'η = 0.1 (assumed for λ_Edd)' }, { y: A.efficiency(0), text: 'η = 0.0572 (spin 0, inner edge 6 Rg)' }],
  vlines: [{ x: +spinFor01.toFixed(4), text: 'a = 0.674', dy: 34 }],
  desc: 'Radiative efficiency of a thin disc against black hole spin. The paper assumes a non-spinning hole, where the efficiency is 0.0572, but uses 0.1 for its Eddington ratios, which needs a spin of 0.674.',
  height: 280,
});

console.log(JSON.stringify({
  K: +K.toFixed(6), leddPerMsun: +leddPerMsun.toPrecision(7), gPerMsunYr: +gPerMsunYr.toPrecision(6),
  plainRows: plain.length, plainPass: plain.filter((r) => r.ok).length,
  limitRows: audit.filter((r) => r.limit).length, limitPass: audit.filter((r) => r.limit && r.ok).length,
  medianAbsResid: +med(plain.filter((r) => r.ok).map((r) => Math.abs(r.resid))).toFixed(4),
  worst: plain.filter((r) => !r.ok).map((r) => ({ name: r.name, printed: r.lLam, calc: r.calc, resid: r.resid, budget: r.budget })),
  shiftIfNT: +Math.log10(A.efficiency(0) / ETA_PAPER).toFixed(4), shiftIf1over12: +Math.log10(1 / 12 / ETA_PAPER).toFixed(4),
  etaSpin0: +A.efficiency(0).toFixed(6), closedForm: +(1 - Math.sqrt(8 / 9)).toFixed(6),
  spinFor01: +spinFor01.toFixed(4), iscoThere: +isco(spinFor01, 1).toFixed(4),
}, null, 1));

// S5 0014+813 with the paper's own numbers.
const M = 10 ** 9.95, mdot = 10 ** 2.29 * gPerMsunYr;
const d = A.disk({ mSun: M, mdot, spin: 0, rout: ROUT, profile: 'nt', fcol: 1, alpha: 0.1, X: 0.7 });
const nu = A.nuRange(d, 1, 160), sp = A.spectrum(d, 1, nu);
let pk = 0; for (let i = 0; i < nu.length; i++) if (sp.nuLnu[i] > sp.nuLnu[pk]) pk = i;
console.log(JSON.stringify({
  s5: { M: +M.toPrecision(5), mdotMsunYr: +(10 ** 2.29).toFixed(3), rin: d.rin, eta: +d.eta.toFixed(6), ledd: +d.ledd.toPrecision(5),
    lum: +d.lum.toPrecision(5), lacc: +d.lacc.toPrecision(5), lOverLedd: +(d.lum / d.ledd).toFixed(4), logLOverLedd: +Math.log10(d.lum / d.ledd).toFixed(4),
    tmax: +d.tmax.toFixed(0), rTmax: +d.rTmax.toFixed(2), peakHz: +nu[pk].toPrecision(4), peakNm: +((A.C / nu[pk]) * 1e7).toPrecision(4), peakEV: +((A.H * nu[pk]) / A.EV).toPrecision(3) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'resid', figure(fig1, 'Figure 1. Printed log Eddington ratio minus the value recomputed from the same row\'s mass and accretion rate, for the 19 rows with a plain ratio. The dashed lines are each row\'s own rounding budget. Eighteen rows fall inside it; GB6 0805+614 sits 0.246 dex above.'));
  md = inject(md, 'eta', figure(fig2, 'Figure 2. Radiative efficiency of a thin Novikov-Thorne disc against black hole spin, from the Accretion disks calculator. The paper assumes a non-spinning hole with its inner edge at 6 Rg, where the efficiency is 0.0572, but uses 0.1 for its Eddington ratios: that needs a spin of 0.674.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
