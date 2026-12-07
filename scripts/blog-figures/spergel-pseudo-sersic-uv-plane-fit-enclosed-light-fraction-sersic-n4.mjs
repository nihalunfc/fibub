// Figures for src/blog/discoveries/spergel-pseudo-sersic-uv-plane-fit-enclosed-light-fraction-sersic-n4.md, made with the maths of
// Galaxy morphology practice (src/lib/sci/galaxy.ts: sersicB, sersicFraction, sersicTotal, renderGalaxy, preset).
// Run: node scripts/blog-figures/spergel-pseudo-sersic-uv-plane-fit-enclosed-light-fraction-sersic-n4.mjs
import fs from 'node:fs';
import { sersicB, sersicFraction, sersicTotal, sersic, renderGalaxy, preset } from '../../src/lib/sci/galaxy.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/spergel-pseudo-sersic-uv-plane-fit-enclosed-light-fraction-sersic-n4.md', import.meta.url);

// Inputs from the paper: Tan et al. (2024), A&A 684: A23, doi:10.1051/0004-6361/202347255 (CC BY 4.0), Sect. 2.3 and 2.4:
// within 10 Re an exponential profile keeps about 100 % of its flux and n = 4 keeps 96.1 %; within 0.05 Re the exponential holds 0.3 % and n = 4 holds 3.2 %;
// n = 0.5 is a Gaussian, n = 1 an exponential disc; Figure 1 uses n = 0.5, 1, 2, 4, 5; median Re / theta_b = 0.32, 93 % of sources within 0.1 to 2.0;
// image-plane fits can underestimate n by about 70 % for a de Vaucouleurs-like source. theta_b is the beam size (1.0 arcsec in their simulations).
const NS = [0.5, 1, 2, 4, 5];
const pc = (x) => (100 * x);
const rows = NS.map((n) => ({ n, b: sersicB(n), f10: pc(sersicFraction(10, 1, n)), f005: pc(sersicFraction(0.05, 1, n)), f1: sersicFraction(1, 1, n), f01: pc(sersicFraction(0.1, 1, n)), f3: pc(sersicFraction(3.125, 1, n)) }));
for (const r of rows) console.log(`n=${r.n} b=${r.b.toFixed(4)} within 10Re ${r.f10.toFixed(2)}% within 0.05Re ${r.f005.toFixed(2)}% within Re ${r.f1.toFixed(4)} within 0.1Re ${r.f01.toFixed(2)}% within 3.125Re ${r.f3.toFixed(1)}%`);
console.log('n=0.5 b equals ln 2:', Math.log(2).toFixed(4), ' exponential b:', sersicB(1).toFixed(4), '(about 1.678)');
// 70 % under-estimate of n for a de Vaucouleurs-like source: n 4 read as 1.2.
const nFit = 4 * 0.3;
console.log('n = 4 read as', nFit, ': inside 0.05 Re', pc(sersicFraction(0.05, 1, 4)).toFixed(2), 'vs', pc(sersicFraction(0.05, 1, nFit)).toFixed(2), '; outside 10 Re', (100 - pc(sersicFraction(10, 1, 4))).toFixed(2), 'vs', (100 - pc(sersicFraction(10, 1, nFit))).toFixed(2), '; inside 0.1 Re', pc(sersicFraction(0.1, 1, 4)).toFixed(2), 'vs', pc(sersicFraction(0.1, 1, nFit)).toFixed(2));
// Light inside one beam radius (R = theta_b) against Re / theta_b.
const grid = Array.from({ length: 39 }, (_, i) => 0.1 + i * 0.05);
const inBeam = (n, r) => pc(sersicFraction(1 / r, 1, n));
for (const r of [0.32, 1.0]) console.log(`Re/theta_b = ${r}: light inside R = theta_b: n=1 ${inBeam(1, r).toFixed(1)} %, n=4 ${inBeam(4, r).toFixed(1)} %`);
// The page's own drawing: an E0 with Re 0.1 of the half-picture width, so the frame reaches 10 Re.
for (const n of [1, 4]) {
  const p = { ...preset('E0', 3), q: 1, n, re: 0.1, noise: 0 }, rd = renderGalaxy(p, 400), s = rd.sums, tot = s.bulge + s.disc + s.bar + s.arms + s.knots;
  console.log(`drawn E0 n=${n} Re 0.1: light inside the picture ${(100 * tot).toFixed(2)} %`);
}
// Total light closes with the profile: the sum of the fractions is the integral. Check at n=4 with a numerical sum of 2 pi R I(R) dR.
{ const n = 4, b = sersicB(n); let sum = 0, dr = 0.0005; for (let r = dr / 2; r < 400; r += dr) sum += 2 * Math.PI * r * sersic(r, 1, 1, n, b) * dr; console.log('n=4 total light: formula', sersicTotal(1, 1, 4).toFixed(2), 'numerical', sum.toFixed(2)); }

const lx = Array.from({ length: 111 }, (_, i) => -2 + i * 0.03);
const COL = ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)', 'var(--muted)', 'var(--c-blog)'];
const f1 = chart({
  title: 'Share of a Sérsic galaxy’s light inside R', xLabel: 'Radius R in units of the effective radius (log scale)', yLabel: 'Fraction of the total light',
  series: NS.map((n, i) => ({ name: `n = ${n}`, kind: 'line', colour: COL[i], dash: i === 4 ? '5 3' : i === 0 ? '2 3' : undefined, x: lx, y: lx.map((v) => sersicFraction(10 ** v, 1, n)) })),
  xDomain: [-2, 1.3], yDomain: [0, 1], xTicks: [-2, -1, 0, 1], xFmt: (t) => String(10 ** t), yFmt: (t) => t.toFixed(1),
  vlines: [{ x: Math.log10(0.05), text: '0.05' }, { x: 1, text: '10', left: true }],
  hlines: [{ y: 0.5, text: 'half the light at 1' }],
  desc: 'Enclosed light fraction for Sérsic profiles with n of 0.5, 1, 2, 4 and 5 against radius from 0.01 to 20 effective radii on a logarithmic axis. All curves pass 0.5 at one effective radius. Higher n holds more light at the centre and less at 10 effective radii.',
  height: 300,
});
const f2 = chart({
  title: 'Light inside one beam radius', xLabel: 'Effective radius divided by the beam size, Re / θb', yLabel: 'Share of the light inside R = θb (%)',
  series: [
    { name: 'n = 1 (disc)', kind: 'line', x: grid, y: grid.map((r) => inBeam(1, r)) },
    { name: 'n = 4 (bulge)', kind: 'line', x: grid, y: grid.map((r) => inBeam(4, r)) },
  ],
  xDomain: [0.1, 2], yDomain: [0, 100], xFmt: (t) => t.toFixed(1), vlines: [{ x: 0.32, text: 'median 0.32' }],
  desc: 'Share of a Sérsic source’s light that lies inside a radius equal to the beam size, for an exponential disc and for n = 4, as the source size relative to the beam goes from 0.1 to 2. Compact sources lie almost entirely inside the beam; at a median relative size of 0.32 about 97 percent of a disc and 80 percent of an n = 4 source is inside.',
  height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'fractions', figure(f1, 'Figure 1. Share of the light inside a radius for the five Sérsic indices the paper draws, from the maths of the Galaxy morphology practice tool. Every curve crosses 0.5 at one effective radius.'));
  md = inject(md, 'beam', figure(f2, 'Figure 2. Our extension: the share of light inside a radius equal to the beam size as the source grows relative to the beam. The dotted line marks the paper’s median Re / θb of 0.32.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [f1, f2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
