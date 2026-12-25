// Figures for src/blog/discoveries/s301-fastest-star-milky-way-black-hole-spin-precession-checked.md, made with the
// maths of the Kerr orbits tool (src/lib/sci/kerr-orbits.ts: constantsFor(), describe(), frameDragging()).
// Run: node scripts/blog-figures/s301-fastest-star-milky-way-black-hole-spin-precession-checked.mjs
import fs from 'node:fs';
import * as K from '../../src/lib/sci/kerr-orbits.ts';
import { bound } from '../../src/lib/sci/phgr.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/s301-fastest-star-milky-way-black-hole-spin-precession-checked.md', import.meta.url);
const D = 180 / Math.PI, CKMS = 299792.458, YR = 365.25 * 86400;
// GRAVITY+ Collaboration (2026), Nature 657, 359: 83.0 mas, two orientation solutions, 4.297e6 suns at 8277 pc.
const MS = 4.297e6, R0 = 8277, A_MAS = 83.0, SOL = [{ n: 1, e: 0.9832 }, { n: 2, e: 0.9824 }];
const M_AU = (MS * 1476.6250385) / 1.495978707e11, M_S = MS * 4.925490947e-6;
const aM = (A_MAS / 1000) * R0 / M_AU; // 1 arcsec at 1 pc = 1 au

/** Advance per orbit in degrees for a flat orbit (inc 0 or 180), as the tool's headline gives it. */
const adv = (e, spin, inc = 0) => { const o = K.describe(K.constantsFor(spin, aM * (1 - e), aM * (1 + e), inc)); return (2 * Math.PI * (Math.abs(o.Oph) / o.Or - 1)) * D; };
const weak = (e) => ((6 * Math.PI) / (aM * (1 - e * e))) * D;

const out = { aM, aAu: aM * M_AU, solutions: SOL.map(({ e }) => {
  const rp = aM * (1 - e), ra = aM * (1 + e), o0 = K.describe(K.constantsFor(0, rp, ra, 0)), f = 1 - 2 / rp, E = o0.c.E, P = (o0.Tr * M_S) / YR;
  const s0 = adv(e, 0), pro = adv(e, 0.998), ret = adv(e, 0.998, 180), pol = K.describe(K.constantsFor(0.998, rp, ra, 90)), w = weak(e), p = aM * (1 - e * e);
  return { e, rp, ra, rpRs: rp / 2, rpAu: rp * M_AU, P, phgr: bound(rp, ra).precession * D, s0, weak: w, excess: s0 - w, pro, ret, spinPro: s0 - pro, spinRet: ret - s0,
    mimic: (s0 - w) / ((s0 - pro) / 0.998), lt1PN: ((8 * Math.PI) / p ** 1.5) * D, nodalPolar: pol.nodal * D, nodalFormula: ((4 * Math.PI) / p ** 1.5) * D,
    turnWeakYr: (360 / w) * P, turnExactYr: (360 / s0) * P, nodeTurnYr: (360 / (pol.nodal * D / 0.998)) * P,
    vKms: CKMS * Math.sqrt(1 - f / (E * E)), vC: Math.sqrt(1 - f / (E * E)), redshiftKms: CKMS * (E / f - 1), redshiftPct: 100 * (E / f - 1),
    dE: [adv(e - 0.001, 0), adv(e + 0.001, 0)], skyMuas: ((s0 - pro) / 0.998 / D) * A_MAS * (1 + e) * 1000, skySchwMas: (s0 / D) * A_MAS * (1 + e),
    drag: K.frameDragging(0.998, rp) };
}), nextPericentre: 2023.126 + 8.68 };
{ // S2 for scale: 24,100 M and e 0.8844 (Piran et al. 2026, A&A 715, A316, Table 3)
  const a = 24100, e = 0.8844, rp = a * (1 - e), o = K.describe(K.constantsFor(0, rp, a * (1 + e), 0)), pro = K.describe(K.constantsFor(0.998, rp, a * (1 + e), 0));
  const s = (x) => 2 * Math.PI * (Math.abs(x.Oph) / x.Or - 1) * D;
  out.S2 = { rp, adv: s(o), arcmin: s(o) * 60, spin: s(o) - s(pro), redshiftKms: CKMS * (o.c.E / (1 - 2 / rp) - 1) };
}
console.log(JSON.stringify(out, (k, v) => (typeof v === 'number' ? +v.toPrecision(6) : v), 1));

// Figure 1: advance per orbit against spin, both directions
const sp = Array.from({ length: 21 }, (_, i) => +(i * 0.0499).toFixed(4)), e1 = SOL[0].e;
const fig1 = chart({
  title: 'What the spin does to S301’s turn per orbit', xLabel: 'Black hole spin a/M', yLabel: 'Advance per orbit (degrees)',
  series: [
    { name: 'against the spin', x: sp, y: sp.map((s) => +adv(e1, s, 180).toFixed(4)) },
    { name: 'with the spin', x: sp, y: sp.map((s) => +adv(e1, s, 0).toFixed(4)) },
  ],
  xDomain: [0, 1], yDomain: [1.88, 2.16],
  hlines: [{ y: adv(e1, 0), text: '' }, { y: weak(e1), text: '' }],
  desc: 'The advance per orbit of S301 from exact Kerr geodesics. Without spin it is 2.019 degrees. It falls to 1.904 degrees for an orbit going with a nearly maximal spin and rises to 2.138 degrees against it. The textbook formula without spin gives 2.001 degrees.',
  height: 300,
});
// Figure 2: advance against eccentricity with the measured range
const es = Array.from({ length: 25 }, (_, i) => +(0.981 + i * 0.000175).toFixed(6));
const fig2 = chart({
  title: 'Eccentricity error against the spin signal', xLabel: 'Eccentricity', yLabel: 'Advance per orbit (degrees)',
  series: [
    { name: 'against full spin', x: es, y: es.map((e) => +adv(e, 0.998, 180).toFixed(4)) },
    { name: 'no spin', x: es, y: es.map((e) => +adv(e, 0).toFixed(4)) },
    { name: 'with full spin', x: es, y: es.map((e) => +adv(e, 0.998, 0).toFixed(4)) },
  ],
  xDomain: [0.981, 0.9852], xTicks: [0.981, 0.982, 0.983, 0.984, 0.985], bands: [{ x0: 0.9822, x1: 0.9842, text: 'measured ± 0.0010' }],
  desc: 'Advance per orbit against eccentricity for no spin and for a nearly maximal spin with and against the orbit. Across the measured eccentricity range the no-spin curve moves by as much as the spin moves it.',
  height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'spin', figure(fig1, 'Figure 1. S301’s pericentre advance per orbit from the Kerr orbits tool’s maths, against the spin of the black hole, for an orbit flat to the hole’s equator. The upper dashed line is the exact value with no spin; the lower one is the textbook formula.'));
  md = inject(md, 'ecc', figure(fig2, 'Figure 2. The same advance against the orbit’s eccentricity. The shaded band is the published value for the first solution, 0.9832 ± 0.0010. Moving across half of it changes the advance about as much as a full spin does.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
