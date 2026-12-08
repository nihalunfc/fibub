// Figures for src/blog/discoveries/orbital-object-astrometry-field-of-view-implies-longer-focal-length.md.
// The world-coordinate maths is the FITS viewer's own (src/lib/astro/fits.ts: parseHeader and wcs), run on a
// header-only FITS scaffold assembled from the paper's printed geometry. Star streaks use the star trail
// exposure planner's module (src/lib/sci/startrail.ts).
// Run: node scripts/blog-figures/orbital-object-astrometry-field-of-view-implies-longer-focal-length.mjs
import fs from 'node:fs';
import { parseHeader, wcs } from '../../src/lib/astro/fits.ts';
import * as S from '../../src/lib/sci/startrail.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/orbital-object-astrometry-field-of-view-implies-longer-focal-length.md', import.meta.url);
const D2R = Math.PI / 180;
const ARCSEC_PER_RAD = 206264.80624709636;

// From the paper: Danescu and Turcu (2026), Sensors 26(5): 1628, doi:10.3390/s26051628 (CC BY 4.0).
const W = 1536, H = 1024; // pixels, 2 x 2 binning
const FOV_LONG = 23.8761, FOV_SHORT = 15.9286; // arcminutes
const F_STATED = 3968; // mm
const PITCH = 0.018; // mm, 9 um sensor pixels binned 2 x 2 (camera manufacturer's specification, not the paper)
// OUR SCAFFOLD: a field centre so the header is a valid sky position. Nothing above depends on it.
const RA0 = 270.0, DEC0 = -7.0;

const sLong = (FOV_LONG * 60) / W; // arcsec per pixel implied by the long-axis field
const sShort = (FOV_SHORT * 60) / H;

const card = (k, v, c = '') => {
  let s = k.padEnd(8) + '= ' + String(v).padStart(20);
  if (c) s += ' / ' + c;
  return s.padEnd(80).slice(0, 80);
};
function scaffold(sxArcsec, syArcsec) {
  const cards = [
    card('SIMPLE', 'T'), card('BITPIX', 16), card('NAXIS', 2), card('NAXIS1', W), card('NAXIS2', H),
    card('CTYPE1', "'RA---TAN'"), card('CTYPE2', "'DEC--TAN'"),
    card('CRPIX1', (W + 1) / 2), card('CRPIX2', (H + 1) / 2), card('CRVAL1', RA0), card('CRVAL2', DEC0),
    card('CD1_1', (-sxArcsec / 3600).toExponential(10)), card('CD1_2', 0),
    card('CD2_1', 0), card('CD2_2', (syArcsec / 3600).toExponential(10)),
  ].join('') + 'END'.padEnd(80);
  const n = Math.ceil(cards.length / 2880) * 2880;
  return new TextEncoder().encode(cards.padEnd(n, ' '));
}
const solve = (sx, sy) => wcs(parseHeader(scaffold(sx, sy)));
// Great-circle separation between two sky positions, in arcminutes.
const sep = (p, q) => {
  const a = p.ra * D2R, b = p.dec * D2R, x = q.ra * D2R, y = q.dec * D2R;
  return (Math.acos(Math.min(1, Math.sin(b) * Math.sin(y) + Math.cos(b) * Math.cos(y) * Math.cos(a - x))) / D2R) * 60;
};

const asPrinted = solve(sLong, sShort);
const square = solve(sLong, sLong);
const spanW = (w) => sep(w.toSky(0.5, (H + 1) / 2), w.toSky(W + 0.5, (H + 1) / 2));
const spanH = (w) => sep(w.toSky((W + 1) / 2, 0.5), w.toSky((W + 1) / 2, H + 0.5));
const centre = asPrinted.toSky((W + 1) / 2, (H + 1) / 2);
const cornerSep = sep(asPrinted.toSky(0.5, 0.5), centre);
const span1535 = sep(asPrinted.toSky(1, (H + 1) / 2), asPrinted.toSky(W, (H + 1) / 2));

// Rounding budget: the printed fields carry 1e-4 arcmin = 0.006 arcsec.
const roundScale = (0.0001 * 60) / W / sLong; // relative move allowed in the long-axis scale
const roundRatio = 0.0001 / FOV_LONG + 0.0001 / FOV_SHORT; // relative move allowed in the aspect ratio
const aspectGap = FOV_LONG / FOV_SHORT / (W / H) - 1;
const projGap = spanW(square) / spanH(square) / (W / H) - 1;

// Chart 1: the tangent-plane correction against field width, with the paper's field and the aspect gap marked.
const widths = Array.from({ length: 121 }, (_, i) => 0.05 + i * 0.05); // degrees of full field width
const tanShort = (deg) => { const r = (deg / 2) * D2R; return 1 - Math.atan(r) / r; }; // relative shortening of the measured half-span
const fig1 = chart({
  title: 'What the tangent plane can and cannot explain',
  xLabel: 'Full field width (°)', yLabel: 'Relative shortening (parts per million)',
  series: [{ name: '', noLegend: true, kind: 'line', x: widths, y: widths.map((d) => +(tanShort(d) * 1e6).toFixed(3)) }],
  xDomain: [0, 6], yDomain: [0, 1000],
  vlines: [{ x: +(FOV_LONG / 60).toFixed(4), text: "the paper's 0.398° field" }],
  hlines: [{ y: Math.abs(aspectGap) * 1e6, text: `the printed aspect gap, ${Math.round(Math.abs(aspectGap) * 1e6)} ppm` }],
  desc: `The gnomonic projection shortens a measured span relative to pixels times scale by 1 - atan(r)/r. At the paper's 0.398 degree field that is ${(tanShort(FOV_LONG / 60) * 1e6).toFixed(1)} parts per million, against the ${Math.round(Math.abs(aspectGap) * 1e6)} parts per million gap between its two printed fields.`,
  height: 290,
});

// Chart 2: implied focal length against binned pixel pitch, for the two axis scales.
const pitches = Array.from({ length: 61 }, (_, i) => 17.4 + i * 0.02); // micrometres
const fFor = (pUm, s) => (ARCSEC_PER_RAD * pUm * 1e-3) / s;
const fig2 = chart({
  title: 'What the printed field of view says about the focal length',
  xLabel: 'Binned pixel pitch (µm)', yLabel: 'Implied focal length (mm)',
  series: [
    { name: 'From the long axis (0.93266″/px)', kind: 'line', x: pitches, y: pitches.map((p) => +fFor(p, sLong).toFixed(3)) },
    { name: 'From the short axis (0.93332″/px)', kind: 'line', x: pitches, y: pitches.map((p) => +fFor(p, sShort).toFixed(3)) },
    { name: '', noLegend: true, kind: 'dots', x: [18], y: [F_STATED], size: 4, colour: 'var(--muted)' },
  ],
  xDomain: [17.4, 18.6], yDomain: [3840, 4120],
  vlines: [{ x: 18, text: '9 µm binned 2 × 2', left: true }],
  hlines: [{ y: F_STATED, text: "the paper's 3968 mm" }],
  desc: `Implied focal length against binned pixel pitch for the two pixel scales the paper's field of view implies. At the camera's 18 micrometre binned pitch they give ${fFor(18, sLong).toFixed(1)} and ${fFor(18, sShort).toFixed(1)} mm, against the 3968 mm the paper states.`,
  height: 300,
});

// Chart 3: star streak length in pixels against exposure time.
const ts = Array.from({ length: 101 }, (_, i) => i * 0.25); // 0 to 25 s
const streakPx = (t, s) => (S.trailArc(t / 60) * 3600) / s;
const fig3 = chart({
  title: 'Star streaks in a tracking-mode frame',
  xLabel: 'Exposure time (s)', yLabel: 'Streak length (pixels)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: ts, y: ts.map((t) => +streakPx(t, sLong).toFixed(2)) },
  ],
  xDomain: [0, 25], yDomain: [0, 420],
  bands: [{ x0: 5, x1: 20, text: "the paper's 5 to 20 s" }],
  hlines: [{ y: W / 4, text: 'a quarter of the frame width (384 px)' }],
  desc: `Star streak length in pixels against exposure time at 0.93266 arcseconds per pixel, for a stationary sky. The paper's 5 to 20 second range gives ${streakPx(5, sLong).toFixed(0)} to ${streakPx(20, sLong).toFixed(0)} pixels, up to ${((streakPx(20, sLong) / W) * 100).toFixed(0)} per cent of the frame width.`,
  height: 290,
});

console.log(JSON.stringify({
  sLong: +sLong.toFixed(6), sShort: +sShort.toFixed(6), anisotropyPct: +((sShort / sLong - 1) * 100).toFixed(4),
  aspectPrinted: +(FOV_LONG / FOV_SHORT).toFixed(6), aspectPixels: W / H, aspectGapPpm: +(aspectGap * 1e6).toFixed(1),
  projGapPpm: +(projGap * 1e6).toFixed(3), ratioOfGaps: +(aspectGap / projGap).toFixed(1),
  roundScalePpm: +(roundScale * 1e6).toFixed(2), roundRatioPpm: +(roundRatio * 1e6).toFixed(2), gapOverRoundBudget: +(Math.abs(aspectGap) / roundRatio).toFixed(0),
  toolScale: +asPrinted.scale.toFixed(6), centre: [+centre.ra.toFixed(9), +centre.dec.toFixed(9)],
  spanWarcmin: +spanW(asPrinted).toFixed(6), spanHarcmin: +spanH(asPrinted).toFixed(6),
  naiveWarcmin: +((W * sLong) / 60).toFixed(6), projCorrectionPpm: +((spanW(asPrinted) / ((W * sLong) / 60) - 1) * 1e6).toFixed(2),
  squareAspect: +(spanW(square) / spanH(square)).toFixed(8), span1535: +span1535.toFixed(4), cornerSepArcmin: +cornerSep.toFixed(5),
  fLong: +fFor(18, sLong).toFixed(2), fShort: +fFor(18, sShort).toFixed(2), fStated: F_STATED,
  pitchIfStatedF: [+((sLong * F_STATED) / ARCSEC_PER_RAD * 1000).toFixed(4), +((sShort * F_STATED) / ARCSEC_PER_RAD * 1000).toFixed(4)],
  scaleAtStatedF: +((ARCSEC_PER_RAD * PITCH) / F_STATED).toFixed(6),
  streaks: [5, 10, 20].map((t) => ({ t, arcsec: +(S.trailArc(t / 60) * 3600).toFixed(1), px: +streakPx(t, sLong).toFixed(1), pctFrame: +((streakPx(t, sLong) / W) * 100).toFixed(1) })),
  residualPx: [+(0.5 / sLong).toFixed(3), +(1.5 / sLong).toFixed(3)],
  cd: [+(-sLong / 3600).toExponential(7), +(sShort / 3600).toExponential(7)],
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'proj', figure(fig1, 'Figure 1. The tangent-plane projection shortens a measured span relative to pixels times scale, by 1 − atan(r)/r. At the paper’s field it is 4 parts per million; the gap between its two printed fields of view is 703 parts per million, so the projection is about 315 times too small to be the cause.'));
  md = inject(md, 'focal', figure(fig2, 'Figure 2. Implied focal length against binned pixel pitch, for each of the two pixel scales the paper’s field of view implies. At the camera’s 18 µm binned pitch (dashed line) both land near 3979 mm; the grey dot is the 3968 mm the paper states.'));
  md = inject(md, 'trails', figure(fig3, 'Figure 3. How long the reference stars are, in pixels, across the paper’s 5-to-20-second exposure range, from the star trail planner’s sidereal rate and this plate scale. A 20 s frame carries streaks a fifth of the way across it.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
