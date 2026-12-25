// Figures and numbers for src/blog/discoveries/planet-x2-earth-mass-planet-beyond-neptune-orbit-brightness-and-kozai-checked.md,
// made with the maths of the Orbit elements tool (src/lib/sci/orbitel.ts: info, meanToAnomaly, anomalyToNu),
// the Magnitude converter (src/lib/sci/photometry.ts: toJy, fromJy, BANDS) and the Three-body problem tool
// (src/lib/sci/three-body.ts: kozaiTimescaleYears, kozaiEmaxCircular, kozaiCritical, hillRadius). Run:
//   node scripts/blog-figures/planet-x2-earth-mass-planet-beyond-neptune-orbit-brightness-and-kozai-checked.mjs
import fs from 'node:fs';
import { info, meanToAnomaly, anomalyToNu, pFromQ } from '../../src/lib/sci/orbitel.ts';
import { BODIES } from '../../src/lib/sci/orbit.ts';
import { toJy, fromJy, BANDS } from '../../src/lib/sci/photometry.ts';
import { kozaiTimescaleYears, kozaiEmaxCircular, kozaiCritical, hillRadius } from '../../src/lib/sci/three-body.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/planet-x2-earth-mass-planet-beyond-neptune-orbit-brightness-and-kozai-checked.md', import.meta.url);

// From the paper: Lykawka, Bernardinelli and Horner (2026), MNRAS 553(3), stag2033, doi:10.1093/mnras/stag2033 (CC BY 4.0).
// Planet X2: 1-2 Earth masses, a 250-500 au (best 350-500), perihelion q >= 200 au (one set 250 au), i 1-30 deg.
// Kuiper belt 38-50 au; 4.5 Gyr N-body runs; observed extreme TNOs 11 of 819 with a > 50 au (AstDyS, April 2026).
// Our assumptions (not the paper's): radius from R = M^0.27 (rocky-icy scaling, 1.5 Earth masses -> 1.12 R_E);
// geometric albedo 0.44 (Neptune's) or 0.10 (dark); Neptune's absolute magnitude H = -7.00 with radius 24,622 km
// and albedo 0.442 as the yardstick; seen at opposition (Earth-planet distance r - 1 au).
const AU = 149597870.7, sun = BODIES.find((b) => b.id === 'sun'), MU = sun.mu, YR = 365.25 * 86400;
const R = {};
const orb = (a, q) => { const e = 1 - q / a; const el = { p: pFromQ(q * AU, e), e, i: 0, raan: 0, argp: 0, nu: 0 }; const f = info(el, MU); return { e, T: f.period / YR, Q: f.ra / AU, vp: f.vp, va: f.va, el }; };
for (const [a, q] of [[250, 200], [350, 200], [500, 200], [500, 250]]) R[`a${a}q${q}`] = orb(a, q);
for (const k in R) { delete R[k].el; }
// Distance from the Sun over one orbit (time from perihelion).
const track = (a, q, n = 400) => { const e = 1 - q / a, t = [], r = []; const P = Math.sqrt(a ** 3); for (let k = 0; k <= n; k++) { const M = 2 * Math.PI * k / n; const E = meanToAnomaly(M, e); t.push(P * k / n); r.push(a * (1 - e * Math.cos(E))); } return { t, r, P }; };
// Brightness: V = H + 5 log10(r * Delta) at opposition; H scaled from Neptune by radius and albedo.
const RN = 24622, HN = -7.0, PN = 0.442, RE = 6371;
const radius = (m) => RE * m ** 0.27;
const H = (m, p) => HN - 5 * Math.log10(radius(m) / RN) - 2.5 * Math.log10(p / PN);
const V = (r, m, p) => H(m, p) + 5 * Math.log10(r * (r - 1));
R.radius15 = radius(1.5); R.radius1 = radius(1); R.radius2 = radius(2);
R.H15bright = H(1.5, 0.44); R.H15dark = H(1.5, 0.1);
for (const r of [200, 350, 500, 800]) { R[`V${r}`] = V(r, 1.5, 0.44); R[`V${r}dark`] = V(r, 1.5, 0.1); }
// Check the magnitude step with the Magnitude converter's Vega V band: flux in Jy at perihelion and aphelion (a 500, q 200).
const bandV = BANDS.find((b) => b.id === 'V');
R.jyPeri = toJy(R.V200, 'vega', bandV.lam, bandV.vegaJy); R.jyAph = toJy(R.V800, 'vega', bandV.lam, bandV.vegaJy);
R.fluxRatio = R.jyPeri / R.jyAph; R.r4ratio = (800 * 799) ** 2 / (200 * 199) ** 2;
R.back = fromJy(R.jyAph, bandV.lam, bandV.vegaJy);
// Fraction of the orbit (by time) fainter than a survey limit.
const LSST = 24.5, PS = 21.5;
const frac = (a, q, lim, p) => { const tr = track(a, q, 4000); let n = 0; for (const r of tr.r) if (V(r, 1.5, p) > lim) n++; return n / tr.r.length; };
R.fracFainter = {};
for (const [a, q] of [[350, 200], [500, 200]]) for (const p of [0.44, 0.1]) { R.fracFainter[`a${a}p${p}`] = { ps: frac(a, q, PS, p), lsst: frac(a, q, LSST, p) }; }
// Kozai-Lidov timescale for a TNO (inner orbit around the Sun) driven by Planet X2 (outer), a_out 500, e_out 0.6.
const ME = 3.003489e-6; // Earth mass in solar masses
const tK = (ain, m, aout = 500, eout = 0.6) => kozaiTimescaleYears({ ma: 1, mb: 0, mc: m * ME, ain, aout, ein: 0, eout, incl: 60, omega: 0 });
R.tK = { a50m2: tK(50, 2), a100m2: tK(100, 2), a150m2: tK(150, 2), a100m1: tK(100, 1), a100m2a350: tK(100, 2, 350, 1 - 200 / 350) };
R.kozaiCritical = kozaiCritical; R.emax60 = kozaiEmaxCircular(60); R.emax45 = kozaiEmaxCircular(45);
// Hill radius at perihelion (200 au), 1.5 Earth masses.
R.hill = hillRadius(200, 0, 1.5 * ME, 1);
R.extremeObs = 11 / 819;

// Figure 1: V magnitude over one orbit (a = 350 and 500 au, q = 200 au), 1.5 Earth masses, albedo 0.44.
const t1 = track(350, 200), t2 = track(500, 200);
const f1 = figure(chart({
  title: 'How bright Planet X2 would be over one orbit (1.5 Earth masses)', xLabel: 'Years after perihelion', yLabel: 'V magnitude (fainter up)',
  series: [
    { name: 'a = 350 au, q = 200 au', colour: 'var(--c-blog)', x: t1.t, y: t1.r.map((r) => -V(r, 1.5, 0.44)) },
    { name: 'a = 500 au, q = 200 au', colour: 'var(--c-tools)', x: t2.t, y: t2.r.map((r) => -V(r, 1.5, 0.44)) },
  ],
  hlines: [{ y: -LSST, text: 'Rubin single visit, about 24.5' }, { y: -PS, text: 'older sky surveys, about 21.5' }],
  xDomain: [0, 11200], yDomain: [-25.5, -18], yFmt: (v) => String(Math.round(-v)), xTicks: [0, 2000, 4000, 6000, 8000, 10000], xFmt: (v) => v.toLocaleString('en'),
  desc: `V from ${R.V200.toFixed(1)} at perihelion to ${R.V800.toFixed(1)} at 800 au.`,
}), `Figure 1. Brightness at opposition over one orbit, from Kepler's equation in the Orbit elements tool and the reflected-light scaling checked on the Magnitude converter. Our assumptions: 1.5 Earth masses, radius ${Math.round(R.radius15).toLocaleString('en')} km, albedo 0.44. Near perihelion (200 au) it would be V ≈ ${R.V200.toFixed(1)}, bright enough for past surveys; at 800 au it fades to ${R.V800.toFixed(1)}. A dark surface (albedo 0.10) adds ${(R.H15dark - R.H15bright).toFixed(1)} magnitudes. Both orbits spend most of their time far out, which is where it would most likely be now.`);

// Figure 2: Kozai-Lidov timescale against the TNO's semi-major axis, for 1 and 2 Earth masses, PX2 at a 500, e 0.6.
const ains = [], k1 = [], k2 = [];
for (let a = 40; a <= 200; a += 4) { ains.push(a); k1.push(Math.log10(tK(a, 1))); k2.push(Math.log10(tK(a, 2))); }
const f2 = figure(chart({
  title: 'Time for Planet X2 to tilt a distant TNO (Kozai-Lidov timescale)', xLabel: 'TNO semi-major axis (au)', yLabel: 'Timescale (years)',
  series: [
    { name: '1 Earth mass', colour: 'var(--c-blog)', x: ains, y: k1 },
    { name: '2 Earth masses', colour: 'var(--c-tools)', x: ains, y: k2 },
  ],
  hlines: [{ y: Math.log10(4.5e9), text: 'age of the Solar System, 4.5 Gyr' }],
  xDomain: [40, 200], yDomain: [8, 11], yFmt: (v) => `10^${v}`.replace('10^8', '10⁸').replace('10^9', '10⁹').replace('10^10', '10¹⁰').replace('10^11', '10¹¹'),
  yTicks: [8, 9, 10, 11],
  desc: `For a TNO at 100 au the timescale is ${(R.tK.a100m2 / 1e9).toFixed(1)} Gyr with 2 Earth masses.`,
}), `Figure 2. The Three-body problem tool's Kozai-Lidov timescale (quadrupole, test particle) for a TNO on a near-circular orbit tilted more than ${kozaiCritical.toFixed(1)}° to Planet X2's plane, with Planet X2 at a = 500 au and e = 0.6. With 2 Earth masses a TNO at 100 au needs ${(R.tK.a100m2 / 1e9).toFixed(1)} billion years per cycle, one with 1 Earth mass twice as long: only the heavier planet has time to tilt many TNOs over 4.5 billion years, in line with the paper's finding that more than 1 Earth mass is needed. This is our illustration; the paper uses full N-body runs.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'brightness', f1); md = inject(md, 'kozai', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
