// Figures for src/blog/discoveries/trafalgar-bronze-age-tombs-radiocarbon-dates-seafood-correction-and-years-of-use-checked.md,
// made with the maths of the Isotope mixing tool (src/lib/sci/isotope-mixing-model.ts) and the Radiocarbon
// calibration tool (src/lib/sci/radiocarbon.ts, IntCal20). The one-phase model below is written here; no tool runs it.
// Run: node scripts/blog-figures/trafalgar-bronze-age-tombs-radiocarbon-dates-seafood-correction-and-years-of-use-checked.mjs
import fs from 'node:fs';
import * as M from '../../src/lib/sci/isotope-mixing-model.ts';
import { readCurve, calibrate, at } from '../../src/lib/sci/radiocarbon.ts';
import { chi2Sf } from '../../src/lib/sci/epistat.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/trafalgar-bronze-age-tombs-radiocarbon-dates-seafood-correction-and-years-of-use-checked.md', import.meta.url);
const curve = readCurve(fs.readFileSync(new URL('../../src/data/intcal20.txt', import.meta.url), 'utf8'));
const bc = (t) => t - 1949; // cal BP to BC (no year 0)

// Vijande-Vila et al. (2026), PLOS One 21(11), e0359220, Table 1: radiocarbon age and error (years BP).
const tomb1 = [[3503, 30], [3483, 30], [3468, 23], [3441, 30], [3430, 30], [3412, 30], [3372, 23], [3370, 30], [3343, 28]];
const outlier = [3248, 28]; // tomb I, corridor: the paper's outlier, left out of the models here
const tomb2 = [[3510, 30], [3480, 30], [3440, 30], [3420, 30], [3380, 30], [3360, 30]];
// The paper's 95.4 % outer limits (cal BC), same order, tomb I, outlier, tomb II.
const printed = [[1920, 1742], [1890, 1695], [1880, 1695], [1880, 1630], [1875, 1625], [1870, 1620], [1740, 1545], [1740, 1540], [1735, 1535], [1610, 1440], [1920, 1745], [1890, 1695], [1880, 1630], [1875, 1620], [1745, 1545], [1740, 1540]];
const ours = [...tomb1, outlier, ...tomb2].map(([a, s]) => { const r = calibrate(curve, a, s).hpd[1].ranges; return [bc(r[0][0]), bc(r[r.length - 1][1])]; });
const gaps = ours.flatMap((o, i) => [o[0] - printed[i][0], o[1] - printed[i][1]].map(Math.abs));

// Do dates agree with one single year of death? (Ward and Wilson 1978)
const oneEvent = (d) => { const w = d.map(([, s]) => 1 / s ** 2), m = d.reduce((q, [a], i) => q + a * w[i], 0) / w.reduce((x, y) => x + y), T = d.reduce((q, [a, s]) => q + ((a - m) / s) ** 2, 0); return { T, df: d.length - 1, p: chi2Sf(T, d.length - 1) }; };

// One phase of use between unknown start and end, deaths spread evenly in it (yearly grid, flat prior on both limits).
function phase(dates, shift = 0) {
  const lo = 3300, N = 801;
  const cum = dates.map(([a, s]) => { const c = new Float64Array(N + 1); for (let i = 0; i < N; i++) { const [m, e] = at(curve, lo + i), v = s * s + e * e; c[i + 1] = c[i] + Math.exp(-((a - shift - m) ** 2) / (2 * v)) / Math.sqrt(v); } return c; });
  const cells = []; let mx = -Infinity;
  for (let b = 0; b < N; b++) for (let a = b; a < N; a++) { let l = 0; for (const c of cum) l += Math.log((c[a + 1] - c[b]) / (a - b + 1) + 1e-300); if (l > mx) mx = l; cells.push([a, b, l]); }
  const S = new Float64Array(N), E = new Float64Array(N), L = new Float64Array(N); let tot = 0;
  for (const [a, b, l] of cells) { const w = Math.exp(l - mx); S[a] += w; E[b] += w; L[a - b] += w; tot += w; }
  const hpd = (p) => { const o = [...p.keys()].sort((i, j) => p[j] - p[i]), k = []; let s = 0; for (const i of o) { if (s >= 0.954 * tot) break; s += p[i]; k.push(i); } return [Math.max(...k), Math.min(...k)]; };
  const med = (p) => { let c = 0; for (let i = 0; i < N; i++) { c += p[i]; if (c >= tot / 2) return i; } };
  const under = (y) => L.slice(0, y + 1).reduce((x, v) => x + v, 0) / tot;
  return { start: hpd(S).map((i) => bc(lo + i)), startMed: bc(lo + med(S)), end: hpd(E).map((i) => bc(lo + i)), endMed: bc(lo + med(E)), years: hpd(L).reverse(), yearsMed: med(L), under50: under(50), under100: under(100) };
}

// Share of seafood carbon from collagen d13C -19.1: land end member varied, sea end member -12 (our assumptions).
const SEA = -12, D13C = -19.1;
const mix = (land, value = D13C) => {
  const spec = { T: 1, tracers: ['d13C'], sources: M.parseSources(`Land diet\t${land}\t0.5\nSea diet\t${SEA}\t0.5`, 1, false), tdfMean: [0], tdfSd: [0], mixMean: [value], mixSd: [NaN], mixRows: 1, useConc: false };
  const e = M.exact(spec), p = M.propagate(spec, 20000, 2, [0.3]);
  return { land, share: 100 * e.p[1], lo: 100 * p.summary[1].lo, hi: 100 * p.summary[1].hi };
};
const lands = [-21, -20, -19.2], shares = lands.map((l) => mix(l));
const all15 = [...tomb1, ...tomb2], RES = 400; // years the sea looks too old: a round global value, our assumption
const shifted = [0, 45, 84].map((s) => ({ s, ...phase(all15, s) })); // shares of 0, 11 and 21 % of RES, rounded
console.log(JSON.stringify({ ours, maxGap: Math.max(...gaps), sortedGaps: gaps.sort((a, b) => b - a).slice(0, 5),
  one: { tomb1: oneEvent(tomb1), tomb2: oneEvent(tomb2) }, phases: { tomb1: phase(tomb1), tomb2: phase(tomb2) }, shares, least: mix(-21, -18.3), at300: shares.map((s) => s.share * 3), shifted }, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)).replace(/\},/g, '},\n'));

const xs = Array.from({ length: 41 }, (_, i) => +(-21.5 + i * 0.075).toFixed(3));
const fig1 = chart({
  title: 'The “no seafood” value decides the answer', xLabel: 'δ¹³C of someone eating only land food (‰)', yLabel: 'Seafood share of carbon (%)',
  series: [[-18.3, 'highest, −18.3 ‰'], [-19.1, 'tomb means, −19.1 ‰']].map(([v, name], i) => { const x = xs.filter((l) => l <= v); return { name, x: x.concat(v).filter((l) => l <= -18.5), y: x.concat(v).filter((l) => l <= -18.5).map((l) => +mix(l, v).share.toFixed(2)), dash: i ? undefined : '7 4', colour: i ? 'var(--c-blog)' : 'var(--c-tools)' }; }),
  xDomain: [-21.5, -18.5], yDomain: [0, 40], vlines: [{ x: -21, text: 'general rule' }, { x: -19.2, text: 'local animals', dy: 14 }],
  desc: 'With a mean of minus 19.1, the seafood share falls from 21 percent if land eaters are at minus 21, to 11 percent at minus 20 and 1 percent at minus 19.2.', height: 300,
});
const fig2 = chart({
  title: 'When the tombs were in use, after a seafood correction', xLabel: 'Years taken off for seafood (radiocarbon years)', yLabel: 'Calendar year (BC)',
  series: [['start', 'first burials', 'var(--c-blog)', -0.6], ['end', 'last burials', 'var(--c-tools)', 0.6]].map(([k, name, colour, dx]) => ({ name, colour, kind: 'dots', size: 4.5, x: shifted.map((r) => r.s + dx * 1.5), y: shifted.map((r) => (r[k][0] + r[k][1]) / 2), errors: shifted.map((r) => (r[k][0] - r[k][1]) / 2) })),
  xDomain: [-8, 95], yDomain: [1950, 1450], xTicks: [0, 45, 84], yFmt: String,
  desc: 'Without a correction the first burials fall between 1905 and 1750 BC. Taking off 84 radiocarbon years moves them to about 1770 to 1640 BC, so the tombs become younger, not older.', height: 320,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'share', figure(fig1, 'Figure 1. Seafood share from the Isotope mixing tool’s maths, with a sea value of −12 ‰ (our assumption). The general rule is −21 ‰; the local value is the average of Bronze Age farm animals at La Bastida, −19.2 ‰.'));
  md = inject(md, 'shift', figure(fig2, 'Figure 2. 95.4 % ranges for the first and last burials from our simple one-phase model of 15 dates. Bars show the full range, not a middle value. Earlier years are at the bottom of the axis.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
