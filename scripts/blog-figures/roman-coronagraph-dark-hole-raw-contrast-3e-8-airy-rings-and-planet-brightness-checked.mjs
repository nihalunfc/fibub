// Figures and numbers for src/blog/discoveries/roman-coronagraph-dark-hole-raw-contrast-3e-8-airy-rings-and-planet-brightness-checked.md,
// made with the maths of the Diffraction pattern generator (src/lib/sci/phdiff.ts: fraunhofer, J1_ZERO), the Telescope
// calculator (src/lib/astro/optics.ts: scope) and the Magnitude converter (src/lib/sci/photometry.ts: toJy, fromJy, BANDS). Run:
//   node scripts/blog-figures/roman-coronagraph-dark-hole-raw-contrast-3e-8-airy-rings-and-planet-brightness-checked.mjs
import fs from 'node:fs';
import { fraunhofer, J1_ZERO } from '../../src/lib/sci/phdiff.ts';
import { scope } from '../../src/lib/astro/optics.ts';
import { toJy, fromJy, BANDS } from '../../src/lib/sci/photometry.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/roman-coronagraph-dark-hole-raw-contrast-3e-8-airy-rings-and-planet-brightness-checked.md', import.meta.url);

// From the paper: Cady et al. (2025), JATIS 11(2), 021408, doi:10.1117/1.JATIS.11.2.021408 (CC BY 4.0).
// Band 1: 10 % band at 575 nm (546-604 nm). Narrow-field HLC dark hole 2.9 lambda/D at 546 nm to 9.1 lambda/D at 604 nm;
// wide-field SPC 5.81 lambda/D at 546 nm to 19.15 lambda/D at 604 nm. Requirement: mean coherent raw contrast <= 5e-8 over
// 6-9 lambda/D; flux ratio 1e-7 at SNR 5. TVAC Table 4: HLC coherent 0.98e-8, incoherent 2.35e-8, total 3.33e-8;
// SPC coherent 1.42e-8, incoherent 2.96e-8, total 4.38e-8. Two 48 x 48 DMs.
// Our assumptions (not the paper's): Roman's primary 2.36 m (the paper rounds to 2.4 m); a perfect unobscured circular
// pupil for the Airy pattern; Beta Carinae V = 1.68; a Jupiter-size planet (71,492 km) with geometric albedo 0.5 seen
// half lit (Lambert phase 1/pi); central obstruction ~0.32 of the diameter for the photon count.
const D = 2.36, LAM = 575e-9, Z = 1000, MAS = 206264806.2;
const ap = { kind: 'circle', a: D, d: 0, N: 1 };
const I0 = fraunhofer(ap, LAM, Z, 0);
const rel = (n) => fraunhofer(ap, LAM, Z, Math.tan((n * LAM) / D) * Z) / I0; // n in lambda/D
const annulus = (a, b) => { let s = 0, w = 0; const N = 6000; for (let i = 0; i <= N; i++) { const r = a + ((b - a) * i) / N; s += rel(r) * r; w += r; } return s / w; };
const R = {};
R.lodMas = (LAM / D) * MAS; R.lodMas24 = (LAM / 2.4) * MAS;
R.rayleigh550 = scope(2360, 1).rayleigh;
R.airyFirstZero = J1_ZERO / Math.PI;
R.mean39 = annulus(3, 9); R.mean69 = annulus(6, 9); R.mean620 = annulus(6, 20);
R.suppHLC = R.mean69 / 3.33e-8; R.suppReq = R.mean69 / 5e-8;
R.hlc = [2.9 * 546e-9 / D * MAS, 9.1 * 604e-9 / D * MAS];
R.spc = [5.81 * 546e-9 / D * MAS, 19.15 * 604e-9 / D * MAS];
const V = BANDS.find((b) => b.id === 'V');
R.betaCarJy = toJy(1.68, 'vega', V.lam, V.vegaJy);
R.compJy = R.betaCarJy * 1e-7; R.compV = fromJy(R.compJy, V.lam, V.vegaJy).vega;
R.compPhot = fromJy(R.compJy, 0.575, null).phot; // photons s^-1 cm^-2 A^-1
R.compRate = R.compPhot * Math.PI * (236 / 2) ** 2 * (1 - 0.32 ** 2) * 580;
R.speckle10pm = (2 * Math.PI * 10e-12 / LAM) ** 2; R.hFor1e8pm = (Math.sqrt(1e-8) * LAM) / (2 * Math.PI) * 1e12;
const RJ = 71492, AU = 1.495978707e8;
const cr = (a, Ag = 0.5, Rp = RJ) => (Ag * (Rp / (a * AU)) ** 2) / Math.PI;
R.cJ1 = cr(1); R.cJ3 = cr(3); R.cJ52 = cr(5.2); R.aFor1e7 = Math.sqrt(0.5 / Math.PI / 1e-7) * RJ / AU; R.aFor333 = Math.sqrt(0.5 / Math.PI / 3.33e-8) * RJ / AU;
R.earth = cr(1, 0.3, 6371);

// Figure 1: Airy pattern of the bare telescope vs the dark-hole contrast reached in the test chamber.
const xs = [], ys = [];
for (let n = 0.02; n <= 20; n += 0.02) { xs.push(n); ys.push(Math.log10(Math.max(rel(n), 1e-12))); }
const lg = (v) => `10^${v}`.replace(/10\^(-?\d+)/, (m, p) => '10' + [...p].map((c) => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(c)]).join(''));
const f1 = figure(chart({
  title: 'Starlight around a star seen by a 2.36 m telescope, and the dark hole', xLabel: 'Distance from the star (λ/D; 1 λ/D = 50 mas at 575 nm)', yLabel: 'Brightness relative to the star’s peak',
  series: [{ name: 'Airy pattern, no coronagraph', colour: 'var(--c-blog)', x: xs, y: ys }],
  bands: [{ x0: 3, x1: 9, text: 'narrow-field dark hole' }],
  hlines: [{ y: Math.log10(1e-7), text: 'goal 10⁻⁷ (upper line), reached 3.3 × 10⁻⁸ (lower)' }, { y: Math.log10(3.33e-8) }],
  vlines: [{ x: 20, text: 'wide field to 20', left: true, dy: 16 }],
  xDomain: [0, 20], yDomain: [-9, 0], yTicks: [-9, -7, -5, -3, -1], yFmt: lg, xTicks: [0, 3, 6, 9, 12, 15, 20],
  desc: `Between 6 and 9 λ/D the bare Airy pattern averages ${R.mean69.toExponential(1)} of the peak; the coronagraph test reached 3.3e-8.`,
}), `Figure 1. The diffraction pattern (Airy rings) of a perfect, unobscured 2.36 m circular mirror at 575 nm, from the Diffraction pattern generator's far-field maths, against the mean raw contrast Roman's coronagraph reached in its thermal vacuum test (3.33 × 10⁻⁸, narrow-field mode, paper's Table 4). Averaged over 6 to 9 λ/D the bare rings sit at ${R.mean69.toExponential(1)} of the peak, so the coronagraph and its two deformable mirrors darken that zone about ${Math.round(R.suppHLC / 100) * 100} times further. Roman's real pupil has a central mirror and struts, which add their own diffraction; this is the ideal case.`);

// Figure 2: reflected-light flux ratio of a Jupiter-size planet against its orbit.
const as = [], cj = [], cn = [];
for (let a = 0.3; a <= 10.001; a += 0.05) { as.push(a); cj.push(Math.log10(cr(a))); cn.push(Math.log10(cr(a, 0.5, 24622))); }
const f2 = figure(chart({
  title: 'How bright a giant planet is next to its star (reflected light)', xLabel: 'Planet’s distance from its Sun-like star (au)', yLabel: 'Planet / star brightness',
  series: [
    { name: 'Jupiter-size', colour: 'var(--c-blog)', x: as, y: cj },
    { name: 'Neptune-size', colour: 'var(--c-tools)', x: as, y: cn },
  ],
  hlines: [{ y: -7, text: 'goal 10⁻⁷ (upper line), tested 3.3 × 10⁻⁸ (lower)' }, { y: Math.log10(3.33e-8) }],
  xDomain: [0, 10], yDomain: [-10, -6], yTicks: [-10, -9, -8, -7, -6], yFmt: lg, xTicks: [0, 1, 2, 3, 4, 5, 6, 8, 10],
  desc: `A Jupiter twin at 5.2 au is ${R.cJ52.toExponential(1)} of its star; at 1 au ${R.cJ1.toExponential(1)}.`,
}), `Figure 2. Reflected-light flux ratio Ag (R/a)² / π for a planet seen half lit, with geometric albedo 0.5 (our assumption; real giants range from about 0.3 to 0.6). A Jupiter twin at 5.2 au is ${R.cJ52.toExponential(1)} of its star, ${(3.33e-8 / R.cJ52).toFixed(0)} times fainter than the raw contrast reached in testing, which is why the mission's goal (10⁻⁷) is set for brighter, closer or self-luminous companions, and why it relies on post-processing to dig below the raw contrast. The lines cross 10⁻⁷ at ${R.aFor1e7.toFixed(2)} au and 3.3 × 10⁻⁸ at ${R.aFor333.toFixed(2)} au.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'airy', f1); md = inject(md, 'planets', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
