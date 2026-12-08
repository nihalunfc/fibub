// Figures for src/blog/discoveries/kappa-low-prevalence-screening-ranks-recall-last.md, made with the maths of the
// Review screening tool (src/lib/sci/review-screening.ts: cohenKappa and kappaLabel, the Landis-Koch wording).
// Run: node scripts/blog-figures/kappa-low-prevalence-screening-ranks-recall-last.mjs
import fs from 'node:fs';
import { cohenKappa, kappaLabel } from '../../src/lib/sci/review-screening.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/kappa-low-prevalence-screening-ranks-recall-last.md', import.meta.url);

// Counts printed by Nawrath, Merlina, Knight, Welch, Rashidian and Seifert-Dahnn (2026), Information 17(5): 501,
// doi:10.3390/info17050501 (CC BY). 500 records screened, 8 included by the human reviewers.
const N = 500, POS = 8;
const MODELS = [
  { name: 'GPT-4.1', tp: 7, fp: 61, tn: 431, fn: 1, sens: 0.875, spec: 0.876, acc: 0.876, prec: 0.103, kappa: 0.160 },
  { name: 'Claude 3.5 Sonnet', tp: 7, fp: 61, tn: 431, fn: 1, sens: 0.875, spec: 0.876, acc: 0.876, prec: 0.103, kappa: 0.160 },
  { name: 'Gemini 2.0 Flash', tp: 8, fp: 70, tn: 422, fn: 0, sens: 1.0, spec: 0.858, acc: 0.860, prec: 0.103, kappa: 0.162 },
  { name: 'Mistral Large', tp: 8, fp: 149, tn: 343, fn: 0, sens: 1.0, spec: 0.697, acc: 0.702, prec: 0.051, kappa: 0.069 },
  { name: 'DeepSeek V3', tp: 3, fp: 10, tn: 482, fn: 5, sens: 0.375, spec: 0.980, acc: 0.970, prec: 0.231, kappa: 0.271 },
];

// Build the two reviewers' decision maps for a 2x2 table and let the real tool compute kappa.
function kappaOf(tp, fp, tn, fn) {
  const human = {}, model = {}; let i = 0;
  const add = (h, m, k) => { for (let j = 0; j < k; j++) { const key = 'r' + i++; human[key] = { d: h }; model[key] = { d: m }; } };
  add('include', 'include', tp); add('exclude', 'include', fp); add('exclude', 'exclude', tn); add('include', 'exclude', fn);
  return cohenKappa(human, model, Object.keys(human));
}
const kap = (tp, fp) => kappaOf(tp, fp, N - POS - fp, POS - tp).kappa;

// ---- the audit table ----
console.log('model              N    sens            spec            acc             prec            kappa (tool / printed)  label');
for (const m of MODELS) {
  const k = kappaOf(m.tp, m.fp, m.tn, m.fn);
  const r = [m.tp / (m.tp + m.fn), m.tn / (m.tn + m.fp), (m.tp + m.tn) / N, m.tp / (m.tp + m.fp)];
  console.log(m.name.padEnd(18), m.tp + m.fp + m.tn + m.fn,
    r.map((v, j) => `${v.toFixed(4)}/${[m.sens, m.spec, m.acc, m.prec][j]}`.padEnd(15)).join(' '),
    `${k.kappa.toFixed(5)} / ${m.kappa}`, ' po', k.po.toFixed(4), 'pe', k.pe.toFixed(6), k.label);
}
let f = 0; while (kap(POS, f) > kap(3, 10)) f++;
console.log('perfect recall keeps a kappa above DeepSeek V3 only up to', f - 1, 'false positives (kappa', kap(POS, f - 1).toFixed(4), '), i.e.', POS + f - 1, 'records flagged out of', N);
console.log('kappa at 8/8 with 0 false positives:', kap(8, 0).toFixed(4), '| 8/8 with 70:', kap(8, 70).toFixed(4), '| 3/8 with 10:', kap(3, 10).toFixed(4));
console.log('best achievable kappa by recall:', [8, 7, 6, 3].map((t) => `${t}/8 -> ${kap(t, 0).toFixed(4)} (${kappaLabel(kap(t, 0))})`).join(', '));

// ---- Figure 1: kappa against false positives, by recall ----
const fps = []; for (let x = 0; x <= 200; x += 4) fps.push(x);
const series = [8, 7, 6, 3].map((t) => ({ name: `found ${t} of 8`, x: fps, y: fps.map((x) => kap(t, x)), kind: 'line' }));
series.push({ name: 'the five models', x: MODELS.map((m) => m.fp), y: MODELS.map((m) => kap(m.tp, m.fp)), kind: 'dots', size: 3.4, colour: 'var(--ink)' });
const fig1 = figure(chart({
  title: 'Cohen’s kappa for a screener, 8 relevant papers in 500',
  xLabel: 'false positives (records flagged that the humans excluded)', yLabel: 'Cohen’s kappa',
  series, yDomain: [0, 1.0], xDomain: [0, 200],
  hlines: [{ y: kap(3, 10), text: 'DeepSeek V3, which missed 5 of the 8' }],
  width: 560, height: 320,
  desc: 'Four curves falling steeply from the left: kappa drops below 0.3 after about forty false positives even for a screener that finds every relevant paper.',
}), `Figure 1. Cohen’s kappa from the Review screening tool, over every 2 x 2 table that is possible at this prevalence. A screener that finds all 8 relevant papers scores kappa 1.00 only if it flags nothing else, and falls below DeepSeek V3’s 0.271 — which missed five of the eight — as soon as it flags more than ${f - 1} false positives. The black dots are the paper’s five models.`);

// ---- Figure 2: kappa says little about what a review loses ----
const dx = [], dy = [];
for (let t = 0; t <= 8; t++) for (let x = 0; x <= 150; x += 15) { dx.push(kap(t, x)); dy.push(8 - t); }
const fig2 = figure(chart({
  title: 'What kappa does not tell a reviewer',
  xLabel: 'Cohen’s kappa', yLabel: 'relevant papers missed (of 8)',
  series: [
    { name: 'every possible screener', x: dx, y: dy, kind: 'dots', size: 2, opacity: 0.55 },
    { name: 'the paper’s five models', x: MODELS.map((m) => kap(m.tp, m.fp)), y: MODELS.map((m) => m.fn), kind: 'dots', size: 3.6, colour: 'var(--ink)' },
  ],
  xDomain: [0, 0.65], yDomain: [-0.4, 8.4], yTicks: [0, 2, 4, 6, 8],
  width: 560, height: 300,
  desc: 'A cloud of points spread over the whole height of the chart at every value of kappa, so kappa does not order screeners by how many relevant papers they miss.',
}), 'Figure 2. The same arithmetic read the other way. Every dot is a screener that is possible with 8 relevant papers among 500 records (recall 0 to 8, false positives 0 to 150 in steps of 15). At any kappa between about 0.1 and 0.5 you can miss none of the relevant papers or almost all of them, so kappa does not order screeners by the error a systematic review cares about. The five published models (black) span 0.069 to 0.271 while their misses run from 0 to 5, in the wrong order.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'kappa', fig1);
md = inject(md, 'cloud', fig2);
fs.writeFileSync(ART, md);
console.log('figure bytes', fig1.length, fig2.length);
