// Figures for src/blog/discoveries/vaccine-information-readability-flesch-scores-invert-to-words-per-sentence-and-syllables.md,
// made with the maths of the Reading time calculator (#T1158), which scores text with src/lib/sci/readability.ts.
// Run: node scripts/blog-figures/vaccine-information-readability-flesch-scores-invert-to-words-per-sentence-and-syllables.mjs
import fs from 'node:fs';
import { scores, analyse, freBand } from '../../src/lib/sci/readability.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/vaccine-information-readability-flesch-scores-invert-to-words-per-sentence-and-syllables.md', import.meta.url);
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;

// The tool's scores() from words per sentence (a) and syllables per word (b): 100 sentences, 100a words, 100ab syllables.
const sc = (a, b) => scores({ sentences: 100, words: 100 * a, syllables: 100 * a * b, letters: 0, poly: 0, complex: 0, longWords: 0 });
// Flesch Reading Ease and Flesch-Kincaid grade are both linear in a and b, so one pair of scores fixes a and b.
// Read the coefficients off scores() itself (so a change to the tool's formulas changes this), then solve 2 x 2.
function invert(fre, fk) {
  const o = sc(10, 1.5), da = sc(11, 1.5), db = sc(10, 2.5); // any base point with words > 0; the scores are linear
  const A = [[da.fre - o.fre, db.fre - o.fre], [da.fk - o.fk, db.fk - o.fk]], y = [fre - o.fre, fk - o.fk];
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  return [10 + (y[0] * A[1][1] - A[0][1] * y[1]) / det, 1.5 + (A[0][0] * y[1] - A[1][0] * y[0]) / det];
}

// From the paper: Millar, Peters and Moore (2025), Br J Biomed Sci 82: 15435, doi:10.3389/bjbs.2025.15435 (CC BY 4.0).
// Group means of Flesch Reading Ease (FRE) and Flesch-Kincaid grade (FKGL) printed in its text.
const MEANS = [
  { g: 'All 240 sources', fre: 34, fk: 12 },
  { g: 'PubMed abstracts', fre: 12, fk: 17 },
  { g: 'Plain-language study results (one company)', fre: 53.9, fk: 8.5 },
  { g: 'Vaccine patient information leaflets', fre: 53.9, fk: 8.5 },
];
// Medians of words per sentence and syllables per word it prints, by kind of text.
const MEDIANS = [
  { g: 'Scientific abstracts', wps: 18, spw: 2.0 },
  { g: 'Plain language summaries', wps: 18, spw: 1.9 },
  { g: 'Public information', wps: 11, spw: 1.7 },
];
const TARGET = { fre: 60, fk: 8 }; // the paper's reference targets: FRE at least 60, FKGL at most 8

const inv = MEANS.map((m) => { const [a, b] = invert(m.fre, m.fk); return { ...m, wps: r2(a), spw: r3(b) }; });
const fwd = MEDIANS.map((m) => { const s = sc(m.wps, m.spw); return { ...m, fre: r1(s.fre), fk: r1(s.fk) }; });
// Boundaries of the target region: largest syllables per word allowed at a sentence length, and the reverse.
const spwMax = (a) => { const o = sc(a, 0), d = sc(a, 1); return { fre: (TARGET.fre - o.fre) / (d.fre - o.fre), fk: (TARGET.fk - o.fk) / (d.fk - o.fk) }; };
const wpsMax = (b) => { const o = sc(1, b), d = sc(2, b); return { fre: 1 + (TARGET.fre - o.fre) / (d.fre - o.fre), fk: 1 + (TARGET.fk - o.fk) / (d.fk - o.fk) }; };
const at14 = spwMax(14), at17 = wpsMax(1.7), at19 = wpsMax(1.9);
// Even a one-word sentence: what syllables per word reach the targets?
const at1 = spwMax(1);

// Our own three passages about the same idea (not from the paper), scored exactly as the tool scores pasted text.
const PASSAGES = {
  long: 'Vaccines protect people by training the immune system to recognise a germ before a real infection occurs, so that the body can respond quickly. When enough people in a community are vaccinated, the germ finds fewer hosts, and transmission falls for everyone, including those who cannot receive the vaccine for medical reasons.',
  short: 'Vaccines protect people by training the immune system. It learns to recognise a germ before a real infection occurs. The body can then respond quickly. Suppose enough people in a community are vaccinated. The germ finds fewer hosts. Transmission falls for everyone. This includes those who cannot receive the vaccine for medical reasons.',
  plain: 'A vaccine teaches your body to fight a germ. It shows your immune system a safe copy or part of the germ. Your body then makes antibodies and keeps a memory of the germ. If the real germ comes later, your body can fight it fast. When many people get the vaccine, germs spread less. This also helps people who cannot have it.',
};
const toolWords = (t) => (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length; // the page's own word count
const passages = Object.fromEntries(Object.entries(PASSAGES).map(([k, t]) => { const a = analyse(t), c = a.counts; return [k, { words: c.words, pageWords: toolWords(t), sentences: c.sentences, syllables: c.syllables, wps: r2(c.words / c.sentences), spw: r3(c.syllables / c.words), fre: r1(a.scores.fre), fk: r1(a.scores.fk), band: freBand(a.scores.fre), readSec: Math.round((toolWords(t) / 238) * 60) }]; }));

const out = { inv, fwd, at14: { fre: r3(at14.fre), fk: r3(at14.fk) }, at17: { fre: r2(at17.fre), fk: r2(at17.fk) }, at19: { fre: r2(at19.fre), fk: r2(at19.fk) }, at1: { fre: r3(at1.fre), fk: r3(at1.fk) }, passages };
console.log(JSON.stringify(out, null, 1));

// Figure 1: the (words per sentence, syllables per word) plane with the two target lines and the paper's groups.
const as = Array.from({ length: 41 }, (_, i) => 5 + i * 0.5);
const fig1 = chart({
  title: 'Where the texts sit, and where the targets are',
  xLabel: 'Words per sentence', yLabel: 'Syllables per word',
  series: [
    { name: 'Reading Ease = 60', x: as, y: as.map((a) => r3(spwMax(a).fre)), kind: 'line' },
    { name: 'Grade = 8', x: as, y: as.map((a) => r3(spwMax(a).fk)), kind: 'line' },
    { name: 'Means, inverted', x: inv.map((m) => m.wps), y: inv.map((m) => m.spw), kind: 'dots', colour: 'var(--ink)', size: 3.6 },
    { name: 'Medians (paper)', x: fwd.map((m) => m.wps), y: fwd.map((m) => m.spw), kind: 'dots', colour: 'var(--muted)', size: 3.6 },
  ],
  xDomain: [5, 25], yDomain: [1.2, 2.2],
  vlines: [{ x: 14, text: '14 words' }],
  desc: 'Both target lines slope down: the longer the sentences, the shorter the words must be. Every group in the paper sits above both lines, at 1.68 to 2.04 syllables a word; at 14 words a sentence the targets need about 1.54 syllables a word or fewer.',
});
// Figure 2: Reading Ease against sentence length for several word lengths.
const as2 = Array.from({ length: 49 }, (_, i) => 1 + i * 0.5);
const fig2 = chart({
  title: 'Shorter sentences help less than shorter words',
  xLabel: 'Words per sentence', yLabel: 'Flesch Reading Ease',
  series: [1.5, 1.7, 1.9, 2.0].map((b, i) => ({ name: `${b} syl/word`, x: as2, y: as2.map((a) => r1(sc(a, b).fre)), kind: 'line', colour: ['var(--c-tools)', 'var(--c-blog)', 'var(--ink)', 'var(--muted)'][i], dash: i === 3 ? '5 4' : undefined })),
  xDomain: [1, 25], yDomain: [0, 80],
  hlines: [{ y: 60, text: 'target 60' }],
  desc: 'At 1.7 syllables a word, Reading Ease stays below 60 for any sentence longer than about 3 words; at 1.9 or 2.0 it never reaches 60. At 1.5 syllables a word it passes 60 up to about 19.6 words a sentence.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'plane', figure(fig1, "Figure 1. The two readability targets as lines in the plane of sentence length and word length, from the Reading time calculator's Flesch formulas. Black dots: the paper's group means of Reading Ease and grade turned back into words per sentence and syllables per word; grey dots: the medians the paper prints. Texts below both lines meet both targets."));
md = inject(md, 'fre', figure(fig2, "Figure 2. Flesch Reading Ease against sentence length for four word lengths, from the same formula. The dashed line at 60 is the paper's target."));
fs.writeFileSync(ART, md);
