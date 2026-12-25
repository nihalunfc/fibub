// Figures for src/blog/discoveries/jesuit-church-indoor-climate-dew-point-recovers-unstated-air-temperature.md,
// made with the maths of the Heritage climate checker (src/lib/sci/heritageclimate.ts: the Magnus dew point,
// parseLog, analyse and the Arrhenius relative decay rate).
// Run: node scripts/blog-figures/jesuit-church-indoor-climate-dew-point-recovers-unstated-air-temperature.mjs
import fs from 'node:fs';
import { dewPoint, MAGNUS, parseLog, analyse, relRate } from '../../src/lib/sci/heritageclimate.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/jesuit-church-indoor-climate-dew-point-recovers-unstated-air-temperature.md', import.meta.url);

// Inputs: Hnilica O, Bichlmair S, Plasek J (2019), E3S Web of Conferences 111: 03056,
// doi:10.1051/e3sconf/201911103056 (CC BY 4.0). All values below are printed in the paper's text or its Table 1.
const MED = { t: 16.7, rh: 54.4, td: 7.4 };
const DRY = { rh: 32.9, td: -12.8 };            // same minute: 1 March 2018, 12:40
const WET = { td: 17.0 };                        // 4 August 2017, 18:40
const REC = { tMin: 1.10, tMax: 25.9, rhMin: 32.9, rhMax: 73.5 };
const DAYS = 543, DRY_HOURS = 127, DRY_PERMILLE = 9.6;

const { b, c } = MAGNUS;
// Inverting the Magnus formula: the air temperature implied by a relative humidity and a dew point.
const tempFrom = (rh, td) => { const g = (b * td) / (c + td) - Math.log(rh / 100); return (c * g) / (b - g); };
// Saturation vapour pressure (hPa) on the same Magnus coefficients, for the RH of a given (T, dew point) pair.
const es = (t) => 6.112 * Math.exp((b * t) / (c + t));
const rhFrom = (t, td) => (100 * es(td)) / es(t);

// ---- 1. The dew-point checks ------------------------------------------------------------------
const medTd = dewPoint(MED.t, MED.rh);
const dryT = tempFrom(DRY.rh, DRY.td);
const dryTBand = [tempFrom(DRY.rh, DRY.td + 0.05), tempFrom(DRY.rh, DRY.td - 0.05)].map((v) => +v.toFixed(2));
const wetRhFloor = rhFrom(REC.tMax, WET.td);     // coldest possible RH at the dew-point maximum
const wetTFloor = tempFrom(REC.rhMax, WET.td);   // coolest air that keeps RH inside the record maximum

// ---- 2. The relative humidity distribution rebuilt from Table 1's own window frequencies -------
// Printed window frequencies (fraction of the record inside each RH window), from Table 1's brackets.
const WIN = [[25, 50, 0.20], [35, 50, 0.19], [35, 55, 0.55], [40, 55, 0.54], [45, 55, 0.50],
  [50, 60, 0.68], [45, 60, 0.82], [40, 60, 0.86], [35, 60, 0.87], [45, 65, 0.93], [40, 65, 0.97]];
// Solved by hand from those windows (see the article): a nine-point cumulative curve.
const CDF = [[REC.rhMin, 0], [35, 0.01], [40, 0.02], [45, 0.06], [50, 0.20], [55, 0.56], [60, 0.88], [65, 0.99], [REC.rhMax, 1]];
const F = (x) => { // linear between the solved points
  if (x <= CDF[0][0]) return 0;
  for (let i = 1; i < CDF.length; i++) if (x <= CDF[i][0]) { const [x0, y0] = CDF[i - 1], [x1, y1] = CDF[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); }
  return 1;
};
const winCheck = WIN.map(([lo, hi, p]) => ({ lo, hi, printed: p, rebuilt: +(F(hi) - F(lo)).toFixed(4), diff: +(F(hi) - F(lo) - p).toFixed(4) }));
const tableDryFraction = F(40);
const textDryFraction = DRY_HOURS / (DAYS * 24);

// ---- 3. Table 1's joint frequencies against the Frechet bounds ---------------------------------
// [row label, P(temperature window), P(RH window), printed joint frequency]
const ROWS = [
  ['A, U.K. Inst. of Conservation', 0.73, 0.93, 0.688], ['A, M.BB.CC. 2001', 0.38, 0.93, 0.357], ['A, UNI 1999', 0.38, 0.86, 0.342],
  ['B, Thomson', 0.60, 0.68, 0.407], ['B, M.BB.CC. 2001', 0.38, 0.97, 0.372], ['B, UNI 1999', 0.38, 0.82, 0.327],
  ['B, Baumont-Laurie', 0.38, 0.50, 0.212], ['B, Museo a Roma', 0.20, 0.19, 0.039],
  ['C, M.BB.CC. 2001', 0.38, 0.93, 0.357], ['C, UNI 1999', 0.38, 0.68, 0.256], ['C, Baumont-Laurie', 0.38, 0.55, 0.228], ['C, Museo a Roma', 0.20, 0.55, 0.121],
  ['D, M.BB.CC. 2001', 0.38, 0.87, 0.343], ['D, UNI 1999', 0.38, 0.54, 0.227], ['D, Baumont-Laurie', 0.38, 0.19, 0.090],
  ['E, UNI 1999', 0.38, 0.82, 0.327], ['E, Baumont-Laurie', 0.38, 0.19, 0.090], ['E, Musee de France', 0.094, 0.50, 0.055], ['E, Museo a Roma', 0.20, 0.19, 0.039],
  ['F, U.K. Inst. of Conservation', 0.60, 0.36, 0.220], ['F, UNI 1999', 1.00, 0.20, 0.197], ['F, Museo a Roma', 0.20, 0.20, 0.039],
  ['G, Baumont-Laurie', 0.38, 0.50, 0.212], ['G, M.BB.CC. 2001', 0.38, 0.68, 0.140], ['G, Museo a Roma', 0.20, 0.19, 0.039],
];
const TOL = 0.0051; // half a unit in the last printed place of each marginal, carried through
const frechet = ROWS.map(([lab, pt, prh, j]) => {
  const lo = Math.max(0, pt + prh - 1), hi = Math.min(pt, prh);
  return { lab, pt, prh, j, lo: +lo.toFixed(3), hi: +hi.toFixed(3), ok: j >= lo - TOL && j <= hi + TOL, slack: +Math.min(j - lo, hi - j).toFixed(3) };
});
const frechetFails = frechet.filter((r) => !r.ok);

// Duplicate windows: the same temperature and RH window printed on more than one row must agree.
const DUP = [
  ['19-24 °C, 45-65 %', ['A, M.BB.CC. 2001', 0.357], ['C, M.BB.CC. 2001', 0.357]],
  ['19-24 °C, 45-60 %', ['B, UNI 1999', 0.327], ['E, UNI 1999', 0.327]],
  ['19-24 °C, 45-55 %', ['B, Baumont-Laurie', 0.212], ['G, Baumont-Laurie', 0.212]],
  ['19-24 °C, 35-50 %', ['D, Baumont-Laurie', 0.090], ['E, Baumont-Laurie', 0.090]],
  ['21-23 °C, 35-50 %', ['B, Museo a Roma', 0.039], ['E, Museo a Roma', 0.039], ['G, Museo a Roma', 0.039]],
  ['19-24 °C, 50-60 %', ['C, UNI 1999', 0.256], ['G, M.BB.CC. 2001', 0.140]],
];
const dupRows = DUP.map(([win, ...rs]) => ({ win, values: rs.map((r) => r[1]), agree: new Set(rs.map((r) => r[1])).size === 1 }));

// ---- 4. A logger file simulated from the recovered distributions, run through the real tool ----
// Temperature windows the paper's Table 1 prints, as fractions of the record, and the solved curve.
const TWIN = [[10, 25, 0.73], [15, 25, 0.60], [19, 24, 0.38], [21, 23, 0.20], [18, 20, 0.094]];
const TCDF = [[REC.tMin, 0], [10, 0.27], [15, 0.40], [16.7, 0.50], [18, 0.56], [19, 0.60], [20, 0.654], [21, 0.70], [23, 0.90], [24, 0.98], [25, 1], [REC.tMax, 1]];
const cdfAt = (pts, x) => { if (x <= pts[0][0]) return 0; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); } return 1; };
const invAt = (pts, u) => { for (let i = 1; i < pts.length; i++) if (u <= pts[i][1]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y1 === y0 ? x0 : x0 + ((x1 - x0) * (u - y0)) / (y1 - y0); } return pts[pts.length - 1][0]; };
const twinCheck = TWIN.map(([lo, hi, p]) => ({ lo, hi, printed: p, rebuilt: +(cdfAt(TCDF, hi) - cdfAt(TCDF, lo)).toFixed(4) }));
const rhMedian = invAt(CDF, 0.5), tMedianBand = [cdfAt(TCDF, 15), 0.62];

// OUR SIMULATION, not the paper's record: 543 days of 20-minute readings whose temperature and humidity
// distributions are exactly the two curves solved above, laid along a seasonal and daily shape (RH running
// opposite to temperature, as the paper's own dates imply: highest RH in January, highest dew point in August).
const N = DAYS * 72, t0 = Date.UTC(2017, 3, 27, 0, 20);
let seed = 543; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shapeT = [], shapeR = [];
for (let i = 0; i < N; i++) {
  const day = i / 72, hour = (i % 72) / 3;
  const season = Math.sin(((day - 110) / 365.25) * 2 * Math.PI);
  shapeT.push(season + 0.12 * Math.sin(((hour - 15) / 24) * 2 * Math.PI) + 0.10 * (rnd() - 0.5));
  shapeR.push(-season + 0.10 * Math.sin(((hour - 6) / 24) * 2 * Math.PI) + 0.22 * (rnd() - 0.5));
}
// Rank-match each shape to the solved distribution, so the marginals come out exactly right.
const rankTo = (shape, pts) => {
  const order = shape.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const out = new Array(shape.length);
  order.forEach(([, i], k) => { out[i] = invAt(pts, (k + 0.5) / shape.length); });
  return out;
};
const temps = rankTo(shapeT, TCDF), rhs = rankTo(shapeR, CDF);
const lines = ['time,T,RH'];
for (let i = 0; i < N; i++) lines.push(`${new Date(t0 + i * 20 * 60000).toISOString().slice(0, 16).replace('T', ' ')},${temps[i].toFixed(2)},${rhs[i].toFixed(1)}`);
const log = parseLog(lines.join('\n'));
const OPT = { rhHigh: 65, rhLow: 40, tHigh: 25, tLow: 10, mouldRh: 65, swing: 5, ea: 100, tRef: 20, rhRef: 50, rhExp: 1.3 };
const res = analyse(log.readings, OPT);

// ---- Charts ------------------------------------------------------------------------------------
const TT = Array.from({ length: 131 }, (_, i) => 1 + i * 0.2);  // 1 to 27 °C
const clamp = (v) => (v > 100 ? NaN : v < 0 ? NaN : v);
const fig1 = chart({
  title: 'Three printed moments in the temperature-humidity plane',
  xLabel: 'Air temperature (°C)', yLabel: 'Relative humidity (%)',
  series: [
    { name: 'Dew point −12.8 °C', kind: 'line', x: TT, y: TT.map((t) => +clamp(rhFrom(t, DRY.td)).toFixed(2)), colour: 'var(--c-tools)' },
    { name: 'Dew point 7.4 °C', kind: 'line', x: TT, y: TT.map((t) => +clamp(rhFrom(t, MED.td)).toFixed(2)), colour: 'var(--muted)' },
    { name: 'Dew point 17.0 °C', kind: 'line', x: TT, y: TT.map((t) => +clamp(rhFrom(t, WET.td)).toFixed(2)), colour: 'var(--c-blog)' },
    { name: '', noLegend: true, kind: 'dots', x: [+dryT.toFixed(2), MED.t, +wetTFloor.toFixed(2), REC.tMax], y: [DRY.rh, MED.rh, REC.rhMax, +wetRhFloor.toFixed(1)], size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [0, 27], yDomain: [20, 100],
  hlines: [{ y: REC.rhMax, text: 'record highest RH 73.5 %' }, { y: REC.rhMin, text: 'record lowest RH 32.9 %' }],
  vlines: [{ x: REC.tMax, text: '25.9 °C', left: true }],
  desc: 'Curves of constant dew point in the temperature-humidity plane. The driest minute is pinned at about 1.8 degrees Celsius, and the dew-point maximum is confined to a short segment between 22.0 and 25.9 degrees.',
  height: 300,
});

const rhGrid = Array.from({ length: 83 }, (_, i) => 32.9 + i * 0.5);
const fig2 = chart({
  title: 'The humidity record rebuilt from the table\'s own window frequencies',
  xLabel: 'Relative humidity (%)', yLabel: 'Fraction of the record below (%)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: rhGrid, y: rhGrid.map((v) => +(100 * F(v)).toFixed(2)), colour: 'var(--c-blog)' },
    { name: '', noLegend: true, kind: 'dots', x: CDF.map((p) => p[0]), y: CDF.map((p) => +(100 * p[1]).toFixed(2)), size: 3.4, colour: 'var(--ink)' },
  ],
  xDomain: [32, 75], yDomain: [0, 100],
  vlines: [{ x: 40, text: 'table: 2.0 % below 40 %; text: 0.96 %' }],
  desc: 'A cumulative humidity curve solved from the nine printed relative-humidity windows. At 40 per cent it passes 2.0 per cent of the record, where the text says 0.96 per cent.',
  height: 280,
});

const rates = [30, 40, 50, 60, 70].map((rh) => ({
  name: `RH ${rh} %`, kind: 'line', x: TT, y: TT.map((t) => +relRate(t, rh, OPT).toFixed(4)),
}));
const fig3 = chart({
  title: 'Relative rate of chemical decay against temperature',
  xLabel: 'Air temperature (°C)', yLabel: 'Rate, 1 at 20 °C and 50 % RH',
  series: rates,
  xDomain: [1, 27], yDomain: [0, 2.2],
  hlines: [{ y: 1, text: '' }],
  vlines: [{ x: MED.t, text: 'median 16.7 °C' }],
  desc: 'The Arrhenius relative decay rate the checker computes, at an activation energy of 100 kilojoules per mole and a humidity exponent of 1.3, for five relative humidities.',
  height: 300,
});

// ---- Numbers for the article -------------------------------------------------------------------
console.log(JSON.stringify({
  medTd: +medTd.toFixed(3), medTdPrinted: MED.td,
  dryT: +dryT.toFixed(2), dryTBand, dryTBack: +dewPoint(dryT, DRY.rh).toFixed(3),
  wetRhFloor: +wetRhFloor.toFixed(1), wetTFloor: +wetTFloor.toFixed(2),
  rhAt: [18, 20, 22, 25.9].map((t) => ({ t, rh: +rhFrom(t, WET.td).toFixed(1) })),
  dryPermilleFromText: +(1000 * textDryFraction).toFixed(2), dryPermillePrinted: DRY_PERMILLE,
  hoursFor96: +(DRY_PERMILLE / 1000 * DAYS * 24).toFixed(1), daysFor127: +(DRY_HOURS / (DRY_PERMILLE / 1000) / 24).toFixed(1),
  winCheck, worstWin: Math.max(...winCheck.map((w) => Math.abs(w.diff))),
  twinCheck, rhMedian: +rhMedian.toFixed(2), rhMedianPrinted: MED.rh, tMedianBand,
  tableDryFraction: +tableDryFraction.toFixed(4), textDryFraction: +textDryFraction.toFixed(4),
  ratio: +(tableDryFraction / textDryFraction).toFixed(2),
  frechetFails, frechetSlackMin: Math.min(...frechet.map((r) => r.slack)),
  tightestRows: frechet.filter((r) => r.slack <= 0.015).map((r) => ({ lab: r.lab, j: r.j, lo: r.lo, hi: r.hi })),
  dupRows,
  sim: {
    n: res.n, hours: +res.hours.toFixed(1), temp: { min: +res.temp.min.toFixed(2), max: +res.temp.max.toFixed(2), mean: +res.temp.mean.toFixed(2) },
    rh: { min: +res.rh.min.toFixed(1), max: +res.rh.max.toFixed(1), mean: +res.rh.mean.toFixed(2) },
    dew: { min: +res.dew.min.toFixed(2), max: +res.dew.max.toFixed(2), mean: +res.dew.mean.toFixed(2) },
    hoursRhLow: +res.hoursRhLow.toFixed(1), hoursRhHigh: +res.hoursRhHigh.toFixed(1), hoursTLow: +res.hoursTLow.toFixed(1), hoursTHigh: +res.hoursTHigh.toFixed(1),
    longest: +res.longest.hours.toFixed(1), meanSwing: +res.meanSwing.toFixed(2), daysOverSwing: res.daysOverSwing, days: res.days.length,
    rate: +res.rate.toFixed(4), twpi: +res.twpi.toFixed(4),
  },
  rateAtMedian: +relRate(MED.t, MED.rh, OPT).toFixed(4),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'dewlines', figure(fig1, 'Figure 1. Curves of constant dew point, drawn with the checker\'s own Magnus formula. Where a curve crosses a printed humidity, the air temperature of that minute is fixed: the driest minute sits at about 1.8 °C, and the dew-point maximum is confined to the short segment between 22.0 °C at 73.5 % and 25.9 °C at 58.0 %.'));
  md = inject(md, 'rhcdf', figure(fig2, 'Figure 2. The humidity record solved from the nine relative-humidity windows the paper\'s Table 1 prints. All nine come back exactly from this one curve. At 40 % it passes 2.0 % of the record, twice what the running text states.'));
  md = inject(md, 'rate', figure(fig3, 'Figure 3. The relative rate of chemical decay the checker works out from an Arrhenius term in temperature and a power law in humidity, at 100 kJ/mol and an exponent of 1.3. Example settings, not a recommendation.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
