// Figures for src/blog/discoveries/mandarin-lai-glossed-examples-alignment.md, made with the maths of the
// Interlinear gloss formatter (src/lib/sci/igt.ts: parseExamples, checkWord, shape, abbreviationsUsed, toPlain).
// Run: node scripts/blog-figures/mandarin-lai-glossed-examples-alignment.mjs
import fs from 'node:fs';
import * as G from '../../src/lib/sci/igt.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mandarin-lai-glossed-examples-alignment.md', import.meta.url);

// ---- Inputs from the paper: Rong, X., Sultan, F. M. B. M. and Taha, M. (2025), Open Linguistics 11(1):
// 20250062, doi:10.1515/opli-2025-0062 (CC BY 4.0). Twelve numbered examples, typed in as the paper prints
// them: the romanised line, the gloss line and the free translation. Judgement marks (* and ?) are attached to
// the first word, which is OUR choice, because the paper sets them off to the left of the line.
const EXAMPLES = [
  { n: 1, obj: 'Wo lai huida zhege wenti.', gloss: 'I lai1 answer this question.', tr: 'Let me answer this question.' },
  { n: 2, obj: 'Lisi mai-le yidaner mi lai.', gloss: 'Lisi buy-PFV some rice lai2.', tr: 'Lisi bought some rice.' },
  { n: 3, obj: 'Ta jing xia xin lai2.', gloss: 'He quiet down heart lai2', tr: 'He quieted his mind.' },
  { n: 4, obj: 'Ta chang qi ge lai2', gloss: 'He sings rise song lai2', tr: 'He started singing.' },
  { n: 5, obj: 'Ni lai1 shuo ji ju lai3.', gloss: 'You lai1 say a few words lai3', tr: 'You come to say a few words.' },
  { n: 6, obj: '*Ta jing-xia xin ba.', gloss: 'He calm-down heart SFP', tr: 'He calmed down.' },
  { n: 7, obj: 'Ni lai1 shuo ji ju ba.', gloss: 'You lai1 say a few words SFP', tr: 'You come to say a few words.' },
  { n: 8, obj: '?Ta jing-xia xin.', gloss: 'He calm-down heart', tr: 'He calmed down.' },
  { n: 15, obj: 'Ta lai1 chi fan lai3', gloss: 'he lai1 eat rice lai3', tr: 'He is coming to eat.' },
  { n: 17, obj: 'wo keyi lai1 chuli zhe-jian shi', gloss: 'I can non-spatial lai1 handle this-CL matter', tr: 'I can handle this matter.' },
  { n: 19, obj: 'Ta lai zhao-guo ni', gloss: 'he spatial lai1 seek-EXP you', tr: 'He has already come to look for you.' },
  { n: 38, obj: 'Wo lai Beijing kan ni', gloss: 'I spatial lai1 Beijing see you', tr: 'I will come to Beijing to see you.' },
];
// Every gloss abbreviation that appears anywhere in the paper, from two readings of the published page.
const LABELS = ['PFV', 'SFP', 'CL', 'EXP', 'PER'];

// ---- The examples as the paper writes them, through the tool's parser (three lines each, no separate
// original line, so hasSource is false).
const text = EXAMPLES.map((e) => `# (${e.n})\n${e.obj}\n${e.gloss}\n'${e.tr}'`).join('\n\n');
const { examples, errors } = G.parseExamples(text, false);
const words = (s) => s.trim().split(/\s+/).filter(Boolean);
const rows = EXAMPLES.map((e, i) => {
  const ex = examples[i];
  const nObj = words(e.obj).length, nGloss = words(e.gloss).length;
  const firstBad = ex.words.findIndex((w) => w.problem);
  return {
    n: e.n, nObj, nGloss, diff: nGloss - nObj, problems: ex.problems, nProblems: ex.problems.length,
    firstBad: firstBad < 0 ? null : firstBad + 1, aligned: ex.problems.length === 0,
  };
});

// ---- The repair: join a multi-word gloss with dots, as the Leipzig rules ask. OUR edit, not the paper's.
const JOIN = [['a few words', 'a.few words'], ['non-spatial lai1', 'non-spatial.lai1'], ['spatial lai1', 'spatial.lai1']];
const fixGloss = (g) => JOIN.reduce((s, [from, to]) => s.split(from).join(to), g);
const fixedText = EXAMPLES.map((e) => `# (${e.n})\n${e.obj}\n${fixGloss(e.gloss)}\n'${e.tr}'`).join('\n\n');
const fixed = G.parseExamples(fixedText, false);
const fixedRows = EXAMPLES.map((e, i) => ({ n: e.n, diff: words(fixGloss(e.gloss)).length - words(e.obj).length, problems: fixed.examples[i].problems.length }));
// Stage two of the repair: the hyphen inside the English word "non-spatial" is a morpheme boundary to any
// aligner, so it has to become a dot as well. Also OUR edit.
const fixGloss2 = (g) => fixGloss(g).split('non-spatial').join('non.spatial');
const fixed2 = G.parseExamples(EXAMPLES.map((e) => `# (${e.n})\n${e.obj}\n${fixGloss2(e.gloss)}\n'${e.tr}'`).join('\n\n'), false);
// The same verb written two ways across examples: strip the hyphens and look for a form that appears both ways.
const formsWithHyphen = new Set(EXAMPLES.flatMap((e) => words(e.obj)).filter((w) => w.includes('-')).map((w) => w.toLowerCase()));
const splitPairs = [...formsWithHyphen].filter((w) => { const parts = w.split('-'); return EXAMPLES.some((e) => { const ws = words(e.obj).map((x) => x.toLowerCase()); return parts.every((p, k) => ws.includes(p) || ws.includes(parts[k])) && !ws.includes(w); }); });

// ---- Morpheme boundaries: the hyphenated words, checked one by one (the control group).
const hyphenated = EXAMPLES.flatMap((e, i) => examples[i].words.map((w, k) => ({ n: e.n, k: k + 1, seg: w.seg, gloss: w.gloss })).filter((w) => /[-=~]/.test(w.seg) || /[-=~]/.test(w.gloss)));
const hyphenChecks = hyphenated.map((w) => ({ ...w, verdict: G.checkWord(w.seg, w.gloss) || 'lines up', parts: G.shape(w.seg).parts, glossParts: G.shape(w.gloss).parts }));
const hyphenBad = hyphenChecks.filter((w) => w.verdict !== 'lines up');

// ---- Abbreviations: what the tool finds in the glosses, and which labels it knows.
const found = G.abbreviationsUsed(examples);
const known = LABELS.filter((l) => G.COMMON[l]), unknown = LABELS.filter((l) => !G.COMMON[l]);
const objectLanguageInGloss = EXAMPLES.filter((e) => /\blai[123]\b/.test(e.gloss)).length;

// ---- Figures
const X = rows.map((r, i) => i + 1);
const tick = (v) => `(${rows[Math.round(v) - 1]?.n ?? ''})`;
const fig1 = chart({
  title: 'Words on the two lines of each example', xLabel: 'Example, as the paper numbers it', yLabel: 'Words on the line',
  series: [
    { name: 'Romanised line', kind: 'dots', x: X, y: rows.map((r) => r.nObj), size: 5 },
    { name: 'Gloss line', kind: 'dots', x: X, y: rows.map((r) => r.nGloss), size: 3 },
  ],
  xDomain: [0.5, X.length + 0.5], yDomain: [2.5, 7.5], xTicks: X, xFmt: tick, yTicks: [3, 4, 5, 6, 7],
  desc: `For each of the twelve examples typed in, the number of whitespace-separated words on the romanised line and on the gloss line. They should be equal; in five examples the gloss line has one word more.`, height: 270,
});
const fig2 = chart({
  title: 'The mismatch, and what one dot fixes', xLabel: 'Example, as the paper numbers it', yLabel: 'Gloss words minus romanised words',
  series: [
    { name: 'As printed', kind: 'step', x: X, y: rows.map((r) => r.diff) },
    { name: 'Joined by dots', kind: 'step', x: X, y: fixedRows.map((r) => r.diff), dash: '5 4' },
  ],
  xDomain: [1, X.length], yDomain: [-0.4, 1.4], xTicks: X, xFmt: tick, yTicks: [0, 1],
  hlines: [{ y: 0, text: '' }],
  desc: `The difference between the two line lengths, as printed and after joining each multi-word gloss with a dot the way the Leipzig rules ask. Every example then has as many glosses as words.`, height: 250,
});
const bad = rows.filter((r) => !r.aligned);
const fig3 = chart({
  title: 'Where each line stops corresponding', xLabel: 'Example, as the paper numbers it', yLabel: 'Word position',
  series: [
    { name: 'Words in example', kind: 'dots', x: bad.map((r, i) => i + 1), y: bad.map((r) => r.nObj), size: 3, colour: 'var(--muted)' },
    { name: 'First wrong gloss', kind: 'dots', x: bad.map((r, i) => i + 1), y: bad.map((r) => r.firstBad ?? 0), size: 5 },
  ],
  xDomain: [0.5, bad.length + 0.5], yDomain: [0, 7.5], xTicks: bad.map((r, i) => i + 1), xFmt: (v) => `(${bad[Math.round(v) - 1]?.n ?? ''})`, yTicks: [1, 2, 3, 4, 5, 6, 7],
  desc: `In the five misaligned examples, the position of the first word whose gloss no longer belongs to it, against the number of words in the example. Everything from that point on is shifted by one.`, height: 250,
});

console.log(JSON.stringify({
  parse: { examples: examples.length, errors },
  rows: rows.map((r) => ({ n: r.n, obj: r.nObj, gloss: r.nGloss, diff: r.diff, firstBad: r.firstBad, problems: r.problems })),
  aligned: rows.filter((r) => r.aligned).map((r) => r.n), misaligned: rows.filter((r) => !r.aligned).map((r) => r.n),
  shiftedWords: bad.map((r) => ({ n: r.n, from: r.firstBad, to: r.nObj, shifted: r.nObj - (r.firstBad ?? 0) + 1 })),
  fixed: { stillBad: fixedRows.filter((r) => r.problems).map((r) => r.n), stillBadWhy: fixed.examples.flatMap((e, i) => e.problems.map((p) => `(${EXAMPLES[i].n}) ${p}`)), diffs: fixedRows.map((r) => r.diff) },
  fixedTwice: { clean: fixed2.examples.every((e) => !e.problems.length), problems: fixed2.examples.flatMap((e, i) => e.problems.map((p) => `(${EXAMPLES[i].n}) ${p}`)) },
  splitPairs,
  hyphen: { tested: hyphenChecks.length, bad: hyphenBad, all: hyphenChecks.map((w) => `(${w.n}) ${w.seg} / ${w.gloss}: ${w.verdict} (${w.parts} vs ${w.glossParts})`) },
  abbreviations: { found, labels: LABELS, known, unknown, objectLanguageInGloss },
  plainFirst: G.toPlain(fixed.examples.slice(0, 2)),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'counts', figure(fig1, "Figure 1. The two lines of each example counted word by word by the interlinear gloss formatter. Twelve examples typed in exactly as the paper prints them; in five, the gloss line has one word more than the line it glosses."));
  md = inject(md, 'diff', figure(fig2, 'Figure 2. The same thing as a difference, before and after joining each multi-word gloss with a dot. The repair is three dots in the whole set.'));
  md = inject(md, 'shift', figure(fig3, 'Figure 3. In each misaligned example, the word at which the gloss line stops lining up, against the length of the example. Half of the words in those lines carry the wrong gloss.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
