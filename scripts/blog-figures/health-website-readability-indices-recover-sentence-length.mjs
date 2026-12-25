// Figures for src/blog/discoveries/health-website-readability-indices-recover-sentence-length.md, made with the
// maths of the Readability checker (src/lib/sci/readability.ts: scores(), the published Flesch, Flesch-Kincaid,
// Gunning Fog, SMOG and Coleman-Liau formulas). Every input is a number printed in the paper's Table 1.
// Run: node scripts/blog-figures/health-website-readability-indices-recover-sentence-length.mjs
import fs from 'node:fs';
import { scores, analyse } from '../../src/lib/sci/readability.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/health-website-readability-indices-recover-sentence-length.md', import.meta.url);

// Table 1 of Gamble E, Chami P, Harewood H, Nancoo T (2025), Frontiers in Public Health 13, 1710193 (CC BY).
// Columns: Statistic, FKGL, GFI, SMOG, CLI, FRE, Word count. n = 28 websites.
const T = {
  mean: { fk: 12.0, fog: 12.0, smog: 13.6, cli: 13.6, fre: 43.9, wc: 352 },
  median: { fk: 12.0, fog: 12.2, smog: 13.8, cli: 13.6, fre: 42.8, wc: 319 },
  sd: { fk: 2.6, fog: 2.5, smog: 2.0, cli: 2.6, fre: 14.7, wc: 197 },
  lo: { fk: 5.6, fog: 6.6, smog: 7.3, cli: 7.7, fre: 18.9, wc: 79 },
  hi: { fk: 16.6, fog: 17.2, smog: 17.3, cli: 19.4, fre: 81.7, wc: 857 },
};
const N = 28;
// The published coefficients, as src/lib/sci/readability.ts uses them.
const FRE = [-1.015, -84.6, 206.835];  // fre = 206.835 - 1.015 W - 84.6 S
const FKG = [0.39, 11.8, -15.59];      // fk  = 0.39 W + 11.8 S - 15.59

/** The exact inverse: one (Reading Ease, Flesch-Kincaid) pair gives one (words per sentence, syllables per word). */
function invert(fre, fk) {
  const det = FRE[0] * FKG[1] - FRE[1] * FKG[0];           // -1.015*11.8 + 84.6*0.39
  const c = [fre - FRE[2], fk - FKG[2]];
  return { W: (c[0] * FKG[1] - FRE[1] * c[1]) / det, S: (FRE[0] * c[1] - c[0] * FKG[0]) / det, det };
}
const M = invert(T.mean.fre, T.mean.fk), MED = invert(T.median.fre, T.median.fk);
const freOf = (W, S) => FRE[2] + FRE[0] * W + FRE[1] * S;
const fkOf = (W, S) => FKG[2] + FKG[0] * W + FKG[1] * S;

// ---- Figure 1: the two index lines in the (words per sentence, syllables per word) plane ----
const Ws = Array.from({ length: 61 }, (_, i) => 4 + i);
const sFre = (f) => Ws.map((W) => (f - FRE[2] - FRE[0] * W) / FRE[1]);
const sFk = (g) => Ws.map((W) => (g - FKG[2] - FKG[0] * W) / FKG[1]);
const fig1 = chart({
  title: 'What the two published means pin down',
  xLabel: 'Words per sentence', yLabel: 'Syllables per word',
  series: [
    { name: `Reading Ease = ${T.mean.fre}`, kind: 'line', x: Ws, y: sFre(T.mean.fre).map((v) => +v.toFixed(4)) },
    { name: `Flesch-Kincaid = ${T.mean.fk}`, kind: 'line', x: Ws, y: sFk(T.mean.fk).map((v) => +v.toFixed(4)) },
    { name: 'Flesch-Kincaid = 6 (the target quoted)', kind: 'line', x: Ws, y: sFk(6).map((v) => +v.toFixed(4)), colour: 'var(--ink)', dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: [+M.W.toFixed(3)], y: [+M.S.toFixed(4)], size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [4, 44], yDomain: [1.0, 2.2],
  desc: `The Reading Ease and Flesch-Kincaid formulas are straight lines in the plane of words per sentence and syllables per word. The paper's two means cross at ${M.W.toFixed(2)} words per sentence and ${M.S.toFixed(3)} syllables per word. The dashed line is the grade 6 the paper quotes as a target: no sentence length alone reaches it at the measured word difficulty.`,
  height: 290,
});

// ---- Figure 2: the wedge the two indices allow, and where the published statistics sit ----
// Holding syllables per word fixed and changing only sentence length moves the pair along slope
// -1.015/0.39 = -2.6026; holding sentence length fixed and changing only word difficulty gives
// -84.6/11.8 = -7.1695. Any text whose sentences and words are both easier (or both harder) than the
// mean lands in the wedge between the two.
const slopeW = FRE[0] / FKG[0], slopeS = FRE[1] / FKG[1];   // dFRE/dFKGL for each pure direction
const k = Math.hypot(FRE[0], FRE[1]) / Math.hypot(FKG[0], FKG[1]);
const fres = Array.from({ length: 81 }, (_, i) => 10 + i);
const lineFor = (slope) => fres.map((f) => +(T.mean.fk + (f - T.mean.fre) / slope).toFixed(4));
const fig2 = chart({
  title: 'Reading Ease against Flesch-Kincaid grade',
  xLabel: 'Flesch Reading Ease', yLabel: 'Flesch-Kincaid grade',
  series: [
    { name: `word difficulty only (slope −1/${(-slopeS).toFixed(3)})`, kind: 'line', x: fres, y: lineFor(slopeS) },
    { name: `sentence length only (slope −1/${(-slopeW).toFixed(3)})`, kind: 'line', x: fres, y: lineFor(slopeW) },
    { name: 'the paper’s mean, median and range corners', kind: 'dots', x: [T.mean.fre, T.median.fre, T.hi.fre, T.lo.fre], y: [T.mean.fk, T.median.fk, T.lo.fk, T.hi.fk], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [10, 90], yDomain: [3, 19],
  desc: `Reading Ease and the Flesch-Kincaid grade are built from the same two counts, so a text cannot move freely in this plane. Changing only word difficulty moves it along a slope of minus one over ${(-slopeS).toFixed(3)}; changing only sentence length gives minus one over ${(-slopeW).toFixed(3)}. The paper's mean, median and both corners of its printed ranges fall inside the wedge between them.`,
  height: 290,
});

// ---- Figure 3: which spreads of the two counts the printed SDs allow ----
const V1 = T.sd.fre ** 2, V2 = T.sd.fk ** 2;
const a1 = FRE[0] ** 2, b1 = FRE[1] ** 2, c1 = 2 * FRE[0] * FRE[1];
const a2 = FKG[0] ** 2, b2 = FKG[1] ** 2, c2 = 2 * FKG[0] * FKG[1];
const qr = (p) => { const d1 = V1 - a1 * p, d2 = V2 - a2 * p, det = b1 * c2 - c1 * b2; return [(d1 * c2 - c1 * d2) / det, (b1 * d2 - d1 * b2) / det]; };
const rhoOf = (p) => { const [q, r] = qr(p); return r / Math.sqrt(p * q); };
const pFor = (t) => { let lo = 4.9, hi = 350; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; rhoOf(m) > t ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
const pLo = pFor(0.99999), pHi = pFor(-0.99999);
const fam = Array.from({ length: 121 }, (_, i) => pLo + ((pHi - pLo) * i) / 120).map((p) => { const [q] = qr(p); return [Math.sqrt(p), Math.sqrt(q)]; });
const marks = [1, 0.5, 0, -0.5].map((t) => { const p = pFor(t); const [q] = qr(p); return { t, sdW: Math.sqrt(p), sdS: Math.sqrt(q) }; });
const fig3 = chart({
  title: 'Spreads the two published standard deviations allow',
  xLabel: 'SD of words per sentence', yLabel: 'SD of syllables per word',
  series: [
    { name: 'every spread that fits SD 14.7 and SD 2.6', kind: 'line', x: fam.map((f) => +f[0].toFixed(3)), y: fam.map((f) => +f[1].toFixed(4)) },
    { name: 'correlation +1, +0.5, 0, −0.5', kind: 'dots', x: marks.map((m) => +m.sdW.toFixed(3)), y: marks.map((m) => +m.sdS.toFixed(4)), size: 4.5 },
  ],
  xDomain: [0, 20], yDomain: [0.1, 0.42],
  vlines: [{ x: +marks[0].sdW.toFixed(2), text: `floor ${marks[0].sdW.toFixed(2)} words` }],
  desc: `The two printed standard deviations are two equations in three unknowns (the two variances and their covariance), so they leave a one-parameter family. Every member of it needs the sentence length of the 28 texts to vary by at least ${marks[0].sdW.toFixed(2)} words, and pins the spread of syllables per word between 0.147 and 0.398.`,
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'plane', figure(fig1, `Figure 1. Both formulas are straight lines in the plane of words per sentence and syllables per word, so the paper's two printed means cross at exactly one point: ${M.W.toFixed(2)} words per sentence and ${M.S.toFixed(3)} syllables per word. The dashed line is the grade 6 the paper names as the target; reaching it needs the word difficulty to come down as well as the sentences.`));
md = inject(md, 'collinear', figure(fig2, `Figure 2. A text cannot move freely in this plane: the two indices read the same two counts. The upper line is word difficulty changing alone, the lower one sentence length changing alone, and any text whose sentences and words are both easier or both harder than the mean lies between them. The paper's mean, median and both corners of its ranges do.`));
md = inject(md, 'spreads', figure(fig3, `Figure 3. The spreads of the two counts that are compatible with the published standard deviations of 14.7 and 2.6. The family runs from a correlation of +1 at the left-hand end to −1 at the right; nothing in it allows sentence length to vary by less than ${marks[0].sdW.toFixed(2)} words.`));
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article ----
const f = (v, d = 4) => v.toFixed(d);
console.log('determinant of the 2x2 system:', f(M.det, 6));
console.log('mean   -> W', f(M.W, 4), 'S', f(M.S, 5));
console.log('median -> W', f(MED.W, 4), 'S', f(MED.S, 5));
console.log('back through scores():', scores({ sentences: 1000, words: Math.round(M.W * 1000), syllables: Math.round(M.S * Math.round(M.W * 1000)), letters: 0, poly: 0, complex: 0, longWords: 0 }));
console.log('sentences per text at the mean word count:', f(T.mean.wc / M.W, 2), '(SMOG is defined on 30)');
console.log('shortest text, sentences:', f(T.lo.wc / M.W, 2));
console.log('Fog 12.0 -> complex words', f(T.mean.fog / 0.4 - M.W, 3), '% of words');
const polyPerSent = ((T.mean.smog - 3.1291) / 1.043) ** 2 / 30;
console.log('SMOG 13.6 -> polysyllables per sentence', f(polyPerSent, 4), '=', f((100 * polyPerSent) / M.W, 2), '% of words');
const S100 = 100 / M.W;
console.log('CLI as published (0.0588 L100 - 0.296 S100 - 15.8) -> letters per word', f((T.mean.cli + 15.8 + 0.296 * S100) / 5.88, 4), 'letters per syllable', f((T.mean.cli + 15.8 + 0.296 * S100) / 5.88 / M.S, 4));
console.log('CLI with the paper\'s printed 5.89 and -0.296 -> letters per word', f((T.mean.cli + 15.8 + 0.296 * S100) / 5.89, 4), 'per syllable', f((T.mean.cli + 15.8 + 0.296 * S100) / 5.89 / M.S, 4));
console.log('CLI exactly as printed (+0.3) -> letters per word', f((T.mean.cli + 15.8 - 0.3 * S100) / 5.89, 4), 'per syllable', f((T.mean.cli + 15.8 - 0.3 * S100) / 5.89 / M.S, 4));
console.log('the two readings differ by', f((0.296 + 0.3) * S100, 4), 'index points =', f(((0.296 + 0.3) * S100) / 5.89, 4), 'letters per word');
console.log('pure-direction slopes dFRE/dFKGL:', f(slopeS, 4), '(word difficulty only)', f(slopeW, 4), '(sentence length only); |a|/|b| =', f(k, 4));
console.log('wedge at FRE 81.7: FKGL from', f(T.mean.fk + (T.hi.fre - T.mean.fre) / slopeW, 3), 'to', f(T.mean.fk + (T.hi.fre - T.mean.fre) / slopeS, 3), '; printed low FKGL', T.lo.fk);
console.log('wedge at FRE 18.9: FKGL from', f(T.mean.fk + (T.lo.fre - T.mean.fre) / slopeS, 3), 'to', f(T.mean.fk + (T.lo.fre - T.mean.fre) / slopeW, 3), '; printed high FKGL', T.hi.fk);
console.log('SD ratio bounds:', f(-slopeW, 4), 'to', f(-slopeS, 4), '; printed', f(T.sd.fre / T.sd.fk, 4));
console.log('feasible family: sdW', f(Math.sqrt(pLo), 3), 'to', f(Math.sqrt(pHi), 3), '; sdS', f(qr(pLo)[0] ** 0.5, 4), 'to', f(qr(pHi)[0] ** 0.5, 4));
for (const m of marks) console.log('  rho', m.t, 'sdW', f(m.sdW, 3), 'sdS', f(m.sdS, 4));
console.log('grade 6 at the measured syllables per word needs W =', f((6 - FKG[2] - FKG[1] * M.S) / FKG[0], 2), 'words per sentence');
console.log('grade 6 at the measured sentence length needs S =', f((6 - FKG[2] - FKG[0] * M.W) / FKG[1], 4), 'syllables per word');
console.log('grade 6 at 12 words per sentence needs S =', f((6 - FKG[2] - FKG[0] * 12) / FKG[1], 4));
const DEMO = `A readability score turns two measures of a document into one number, the educational grade a reader is thought to need. The first measure is the average sentence length, the total vocabulary divided by the total sentences in the sample. The second measure is the average number of syllables in a word, a rough indicator of how difficult the vocabulary is. Both of the familiar scores depend on those two measures alone, so a summary table printing both reports one finding twice. Recovering the two measures from the published scores shows what a reported grade level actually measures.`;
const d = analyse(DEMO);
console.log('demo paragraph:', JSON.stringify(d.counts), 'W', f(d.counts.words / d.counts.sentences, 3), 'S', f(d.counts.syllables / d.counts.words, 4));
console.log('demo scores:', Object.fromEntries(Object.entries(d.scores).map(([key, v]) => [key, +v.toFixed(2)])));
console.log('figures written');
