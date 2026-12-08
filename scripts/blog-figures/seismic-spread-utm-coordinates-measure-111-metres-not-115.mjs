// Figures for src/blog/discoveries/seismic-spread-utm-coordinates-measure-111-metres-not-115.md, made with the
// maths of the Vector map viewer (src/lib/sci/vecmap.ts: projectionFromPrj for the UTM grid, geoDist and
// measure for geodesic lengths on the WGS 84 ellipsoid).
// Run: node scripts/blog-figures/seismic-spread-utm-coordinates-measure-111-metres-not-115.mjs
import fs from 'node:fs';
import { projectionFromPrj, geoDist, measure, toWkt } from '../../src/lib/sci/vecmap.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/seismic-spread-utm-coordinates-measure-111-metres-not-115.md', import.meta.url);

// ---------------------------------------------------------------- the paper's Table 1
// Andika, P. P., Tohari, A. and Wardhana, D. D. (2023), E3S Web of Conferences 464: 02008,
// doi:10.1051/e3sconf/202346402008 (CC BY 4.0). UTM easting and northing of the 1st and 24th geophone
// of each of three lines. The paper says "UTM" and gives no zone.
const LINES = [
  { id: 'S1', a: [825390, 9873072], b: [825387, 9872961] },
  { id: 'S2', a: [825338, 9873017], b: [825451, 9873003] },
  { id: 'S3', a: [825372, 9873076], b: [825361, 9872965] },
];
const CHANNELS = 24, SPACING = 5, STATED = (CHANNELS - 1) * SPACING;   // 23 intervals of 5 m = 115 m

// The zone the coordinates themselves identify: a southern-hemisphere UTM zone with a central meridian of
// 117 degrees east, which is zone 50S. Written as a .prj string, exactly as the tool reads one.
const PRJ = 'PROJCS["WGS 84 / UTM zone 50S",GEOGCS["WGS 84",DATUM["WGS_1984",SPHEROID["WGS 84",6378137,298.257223563]],PRIMEM["Greenwich",0],UNIT["degree",0.0174532925199433]],PROJECTION["Transverse_Mercator"],PARAMETER["latitude_of_origin",0],PARAMETER["central_meridian",117],PARAMETER["scale_factor",0.9996],PARAMETER["false_easting",500000],PARAMETER["false_northing",10000000],UNIT["metre",1]]';
const P = projectionFromPrj(PRJ);

const R = LINES.map((L) => {
  const dx = L.b[0] - L.a[0], dy = L.b[1] - L.a[1];
  const grid = Math.hypot(dx, dy);
  const ga = P.inv(L.a[0], L.a[1]), gb = P.inv(L.b[0], L.b[1]);
  const ground = measure({ type: 'LineString', coordinates: [ga, gb] }).length;
  // Rounding budget: each printed coordinate is a whole metre, so each difference can be out by up to 1 m.
  // dL = (dx d(dx) + dy d(dy)) / L, so the worst case is (|dx| + |dy|) / L and the 1-sigma spread is 1/sqrt(6).
  const worstRound = (Math.abs(dx) + Math.abs(dy)) / grid;
  return {
    ...L, dx, dy, grid, ground, ga, gb, worstRound,
    k: grid / ground,
    az: ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360,
    shortGrid: STATED - grid,
    shortGround: STATED - ground,
    stepGrid: grid / (CHANNELS - 1),
    stepGround: ground / (CHANNELS - 1),
    wkt: toWkt({ type: 'LineString', coordinates: [[+ga[0].toFixed(6), +ga[1].toFixed(6)], [+gb[0].toFixed(6), +gb[1].toFixed(6)]] }),
    ground6: geoDist([+ga[0].toFixed(6), +ga[1].toFixed(6)], [+gb[0].toFixed(6), +gb[1].toFixed(6)]),
  };
});
const SIGMA = 1 / Math.sqrt(6);

// Where the lines cross (plain plane geometry on the grid, which is what a map shows).
function cross(A, B) {
  const [p, q] = [A.a, A.b], [r, s] = [B.a, B.b];
  const den = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
  const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / den;
  const u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / den;
  return { x: p[0] + t * (q[0] - p[0]), y: p[1] + t * (q[1] - p[1]), alongA: t * Math.hypot(q[0] - p[0], q[1] - p[1]), alongB: u * Math.hypot(s[0] - r[0], s[1] - r[1]) };
}
const X12 = cross(LINES[0], LINES[1]), X32 = cross(LINES[2], LINES[1]);
const geophoneAt = (d) => 1 + d / SPACING;

// ---------------------------------------------------------------- figure 1: the three lengths
const fig1 = chart({
  title: 'Three "115 metre" spreads, measured from their own coordinates',
  xLabel: 'Survey line',
  yLabel: 'Length of the spread (m)',
  desc: 'All three lines are shorter than the stated 115 metres by more than the printed coordinates could be rounded.',
  xDomain: [0.6, 3.4],
  xTicks: [1, 2, 3],
  xFmt: (v) => ['', 'S1', 'S2', 'S3'][Math.round(v)] ?? '',
  yDomain: [108, 116.5],
  series: [
    { name: 'from the grid coordinates', x: [1, 2, 3], y: R.map((r) => r.grid), kind: 'dots', size: 4, errors: R.map((r) => r.worstRound) },
    { name: 'on the ground (geodesic)', x: [1, 2, 3], y: R.map((r) => r.ground), kind: 'dots', size: 4, colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: STATED, text: '23 intervals of 5 m = 115 m' }],
});

// ---------------------------------------------------------------- figure 2: the three lines in plan
const E0 = Math.min(...LINES.flatMap((L) => [L.a[0], L.b[0]])), N0 = Math.min(...LINES.flatMap((L) => [L.a[1], L.b[1]]));
const fig2 = chart({
  width: 320,
  height: 334,
  title: 'The three spreads in plan',
  xLabel: 'Metres east of the westernmost point',
  yLabel: 'Metres north of the southernmost point',
  desc: 'Two nearly north-south lines crossed by one nearly east-west line; the crossings sit near the middle of each spread.',
  xDomain: [-6, 120],
  yDomain: [-6, 122],
  series: [
    ...LINES.map((L, i) => ({
      name: L.id,
      x: [L.a[0] - E0, L.b[0] - E0],
      y: [L.a[1] - N0, L.b[1] - N0],
      colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i],
      noLegend: true,
      label: { text: L.id, at: [L.a[0] - E0, L.a[1] - N0], dy: -6, dx: 4 },
    })),
    { x: [X12.x - E0, X32.x - E0], y: [X12.y - N0, X32.y - N0], kind: 'dots', size: 4, colour: 'var(--muted)', noLegend: true },
  ],
});

// ---------------------------------------------------------------- figure 3: what the projection can do
const EE = Array.from({ length: 81 }, (_, i) => 166000 + (i * (834000 - 166000)) / 80);
const stretch = EE.map((E) => {
  const q1 = P.inv(E, 9873000), q2 = P.inv(E, 9873100);
  const kk = 100 / geoDist(q1, q2);
  return STATED * (1 - 1 / kk);
});
const fig3 = chart({
  title: 'How far a 115 m line can be stretched by the map, anywhere in a UTM zone',
  xLabel: 'Easting (km)',
  yLabel: 'Grid length minus ground length (m)',
  desc: 'Across a whole UTM zone the grid length of a 115 metre line differs from its ground length by between minus 5 and plus 12 centimetres.',
  xFmt: (v) => String(Math.round(v / 1000)),
  series: [{ name: 'UTM zone 50S at 1.15°S', x: EE, y: stretch }],
  vlines: [{ x: 825390, text: 'the site', left: true }],
  hlines: [{ y: 0, text: '' }],
});

// ---------------------------------------------------------------- inject
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'lengths', figure(fig1, 'Figure 1. The length of each of the three spreads worked out from the first and twenty-fourth geophone coordinates printed in the paper: on the map grid (amber, with the worst length change the whole-metre rounding of the coordinates could produce) and on the ground after unprojecting to latitude and longitude (blue). All three fall below the 115 m that 23 intervals of 5 m give, by more than rounding allows.'));
md = inject(md, 'plan', figure(fig2, 'Figure 2. The three spreads drawn from their printed end coordinates. S1 and S3 run almost due south, 18 m apart, and S2 crosses both. The grey dots are the crossings, which fall near the middle of each spread and are where the three interpretations have to agree on depth.'));
md = inject(md, 'stretch', figure(fig3, 'Figure 3. The most a map projection can do to a 115 metre line. Across the full width of a UTM zone the grid length differs from the ground length by between −4.6 cm (on the central meridian, where the scale factor is 0.9996) and +11.3 cm (at the zone edge). At this site it is +10.5 cm, so the projection makes the shortfall slightly worse and can never explain metres.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- numbers quoted in the article
const log = [];
log.push(`stated spread: ${CHANNELS} channels, ${SPACING} m apart => ${CHANNELS - 1} x ${SPACING} = ${STATED} m`);
for (const r of R) {
  log.push(`${r.id}: dx ${r.dx} dy ${r.dy} | grid ${r.grid.toFixed(3)} m (exactly sqrt(${r.dx ** 2 + r.dy ** 2})) | ground ${r.ground.toFixed(3)} m | k ${r.k.toFixed(7)} | azimuth ${r.az.toFixed(2)} deg`);
  log.push(`    short of 115 m by ${r.shortGrid.toFixed(3)} m on the grid (${((r.shortGrid / STATED) * 100).toFixed(2)} %) and ${r.shortGround.toFixed(3)} m on the ground; worst-case rounding ${r.worstRound.toFixed(3)} m; shortfall / worst case = ${(r.shortGrid / r.worstRound).toFixed(2)}; shortfall / sigma = ${(r.shortGrid / SIGMA).toFixed(1)}`);
  log.push(`    implied interval ${r.stepGrid.toFixed(4)} m (grid) / ${r.stepGround.toFixed(4)} m (ground) instead of ${SPACING}`);
  log.push(`    ends at ${r.ga[1].toFixed(6)}, ${r.ga[0].toFixed(6)} and ${r.gb[1].toFixed(6)}, ${r.gb[0].toFixed(6)}`);
  log.push(`    WKT for the tool: ${r.wkt}  -> ${r.ground6.toFixed(3)} m at six decimals`);
}
log.push(`rounding 1-sigma, any direction: 1/sqrt(6) = ${SIGMA.toFixed(4)} m`);
log.push(`S1 x S2 at ${X12.alongA.toFixed(2)} m along S1 (geophone ${geophoneAt(X12.alongA).toFixed(1)}) and ${X12.alongB.toFixed(2)} m along S2 (geophone ${geophoneAt(X12.alongB).toFixed(1)})`);
log.push(`S3 x S2 at ${X32.alongA.toFixed(2)} m along S3 (geophone ${geophoneAt(X32.alongA).toFixed(1)}) and ${X32.alongB.toFixed(2)} m along S2 (geophone ${geophoneAt(X32.alongB).toFixed(1)})`);
log.push(`S1 and S3 north ends ${Math.hypot(LINES[0].a[0] - LINES[2].a[0], LINES[0].a[1] - LINES[2].a[1]).toFixed(2)} m apart`);
log.push(`projection stretch of a 115 m line: ${Math.min(...stretch).toFixed(4)} m to ${Math.max(...stretch).toFixed(4)} m across the zone; at the site ${(STATED * (1 - 1 / R[0].k)).toFixed(4)} m`);
// Reading the 5 m as a tape distance along sloping ground: the drop each spread would need, and whether one
// plane can give all three. A plane z = z0 + aE E + aN N makes the drop along a line aE dx + aN dy.
for (const r of R) {
  const drop = Math.sqrt(STATED ** 2 - r.grid ** 2);
  log.push(`${r.id}: to make 115 m along the ground over ${r.grid.toFixed(3)} m of plan it needs a drop of ${drop.toFixed(3)} m, a surface slope of ${((Math.acos(r.grid / STATED) * 180) / Math.PI).toFixed(2)} deg`);
}
{
  // Match the two nearly parallel lines S1 and S3, both falling the same way, then predict S2.
  const d1 = -Math.sqrt(STATED ** 2 - R[0].grid ** 2), d3 = -Math.sqrt(STATED ** 2 - R[2].grid ** 2);
  const aE = (d1 - d3) / (R[0].dx - R[2].dx);
  const aN = (d1 - aE * R[0].dx) / R[0].dy;
  const pred = aE * R[1].dx + aN * R[1].dy;
  log.push(`a plane through S1 and S3: gradient (${aE.toFixed(4)} east, ${aN.toFixed(4)} north), slope ${((Math.atan(Math.hypot(aE, aN)) * 180) / Math.PI).toFixed(2)} deg`);
  log.push(`  it predicts a drop of ${Math.abs(pred).toFixed(2)} m along S2, so a tape length of ${Math.hypot(R[1].grid, pred).toFixed(2)} m, against the ${STATED} m stated (needed drop ${Math.sqrt(STATED ** 2 - R[1].grid ** 2).toFixed(2)} m)`);
}
const scale = R[0].grid / STATED;
log.push(`velocity and depth scale if the coordinates are right: S1 ${(scale * 100).toFixed(2)} % => 300-900 m/s becomes ${(300 * scale).toFixed(0)}-${(900 * scale).toFixed(0)} m/s and a 7 m layer becomes ${(7 * scale).toFixed(2)} m`);
console.log(log.join('\n'));
