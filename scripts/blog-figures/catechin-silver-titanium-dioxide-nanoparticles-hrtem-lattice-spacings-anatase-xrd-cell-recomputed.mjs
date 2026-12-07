// Figures for src/blog/discoveries/catechin-silver-titanium-dioxide-nanoparticles-hrtem-lattice-spacings-anatase-xrd-cell-recomputed.md, made with the
// maths of the Lattice FFT tool (src/lib/sci/latticefft.ts).
// Run: node scripts/blog-figures/catechin-silver-titanium-dioxide-nanoparticles-hrtem-lattice-spacings-anatase-xrd-cell-recomputed.mjs   (rewrites the charts inside the article)
// Paper (Ghosh et al. 2025, Frontiers in Chemistry 13: 1576504, doi:10.3389/fchem.2025.1576504, CC BY): anatase cell a = 0.3783 nm, c = 0.9486 nm
// (XRD, TiO2 NPs; 0.3784, 0.3778, 0.3781 for 1, 3 and 5 % Ag); HRTEM fringes 0.35 nm (anatase 101) and 0.23 nm (Ag 111); SAED rings 101, 103, 200, 211, 204.
// Ours (assumptions): the cubic cell of silver a = 0.4086 nm (standard reference value, not from the paper), a pixel size of 0.0125 nm, the angle between the
// two fringe sets (35 degrees), image noise, and the tetragonal d-spacing formula 1/d^2 = (h^2 + k^2)/a^2 + l^2/c^2.
import { readFileSync, writeFileSync } from 'node:fs';
import { spectrum, region, findSpots, exampleLattice } from '../../src/lib/sci/latticefft.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/catechin-silver-titanium-dioxide-nanoparticles-hrtem-lattice-spacings-anatase-xrd-cell-recomputed.md', import.meta.url);
const f = (v, d = 4) => +v.toFixed(d);
const A = 0.3783, C = 0.9486, AG = 0.4086, PX = 0.0125; // nm
const dTet = (h, k, l, a = A, c = C) => 1 / Math.sqrt((h * h + k * k) / (a * a) + (l * l) / (c * c));
const dCub = (h, k, l, a = AG) => a / Math.sqrt(h * h + k * k + l * l);
const RINGS = [[1, 0, 1], [1, 0, 3], [2, 0, 0], [2, 1, 1], [2, 0, 4]];
const dRing = RINGS.map(([h, k, l]) => dTet(h, k, l));
const d101 = dRing[0], d111 = dCub(1, 1, 1);
const d101s = [[0.3784], [0.3778], [0.3781]].map(([a]) => dTet(1, 0, 1, a));
const angle = (h1, k1, l1, h2, k2, l2) => { const g = (h, k, l) => [h / A, k / A, l / C]; const u = g(h1, k1, l1), v = g(h2, k2, l2); const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2]; return Math.acos(dot / (Math.hypot(...u) * Math.hypot(...v))) * 180 / Math.PI; };

// Read simulated lattice images the way the tool does.
const grey = (px, n) => Float64Array.from({ length: n }, (_, i) => px[4 * i]);
function readSets(sets, noise, seed, size = 256, W = 400) {
  const e = exampleLattice(W, W, sets.map((s) => ({ d: s.d / PX, angle: s.angle })), noise, seed);
  const g = grey(e.px, W * W), S = spectrum(g, W, region(W, W, W / 2, W / 2, size), true, true);
  return findSpots(S, sets.length, 6).map((p) => ({ d: p.d * PX, angle: p.angle, power: p.power }));
}
const two = readSets([{ d: d101, angle: 0 }, { d: d111, angle: 35 }], 12, 31);
const singles = dRing.concat([d111]).map((d, i) => ({ d, got: readSets([{ d, angle: 20 }], 12, 100 + i)[0].d }));

const fig1 = chart({
  title: 'Anatase plane spacings from the paper\'s cell, and silver 111', xLabel: 'Plane (ring order in SAED; last is Ag 111)', yLabel: 'd-spacing (nm)',
  series: [{ name: 'Computed', kind: 'dots', x: [1, 2, 3, 4, 5, 6], y: [...dRing, d111].map((v) => f(v)), size: 4.5 }],
  hlines: [{ y: 0.35, text: 'HRTEM 0.35 nm (101)' }, { y: 0.23, text: 'HRTEM 0.23 nm (Ag 111)' }],
  xTicks: [1, 2, 3, 4, 5, 6], xFmt: (t) => ['101', '103', '200', '211', '204', 'Ag111'][t - 1], xDomain: [0.5, 6.5], yDomain: [0.1, 0.4], height: 260,
  desc: `Plane spacings in nm: ${[...dRing, d111].map((v) => v.toFixed(4)).join(', ')} for anatase 101, 103, 200, 211, 204 and silver 111, from the XRD cell a = 0.3783 nm and c = 0.9486 nm and a silver cell of 0.4086 nm.`,
});
const fig2 = chart({
  title: 'Spacing read by the Lattice FFT maths vs the true one (simulated)', xLabel: 'True d (nm)', yLabel: 'Read d (nm)',
  series: [
    { name: 'Perfect agreement', kind: 'line', x: [0.1, 0.4], y: [0.1, 0.4], colour: 'var(--muted)' },
    { name: 'Simulated images', kind: 'dots', x: singles.map((s) => f(s.d)), y: singles.map((s) => f(s.got)), size: 4 },
  ], xDomain: [0.1, 0.4], yDomain: [0.1, 0.4], height: 270,
  desc: 'Six simulated single-lattice images, one per anatase ring spacing and one for silver 111, each with noise. The spacing read from the spectrum lies on the line of agreement within about 1 per cent.',
});

let md = readFileSync(ART, 'utf8');
md = inject(md, 'spacings', figure(fig1, 'Figure 1. Spacings we computed from the paper\'s XRD cell parameters (dots) against the two HRTEM values it prints (dashed lines).'));
md = inject(md, 'recovery', figure(fig2, 'Figure 2. Images we simulated (pixel size 0.0125 nm, noise, one fringe set each) and read with the Lattice FFT maths. Not the paper\'s images.'));
writeFileSync(ART, md);

console.log('d tet', dRing.map((v) => f(v, 4)).join(' '), 'Ag111', f(d111, 4));
console.log('d101 from the other cells', d101s.map((v) => f(v, 5)).join(' '), 'spread nm', f(Math.max(...d101s, d101) - Math.min(...d101s, d101), 5));
console.log('ring radius ratios to 101', dRing.map((d) => f(d101 / d, 4)).join(' '));
console.log('angle 101^103', f(angle(1, 0, 1, 1, 0, 3), 2), '101^200', f(angle(1, 0, 1, 2, 0, 0), 2), '101^(-101)', f(angle(1, 0, 1, -1, 0, 1), 2), '101^011', f(angle(1, 0, 1, 0, 1, 1), 2));
console.log('two-set read', two.map((t) => `${f(t.d, 4)} nm @ ${f(t.angle, 1)} deg`).join(' ; '), '(true', f(d101, 4), f(d111, 4), ')');
console.log('singles', singles.map((s) => `${f(s.d, 4)}->${f(s.got, 4)}`).join(' '), 'max rel err %', f(Math.max(...singles.map((s) => Math.abs(s.got / s.d - 1))) * 100, 2));
console.log('bin size nm at d101', f(d101 * d101 / (512 * PX), 5), '; relative', f(d101 / (512 * PX) * 100, 3), '%');
console.log('Ag111 from a: delta of 1 % in scale ->', f(d111 * 1.01, 4));
console.log('sizes', fig1.length, fig2.length);
console.log('d004', f(dTet(0, 0, 4), 4), 'angle 101^004', f(angle(1, 0, 1, 0, 0, 4), 2), 'angle 101^(1 0 -1)', f(angle(1, 0, 1, 1, 0, -1), 2));
console.log('PX d px', f(d101 / PX, 4), f(d111 / PX, 4), 'singles px', singles.map((s) => f(s.got / PX, 4)).join(' '), 'two-set px', two.map((t) => f(t.d / PX, 4) + '@' + f(t.angle, 2)).join(' '));
