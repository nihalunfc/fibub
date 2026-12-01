// Figures for src/blog/discoveries/sinx-film-thickness-prism-coupling-vs-transmission-fringes.md, made with the maths of
// the Thin film tool (src/lib/sci/thinfilm.ts).
// Run: node scripts/blog-figures/sinx-film-thickness-prism-coupling-vs-transmission-fringes.mjs   (rewrites the charts inside the article)
// Paper (Lourenco, Vygranenko, Fernandes, Fantoni and Vieira 2024, EPJ Web of Conferences 305, 00023, doi:10.1051/epjconf/202430500023, CC BY 4.0):
// a-SiNx:H on glass; n(656 nm) = 1.768 from spectroscopy; Swanepoel thickness 1068 nm; best bilayer fit SiNx 1012 nm + SiO2 72 nm
// (n(SiO2) = 1.5); prism coupling TM mean 1023 nm, TE mean 1012 nm.
// Ours (assumptions): the dispersion of the film (a Cauchy curve through 1.768 at 656 nm), a glass substrate of index 1.5, no absorption,
// and the transfer-matrix code below, which makes the bilayer spectrum. Nothing here is the paper's measured spectrum.
import { readFileSync, writeFileSync } from 'node:fs';
import * as F from '../../src/lib/sci/thinfilm.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sinx-film-thickness-prism-coupling-vs-transmission-fringes.md', import.meta.url);
const S = 1.5, N656 = 1.768, N_OX = 1.5;
const BCOEF = 1.5e4;                       // our assumption: Cauchy B in nm^2
const ACOEF = N656 - BCOEF / 656 ** 2;     // so that n(656 nm) = 1.768
const nf = F.cauchy(ACOEF, BCOEF);

// --- a small transfer-matrix calculation (ours): layers = [{n, d}] from the air side, light at normal incidence, no absorption.
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
function stack(layers, lam, nIn, nOut) {
  let M = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]];
  for (const { n, d } of layers) {
    const dl = (2 * Math.PI * n * d) / lam, c = Math.cos(dl), s = Math.sin(dl);
    const L = [[[c, 0], [0, s / n]], [[0, s * n], [c, 0]]];
    M = [[cadd(cmul(M[0][0], L[0][0]), cmul(M[0][1], L[1][0])), cadd(cmul(M[0][0], L[0][1]), cmul(M[0][1], L[1][1]))],
         [cadd(cmul(M[1][0], L[0][0]), cmul(M[1][1], L[1][0])), cadd(cmul(M[1][0], L[0][1]), cmul(M[1][1], L[1][1]))]];
  }
  const B = cadd(M[0][0], [M[0][1][0] * nOut, M[0][1][1] * nOut]), C = cadd(M[1][0], [M[1][1][0] * nOut, M[1][1][1] * nOut]);
  const den = [nIn * B[0] + C[0], nIn * B[1] + C[1]], num = [nIn * B[0] - C[0], nIn * B[1] - C[1]];
  const d2 = den[0] ** 2 + den[1] ** 2;
  return { T: (4 * nIn * nOut) / d2, R: (num[0] ** 2 + num[1] ** 2) / d2 };
}
// Whole sample: coherent film stack, thick substrate with an incoherent back face (same assumption as the tool's formula).
function Tsample(layers, lam) {
  const f = stack(layers, lam, 1, S), r = stack([...layers].reverse(), lam, S, 1);
  const Rb = ((S - 1) / (S + 1)) ** 2;
  return (f.T * (1 - Rb)) / (1 - r.R * Rb);
}
const film = (d) => (lam) => [{ n: nf(lam), d }];
const bilayer = (dN, dO) => (lam) => [{ n: N_OX, d: dO }, { n: nf(lam), d: dN }]; // oxide on top (air side), as in the paper's glass/SiNx/SiO2 model
const spectrum = (mk, l0 = 500, l1 = 1200, step = 1) => { const nm = [], T = []; for (let l = l0; l <= l1; l += step) { nm.push(l); T.push(Tsample(mk(l), l)); } return { nm, T }; };

// Check: our transfer matrix equals the tool's exact formula for one film.
let maxDiff = 0; for (let l = 500; l <= 1200; l += 7) maxDiff = Math.max(maxDiff, Math.abs(Tsample(film(1068)(l), l) - F.swanepoelT(l, nf(l), S, 1068)));

// Read a spectrum the way the tool does: find the fringes, then thickness with the known index (whole orders at the maxima).
function read(sp) {
  const ex = F.findExtrema(sp.nm, sp.T, 3, 0.02, 0);
  const kn = F.fromExtrema(ex, (e) => nf(e.lambda), 'max');
  const ev = F.envelope(ex, S);
  return { ex, kn, ev: ev && ev.res };
}
const s1068 = spectrum(film(1068)), s1012 = spectrum(film(1012)), sBi = spectrum(bilayer(1012, 72));
const r1068 = read(s1068), r1012 = read(s1012), rBi = read(sBi);

// Apparent thickness against oxide thickness (SiNx fixed at 1012 nm).
const ox = Array.from({ length: 21 }, (_, i) => i * 5);
const app = ox.map((o) => read(spectrum(bilayer(1012, o), 500, 1200, 1)).kn.d2);
const nOptical = (1012 * 1 + 72 * N_OX / nf(656)); // the simple "sum of optical thicknesses" idea, at 656 nm
// Fringes between 600 and 900 nm for the three films (formula N = 2 n d (1/l1 - 1/l2)), constant n = 1.768
const count = (d) => 2 * N656 * d * (1 / 600 - 1 / 900);
// Index uncertainty: thickness read with n = 1.766 and 1.770 from the same fringe count.
const fc = F.fromCount(10, 600, 900, N656), fcLo = F.fromCount(10, 600, 900, 1.766), fcHi = F.fromCount(10, 600, 900, 1.770);

// Figure 1: three spectra.
const pick = (sp, step) => ({ x: sp.nm.filter((_, i) => i % step === 0), y: sp.T.filter((_, i) => i % step === 0).map((t) => +(t * 100).toFixed(2)) });
const a = pick(s1068, 4), b = pick(sBi, 4), c = pick(s1012, 4);
const fig1 = chart({
  title: 'Simulated transmittance of the three films', xLabel: 'Wavelength (nm)', yLabel: 'Transmittance (%)',
  series: [
    { name: 'One film, 1068 nm', kind: 'line', x: a.x, y: a.y },
    { name: '1012 nm + 72 nm oxide', kind: 'line', x: b.x, y: b.y, colour: 'var(--c-tools)', dash: '5 3' },
    { name: '1012 nm, no oxide', kind: 'line', x: c.x, y: c.y, colour: 'var(--muted)' },
  ], xDomain: [500, 1200], height: 270,
  desc: 'Simulated transmittance spectra for a single 1068 nm silicon nitride film, a 1012 nm film under a 72 nm oxide layer, and a bare 1012 nm film. The first two have fringes at almost the same wavelengths; the third is shifted.',
});
// Figure 2: apparent thickness vs oxide thickness.
const fig2 = chart({
  title: 'Thickness a fringe reading gives, against oxide layer', xLabel: 'Oxide layer on top of a 1012 nm film (nm)', yLabel: 'Apparent thickness (nm)',
  series: [{ name: 'Tool reading', kind: 'line', x: ox, y: app.map((v) => +v.toFixed(2)) }, { name: '', noLegend: true, kind: 'dots', x: ox, y: app.map((v) => +v.toFixed(2)), size: 2.6 }],
  hlines: [{ y: 1012, text: 'True SiNx thickness 1012 nm' }], vlines: [{ x: 72, text: '72 nm (paper)' }], xDomain: [0, 100], height: 260,
  desc: 'The thickness read from simulated fringes with the film index assumed, against the thickness of an oxide layer on top. It rises steadily above 1012 nm.',
});

let md = readFileSync(ART, 'utf8');
md = inject(md, 'spectra', figure(fig1, 'Figure 1. Spectra we simulated (transfer matrix, made-up smooth dispersion through the paper\'s n = 1.768 at 656 nm, glass substrate 1.5). Not the paper\'s measured spectrum.'));
md = inject(md, 'apparent', figure(fig2, 'Figure 2. Thin film tool\'s maths (fringes, known index, whole orders) read on simulated spectra with growing oxide. Our simulation, with the paper\'s 1012 nm and 72 nm as the marked case.'));
writeFileSync(ART, md);

const f = (v) => +v.toFixed(2);
console.log('TMM vs swanepoelT max diff', maxDiff.toExponential(2));
console.log('extrema counts', r1068.ex.length, r1012.ex.length, rBi.ex.length);
console.log('1068 known-n d2', f(r1068.kn.d2), '+-', f(r1068.kn.d2sd), 'envelope', r1068.ev && f(r1068.ev.d2), 'n mean env', r1068.ev && f(r1068.ev.n));
console.log('1012 known-n d2', f(r1012.kn.d2), 'envelope', r1012.ev && f(r1012.ev.d2));
console.log('bilayer known-n d2', f(rBi.kn.d2), '+-', f(rBi.kn.d2sd), 'envelope', rBi.ev && f(rBi.ev.d2), 'n', rBi.ev && f(rBi.ev.n));
console.log('apparent', ox.map((o, i) => `${o}:${f(app[i])}`).join(' '));
console.log('optical-sum estimate (nm of SiNx-equivalent)', f(nOptical), 'at 656 n_f', f(nf(656)), 'A,B', ACOEF.toFixed(4), BCOEF);
console.log('fringes 600-900 nm', f(count(1068)), f(count(1012)), f(count(1084)));
console.log('fromCount 10 fringes', f(fc), f(fcLo), f(fcHi), 'n(500),n(1000)', f(nf(500)), f(nf(1000)));
console.log('first maxima 1068', r1068.ex.filter((e) => e.kind === 'max').map((e) => f(e.lambda)).join(','));
console.log('first maxima 1012', r1012.ex.filter((e) => e.kind === 'max').map((e) => f(e.lambda)).join(','));
console.log('bilayer maxima', rBi.ex.filter((e) => e.kind === 'max').map((e) => f(e.lambda)).join(','));
console.log('sizes', fig1.length, fig2.length);
