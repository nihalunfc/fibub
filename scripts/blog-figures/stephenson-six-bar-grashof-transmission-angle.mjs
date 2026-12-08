// Figures for src/blog/discoveries/stephenson-six-bar-grashof-transmission-angle.md, made with the maths of the
// Mechanism linkages tool (src/lib/sci/mechanism-linkages.ts: Grashof test, four-bar pose, transmission angle,
// rocker swing). Run: node scripts/blog-figures/stephenson-six-bar-grashof-transmission-angle.mjs
import fs from 'node:fs';
import { grashof, fourBarPose, fourBarRange, sweepPoses, transmission, rockerSwing, minTransmissionCrankRocker } from '../../src/lib/sci/mechanism-linkages.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/stephenson-six-bar-grashof-transmission-angle.md', import.meta.url);
const DEG = 180 / Math.PI;

// The paper's printed dimensions, in mm (Gazo-Hanna, Saber and Amine 2024, ETASR 14(5) 16302-16310, CC BY 4.0).
const DIM = { a: 62.6, b: 84.8, c: 132, d: 130, e: 45.7, f: 121, g: 136, h: 170 };
// OUR reading of the four-bar loop: a is the crank, b the coupler, c the rocker, d the ground link.
const FB = { a: DIM.a, b: DIM.b, c: DIM.c, d: DIM.d };
const gr = grashof(FB.a, FB.b, FB.c, FB.d);
const range = fourBarRange(FB);

// Sweep the crank right round.
const N = 180;
const th = Array.from({ length: N + 1 }, (_, i) => (360 * i) / N);
const poses = th.map((t) => fourBarPose(FB, t / DEG));
const mu = poses.map((p) => +(p.mu * DEG).toFixed(3));
const muEff = poses.map((p) => +(Math.min(p.mu, Math.PI - p.mu) * DEG).toFixed(3));
const psi = poses.map((p) => +(p.psi * DEG).toFixed(3));

const PAPER_TH = [0, 90, 180, 270];
const fig1 = chart({
  title: 'Transmission angle of the four-bar loop, right round the crank',
  xLabel: 'Crank angle (degrees)', yLabel: 'Angle (degrees)',
  series: [
    { name: 'Coupler-to-rocker', kind: 'line', x: th, y: mu },
    { name: 'Acute equivalent', kind: 'line', x: th, y: muEff, dash: '5 3' },
  ],
  xDomain: [0, 360], yDomain: [0, 135], xTicks: [0, 45, 90, 135, 180, 225, 270, 315, 360],
  hlines: [{ y: 40, text: 'the usual 40° design floor' }],
  vlines: PAPER_TH.map((t, i) => ({ x: t, text: i === 0 ? 'positions analysed →' : '', dy: 0 })),
  desc: `The angle between coupler and rocker as the crank turns once, for the four-bar loop of the paper's printed dimensions. It reaches its lowest value of ${(gr.grashof ? minTransmissionCrankRocker(FB.a, FB.b, FB.c, FB.d) * DEG : 0).toFixed(2)} degrees at a crank angle of zero, below the usual 40 degree design floor.`,
  height: 275,
});

const fig2 = chart({
  title: 'Output rocker angle: a quick return, not a symmetric stroke',
  xLabel: 'Crank angle (degrees)', yLabel: 'Rocker angle from the ground line (degrees)',
  series: [{ name: '', noLegend: true, kind: 'line', x: th, y: psi }],
  xDomain: [0, 360], yDomain: [-175, -105], xTicks: [0, 45, 90, 135, 180, 225, 270, 315, 360],
  desc: 'The rocker angle over one crank turn. The two extremes are 213.9 degrees of crank apart one way and 146.1 the other, so the two strokes take unequal times.',
  height: 265,
});

// ---------------------------------------------------------------- closed forms and numbers for the article
const sw = sweepPoses((t) => fourBarPose(FB, t), 0, 2 * Math.PI, 36000);
const tr = transmission(sw.poses);
const psis = sw.poses.map((p) => p.psi * DEG);
const iMin = psis.indexOf(Math.min(...psis)), iMax = psis.indexOf(Math.max(...psis));
const thMin = (sw.th[iMin] * DEG), thMax = (sw.th[iMax] * DEG);
const arcFwd = ((thMax - thMin) % 360 + 360) % 360, arcBack = 360 - arcFwd;
const ac = (v) => (Math.acos(v) * DEG);
const closed = {
  muAtZero: ac((FB.b ** 2 + FB.c ** 2 - (FB.d - FB.a) ** 2) / (2 * FB.b * FB.c)),
  muAt180: ac((FB.b ** 2 + FB.c ** 2 - (FB.d + FB.a) ** 2) / (2 * FB.b * FB.c)),
  swing: -ac((FB.d ** 2 + FB.c ** 2 - (FB.b - FB.a) ** 2) / (2 * FB.d * FB.c)) + ac((FB.d ** 2 + FB.c ** 2 - (FB.a + FB.b) ** 2) / (2 * FB.d * FB.c)),
};
// The paper's four FEA rows: crank angle, max stress (MPa), deformation (mm), minimum factor of safety.
const FEA = [[0, 8.188, 0.032, 5.57], [90, 12.814, 0.039, 3.408], [180, 8.285, 0.05, 5.294], [270, 30.477, 0.209, 1.81]];
const implied = FEA.map(([, s, , n]) => +(s * n).toFixed(3));
const mean3 = implied.slice(0, 3).reduce((x, y) => x + y, 0) / 3;

const out = {
  dims: DIM, grashof: { short: gr.short, grashof: gr.grashof, shortest: gr.shortest, sl: gr.sl, pq: gr.pq, slack: +(gr.pq - gr.sl).toFixed(4) },
  fullTurn: range.full,
  swing: +rockerSwing(FB.a, FB.b, FB.c, FB.d).toFixed(6), swingDeg: +(rockerSwing(FB.a, FB.b, FB.c, FB.d) * DEG).toFixed(4),
  minMu: +(minTransmissionCrankRocker(FB.a, FB.b, FB.c, FB.d) * DEG).toFixed(4),
  muRange: [+(tr.min * DEG).toFixed(3), +(tr.max * DEG).toFixed(3)],
  muAcuteWorstOther: +(180 - tr.max * DEG).toFixed(3),
  closed: { muAtZero: +closed.muAtZero.toFixed(4), muAt180: +closed.muAt180.toFixed(4), swing: +closed.swing.toFixed(4) },
  muAtPaperAngles: PAPER_TH.map((t) => ({ th: t, mu: +(fourBarPose(FB, t / DEG).mu * DEG).toFixed(3) })),
  rockerExtremes: { thMin: +thMin.toFixed(2), thMax: +thMax.toFixed(2), arcFwd: +arcFwd.toFixed(2), arcBack: +arcBack.toFixed(2), timeRatio: +(arcFwd / arcBack).toFixed(4) },
  belowFloorDeg: +(th.filter((t, i) => muEff[i] < 40).length / th.length * 360).toFixed(1),
  fea: FEA, impliedAllowable: implied, mean3: +mean3.toFixed(3), spread3: +(Math.max(...implied.slice(0, 3)) - Math.min(...implied.slice(0, 3))).toFixed(3),
  fourthOverMean3: +(implied[3] / mean3).toFixed(3),
  sizes: [fig1.length, fig2.length].map((n) => +(n / 1024).toFixed(1)),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'mu', figure(fig1, 'Figure 1. The transmission angle of the four-bar loop over one crank turn, from the paper’s own printed link lengths under our reading of which length is which. Dashed: the acute equivalent, the form usually quoted. The dotted verticals are the four crank positions the paper analyses.'));
  md = inject(md, 'psi', figure(fig2, 'Figure 2. The output rocker angle over one crank turn, same linkage. The rocker reaches its limits 213.9° of crank apart in one direction and 146.1° in the other, a quick-return time ratio of 1.464.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', out.sizes.map((n) => n + ' KB').join(', '));
}
