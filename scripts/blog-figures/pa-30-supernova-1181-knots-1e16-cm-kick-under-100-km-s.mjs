// Figures for src/blog/discoveries/pa-30-supernova-1181-knots-1e16-cm-kick-under-100-km-s.md, made with the maths of the
// Unit converter (src/lib/sci/eng-units.ts: light-years, astronomical units, km/s × years) and the Telescope calculator
// (src/lib/astro/optics.ts: Dawes and Rayleigh resolution).
// Run: node scripts/blog-figures/pa-30-supernova-1181-knots-1e16-cm-kick-under-100-km-s.mjs
import fs from 'node:fs';
import { convert } from '../../src/lib/sci/eng-units.ts';
import { scope } from '../../src/lib/astro/optics.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pa-30-supernova-1181-knots-1e16-cm-kick-under-100-km-s.md', import.meta.url);

// From the abstract (Cunningham et al. 2026, ApJ 1010, 28, doi:10.3847/1538-4357/ae9cb2, CC BY 4.0):
// median [S II] filament width 0.7″, seeing 0.50″, knot diameter ~1e16 cm, [O III] widths ~1″, 3σ kick limit ~100 km/s.
// From the news story: distance about 7,500 light-years; supernova seen in 1181.
const W_OBS = 0.7, SEEING = 0.5, KICK = 100, D_LY = 7500, YEARS = 2025 - 1181; // images taken by 2025: we take 844 years
const ARCSEC = 206264.806; // arcseconds in a radian
const v = (s) => convert(s).value;
const dAU = v(`${D_LY} ly to au`), dCM = v(`${D_LY} ly to cm`);
const intrinsic = Math.sqrt(W_OBS ** 2 - SEEING ** 2); // seeing and knot add in quadrature (Gaussian profiles)
const sizeAU = (arcsec) => (arcsec / ARCSEC) * dAU;
const knotAU = sizeAU(intrinsic), knotCM = v(`${knotAU} au to cm`), obsAU = sizeAU(W_OBS);
const paper1e16AU = v('1e16 cm to au'), neptune = 2 * 30.07; // Neptune's orbit across, AU
const shiftAU = (kms) => v(`${kms} km/s * ${YEARS} yr to au`);
const shiftArcsec = (kms) => (shiftAU(kms) / dAU) * ARCSEC;
const gem = scope(8100, 8100 * 16); // Gemini North, 8.1 m
const res = {
  dAU: dAU.toPrecision(4), dCM: dCM.toPrecision(4), dPc: (dAU / ARCSEC).toFixed(0), intrinsic: intrinsic.toFixed(3),
  knotAU: knotAU.toFixed(0), knotCM: knotCM.toPrecision(3), obsAU: obsAU.toFixed(0), paperAU: paper1e16AU.toFixed(0),
  neptunesInKnot: (knotAU / neptune).toFixed(1), neptunesIn1e16: (paper1e16AU / neptune).toFixed(1),
  shift100AU: shiftAU(KICK).toFixed(0), shift100as: shiftArcsec(KICK).toFixed(2), shift10as: shiftArcsec(10).toFixed(2), asPerKms: (shiftArcsec(1)).toFixed(4),
  dawes: gem.dawes.toFixed(4), rayleigh: gem.rayleigh.toFixed(4), seeingOverRayleigh: (SEEING / gem.rayleigh).toFixed(0),
  oiiiIntrinsicIfSeeing08: Math.sqrt(1 - 0.8 ** 2).toFixed(2),
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: how far the star would have drifted from the nebula's centre since 1181 for each kick speed.
const ks = Array.from({ length: 61 }, (_, i) => i * 5);
const fig1 = chart({
  title: 'A kicked star would have drifted off-centre since 1181', xLabel: 'Kick speed across the sky (km/s)', yLabel: 'Drift since 1181 (arcseconds)',
  series: [{ name: 'drift', kind: 'line', x: ks, y: ks.map(shiftArcsec) }],
  xDomain: [0, 300], yDomain: [0, 24], yTicks: [0, 6, 12, 18, 24],
  hlines: [{ y: SEEING, text: 'seeing 0.5″' }],
  vlines: [{ x: KICK, text: `100 km/s: ${res.shift100as}″`, dy: 40 }],
  desc: `Angle the surviving star would have moved from the nebula's centre in ${YEARS} years at 7,500 light-years, for kick speeds from 0 to 300 kilometres a second: ${res.shift100as} arcseconds at the paper's 100 kilometre a second limit, many times the 0.5 arcsecond seeing.`,
  height: 270,
});
// Figure 2: measured width against true knot width when 0.5″ seeing is added in quadrature.
const ts = Array.from({ length: 81 }, (_, i) => i * 0.0125);
const fig2 = chart({
  title: 'Taking the 0.5″ seeing out of a 0.7″ filament', xLabel: 'True knot width (arcseconds)', yLabel: 'Width measured (arcseconds)',
  series: [
    { name: 'with 0.5″ seeing', kind: 'line', x: ts, y: ts.map((t) => Math.hypot(t, SEEING)) },
    { name: 'no blur', kind: 'line', x: ts, y: ts, colour: 'var(--muted)' },
    { name: 'S II median', kind: 'dots', size: 5, x: [intrinsic], y: [W_OBS], colour: 'var(--c-tools)', noLegend: true },
  ],
  xDomain: [0, 1], yDomain: [0, 1.2], yTicks: [0, 0.3, 0.6, 0.9, 1.2],
  vlines: [{ x: intrinsic, text: `${res.intrinsic}″ ≈ ${res.knotAU} AU`, dy: 30 }],
  desc: `Measured width against true width when a knot is blurred by 0.5 arcsecond seeing. The paper's median sulfur filament width of 0.7 arcseconds means a true width of about ${res.intrinsic} arcseconds, ${res.knotAU} astronomical units at 7,500 light-years.`,
  height: 270,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'kick', figure(fig1, `Figure 1. Kick speed × ${YEARS} years, turned into astronomical units by the Unit converter and into an angle at 7,500 light-years. A star kicked at the paper's 100 km/s limit would now sit ${res.shift100as}″ from where it started; the nebula's centre and the star agree far better than that.`));
  md = inject(md, 'width', figure(fig2, `Figure 2. Seeing and knot size add in quadrature (assuming both are bell-shaped). A 0.7″ filament seen through 0.5″ seeing is about ${res.intrinsic}″ wide, ${res.knotAU} AU or ${res.knotCM} cm at 7,500 light-years.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
