// Figures for src/blog/discoveries/holonomic-gates-electron-on-helium-bloch-sphere-rotations-check.md, made with the maths
// behind the Bloch sphere tool (src/lib/sci/phbloch.ts) and the Hydrogen orbital viewer (src/lib/sci/phhydro.ts).
// Run: node scripts/blog-figures/holonomic-gates-electron-on-helium-bloch-sphere-rotations-check.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import * as B from '../../src/lib/sci/phbloch.ts';
import * as H from '../../src/lib/sci/phhydro.ts';

const ART = new URL('../../src/blog/discoveries/holonomic-gates-electron-on-helium-bloch-sphere-rotations-check.md', import.meta.url);
// From the paper (Wang et al. 2024, Front. Phys. 12: 1348804, doi:10.3389/fphy.2024.1348804, CC BY 4.0): gates labelled by (theta, phi):
// Hadamard (pi/4, 0), NOT (pi/2, 0), pi/8 phase gate = (pi/2, 0) then (pi/2, pi/8); detunings 190 MHz and 90 MHz; helium eps 1.057;
// lowest level position 7.63 nm; fidelity above 0.99.
// OUR READING: each (theta, phi) gate is a pi rotation about the axis n = (sin theta cos phi, sin theta sin phi, cos theta), which
// reproduces all three named gates. OUR ASSUMPTION for the leakage chart: a plain two-level drive, not the paper's three-level scheme.
const axis = (th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
const G = (th, ph) => ({ label: `(${th.toFixed(3)},${ph.toFixed(3)})`, axis: axis(th, ph), angle: Math.PI });
const probes = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0.6, 0, 0.8], [-0.3, 0.4, Math.sqrt(1 - 0.25)]];
const same = (g1, g2) => probes.every((v) => { const a = B.rotateVec(v, g1.axis, g1.angle), b = B.rotateVec(v, g2.axis, g2.angle); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-12; });
// Compose two rotations as vector maps.
const seq = (gs, v) => gs.reduce((u, g) => B.rotateVec(u, g.axis, g.angle), v);
const sameSeq = (gs, g2) => probes.every((v) => { const a = seq(gs, v), b = B.rotateVec(v, g2.axis, g2.angle); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-12; });
console.log('H =', same(G(Math.PI / 4, 0), B.NAMED.H), ' X =', same(G(Math.PI / 2, 0), B.NAMED.X));
console.log('(pi/2,0) then (pi/2,pi/8) equals T (rotation by pi/4 about z):', sameSeq([G(Math.PI / 2, 0), G(Math.PI / 2, Math.PI / 8)], B.NAMED.T));
const comp = [0, Math.PI / 16, Math.PI / 8, Math.PI / 4, Math.PI / 2].map((ph) => { const n = axis(Math.PI / 2, 0), m = axis(Math.PI / 2, ph), d = n[0] * m[0] + n[1] * m[1] + n[2] * m[2]; return [+(ph * 180 / Math.PI).toFixed(2), +(2 * Math.acos(d) * 180 / Math.PI).toFixed(2)]; });
console.log('phi (deg) -> composed rotation (deg):', JSON.stringify(comp));
// Hadamard on |0> and on |+i> via the tool's spinors.
const S0 = B.fromAngles(0, 0), after = B.blochOf(B.apply(B.rotation(axis(Math.PI / 4, 0), Math.PI), S0));
console.log('Hadamard-style gate on |0>:', after.map((x) => +x.toFixed(6)));
const afterNOT = B.blochOf(B.apply(B.rotation(axis(Math.PI / 2, 0), Math.PI), S0));
console.log('NOT-style gate on |0>:', afterNOT.map((x) => +x.toFixed(6)));
// Area error -> fidelity of a pi rotation (SU(2): |Tr(U+V)|/2 = cos(delta/2); average gate fidelity (2 + 4 cos^2)/6).
const fAvg = (d) => (2 + 4 * Math.cos(d / 2) ** 2) / 6, fEnt = (d) => Math.cos(d / 2) ** 2;
const dMax = (f, target) => { let lo = 0, hi = Math.PI; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; (f(m) > target ? (lo = m) : (hi = m)); } return lo; };
console.log('area error for avg fidelity 0.99:', (dMax(fAvg, 0.99) * 180 / Math.PI).toFixed(2), 'deg =', (dMax(fAvg, 0.99) / Math.PI * 100).toFixed(2), '% of pi; for 0.999:', (dMax(fAvg, 0.999) / Math.PI * 100).toFixed(2), '%;  entanglement fidelity 0.99:', (dMax(fEnt, 0.99) / Math.PI * 100).toFixed(2), '%');
// Leakage to a detuned neighbour.
const leak = (W, D) => B.rabiP1(W, D, Math.PI / Math.hypot(W, D));
const MHz = 2 * Math.PI * 1e6;
const maxW = (D, tgt) => { let lo = 0, hi = D; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; (leak(m * MHz, D * MHz) < tgt ? (lo = m) : (hi = m)); } return lo; };
for (const D of [90, 190]) console.log('detuning', D, 'MHz: Omega/2pi for 1% leakage =', maxW(D, 0.01).toFixed(2), 'MHz; 0.1% =', maxW(D, 0.001).toFixed(2), ' leakage at 10 MHz:', leak(10 * MHz, D * MHz).toFixed(5), ' pi-pulse time at that Omega (ns):', (1e3 / (2 * maxW(D, 0.01))).toFixed(1));
// Image-potential levels: electron on helium is a hydrogen atom with charge Lambda.
const eps = 1.057, Lam = (eps - 1) / (4 * (eps + 1)), aNm = 0.052917721067 / Lam, RyEV = 13.605693122994, h = 4.135667696e-15;
const Rstar = Lam * Lam * RyEV;
console.log('Lambda', Lam.toFixed(6), ' a* nm', aNm.toFixed(3), ' R* meV', (Rstar * 1e3).toFixed(4), ' f(1->2) GHz', (0.75 * Rstar / h / 1e9).toFixed(1), ' f(2->3) GHz', ((1 / 4 - 1 / 9) * Rstar / h / 1e9).toFixed(1), ' f(1->inf) GHz', (Rstar / h / 1e9).toFixed(1));
const peaks = (n) => { const out = []; let prev = 0, pp = 0; for (let r = 0.005; r < 30 * n; r += 0.005) { const v = r * r * H.radial(n, 0, r, 1) ** 2; if (prev > pp && prev > v) out.push(r - 0.005); pp = prev; prev = v; } return out; };
for (const n of [1, 2, 3]) console.log('n', n, 'most probable height (nm):', peaks(n).map((p) => (p * aNm).toFixed(2)).join(', '), ' mean height', (1.5 * n * n * aNm).toFixed(2));

const W = Array.from({ length: 60 }, (_, i) => 0.5 + i * 0.5);
const f1 = chart({
  title: 'Unwanted transition probability against drive strength', xLabel: 'Rabi frequency Ω/2π (MHz)', yLabel: 'Peak probability',
  series: [{ name: '90 MHz detuned level', kind: 'line', x: W, y: W.map((w) => leak(w * MHz, 90 * MHz)) }, { name: '190 MHz detuned level', kind: 'line', x: W, y: W.map((w) => leak(w * MHz, 190 * MHz)), dash: '5 3' }],
  xDomain: [0, 30], yDomain: [0, 0.2], hlines: [{ y: 0.01, text: '1%' }],
  desc: 'Peak probability of exciting a transition detuned by 90 or 190 megahertz, against the drive Rabi frequency, from the two-level Rabi formula. It reaches 1 percent at about 9 megahertz for the 90 megahertz level and 19 megahertz for the 190 megahertz level.',
  height: 270,
});
const D = Array.from({ length: 61 }, (_, i) => i * 0.01 * Math.PI * 0.4);
const f2 = chart({
  title: 'Gate fidelity against pulse-area error', xLabel: 'Area error (% of π)', yLabel: 'Fidelity of a π rotation',
  series: [{ name: 'average gate fidelity', kind: 'line', x: D.map((d) => d / Math.PI * 100), y: D.map(fAvg) }, { name: 'entanglement fidelity', kind: 'line', x: D.map((d) => d / Math.PI * 100), y: D.map(fEnt), dash: '5 3' }],
  xDomain: [0, 40], yDomain: [0.6, 1], hlines: [{ y: 0.99, text: '0.99' }],
  desc: 'Fidelity of a pi rotation whose pulse area is wrong by a few percent of pi, for a single qubit. A fidelity of 0.99 allows about 7.8 percent area error by the average gate measure.',
  height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'leak', figure(f1, 'Figure 1. A two-level estimate of how fast the drive may be before the neighbouring, detuned level is excited by more than 1 percent. Detunings are the paper’s; the drive strength is our free choice.'));
  md = inject(md, 'area', figure(f2, 'Figure 2. How a pulse-area error spoils a single-qubit π rotation. This is a simple estimate, not the paper’s three-level simulation.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
