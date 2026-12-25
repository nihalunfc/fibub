// Figures for src/blog/discoveries/dung-beetle-assemblage-circular-mean-from-species-table.md, made with the maths of
// the Circular statistics tool (src/lib/sci/circular-stats.ts: describe, meanCI, rayleigh, kappaHat, watsonWilliams).
// Run: node scripts/blog-figures/dung-beetle-assemblage-circular-mean-from-species-table.mjs
import fs from 'node:fs';
import * as C from '../../src/lib/sci/circular-stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/dung-beetle-assemblage-circular-mean-from-species-table.md', import.meta.url);

// Inputs from the paper: Lobo, J. M. and Cuesta, E. (2021), PeerJ 9: e11786, doi:10.7717/peerj.11786 (CC BY 4.0).
// Table 3, the 34 species with more than 10 individuals: seasonal mean direction (degrees of the year),
// seasonal mean vector length, number of individuals, then the diel mean direction and its vector length.
const SP = [
  ['C. lunaris', 204.8, 0.747, 27, 335.6, 0.795], ['E. fulvus', 217.7, 0.952, 666, 181.6, 0.966],
  ['C. schreberi', 179.5, 0.911, 19, 200.5, 0.841], ['O. coenobita', 159.1, 0.787, 111, 183.4, 0.926],
  ['O. fracticornis', 143.5, 0.514, 167, 184.4, 0.956], ['O. grossepunctatus', 139.5, 0.978, 89, 172.5, 0.902],
  ['O. joannae', 140.9, 0.936, 54, 173.9, 0.933], ['O. lemur', 151.9, 0.970, 114, 179.4, 0.942],
  ['O. opacicollis', 184.8, 0.523, 36, 177.6, 0.879], ['O. ovatus', 233.5, 0.950, 31, 180.4, 0.928],
  ['O. similis', 148.3, 0.658, 1926, 183.3, 0.933], ['O. stylocerus', 134.0, 0.983, 30, 175.3, 0.944],
  ['O. taurus', 203.0, 0.841, 156, 186.2, 0.948], ['O. vacca', 139.1, 0.957, 649, 180.6, 0.959],
  ['A. depressus', 138.7, 0.952, 62, 180.7, 0.951], ['A. constans', 116.3, 0.854, 55, 191.3, 0.853],
  ['A. fimetarius', 159.9, 0.642, 171, 188.6, 0.886], ['A. foetidus', 136.9, 0.891, 233, 186.4, 0.795],
  ['B. rufus', 205.4, 0.839, 99, 328.6, 0.591], ['C. erraticus', 170.5, 0.954, 1834, 181.4, 0.934],
  ['E. pusillus', 133.7, 0.995, 50, 188.2, 0.824], ['M. prodromus', 118.4, 0.941, 72, 188.7, 0.854],
  ['M. sphacelatus', 106.5, 0.828, 3152, 185.7, 0.884], ['N. contaminatus', 298.7, 0.983, 990, 183.0, 0.549],
  ['N. obliteratus', 309.4, 0.564, 68, 184.7, 0.765], ['N. proximus', 307.2, 0.978, 1058, 183.9, 0.785],
  ['O. haemorrhoidalis', 209.8, 0.964, 340, 181.5, 0.944], ['P. borealis', 210.5, 0.673, 40, 240.3, 0.202],
  ['S. porcus', 270.7, 0.999, 17, 226.3, 0.891], ['T. fossor', 149.2, 0.915, 31, 178.5, 0.966],
  ['T. scrofa', 138.5, 0.982, 65, 198.1, 0.787], ['V. sticticus', 210.9, 0.512, 2676, 223.3, 0.810],
  ['G. ibericus', 259.5, 0.884, 32, 280.4, 0.963], ['G. mutator', 284.3, 0.771, 19, 273.2, 0.883],
];
// Table 2, the whole assemblage: [label, mean direction, vector length, CI half-width in degrees].
const TABLE2 = [
  { label: 'Seasonal, abundance', dir: 167.1, r: 0.406, ci: 1.5 },
  { label: 'Seasonal, richness', dir: 173.0, r: 0.534, ci: 2.4 },
  { label: 'Daily, abundance', dir: 190.4, r: 0.816, ci: 0.6 },
  { label: 'Daily, richness', dir: 193.0, r: 0.690, ci: 1.7 },
];
const TOTAL_INDIVIDUALS = 15182, TOTAL_SPECIES = 53, TRAPS = 4104;

const D2R = Math.PI / 180, R2D = 180 / Math.PI;
const wrapDeg = (a) => ((a % 360) + 360) % 360;

// A minimal scaffold (OURS): N angles whose circular mean is exactly theta and whose mean resultant length is
// exactly r. Two symmetric arms about theta, plus one angle on theta itself when N is odd.
function scaffold(theta, r, N) {
  const out = [];
  if (N % 2 === 0) {
    const d = Math.acos(Math.min(1, Math.max(-1, r)));
    for (let i = 0; i < N / 2; i++) { out.push(theta + d * R2D, theta - d * R2D); }
  } else {
    const c = (N * r - 1) / (N - 1);
    const d = Math.acos(Math.min(1, Math.max(-1, c)));
    out.push(theta);
    for (let i = 0; i < (N - 1) / 2; i++) { out.push(theta + d * R2D, theta - d * R2D); }
  }
  return out.map(wrapDeg);
}
const rad = (xs) => xs.map((v) => v * D2R);

// Pooled angles for the whole assemblage, abundance-weighted by construction.
const seasonalAll = [], dailyAll = [];
for (const [, sdir, sr, n, ddir, dr] of SP) { seasonalAll.push(...scaffold(sdir, sr, n)); dailyAll.push(...scaffold(ddir, dr, n)); }
const seasonalDesc = C.describe(rad(seasonalAll)), dailyDesc = C.describe(rad(dailyAll));
const listedIndividuals = SP.reduce((s, r) => s + r[3], 0);

// Equal-weight versions, which is what a richness (species-count) analysis would use.
const eqWeight = (dirIdx, rIdx) => {
  let x = 0, y = 0;
  for (const row of SP) { x += row[rIdx] * Math.cos(row[dirIdx] * D2R); y += row[rIdx] * Math.sin(row[dirIdx] * D2R); }
  return { dir: wrapDeg(Math.atan2(y, x) * R2D), r: Math.hypot(x, y) / SP.length };
};
const seasonalEq = eqWeight(1, 2), dailyEq = eqWeight(4, 5);

// What the 19 species missing from Table 3 must contribute, if the richness row is the equal-weight mean over all 53.
const residual = (dirIdx, rIdx, totDir, totR) => {
  let x = 0, y = 0;
  for (const row of SP) { x += row[rIdx] * Math.cos(row[dirIdx] * D2R); y += row[rIdx] * Math.sin(row[dirIdx] * D2R); }
  const cx = TOTAL_SPECIES * totR * Math.cos(totDir * D2R) - x, cy = TOTAL_SPECIES * totR * Math.sin(totDir * D2R) - y;
  const m = TOTAL_SPECIES - SP.length;
  return { perSpecies: Math.hypot(cx, cy) / m, dir: wrapDeg(Math.atan2(cy, cx) * R2D), m };
};
const residSeasonal = residual(1, 2, TABLE2[1].dir, TABLE2[1].r), residDaily = residual(4, 5, TABLE2[3].dir, TABLE2[3].r);

// Per-species Rayleigh tests, concentration and confidence intervals, through the real tool.
const perSpecies = SP.map(([name, sdir, sr, n, ddir, dr]) => {
  const a = rad(scaffold(sdir, sr, n)), d = C.describe(a), ray = C.rayleigh(a), ci = C.meanCI(a);
  const ad = rad(scaffold(ddir, dr, n)), rayd = C.rayleigh(ad);
  return { name, n, sdir, sr, ddir, dr, kappa: d.kappa, sd: C.toDeg(d.sd), z: ray.z, p: ray.p, ciHalf: C.toDeg(ci.half), pd: rayd.p };
});
const sigSeasonal = perSpecies.filter((s) => s.p < 0.05).length, sigDaily = perSpecies.filter((s) => s.pd < 0.05).length;

// How many observations the published confidence intervals imply, under the tool's own formula.
function nForCi(r, halfDeg, dirGuess = 180) {
  let lo = 5, hi = 2e6;
  const half = (n) => C.toDeg(C.meanCI(rad(scaffold(dirGuess, r, n))).half);
  if (half(lo) < halfDeg) return lo;
  for (let i = 0; i < 70; i++) { const m = Math.round((lo + hi) / 2); half(m) > halfDeg ? (lo = m) : (hi = m); }
  return Math.round((lo + hi) / 2);
}
const ciImplied = TABLE2.map((t) => ({ label: t.label, r: t.r, ci: t.ci, n: nForCi(t.r, t.ci, t.dir) }));

// Watson-Williams on the 34 seasonal means, split into three groups by a circular k-means (OUR grouping).
function circKMeans(angles, k, iters = 200) {
  let cen = [120, 205, 300].slice(0, k).map((v) => v * D2R);
  let lab = angles.map(() => 0);
  for (let t = 0; t < iters; t++) {
    lab = angles.map((a) => { let b = 0, best = Infinity; cen.forEach((c, i) => { const d = Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))); if (d < best) { best = d; b = i; } }); return b; });
    cen = cen.map((c, i) => { const g = angles.filter((_, j) => lab[j] === i); if (!g.length) return c; return Math.atan2(g.reduce((s, a) => s + Math.sin(a), 0), g.reduce((s, a) => s + Math.cos(a), 0)); });
  }
  return { lab, cen };
}
const seasonalMeans = rad(SP.map((r) => r[1]));
const km = circKMeans(seasonalMeans, 3);
const groups = [0, 1, 2].map((i) => seasonalMeans.filter((_, j) => km.lab[j] === i));
const ww = C.watsonWilliams(groups);

// ---------------------------------------------------------------- cumulative rebuild, by falling abundance
const order = SP.map((_, i) => i).sort((a, b) => SP[b][3] - SP[a][3]);
const cum = [];
let cx = 0, cy = 0, dx = 0, dy = 0, cn = 0;
order.forEach((i, step) => {
  const [, sdir, sr, n, ddir, dr] = SP[i];
  cx += n * sr * Math.cos(sdir * D2R); cy += n * sr * Math.sin(sdir * D2R);
  dx += n * dr * Math.cos(ddir * D2R); dy += n * dr * Math.sin(ddir * D2R); cn += n;
  cum.push({ k: step + 1, sdir: wrapDeg(Math.atan2(cy, cx) * R2D), sr: Math.hypot(cx, cy) / cn, ddir: wrapDeg(Math.atan2(dy, dx) * R2D), dr: Math.hypot(dx, dy) / cn });
});

const fig1 = chart({
  title: 'Assemblage mean direction, rebuilt species by species',
  xLabel: 'Species included, most abundant first', yLabel: 'Mean direction (degrees)',
  xDomain: [1, 34], yDomain: [100, 200],
  series: [
    { name: 'Seasonal', x: cum.map((c) => c.k), y: cum.map((c) => c.sdir) },
    { name: 'Daily', x: cum.map((c) => c.k), y: cum.map((c) => c.ddir) },
  ],
  hlines: [{ y: TABLE2[0].dir, text: 'paper 167.1' }, { y: TABLE2[2].dir, text: 'paper 190.4' }],
  desc: "The abundance-weighted mean direction of the whole assemblage, rebuilt by adding the paper's species one at a time from the most abundant down, for the seasonal and the daily cycle. Both land on the published values.",
});

const fig2 = chart({
  title: 'Mean vector length, rebuilt species by species',
  xLabel: 'Species included, most abundant first', yLabel: 'Mean vector length r',
  xDomain: [1, 34], yDomain: [0.3, 1.0],
  series: [
    { name: 'Seasonal', x: cum.map((c) => c.k), y: cum.map((c) => c.sr) },
    { name: 'Daily', x: cum.map((c) => c.k), y: cum.map((c) => c.dr) },
  ],
  hlines: [{ y: TABLE2[0].r, text: 'paper 0.406' }, { y: TABLE2[2].r, text: 'paper 0.816' }],
  desc: 'The same rebuild for the mean vector length. The seasonal value falls steeply as species with different seasons are added and settles on the published 0.406; the daily value stays high throughout and settles on 0.816.',
});

const fig3 = chart({
  title: 'Each species: season of activity against time of day',
  xLabel: 'Seasonal mean direction (degrees of the year)', yLabel: 'Daily mean direction (degrees)',
  xDomain: [100, 320], yDomain: [160, 345],
  series: [
    { name: 'Species', kind: 'dots', size: 3, x: SP.map((r) => r[1]), y: SP.map((r) => r[4]) },
  ],
  hlines: [{ y: TABLE2[2].dir, text: 'assemblage 190.4' }],
  vlines: [{ x: TABLE2[0].dir, text: 'assemblage 167.1', dy: 10 }],
  desc: 'The 34 species of the paper, each placed by its seasonal mean direction and its daily mean direction. The seasons spread over more than half the year while almost every species peaks at nearly the same time of day.',
});

// ---------------------------------------------------------------- write the article
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'dir', figure(fig1, `Figure 1. The assemblage's mean direction rebuilt from the species table, adding species from the most abundant down. All 34 together give ${seasonalDesc.mean >= 0 ? C.toDeg(seasonalDesc.mean).toFixed(2) : ''}° for the season and ${C.toDeg(dailyDesc.mean).toFixed(2)}° for the time of day, against the paper's 167.1° and 190.4°.`));
md = inject(md, 'r', figure(fig2, `Figure 2. The same rebuild for the mean vector length: ${seasonalDesc.r.toFixed(4)} seasonal and ${dailyDesc.r.toFixed(4)} daily, against the paper's 0.406 and 0.816.`));
md = inject(md, 'scatter', figure(fig3, `Figure 3. Season against time of day for each of the 34 species. ${SP.filter((r) => r[4] > 165 && r[4] < 205).length} of the 34 peak between 165° and 205° of the daily cycle, whatever their season.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------- numbers quoted in the article
console.log(JSON.stringify({
  listedIndividuals, missingIndividuals: TOTAL_INDIVIDUALS - listedIndividuals, species: SP.length, traps: TRAPS,
  rebuilt: {
    seasonal: { dir: +C.toDeg(seasonalDesc.mean).toFixed(3), r: +seasonalDesc.r.toFixed(5), paper: [TABLE2[0].dir, TABLE2[0].r] },
    daily: { dir: +C.toDeg(dailyDesc.mean).toFixed(3), r: +dailyDesc.r.toFixed(5), paper: [TABLE2[2].dir, TABLE2[2].r] },
    seasonalEqualWeight: { dir: +seasonalEq.dir.toFixed(3), r: +seasonalEq.r.toFixed(4), paper: [TABLE2[1].dir, TABLE2[1].r] },
    dailyEqualWeight: { dir: +dailyEq.dir.toFixed(3), r: +dailyEq.r.toFixed(4), paper: [TABLE2[3].dir, TABLE2[3].r] },
  },
  residual: { seasonal: { r: +residSeasonal.perSpecies.toFixed(4), dir: +residSeasonal.dir.toFixed(2), species: residSeasonal.m }, daily: { r: +residDaily.perSpecies.toFixed(4), dir: +residDaily.dir.toFixed(2) } },
  rayleigh: { seasonalSignificant: sigSeasonal, dailySignificant: sigDaily, of: SP.length,
    weakest: perSpecies.slice().sort((a, b) => b.p - a.p).slice(0, 3).map((s) => ({ name: s.name, n: s.n, r: s.sr, z: +s.z.toFixed(2), p: +s.p.toExponential(2) })) },
  concentration: perSpecies.filter((s) => ['O. similis', 'V. sticticus', 'M. sphacelatus', 'E. pusillus'].includes(s.name)).map((s) => ({ name: s.name, r: s.sr, kappa: +s.kappa.toFixed(3), circularSdDeg: +s.sd.toFixed(1), ciHalfDeg: +s.ciHalf.toFixed(3) })),
  ciImplied,
  watsonWilliams: { F: +ww.F.toFixed(3), df1: ww.df1, df2: ww.df2, p: +ww.p.toFixed(4), k: ww.k, N: ww.N, groupSizes: groups.map((g) => g.length), groupMeans: km.cen.map((c) => +wrapDeg(c * R2D).toFixed(1)), paper: 'F(2,31) = 4.27, P = 0.02' },
  scaffoldCheck: { seasonalExact: SP.every(([, d, r, n]) => { const x = C.describe(rad(scaffold(d, r, n))); return Math.abs(x.r - r) < 1e-9 && Math.abs(wrapDeg(C.toDeg(x.mean)) - d) < 1e-6; }) },
}, null, 1));
