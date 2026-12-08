// Figures for src/blog/discoveries/joint-set-fitted-dips-mean-plane-three-degrees-shallower-than-field-median.md,
// made with the maths of the Phone clinometer (src/lib/sci/clino.ts: planeOf and meanAxis, the vector averaging
// the tool uses to turn repeated readings into one plane), with the Beta and normal quantiles from
// src/lib/sci/bayes.ts and src/lib/sci/stats.ts.
// Run: node scripts/blog-figures/joint-set-fitted-dips-mean-plane-three-degrees-shallower-than-field-median.mjs
import fs from 'node:fs';
import { planeOf, meanAxis } from '../../src/lib/sci/clino.ts';
import { betaPdf, betaInv, betaCdf } from '../../src/lib/sci/bayes.ts';
import { normInv, normCdf } from '../../src/lib/sci/stats.ts';
import { pole, planeFromPole, fisher } from '../../src/lib/sci/stereonet.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/joint-set-fitted-dips-mean-plane-three-degrees-shallower-than-field-median.md', import.meta.url);
const D = Math.PI / 180;

// Inputs from the paper: Rusydy et al. (2022), E3S Web of Conferences 340, 01017 (CC BY 4.0).
// Table 1: dip ~ Beta(7.753, 3.324) and dip direction ~ Normal(287.136, 20.185) for the observed set;
// Beta(7.500, 3.193) and Normal(286.56, 19.787) for the simulated ("experimental") set.
// The Beta is scaled to the paper's own stated observed dip range, 34 to 87 degrees: OUR assumption.
const LO = 34, HI = 87, SPAN = HI - LO;
const OBS = { name: 'Observed', a: 7.753, b: 3.324, mu: 287.136, sd: 20.185 };
const SIM = { name: 'Simulated', a: 7.5, b: 3.193, mu: 286.56, sd: 19.787 };
const FIELD_MEDIAN_DIP = 73; // the paper's field median dip

// The upward normal of a plane, in the clinometer library's (east, north, up) frame.
const upNormal = (dip, dd) => [Math.sin(dip * D) * Math.sin(dd * D), Math.sin(dip * D) * Math.cos(dd * D), Math.cos(dip * D)];
// A deterministic, equal-weight stratified sample of the two fitted distributions (no random numbers).
const sample = (S, n = 160, m = 160, sd = S.sd) => {
  const vs = [];
  for (let i = 0; i < n; i++) {
    const dip = LO + SPAN * betaInv((i + 0.5) / n, S.a, S.b);
    for (let j = 0; j < m; j++) vs.push(upNormal(dip, S.mu + sd * normInv((j + 0.5) / m)));
  }
  return vs;
};
const summarise = (S, sd = S.sd) => {
  const vs = sample(S, 160, 160, sd), ma = meanAxis(vs), p = planeOf(ma.mean);
  const meanDip = LO + SPAN * (S.a / (S.a + S.b)), medDip = LO + SPAN * betaInv(0.5, S.a, S.b);
  const sdDip = SPAN * Math.sqrt((S.a * S.b) / (((S.a + S.b) ** 2) * (S.a + S.b + 1)));
  const ang = vs.map((v) => Math.acos(Math.min(1, Math.abs(v[0] * ma.mean[0] + v[1] * ma.mean[1] + v[2] * ma.mean[2]))) / D);
  return { ...S, vs, ma, p, meanDip, medDip, sdDip, ang: ang.sort((x, y) => x - y) };
};
const obs = summarise(OBS), sim = summarise(SIM);
const between = (A, B) => Math.acos(Math.min(1, Math.abs(A.ma.mean[0] * B.ma.mean[0] + A.ma.mean[1] * B.ma.mean[1] + A.ma.mean[2] * B.ma.mean[2]))) / D;

// Figure 1: the fitted dip distribution with the four different "average dips".
const dips = Array.from({ length: 141 }, (_, i) => LO + (i * SPAN) / 140);
const fig1 = chart({
  title: 'The fitted dip distribution and four ways to average it',
  xLabel: 'Dip (degrees)', yLabel: 'Probability density (per degree)',
  xDomain: [LO, HI],
  vlines: [
    { x: obs.p.dip, text: `vector mean ${obs.p.dip.toFixed(1)}°`, left: true, dy: 0 },
    { x: obs.meanDip, text: `mean ${obs.meanDip.toFixed(1)}°`, dy: 16 },
    { x: FIELD_MEDIAN_DIP, text: `field median 73°`, dy: 48 },
  ],
  series: [{ name: 'Beta(7.753, 3.324) on 34 to 87°', x: dips, y: dips.map((d) => betaPdf((d - LO) / SPAN, OBS.a, OBS.b) / SPAN) }],
  desc: 'The fitted Beta density for the joint set’s dip, with the distribution mean at 71.1 degrees, its median at 71.8, the field median at 73 and the dip of the vector-mean plane at 70.0 degrees.',
});

// Figure 2: how the vector-mean dip depends on the dip-direction spread, tool against closed form.
const sds = Array.from({ length: 21 }, (_, i) => i * 1.5); // 0 to 30 degrees
const toolDip = sds.map((sd) => planeOf(meanAxis(sample(OBS, 120, 121, sd)).mean).dip);
const nq = 4000;
let eSin = 0, eCos = 0;
for (let i = 0; i < nq; i++) { const d = (LO + SPAN * betaInv((i + 0.5) / nq, OBS.a, OBS.b)) * D; eSin += Math.sin(d); eCos += Math.cos(d); }
eSin /= nq; eCos /= nq;
const closed = sds.map((sd) => Math.atan2(eSin * Math.exp(-((sd * D) ** 2) / 2), eCos) / D);
const fig2 = chart({
  title: 'The mean plane flattens as the dip directions scatter',
  xLabel: 'Standard deviation of dip direction (degrees)', yLabel: 'Dip of the vector-mean plane (degrees)',
  vlines: [{ x: OBS.sd, text: 'the paper’s 20.185°', left: true }],
  hlines: [{ y: obs.meanDip, text: 'mean of the dips, 71.1°' }],
  series: [
    { name: 'the clinometer’s vector mean', x: sds, y: toolDip, kind: 'dots', size: 2.6 },
    { name: 'closed form: atan(E[sin δ] e^(−σ²/2) / E[cos δ])', x: sds, y: closed },
  ],
  desc: 'The dip of the vector-mean plane falls from the mean of the dips, 71.1 degrees, as the spread in dip direction grows: 70.0 degrees at the paper’s standard deviation of 20.185 degrees and about 66 degrees at 40 degrees of spread. The tool’s vector mean and a closed-form expression agree at every point.',
});

// Figure 3: how far the readings sit from the mean plane.
const frac = (r) => r.ang.map((_, i) => (100 * (i + 1)) / r.ang.length);
const fig3 = chart({
  title: 'How far the fitted readings sit from their own mean plane',
  xLabel: 'Angle from the mean pole (degrees)', yLabel: 'Readings within that angle (%)',
  xDomain: [0, 60], yDomain: [0, 100],
  vlines: [{ x: obs.ma.rms, text: `root-mean-square ${obs.ma.rms.toFixed(1)}°` }],
  series: [
    { name: 'Observed fit', x: obs.ang.filter((_, i) => i % 97 === 0), y: frac(obs).filter((_, i) => i % 97 === 0) },
    { name: 'Simulated fit', x: sim.ang.filter((_, i) => i % 97 === 0), y: frac(sim).filter((_, i) => i % 97 === 0), dash: '5 4' },
  ],
  desc: 'The share of readings lying within a given angle of the vector-mean pole, for the observed and the simulated fits. The two curves lie on top of each other; the root-mean-square angle is 20.2 degrees and the largest is about 58.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'dip-dist', figure(fig1, `Figure 1. The paper’s fitted dip distribution for joint set J2, scaled to its own stated range of 34 to 87°. The distribution mean is ${obs.meanDip.toFixed(2)}° and its median ${obs.medDip.toFixed(2)}°; the field median the paper reports is 73°. The dip of the plane you get by averaging the readings as vectors, which is what a clinometer does, is ${obs.p.dip.toFixed(2)}°.`));
md = inject(md, 'spread', figure(fig2, `Figure 2. The dip of the vector-mean plane against the spread in dip direction, with everything else held at the paper’s values. Dots are the phone clinometer’s own vector average; the line is the closed form it has to obey. At the paper’s spread of 20.185° the mean plane is ${(obs.meanDip - obs.p.dip).toFixed(2)}° shallower than the mean of the dips; at 40° it would be ${(obs.meanDip - toolDip[20]).toFixed(1)}° shallower.`));
md = inject(md, 'angles', figure(fig3, `Figure 3. The angular spread the clinometer reports for these two fitted populations: a root-mean-square of ${obs.ma.rms.toFixed(2)}° about the mean pole, with half the readings inside ${obs.ang[Math.floor(obs.ang.length / 2)].toFixed(1)}°. One number replaces the paper’s two marginal standard deviations.`));
fs.writeFileSync(ART, md);

console.log('OBSERVED  mean dip', obs.meanDip.toFixed(3), 'median dip', obs.medDip.toFixed(3), 'sd dip', obs.sdDip.toFixed(3));
console.log('  vector mean plane: dip', obs.p.dip.toFixed(3), 'dip direction', obs.p.dipdir.toFixed(3), 'strike', obs.p.strike.toFixed(3));
console.log('  rms', obs.ma.rms.toFixed(3), 'max', obs.ma.max.toFixed(3), 'median angle', obs.ang[Math.floor(obs.ang.length / 2)].toFixed(3), 'n', obs.ma.n);
console.log('  closed-form rms sqrt(sd_az^2 sin^2 dip + sd_dip^2) =', Math.sqrt(((OBS.sd * Math.sin(obs.p.dip * D)) ** 2) + obs.sdDip ** 2).toFixed(3));
console.log('  E[sin] ', eSin.toFixed(5), 'E[cos]', eCos.toFixed(5), 'shrink exp(-sd^2/2)', Math.exp(-((OBS.sd * D) ** 2) / 2).toFixed(5), '-> closed-form vector dip', Math.atan2(eSin * Math.exp(-((OBS.sd * D) ** 2) / 2), eCos).toFixed(6) / D);
console.log('  closed-form vector dip', (Math.atan2(eSin * Math.exp(-((OBS.sd * D) ** 2) / 2), eCos) / D).toFixed(3));
console.log('SIMULATED mean dip', sim.meanDip.toFixed(3), 'median dip', sim.medDip.toFixed(3), 'vector dip', sim.p.dip.toFixed(3), 'dipdir', sim.p.dipdir.toFixed(3), 'rms', sim.ma.rms.toFixed(3));
console.log('angle between the two mean planes =', between(obs, sim).toFixed(4), 'deg');
console.log('gaps: mean - vector', (obs.meanDip - obs.p.dip).toFixed(3), '; fitted median - vector', (obs.medDip - obs.p.dip).toFixed(3), '; field median - vector', (FIELD_MEDIAN_DIP - obs.p.dip).toFixed(3));
console.log('tool vs closed form:', sds.map((sd, i) => `${sd}: ${(toolDip[i] - closed[i]).toFixed(3)}`).join('  '));

// --- The paper's two component probabilities, recomputed from its own printed distributions and windows.
const pDipIn = (lo, hi, upper) => betaCdf((upper - lo) / (hi - lo), OBS.a, OBS.b) - betaCdf(Math.max(0, (27 - lo) / (hi - lo)), OBS.a, OBS.b);
const pDd = (a, b) => normCdf((b - OBS.mu) / OBS.sd) - normCdf((a - OBS.mu) / OBS.sd);
console.log('P(27 < dip < 70): [34,87]', pDipIn(34, 87, 70).toFixed(4), '[34,90]', pDipIn(34, 90, 70).toFixed(4), '[30,90]', pDipIn(30, 90, 70).toFixed(4), '(printed 0.47)');
console.log('P(268..309) =', pDd(268, 309).toFixed(4), '; P(269..309) =', pDd(269, 309).toFixed(4), '(printed 0.56)');
let lo = 0, hi = 40; for (let i = 0; i < 90; i++) { const w = (lo + hi) / 2; (pDd(289 - w, 289 + w) < 0.56 ? (lo = w) : (hi = w)); }
console.log('half-window giving 0.56 =', ((lo + hi) / 2).toFixed(3), 'deg');
let l2 = 34, h2 = 87; for (let i = 0; i < 90; i++) { const x = (l2 + h2) / 2; (pDipIn(34, 87, x) < 0.47 ? (l2 = x) : (h2 = x)); }
console.log('dip bound giving 0.47 on [34,87] =', ((l2 + h2) / 2).toFixed(3), 'deg');
console.log('product from the printed fits =', (pDipIn(34, 87, 70) * pDd(268, 309)).toFixed(4), 'vs the paper 0.47 x 0.56 =', (0.47 * 0.56).toFixed(4));

// --- Cross-check: the stereonet plotter's Fisher mean of the same poles, written independently of clino.ts.
const poles = (S) => { const out = []; for (let i = 0; i < 160; i++) { const dip = LO + SPAN * betaInv((i + 0.5) / 160, S.a, S.b); for (let j = 0; j < 160; j++) { const dd = S.mu + S.sd * normInv((j + 0.5) / 160); out.push(pole({ strike: ((dd - 90) % 360 + 360) % 360, dip })); } } return out; };
const fo = fisher(poles(OBS)), fplane = planeFromPole(fo.mean);
console.log('stereonet Fisher mean pole: trend', fo.mean.trend.toFixed(4), 'plunge', fo.mean.plunge.toFixed(4), '-> plane dip', fplane.dip.toFixed(4), 'dip direction', ((fplane.strike + 90) % 360).toFixed(4), '| k', fo.k.toFixed(4), 'rbar', fo.rbar.toFixed(5), 'a95', fo.a95.toFixed(4));
// The same dispersion read at the paper's own sample size of 100 readings.
const a95At = (n, rbar) => { const R = n * rbar; return Math.acos(Math.max(-1, 1 - ((n - R) / R) * (20 ** (1 / (n - 1)) - 1))) / D; };
console.log('Fisher 95 % cone at n = 100 with the same rbar:', a95At(100, fo.rbar).toFixed(3), 'deg; at n = 25600:', a95At(25600, fo.rbar).toFixed(3));
