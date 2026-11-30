// Figures for src/blog/discoveries/cosmic-birefringence-0-37-degrees-planck-differential-calibration-rotator-check.md, made with the maths of the
// Polarisation calculator (src/lib/sci/phpol.ts) and the Distribution explorer (src/lib/sci/distributions.ts).
// Run: node scripts/blog-figures/cosmic-birefringence-0-37-degrees-planck-differential-calibration-rotator-check.mjs
import fs from 'node:fs';
import * as P from '../../src/lib/sci/phpol.ts';
import { DIST, normCdf } from '../../src/lib/sci/distributions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/cosmic-birefringence-0-37-degrees-planck-differential-calibration-rotator-check.md', import.meta.url);

// From the abstract (Lonappan, Keating and Arnold 2026, ApJL 1009, L12, doi:10.3847/2041-8213/aea401, CC BY 4.0):
// beta = 0.37 ± 0.12 deg (conditional common-mode reconstruction); differential vs Minami-Komatsu pattern chi2 = 8.18 for 7 dof, PTE = 0.32.
const BETA = 0.37, SB = 0.12, CHI2 = 8.18, DOF = 7;
const rad = (d) => (d * Math.PI) / 180;
// Step 1: a fully E-like (Q only) polarisation pattern sent through a rotator of beta, with the tool's Jones/Mueller maths.
const out = P.propagate([1, 1, 0, 0], P.parseElements(`rotator ${BETA}`)).at(-1);
const back = P.propagate([1, 1, 0, 0], P.parseElements(`rotator ${BETA}\nrotator ${-BETA}`)).at(-1);
const d = P.describe(out);
// Step 2: what a uniform rotation does to the power spectra (standard result): EB/EE = sin(4b)/2, BB leak = sin^2(2b) EE (when BB = 0 at the start).
const eb = (b) => 0.5 * Math.sin(4 * rad(b)), leak = (b) => Math.sin(2 * rad(b)) ** 2;
const chi = DIST.chi2, pte = chi.sf(CHI2, { k: DOF }), z = BETA / SB, p2 = 2 * (1 - normCdf(z));
const res = { stokes: out.map((v) => +v.toFixed(6)), psi: +d.psi.toFixed(4), back: back.map((v) => +v.toFixed(12)), ebOverEE: +eb(BETA).toFixed(5), bbLeak: +leak(BETA).toExponential(3),
  band: [BETA - SB, BETA + SB].map((b) => ({ b: +b.toFixed(2), eb: +eb(b).toFixed(5), leak: +leak(b).toExponential(2) })), pte: +pte.toFixed(4), chiMean: DOF, z: +z.toFixed(3), p2: +p2.toExponential(3),
  crit95: +(() => { let lo = 0, hi = 50; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (chi.sf(m, { k: DOF }) > 0.05) lo = m; else hi = m; } return lo; })().toFixed(3) };
console.log(JSON.stringify(res, null, 1));

// Figure 1: E-to-B mixing against the rotation angle, with the paper's 0.37 ± 0.12 deg band.
const bs = Array.from({ length: 101 }, (_, i) => i * 0.01);
const fig1 = chart({
  title: 'How much a twist of β mixes E into B', xLabel: 'Rotation angle β (degrees)', yLabel: 'EB as a fraction of EE (%)',
  series: [{ name: 'EB / EE = ½ sin 4β', kind: 'line', x: bs, y: bs.map((b) => 100 * eb(b)) }],
  xDomain: [0, 1], yDomain: [0, 3.5], yTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5],
  bands: [{ x0: BETA - SB, x1: BETA + SB, text: '0.37 ± 0.12°' }], vlines: [{ x: BETA, text: '' }],
  desc: 'The EB cross-power created by a uniform rotation, as a percentage of the E-mode power, against rotation angle from 0 to 1 degree. At 0.37 degrees it is 1.29 percent; the band from 0.25 to 0.49 degrees spans 0.87 to 1.71 percent.',
  height: 270,
});
// Figure 2: the chi-squared distribution for 7 degrees of freedom with the paper's 8.18 marked.
const xs = Array.from({ length: 201 }, (_, i) => i * 0.125);
const fig2 = chart({
  title: 'χ² = 8.18 for 7 degrees of freedom is an ordinary result', xLabel: 'χ²', yLabel: 'Probability density',
  series: [{ name: 'χ² distribution, k = 7', kind: 'line', x: xs, y: xs.map((x) => chi.pdf(x, { k: DOF })) }],
  xDomain: [0, 25], yDomain: [0, 0.12], yTicks: [0, 0.03, 0.06, 0.09, 0.12],
  bands: [{ x0: CHI2, x1: 25, text: `PTE ${pte.toFixed(2)}` }], vlines: [{ x: CHI2, text: '8.18' }, { x: res.crit95, text: '95 % line' }],
  desc: 'The chi-squared probability density for 7 degrees of freedom from 0 to 25. The paper\'s value of 8.18 sits just right of the peak; 32 percent of the distribution lies above it. The 5 percent tail starts at 14.07.',
  height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'mixing', figure(fig1, `Figure 1. From the standard rotation formulas checked with the Polarisation calculator's Mueller maths: a twist of ${BETA}° turns about ${(100 * eb(BETA)).toFixed(2)} % of the E-mode power into an EB signal, but leaks only ${(100 * leak(BETA)).toFixed(3)} % of it into BB.`));
  md = inject(md, 'chi2', figure(fig2, `Figure 2. From the Distribution explorer's χ² maths: the differential and Minami-Komatsu calibration patterns disagree by no more than chance would give in ${(100 * pte).toFixed(0)} % of tries.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
