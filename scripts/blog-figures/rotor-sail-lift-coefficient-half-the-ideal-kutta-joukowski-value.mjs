// Figures for src/blog/discoveries/rotor-sail-lift-coefficient-half-the-ideal-kutta-joukowski-value.md, made with
// the maths of the Potential flow builder (src/lib/sci/phpotential.ts: blasius, stagnation, velocity).
// Run: node scripts/blog-figures/rotor-sail-lift-coefficient-half-the-ideal-kutta-joukowski-value.mjs
import fs from 'node:fs';
import { blasius, stagnation, velocity } from '../../src/lib/sci/phpotential.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rotor-sail-lift-coefficient-half-the-ideal-kutta-joukowski-value.md', import.meta.url);

// Inputs: Han, Kwon, Choi and Lee (2025), Processes 13(12): 4035, doi:10.3390/pr13124035 (CC BY 4.0).
const D = 3.0, H = 17.9, R = D / 2, U = 10, RHO = 1.225;   // RHO is OUR reference value (ISA sea level)
const CFD = { sr: 2.5, cl: 7.700, cd: 1.753 };
const DRIVE = [[1.00, 63.66, 954.55, 6363.17], [1.25, 79.58, 949.27, 7910.00], [1.50, 95.49, 943.99, 9439.25],
  [1.75, 111.41, 938.72, 10950.90], [2.00, 127.32, 933.44, 12444.98], [2.25, 143.24, 928.17, 13921.47],
  [2.50, 159.15, 922.89, 15380.37], [2.75, 175.07, 917.61, 16821.69], [3.00, 190.99, 912.34, 18245.42],
  [3.25, 206.90, 907.06, 19651.57], [3.50, 222.82, 901.79, 21040.13], [3.75, 238.73, 896.51, 22411.10],
  [4.00, 254.65, 891.23, 23764.50]];

// A spinning cylinder as ideal flow: uniform stream + doublet (radius R) + vortex (circulation 2 pi R V_theta).
const flow = (sr) => ({ U, alpha: 0, els: [{ kind: 'doublet', s: 2 * Math.PI * U * R * R, x: 0, y: 0, angle: 0 }, { kind: 'vortex', s: -2 * Math.PI * R * (sr * U), x: 0, y: 0 }] });
const coeffs = (sr) => { const b = blasius(flow(sr), 0, 0, 2.2 * R, RHO, 8192); return { cl: b.Fy / (0.5 * RHO * U * U * D), cd: b.Fx / (0.5 * RHO * U * U * D) }; };

const SRS = Array.from({ length: 31 }, (_, i) => 1 + i / 10);
const ideal = SRS.map((sr) => +coeffs(sr).cl.toFixed(4));
const fig1 = chart({
  title: 'Ideal flow against the simulation: lift coefficient',
  xLabel: 'Spin ratio (surface speed ÷ wind speed)', yLabel: 'Lift coefficient',
  series: [
    { name: 'Ideal flow (tool, Blasius integral)', kind: 'line', x: SRS, y: ideal, colour: 'var(--c-blog)' },
    { name: 'Half the ideal value', kind: 'line', dash: '5 4', x: SRS, y: ideal.map((v) => +(v / 2).toFixed(4)), colour: 'var(--muted)' },
    { name: 'Paper, mesh study at SR 2.5', kind: 'dots', size: 4.5, x: [CFD.sr], y: [CFD.cl], colour: 'var(--c-tools)' },
  ],
  xDomain: [1, 4], yDomain: [0, 27], xTicks: [1, 1.5, 2, 2.5, 3, 3.5, 4], yTicks: [0, 5, 7.7, 10, 15.71, 20, 25],
  desc: 'The ideal-flow lift coefficient of a spinning cylinder rises as 2 pi times the spin ratio, reaching 15.71 at spin ratio 2.5, where the paper\'s simulation gives 7.70.',
  height: 300,
});

// Surface pressure coefficient round the cylinder, from the tool's velocity field just outside the skin.
const TH = Array.from({ length: 181 }, (_, i) => -180 + 2 * i);
const cpAt = (sr) => { const f = flow(sr); return TH.map((deg) => { const t = (deg * Math.PI) / 180, k = 1 + 1e-7; const [u, v] = velocity(f, R * k * Math.cos(t), R * k * Math.sin(t)); return +(1 - (Math.hypot(u, v) / U) ** 2).toFixed(3); }); };
const fig2 = chart({
  title: 'Ideal surface pressure the real flow cannot survive',
  xLabel: 'Angle round the cylinder (°, 0 = downwind side)', yLabel: 'Pressure coefficient',
  series: [
    { name: 'Not spinning', kind: 'line', x: TH, y: cpAt(0), colour: 'var(--ink)' },
    { name: 'Spin ratio 1', kind: 'line', x: TH, y: cpAt(1), colour: 'var(--c-tools)' },
    { name: 'Spin ratio 2.5 (the paper)', kind: 'line', x: TH, y: cpAt(2.5), colour: 'var(--c-blog)' },
  ],
  xDomain: [-180, 180], yDomain: [-21, 2.5], xTicks: [-180, -90, 0, 90, 180], yTicks: [1, 0, -5, -10, -15, -19.25],
  hlines: [{ y: 0, text: '' }],
  desc: 'Ideal-flow pressure coefficient round the cylinder. Without spin it swings between 1 and minus 3; at spin ratio 2.5 it reaches minus 19.25 on the fast side.',
  height: 300,
});

// The drive table audited three ways.
const k = (60 * U) / (2 * Math.PI * R);
const n = DRIVE.length, mx = DRIVE.reduce((s, r) => s + r[0], 0) / n, my = DRIVE.reduce((s, r) => s + r[2], 0) / n;
let sxy = 0, sxx = 0; for (const r of DRIVE) { sxy += (r[0] - mx) * (r[2] - my); sxx += (r[0] - mx) ** 2; }
const slope = sxy / sxx, inter = my - slope * mx;
const audit = DRIVE.map(([sr, rpm, tq, pw]) => {
  const om = (2 * Math.PI * rpm) / 60;
  return { sr, dRpm: rpm - sr * k, dTq: tq - (inter + slope * sr), dPw: pw - tq * om, rel: (pw - tq * om) / pw, budget: 0.005 * om + (tq * 2 * Math.PI * 0.005) / 60 + 0.005 };
});

const st = (sr) => stagnation(flow(sr), -6, 6, -6, 6, 40).map((p) => [+p[0].toFixed(4), +p[1].toFixed(4)]);
const surf = (sr, deg) => { const t = (deg * Math.PI) / 180, kk = 1 + 1e-7, [u, v] = velocity(flow(sr), R * kk * Math.cos(t), R * kk * Math.sin(t)); return Math.hypot(u, v); };

console.log(JSON.stringify({
  idealVsCfd: [1, 1.5, 2, 2.5, 3, 4].map((sr) => [sr, +coeffs(sr).cl.toFixed(4), +(2 * Math.PI * sr).toFixed(4), coeffs(sr).cd]),
  ratioAt2p5: +((2 * Math.PI * 2.5) / CFD.cl).toFixed(4),
  stagnation: [1, 1.5, 2, 2.5, 3].map((sr) => [sr, st(sr)]),
  surface: { topSpeed: surf(2.5, 90), cpTop: 1 - (surf(2.5, 90) / U) ** 2, q: 0.5 * RHO * U * U, suctionPa: 0.5 * RHO * U * U * (1 - (surf(2.5, 90) / U) ** 2) },
  forces: { area: D * H, liftN: 0.5 * RHO * U * U * D * H * CFD.cl, dragN: 0.5 * RHO * U * U * D * H * CFD.cd, idealLiftN: 0.5 * RHO * U * U * D * H * 2 * Math.PI * 2.5, ld: CFD.cl / CFD.cd, aspect: H / D },
  drive: { rpmPerSr: +k.toFixed(4), torqueFit: [+inter.toFixed(4), +slope.toFixed(4)], maxDRpm: Math.max(...audit.map((a) => Math.abs(a.dRpm))), maxDTq: Math.max(...audit.map((a) => Math.abs(a.dTq))), powerResiduals: audit.map((a) => [a.sr, +a.dPw.toFixed(2), +a.budget.toFixed(2), +(a.rel * 1e5).toFixed(2)]) },
  mesh: { clPct: +((100 * (7.701 - 7.700)) / 7.700).toFixed(3), cdPct: +((100 * (1.746 - 1.753)) / 1.753).toFixed(3) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cl', figure(fig1, 'Figure 1. The ideal-flow lift coefficient of a spinning cylinder, computed at each spin ratio by the Potential flow builder\'s Blasius contour integral (not by the 2π·SR formula), with half that value dashed and the paper\'s simulated 7.70 at spin ratio 2.5 as a dot.'));
  md = inject(md, 'cp', figure(fig2, 'Figure 2. Ideal-flow pressure coefficient round the cylinder, read from the tool\'s velocity field just outside the surface. At spin ratio 2.5 it reaches −19.25 on the fast side and has to climb back to +1 at the stagnation point: a pressure rise no boundary layer survives.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
