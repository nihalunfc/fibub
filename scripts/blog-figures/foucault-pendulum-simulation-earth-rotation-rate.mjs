// Figures for src/blog/discoveries/foucault-pendulum-simulation-earth-rotation-rate.md, made with the maths of the
// Rotating frames tool (src/lib/sci/rotating-frames.ts: the Foucault pendulum, its plane rate and its period).
// Run: node scripts/blog-figures/foucault-pendulum-simulation-earth-rotation-rate.mjs
import fs from 'node:fs';
import { OMEGA_EARTH, SIDEREAL_DAY, SIDEREAL_HOURS, swingPeriod, planeRate, foucaultPeriodHours, foucaultDegPerHour, bobOnFloor, foucaultODE } from '../../src/lib/sci/rotating-frames.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/foucault-pendulum-simulation-earth-rotation-rate.md', import.meta.url);

// The paper's Foucault-pendulum settings (Gong, Guo and Li 2023, MATEC Web Conf. 380, 01021, CC BY 4.0):
// latitude 60 degrees, g = 9.8, pendulum length 67, omega = 0.03, x(0) = 4, y'(0) = 4, t from 0 to 100.
const LAT = 60, Gpaper = 9.8, LEN = 67, OM = 0.03, A0 = 4, VY0 = 4, TEND = 100;

const T0 = swingPeriod(LEN, Gpaper);          // swing period, s
const w0 = (2 * Math.PI) / T0;                // swing angular frequency, rad/s
const K = OM / OMEGA_EARTH;                   // how many times the real Earth rate the paper used
const modelDay = (2 * Math.PI) / OM;          // how long the paper's model Earth takes to turn once, s

// Precession in the paper's own 100 s window, with its omega and with the real Earth.
const degIn = (k) => Math.abs(planeRate(LAT, k)) * TEND * (180 / Math.PI);
// Airy (elliptical) precession: rate = (3/8) w0 A B / L^2, for semi-axes A and B. OUR formula, see the article.
const B0 = VY0 / w0;
const airy = (3 / 8) * w0 * ((A0 * B0) / (LEN * LEN));

// ---------------------------------------------------------------- Figure 1: the bob's path on the floor
const N = 240;
const path = (k) => { const x = [], y = []; for (let i = 0; i <= N; i++) { const t = (TEND * i) / N, p = bobOnFloor(A0, T0, LAT, k, t); x.push(+p[0].toFixed(3)); y.push(+p[1].toFixed(3)); } return { x, y }; };
const pPaper = path(K), pReal = path(1);
const fig1 = chart({
  title: 'The swing plane in 100 seconds, two Earth rotation rates',
  xLabel: 'Floor position across the swing (m)', yLabel: 'Floor position along the swing (m)',
  series: [
    { name: `ω = 0.03 (paper)`, kind: 'line', x: pPaper.y, y: pPaper.x },
    { name: 'ω = real Earth', kind: 'line', x: pReal.y, y: pReal.x },
  ],
  xDomain: [-4.4, 4.4], yDomain: [-4.4, 4.4],
  desc: `With the rotation rate the paper uses the swing plane turns ${degIn(K).toFixed(0)} degrees in 100 seconds and draws a rosette; with the real Earth it turns ${degIn(1).toFixed(2)} degrees and the path stays a single line.`,
  height: 300,
});

// ---------------------------------------------------------------- Figure 2: real Foucault period against latitude
const lats = Array.from({ length: 161 }, (_, i) => 10 + (i * 80) / 160);
const fig2 = chart({
  title: 'How long a Foucault pendulum really takes to turn right round',
  xLabel: 'Latitude (degrees)', yLabel: 'Time for a full turn (hours)',
  series: [{ name: '', noLegend: true, kind: 'line', x: lats, y: lats.map((L) => +foucaultPeriodHours(L).toFixed(3)) }],
  xDomain: [10, 90], yDomain: [0, 145],
  vlines: [{ x: LAT, text: `60°: ${foucaultPeriodHours(LAT).toFixed(2)} h` }],
  hlines: [{ y: SIDEREAL_HOURS, text: `at the pole, ${SIDEREAL_HOURS.toFixed(2)} h` }],
  desc: `The time a Foucault pendulum's swing plane takes to turn right round, against latitude. At 60 degrees it is ${foucaultPeriodHours(LAT).toFixed(2)} hours; at the pole it is one sidereal day.`,
  height: 265,
});

// ---------------------------------------------------------------- numbers quoted in the article
const sim = foucaultODE(A0, T0, LAT, K, TEND, T0 / 2000);
const simReal = foucaultODE(A0, T0, LAT, 1, TEND, T0 / 2000);
const ang = (p) => (Math.atan2(p.y, p.x) * 180) / Math.PI;
const out = {
  swingPeriod: +T0.toFixed(4), w0: +w0.toFixed(6), swingsIn100s: +(TEND / T0).toFixed(3),
  omegaEarth: OMEGA_EARTH, siderealDay: SIDEREAL_DAY, siderealHours: +SIDEREAL_HOURS.toFixed(4),
  factor: +K.toFixed(1), modelDaySeconds: +modelDay.toFixed(1), modelDayMinSec: `${Math.floor(modelDay / 60)} min ${(modelDay % 60).toFixed(0)} s`,
  foucaultPeriod60: +foucaultPeriodHours(LAT).toFixed(3), degPerHour60: +foucaultDegPerHour(LAT).toFixed(4),
  degIn100sPaper: +degIn(K).toFixed(2), degIn100sReal: +degIn(1).toFixed(4),
  paperPlaneRate: +Math.abs(planeRate(LAT, K)).toFixed(6), realPlaneRate: Math.abs(planeRate(LAT, 1)).toExponential(4),
  paperModelPeriodSeconds: +((2 * Math.PI) / Math.abs(planeRate(LAT, K))).toFixed(2),
  semiAxes: [A0, +B0.toFixed(4)], tiltDeg: +((Math.asin(B0 / LEN) * 180) / Math.PI).toFixed(2),
  airyRate: airy.toExponential(4), airyDegIn100s: +((airy * TEND * 180) / Math.PI).toFixed(3),
  airyOverRealFoucault: +(airy / Math.abs(planeRate(LAT, 1))).toFixed(2),
  airyOverPaperFoucault: +((airy / Math.abs(planeRate(LAT, K))) * 100).toFixed(2),
  slowPrecessionRatio: +(Math.abs(planeRate(LAT, K)) / w0).toFixed(4),
  endAnglePaper: +ang(sim).toFixed(2), endAngleReal: +ang(simReal).toFixed(3),
  sizes: [fig1.length, fig2.length].map((n) => +(n / 1024).toFixed(1)),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rosette', figure(fig1, 'Figure 1. The bob’s path on the floor over the paper’s own 100-second run, from the Rotating frames tool’s Foucault solution, for a planar swing of 4 m amplitude at latitude 60° on a 67 m pendulum. The rosette uses the paper’s rotation rate of 0.03 rad/s; the single line uses the real Earth’s.'));
  md = inject(md, 'period', figure(fig2, 'Figure 2. The real time for a Foucault pendulum’s swing plane to turn right round, one sidereal day divided by the sine of the latitude, from the same module.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', out.sizes.map((n) => n + ' KB').join(', '));
}
