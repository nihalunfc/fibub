// Figures for src/blog/discoveries/phaethon-geminid-parent-perihelion-1000-k-heating-rates-orbit-versus-spin.md,
// made with the maths of Earth's energy budget (src/lib/sci/earth-energy.ts) and Orbit elements (src/lib/sci/orbitel.ts).
// Run: node scripts/blog-figures/phaethon-geminid-parent-perihelion-1000-k-heating-rates-orbit-versus-spin.mjs
import fs from 'node:fs';
import { budget, SIGMA, S0 } from '../../src/lib/sci/earth-energy.ts';
import { info, propagate } from '../../src/lib/sci/orbitel.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/phaethon-geminid-parent-perihelion-1000-k-heating-rates-orbit-versus-spin.md', import.meta.url);
// From the paper (Suttle et al. 2024, Nat Commun 15, 7178, doi:10.1038/s41467-024-51054-w, CC BY 4.0): perihelion 0.14 AU,
// diameter 5.6 km, geometric albedo about 6 %, rotation 3.604 h, peak about 730-750 °C (about 1000 K), heating and cooling
// rates of the order of 10-25 °C/min, lab rates 2-20 °C/min to 500-750 °C.
// Our inputs: eccentricity 0.89 (rounded JPL Small-Body Database value); albedo 0.06 used as the share reflected (an upper
// bound; the Bond albedo of a dark asteroid is lower, so we also show 0.02); emissivity 1; Sun's GM (IAU 2015).
const q = 0.14, e = 0.89, P = 3.604, AU = 1.495978707e8, MU = 1.32712440018e11;
const S = (r) => S0 / (r * r);
const sub = (A, r) => Math.pow(((1 - A) * S(r)) / SIGMA, 0.25);       // point under the Sun, no heat spread (S/1)
const fast = (A, r) => budget(A, 0, S(r)).Te;                          // evenly heated (S/4), the tool's own formula
const el = { p: q * AU * (1 + e), e, i: 0, raan: 0, argp: 0, nu: 0 };
const I = info(el, MU);
const rAt = (days) => { const x = propagate(el, MU, days * 86400); return info(x, MU).r / AU; };
// Orbit: subsolar temperature against days from perihelion, and its rate of change (K per minute).
const days = Array.from({ length: 121 }, (_, i) => -30 + i * 0.5);
const Torb = days.map((d) => sub(0.06, rAt(d)));
let orbMax = 0; for (let i = 1; i < days.length; i++) orbMax = Math.max(orbMax, Math.abs(Torb[i] - Torb[i - 1]) / (0.5 * 1440));
// Spin: equator point under a perihelion Sun, no thermal inertia: T = Tss cos(h)^(1/4); dT/dt from the 3.604 h turn.
const Tss = sub(0.06, q), w = (2 * Math.PI) / (P * 60);                // rad per minute
const hs = Array.from({ length: 171 }, (_, i) => -85 + i);
const Tspin = (h) => Tss * Math.pow(Math.cos((h * Math.PI) / 180), 0.25);
const rate = (h) => (Tss / 4) * Math.pow(Math.cos((h * Math.PI) / 180), -0.75) * Math.sin((h * Math.PI) / 180) * w; // K/min, + when cooling side
const hFor = (target) => { let lo = 0, hi = 89.9; for (let k = 0; k < 100; k++) { const m = (lo + hi) / 2; if (rate(m) < target) lo = m; else hi = m; } return (lo + hi) / 2; };
const hourOf = (deg) => 12 - deg / 15; // local solar time of the morning side
const res = {
  a: (I.a / AU).toFixed(4), Q: (I.ra / AU).toFixed(3), periodYr: (I.period / (365.25 * 86400)).toFixed(3), vp: I.vp.toFixed(1),
  S: S(q).toFixed(0),
  te1_006: fast(0.06, 1).toFixed(1), te1_002: fast(0.02, 1).toFixed(1),
  fast006: fast(0.06, q).toFixed(0), sub006: sub(0.06, q).toFixed(0), sub002: sub(0.02, q).toFixed(0), sub0: sub(0, q).toFixed(0),
  sub006C: (sub(0.06, q) - 273.15).toFixed(0), sub002C: (sub(0.02, q) - 273.15).toFixed(0),
  r10: rAt(10).toFixed(3), r20: rAt(20).toFixed(3), r30: rAt(30).toFixed(3), T10: sub(0.06, rAt(10)).toFixed(0), T30: sub(0.06, rAt(30)).toFixed(0),
  orbMaxKmin: orbMax.toFixed(3), orbMaxKday: (orbMax * 1440).toFixed(0),
  w: w.toFixed(5), spin45: rate(45).toFixed(1), spin60: rate(60).toFixed(1), spin75: rate(75).toFixed(1),
  h10: hFor(10).toFixed(1), h25: hFor(25).toFixed(1), t10: hourOf(hFor(10)).toFixed(2), t25: hourOf(hFor(25)).toFixed(2),
  minutes10to25: ((hFor(25) - hFor(10)) / 360 * P * 60).toFixed(0),
  ratio: (rate(60) / orbMax).toFixed(0),
};
console.log(JSON.stringify(res, null, 1));

const fig1 = chart({
  title: 'Phaethon at perihelion: about 1000 K, changing by tens of K a day', xLabel: 'Days from perihelion', yLabel: 'Temperature under the Sun (K)',
  series: [
    { name: 'albedo 0.06', kind: 'line', x: days, y: Torb },
    { name: 'albedo 0.02', kind: 'line', x: days, y: days.map((d) => sub(0.02, rAt(d))), colour: 'var(--c-tools)' },
  ],
  xDomain: [-30, 30], yDomain: [400, 1100], yTicks: [400, 600, 800, 1000], yFmt: (t) => String(t), xTicks: [-30, -20, -10, 0, 10, 20, 30],
  desc: `Temperature of the point directly under the Sun on Phaethon, with no heat spread, for 30 days either side of perihelion at 0.14 AU (eccentricity 0.89). It peaks at ${res.sub006} K for albedo 0.06 and ${res.sub002} K for 0.02.`,
  height: 270,
});
const fig2 = chart({
  title: 'The 3.6-hour spin, not the orbit, drives heating of 10 to 25 K a minute', xLabel: 'Local solar time on the equator (hours)', yLabel: 'Temperature (K)',
  series: [{ name: 'no heat stored', kind: 'line', x: hs.map(hourOf), y: hs.map(Tspin), noLegend: true }],
  xDomain: [6, 18], yDomain: [0, 1100], yTicks: [0, 200, 400, 600, 800, 1000], yFmt: (t) => String(t), xTicks: [6, 8, 10, 12, 14, 16, 18],
  bands: [{ x0: hourOf(hFor(25)), x1: hourOf(hFor(10)), text: '10–25 K/min' }],
  desc: `Daytime temperature on Phaethon's equator at perihelion if the surface stores no heat, with the morning stretch where it warms by 10 to 25 kelvin per minute shaded (local times ${res.t25} to ${res.t10} hours).`,
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'orbit', figure(fig1, `Figure 1. Temperature of the point directly under the Sun on Phaethon through its perihelion passage: the distance from the Sun from fibub's Orbit elements maths (Kepler's equation, q 0.14 AU, e 0.89) and the temperature from the Stefan–Boltzmann balance in the Earth's energy budget maths, for albedo 0.06 and 0.02. A recomputation, not a thermophysical model.`));
  md = inject(md, 'spin', figure(fig2, `Figure 2. The day on Phaethon's equator at perihelion if the surface stores no heat (our simplest assumption): temperature follows the Sun's height, T = T_sub × cos(h)^¼, as the asteroid turns every 3.604 hours. The shaded morning stretch warms at 10 to 25 K per minute, the rates the paper uses; the afternoon cools at the same rates. Real regolith stores some heat, which smooths the dawn and dusk ends.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
