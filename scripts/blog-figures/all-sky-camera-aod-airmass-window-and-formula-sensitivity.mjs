// Figures for src/blog/discoveries/all-sky-camera-aod-airmass-window-and-formula-sensitivity.md, made with
// the maths of the batch airmass planner (src/lib/sci/airmass.ts: airmass() for sec z, Hardie, Kasten-Young
// and Pickering, and altitudeFor() for the inverse).
// Run: node scripts/blog-figures/all-sky-camera-aod-airmass-window-and-formula-sensitivity.mjs
import fs from 'node:fs';
import { airmass, altitudeFor } from '../../src/lib/sci/airmass.ts';
import { trailArc } from '../../src/lib/sci/startrail.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/all-sky-camera-aod-airmass-window-and-formula-sensitivity.md', import.meta.url);

// From the paper: Roman et al. (2025), Atmos. Meas. Tech. 18: 2847-2875, doi:10.5194/amt-18-2847-2025 (CC BY 4.0).
const Z_CUT = 80; // zenith angle above which a star is discarded
const M_LO = 2, M_HI = 5; // the calibration window in relative optical air mass
const FISHEYE_DEG = 180, CROP_PX = 2000; // equidistant fisheye field and crop
const PIXEL_ARCMIN = (FISHEYE_DEG / CROP_PX) * 60; // 5.400, the paper's stated resolution
// OUR CONSTRUCTION: a noise-free Langley set over the paper's own window, with a true optical depth of 0.1.
const TAU = 0.1, LN_I0 = 10, NSTAR = 200;

const FORMS = [
  { id: 'ky', name: 'Kasten and Young (1989)' },
  { id: 'hardie', name: 'Hardie (1962)' },
  { id: 'pickering', name: 'Pickering (2002)' },
  { id: 'secz', name: 'sec z (plane-parallel)' },
];

// The altitude at which Kasten-Young gives a wanted air mass, by bisection on the tool's own function.
function altForKy(m) {
  let lo = 0.01, hi = 90;
  for (let i = 0; i < 90; i++) { const mid = (lo + hi) / 2; airmass(mid, 'ky') > m ? (lo = mid) : (hi = mid); }
  return (lo + hi) / 2;
}
const stars = Array.from({ length: NSTAR }, (_, i) => {
  const m = M_LO + ((M_HI - M_LO) * i) / (NSTAR - 1);
  return { alt: altForKy(m), mTrue: m, ln: LN_I0 - m * TAU };
});
const ols = (xs, ys) => {
  const n = xs.length, sx = xs.reduce((a, b) => a + b, 0), sy = ys.reduce((a, b) => a + b, 0);
  const sxx = xs.reduce((a, b) => a + b * b, 0), sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
  const b = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  return { slope: b, intercept: (sy - b * sx) / n };
};
const refits = FORMS.map((f) => {
  const r = ols(stars.map((s) => airmass(s.alt, f.id)), stars.map((s) => s.ln));
  return { ...f, tau: -r.slope, intercept: r.intercept, err: -r.slope - TAU };
});

// Chart 1: air mass against zenith angle, four formulas, with the paper's window and cut marked.
const zs = Array.from({ length: 101 }, (_, i) => 30 + i * 0.5); // 30 to 80 degrees
const fig1 = chart({
  title: 'Air mass across the paper’s window, four ways',
  xLabel: 'Zenith angle (°)', yLabel: 'Relative optical air mass',
  series: FORMS.map((f) => ({ name: f.name, kind: 'line', x: zs, y: zs.map((z) => +airmass(90 - z, f.id).toFixed(5)) })),
  xDomain: [30, 82], yDomain: [1, 6.2],
  bands: [{ x0: 90 - altitudeFor(M_LO, 'ky'), x1: 90 - altitudeFor(M_HI, 'ky'), text: 'calibration window, air mass 2 to 5' }],
  vlines: [{ x: Z_CUT, text: `star cut, ${Z_CUT}°`, left: true }],
  desc: `Relative optical air mass against zenith angle for the four formulas the planner carries. The paper's air-mass window of 2 to 5 is the band, between zenith angles ${(90 - altitudeFor(M_LO, 'ky')).toFixed(2)} and ${(90 - altitudeFor(M_HI, 'ky')).toFixed(2)} degrees; its per-star cut at 80 degrees is air mass ${airmass(10, 'ky').toFixed(3)}.`,
  height: 300,
});

// Chart 2: the Langley plot. The same stars, plotted against each formula's air mass, with the fitted lines.
const mGrid = Array.from({ length: 41 }, (_, i) => 1.8 + i * 0.09);
const fig2 = chart({
  title: 'The same stars, read with two different air masses',
  xLabel: 'Air mass used in the fit', yLabel: 'ln(star signal)',
  series: [
    { name: 'Kasten and Young', kind: 'dots', x: stars.filter((_, i) => i % 8 === 0).map((s) => +airmass(s.alt, 'ky').toFixed(4)), y: stars.filter((_, i) => i % 8 === 0).map((s) => +s.ln.toFixed(5)), size: 3 },
    { name: 'sec z', kind: 'dots', x: stars.filter((_, i) => i % 8 === 0).map((s) => +airmass(s.alt, 'secz').toFixed(4)), y: stars.filter((_, i) => i % 8 === 0).map((s) => +s.ln.toFixed(5)), size: 3 },
    { name: '', noLegend: true, kind: 'line', x: mGrid, y: mGrid.map((m) => +(refits[0].intercept - refits[0].tau * m).toFixed(5)), colour: 'var(--c-blog)' },
    { name: '', noLegend: true, kind: 'line', x: mGrid, y: mGrid.map((m) => +(refits[3].intercept - refits[3].tau * m).toFixed(5)), colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [1.8, 5.5], yDomain: [9.47, 9.83],
  desc: `A noise-free Langley set built from the paper's own equation with an optical depth of 0.100. Plotted against Kasten-Young air mass the slope returns 0.1000; plotted against sec z, which stretches towards the horizon, the same stars return ${refits[3].tau.toFixed(4)}.`,
  height: 300,
});

// Chart 3: what one pixel of centroid error, and the formula choice, are worth in optical depth.
const zs3 = Array.from({ length: 111 }, (_, i) => 30 + i * 0.5); // 30 to 85 degrees
const pixDeg = FISHEYE_DEG / CROP_PX; // 0.09 degrees
const tauFromPixel = (z) => {
  const m0 = airmass(90 - z, 'ky'), m1 = airmass(90 - z + pixDeg, 'ky');
  return Math.abs(TAU * (1 - m0 / m1));
};
const tauFromSecz = (z) => {
  const mk = airmass(90 - z, 'ky'), ms = airmass(90 - z, 'secz');
  return Math.abs(TAU * (mk / ms - 1));
};
const fig3 = chart({
  title: 'Two error sources, against the bias the paper reports',
  xLabel: 'Zenith angle (°)', yLabel: 'Error in aerosol optical depth',
  series: [
    { name: 'Using sec z instead of Kasten-Young', kind: 'line', x: zs3, y: zs3.map((z) => +tauFromSecz(z).toFixed(6)) },
    { name: 'One pixel of centroid error (0.09°)', kind: 'line', x: zs3, y: zs3.map((z) => +tauFromPixel(z).toFixed(6)) },
  ],
  xDomain: [30, 85], yDomain: [0, 0.027],
  hlines: [{ y: 0.019, text: "the paper's mean bias, +0.019 to +0.024" }, { y: 0.024, text: '' }],
  vlines: [{ x: Z_CUT, text: `star cut, ${Z_CUT}°`, left: true, dy: 14 }],
  desc: `Optical depth error from the air-mass formula and from one pixel of pointing error, at a true optical depth of 0.1, against the paper's reported mean bias. Even at the 80 degree cut both stay below 0.004.`,
  height: 300,
});

console.log(JSON.stringify({
  pixelArcmin: PIXEL_ARCMIN, pixelArcminFullSensor: +((FISHEYE_DEG / 2080) * 60).toFixed(3), pixelDeg: pixDeg,
  kyAtCut: +airmass(90 - Z_CUT, 'ky').toFixed(4),
  window: FORMS.map((f) => ({ f: f.id, altAt2: +altitudeFor(M_LO, f.id).toFixed(3), altAt5: +altitudeFor(M_HI, f.id).toFixed(3) })),
  cutLooserThanWindow: airmass(90 - Z_CUT, 'ky') > M_HI,
  refits: refits.map((r) => ({ f: r.id, tau: +r.tau.toFixed(6), err: +r.err.toFixed(6), relPct: +((r.tau / TAU - 1) * 100).toFixed(3) })),
  // Sidereal drift during the exposure ladder, in pixels, and the equidistant fisheye's tangential stretch.
  drift: [20, 30, 48].map((t) => {
    const arcmin = trailArc(t / 60) * 60, px = arcmin / PIXEL_ARCMIN;
    const th = (80 * Math.PI) / 180, stretch = th / Math.sin(th);
    return { t, arcmin: +arcmin.toFixed(2), px: +px.toFixed(3), pxAt80: +(px * stretch).toFixed(3), stretch: +stretch.toFixed(4) };
  }),
  apertureArcminRadius: 5 * PIXEL_ARCMIN, apertureDegAcross: +((10 * PIXEL_ARCMIN) / 60).toFixed(3),
  atZ: [60, 70, 80].map((z) => ({ z, ky: +airmass(90 - z, 'ky').toFixed(4), secz: +airmass(90 - z, 'secz').toFixed(4), seczPct: +((airmass(90 - z, 'secz') / airmass(90 - z, 'ky') - 1) * 100).toFixed(3), onePixelDm: +(airmass(90 - z + pixDeg, 'ky') - airmass(90 - z, 'ky')).toFixed(5), onePixelPct: +((airmass(90 - z + pixDeg, 'ky') / airmass(90 - z, 'ky') - 1) * 100).toFixed(3), onePixelTau: +tauFromPixel(z).toFixed(6) })),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'airmass', figure(fig1, 'Figure 1. Relative optical air mass against zenith angle for the four formulas in the batch airmass planner. The shaded band is the paper’s calibration window of air mass 2 to 5, which Kasten and Young put between zenith angles 60.10° and 78.74°; the dashed line is its per-star cut at 80°, which is air mass 5.586.'));
  md = inject(md, 'langley', figure(fig2, 'Figure 2. A noise-free Langley set built from the paper’s own equation at an optical depth of exactly 0.100, plotted twice: against Kasten-Young air mass, and against plane-parallel sec z. The flat-atmosphere reading stretches the high-air-mass end and returns 0.0964.'));
  md = inject(md, 'pixel', figure(fig3, 'Figure 3. What two candidate error sources are worth in aerosol optical depth, at a true depth of 0.1, against the +0.019 to +0.024 bias the paper reports. Both stay an order of magnitude below it everywhere inside the paper’s own cuts.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
