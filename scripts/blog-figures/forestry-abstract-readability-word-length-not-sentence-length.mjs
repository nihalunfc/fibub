// Figures for src/blog/discoveries/forestry-abstract-readability-word-length-not-sentence-length.md, made with the
// maths of the Abstract word counter (src/lib/sci/wordcount.ts: count, sentences, stripLatex, overflowAt).
// Run: node scripts/blog-figures/forestry-abstract-readability-word-length-not-sentence-length.mjs
import fs from 'node:fs';
import { count, sentences, stripLatex, overflowAt, EXAMPLE } from '../../src/lib/sci/wordcount.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/forestry-abstract-readability-word-length-not-sentence-length.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs from the paper: Jiang, Liu, Luo and Wu (2026), Forests 17(9): 998,
// doi:10.3390/f17090998 (CC BY 4.0). The four index formulas below are the ones the paper prints;
// the four medians are the ones it reports for its 4,191-abstract corpus.
const MED = { FRE: 25.3, SMOG: 16.8, ARI: 17.7, FK: 15.9 };
// The paper's approximate economics/policy/social minus tree biology/silviculture contrasts.
const DIFF = { FRE: -10, SMOG: 1, ARI: 1.5, FK: 1.5 };

// The printed formulas, in terms of W = words per sentence, S = syllables per word,
// C = characters per word, Q = polysyllabic words per sentence.
const fre = (W, S) => 206.835 - 1.015 * W - 84.6 * S;
const fk = (W, S) => 0.39 * W + 11.8 * S - 15.59;
const ari = (W, C) => 4.71 * C + 0.5 * W - 21.43;
const smog = (Q) => 3 + Math.sqrt(30 * Q);

// FRE and Flesch-Kincaid are both affine in (W, S) with different signs, so the pair inverts exactly.
function invert(FRE, FK) {
  const a1 = -1.015, b1 = -84.6, c1 = FRE - 206.835;
  const a2 = 0.39, b2 = 11.8, c2 = FK + 15.59;
  const det = a1 * b2 - a2 * b1;
  return { W: (c1 * b2 - c2 * b1) / det, S: (a1 * c2 - a2 * c1) / det };
}
const { W, S } = invert(MED.FRE, MED.FK);
const C = (MED.ARI + 21.43 - 0.5 * W) / 4.71;
const Q = (MED.SMOG - 3) ** 2 / 30;
const charsPerSyll = C / S;

// The contrast, solved the same way (linear, so it inverts as a difference).
const dW = invert(MED.FRE + DIFF.FRE, MED.FK + DIFF.FK).W - W;
const dS = invert(MED.FRE + DIFF.FRE, MED.FK + DIFF.FK).S - S;
const freFromS = -84.6 * dS, freFromW = -1.015 * dW;
const dC = (MED.ARI + DIFF.ARI + 21.43 - 0.5 * (W + dW)) / 4.71 - C;
const dQ = ((MED.SMOG + DIFF.SMOG - 3) ** 2 - (MED.SMOG - 3) ** 2) / 30;

// The contrasts are printed as "about" values, so carry a +-0.5 box on FRE and +-0.05 on the others.
const box = [];
for (const fd of [-10.5, -10, -9.5, -9]) for (const kd of [1.45, 1.5, 1.55]) {
  const r = invert(MED.FRE + fd, MED.FK + kd);
  box.push({ fd, kd, dW: r.W - W, dS: r.S - S, share: (-84.6 * (r.S - S)) / fd });
}
const shareMin = Math.min(...box.map((b) => b.share)), shareMax = Math.max(...box.map((b) => b.share));

// ---------------------------------------------------------------------------
// OUR OWN test abstract (written for this article, not taken from any paper). It carries the traps a
// sentence splitter has to survive: an "et al.", a "Fig.", an "i.e.", decimals and an initialled name.
const SENTS = [
  'Plantation growth in seasonally dry subtropical forests is poorly measured, and the role of water supply is still argued over.',
  'We reconstructed radial growth from increment cores taken on twenty-four permanent plots, following the field protocol of Okonkwo et al. (2021), and scaled the plot results to the stand with crown-cover photographs.',
  'Mean annual volume growth was about twice as large on wetter slope positions as on the drier positions beside them, i.e. a large and steady difference.',
  'Fig. 2 shows that the difference remains after rooting depth and nutrient supply are held constant.',
  'A similar water limit was reported earlier for a related species in neighbouring catchments.',
  'We conclude that water supply, rather than nutrient supply, sets the growth ceiling in these plantations.',
];
const OURS = SENTS.join(' ');

// OUR syllable estimate (a vowel-group count with the usual silent-e and -le repairs). Labelled as ours in
// the article: the tool counts words, sentences and characters, not syllables.
function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  let n = (w.match(/[aeiouy]+/g) ?? []).length;
  if (/[^aeiou]e$/.test(w) && n > 1) n -= 1;
  if (/[^aeiouy]le$/.test(w)) n += 1;
  return Math.max(1, n);
}
const wordsOf = (t) => (t.match(/[A-Za-z0-9][A-Za-z0-9'’.-]*/g) ?? []).filter((w) => /[A-Za-z0-9]/.test(w));

function stats(text) {
  const c = count(text);
  const ws = wordsOf(text);
  const syl = ws.map(syllables);
  const totalSyl = syl.reduce((a, b) => a + b, 0);
  const poly = syl.filter((s) => s >= 3).length;
  return {
    words: c.words, sentences: c.sentences, chars: c.charsNoSpace,
    W: c.words / c.sentences, S: totalSyl / ws.length, C: c.charsNoSpace / ws.length,
    Q: poly / c.sentences, poly,
  };
}

// Merge our abstract's sentences by replacing full stops with semicolons, from 6 sentences down to 1:
// the last (6 - keep + 1) sentences become one long sentence.
const merged = [];
for (let keep = 6; keep >= 1; keep--) {
  const head = SENTS.slice(0, keep - 1);
  const tail = SENTS.slice(keep - 1).map((s, i, a) => (i === a.length - 1 ? s : s.replace(/\.$/, ';')));
  const text = [...head, tail.join(' ')].join(' ');
  const st = stats(text);
  merged.push({ asked: keep, ...st, FRE: fre(st.W, st.S), FK: fk(st.W, st.S), ARI: ari(st.W, st.C), SMOG: smog(st.Q) });
}
const base = merged[0];

// A naive splitter that breaks on every full stop, for comparison with the tool's sentences().
const naive = OURS.split(/[.!?]+\s+/).filter((s) => s.trim()).length;
const naiveStats = { W: base.words / naive, S: base.S, C: base.C, Q: base.poly / naive };

// The LaTeX example that ships with the tool, for the "the tool is the backbone" paragraph.
const exStats = stats(stripLatex(EXAMPLE));
const over250 = overflowAt(stripLatex(EXAMPLE), 250, 'words');

// ---------------------------------------------------------------------------
// Figure 1: the (W, S) plane. Two printed medians fix one point; the third index tests it.
const WW = Array.from({ length: 121 }, (_, i) => 10 + i * 0.25);
const freLine = WW.map((w) => (206.835 - 1.015 * w - MED.FRE) / 84.6);
const fkLine = WW.map((w) => (MED.FK + 15.59 - 0.39 * w) / 11.8);
const ariLine = WW.map((w) => (MED.ARI + 21.43 - 0.5 * w) / 4.71 / charsPerSyll);
const fig1 = chart({
  title: 'Two indices fix the text, the third checks it',
  xLabel: 'Words per sentence, W', yLabel: 'Syllables per word, S',
  series: [
    { name: `Reading Ease ${MED.FRE}`, kind: 'line', x: WW, y: freLine },
    { name: `Flesch-Kincaid ${MED.FK}`, kind: 'line', x: WW, y: fkLine },
    { name: `ARI ${MED.ARI}`, kind: 'line', x: WW, y: ariLine, colour: 'var(--ink)', dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: [W], y: [S], size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [10, 40], yDomain: [1.4, 2.3],
  vlines: [{ x: W, text: `W = ${W.toFixed(2)}` }],
  hlines: [{ y: S, text: `S = ${S.toFixed(3)}` }],
  desc: `The words-per-sentence and syllables-per-word plane. The Flesch Reading Ease median of ${MED.FRE} and the Flesch-Kincaid median of ${MED.FK} cross at W = ${W.toFixed(2)}, S = ${S.toFixed(3)}, and the Automated Readability Index line passes through the same point when a word carries 3.07 characters per syllable.`,
  height: 300,
});

// Figure 2: how far each index moves when the sentence count is wrong.
const FACT = Array.from({ length: 61 }, (_, i) => 0.7 + i * 0.01);
const fig2 = chart({
  title: 'What a miscounted sentence does to each index',
  xLabel: 'Sentences counted, as a multiple of the true number', yLabel: 'Index, minus its correct value',
  series: [
    { name: 'Flesch Reading Ease', kind: 'line', x: FACT, y: FACT.map((f) => fre(W / f, S) - MED.FRE) },
    { name: 'Flesch-Kincaid grade', kind: 'line', x: FACT, y: FACT.map((f) => fk(W / f, S) - MED.FK) },
    { name: 'ARI', kind: 'line', x: FACT, y: FACT.map((f) => ari(W / f, C) - MED.ARI), colour: 'var(--ink)' },
    { name: 'SMOG grade', kind: 'line', x: FACT, y: FACT.map((f) => smog(Q * f) - MED.SMOG), colour: 'var(--muted)', dash: '4 3' },
  ],
  xDomain: [0.7, 1.3], yDomain: [-10, 14],
  hlines: [{ y: 0, text: '' }, { y: 10, text: 'the size of the paper’s domain gap' }],
  desc: 'Each readability index, minus its correct value, when the sentence count used is wrong by the factor on the x-axis. The Flesch Reading Ease moves by about ten points when the sentence count is out by a third.',
  height: 300,
});

// Figure 3: our own abstract, with its sentences merged step by step, counted by the tool.
const fig3 = chart({
  title: 'One abstract, six punctuations, counted by the tool',
  xLabel: 'Sentences the Abstract word counter finds', yLabel: 'Index value',
  series: [
    { name: 'Flesch Reading Ease', kind: 'dots', x: merged.map((m) => m.sentences), y: merged.map((m) => m.FRE), size: 4, colour: 'var(--c-blog)' },
    { name: 'Flesch Reading Ease', noLegend: true, kind: 'line', x: [...merged].reverse().map((m) => m.sentences), y: [...merged].reverse().map((m) => m.FRE), colour: 'var(--c-blog)' },
    { name: 'Flesch-Kincaid grade', kind: 'dots', x: merged.map((m) => m.sentences), y: merged.map((m) => m.FK), size: 4, colour: 'var(--c-tools)' },
    { name: 'Flesch-Kincaid grade', noLegend: true, kind: 'line', x: [...merged].reverse().map((m) => m.sentences), y: [...merged].reverse().map((m) => m.FK), colour: 'var(--c-tools)' },
  ],
  xDomain: [1.5, 6.5], yDomain: [0, 70],
  hlines: [{ y: MED.FRE, text: `the paper’s median FRE, ${MED.FRE}` }],
  desc: 'Our own 118-word abstract, with its full stops turned into semicolons one at a time. The Flesch Reading Ease falls from about 40 at six sentences to below minus 20 at one, so punctuation alone spans several times the paper’s whole between-domain range.',
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'plane', figure(fig1, `Figure 1. The two printed medians that are linear in the same two quantities cross at one point: ${W.toFixed(2)} words per sentence and ${S.toFixed(3)} syllables per word. The dashed line is the Automated Readability Index median turned into syllables per word at 3.07 characters per syllable; it passes through the same crossing, which is the consistency check.`));
md = inject(md, 'sensitivity', figure(fig2, 'Figure 2. Each index minus its correct value, when the sentence count is wrong by the factor on the x-axis and nothing else changes. The dashed line at ten points is the size of the biggest between-domain gap the paper reports.'));
md = inject(md, 'merge', figure(fig3, `Figure 3. Our own ${base.words}-word abstract (written for this article), with its full stops replaced by semicolons one at a time. Words, sentences and characters come from the Abstract word counter's own maths; syllables from our own estimate.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('median inversion  W=%s S=%s C=%s Q=%s chars/syll=%s', W.toFixed(4), S.toFixed(5), C.toFixed(4), Q.toFixed(4), charsPerSyll.toFixed(4));
console.log('round trip        FRE=%s FK=%s ARI=%s SMOG=%s', fre(W, S).toFixed(3), fk(W, S).toFixed(3), ari(W, C).toFixed(3), smog(Q).toFixed(3));
console.log('polysyllable share %s of words', (Q / W).toFixed(5));
console.log('contrast          dW=%s dS=%s  FRE from S=%s from W=%s  share=%s', dW.toFixed(4), dS.toFixed(5), freFromS.toFixed(3), freFromW.toFixed(3), (freFromS / DIFF.FRE).toFixed(4));
console.log('contrast box      share %s to %s ; dW %s to %s', shareMin.toFixed(4), shareMax.toFixed(4), Math.min(...box.map((b) => b.dW)).toFixed(3), Math.max(...box.map((b) => b.dW)).toFixed(3));
console.log('contrast dC=%s  implied chars/syllable=%s  ARI predicted from 3.07=%s', dC.toFixed(4), (dC / dS).toFixed(3), (4.71 * charsPerSyll * dS + 0.5 * dW).toFixed(3));
console.log('contrast dQ=%s   polysyllable share %s -> %s', dQ.toFixed(4), (Q / W).toFixed(5), ((Q + dQ) / (W + dW)).toFixed(5));
console.log('our abstract      words=%s sentences=%s chars=%s W=%s S=%s C=%s FRE=%s FK=%s ARI=%s SMOG=%s',
  base.words, base.sentences, base.chars, base.W.toFixed(3), base.S.toFixed(4), base.C.toFixed(4), base.FRE.toFixed(2), base.FK.toFixed(2), base.ARI.toFixed(2), base.SMOG.toFixed(2));
console.log('naive splitter    sentences=%s W=%s FRE=%s (%s points high)', naive, naiveStats.W.toFixed(3), fre(naiveStats.W, base.S).toFixed(2), (fre(naiveStats.W, base.S) - base.FRE).toFixed(2));
for (const m of merged) console.log('  merged to %s sentences: tool finds %s, W=%s, FRE=%s, FK=%s', m.asked, m.sentences, m.W.toFixed(2), m.FRE.toFixed(2), m.FK.toFixed(2));
console.log('tool example      words=%s sentences=%s W=%s ; overflow at 250 words = %s', exStats.words, exStats.sentences, exStats.W.toFixed(3), over250);
