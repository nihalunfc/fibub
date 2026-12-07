// Figures for src/blog/discoveries/isoberlinia-woodland-basal-area-variance-identity-two-meanings-of-plus-minus.md,
// made with the mensuration of the Tree height and basal area tool (src/lib/sci/treeheight.ts).
// Run: node scripts/blog-figures/isoberlinia-woodland-basal-area-variance-identity-two-meanings-of-plus-minus.mjs
import fs from 'node:fs';
import { basalArea, diameterFromBA, plot, quadraticMean } from '../../src/lib/sci/treeheight.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/isoberlinia-woodland-basal-area-variance-identity-two-meanings-of-plus-minus.md', import.meta.url);

// Table 1 of Orou et al. (2026), Front. For. Glob. Change 9: 1800379 (CC BY 4.0).
const STAGES = [
  { name: 'Young', N: 442.50, d: 13.80, sd: 3.76, BA: 7.10, Nmin: 375, Nmax: 500 },
  { name: 'Mature', N: 255.00, d: 24.89, sd: 6.91, BA: 13.36, Nmin: 200, Nmax: 300 },
];

for (const s of STAGES) {
  const qmd = Math.sqrt(s.d ** 2 + s.sd ** 2);
  s.qmd = qmd;
  s.baFromVar = s.N * basalArea(qmd, 'metric');
  s.baFromMean = s.N * basalArea(s.d, 'metric');
  s.qmdFromBA = diameterFromBA(s.BA / s.N, 'metric');
  s.sdNeeded = Math.sqrt(s.qmdFromBA ** 2 - s.d ** 2);
  s.cv = (100 * s.sd) / s.d;
  console.log(`${s.name}: QMD from the +/- ${qmd.toFixed(4)} cm, QMD from BA/N ${s.qmdFromBA.toFixed(4)} cm`);
  console.log(`  BA from N, mean and sd ${s.baFromVar.toFixed(4)} m2/ha vs printed ${s.BA} (${((s.baFromVar / s.BA - 1) * 100).toFixed(3)} %)`);
  console.log(`  BA from the mean alone ${s.baFromMean.toFixed(4)} m2/ha, short by ${((1 - s.baFromMean / s.BA) * 100).toFixed(2)} %`);
  console.log(`  sd needed to close BA exactly ${s.sdNeeded.toFixed(4)} cm; DBH CV ${s.cv.toFixed(2)} %`);
  console.log(`  density / 25 = ${s.N / 25}, min/25 = ${s.Nmin / 25}, max/25 = ${s.Nmax / 25}`);
}
// The largest standard deviation a set of values in [min, max] with this mean can have: var <= (mean-min)(max-mean).
for (const [name, m, lo, hi, sd] of [['Young BA', 7.10, 5.60, 8.51, 3.30], ['Mature BA', 13.36, 7.50, 22.22, 4.67], ['Young N', 442.50, 375, 500, 34.51], ['Mature N', 255, 200, 300, 32.04]]) {
  const pop = Math.sqrt((m - lo) * (hi - m));
  console.log(`${name}: max population SD ${pop.toFixed(4)}, max sample SD at n = 2 ${(pop * Math.SQRT2).toFixed(4)}, printed ${sd}${sd > pop * Math.SQRT2 ? '  IMPOSSIBLE' : '  ok'}`);
}
console.log('one stem of 14.3031 cm:', basalArea(14.3031, 'metric').toFixed(6), 'm2;  of 13.80 cm:', basalArea(13.8, 'metric').toFixed(6), 'm2');

// The made-up 20-tree stand used in "Check it yourself".
const LIST = [6.2, 8.2, 9.3, 10.2, 10.9, 11.5, 12.0, 12.6, 13.1, 13.6, 14.0, 14.5, 15.0, 15.6, 16.1, 16.7, 17.4, 18.3, 19.4, 21.4];
const pl = plot(LIST, 400, 'metric');
const mean20 = LIST.reduce((a, b) => a + b, 0) / LIST.length;
const sd20 = Math.sqrt(LIST.reduce((a, b) => a + (b - mean20) ** 2, 0) / LIST.length);
console.log(`\n20-tree 400 m2 plot: ${pl.stems} stems/ha, BA ${pl.baPer.toFixed(4)} m2/ha, QMD ${pl.qmd.toFixed(4)} cm (quadraticMean ${quadraticMean(LIST).toFixed(4)})`);
console.log(`  arithmetic mean ${mean20.toFixed(4)} cm, population sd ${sd20.toFixed(4)} cm, sqrt(mean^2+sd^2) ${Math.sqrt(mean20 ** 2 + sd20 ** 2).toFixed(4)}`);

// ---- Figure 1: basal area against the assumed diameter spread, for both stages. ----
const sds = [];
for (let v = 0; v <= 10.001; v += 0.05) sds.push(+v.toFixed(2));
const series = STAGES.map((s, i) => ({
  name: `${s.name} stands: N = ${s.N}, mean ${s.d} cm`,
  x: sds,
  y: sds.map((v) => s.N * basalArea(Math.sqrt(s.d ** 2 + v ** 2), 'metric')),
  colour: i === 0 ? 'var(--c-blog)' : 'var(--c-tools)',
}));
const fig1 = figure(chart({
  title: 'Basal area against the diameter spread',
  xLabel: 'Standard deviation of DBH over trees (cm)',
  yLabel: 'Basal area (m²/ha)',
  desc: 'Basal area per hectare against the assumed standard deviation of diameters, at each stage’s printed density and mean DBH. Dashed lines mark the printed basal areas, and the curves cross them at the printed plus-or-minus values.',
  series: [...series,
    { name: 'The printed ±', noLegend: true, x: STAGES.map((s) => s.sd), y: STAGES.map((s) => s.BA), kind: 'dots', size: 5, colour: 'var(--ink)' }],
  hlines: STAGES.map((s) => ({ y: s.BA, text: `${s.BA} m²/ha printed` })),
  vlines: STAGES.map((s) => ({ x: s.sd, text: `± ${s.sd}`, left: s.sd > 5 })),
  xDomain: [0, 10],
}), `Figure 1. Basal area per hectare as a function of the diameter spread, worked out with the tool's own basalArea at each stage's printed density and mean diameter. The printed basal areas (dashed) are met at ${STAGES[0].sdNeeded.toFixed(2)} and ${STAGES[1].sdNeeded.toFixed(2)} cm, against the printed ± of ${STAGES[0].sd} and ${STAGES[1].sd} cm (black dots).`);

// ---- Figure 2: the share of basal area the variance term contributes, against the diameter CV. ----
const cvs = [];
for (let v = 0; v <= 60.001; v += 0.5) cvs.push(+v.toFixed(1));
const share = (cv) => 100 * (1 - basalArea(1, 'metric') / basalArea(Math.sqrt(1 + (cv / 100) ** 2), 'metric'));
const fig2 = figure(chart({
  title: 'What the diameter spread adds to basal area',
  xLabel: 'Coefficient of variation of DBH (%)',
  yLabel: 'Share of basal area from the spread (%)',
  desc: 'The share of a stand’s basal area that comes from the variance of diameters rather than the mean, against the coefficient of variation of DBH. The paper’s two stages sit at 27.3 and 27.8 per cent, where the spread supplies about 7 per cent of the basal area.',
  series: [
    { name: 'Share from the variance term', x: cvs, y: cvs.map(share), noLegend: true },
    { name: 'The paper’s two stages', x: STAGES.map((s) => s.cv), y: STAGES.map((s) => share(s.cv)), kind: 'dots', size: 5, colour: 'var(--ink)' },
  ],
  vlines: [{ x: STAGES[0].cv, text: 'young 27.3 %', left: true }, { x: STAGES[1].cv, text: 'mature 27.8 %' }],
  xDomain: [0, 60],
}), `Figure 2. How much of a stand's basal area comes from the spread of diameters rather than the mean, computed with the tool's basalArea. At the paper's diameter coefficients of variation, ${STAGES[0].cv.toFixed(1)} % for young stands and ${STAGES[1].cv.toFixed(1)} % for mature ones, the spread supplies ${share(STAGES[0].cv).toFixed(1)} % and ${share(STAGES[1].cv).toFixed(1)} % of the basal area. A mean-diameter shortcut loses exactly that much.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'closure', fig1);
md = inject(md, 'cv', fig2);
fs.writeFileSync(ART, md);
console.log('wrote figures, sizes', fig1.length, fig2.length);
