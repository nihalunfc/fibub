// Figures for src/blog/discoveries/unguided-newtonian-5-second-exposure-star-trail-arcminutes.md, made with the
// maths of the Star trail exposure planner (src/lib/sci/startrail.ts: the sidereal rate, the 500/300 and NPF
// rules, and the field of view).
// Run: node scripts/blog-figures/unguided-newtonian-5-second-exposure-star-trail-arcminutes.mjs
import fs from 'node:fs';
import * as S from '../../src/lib/sci/startrail.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/unguided-newtonian-5-second-exposure-star-trail-arcminutes.md', import.meta.url);
const D2R = Math.PI / 180;

// From the paper: Nisperuza and Valencia (2026), Galaxies 14(2): 35, doi:10.3390/galaxies14020035 (CC BY 4.0).
const FT = 1200; // telescope focal length, mm
const FE = 25; // eyepiece focal length, mm
const AFOV = 45; // apparent field of the eyepiece, degrees, as the paper's text states
const T_PAPER = 5; // the paper's deep-sky exposure, seconds
const MAG = FT / FE; // 48.0, matching the paper's "about 48x"

// Standard catalogue declinations (NOT from the paper, which gives none).
const TARGETS = [
  { n: 'M42', dec: -5.391 },
  { n: 'Sirius', dec: -16.716 },
  { n: 'M44', dec: 19.667 },
  { n: 'M41', dec: -20.757 },
];

// OUR SCENARIO: the published specification of the phone the paper names (iPhone 15 Pro Max main camera).
const PHONE = { equivMm: 24, lensMm: 6.86, fnum: 1.78, pFull: 1.22, pBin: 2.44 };
const EQ = PHONE.equivMm * MAG; // full-frame-equivalent focal length of the afocal system, mm
const FSYS = PHONE.lensMm * MAG; // the afocal system's own focal length, mm
const CROP = S.cropFactor(36, 24); // exactly 1
const RATE = (S.trailArc(1) * 3600) / 60; // arcseconds of sky per second of time

const trail = (t, dec) => S.trailArc(t / 60) * 3600 * Math.cos(dec * D2R); // arcseconds
const scale = (pUm) => (206264.806 * pUm * 1e-3) / FSYS; // arcseconds per pixel

const rule500 = S.ruleOfThumb(500, EQ, CROP);
const rule300 = S.ruleOfThumb(300, EQ, CROP);
const npfBin = S.npfSeconds(PHONE.fnum, PHONE.pBin, FSYS);
const npfFull = S.npfSeconds(PHONE.fnum, PHONE.pFull, FSYS);

// Field of view, three standard conventions, all through the tool's own fieldOfView().
const fovRatio = (fe) => (AFOV * fe) / FT; // apparent field divided by magnification
const stopFromAfov = (fe) => 2 * fe * Math.tan((AFOV / 2) * D2R); // the field stop that 45 degrees implies
const fovTangent = (fe) => S.fieldOfView(stopFromAfov(fe), stopFromAfov(fe), FT).wide;
const PLOSSL_STOP = 21.8 / 25; // field stop per mm of eyepiece focal length: a 25 mm Ploessl's real stop is about 21.8 mm
const fovStop = (fe) => S.fieldOfView(PLOSSL_STOP * fe, PLOSSL_STOP * fe, FT).wide;
// Inverting the paper's own 1.04 deg gives the field stop it implies, in mm.
const stopForField = (deg) => 2 * FT * Math.tan((deg / 2) * D2R);

const ts = Array.from({ length: 81 }, (_, i) => i * 0.25); // 0 to 20 s
const fig1 = chart({
  title: 'How far a star moves during one unguided frame',
  xLabel: 'Exposure time (s)', yLabel: 'Trail length (arcseconds)',
  series: TARGETS.map((t) => ({ name: `${t.n} (dec ${t.dec > 0 ? '+' : ''}${t.dec.toFixed(1)}°)`, kind: 'line', x: ts, y: ts.map((s) => +trail(s, t.dec).toFixed(3)) })),
  xDomain: [0, 20], yDomain: [0, 310],
  vlines: [{ x: T_PAPER, text: "the paper's 5 s" }],
  hlines: [{ y: 60, text: '1 arcminute' }],
  desc: `Trail length against exposure time for the paper's four deep-sky targets, from the sidereal rate of ${RATE.toFixed(4)} arcseconds a second times the cosine of the declination. At 5 s the four span only ${trail(5, -20.757).toFixed(1)} to ${trail(5, -5.391).toFixed(1)} arcseconds.`,
  height: 290,
});

const fig2 = chart({
  title: 'The same trail in pixels, and where the rules of thumb stop',
  xLabel: 'Exposure time (s)', yLabel: 'Trail length (pixels)',
  series: [
    { name: '48 MP, 1.22 µm pixels', kind: 'line', x: ts, y: ts.map((s) => +(trail(s, -5.391) / scale(PHONE.pFull)).toFixed(2)) },
    { name: '12 MP, 2.44 µm pixels', kind: 'line', x: ts, y: ts.map((s) => +(trail(s, -5.391) / scale(PHONE.pBin)).toFixed(2)) },
  ],
  xDomain: [0, 6], yDomain: [0, 130],
  vlines: [
    { x: +npfBin.toFixed(3), text: 'NPF 0.41 s' },
    { x: +rule500.toFixed(3), text: '500 rule 0.43 s', dy: 14 },
    { x: T_PAPER, text: "the paper's 5 s", left: true, dy: 28 },
  ],
  hlines: [{ y: 2, text: '2 pixels' }],
  desc: `Trail length in pixels for M42 in our afocal scenario: ${scale(PHONE.pFull).toFixed(3)} and ${scale(PHONE.pBin).toFixed(3)} arcseconds per pixel. At the paper's 5 s the trail is ${(trail(5, -5.391) / scale(PHONE.pFull)).toFixed(0)} or ${(trail(5, -5.391) / scale(PHONE.pBin)).toFixed(0)} pixels, against about half a second from the rules of thumb.`,
  height: 290,
});

const fes = Array.from({ length: 61 }, (_, i) => 10 + i * 0.5); // 10 to 40 mm eyepieces
const fig3 = chart({
  title: 'One eyepiece, three field-of-view conventions',
  xLabel: 'Eyepiece focal length (mm), on a 1200 mm telescope', yLabel: 'True field of view (°)',
  series: [
    { name: 'Real field stop', kind: 'line', x: fes, y: fes.map((f) => +fovStop(f).toFixed(5)) },
    { name: '45° apparent field, tangent', kind: 'line', x: fes, y: fes.map((f) => +fovTangent(f).toFixed(5)) },
    { name: '45° apparent field / magnification', kind: 'line', x: fes, y: fes.map((f) => +fovRatio(f).toFixed(5)) },
    { name: '', noLegend: true, kind: 'dots', x: [FE, FE, FE], y: [1.04, 1.0, 0.94], size: 3.4, colour: 'var(--muted)' },
  ],
  xDomain: [10, 40], yDomain: [0.3, 1.75],
  vlines: [{ x: FE, text: "the paper's 25 mm", left: true }],
  desc: `True field against eyepiece focal length under three conventions. At 25 mm they give ${fovRatio(FE).toFixed(4)}, ${fovTangent(FE).toFixed(4)} and ${fovStop(FE).toFixed(4)} degrees; the grey dots are the three values the paper prints for the same eyepiece.`,
  height: 290,
});

console.log(JSON.stringify({
  mag: MAG, rate: +RATE.toFixed(6), paperRate: 15, ratePct: +((RATE / 15 - 1) * 100).toFixed(3),
  trails5: TARGETS.map((t) => ({ n: t.n, dec: t.dec, cos: +Math.cos(t.dec * D2R).toFixed(5), arcsec: +trail(5, t.dec).toFixed(2), arcmin: +(trail(5, t.dec) / 60).toFixed(3), fracOfField: +(fovStop(FE) * 3600 / trail(5, t.dec)).toFixed(1) })),
  eq: EQ, rule500: +rule500.toFixed(4), rule300: +rule300.toFixed(4), npfBin: +npfBin.toFixed(4), npfFull: +npfFull.toFixed(4),
  npfBinAtM42: +S.npfSeconds(PHONE.fnum, PHONE.pBin, FSYS, -5.391).toFixed(4),
  fsys: +FSYS.toFixed(2), scaleBin: +scale(PHONE.pBin).toFixed(4), scaleFull: +scale(PHONE.pFull).toFixed(4),
  pxBin: +(trail(5, -5.391) / scale(PHONE.pBin)).toFixed(1), pxFull: +(trail(5, -5.391) / scale(PHONE.pFull)).toFixed(1),
  fiveHundredFrameFraction: +((36 * 206264.806) / (500 * RATE)).toFixed(2),
  fov: { ratio: +fovRatio(FE).toFixed(5), tangent: +fovTangent(FE).toFixed(5), stopFromAfovMm: +stopFromAfov(FE).toFixed(3), stop: +fovStop(FE).toFixed(5), stopMm: +(PLOSSL_STOP * FE).toFixed(3), impliedStopFromPaper: +stopForField(1.04).toFixed(3), impliedAfov: +(fovStop(FE) * MAG).toFixed(2) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'trail', figure(fig1, 'Figure 1. Trail length against exposure time for the paper’s four deep-sky targets, worked out with the Star trail exposure planner’s sidereal rate and the cosine of each catalogue declination. The dashed line marks the 5 s the paper used; at that point the four targets differ by only 6.5 per cent.'));
  md = inject(md, 'pixels', figure(fig2, 'Figure 2. The same trail in pixels, in our afocal scenario for the phone the paper names (the paper gives no camera data). The 500 rule and the NPF rule both stop just under half a second, a tenth of the exposure used.'));
  md = inject(md, 'fov', figure(fig3, 'Figure 3. The true field of view of a Plössl eyepiece on a 1200 mm telescope under three standard conventions, all from the planner’s field-of-view function. The grey dots at 25 mm are the three values the paper prints for one eyepiece: 0.94°, about 1° and about 1.04°.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
