// Figures for src/blog/discoveries/m31-agb-star-slow-brightening-before-merger-radius-350-suns-hr-diagram.md, made with the maths of the
// HR diagram tool (src/lib/sci/hrd.ts) and the Kepler orbits tool (src/lib/sci/kepler.ts).
// Run: node scripts/blog-figures/m31-agb-star-slow-brightening-before-merger-radius-350-suns-hr-diagram.mjs
import fs from 'node:fs';
import * as H from '../../src/lib/sci/hrd.ts';
import { MU } from '../../src/lib/sci/kepler.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/m31-agb-star-slow-brightening-before-merger-radius-350-suns-hr-diagram.md', import.meta.url);

// From the abstract (Karambelkar et al. 2025, ApJ 993, 109, doi:10.3847/1538-4357/ae00bc, CC BY 4.0):
// progenitor Teff ~ 3500 K, L ~ 1.6e4 Lsun, M = 7 ± 2 Msun; outburst L ~ 5e4 Lsun, Teff ~ 3600 K, photosphere expanding at ~5 km/s; ~1000-day outburst.
const PRE = { T: 3500, L: 1.6e4 }, ERU = { T: 3600, L: 5e4 }, VEXP = 5, M1 = 7, DM = 2;
// From the news report of the later Nature paper (not open access, used as context only): companion ~0.7 Msun, ~7 orbits in ~7 years.
const M2 = 0.7, P_NEWS = 1;
const RSUN_KM = 695700, AU_RSUN = 149597870.7 / RSUN_KM, DAY = 86400;

const Rpre = H.radius(Math.log10(PRE.L), PRE.T), Reru = H.radius(Math.log10(ERU.L), ERU.T);
const growKm = (Reru - Rpre) * RSUN_KM, days = growKm / VEXP / DAY;
// Kepler's third law in the tool's units: a^3 = (MU/4pi^2) M T^2 (AU, yr, Msun).
const sep = (M, T) => Math.cbrt((MU / (4 * Math.PI ** 2)) * M * T * T) * AU_RSUN;
const aNews = sep(M1 + M2, P_NEWS), aLo = sep(M1 - DM + M2, P_NEWS), aHi = sep(M1 + DM + M2, P_NEWS);
// Period at which the separation equals the giant's radius (contact), for the central mass.
const Tcontact = (R, M) => Math.sqrt(((R / AU_RSUN) ** 3) / ((MU / (4 * Math.PI ** 2)) * M));

// Inputs for "Check it yourself": a B - V colour that the tool maps to 3500 K and a V absolute magnitude that gives 1.6e4 Lsun.
const bv = H.SYSTEMS[0];
const colourFor = (T) => { let lo = -0.5, hi = 3; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (H.teff(m, bv) > T) lo = m; else hi = m; } return (lo + hi) / 2; };
const cPre = +colourFor(PRE.T).toFixed(3), cEru = +colourFor(ERU.T).toFixed(3);
const Mfor = (L, T) => bv.sunMag - H.dBC(T, bv.lm) - 2.5 * Math.log10(L);
const vPre = +Mfor(PRE.L, PRE.T).toFixed(2), vEru = +Mfor(ERU.L, ERU.T).toFixed(2);
const rows = H.analyse(H.parseStars(`name,B-V,V,distance\nbefore,${cPre},${vPre},10\noutburst,${cEru},${vEru},10`).stars, { distance: 'one', onePc: 10, plxOffset: 0, E: 0, R: 3.1, maxRelErr: 0.2, sc: bv }).rows;

const res = { Rpre: +Rpre.toFixed(1), Reru: +Reru.toFixed(1), growRsun: +(Reru - Rpre).toFixed(1), daysAt5kms: +days.toFixed(0),
  aNews: +aNews.toFixed(0), aRange: [+aLo.toFixed(0), +aHi.toFixed(0)], aOverR: +(aNews / Rpre).toFixed(2), aAU: +(aNews / AU_RSUN).toFixed(3),
  Tcontact_pre: +Tcontact(Rpre, M1 + M2).toFixed(3), Tcontact_eru: +Tcontact(Reru, M1 + M2).toFixed(3),
  tool: { inputs: { cPre, vPre, cEru, vEru }, rows: rows.map((r) => ({ T: Math.round(r.T), L: +(10 ** r.lL).toPrecision(3), R: +r.Rs.toPrecision(3), M: +r.M.toFixed(2) })) } };
console.log(JSON.stringify(res, null, 1));

// Figure 1: the star before and during the outburst on the HR diagram, with lines of equal radius from the tool's R = sqrt(L) (Tsun/T)^2.
const Ts = Array.from({ length: 61 }, (_, i) => 3000 + i * 20);
const lineR = (R) => Ts.map((T) => { const y = Math.log10(R * R * (T / H.T_SUN) ** 4); return y >= 3.8 && y <= 5.2 ? y : NaN; });
const fig1 = chart({
  title: 'Before and during the outburst: the giant swells', xLabel: 'Effective temperature (K)', yLabel: 'Luminosity (L☉)',
  series: [
    { name: '200 R☉', kind: 'line', x: Ts, y: lineR(200), colour: 'var(--muted)', dash: '3 3', noLegend: true, label: { text: '200 R☉', at: [4180, Math.log10(200 * 200 * (4180 / H.T_SUN) ** 4)], dx: -4, anchor: 'end', dy: 14 } },
    { name: '350 R☉', kind: 'line', x: Ts, y: lineR(350), colour: 'var(--muted)', dash: '3 3', noLegend: true, label: { text: '350 R☉', at: [4180, Math.log10(350 * 350 * (4180 / H.T_SUN) ** 4)], dx: -4, anchor: 'end', dy: 14 } },
    { name: '600 R☉', kind: 'line', x: Ts, y: lineR(600), colour: 'var(--muted)', dash: '3 3', noLegend: true, label: { text: '600 R☉', at: [3250, Math.log10(600 * 600 * (3250 / H.T_SUN) ** 4)], dx: 0, anchor: 'start', dy: -8 } },
    { name: 'Before (2003–2015)', kind: 'dots', size: 6, x: [PRE.T], y: [Math.log10(PRE.L)], colour: 'var(--c-blog)', label: { text: `before: ${Rpre.toFixed(0)} R☉`, dx: 10 } },
    { name: 'Outburst (2021–2023)', kind: 'dots', size: 6, x: [ERU.T], y: [Math.log10(ERU.L)], colour: 'var(--c-tools)', label: { text: `outburst: ${Reru.toFixed(0)} R☉`, dx: 12, dy: 18 } },
  ],
  xDomain: [3000, 4200], xTicks: [3000, 3200, 3400, 3600, 3800, 4000, 4200], xFmt: (t) => String(t), yDomain: [3.8, 5.2], yTicks: [4, 4.5, 5], yFmt: (t) => (t === 4 ? '10 000' : t === 5 ? '100 000' : '31 600'),
  desc: `The star on an HR diagram with dashed lines of equal radius. Before the outburst, 3500 K and 16 000 solar luminosities give ${Rpre.toFixed(0)} solar radii; during it, 3600 K and 50 000 give ${Reru.toFixed(0)}.`,
  height: 290,
});
// Figure 2: the separation of a 7 + 0.7 solar-mass pair against orbital period (Kepler's third law), with the giant's radius.
const Ps = Array.from({ length: 101 }, (_, i) => 0.2 + i * 0.028);
const fig2 = chart({
  title: 'How far apart the two stars are for a given orbital period', xLabel: 'Orbital period (years)', yLabel: 'Separation (R☉)',
  series: [
    { name: '7.7 M☉ in total', kind: 'line', x: Ps, y: Ps.map((P) => sep(M1 + M2, P)) },
    { name: '5.7 or 9.7 M☉', kind: 'line', x: Ps, y: Ps.map((P) => sep(M1 - DM + M2, P)), dash: '4 3', colour: 'var(--c-tools)' },
    { name: '', kind: 'line', x: Ps, y: Ps.map((P) => sep(M1 + DM + M2, P)), dash: '4 3', colour: 'var(--c-tools)', noLegend: true },
  ],
  xDomain: [0.2, 3], yDomain: [0, 1000], yTicks: [0, 200, 400, 600, 800, 1000],
  hlines: [{ y: Rpre, text: `giant before: ${Rpre.toFixed(0)} R☉` }, { y: Reru, text: `in outburst: ${Reru.toFixed(0)} R☉` }], vlines: [{ x: P_NEWS, text: '~1 yr (news)' }],
  desc: `Separation against orbital period for a 7 plus 0.7 solar-mass pair, with 5.7 and 9.7 for the mass range. At a period of about one year the stars are ${aNews.toFixed(0)} solar radii apart, only ${(aNews / Rpre).toFixed(2)} times the giant's radius before the outburst and less than its radius during it.`,
  height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'hrd', figure(fig1, `Figure 1. From the HR diagram tool's black-body relation R = √L (T☉/T)²: the abstract's temperatures and luminosities put the star at ${Rpre.toFixed(0)} R☉ before the outburst and ${Reru.toFixed(0)} R☉ during it.`));
  md = inject(md, 'kepler', figure(fig2, `Figure 2. From Kepler's third law as the Kepler orbits tool uses it (T² = a³ / M in years, AU and solar masses): with the roughly one-year orbit reported for the later Nature paper, the companion circles only ${(aNews / Rpre).toFixed(2)} giant radii out.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
