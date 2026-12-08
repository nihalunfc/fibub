// Figures for src/blog/discoveries/binary-orbit-2mass-j0508-mass-and-blended-amplitude.md, made with the maths of the
// Binary orbits tool (src/lib/sci/binary-orbits.ts: massSun, relativeK, thieleInnes, position, rhoTheta, separationRange).
// Run: node scripts/blog-figures/binary-orbit-2mass-j0508-mass-and-blended-amplitude.mjs
import fs from 'node:fs';
import * as B from '../../src/lib/sci/binary-orbits.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/binary-orbit-2mass-j0508-mass-and-blended-amplitude.md', import.meta.url);

// Inputs: Curiel et al. (2026), A&A 711, A51, doi:10.1051/0004-6361/202659905 (CC BY). Table 2 of the combined
// VLBA + Keck + CARMENES fit, with the Gaia DR3 parallax held fixed.
const P_d = 801.40, sP_d = 0.30, A_MAS = 26.964, sA_MAS = 0.087, PLX = 20.703, sPLX = 0.059;
const E = 0.7140, INC = 46.75, NODE = 122.24, PERI = 5.23, T0_JD = 2460643.79;
const K_PAPER = 7.712, M_PAPER = 0.4591, sM_PAPER = 0.0073, A_AU_PAPER = 1.303, sA_AU_PAPER = 0.012;
const VLBA = [['14 Mar 2025', 2460748.5], ['16 Apr 2025', 2460781.5], ['07 May 2025', 2460802.5]];

const P = P_d / B.DAYS_PER_YEAR, aAU = A_MAS / PLX;
const Mtot = B.massSun(aAU, P);
const Krel = B.relativeK(aAU, INC, P, E);
// Error propagation through M = a^3 / P^2, with a = a(mas) / parallax.
const relA_mas = sA_MAS / A_MAS, relPlx = sPLX / PLX, relP = sP_d / P_d;
const sM_fixedPlx = Mtot * Math.hypot(3 * relA_mas, 2 * relP);
const sM_withPlx = Mtot * Math.hypot(3 * relA_mas, 3 * relPlx, 2 * relP);
const sA_fixedPlx = aAU * relA_mas, sA_withPlx = aAU * Math.hypot(relA_mas, relPlx);
const sM_fromPaperA = Mtot * Math.hypot(3 * (sA_AU_PAPER / A_AU_PAPER), 2 * relP);

// The apparent relative orbit: separation against time over one period, and at the three VLBA epochs.
const el = { P, T: B.toYears(T0_JD, 'jd'), e: E, a: A_MAS, i: INC, Om: NODE, w: PERI };
const ti = B.thieleInnes(el.a, el.i, el.Om, el.w);
const rhoAt = (jd) => { const p = B.position(ti, el.e, el.P, el.T, B.toYears(jd, 'jd')); return B.rhoTheta(p.X, p.Y); };
const epochs = VLBA.map(([lab, jd]) => ({ lab, jd, ...rhoAt(jd) }));
const range = B.separationRange(el);

const t0 = 2460748.5 - 420, days = Array.from({ length: 170 }, (_, i) => t0 + (i * P_d) / 169);
const fig1 = chart({
  title: 'The pair closing and opening again, in milliarcseconds',
  xLabel: 'Days from 14 March 2025', yLabel: 'Separation (mas)',
  series: [
    { name: 'Orbit from Table 2', kind: 'line', x: days.map((d) => Math.round(d - 2460748.5)), y: days.map((d) => +rhoAt(d).rho.toFixed(2)) },
    { name: 'The three VLBA epochs', kind: 'dots', x: epochs.map((e) => Math.round(e.jd - 2460748.5)), y: epochs.map((e) => +e.rho.toFixed(2)), size: 4.5 },
  ],
  xDomain: [-420, 382], yDomain: [0, 50],
  hlines: [{ y: range.max, text: 'widest ' + range.max.toFixed(1) }, { y: range.min, text: 'closest ' + range.min.toFixed(1) }],
  bands: [{ x0: 0, x1: 54, text: '' }],
  desc: 'Separation of the two stars against time over one 801-day orbit, from the published orbital elements. The shaded strip is the 54-day VLBA campaign, during which the separation grows from 23 to 32 milliarcseconds.',
  height: 285,
});

// What the blended semi-amplitude allows: |mass fraction - flux fraction| = K / K_rel.
const RATIO = K_PAPER / Krel;
const dm = Array.from({ length: 121 }, (_, i) => -6 + i * 0.1);          // magnitude of A minus magnitude of B
const fOf = (d) => { const r = Math.pow(10, -0.4 * d); return r / (1 + r); };
const brA = dm.map((d) => { const x = fOf(d) + RATIO; return x <= 1 ? +x.toFixed(3) : NaN; });
const brB = dm.map((d) => { const x = fOf(d) - RATIO; return x >= 0 ? +x.toFixed(3) : NaN; });
const dmEqualMass = -2.5 * Math.log10((0.5 - RATIO) / (0.5 + RATIO));    // where the two masses are equal
const fig2 = chart({
  title: 'What the blended velocity amplitude allows',
  xLabel: 'Magnitude difference, A minus B', yLabel: 'Mass of A ÷ total mass',
  series: [
    { name: 'A is the more massive', kind: 'line', x: dm, y: brA },
    { name: 'B is the more massive', kind: 'line', x: dm, y: brB },
  ],
  xDomain: [-6, 6], yDomain: [0, 1],
  hlines: [{ y: 0.5, text: 'equal masses' }],
  vlines: [{ x: 0, text: 'equal brightness', dy: 14 }],
  desc: 'Every pair of mass fraction and magnitude difference that reproduces the published blended semi-amplitude of 7.712 kilometres per second. Equal masses and equal brightness together would give zero amplitude, so the system cannot be both.',
  height: 285,
});

const out = {
  P_yr: +P.toFixed(5), aAU: +aAU.toFixed(5), paper_aAU: A_AU_PAPER,
  Mtot: +Mtot.toFixed(5), paper_M: M_PAPER, diff_pct: +(100 * (Mtot / M_PAPER - 1)).toFixed(3),
  sA_fixedPlx: +sA_fixedPlx.toFixed(4), sA_withPlx: +sA_withPlx.toFixed(4), paper_sA: sA_AU_PAPER,
  sM_fixedPlx: +sM_fixedPlx.toFixed(5), sM_withPlx: +sM_withPlx.toFixed(5), sM_fromPaperA: +sM_fromPaperA.toFixed(5), paper_sM: sM_PAPER,
  Krel: +Krel.toFixed(4), ratio: +RATIO.toFixed(5), K_over2: +(Krel / 2).toFixed(4),
  epochs: epochs.map((e) => ({ lab: e.lab, rho: +e.rho.toFixed(2), theta: +e.theta.toFixed(1) })),
  sepMin: +range.min.toFixed(2), sepMax: +range.max.toFixed(2),
  periAU: +(aAU * (1 - E)).toFixed(4), apoAU: +(aAU * (1 + E)).toFixed(4),
  xIfSingleLined: +(1 - RATIO).toFixed(4), M_A_singleLined: +(Mtot * (1 - RATIO)).toFixed(4), M_B_singleLined: +(Mtot * RATIO).toFixed(4),
  dmForEqualMasses: +dmEqualMass.toFixed(3), fluxRatioEqualMasses: +((0.5 + RATIO) / (0.5 - RATIO)).toFixed(2),
};
console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sep', figure(fig1, 'Figure 1. Separation of the two stars over one 801.40-day orbit, worked out from the published orbital elements. The shaded strip is the 54-day VLBA campaign; the three dots are its epochs. The published elements reproduce the growth from 23 to about 32 milliarcseconds that the paper describes.'));
  md = inject(md, 'blend', figure(fig2, 'Figure 2. Every combination of mass fraction and magnitude difference that gives the published blended semi-amplitude of 7.712 km/s, from a relative amplitude of 18.39 km/s. The two branches are the same physical situation with the labels swapped. Nothing near the crossing of the two dashed lines is allowed.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
