// Figures for src/blog/discoveries/barley-powdery-mildew-f2-147-53-yates-corrected-chi-square-recovered.md.
// Figure 1: the plain Pearson and the Yates-corrected chi-square against the observed resistant count out of 200.
// Figure 2: the exact binomial distribution of the resistant count under four genetic models.
// The chi-square is the Mendelian chi-square tool's own (src/lib/sci/mendel.ts) and the binomial the Punnett
// square's own exact-fraction arithmetic (src/lib/sci/punnett.ts).
// Run: node scripts/blog-figures/barley-powdery-mildew-f2-147-53-yates-corrected-chi-square-recovered.mjs
import fs from 'node:fs';
import { chiGof, exactGof } from '../../src/lib/sci/mendel.ts';
import { chiSqUpper } from '../../src/lib/sci/geochron.ts';
import * as PU from '../../src/lib/sci/punnett.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/barley-powdery-mildew-f2-147-53-yates-corrected-chi-square-recovered.md', import.meta.url);

// From the paper (Park et al. 2025, Front. Plant Sci. 16:1596811, CC BY): an F2 of 200 scored 147 : 53.
const N = 200, OBS = [147, 53], CRIT = 3.8415;

// Yates' continuity correction: subtract 0.5 from each absolute deviation before squaring.
const yates = (obs, ratio) => {
  const n = obs.reduce((a, b) => a + b, 0), R = ratio.reduce((a, b) => a + b, 0);
  return obs.reduce((s, o, i) => { const e = (n * ratio[i]) / R; return s + Math.max(0, Math.abs(o - e) - 0.5) ** 2 / e; }, 0);
};

// ---- Figure 1: the two chi-square curves ---------------------------------------------------------
const ks = Array.from({ length: 41 }, (_, i) => 130 + i);
const fig1 = chart({
  title: 'Chi-square against 3:1 for every possible count of 200', xLabel: 'Resistant plants observed (of 200)', yLabel: 'Chi-square (1 d.f.)',
  series: [
    { name: 'Pearson, uncorrected', kind: 'line', x: ks, y: ks.map((k) => chiGof([k, N - k], [3, 1]).chi2) },
    { name: "Yates-corrected", kind: 'line', x: ks, y: ks.map((k) => yates([k, N - k], [3, 1])), dash: '5 4' },
  ],
  xDomain: [130, 170], yDomain: [0, 14],
  hlines: [{ y: CRIT, text: '5 % critical value, 3.841' }],
  vlines: [{ x: 147, text: 'observed 147', left: true, dy: 0 }, { x: 150, text: 'expected 150', dy: 16 }],
  yFmt: (v) => v.toFixed(0),
  desc: 'Chi-square against a 3:1 expectation for every resistant count from 130 to 170 out of 200 plants, by the plain Pearson formula and with Yates continuity correction. The corrected curve is always lower, so it crosses the 5 per cent critical value one plant further out.',
  height: 290,
});

// ---- Figure 2: the four models' exact binomial distributions --------------------------------------
const MODELS = [['One gene, 3:1', '3/4'], ['Dominant suppression, 13:3', '13/16'], ['Either gene, 15:1', '15/16'], ['Both needed, 9:7', '9/16']];
const pmfs = MODELS.map(([name, p]) => ({ name, y: PU.binomial(PU.parseChance(p), N).map((b) => PU.bnum(b) * 100) }));
const xs = Array.from({ length: N + 1 }, (_, i) => i);
const fig2 = chart({
  title: 'What each model predicts for 200 F2 plants', xLabel: 'Resistant plants (of 200)', yLabel: 'Chance of that count (%)',
  series: pmfs.map((s) => ({ name: s.name, kind: 'line', x: xs, y: s.y })),
  xDomain: [90, 200], yDomain: [0, 9],
  vlines: [{ x: 147, text: 'observed 147', left: true, dy: 0 }],
  yFmt: (v) => v.toFixed(0),
  desc: 'Exact binomial distributions of the resistant count out of 200 plants under four genetic models. The observed 147 sits in the middle of the single-dominant-gene distribution, in the left tail of the 13:3 model and nowhere near the 15:1 or 9:7 models.',
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'chisq', figure(fig1, 'Figure 1. The plain and Yates-corrected chi-square for a 3:1 test on 200 plants. At the observed 147 the two differ by 0.073, which is the whole of the discrepancy between the paper’s printed statistic and the plain formula.'));
md = inject(md, 'binom', figure(fig2, 'Figure 2. The exact binomial distribution of the resistant count under each candidate model, from the Punnett square’s own big-integer arithmetic. 147 of 200 is an ordinary outcome for one dominant gene and an extreme one for every alternative.'));
fs.writeFileSync(ART, md);

// ---- The numbers quoted in the article -----------------------------------------------------------
const g = chiGof(OBS, [3, 1]);
console.log('Pearson chi2', g.chi2.toFixed(3), 'p', g.p.toFixed(4), '| expected', g.expected.join(':'));
const y = yates(OBS, [3, 1]);
console.log('Yates chi2', y.toFixed(7), '= 1/6 ?', Math.abs(y - 1 / 6) < 1e-12, '| p', chiSqUpper(y, 1).toFixed(4));
console.log('exact test p', exactGof(OBS, [3, 1]).toFixed(4));
console.log('difference at 147:', (g.chi2 - y).toFixed(3));
for (const [name, r] of [['one gene 3:1', [3, 1]], ['13:3', [13, 3]], ['15:1', [15, 1]], ['9:7', [9, 7]], ['recessive 1:3', [1, 3]]]) {
  const q = chiGof(OBS, r);
  console.log(' model', name, '| expected resistant', q.expected[0].toFixed(1), '| chi2', q.chi2.toFixed(2), '| p', q.p.toExponential(2));
}
// Where each curve crosses the 5 % critical value.
const cross = (f) => { const below = ks.filter((k) => f([k, N - k], [3, 1]) < CRIT); return [Math.min(...below), Math.max(...below)]; };
console.log('3:1 not rejected for counts', cross((o, r) => chiGof(o, r).chi2).join(' to '), '(Pearson) and', cross(yates).join(' to '), '(Yates)');
// Binomial chances.
for (const [name, p] of MODELS) {
  const s = PU.binomialSummary(PU.parseChance(p), N, 147);
  console.log(' binomial', name, '| exactly 147', (PU.bnum(s.exactly) * 100).toFixed(4), '% | 147 or fewer', PU.bnum(s.atMost).toExponential(4));
}
console.log('most likely count under 3/4:', (PU.bnum(PU.binomialSummary(PU.parseChance('3/4'), N, 150).exactly) * 100).toFixed(2), '% at 150');
// Two-gene ratios straight from the Punnett square.
const two = PU.ratios([{ letter: 'A', mode: 'complete', mother: [0, 1], father: [0, 1] }, { letter: 'B', mode: 'complete', mother: [0, 1], father: [0, 1] }]);
console.log('two-gene F2 phenotypes:', two.phenotypes.map((p) => `${p.name} ${PU.fstr(p.p)}`).join(', '), '| ratio', two.phenoRatio.join(':'));
// How many plants to exclude 13:3.
for (const n of [50, 100, 150, 200, 300]) { const q = chiGof([0.75 * n, 0.25 * n], [13, 3]); console.log(' a perfect 3:1 population of', n, 'against 13:3: chi2', q.chi2.toFixed(2), 'p', q.p.toFixed(4)); }
