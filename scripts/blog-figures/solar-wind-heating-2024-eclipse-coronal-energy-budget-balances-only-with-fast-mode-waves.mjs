// Figures for src/blog/discoveries/solar-wind-heating-2024-eclipse-coronal-energy-budget-balances-only-with-fast-mode-waves.md,
// made with the maths of the MHD solver tool (src/lib/sci/mhd-solver.ts) and the Plasma waves tool (src/lib/sci/plasma-waves.ts).
// Run: node scripts/blog-figures/solar-wind-heating-2024-eclipse-coronal-energy-budget-balances-only-with-fast-mode-waves.mjs
import fs from 'node:fs';
import { waveSpeeds, plasmaBeta } from '../../src/lib/sci/mhd-solver.ts';
import { makePlasma, alfvenSpeed } from '../../src/lib/sci/plasma-waves.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/solar-wind-heating-2024-eclipse-coronal-energy-budget-balances-only-with-fast-mode-waves.md', import.meta.url);

// "Paper" = Rivera et al. (2026), ApJ 1013, 87, doi:10.3847/1538-4357/aeb260 (CC BY 4.0). Values from its Tables 2 and 3
// (arXiv author version 2610.04669). Three places along one coronal-hole stream: the low corona at 1.05 solar radii
// (eclipse campaign, 8 April 2024), Parker Solar Probe at 11.60 and Solar Orbiter at 72.06 solar radii.
export const PAPER = {
  sites: [
    { name: 'Low corona', r: 1.05, n: 2.29e8, B: 4.30e-4, Tp: 1.23e6, Te: 1.23e6, v: 8.09, vA: 387.90, cs: 175.70 },
    { name: 'Parker Solar Probe', r: 11.60, n: 3.7e3, B: 981.28e-9, Tp: 0.762e6, Te: 0.671e6, v: 266, vA: 348.97 },
    { name: 'Solar Orbiter', r: 72.06, n: 57.85, B: 24.50e-9, Tp: 0.230e6, Te: null, v: 443.03, vA: 94.42 },
  ],
  // Energy flux terms, W/m^2, f_sun = 0.07 case at the corona (Table 3)
  corona: { kin: 0.0092, enth: 13.02, alf: 11.60, fast: 23.08, slow: 7.05, grav: 2.55, totA: 27.18, eA: 6.05, totS: 34.24, eS: 10.92, totF: 50.27, eF: 23.92 },
  corona01: { totA: 28.39, eA: 2.08, totS: 36.19, eS: 4.46, totF: 53.89, eF: 6.19 },
  psp: { kin: 10.09, enth: 7.27, alf: 1.71, fast: 0.06, grav: 47.04, tot: 66.20, e: 9.10 },
  so: { kin: 27.11, enth: 1.25, alf: 0.41, fast: 0.002, grav: 48.696, tot: 77.46, e: 11.90 },
};
const kB = 1.380649e-23, mp = 1.67262192e-27, MU0 = 1.25663706212e-6, G = 5 / 3; // G: our assumption (monatomic gas)
const km = (x) => x / 1e3;

// Alfven speed from the tabled n and B, protons only (the paper's in situ formula), with the Plasma waves tool's maths.
const vAof = (s) => km(alfvenSpeed(makePlasma(s.n * 1e6, [{ A: 1.007276, Z: 1, frac: 1 }], 1, 1), s.B));
// MHD solver tool, run in km/s units: density 1, field B = vA so that B / sqrt(rho) = vA, pressure p = rho cs^2 / gamma.
const mhd = (vA, cs, thetaDeg) => {
  const th = (thetaDeg * Math.PI) / 180, st = { rho: 1, u: 0, v: 0, w: 0, By: vA * Math.sin(th), Bz: 0, p: (cs * cs) / G };
  return { ...waveSpeeds(st, vA * Math.cos(th), G), beta: plasmaBeta(st, vA * Math.cos(th)) };
};
const csOf = (s) => (s.cs ?? km(Math.sqrt((G * kB * (s.Tp + s.Te)) / mp)));
export const R = { sites: PAPER.sites.map((s) => {
  const vAcalc = vAof(s), cs = s.Te ? csOf(s) : null;
  return { name: s.name, vAtable: s.vA, vAcalc, Bfor: s.vA * 1e3 * Math.sqrt(MU0 * s.n * 1e6 * mp) * 1e4, MA: s.v / s.vA,
    cs, csGamma53: s.Te ? km(Math.sqrt((G * kB * (s.Tp + s.Te)) / mp)) : null,
    perp: cs ? mhd(s.vA, cs, 90) : null, at45: cs ? mhd(s.vA, cs, 45) : null };
}) };
// What gamma would turn 1.23 + 1.23 MK into the paper's 175.70 km/s?
R.gammaFor175 = (175.70e3) ** 2 / ((kB * 2.46e6) / mp);
// Sums of the budget terms, and how far each coronal total sits from the Parker total (in combined standard errors).
const c = PAPER.corona;
R.sumA = c.kin + c.enth + c.alf + c.grav; R.sumS = R.sumA + c.slow; R.sumF = R.sumA + c.fast;
R.sumPSP = PAPER.psp.kin + PAPER.psp.enth + PAPER.psp.alf + PAPER.psp.grav; R.sumSO = PAPER.so.kin + PAPER.so.enth + PAPER.so.alf + PAPER.so.grav;
const z = (t, e) => (PAPER.psp.tot - t) / Math.hypot(e, PAPER.psp.e);
R.z = { A: z(c.totA, c.eA), S: z(c.totS, c.eS), F: z(c.totF, c.eF) };
const c1 = PAPER.corona01; R.z01 = { A: z(c1.totA, c1.eA), S: z(c1.totS, c1.eS), F: z(c1.totF, c1.eF) };
R.waveShare = { corona: (c.alf + c.fast) / c.totF, psp: (PAPER.psp.alf + PAPER.psp.fast) / PAPER.psp.tot, so: (PAPER.so.alf + PAPER.so.fast) / PAPER.so.tot };

// Figure 1: the energy budget at each place, coronal totals with and without compressive waves.
const f1 = figure(chart({
  title: 'Energy flux of one solar wind stream (W/m², scaled to the Sun)', xLabel: '', yLabel: 'Total energy flux (W/m²)',
  series: [
    { name: 'Corona, Alfvén waves only', kind: 'dots', x: [1], y: [c.totA], errors: [c.eA], size: 5 },
    { name: 'Corona + slow mode', kind: 'dots', x: [2], y: [c.totS], errors: [c.eS], size: 5 },
    { name: 'Corona + fast mode', kind: 'dots', x: [3], y: [c.totF], errors: [c.eF], size: 5 },
    { name: 'Measured in the wind', kind: 'dots', x: [4, 5], y: [PAPER.psp.tot, PAPER.so.tot], errors: [PAPER.psp.e, PAPER.so.e], size: 5 },
  ],
  xDomain: [0.5, 5.5], yDomain: [0, 100], xTicks: [1, 2, 3, 4, 5], xFmt: (t) => ['', 'Alfvén only', '+ slow', '+ fast', 'Parker 11.6 R☉', 'Orbiter 72 R☉'][t],
  hlines: [{ y: PAPER.psp.tot, text: '' }],
  desc: `Only the coronal total that includes fast-mode waves (${c.totF}) comes within one error of the ${PAPER.psp.tot} W/m² that Parker Solar Probe measured downstream.`,
}), `Figure 1. Total energy flux of the stream, all scaled back to the Sun's surface, from the paper's Table 3 (f_sun = 0.07 case). The dashed line is the Parker Solar Probe total. Our sums of the paper's own terms reproduce each total to within 0.1 W/m². Alfvén waves alone leave the corona ${R.z.A.toFixed(1)} combined standard errors short; adding fast-mode waves closes the gap to ${R.z.F.toFixed(1)}.`);

// Figure 2: wind speed against the Alfven speed (table) at the three places, and the fast speed across the field (MHD solver tool).
const xs = [1, 2, 3];
const f2 = figure(chart({
  title: 'Wind speed against the Alfvén speed along the stream', xLabel: '', yLabel: 'Speed (km/s)',
  series: [
    { name: 'Wind speed', x: xs, y: PAPER.sites.map((s) => s.v) },
    { name: 'Alfvén speed (paper)', x: xs, y: PAPER.sites.map((s) => s.vA), dash: '5 4' },
    { name: 'Fast speed across B (MHD solver)', kind: 'dots', x: [1, 2], y: R.sites.slice(0, 2).map((s) => s.perp.cf), size: 5 },
  ],
  xDomain: [0.6, 3.4], yDomain: [0, 500], xTicks: xs, xFmt: (t) => ['', '1.05 R☉ (corona)', '11.6 R☉ (Parker)', '72 R☉ (Orbiter)'][t],
  desc: `The wind is slower than the Alfvén speed at 1.05 and 11.6 solar radii (Mach ${R.sites[1].MA.toFixed(2)} at Parker) and ${R.sites[2].MA.toFixed(1)} times faster at Solar Orbiter, so the Alfvén surface lies between them.`,
}), `Figure 2. The stream's speed and the Alfvén speed from the paper's Table 2 at the three places, with the fast magnetosonic speed across the field from the MHD solver tool's wave-speed maths (sound speed and γ = 5/3 as in the text). The wind crosses the Alfvén speed somewhere between Parker Solar Probe and Solar Orbiter. Lines between the points only guide the eye.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'budget', f1); md = inject(md, 'speeds', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
