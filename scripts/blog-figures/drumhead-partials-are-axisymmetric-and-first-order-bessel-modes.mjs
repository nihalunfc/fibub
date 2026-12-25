// Figures and numbers for src/blog/discoveries/drumhead-partials-are-axisymmetric-and-first-order-bessel-modes.md,
// made with the maths of the Drum modes tool (src/lib/sci/drum-modes.ts).
// Run: node scripts/blog-figures/drumhead-partials-are-axisymmetric-and-first-order-bessel-modes.mjs
import fs from 'node:fs';
import * as D from '../../src/lib/sci/drum-modes.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/drumhead-partials-are-axisymmetric-and-first-order-bessel-modes.md', import.meta.url);

// From the paper: Alexandraki, Starakis, Zervas and Bader (2023), Acoustics 5(3): 798-816,
// doi:10.3390/acoustics5030047 (CC BY 4.0). Its reference (undamped) simulated membrane:
// radius r = 0.25 m, thickness 3 mm, volume density 300 kg/m^3, tension T = 800 N, total mass 177.24 g,
// grid spacing 4.76 mm, cell mass 0.0204 g, fundamental f0 = 45 Hz; and the ratios of its first
// sixteen partials to that fundamental.
const R = 0.25, T = 800, RHO = 300, TH = 0.003, H = 0.00476;
const PAPER = { mass: 0.17724, cell: 0.0204e-3, f0: 45, ratios: [1.00, 1.60, 2.31, 2.93, 3.62, 4.24, 4.93, 5.42, 5.56, 6.22, 6.76, 6.87, 7.36, 7.53, 7.89, 8.09], labels: '(0,1), (1,1), (0,2), (1,2), (3,2)' };

const j01 = D.besselZero(0, 1);
const ratio = (n, m) => D.besselZero(n, m) / j01;

// ---- the parameter chain: does the paper's own list of numbers close?
const mu = RHO * TH;                      // areal density, kg/m^2
const c = Math.sqrt(T / mu);              // wave speed on the membrane, m/s
const f01 = (j01 * c) / (2 * Math.PI * R); // ideal fundamental of a circular membrane
const discArea = Math.PI * R * R, discMass = mu * discArea;
const cellMass = RHO * TH * H * H;
const cellsImplied = PAPER.mass / cellMass, gridArea = cellsImplied * H * H;

// ---- identify each printed partial with an ideal mode
const ALL = [];
for (let n = 0; n <= 12; n++) for (let m = 1; m <= 12; m++) { const q = ratio(n, m); if (Number.isFinite(q) && q <= 8.8) ALL.push({ n, m, r: q }); }
ALL.sort((a, b) => a.r - b.r);
const LOW = ALL.filter((x) => x.n <= 1);
const nearest = (list, v) => list.reduce((p, x) => (Math.abs(x.r - v) < Math.abs(p.r - v) ? x : p));

// the eleven partials that fall in the azimuthal-order 0 and 1 families, in order
const family = [[0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [1, 3], [0, 4], [1, 4], [0, 5], [1, 5], [0, 6]];
const famMeasured = [1.00, 1.60, 2.31, 2.93, 3.62, 4.24, 4.93, 5.56, 6.22, 6.87, 7.53];
const famIdeal = family.map(([n, m]) => ratio(n, m));
const scale = famMeasured.reduce((a, v, i) => a + v / famIdeal[i], 0) / famMeasured.length;

const rows = PAPER.ratios.map((v, i) => {
  const raw = nearest(ALL, v), scl = nearest(ALL, v / scale);
  return {
    partial: i + 1, measured: v,
    nearest: `(${raw.n},${raw.m})`, idealRatio: +raw.r.toFixed(4), rawErrPct: +(100 * (v - raw.r) / raw.r).toFixed(2),
    afterScale: `(${scl.n},${scl.m})`, scaledErrPct: +(100 * (v / scale - scl.r) / scl.r).toFixed(2),
    inFamilies: scl.n <= 1,
    rivals: ALL.filter((x) => Math.abs(x.r - v / scale) / x.r < 0.005).length,
  };
});
const worstScaled = Math.max(...rows.map((r) => Math.abs(r.scaledErrPct)));

// the paper labels its fifth partial (3,2); what the measured value and (3,2) actually are
const fifth = { measured: 3.62, paperLabel: '(3,2)', paperRatio: +ratio(3, 2).toFixed(4), paperErrPct: +(100 * (3.62 - ratio(3, 2)) / ratio(3, 2)).toFixed(1), ours: '(0,3)', ourRatio: +ratio(0, 3).toFixed(4), ourErrPct: +(100 * (3.62 - ratio(0, 3)) / ratio(0, 3)).toFixed(2) };
// low-order asymmetric modes with no counterpart among the printed partials
const missing = [[2, 1], [3, 1], [4, 1], [2, 2]].map(([n, m]) => { const r = ratio(n, m); const near = PAPER.ratios.reduce((p, v) => (Math.abs(v / scale - r) < Math.abs(p / scale - r) ? v : p)); return { mode: `(${n},${m})`, idealRatio: +r.toFixed(4), nearestMeasured: near, offByPct: +(100 * (near / scale - r) / r).toFixed(1) }; });

// how often a random ratio in range lands within 0.5 % of SOME ideal ratio (the control for the matching)
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const chance = (list) => { let hit = 0; for (let i = 0; i < 200000; i++) { const v = 1 + rnd() * 7.8; if (list.some((x) => Math.abs(x.r - v) / x.r < 0.005)) hit++; } return +(100 * hit / 200000).toFixed(1); };
const chanceAll = chance(ALL), chanceLow = chance(LOW);

// ---- the tool's own finite-difference solver on a circle, at several grid spacings
const fOf = (lam) => (Math.sqrt(lam) * c) / (2 * Math.PI);
const grids = [40, 60, 80, 105, 140, 210].map((n) => {
  const stair = D.eigenmodes(D.circleGrid(R, n, false), 1, 1).values[0];
  const round = D.eigenmodes(D.circleGrid(R, n, true), 1, 1).values[0];
  return { h: 1 / n, hmm: +(1000 / n).toFixed(3), cells: D.count(D.circleGrid(R, n, false)), stair: +fOf(stair).toFixed(3), round: +fOf(round).toFixed(3), lamStair: stair, lamRound: round };
});
const g105 = grids.find((g) => g.hmm > 9.5 && g.hmm < 9.6), g210 = grids.find((g) => g.hmm > 4.7 && g.hmm < 4.8);
const rich = D.richardson(g105.lamRound, g210.lamRound, 2);

// the tool's unit-circle table, which is what a reader sees on the tool page
const unit = D.eigenmodes(D.circleGrid(1, 64, true), 10, 1);
const unitExact = D.circleEigenvalues(1, 10);

// ---------------------------------------------------------------- figure 1: deviations per partial
const xs = rows.map((r) => r.partial);
const fig1 = chart({
  title: 'Each partial against the nearest ideal drum mode',
  xLabel: 'Partial number', yLabel: 'Difference from the ideal mode (%)',
  series: [
    { name: 'As printed', kind: 'dots', x: xs, y: rows.map((r) => r.rawErrPct), size: 4 },
    { name: 'One scale factor', kind: 'dots', x: xs, y: rows.map((r) => r.scaledErrPct), size: 4 },
  ],
  xDomain: [0.5, 16.5], yDomain: [-0.7, 0.9], xTicks: [1, 4, 8, 12, 16],
  hlines: [{ y: 0, text: '' }],
  desc: 'How far each of the sixteen printed partial ratios is from the nearest ideal circular-membrane mode, as printed and after dividing them all by a single factor of 1.00355. Every partial then sits within 0.4 per cent.',
  height: 275,
});

// ---------------------------------------------------------------- figure 2: grid spacing and the fundamental
const fig2 = chart({
  title: 'What the grid does to the fundamental',
  xLabel: 'Grid spacing (mm)', yLabel: 'Fundamental (Hz)',
  series: [
    { name: 'Round edge', kind: 'line', x: grids.map((g) => g.hmm), y: grids.map((g) => g.round) },
    { name: 'Staircase', kind: 'line', x: grids.map((g) => g.hmm), y: grids.map((g) => g.stair) },
  ],
  xDomain: [0, 26], yDomain: [44.3, 45.9],
  hlines: [{ y: +f01.toFixed(3), text: 'ideal 45.644 Hz' }, { y: 45, text: "the paper's 45 Hz" }],
  vlines: [{ x: 4.76, text: "the paper's 4.76 mm" }],
  desc: 'The fundamental of a 0.25 m membrane under 800 N per metre of tension, solved on circular grids of several spacings with a staircase edge and with the round-edge correction, against the ideal 45.644 Hz and the 45 Hz the paper reports.',
  height: 275,
});

console.log(JSON.stringify({
  chain: { mu, c: +c.toFixed(4), f01: +f01.toFixed(3), paperF0: PAPER.f0, f0GapPct: +(100 * (PAPER.f0 / f01 - 1)).toFixed(2),
    discArea: +discArea.toFixed(6), discMassG: +(1000 * discMass).toFixed(2), paperMassG: 1000 * PAPER.mass,
    cellMassG: +(1000 * cellMass).toFixed(5), paperCellMassG: 1000 * PAPER.cell,
    cellsImplied: +cellsImplied.toFixed(1), gridArea: +gridArea.toFixed(6), gridExcessPct: +(100 * (gridArea / discArea - 1)).toFixed(3) },
  scale: +scale.toFixed(5), worstScaled, chanceAll, chanceLow, idealBelow: ALL.length, idealBelowLow: LOW.length,
  rows, fifth, missing,
  grids, richardson: { lambda: +rich.toFixed(4), f: +fOf(rich).toFixed(4), exactLambda: +Math.pow(j01 / R, 2).toFixed(4), exactF: +f01.toFixed(4) },
  unitCircle: unit.values.map((v, i) => ({ mode: i + 1, lambda: +v.toPrecision(6), exact: +unitExact[i].lambda.toPrecision(6), label: unitExact[i].label, errPct: +(100 * (v - unitExact[i].lambda) / unitExact[i].lambda).toPrecision(3), pitch: +Math.sqrt(v / unit.values[0]).toFixed(4) })),
}, null, 1));

// ---- the article's own claims, asserted here so this script fails if any of them stops holding
const must = (ok, why) => { if (!ok) throw new Error('check failed: ' + why); };
must(Math.abs(rich - Math.pow(j01 / R, 2)) < 1e-3, 'round-edge grids extrapolate to (j(0,1)/R)^2 = 92.5310');
must(Math.abs(scale - 1.00355) < 1e-5, 'one scale factor of 1.00355 fits the eleven identified partials');
must(famMeasured.every((v, i) => Math.abs(v / scale / famIdeal[i] - 1) < 0.0036), 'the eleven identified partials are within 0.36 % of their modes');
must(famMeasured.every((v, i) => v / famIdeal[i] >= 1), 'as printed, every identified partial is high');
must(Math.abs(3.62 / ratio(3, 2) - 1) > 0.1 && Math.abs(3.62 / ratio(0, 3) - 1) < 0.01, 'the fifth partial is mode (0,3), not (3,2)');
must(missing.every((m) => Math.abs(m.offByPct) > 3), 'modes (2,1), (3,1), (4,1) and (2,2) are at least 3 % from every printed partial');
must(Math.abs(f01 - 45.6444) < 1e-3 && Math.abs(1000 * discMass - 176.71) < 0.01, 'the parameter chain gives 45.6444 Hz and a 176.71 g disc');

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'partials', figure(fig1, 'Figure 1. Each of the paper\'s sixteen printed partial ratios against the nearest exact mode of an ideal circular membrane, before and after dividing every ratio by one common factor of 1.00355. Recomputed from the paper\'s printed ratios with the Drum modes tool\'s Bessel zeros.'));
  md = inject(md, 'grid', figure(fig2, 'Figure 2. The fundamental of the paper\'s membrane solved on circular finite-difference grids of several spacings, with a staircase edge and with the round-edge correction, against the ideal value and the paper\'s reported 45 Hz.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
