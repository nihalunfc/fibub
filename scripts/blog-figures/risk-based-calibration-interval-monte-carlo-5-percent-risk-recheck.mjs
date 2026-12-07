// Figures for src/blog/discoveries/risk-based-calibration-interval-monte-carlo-5-percent-risk-recheck.md,
// made with the maths of the Calibration drift tool (src/lib/sci/eng-drift.ts: driftFit, predict, probOut,
// firstTime, lineCrossing) and the normal distribution from src/lib/sci/stats.ts.
// Run: node scripts/blog-figures/risk-based-calibration-interval-monte-carlo-5-percent-risk-recheck.mjs
import fs from 'node:fs';
import { driftFit, predict, probOut, firstTime, lineCrossing } from '../../src/lib/sci/eng-drift.ts';
import { normCdf, normInv } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/risk-based-calibration-interval-monte-carlo-5-percent-risk-recheck.md', import.meta.url);

// --- The paper's own numerical experiment (Malakhov, Kelemenova and Kelemen 2026, Applied Sciences 16: 2230,
// doi:10.3390/app16052230, CC BY 4.0): e(t) = e0 + d t + eps, independent zero-mean normals with
// sd(e0) = 2 um, sd(d) = 0.5 um/month, sd(eps) = 1 um; MPE = +/- 20 um; recalibrate when P(|e| > MPE) >= 5 %.
const S_E0 = 2, S_D = 0.5, S_EPS = 1, MPE = 20, ALPHA = 0.05;
const sdAt = (t, sdD = S_D) => Math.sqrt(S_E0 ** 2 + (sdD * t) ** 2 + S_EPS ** 2);
const risk = (t, sdD = S_D) => 2 * (1 - normCdf(MPE / sdAt(t, sdD)));
const cross = (f, sdD = S_D) => { let lo = 0, hi = 600; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; risk(m, sdD) < f ? (lo = m) : (hi = m); } return (lo + hi) / 2; };

const t5 = cross(ALPHA);                       // months at which the paper's own parameters reach 5 %
const z = normInv(1 - ALPHA / 2);              // 1.959964
const sdNeeded = MPE / z;                      // total spread that puts 5 % outside +/- 20 um
const driftNeeded = Math.sqrt((sdNeeded ** 2 - S_E0 ** 2 - S_EPS ** 2) / 36); // um/month for 5 % at 6 months
const mpeNeeded = z * sdAt(6);                 // MPE that would put 5 % outside at 6 months
const ratio = sdNeeded / sdAt(6);

const MONTHS = Array.from({ length: 121 }, (_, i) => i * 0.5);
const fig1 = chart({
  title: 'Chance of being out of tolerance, from the paper’s own model', xLabel: 'Months since calibration', yLabel: 'P(|error| > 20 µm) (%)',
  series: [
    { name: 'Drift spread 0.5 µm/month (the paper’s)', kind: 'line', x: MONTHS, y: MONTHS.map((t) => +(100 * risk(t)).toFixed(3)) },
    { name: `Drift spread ${driftNeeded.toFixed(2)} µm/month`, kind: 'line', x: MONTHS, y: MONTHS.map((t) => +(100 * risk(t, driftNeeded)).toFixed(3)), dash: '5 4' },
  ],
  xDomain: [0, 60], yDomain: [0, 55],
  hlines: [{ y: 5, text: '5 % threshold' }],
  vlines: [{ x: 6, text: 'paper: 6 months', dy: 0 }, { x: t5, text: `recomputed: ${t5.toFixed(1)} months`, dy: 18 }],
  desc: `With the paper's stated spreads the chance of being outside +/- 20 micrometres passes 5 % at ${t5.toFixed(1)} months, not at 6. A drift spread of ${driftNeeded.toFixed(2)} micrometres a month would be needed for 6 months.`,
  height: 300,
});

// --- Three individual instruments drawn from the same model, then fitted the way the tool fits a real history.
// Calibrated every 6 months for two years; the random numbers are ours (seeded), the model is the paper's.
let seed = 20262;
const u = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
const MON = [0, 6, 12, 18, 24], YRS = MON.map((m) => m / 12), TL = 2;
const inst = [0.1, 0.3, 0.5].map((d) => {
  const e0 = S_E0 * gauss();
  const e = MON.map((m) => +(e0 + d * m + S_EPS * gauss()).toFixed(2));
  const f = driftFit(YRS, e);
  return { d, e, f, reach20: lineCrossing(f, -MPE, MPE, TL) * 12, due: firstTime((t) => probOut(f, t, -MPE, MPE) > ALPHA, TL, 50) * 12 };
});

const FM = Array.from({ length: 97 }, (_, i) => i); // months 0 to 96
const fig2 = chart({
  title: 'Three instruments from that model, each fitted on its own history', xLabel: 'Months since the first calibration', yLabel: 'As-found error (µm)',
  series: [
    ...inst.map((I) => ({ name: `Drift ${I.d} µm/month`, kind: 'dots', x: MON, y: I.e, size: 3.4 })),
    ...inst.map((I, i) => ({ name: '', noLegend: true, kind: 'line', x: FM, y: FM.map((m) => +predict(I.f, m / 12).y.toFixed(2)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i], dash: '4 3' })),
  ],
  xDomain: [0, 96], yDomain: [-4, 26],
  hlines: [{ y: MPE, text: 'tolerance +20 µm' }],
  desc: `Five simulated as-found errors for each of three instruments, with the straight line the tool fits to each. The slowest-drifting one never approaches the limit within eight years; the fastest reaches it at about ${inst[2].reach20.toFixed(0)} months.`,
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'risk', figure(fig1, `Figure 1. The chance that a caliper from the paper's own model is outside its ±20 µm limit, worked out exactly from the three spreads the paper states. The 5 % threshold is crossed at ${t5.toFixed(1)} months; at 6 months the chance is ${(100 * risk(6)).toExponential(1)} %. The dashed curve shows the drift spread that would be needed for the paper's 6-month answer.`));
md = inject(md, 'hist', figure(fig2, `Figure 2. Three instruments drawn from the same model, each calibrated every six months for two years, with the drift line the tool fits to its own history (dashed). Fitted drift rates: ${inst.map((I) => I.f.slope.toFixed(2)).join(', ')} µm per year. The 95 %-reliability due dates differ by years.`));
fs.writeFileSync(ART, md);

console.log('5 % crossing (months)', t5.toFixed(3), 'z', z.toFixed(6), 'sd needed', sdNeeded.toFixed(4));
console.log('risk at 6, 12, 24, 60 months (%)', [6, 12, 24, 60].map((t) => (100 * risk(t)).toPrecision(4)).join(', '));
console.log('sd at 6, 12, 24, 60 months', [6, 12, 24, 60].map((t) => sdAt(t).toFixed(3)).join(', '));
console.log('drift sd needed for 6 months', driftNeeded.toFixed(4), 'MPE needed', mpeNeeded.toFixed(3), 'spread ratio', ratio.toFixed(3));
for (const I of inst) console.log('instrument', I.d, 'errors', I.e.join(', '), 'slope/yr', I.f.slope.toFixed(2), 'CI', I.f.slopeCI.map((x) => x.toFixed(2)).join(' to '), 'r2', I.f.r2.toFixed(3), 's', I.f.s.toFixed(2), 'reaches +20 at', I.reach20.toFixed(1), 'due at', I.due.toFixed(1), 'i.e.', (I.due - TL * 12).toFixed(1), 'months after the last calibration');
console.log('sizes', fig1.length, fig2.length);
