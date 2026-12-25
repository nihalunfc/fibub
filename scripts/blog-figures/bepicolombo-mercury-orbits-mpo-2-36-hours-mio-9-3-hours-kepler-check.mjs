// Figures for src/blog/discoveries/bepicolombo-mercury-orbits-mpo-2-36-hours-mio-9-3-hours-kepler-check.md,
// made with the maths of Orbit elements (src/lib/sci/orbitel.ts) and Kepler orbits' "Solve my numbers"
// (src/lib/learn/phys-a.ts, Mercury added with this article).
// Run: node scripts/blog-figures/bepicolombo-mercury-orbits-mpo-2-36-hours-mio-9-3-hours-kepler-check.mjs
import { info, pFromQ, propagate } from '../../src/lib/sci/orbitel.ts';
import { KEPLER, BODIES } from '../../src/lib/learn/phys-a.ts';
import { S0 } from '../../src/lib/sci/earth-energy.ts';
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bepicolombo-mercury-orbits-mpo-2-36-hours-mio-9-3-hours-kepler-check.md', import.meta.url);
// From the paper (Benkhoff et al. 2021, Space Sci Rev 217, 90, doi:10.1007/s11214-021-00861-4, CC BY 4.0):
// MPO 480 × 1,500 km and Mio 590 × 11,640 km (Fig. 3 caption, read as altitudes); polar orbits; solar flux about
// 6,290 W/m² at aphelion and 14,500 W/m² at perihelion; Mercury 0.308 to 0.467 AU.
// Not from the paper: Mercury GM 22,031.868551 km³/s² (JPL DE440) and mean radius 2,439.4 km (IAU WGCCRE 2015);
// the 58 h planned and 75 h actual capture orbits are from ESA's arrival updates (21 Nov 2026).
const GM = BODIES.find((b) => b[0] === 'Mercury')[1] / 1e9, R = 2439.4;
const orb = (hp, ha) => { const rp = R + hp, ra = R + ha, e = (ra - rp) / (ra + rp); return { e, el: { p: pFromQ(rp, e), e, i: 90, raan: 0, argp: 0, nu: 0 } }; };
const MPO = orb(480, 1500), MIO = orb(590, 11640);
const iM = info(MPO.el, GM), iO = info(MIO.el, GM);
const solveT = KEPLER.probs.find((p) => p.id === 'T').solve, solveA = KEPLER.probs.find((p) => p.id === 'a').solve, mi = BODIES.findIndex((b) => b[0] === 'Mercury');
const capA = (h) => Math.cbrt((GM * (h * 3600) ** 2) / (4 * Math.PI ** 2));
const res = {
  GM, R,
  mpo: { e: MPO.e.toFixed(4), a: iM.a.toFixed(1), Th: (iM.period / 3600).toFixed(3), vp: iM.vp.toFixed(3), va: iM.va.toFixed(3) },
  mio: { e: MIO.e.toFixed(4), a: iO.a.toFixed(1), Th: (iO.period / 3600).toFixed(3), vp: iO.vp.toFixed(3), va: iO.va.toFixed(3) },
  ratio: (iO.period / iM.period).toFixed(3),
  solver: [solveT({ body: mi, a: iM.a * 1e3 }).ans, solveT({ body: mi, a: iO.a * 1e3 }).ans, solveA({ body: mi, T: 58 * 3600 }).ans, solveA({ body: mi, T: 75 * 3600 }).ans],
  cap58: capA(58).toFixed(0), cap75: capA(75).toFixed(0), capRatio: (capA(75) / capA(58)).toFixed(4), cap58R: (capA(58) / R).toFixed(1), cap75R: (capA(75) / R).toFixed(1),
  vcircSurf: Math.sqrt(GM / R).toFixed(3), vesc: Math.sqrt(2 * GM / R).toFixed(3),
  S: { peri1361: (S0 / 0.307499 ** 2).toFixed(0), aph1361: (S0 / 0.466697 ** 2).toFixed(0), S0peri: (14500 * 0.307499 ** 2).toFixed(0), S0aph: (6290 * 0.466697 ** 2).toFixed(0), ratio: ((0.466697 / 0.307499) ** 2).toFixed(3), paperRatio: (14500 / 6290).toFixed(3) },
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: both orbits to scale in their (polar) plane, Mercury as a circle. Periapsis on the +x axis.
const ell = (o, n = 361) => { const x = [], y = []; for (let k = 0; k < n; k++) { const nu = (2 * Math.PI * k) / (n - 1), r = o.el.p / (1 + o.e * Math.cos(nu)); x.push(r * Math.cos(nu)); y.push(r * Math.sin(nu)); } return { x, y }; };
const circ = (() => { const x = [], y = []; for (let k = 0; k <= 180; k++) { const t = (2 * Math.PI * k) / 180; x.push(R * Math.cos(t)); y.push(R * Math.sin(t)); } return { x, y }; })();
const eM = ell(MPO), eO = ell(MIO);
const fig1 = chart({
  title: 'The two BepiColombo orbits around Mercury, to scale', xLabel: 'Distance along the long axis (thousand km)', yLabel: 'Thousand km',
  series: [
    { name: 'Mio 590 × 11,640 km', kind: 'line', x: eO.x.map((v) => v / 1e3), y: eO.y.map((v) => v / 1e3) },
    { name: 'MPO 480 × 1,500 km', kind: 'line', x: eM.x.map((v) => v / 1e3), y: eM.y.map((v) => v / 1e3), colour: 'var(--c-tools)' },
    { name: 'Mercury (radius 2,439 km)', kind: 'line', x: circ.x.map((v) => v / 1e3), y: circ.y.map((v) => v / 1e3), colour: 'var(--ink)' },
  ],
  xDomain: [-15, 5], yDomain: [-7, 7], xTicks: [-14, -12, -10, -8, -6, -4, -2, 0, 2, 4], yTicks: [-6, -4, -2, 0, 2, 4, 6],
  desc: `Mio's orbit reaches ${(iO.ra / 1e3).toFixed(1)} thousand km from Mercury's centre; MPO's stays within ${(iM.ra / 1e3).toFixed(1)} thousand km. Both pass closest on the same side in this sketch.`,
  height: 300,
});
// Figure 2: altitude against time over one Mio orbit, from the propagated elements.
const ts = Array.from({ length: 481 }, (_, k) => (k / 480) * iO.period);
const alt = (o, t) => { const el = propagate(o.el, GM, t); return el.p / (1 + o.e * Math.cos((el.nu * Math.PI) / 180)) - R; };
const fig2 = chart({
  title: `MPO laps Mercury ${(+res.ratio).toFixed(1)} times for each Mio orbit`, xLabel: 'Hours after both pass their closest point', yLabel: 'Height above the surface (km)',
  series: [
    { name: 'Mio', kind: 'line', x: ts.map((t) => t / 3600), y: ts.map((t) => alt(MIO, t)) },
    { name: 'MPO', kind: 'line', x: ts.map((t) => t / 3600), y: ts.map((t) => alt(MPO, t)), colour: 'var(--c-tools)' },
  ],
  xDomain: [0, iO.period / 3600], yDomain: [0, 12000], xTicks: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], yTicks: [0, 2000, 4000, 6000, 8000, 10000, 12000], yFmt: String,
  desc: `Height above Mercury over one ${res.mio.Th}-hour Mio orbit: Mio climbs to 11,640 km and back while MPO goes round about four times between 480 and 1,500 km.`,
  height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'orbits', figure(fig1, `Figure 1. MPO (inner) and Mio (outer) orbits drawn to scale from the paper's altitudes, with Mercury's mean radius of 2,439.4 km, using the conic maths of fibub's Orbit elements tool. Both orbits are polar, so this is the view from above Mercury's equator, looking along the orbit's axis. The two orbits' closest points are drawn on the same side for comparison; in flight their orientations differ.`));
md = inject(md, 'heights', figure(fig2, `Figure 2. Height above Mercury against time for one Mio orbit (${res.mio.Th} h), propagated with Kepler's equation in fibub's Orbit elements maths, starting with both spacecraft at their closest point. A two-body sketch: Mercury's uneven gravity and the Sun's pull slowly change the real orbits.`));
fs.writeFileSync(ART, md);
