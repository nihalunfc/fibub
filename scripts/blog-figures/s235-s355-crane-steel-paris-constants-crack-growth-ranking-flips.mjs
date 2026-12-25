// Figures for src/blog/discoveries/s235-s355-crane-steel-paris-constants-crack-growth-ranking-flips.md,
// made with the maths of the Fracture toughness calculator (src/lib/sci/fracture.ts: geometryFactor,
// stressIntensity, parisLife, parisClosed, planeStrainSize, plasticZone).
// Run: node scripts/blog-figures/s235-s355-crane-steel-paris-constants-crack-growth-ranking-flips.mjs
import fs from 'node:fs';
import { geometryFactor, stressIntensity, parisLife, parisClosed, planeStrainSize, plasticZone } from '../../src/lib/sci/fracture.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/s235-s355-crane-steel-paris-constants-crack-growth-ranking-flips.md', import.meta.url);

// Inputs from the paper: Seitl, Pokorny, Miarka, Klusak, Kala and Kunz (2020), MATEC Web of Conferences 310,
// 00034, doi:10.1051/matecconf/202031000034 (CC BY 4.0). Paris constants from its Table 3 (C quoted for
// da/dN in MILLIMETRES per cycle, with delta-K in MPa root-metre); yield strengths from its Table 2.
// Dividing C by 1000 converts it to the metres per cycle the tool's lib uses.
const STEEL = [
  { id: 'S235 J2', Cmm: 2.0e-9, m: 3.26, r2: 0.91, sy: 276.87, su: 423.86 },
  { id: 'S355 J2', Cmm: 1.0e-8, m: 2.71, r2: 0.99, sy: 381.94, su: 554.41 },
  { id: 'Old crane way', Cmm: 5.0e-10, m: 3.59, r2: 0.90, sy: 271.2, su: 439.28 },
];
for (const s of STEEL) s.C = s.Cmm / 1000;

// OUR assumption for the worked plate: a single edge crack in a 100 mm wide plate, grown from 2 mm to 25 mm,
// loaded at the paper's own test stress ratio R = 0.1. The paper tested compact-tension specimens; the plate
// is only a vehicle for comparing the three published Paris laws with one geometry.
const W = 0.1, A0 = 0.002, AF = 0.025, GEO = 'edge-finite';

const rate = (s, dK) => s.Cmm * dK ** s.m;                     // mm/cycle, exactly as the paper quotes it
const crossover = (a, b) => 10 ** (-(Math.log10(a.Cmm) - Math.log10(b.Cmm)) / (a.m - b.m));
const life = (s, ds) => parisLife(GEO, { a0: A0, af: AF, dSigma: ds, C: s.C, m: s.m, W }).N;

const cross = {
  ab: crossover(STEEL[0], STEEL[1]),
  bc: crossover(STEEL[1], STEEL[2]),
  ac: crossover(STEEL[0], STEEL[2]),
};

// Figure 1: the three Paris lines on log-log axes, with the two crossings inside the usual test window.
const lk = [];
for (let x = Math.log10(6); x <= Math.log10(60) + 1e-9; x += (Math.log10(60) - Math.log10(6)) / 80) lk.push(x);
const fig1 = chart({
  title: 'Three published Paris laws, and where they cross',
  xLabel: 'Stress intensity range ΔK (MPa√m)', yLabel: 'da/dN (mm per cycle)',
  series: STEEL.map((s) => ({ name: s.id, kind: 'line', x: lk, y: lk.map((x) => Math.log10(rate(s, 10 ** x))) })),
  xDomain: [Math.log10(6), Math.log10(60)], yDomain: [-6.5, -2.6],
  xTicks: [6, 8, 10, 15, 20, 30, 40, 60].map(Math.log10), xFmt: (v) => String(Math.round(10 ** v)),
  yTicks: [-6, -5, -4, -3], yFmt: (v) => `1e${Math.round(v)}`,
  vlines: [
    { x: Math.log10(cross.ab), text: `${cross.ab.toFixed(1)}`, left: true },
    { x: Math.log10(cross.bc), text: `${cross.bc.toFixed(1)}`, dy: 14 },
  ],
  desc: `Fatigue crack growth rate against stress intensity range on log-log axes for the paper's three fitted Paris laws. The S235 and S355 lines cross at ${cross.ab.toFixed(1)} MPa root-metre and the S355 and crane-steel lines at ${cross.bc.toFixed(1)}.`,
  height: 290,
});

// Figure 2: the tool's own crack-size-against-cycles curves for the worked plate at one stress range.
const DS = 90;
const curves = STEEL.map((s) => parisLife(GEO, { a0: A0, af: AF, dSigma: DS, C: s.C, m: s.m, W }, 400));
const thin = (c) => { const k = Math.max(1, Math.floor(c.curve.a.length / 110)); const x = [], y = []; for (let i = 0; i < c.curve.a.length; i += k) { x.push(c.curve.N[i] / 1e6); y.push(c.curve.a[i] * 1000); } x.push(c.curve.N.at(-1) / 1e6); y.push(c.curve.a.at(-1) * 1000); return { x, y }; };
const fig2 = chart({
  title: `Crack growth in a 100 mm plate, Δσ = ${DS} MPa`,
  xLabel: 'Cycles (millions)', yLabel: 'Crack depth a (mm)',
  series: STEEL.map((s, i) => ({ name: s.id, kind: 'line', ...thin(curves[i]) })),
  xDomain: [0, 2.4], yDomain: [0, 26],
  desc: 'Crack depth against number of cycles for an edge crack growing from 2 mm to 25 mm in a 100 mm wide plate at a stress range of 90 MPa, worked out from each steel\'s own Paris law.',
  height: 280,
});

// Figure 3: life relative to S355 against the stress range: the ranking crosses over.
const dsList = []; for (let d = 30; d <= 150.001; d += 2.5) dsList.push(d);
const rel = STEEL.map((s) => dsList.map((d) => life(s, d) / life(STEEL[1], d)));
const fig3 = chart({
  title: 'Life relative to S355, against the stress range',
  xLabel: 'Stress range Δσ (MPa)', yLabel: 'Cycles ÷ cycles for S355',
  series: [
    { name: 'S235 J2', kind: 'line', x: dsList, y: rel[0] },
    { name: 'S355 J2', kind: 'line', x: dsList, y: rel[1], dash: '4 3' },
    { name: 'Old crane way', kind: 'line', x: dsList, y: rel[2] },
  ],
  xDomain: [30, 150], yDomain: [0.8, 5.2], hlines: [{ y: 1, text: '' }],
  desc: 'Cycles from 2 mm to 25 mm divided by the cycles for S355, against the stress range. The S235 curve falls through 1 near 130 MPa, so the two grades swap places.',
  height: 275,
});

// Numbers quoted in the article.
const report = {
  crossings: { S235_S355: +cross.ab.toFixed(2), S355_crane: +cross.bc.toFixed(2), S235_crane: +cross.ac.toFixed(2) },
  rates: [10, 15, 20, 25, 30, 40, 50].map((dK) => ({ dK, mmPerCycle: STEEL.map((s) => +rate(s, dK).toPrecision(4)), fastest: STEEL[STEEL.map((s) => rate(s, dK)).indexOf(Math.max(...STEEL.map((s) => rate(s, dK))))].id })),
  lives: [45, 90, 135].map((ds) => ({
    ds, dKstart: +stressIntensity(GEO, ds, A0, W).toFixed(2), dKend: +stressIntensity(GEO, ds, AF, W).toFixed(2),
    cycles: STEEL.map((s) => Math.round(life(s, ds))), relS355: STEEL.map((s) => +(life(s, ds) / life(STEEL[1], ds)).toFixed(3)),
  })),
  unitSlip: +(life(STEEL[0], 90) / parisLife(GEO, { a0: A0, af: AF, dSigma: 90, C: STEEL[0].Cmm, m: STEEL[0].m, W }).N).toFixed(1),
  rounding: STEEL.map((s) => ({ id: s.id, Cplus: +((life({ ...s, C: s.C * 1.025 }, 90) / life(s, 90) - 1) * 100).toFixed(2), mplus: +((life({ ...s, m: s.m + 0.005 }, 90) / life(s, 90) - 1) * 100).toFixed(2) })),
  ctSpecimen: STEEL.map((s) => ({ id: s.id, dKwhereBis10mm: +(0.9 * s.sy * Math.sqrt(0.010 / 2.5)).toFixed(1), sizeAt30: +(planeStrainSize(30 / 0.9, s.sy) * 1000).toFixed(1), rpAt30: +(plasticZone(30 / 0.9, s.sy, false) * 1000).toFixed(2) })),
  simpsonVsClosed: [+parisLife('edge-inf', { a0: A0, af: AF, dSigma: 90, C: STEEL[0].C, m: STEEL[0].m }).N.toFixed(3), +parisClosed(1.1215, { a0: A0, af: AF, dSigma: 90, C: STEEL[0].C, m: STEEL[0].m }).toFixed(3)],
  Y: { a0: +geometryFactor(GEO, A0, W).toFixed(4), af: +geometryFactor(GEO, AF, W).toFixed(4) },
};
console.log(JSON.stringify(report, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'paris', figure(fig1, `Figure 1. The three fitted Paris laws of the paper, drawn from its own C and m with the Fracture toughness calculator's growth-rate maths. The dashed lines mark where S235 crosses S355 (${cross.ab.toFixed(1)} MPa√m) and where S355 crosses the crane-way steel (${cross.bc.toFixed(1)}).`));
  md = inject(md, 'an', figure(fig2, 'Figure 2. Crack depth against cycles for the same edge crack in a 100 mm plate under a 90 MPa stress range, integrated from each steel\'s Paris law by the tool. The plate is our illustration, not a specimen from the paper.'));
  md = inject(md, 'ratio', figure(fig3, 'Figure 3. The same calculation repeated across stress ranges, each life divided by the S355 life. Where the S235 curve crosses 1, the two grades change places.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
