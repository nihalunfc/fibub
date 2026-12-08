// Figures for src/blog/discoveries/three-dof-arm-neural-inverse-kinematics-mse-and-error-table-disagree.md.
// Maths: src/lib/sci/ctl-dh.ts (forward, jacobian, genericRank), the library behind the D-H forward
// kinematics tool, plus src/lib/sci/ctl-linalg.ts (eig, mul, T) from the Pole placement tool for the
// singular values of the position Jacobian. Nothing here is hand-typed geometry.
// Run: node scripts/blog-figures/three-dof-arm-neural-inverse-kinematics-mse-and-error-table-disagree.mjs
import fs from 'node:fs';
import { forward, jacobian, genericRank } from '../../src/lib/sci/ctl-dh.ts';
import { eig, mul, T as transpose } from '../../src/lib/sci/ctl-linalg.ts';
import { chart, figure, inject } from './svg.mjs';

const SLUG = 'three-dof-arm-neural-inverse-kinematics-mse-and-error-table-disagree';
const ART = new URL(`../../src/blog/discoveries/${SLUG}.md`, import.meta.url);

// From the paper: Naeem S.M. (2025), Multi-Layer Feedforward Neural Network Modelling of a Kinematics
// Solution of a 3-DoF Manipulator Robot, Engineering, Technology & Applied Science Research 15(6):
// 28923-28930, doi:10.48084/etasr.13279 (CC BY 4.0).
// Table I, the standard-convention D-H table: link 1 a = 0, alpha = 90, d = L1; links 2 and 3
// a = L2 and L3, alpha = 0, d = 0. Text: "Each link of the robot has a length of 0.5 m".
const L = 0.5;
const ROWS = [
  { type: 'R', theta: 0, d: L, a: 0, alpha: 90 },
  { type: 'R', theta: 0, d: 0, a: L, alpha: 0 },
  { type: 'R', theta: 0, d: 0, a: L, alpha: 0 },
];
const MSE = 4.3881e-11;                 // the paper's reported network MSE, units not stated
const N_SAMPLES = 628319;               // "A total of 628,319 unique movement combinations were generated"
// Table III, as printed (Position | Min. | Max. | Mean | Std):
const T3 = [
  { axis: 'x', min: 9.726948e-5, max: 4.049119e-5, mean: 4.526177e-8, std: 1.5840619e-5 },
  { axis: 'y', min: 1.014670e-4, max: 1.188229e-4, mean: 2.2631995e-9, std: 1.431889e-5 },
  { axis: 'z', min: 4.5533338e-5, max: 2.920263e-5, mean: 1.0815529e-8, std: 6.549562e-6 },
];

const rad = Math.PI / 180;
const fk = (q) => forward(ROWS, q, 'standard');
const tip = (q) => { const f = fk(q); return [f.end[0][3], f.end[1][3], f.end[2][3]]; };
// Closed form for this arm: x = c1 (L2 c2 + L3 c23), y = s1 (...), z = L1 + L2 s2 + L3 s23.
const closed = ([a, b, c]) => {
  const t1 = a * rad, t2 = b * rad, t3 = c * rad, p = L * Math.cos(t2) + L * Math.cos(t2 + t3);
  return [Math.cos(t1) * p, Math.sin(t1) * p, L + L * Math.sin(t2) + L * Math.sin(t2 + t3)];
};
// Singular values of the 3 x 3 position block of the geometric Jacobian, via eig(J^T J).
const svals = (q) => {
  const J = jacobian(ROWS, fk(q)).J.slice(0, 3);
  return eig(mul(transpose(J), J)).map((z) => Math.sqrt(Math.max(0, z.re))).sort((a, b) => b - a);
};
// Elbow-up joint values putting the tip at reach rho in the horizontal plane through the shoulder.
const atReach = (rho) => {
  const c3 = (rho * rho - 2 * L * L) / (2 * L * L);
  if (Math.abs(c3) > 1) return null;
  const t3 = Math.acos(c3), t2 = -Math.atan2(L * Math.sin(t3), L + L * Math.cos(t3));
  return [0, t2 / rad, t3 / rad];
};

const say = (k, v) => console.log(k.padEnd(58), v);
let worst = 0;
for (const q of [[0, 0, 0], [30, 45, -60], [-120, 15, 100], [90, -30, 30], [170, -175, 20]]) {
  const a = tip(q), b = closed(q);
  worst = Math.max(worst, ...a.map((v, i) => Math.abs(v - b[i])));
}
say('forward() against the closed form, worst difference (m)', worst.toExponential(2));
say('genericRank of the arm', JSON.stringify(genericRank(ROWS, 'standard')));
say('tip with all joints at zero', tip([0, 0, 0]).map((v) => v.toFixed(3)).join(', '));
// The two inverse-kinematics branches: equal links make (t1, t2, t3) and (t1, t2+t3, -t3) identical.
{
  const q = [30, 45, -60], q2 = [30, 45 - 60, 60], a = tip(q), b = tip(q2);
  say('mirrored elbow gives the same tip, difference (m)', Math.max(...a.map((v, i) => Math.abs(v - b[i]))).toExponential(2));
}
// Workspace: |p - shoulder|^2 = L2^2 + L3^2 + 2 L2 L3 cos(t3), independent of t1 and t2.
let radErr = 0;
for (const t1 of [-150, 0, 77]) for (const t2 of [-120, -10, 95]) for (const t3 of [-170, -40, 0, 65, 180]) {
  const p = tip([t1, t2, t3]), r2 = p[0] ** 2 + p[1] ** 2 + (p[2] - L) ** 2;
  radErr = Math.max(radErr, Math.abs(r2 - (2 * L * L + 2 * L * L * Math.cos(t3 * rad))));
}
say('workspace radius identity, worst error (m^2)', radErr.toExponential(2));
say('workspace: a ball of radius L2+L3 centred at z = L1', `${(2 * L).toFixed(2)} m about z = ${L.toFixed(2)} m, so z spans ${(L - 2 * L).toFixed(2)} to ${(L + 2 * L).toFixed(2)} m`);

// Conditioning of the position Jacobian.
const reaches = [];
for (let r = 0.02; r <= 0.9995; r += 0.006) reaches.push(r);
const sv = reaches.map((r) => svals(atReach(r)));
const smaxAll = Math.max(...sv.map((s) => s[0]));
say('largest singular value along that line', smaxAll.toFixed(5));
say('closed form sqrt(5) L', (Math.sqrt(5) * L).toFixed(5));
let bestR = 0, bestS = 0;
reaches.forEach((r, i) => { if (sv[i][2] > bestS) { bestS = sv[i][2]; bestR = r; } });
say('best-conditioned reach (largest smallest singular value)', `${bestR.toFixed(3)} m, sigma_min = ${bestS.toFixed(4)}`);
for (const r of [0.1, 0.5, 0.9, 0.99]) { const s = svals(atReach(r)); say(`  at reach ${r} m: sigma_max, sigma_min`, `${s[0].toFixed(4)}, ${s[2].toExponential(3)}`); }
// sigma_max over the whole workspace, on a grid, from the tool's own Jacobian.
let gmax = 0;
for (let t2 = -180; t2 <= 180; t2 += 2) for (let t3 = -180; t3 <= 180; t3 += 2) gmax = Math.max(gmax, svals([0, t2, t3])[0]);
say('sigma_max over the whole workspace', gmax.toFixed(5));

// --- The three readings of the reported MSE ---------------------------------------------------------
const msFromTable = T3.reduce((s, r) => s + r.std ** 2, 0) / 3;
say('mean square implied by Table III standard deviations', msFromTable.toExponential(5));
say('  over the printed MSE', (msFromTable / MSE).toFixed(3));
const rmsOut = Math.sqrt(MSE);
say('RMS per output implied by the printed MSE', rmsOut.toExponential(4));
const dqRad = Math.sqrt(3) * rmsOut;                   // reading B: outputs are joint angles in radians
const dqDeg = Math.sqrt(3) * rmsOut * 180 * rad;       // reading C: angles scaled from +-180 deg to +-1
say('reading B: |dq| in rad and the tip error it allows', `${dqRad.toExponential(4)} rad -> <= ${(gmax * dqRad).toExponential(4)} m`);
say('reading C: |dq| in rad and the tip error it allows', `${dqDeg.toExponential(4)} rad -> <= ${(gmax * dqDeg).toExponential(4)} m`);
const printedWorst = Math.max(...T3.flatMap((r) => [Math.abs(r.min), Math.abs(r.max)]));
say('largest magnitude printed in Table III', printedWorst.toExponential(4));
say('  over reading B bound / reading C bound', `${(printedWorst / (gmax * dqRad)).toFixed(2)} / ${(printedWorst / (gmax * dqDeg)).toFixed(2)}`);
// Table III read as absolute errors is impossible; read as signed errors every row closes.
for (const r of T3) {
  const popov = (r.mean - -r.min) * (r.max - r.mean);     // signed reading, minimum taken as negative
  say(`Table III ${r.axis}: min > max?  Popoviciu var <= ...`, `${r.min > r.max ? 'YES' : 'no '}   ${r.std ** 2 <= popov ? 'passes' : 'FAILS'} (${(r.std ** 2).toExponential(3)} <= ${popov.toExponential(3)})`);
  say(`  mean below the smaller of min and max?`, r.mean < Math.min(r.min, r.max) ? 'YES (impossible for absolute errors)' : 'no');
}
const cube = Math.cbrt(N_SAMPLES);
say('sample count as a cube root', cube.toFixed(4) + `  (85^3 = ${85 ** 3}, 86^3 = ${86 ** 3})`);
say('2 pi / 1e-5, to the nearest integer', Math.round(2 * Math.PI / 1e-5).toLocaleString('en-GB'));

// --- Figure 1: the workspace the table implies ------------------------------------------------------
const loci = [];
for (const t3 of [-180, -135, -90, -45, 0]) {
  const xs = [], ys = [];
  for (let t2 = -180; t2 <= 180; t2 += 5) { const p = tip([0, t2, t3]); xs.push(Math.hypot(p[0], p[1])); ys.push(p[2]); }
  loci.push({ name: `elbow θ₃ = ${t3}°`, x: xs, y: ys, noLegend: t3 !== 0 && t3 !== -180, colour: t3 === 0 ? 'var(--c-blog)' : t3 === -180 ? 'var(--c-tools)' : 'var(--muted)' });
}
const fig1 = figure(chart({
  title: 'The workspace the published D-H table gives',
  xLabel: 'Horizontal reach from the base (m)', yLabel: 'Height z (m)',
  xDomain: [0, 1.05], yDomain: [-0.55, 1.55],
  series: loci,
  hlines: [{ y: L, text: 'shoulder height, z = L₁ = 0.5 m' }],
  desc: 'With the elbow angle fixed and the shoulder swept through a full turn, the tip traces a circle; the outermost circle, with the arm straight, has radius one metre about the shoulder, and the innermost collapses to the shoulder point.',
}), 'Figure 1. The tip path for a full sweep of the shoulder joint at five fixed elbow angles, from the D-H forward kinematics tool. The outer circle (elbow straight) has radius L₂ + L₃ = 1.00 m about the shoulder; the innermost (elbow folded right back) collapses onto the shoulder, because the two links are the same length. So the reachable set is a solid ball of radius 1.00 m centred 0.50 m up.');

// --- Figure 2: conditioning along the horizontal line through the shoulder --------------------------
const fig2 = figure(chart({
  title: 'How much the arm amplifies a joint error',
  xLabel: 'Horizontal reach from the base (m)', yLabel: 'Singular value of the tip Jacobian (m/rad)',
  xDomain: [0, 1], yDomain: [-2.1, 0.3],
  yFmt: (t) => (Math.abs(t - Math.round(t)) < 1e-9 ? `1e${Math.round(t)}` : ''),
  yTicks: [-2, -1, 0],
  series: [
    { name: 'Largest (best case)', x: reaches, y: sv.map((s) => Math.log10(s[0])) },
    { name: 'Smallest (worst case)', x: reaches, y: sv.map((s) => Math.log10(s[2])), colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: Math.log10(Math.sqrt(5) * L), text: '√5 L = 1.118 m/rad, the straight-arm maximum' }],
  desc: 'The largest singular value of the tip Jacobian rises towards 1.118 metres per radian as the arm straightens, while the smallest falls towards zero both at full stretch and near the base, so the same joint error can produce very different tip errors.',
}), 'Figure 2. Singular values of the 3 × 3 tip Jacobian along the horizontal line through the shoulder, from the tool’s own Jacobian. The gap between the two curves is how much the arm’s pose matters: at a reach of 0.99 m a joint error in the worst direction moves the tip 18 times less than the same error in the best direction, which is why a single average error figure says little on its own.');

// --- Figure 3: what the reported MSE allows, against what the table prints ---------------------------
const boundB = reaches.map((r) => svals(atReach(r))[0] * dqRad);
const boundC = reaches.map((r) => svals(atReach(r))[0] * dqDeg);
const fig3 = figure(chart({
  title: 'Tip error the reported MSE allows, and the table’s own figures',
  xLabel: 'Horizontal reach from the base (m)', yLabel: 'Tip position error (m)',
  xDomain: [0, 1], yDomain: [0, 1.4e-4],
  yFmt: (t) => (t * 1e5).toFixed(0) + 'e-5',
  series: [
    { name: 'MSE read as radians²', x: reaches, y: boundB },
    { name: 'MSE read as degrees scaled to ±1', x: reaches, y: boundC, colour: 'var(--c-tools)' },
    { name: 'Largest magnitudes in Table III', x: [0.25, 0.5, 0.75], y: [9.726948e-5, 1.188229e-4, 4.5533338e-5], kind: 'dots', size: 5, colour: 'var(--ink)' },
  ],
  desc: 'The largest tip error that the reported mean squared error permits anywhere in the workspace is well below the largest errors the paper prints per axis, under either reading of the units.',
}), 'Figure 3. The curves are the biggest tip error a joint-angle error of the size the reported MSE implies could possibly produce, using the largest singular value of the tool’s Jacobian at each reach. The dots are the largest magnitudes printed in the paper’s own error table for x, y and z (placed at arbitrary reaches, since the table gives none). Both readings of the MSE fall short of the printed errors.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'workspace', fig1);
md = inject(md, 'condition', fig2);
md = inject(md, 'budget', fig3);
fs.writeFileSync(ART, md);
console.log('\nwrote 3 figures into', ART.pathname);
for (const [n, f] of [['workspace', fig1], ['condition', fig2], ['budget', fig3]]) console.log(' ', n, (Buffer.byteLength(f) / 1024).toFixed(1), 'kB');
