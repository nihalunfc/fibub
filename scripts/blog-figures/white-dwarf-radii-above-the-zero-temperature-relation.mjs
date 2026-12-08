// Figures for src/blog/discoveries/white-dwarf-radii-above-the-zero-temperature-relation.md, made with the maths of the
// Stellar structure tool (src/lib/sci/stellar-structure.ts: whiteDwarf, wdCurve, chandrasekharMass).
// Run: node scripts/blog-figures/white-dwarf-radii-above-the-zero-temperature-relation.mjs
import fs from 'node:fs';
import * as S from '../../src/lib/sci/stellar-structure.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/white-dwarf-radii-above-the-zero-temperature-relation.md', import.meta.url);
const RSUN = 6.957e8; // metres, IAU 2015 nominal solar radius

// Inputs: Pereiras, De Vito and Benvenuto (2025), A&A 702, A75, doi:10.1051/0004-6361/202453373 (CC BY 4.0), Table 3:
// 26 white dwarfs in close binaries with measured mass (solar), radius (10^-2 solar) and effective temperature (K).
const WD = [
  ['CSS 41177B', 0.3160, 0.0110, 0.02066, 0.00042, 11864],
  ['CSS 41177A', 0.3780, 0.0230, 0.02066, 0.00042, 22497],
  ['SDSS J1329+1230', 0.3916, 0.0234, 0.01800, 0.00052, 12491],
  ['SDSS J2235+1428', 0.3977, 0.0220, 0.01975, 0.00050, 20837],
  ['SDSS J1028+0931', 0.4146, 0.0036, 0.01768, 0.00020, 12221],
  ['SDSS J1210+3347', 0.4150, 0.0100, 0.01590, 0.00050, 6000],
  ['CSS 09704', 0.4164, 0.0356, 0.02521, 0.00170, 29969],
  ['WD 1333+005', 0.4356, 0.0016, 0.01570, 0.00036, 7740],
  ['SDSS J1212-0123', 0.4393, 0.0022, 0.01680, 0.00030, 17707],
  ['SDSS J0106-0014', 0.4406, 0.0144, 0.01747, 0.00083, 13957],
  ['RR Cae', 0.4475, 0.0015, 0.01568, 0.00009, 7540],
  ['SDSS J0110+1326', 0.4656, 0.0091, 0.01840, 0.00036, 24569],
  ['CSS 080502', 0.4756, 0.0036, 0.01749, 0.00028, 17838],
  ['CSS 40190', 0.4817, 0.0077, 0.01578, 0.00039, 14901],
  ['SDSS J0857+0342', 0.5140, 0.0490, 0.02470, 0.00080, 37400],
  ['SDSS J0138-0016', 0.5290, 0.0100, 0.01310, 0.00030, 3570],
  ['SDSS J1021+1744', 0.5338, 0.0038, 0.01401, 0.00032, 10644],
  ['SDSS J0024+1745', 0.5340, 0.0090, 0.01398, 0.00070, 8272],
  ['NN Ser', 0.5354, 0.0117, 0.02080, 0.00020, 63000],
  ['GK Vir', 0.5618, 0.0142, 0.01700, 0.00030, 50000],
  ['SDSS J0314+0206', 0.5964, 0.0088, 0.01594, 0.00022, 46783],
  ['SDSS J1123-1155', 0.6050, 0.0079, 0.01278, 0.00037, 10210],
  ['SDSS J1307+2156', 0.6098, 0.0031, 0.01207, 0.00061, 8500],
  ['CSS 21357', 0.6579, 0.0097, 0.01221, 0.00046, 15909],
  ['QS Vir', 0.7816, 0.0130, 0.01068, 0.00007, 14220],
  ['V471 Tau', 0.8400, 0.0500, 0.01070, 0.00070, 34500],
];

// The zero-temperature relation: hydrostatic equilibrium with a fully degenerate, fully relativistic electron gas.
const curve = (muE, lo = 1e7, hi = 1e13, n = 90) => S.wdCurve(muE, lo, hi, n).map((p) => ({ M: p.M, R: p.R / RSUN }));
const COLD = curve(2);
const stable = COLD.filter((q, i) => i === 0 || q.M > COLD[i - 1].M);
const coldR = (M) => { for (let i = 1; i < stable.length; i++) if (M >= stable[i - 1].M && M <= stable[i].M) { const f = (M - stable[i - 1].M) / (stable[i].M - stable[i - 1].M); return stable[i - 1].R + f * (stable[i].R - stable[i - 1].R); } return NaN; };
const muForRadius = (M, R) => { let lo = 1.5, hi = 3.5; for (let k = 0; k < 44; k++) { const m = (lo + hi) / 2; const c = curve(m); const st = c.filter((q, i) => i === 0 || q.M > c[i - 1].M); let r = NaN; for (let i = 1; i < st.length; i++) if (M >= st[i - 1].M && M <= st[i].M) { const f = (M - st[i - 1].M) / (st[i].M - st[i - 1].M); r = st[i - 1].R + f * (st[i].R - st[i - 1].R); } r > R ? (lo = m) : (hi = m); } return (lo + hi) / 2; };

const rows = WD.map(([name, M, sM, R, sR, T]) => { const Rc = coldR(M); return { name, M, sM, R, sR, T, Rc, exc: 100 * (R / Rc - 1) }; });
const exc = rows.map((r) => r.exc), sorted = exc.slice().sort((a, b) => a - b);
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const mT = mean(rows.map((r) => r.T)), mE = mean(exc);
const cov = rows.reduce((s, r, i) => s + (r.T - mT) * (exc[i] - mE), 0);
const vT = rows.reduce((s, r) => s + (r.T - mT) ** 2, 0), vE = exc.reduce((s, e) => s + (e - mE) ** 2, 0);
const slope = cov / vT, pearson = cov / Math.sqrt(vT * vE), intercept = mE - slope * mT;

const fig1 = chart({
  title: 'Measured white dwarfs against the zero-temperature relation',
  xLabel: 'Mass (solar)', yLabel: 'Radius (solar, ×10⁻²)',
  series: [
    { name: 'Degenerate, zero temperature (µ_e = 2)', kind: 'line', x: stable.map((p) => +p.M.toFixed(4)), y: stable.map((p) => +(100 * p.R).toFixed(3)) },
    { name: 'Measured in close binaries', kind: 'dots', x: rows.map((r) => r.M), y: rows.map((r) => +(100 * r.R).toFixed(3)), errors: rows.map((r) => +(100 * r.sR).toFixed(3)), size: 3 },
  ],
  xDomain: [0.28, 0.90], yDomain: [0.8, 2.8],
  desc: 'Mass and radius of 26 white dwarfs measured in close binaries, with the zero-temperature degenerate relation for mu_e = 2. Twenty-four of the 26 sit above the curve.',
  height: 290,
});

const tAxis = [3000, 65000];
const fig2 = chart({
  title: 'The radius excess grows with temperature',
  xLabel: 'Effective temperature (K)', yLabel: 'Radius above the cold relation (%)',
  series: [
    { name: 'Each white dwarf', kind: 'dots', x: rows.map((r) => r.T), y: rows.map((r) => +r.exc.toFixed(1)), size: 3.2 },
    { name: 'Least-squares line', kind: 'line', x: tAxis, y: tAxis.map((t) => +(intercept + slope * t).toFixed(2)), dash: '6 4' },
  ],
  xDomain: [0, 66000], yDomain: [-10, 85],
  hlines: [{ y: 0, text: 'the cold relation' }],
  desc: 'Radius excess over the zero-temperature relation against effective temperature for the same 26 white dwarfs, with a least-squares line of about one per cent per thousand kelvin.',
  height: 285,
});

const out = {
  MCh2: +S.chandrasekharMass(2).toFixed(4), MCh1: +S.chandrasekharMass(1).toFixed(4),
  curveMaxTo1e13: +Math.max(...COLD.map((p) => p.M)).toFixed(4),
  curveMaxTo1e15: +Math.max(...curve(2, 1e7, 1e15, 100).map((p) => p.M)).toFixed(4),
  above: exc.filter((v) => v > 0).length, n: exc.length,
  median: +((sorted[12] + sorted[13]) / 2).toFixed(1), mean: +mE.toFixed(1), min: +sorted[0].toFixed(1), max: +sorted[sorted.length - 1].toFixed(1),
  pearson: +pearson.toFixed(3), slopePer1000K: +(1000 * slope).toFixed(2), intercept: +intercept.toFixed(1),
  muImplied: [['SDSS J0138-0016', 0.5290, 0.01310], ['SDSS J1307+2156', 0.6098, 0.01207]].map(([n, M, R]) => ({ n, mu: +muForRadius(M, R).toFixed(3) })),
  rows: rows.map((r) => ({ name: r.name, M: r.M, R: r.R, Rc: +r.Rc.toFixed(5), exc: +r.exc.toFixed(1), T: r.T })),
};
console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'mr', figure(fig1, 'Figure 1. The 26 white dwarfs of the paper’s Table 3, with their radius error bars, against the zero-temperature relation the Stellar structure tool integrates for a mean molecular weight per electron of 2. The curve is a floor, and only two points fall below it, by about four per cent.'));
  md = inject(md, 'excess', figure(fig2, 'Figure 2. How far each measured radius sits above the cold relation, against the star’s effective temperature. The dashed line is our least-squares fit: about one per cent per thousand kelvin, correlation 0.71.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
