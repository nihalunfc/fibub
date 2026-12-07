// Figures for src/blog/discoveries/fingertype-thumb-typing-10-63-wpm-character-count-convention.md, made with the
// Typing test's own maths (typingStats in src/lib/money3/typing.ts, imported unchanged).
// Run: node scripts/blog-figures/fingertype-thumb-typing-10-63-wpm-character-count-convention.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { typingStats } from '../../src/lib/money3/typing.ts';
const ART = new URL('../../src/blog/discoveries/fingertype-thumb-typing-10-63-wpm-character-count-convention.md', import.meta.url);

// Paper: Jia N, Sun M, Li Y, Tian Y, Sun T (2026), Sensors 26(3): 897, doi:10.3390/s26030897 (CC BY 4.0).
// Eq. 3: WPM = (|T| - 1) / S x 60 x 1/5, S = seconds from the first input event to the last. Mean |T| = 29.04.
const T = 29.04, TTAP = 0.807, ALPHA = 2.28;
const paperWpm = (chars, s) => ((chars - 1) / s) * 60 / 5;
const S = (wpm) => ((T - 1) * 12) / wpm; // seconds per phrase implied by a printed WPM
// The tool on the same typing: a run of 100 average phrases (2904 characters, all correct) in 100 x S seconds.
const toolOn = (secPerPhrase) => typingStats('a'.repeat(2904), 'a'.repeat(2904), 100 * secPerPhrase);
const ROWS = [['FingerType, block 1', 5.88], ['FingerType, block 6', 10.63], ['Touch, block 6', 11.64], ['Controller, block 6', 13.70]];
for (const [k, w] of ROWS) { const s = S(w), r = toolOn(s); console.log(`${k}: paper ${w} WPM -> ${s.toFixed(2)} s per phrase -> tool gross ${r.gross.toFixed(2)} WPM, net ${r.net.toFixed(2)}, accuracy ${r.accuracy}`); }
console.log('ratio |T|/(|T|-1) =', (T / (T - 1)).toFixed(4));
console.log('gain block 1 -> 6:', ((10.63 / 5.88 - 1) * 100).toFixed(2), '% (rounding range', ((10.625 / 5.885 - 1) * 100).toFixed(2), 'to', ((10.635 / 5.875 - 1) * 100).toFixed(2), '%; paper 80.89 %)');
console.log('repeated-measures df for 24 people x 6 blocks: (', 6 - 1, ',', (6 - 1) * (24 - 1), ')');
// Eq. 7 and 8: per-character time t = P t_tap + (1 - P)(t_tap + alpha t_tap) = t_tap (3.28 - 2.28 P); S = |T| x mean t.
const sigmaFor = (wpm, n = T - 1) => (n * 12) / (T * TTAP * wpm); // the frequency-weighted (3.28 - 2.28 P) term
const Pof = (sig) => (1 + ALPHA - sig) / ALPHA;
const sig = sigmaFor(11.02);
console.log('Eq. 8 inverted from 11.02 WPM: weighted term', sig.toFixed(4), '-> mean P(correct tap)', Pof(sig).toFixed(4));
console.log('measured 10.63 WPM would need mean P', Pof(sigmaFor(10.63)).toFixed(4));
const eq7S = T * TTAP * sig; // seconds per phrase the model predicts
const rModel = toolOn(eq7S);
console.log('Eq. 7 time per phrase', eq7S.toFixed(2), 's; Eq. 8 (|T|-1 over |T| taps)', paperWpm(T, eq7S).toFixed(2), 'WPM; tool gross on that time', rModel.gross.toFixed(2), 'WPM; consistent count (|T|-1 taps over |T|-1)', (12 / (TTAP * sig)).toFixed(2));
console.log('gaps to measured 10.63:', ((11.02 / 10.63 - 1) * 100).toFixed(1), '% and', ((12 / (TTAP * sig) / 10.63 - 1) * 100).toFixed(1), '%');
console.log('no-error ceiling: Eq. 8', paperWpm(T, T * TTAP).toFixed(2), 'WPM; tool', toolOn(T * TTAP).gross.toFixed(2), 'WPM');
for (const n of [10, 20, 29, 43, 100, 200, 300]) { const s = ((n - 1) * 12) / 10; console.log(`passage ${n} chars typed at 10 WPM (research count): tool says ${typingStats('a'.repeat(n), 'a'.repeat(n), s).gross.toFixed(2)} (+${((n / (n - 1) - 1) * 100).toFixed(2)} %)`); }
const p = 'the quick brown fox jumps over the lazy dog';
const ex = typingStats(p, p, 20), ex2 = typingStats(p, p.replace('fox', 'fax'), 20);
console.log('check: 43 chars in 20 s: tool gross', ex.gross.toFixed(1), 'research', paperWpm(43, 20).toFixed(1), '; with fax: net', ex2.net.toFixed(1), 'accuracy', ex2.accuracy.toFixed(1));

const ns = Array.from({ length: 60 }, (_, i) => 5 + i * 5);
const fig1 = chart({
  title: 'How much higher the typing-test count reads, by passage length',
  xLabel: 'Characters in the passage', yLabel: 'Tool WPM above research WPM (%)',
  series: [
    { name: 'Gap', kind: 'line', x: ns, y: ns.map((n) => { const s = ((n - 1) * 12) / 10; return +((typingStats('a'.repeat(n), 'a'.repeat(n), s).gross / 10 - 1) * 100).toFixed(3); }) },
    { name: 'FingerType phrases', kind: 'dots', x: [29.04], y: [+((T / (T - 1) - 1) * 100).toFixed(2)], size: 4, colour: 'var(--ink)', noLegend: true, label: { text: 'mean phrase, 29.04 characters: +3.6 %' } },
  ],
  xDomain: [0, 300], yDomain: [0, 12], xTicks: [0, 50, 100, 150, 200, 250, 300], yTicks: [0, 2, 4, 6, 8, 10, 12],
  vlines: [{ x: 200, text: 'a 1-minute test at 40 WPM', left: true }],
  desc: 'The typing test divides all characters by the time from first to last key; research text-entry studies subtract one character. The gap is 1/(n-1): 3.6 % for a 29-character phrase, 0.5 % for 200 characters.',
});
const Ps = Array.from({ length: 41 }, (_, i) => 0.6 + i * 0.01);
const fig2 = chart({
  title: 'FingerType model: predicted speed against tap accuracy',
  xLabel: 'Mean chance a tap is right first time', yLabel: 'Words per minute',
  series: [
    { name: 'Eq. 8 as printed', kind: 'line', x: Ps, y: Ps.map((P) => +paperWpm(T, T * TTAP * (1 + ALPHA - ALPHA * P)).toFixed(3)) },
    { name: 'Same time, counted like Eq. 3 (tool)', kind: 'line', dash: '6 4', x: Ps, y: Ps.map((P) => +toolOn(T * TTAP * (1 + ALPHA - ALPHA * P)).gross.toFixed(3)) },
  ],
  xDomain: [0.6, 1], yDomain: [6, 16], xTicks: [0.6, 0.7, 0.8, 0.9, 1], yTicks: [6, 8, 10, 12, 14, 16],
  hlines: [{ y: 10.63, text: 'measured, block 6: 10.63' }], vlines: [{ x: +Pof(sig).toFixed(4), text: 'P = 0.867', left: true }],
  desc: 'Predicted words per minute from the paper\'s keystroke model as the share of right first taps rises from 0.6 to 1. At the paper\'s implied 0.867 the printed equation gives 11.02 and the consistent count 11.41, against 10.63 measured.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'gap', figure(fig1, 'Figure 1. The Typing test divides every character typed by the time from the first key to the last; text-entry research divides one character fewer. The gap is 1/(n − 1): large for short phrases, small for a timed test. Made with the tool\'s typingStats.'));
md = inject(md, 'model', figure(fig2, 'Figure 2. The paper\'s keystroke model (807 ms per tap, a missed tap costing 2.28 more) as a function of how often a tap is right first time. Solid: Eq. 8 as printed. Dashed: the same predicted time counted with one character fewer per interval, which is also what the Typing test reports. Our recomputation.'));
fs.writeFileSync(ART, md);
