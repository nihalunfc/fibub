// Figures for src/blog/discoveries/welopoai-triple-star-white-dwarf-kepler-third-law-1-037-solar-masses.md, made with the
// maths of the Two-body orbit tool (src/lib/sci/phtwobody.ts) and the Radial velocity tool (src/lib/sci/rvfit.ts, rvmass.ts).
// Run: node scripts/blog-figures/welopoai-triple-star-white-dwarf-kepler-third-law-1-037-solar-masses.mjs
import fs from 'node:fs';
import { system, positionsAt, integrate } from '../../src/lib/sci/phtwobody.ts';
import { rv, binary } from '../../src/lib/sci/rvfit.ts';
import { semiAmplitude, minMass, M_SUN } from '../../src/lib/sci/rvmass.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/welopoai-triple-star-white-dwarf-kepler-third-law-1-037-solar-masses.md', import.meta.url);
// From the paper (Artigau et al. 2026, A&A 715, A321, doi:10.1051/0004-6361/202661214, CC BY 4.0), Table 2 and Table B.1:
const P = 3590, a = 4.644, e = 0.1898, K = 8441.4, w = 5.6615, inc = 81.2, mAa = 0.4189, mAb = 0.6180, plxB = 118.155, sOut = 123.9;
// The Two-body orbit tool's "Star scale" units: masses in M☉, AU, km/s, days, with GM☉ = 1.32712440018e20 m³/s².
const GM = 1.32712440018e20, AU = 1.495978707e11, DAY = 86400, YR = 365.25;

// 1. Kepler's third law, total mass from a and P (a in AU, P in years).
const Mkep = a ** 3 / (P / YR) ** 2;
// 2. Two-body simulation: put Ab at periastron a(1 − e) from Aa, moving sideways at the periastron speed for the paper's masses and a.
const mu = GM * (mAa + mAb), rp = a * (1 - e) * AU, vp = Math.sqrt((mu * (1 + e)) / rp);
const b1 = { m: mAa, p: [0, 0], v: [0, 0] }, b2 = { m: mAb, p: [a * (1 - e), 0], v: [0, vp / 1000] };
const toSI = (b) => ({ m: b.m, p: [b.p[0] * AU, b.p[1] * AU], v: [b.v[0] * 1000, b.v[1] * 1000] });
const s = system(toSI(b1), toSI(b2), GM), el = s.el;
const n = integrate(toSI(b1), toSI(b2), el.T, 4000, GM);
// 3. The M dwarf's velocity semi-amplitude predicted from the masses and inclination (Radial velocity tool maths).
const Kpred = semiAmplitude(mAb * M_SUN, mAa, P, e, inc);
const bin = binary(K / 1000, P, e), mm = minMass(K, mAa, P, e);
const aAa = (a * mAb) / (mAa + mAb), aAb = (a * mAa) / (mAa + mAb);
const asiniAU = (bin.asini * 1000) / AU;
// 4. Distance from the Gaia parallax, and the angular size of the inner orbit.
const d = 1000 / plxB, ang = a / d;
// 5. Our assumption: the outer white dwarf B has 0.6 M☉ and the projected 123.9 AU is the semi-major axis.
const Pout = Math.sqrt(sOut ** 3 / (mAa + mAb + 0.6));
const res = {
  Mkep: Mkep.toFixed(4), Pyr: (P / YR).toFixed(3),
  sim: { a: (el.a / AU).toFixed(4), e: el.e.toFixed(4), Tdays: (el.T / DAY).toFixed(1), rp: (el.rp / AU).toFixed(3), ra: (el.ra / AU).toFixed(3), vpKms: (vp / 1000).toFixed(4), vaKms: ((vp * (1 - e)) / (1 + e) / 1000).toFixed(3), dE: n.dE.toExponential(1), dL: n.dL.toExponential(1) },
  Kpred: Kpred.toFixed(1), Kdiff: (((Kpred - K) / K) * 100).toFixed(2), p2p: ((2 * K) / 1000).toFixed(2),
  fm: bin.fm.toFixed(4), asiniAU: asiniAU.toFixed(4), aAaSini: (aAa * Math.sin((inc * Math.PI) / 180)).toFixed(4), mmin: (mm.m / M_SUN).toFixed(4),
  aAa: aAa.toFixed(3), aAb: aAb.toFixed(3), d: d.toFixed(3), angArcsec: ang.toFixed(3), Pout: Pout.toFixed(0),
  vAaMax: ((vp * mAb) / (mAa + mAb) / 1000).toFixed(3),
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: the M dwarf's radial velocity over one orbit, from the paper's K, e and ω (phase from periastron).
const ph = Array.from({ length: 401 }, (_, i) => i / 400);
const o = { P, K: K / 1000, e, w, tp: 0, gamma: 0 };
const fig1 = chart({
  title: 'Welopō‘ai Aa: 9.83 years of wobble from an unseen white dwarf', xLabel: 'Orbital phase (0 = closest approach)', yLabel: 'Radial velocity (km/s)',
  series: [{ name: 'Aa', kind: 'line', x: ph, y: ph.map((f) => rv(f * P, o)), noLegend: true }],
  xDomain: [0, 1], yDomain: [-10, 10], yTicks: [-10, -5, 0, 5, 10], hlines: [{ y: 0, text: 'centre-of-mass velocity' }],
  desc: `Radial velocity of the M dwarf Welopō‘ai Aa over one 3,590-day orbit, from the paper's K of 8.44 km/s, e of 0.19 and periastron angle. Peak to peak ${res.p2p} km/s.`,
  height: 260,
});
// Figure 2: both stars round their centre of mass over one period, from the Two-body orbit tool's exact Kepler solution.
const pts = Array.from({ length: 241 }, (_, i) => positionsAt(toSI(b1), toSI(b2), (el.T * i) / 240, GM));
const fig2 = chart({
  title: 'The M dwarf and the heavier white dwarf round their centre of mass', xLabel: 'AU (orbit seen face-on)', yLabel: 'AU',
  series: [
    { name: 'M dwarf Aa (0.419 M☉)', kind: 'line', x: pts.map((p) => p.p1[0] / AU), y: pts.map((p) => p.p1[1] / AU) },
    { name: 'White dwarf Ab (0.618 M☉)', kind: 'line', x: pts.map((p) => p.p2[0] / AU), y: pts.map((p) => p.p2[1] / AU), colour: 'var(--c-tools)' },
    { name: 'centre of mass', kind: 'dots', x: [0], y: [0], colour: 'var(--ink)', noLegend: true },
  ],
  xDomain: [-3.6, 3.6], yDomain: [-3, 3], xTicks: [-3, -2, -1, 0, 1, 2, 3], yTicks: [-3, -2, -1, 0, 1, 2, 3],
  desc: `Orbits of Welopō‘ai Aa and Ab around their centre of mass over one period, from the paper's masses, 4.644 AU and e 0.1898. The M dwarf, the lighter star, moves on the larger ellipse (semi-major axis ${res.aAa} AU) and the white dwarf on the smaller (${res.aAb} AU).`,
  height: 485,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'rv', figure(fig1, `Figure 1. The radial velocity of the M dwarf over one orbit, drawn by the Radial velocity tool's Keplerian model from the paper's fitted K = 8,441.4 m/s, e = 0.1898 and ω = 5.6615 rad. The swing is ${res.p2p} km/s peak to peak. This is the paper's fitted curve redrawn, not the 103 measurements themselves.`));
  md = inject(md, 'orbit', figure(fig2, `Figure 2. Both stars around their centre of mass for one 3,590-day orbit, from the exact Kepler solution in the Two-body orbit tool, started with the paper's masses at closest approach. The heavier white dwarf moves on the smaller ellipse. Seen face-on; from Earth the orbit is tilted 81.2°, almost edge-on.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
