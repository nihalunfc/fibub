// Figures for src/blog/discoveries/r21-malaria-vaccine-bradford-assay-bsa-standard-reads-24-percent-high.md,
// made with the maths of the Protein assay tool (src/lib/sci/protassay.ts: parseStandards, parseUnknowns, assay,
// fitCurve, meanSd).
// Run: node scripts/blog-figures/r21-malaria-vaccine-bradford-assay-bsa-standard-reads-24-percent-high.mjs
import fs from 'node:fs';
import { parseStandards, parseUnknowns, assay, meanSd } from '../../src/lib/sci/protassay.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/r21-malaria-vaccine-bradford-assay-bsa-standard-reads-24-percent-high.md', import.meta.url);

// Values printed in Jena et al. (2025), Vaccines 14(1): 25, doi:10.3390/vaccines14010025 (CC BY 4.0).
const REPORTED = [
  ['R21 reference standard', 13.31, 102.41], ['BSA standard', 16.46, 126.62], ['PBS (buffer A)', 19.72, 151.69],
];
const OTHER = [['Buffer B', 101.23], ['Buffer C', 101.54], ['Accuracy, lowest level', 100.18], ['Accuracy, highest level', 106.31]];
const VIALS = [['Properly siliconised vial', 22, 26], ['Improperly siliconised vial', 18, 26]];
const RANGE = [4, 8, 12, 16, 20]; // µg/mL, the paper's calibration range
const SLOPE = 0.0300; // A595 per µg/mL on the R21 curve: OUR ASSUMPTION (the paper's graphs are images)
const RATIO = 13.31 / 16.46; // BSA slope as a fraction of the R21 slope, from the two printed read-backs

const nominal = REPORTED.map(([n, c, r]) => [n, c, r, c / (r / 100)]);
const A_SAMPLE = +(13.31 * SLOPE).toFixed(4); // the sample's blank-subtracted absorbance

const text = (slope) => ['Protein (µg/mL), A595 1, A595 2, A595 3', '0, 0.000, 0.000, 0.000',
  ...RANGE.map((c) => `${c}, ${(c * slope).toFixed(5)}, ${(c * slope).toFixed(5)}, ${(c * slope).toFixed(5)}`)].join('\n');
const samples = `Sample, Dilution, A595 1, A595 2, A595 3\nVaccine lot, 1, ${A_SAMPLE}, ${A_SAMPLE}, ${A_SAMPLE}\nAt the LOQ, 1, 0.0600, 0.0600, 0.0600`;
const U = parseUnknowns(samples);
const run = (slope) => {
  const S = parseStandards(text(slope));
  if (S.errors.length || U.errors.length) throw new Error('bad input: ' + [...S.errors, ...U.errors].join('; '));
  return assay(S.rows, U.rows, { blank: 'zero', fit: 'linear', unit: 'ug/mL' });
};
const r21 = run(SLOPE), bsa = run(SLOPE * RATIO);

const prec = { cv: 5.02, lo: 13.20, hi: 14.59 }, mid = (prec.lo + prec.hi) / 2, sd = (prec.cv / 100) * mid;

console.log(JSON.stringify({
  nominal: nominal.map(([n, c, r, v]) => [n, c, r, +v.toFixed(4)]),
  otherConc: OTHER.slice(0, 2).map(([n, r]) => [n, +(13 * (r / 100)).toFixed(3)]),
  ratio: +RATIO.toFixed(5), ratioPct: +(100 * RATIO).toFixed(2), readsHigh: +(100 * (1 / RATIO - 1)).toFixed(2),
  fromRecoveries: +(126.62 / 102.41).toFixed(5),
  r21: { slope: +r21.curve.coef[1].toFixed(6), r2: +r21.curve.r2.toFixed(6), reads: r21.unks.map((u) => [u.name, +u.conc.toFixed(4), u.flags.join('+')]) },
  bsa: { slope: +bsa.curve.coef[1].toFixed(6), r2: +bsa.curve.r2.toFixed(6), reads: bsa.unks.map((u) => [u.name, +u.conc.toFixed(4), u.flags.join('+')]) },
  underStrength: { real: +(13 * RATIO).toFixed(4), shortfallPct: +(100 * (1 - RATIO)).toFixed(2) },
  vials: VIALS.map(([n, got, fill]) => [n, +((100 * got) / fill).toFixed(2)]),
  precision: { sd: +sd.toFixed(4), rangeInSd: +((prec.hi - prec.lo) / sd).toFixed(2), repeatSd: +(0.0095 * 13).toFixed(4) },
  meanSdCheck: (() => { const m = meanSd([13.20, 13.90, 14.59]); return { mean: +m.mean.toFixed(4), sd: +m.sd.toFixed(4), cv: +m.cv.toFixed(3) }; })(),
  standardsText: text(SLOPE).split('\n').length, sampleAbsorbance: A_SAMPLE,
}));

// Figure 1: the two calibration lines with the sample's absorbance read off both.
const xs = Array.from({ length: 51 }, (_, i) => (i * 22) / 50);
const fig1 = chart({
  title: 'The same absorbance on two Bradford curves',
  xLabel: 'Protein concentration (µg/mL)', yLabel: 'A595, blank subtracted',
  series: [
    { name: 'R21 reference standard', kind: 'line', x: xs, y: xs.map((c) => +r21.curve.predict(c).toFixed(5)) },
    { name: 'BSA standard', kind: 'line', x: xs, y: xs.map((c) => +bsa.curve.predict(c).toFixed(5)), colour: 'var(--c-tools)' },
    { name: 'Standards', kind: 'dots', x: RANGE, y: RANGE.map((c) => +r21.curve.predict(c).toFixed(5)), size: 3, colour: 'var(--c-blog)', noLegend: true },
  ],
  xDomain: [0, 22], yDomain: [0, 0.68],
  hlines: [{ y: A_SAMPLE, text: `the vaccine lot reads A ${A_SAMPLE}` }],
  vlines: [{ x: +r21.unks[0].conc.toFixed(2), text: `${r21.unks[0].conc.toFixed(2)}`, left: true, dy: 150 }, { x: +bsa.unks[0].conc.toFixed(2), text: `${bsa.unks[0].conc.toFixed(2)} µg/mL`, dy: 150 }],
  desc: `Two straight Bradford calibration lines over the paper's 4 to 20 microgram per millilitre range. The BSA line rises only 80.9 per cent as steeply, so one absorbance of ${A_SAMPLE} reads 13.31 micrograms per millilitre against the R21 standard and 16.46 against BSA.`,
  height: 300,
});

// Figure 2: every reported recovery against the paper's own 80 to 120 % acceptance band.
const all = [...nominal.map(([n, , r]) => [n, r]), ...OTHER, ...VIALS.map(([n, g, f]) => [n, (100 * g) / f])];
const fig2 = chart({
  title: 'Every reported recovery against the 80-120 % window',
  xLabel: 'Recovery (%)', yLabel: 'Condition',
  series: [{ name: '', noLegend: true, kind: 'dots', x: all.map(([, r]) => +r.toFixed(2)), y: all.map((_, i) => all.length - i), size: 4 }],
  xDomain: [60, 160], yDomain: [0.4, all.length + 0.6],
  yTicks: all.map((_, i) => all.length - i), yFmt: (v) => all[all.length - Math.round(v)][0].replace(' standard', '').replace('Accuracy, ', 'Accuracy ').replace(' siliconised vial', ' vial'),
  bands: [{ x0: 80, x1: 120, text: 'accepted' }],
  desc: 'The nine recoveries the paper reports, or that follow from its printed concentrations, against its own 80 to 120 per cent acceptance band. The BSA standard at 126.62 per cent, PBS at 151.69 per cent and the improperly siliconised vial at 69.23 per cent fall outside it.',
  height: 330, width: 560,
});

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'curves', figure(fig1, `Figure 1. The two calibration lines, fitted by the Protein assay tool's own least-squares fit over the paper's 4 to 20 µg/mL range. The absolute slope is our assumption; the ratio between the lines (80.86 %) comes from the paper's two printed read-backs. One absorbance, two answers: 13.31 against the R21 standard, ${bsa.unks[0].conc.toFixed(2)} against BSA.`));
  md = inject(md, 'recovery', figure(fig2, 'Figure 2. Every recovery the paper reports, plus the three we worked out from its printed concentrations, against the 80 to 120 % window the paper sets itself. The three outside it are the study\'s own warnings: do not calibrate with BSA, do not run in plain PBS, and silicone-coat the vials properly.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
