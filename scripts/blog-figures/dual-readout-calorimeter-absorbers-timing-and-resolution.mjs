// Figures for src/blog/discoveries/dual-readout-calorimeter-absorbers-timing-and-resolution.md, made with the maths of
// the Particle detectors tool (src/lib/sci/particle-detectors.ts: material, shower, stochasticFromPhotoelectrons,
// calResolution).
// Run: node scripts/blog-figures/dual-readout-calorimeter-absorbers-timing-and-resolution.mjs
import fs from 'node:fs';
import * as D from '../../src/lib/sci/particle-detectors.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/dual-readout-calorimeter-absorbers-timing-and-resolution.md', import.meta.url);

// From Jang (2025) for the Korea Dual-Readout Calorimeter R&D Collaboration, EPJ Web of Conferences 320, 00050
// (CALOR 2024), doi:10.1051/epjconf/202532000050 (CC BY 4.0).
// Table 1: light yield in photoelectrons per GeV, scintillation and Cherenkov, for five absorbers.
// Table 2: average timing resolution in ps (30 % leading-edge), each +- 1 ps.
// Densities and the brass composition are OUR inputs (standard values), since the paper gives neither.
const ABS = [
  { id: 'Cu', name: 'copper', formula: 'Cu', rho: 8.96, ys: 1130, yc: 73, ts: 71.2, tc: 60.9 },
  { id: 'brass', name: 'brass', formula: 'Cu17Zn8', rho: 8.5, ys: 1180, yc: 77, ts: 70.9, tc: 65.6 },
  { id: 'Fe', name: 'iron', formula: 'Fe', rho: 7.874, ys: 1240, yc: 81, ts: 78.5, tc: 71.2 },
  { id: 'Pb', name: 'lead', formula: 'Pb', rho: 11.35, ys: 1000, yc: 57, ts: 56.9, tc: 53.3 },
  { id: 'W', name: 'tungsten', formula: 'W', rho: 19.3, ys: 600, yc: 35, ts: 59.9, tc: 55.7 },
];
const E_CAL = 20; // GeV, the paper's calibration electron energy

const rows = ABS.map((a) => {
  const mat = D.material({ formula: a.formula, density: a.rho });
  const sh = D.shower(E_CAL, mat, 'e');
  return { ...a, X0cm: mat.X0cm, Ec: mat.Ec, lambdaI: mat.lambdaI, L98cm: sh.L98cm, tmax: sh.tmax,
    floorS: D.stochasticFromPhotoelectrons(a.ys) * 100, floorC: D.stochasticFromPhotoelectrons(a.yc) * 100 };
});

// Dual-readout combination from the paper's own h/e values.
const heC = 0.34, heS = 0.83, heSW = 0.99;
const chi = (1 - heS) / (1 - heC), chiW = (1 - heSW) / (1 - heC);
const combined = (r, x) => (Math.sqrt((r.floorS / 100) ** 2 + x * x * (r.floorC / 100) ** 2) / (1 - x)) * 100;

// The pion resolution is over-determined: 6.53 % at 20 GeV and under 4 % at 110 GeV fix both terms.
let sol = null;
for (let a = 0.10; a <= 0.40; a += 1e-5) { const b2 = 0.0653 ** 2 - (a * a) / 20; if (b2 < 0) continue; const b = Math.sqrt(b2); const d = Math.abs(D.calResolution(110, a, b, 0) - 0.04); if (!sol || d < sol.d) sol = { a, b, d }; }
const aCap = 0.0653 * Math.sqrt(20); // the 20 GeV point alone, with no constant term

// Straight line through timing against shower depth (ordinary least squares), for both channels.
const lsq = (x, y) => { const n = x.length, mx = x.reduce((p, q) => p + q) / n, my = y.reduce((p, q) => p + q) / n;
  let sxy = 0, sxx = 0, syy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; }
  return { m: sxy / sxx, c: my - (sxy / sxx) * mx, r: sxy / Math.sqrt(sxx * syy) }; };
const L = rows.map((r) => r.L98cm);
const fitS = lsq(L, rows.map((r) => r.ts)), fitC = lsq(L, rows.map((r) => r.tc));
const invN = rows.map((r) => 1 / Math.sqrt(r.yc));
const fitPhoton = lsq(invN, rows.map((r) => r.tc));

const xline = [6, 34];
const fig1 = chart({
  title: 'Timing resolution against shower depth', xLabel: '98 % longitudinal containment at 20 GeV (cm)', yLabel: 'timing resolution (ps)',
  series: [
    { name: 'scintillation', kind: 'dots', x: L, y: rows.map((r) => r.ts), size: 5 },
    { name: 'Cherenkov', kind: 'dots', x: L, y: rows.map((r) => r.tc), size: 5 },
    { name: '', noLegend: true, kind: 'line', x: xline, y: xline.map((v) => fitS.m * v + fitS.c), colour: 'var(--c-blog)', dash: '5 4' },
    { name: '', noLegend: true, kind: 'line', x: xline, y: xline.map((v) => fitC.m * v + fitC.c), colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [6, 34], yDomain: [45, 85],
  desc: 'The published timing resolution of each absorber against the 98 per cent shower-containment depth the Particle detectors tool works out for it. Both channels improve as the shower gets shorter, the opposite of what photon counting would predict from the light yields.',
  height: 270,
});
const Es = Array.from({ length: 120 }, (_, i) => 3 + i * 0.9);
const fig2 = chart({
  title: 'Pion resolution: what two printed numbers fix', xLabel: 'pion energy (GeV)', yLabel: 'σ/E (%)',
  series: [
    { name: 'a 25.5, b 3.17', kind: 'line', x: Es, y: Es.map((E) => D.calResolution(E, sol.a, sol.b, 0) * 100) },
    { name: 'a 30, b 0', kind: 'line', x: Es, y: Es.map((E) => D.calResolution(E, 0.30, 0, 0) * 100), dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: [20, 110], y: [6.53, 4.0], size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [3, 112], yDomain: [2, 18],
  desc: 'The resolution curve that passes through both printed points, 6.53 per cent at 20 GeV and 4 per cent at 110 GeV, needs a stochastic term of 25.5 per cent and a constant term of 3.17 per cent. The paper\'s stated ceiling of 30 per cent with no constant term misses both.',
  height: 265,
});

for (const r of rows) console.log(`${r.id}: X0 ${r.X0cm.toFixed(3)} cm, Ec ${r.Ec.toFixed(1)} MeV, lambda_I ${r.lambdaI.toFixed(2)} cm, L98 ${r.L98cm.toFixed(2)} cm, floor S ${r.floorS.toFixed(3)} %, floor C ${r.floorC.toFixed(3)} %, t_S ${r.ts} ps, t_C ${r.tc} ps`);
// The paper's quoted electron stochastic terms, and the sampling fluctuation they leave once photon counting is removed.
const QUOTED = { Cu: 12.0, brass: 12.0, Fe: 12.0, Pb: 12.7, W: 14.1 };
for (const r of rows) {
  const q = QUOTED[r.id], asScint = q * q - r.floorS ** 2, asCher = q * q - r.floorC ** 2;
  console.log(`${r.id}: quoted ${q} % | as scintillation, sampling term ${Math.sqrt(asScint).toFixed(2)} % | as Cherenkov, ${asCher >= 0 ? Math.sqrt(asCher).toFixed(2) + ' %' : 'IMPOSSIBLE (below its own photon floor)'}`);
}
console.log('chi =', chi.toFixed(4), ' chi(W) =', chiW.toFixed(5), ' noise amplification 1/(1-chi) =', (1 / (1 - chi)).toFixed(4));
console.log('combined photostatistics floor: Cu', combined(rows[0], chi).toFixed(3), '% W', combined(rows[4], chiW).toFixed(3), '%');
console.log('pion fit a =', (sol.a * 100).toFixed(2), '% b =', (sol.b * 100).toFixed(3), '%; cap on a from the 20 GeV point alone', (aCap * 100).toFixed(2), '%');
console.log('a=30 %, b=0 would give', (D.calResolution(20, 0.3, 0, 0) * 100).toFixed(2), '% at 20 GeV and', (D.calResolution(110, 0.3, 0, 0) * 100).toFixed(2), '% at 110 GeV');
console.log('timing vs L98: scint slope', fitS.m.toFixed(3), 'ps/cm r', fitS.r.toFixed(4), '| Cherenkov slope', fitC.m.toFixed(3), 'r', fitC.r.toFixed(4), '| vs 1/sqrt(N) r', fitPhoton.r.toFixed(4));
console.log('t sqrt(N) Cherenkov:', rows.map((r) => (r.tc * Math.sqrt(r.yc)).toFixed(0)).join(' '));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'timing', figure(fig1, 'Figure 1. The paper\'s timing resolutions against the shower depth the Particle detectors tool computes for each absorber at 20 GeV. Dashed lines are straight-line fits (r = 0.94 and 0.90).'));
  md = inject(md, 'pion', figure(fig2, 'Figure 2. The two printed pion-resolution numbers, and the resolution curve that passes through both, drawn with the tool\'s own sigma/E formula.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
