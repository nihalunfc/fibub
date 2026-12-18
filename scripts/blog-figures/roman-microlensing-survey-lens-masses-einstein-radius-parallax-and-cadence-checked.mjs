// Figures and numbers for src/blog/discoveries/roman-microlensing-survey-lens-masses-einstein-radius-parallax-and-cadence-checked.md,
// made with the maths of the Gravitational lensing tool (src/lib/sci/gravitational-lensing.ts: einsteinPoint, paczynski,
// microFlux, fitMicrolensing) and its seeded random numbers (src/lib/sci/optimisation-solver.ts: rng). Run:
//   node scripts/blog-figures/roman-microlensing-survey-lens-masses-einstein-radius-parallax-and-cadence-checked.mjs
import fs from 'node:fs';
import { einsteinPoint, microFlux, fitMicrolensing } from '../../src/lib/sci/gravitational-lensing.ts';
import { rng } from '../../src/lib/sci/optimisation-solver.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/roman-microlensing-survey-lens-masses-einstein-radius-parallax-and-cadence-checked.md', import.meta.url);

// From the paper: Terry et al. (2026), AJ 171, 212, doi:10.3847/1538-3881/ae43e6 (CC BY 4.0).
// Survey (Table 2): 1.8 deg2, 6 fields, 6 high-cadence seasons of 72 d, F146 every 12.1 min (about 8,400 exposures a
// season), F087/F213 every 6 h (about 300), 66.9 s exposures, 0.02 mag at F146 = 21.2. Relations (Sec. 2.1):
// theta_E = sqrt(kappa M pi_rel), pi_E = pi_rel / theta_E, M = theta_E / (kappa pi_E),
// pi_rel = theta_E pi_E. Requirement: 40 % of hosts with M and D_L to 20 %; result 40.2 % (stellar hosts 47.2 %).
// Table 5, light curve + imaging fits (M_L in Msun, D_L and D_S in kpc), published vs pyLIMASS.
const ROWS = [
  ['OGLE-2003-BLG-235', [0.56, 5.26, 8.57], [0.53, 5.36, 8.75]],
  ['OGLE-2012-BLG-0563', [0.80, 5.49, 8.48], [0.78, 5.57, 8.40]],
  ['OGLE-2012-BLG-0950', [0.58, 2.19, 8.2], [0.65, 2.42, 8.37]],
  ['OGLE-2013-BLG-0132', [0.50, 3.48, 7.41], [0.43, 3.10, 6.85]],
  ['OGLE-2014-BLG-1760', [0.80, 7.06, 10.32], [0.78, 7.57, 11.25]],
  ['OGLE-2016-BLG-1195', [0.62, 7.45, 7.8], [0.60, 7.97, 10.81]],
  ['OGLE-2019-BLG-0960', [0.40, 0.92, 8.0], [0.44, 0.96, 10.08]],
];
const KAPPA = 8.1439; // mas per solar mass: 4G/(c^2 au), for checking the tool
// Galactic distances: the tool's einsteinPoint takes distances in Mpc; for a static Galaxy D_LS = D_S - D_L.
const thetaE = (M, DL, DS) => einsteinPoint(M, { Dl: DL / 1000, Ds: DS / 1000, Dls: (DS - DL) / 1000 }) * 1000; // mas
const derived = ([M, DL, DS]) => { const th = thetaE(M, DL, DS), prel = 1 / DL - 1 / DS; return { th, prel, piE: prel / th, kap: th * th / (M * prel) }; };
const R = { rows: [] };
for (const [name, a, b] of ROWS) {
  const A = derived(a), B = derived(b);
  R.rows.push({ name, thPub: A.th, thPy: B.th, dTh: (B.th / A.th - 1) * 100, piEPub: A.piE, piEPy: B.piE, dPiE: (B.piE / A.piE - 1) * 100, kap: A.kap });
}
// OGLE-2003-BLG-235: the two mass-distance curves cross at the published answer.
const [M0, DL0, DS0] = ROWS[0][1]; const E0 = derived(ROWS[0][1]);
R.ob235 = { thetaE: E0.th, piRel: E0.prel, piE: E0.piE, Mback: E0.th / (KAPPA * E0.piE), DLback: 1 / (E0.th * E0.piE + 1 / DS0) };
// Precision budget (GUM, first order) for the 20 % requirement, our example errors: theta_E 5 %, pi_E 15 %, D_S 10 %.
{ const eTh = 0.05, ePi = 0.15, eDs = 0.10, piS = 1 / DS0, prel = E0.th * E0.piE;
  const eM = Math.hypot(eTh, ePi), sInv = Math.hypot(eM * prel, eDs * piS);
  R.budget = { eM: eM * 100, eDL: sInv / (prel + piS) * 100, piS };
  const ePiMax = Math.sqrt(0.2 ** 2 - eTh ** 2); R.budget.piEmaxFor20 = ePiMax * 100; }
// Survey arithmetic (Table 2).
R.f146PerSeason = 72 * 24 * 60 / 12.1; R.f087PerSeason = 72 * 24 / 6; R.snr = 2.5 / Math.LN10 / 0.02;
R.dutyF146 = 66.9 / (12.1 * 60);
// A worked event, our assumptions: the OB03235 lens, relative proper motion 5 mas/yr (typical for bulge events), an
// Earth-mass planet. Einstein time, planet Einstein time and how many 12.1-min points fall across the planet's blip.
const MU = 5; R.tE = E0.th / MU * 365.25; R.q = 3.003e-6 / M0; R.tEp = R.tE * Math.sqrt(R.q); R.pointsAcross = 2 * R.tEp * 24 * 60 / 12.1;
R.tEpJup = R.tE * Math.sqrt(9.546e-4 / M0);
// Simulated season of F146 data on that event (fs = 1, fb = 0.2, u0 = 0.1, peak mid-season), noise 0.02 mag at
// baseline scaled as photon noise, then fitted with the tool's Paczynski fit.
const truth = [36, 0.1, R.tE, 1, 0.2];
const g = rng(2026); const t = [], f = [], s = [];
for (let i = 0; i < Math.floor(R.f146PerSeason); i++) {
  const ti = i * 12.1 / 1440; const F = microFlux(ti, truth); const sig = 0.0184 * Math.sqrt(F / 1.2) * 1.2;
  t.push(ti); f.push(F + sig * g.n()); s.push(sig);
}
const fit = fitMicrolensing(t, f, s, [35, 0.2, 30, 0.9, 0.3]);
R.fit = { p: fit.p, err: fit.err, chi2dof: fit.chi2 / fit.dof, converged: fit.converged, N: t.length };
// Same event seen only every 6 h (F087 cadence) for contrast.
const t6 = [], f6 = [], s6 = []; for (let i = 0; i < t.length; i += Math.round(360 / 12.1)) { t6.push(t[i]); f6.push(f[i]); s6.push(s[i]); }
const fit6 = fitMicrolensing(t6, f6, s6, [35, 0.2, 30, 0.9, 0.3]);
R.fit6 = { p: fit6.p, err: fit6.err, N: t6.length };

// Figure 1: mass-distance curves for OGLE-2003-BLG-235.
const ds = [], mTh = [], mPi = [];
for (let D = 0.5; D <= 8.4; D += 0.02) { const prel = 1 / D - 1 / DS0; ds.push(D); mTh.push(E0.th ** 2 / (KAPPA * prel)); mPi.push(prel / (KAPPA * E0.piE ** 2)); }
const f1 = figure(chart({
  title: 'OGLE-2003-BLG-235: two mass-distance curves cross at one lens', xLabel: 'Lens distance D_L (kpc), source at 8.57 kpc', yLabel: 'Lens mass (solar masses)',
  series: [
    { name: `from θE = ${E0.th.toFixed(3)} mas`, colour: 'var(--c-blog)', x: ds, y: mTh },
    { name: `from πE = ${E0.piE.toFixed(3)}`, colour: 'var(--c-tools)', x: ds, y: mPi },
  ],
  vlines: [{ x: DL0, text: `published 5.26 kpc, 0.56 M☉`, left: true }],
  xDomain: [0, 8.5], yDomain: [0, 2], xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8], yTicks: [0, 0.5, 1, 1.5, 2],
  desc: `The theta_E curve rises with distance and the pi_E curve falls; they cross at ${R.ob235.DLback.toFixed(2)} kpc and ${R.ob235.Mback.toFixed(2)} solar masses.`,
}), `Figure 1. Our recomputation for the first microlensing planet host, OGLE-2003-BLG-235, from the published light curve + imaging answer in the paper's Table 5 (0.56 M☉ at 5.26 kpc, source at 8.57 kpc). The Gravitational lensing tool's point-mass Einstein radius gives θE = ${E0.th.toFixed(3)} mas, so the microlensing parallax must be πE = π_rel / θE = ${E0.piE.toFixed(3)}. A light curve alone gives one curve; Roman's parallax and follow-up imaging give the second, and where they cross is the lens: ${R.ob235.Mback.toFixed(2)} M☉ at ${R.ob235.DLback.toFixed(2)} kpc, the published answer back to the last digit.`);

// Figure 2: one simulated season of the same lens at Roman's 12.1-minute cadence (plotted every 2 h) and the fit.
const px = [], py = [], mx = [], my = [];
for (let i = 0; i < t.length; i += 10) { px.push(t[i]); py.push(f[i]); }
for (let x = 0; x <= 72; x += 0.05) { mx.push(x); my.push(microFlux(x, fit.p)); }
const f2 = figure(chart({
  title: 'A simulated Roman season of one lens, and the fit', xLabel: 'Day of the 72-day season', yLabel: 'Flux (baseline source = 1)',
  series: [
    { name: 'simulated F146 data (every 10th point)', colour: 'var(--muted)', kind: 'dots', size: 1.4, opacity: 0.7, x: px, y: py },
    { name: 'Paczyński fit', colour: 'var(--c-blog)', x: mx, y: my },
  ],
  xDomain: [0, 72], yDomain: [0.8, 11.5], xTicks: [0, 12, 24, 36, 48, 60, 72],
  desc: `Fitted tE ${fit.p[2].toFixed(2)} ± ${fit.err[2].toFixed(2)} days against the true ${R.tE.toFixed(2)}.`,
}), `Figure 2. A simulation, not Roman data: the OGLE-2003-BLG-235 lens (θE ${E0.th.toFixed(3)} mas) moving at an assumed 5 mas a year relative to its source gives an Einstein time of ${R.tE.toFixed(1)} days. We drew ${t.length.toLocaleString('en-GB')} points at the survey's 12.1-minute F146 cadence with 0.02 mag noise at baseline (the paper's precision at F146 = 21.2) and fitted them with the tool's Paczyński model: tE = ${fit.p[2].toFixed(2)} ± ${fit.err[2].toFixed(2)} days, u0 = ${fit.p[1].toFixed(4)} ± ${fit.err[1].toFixed(4)}, χ²/dof ${R.fit.chi2dof.toFixed(2)}. Sampled every 6 hours instead (${t6.length} points), the tE error grows to ±${fit6.err[2].toFixed(2)} days.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'massdist', f1); md = inject(md, 'season', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
