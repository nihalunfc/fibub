// Figures for src/blog/discoveries/eye-blink-morse-speller-9-8-characters-a-minute-timing-ceiling.md, made with the
// Morse code translator's own maths (encode and schedule in src/lib/everyday/morse.ts, imported unchanged).
// Run: node scripts/blog-figures/eye-blink-morse-speller-9-8-characters-a-minute-timing-ceiling.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { encode, schedule, totalMs, ITU } from '../../src/lib/everyday/morse.ts';
const ART = new URL('../../src/blog/discoveries/eye-blink-morse-speller-9-8-characters-a-minute-timing-ceiling.md', import.meta.url);

// Paper: Raymond S, Pandiarajan VP, Udayakumar Y, Shivakumar S, Thiyam DB (2026), Eng. Proc. 163: 113,
// doi:10.3390/engproc2026163113 (CC BY 4.0). Windows: dot 80-500 ms, dash 500-1500 ms, letter gap 1500 ms, word gap 3000 ms.
// Test phrase THE QUICK BROWN FOX (19 characters, 16 letters). Table 2 (n = 10): accuracy 87.3, 91.8, 94.2, 95.6, overall 94.7;
// throughput 5.2, 7.1, 8.4, 9.8, overall 7.6 cpm; FP 6.4, 4.2, 3.1, 2.3, overall 3.9; FN 8.9, 5.7, 4.1, 3.4, overall 5.2.
const PHRASE = 'THE QUICK BROWN FOX', LETTER_GAP = 1500, WORD_GAP = 3000;
const morse = encode(PHRASE).morse;
const dots = (morse.match(/\./g) || []).length, dashes = (morse.match(/-/g) || []).length;
console.log('tool Morse:', morse, '| dots', dots, 'dashes', dashes);
// Farnsworth overall speed s that makes the tool's letter gap (3/19 of the extra time per PARIS word) equal 1500 ms at letter speed c.
const sFor = (c) => 60 / ((LETTER_GAP * 19) / 3 / 1000 + 37.2 / c);
// Entry time: the tool's schedule, plus one closing letter gap so the last letter is decoded (our assumption);
// 'paper' swaps the tool's word gaps (7/3 of the letter gap, 3500 ms) for the paper's 3000 ms.
function entry(c, text = morse) {
  const s = Math.min(c, sFor(c)), seg = schedule(text, c, s);
  const tool = totalMs(seg) + LETTER_GAP;
  const wg = Math.max(...seg.filter((g) => !g.on).map((g) => g.ms));
  const nWord = seg.filter((g) => !g.on && Math.abs(g.ms - wg) < 1e-6 && wg > LETTER_GAP + 1).length;
  return { s, tool, paper: tool - nWord * (wg - WORD_GAP), wg, nWord, lg: seg.filter((g) => !g.on).map((g) => g.ms).sort((a, b) => b - a)[nWord] };
}
const cpm = (n, ms) => n / (ms / 60000);
for (const c of [7.2, 6, 4.8, 4, 3, 2.4]) {
  const e = entry(c);
  console.log(`letter speed ${c} WPM: dot ${(1200 / c).toFixed(0)} ms, dash ${(3600 / c).toFixed(0)} ms, overall ${e.s.toFixed(3)} WPM, letter gap ${e.lg.toFixed(0)}, word gap ${e.wg.toFixed(0)} x${e.nWord}; phrase ${(e.tool / 1000).toFixed(2)} s (tool) ${(e.paper / 1000).toFixed(2)} s (3000 ms word gaps); cpm 16 letters ${cpm(16, e.tool).toFixed(2)}/${cpm(16, e.paper).toFixed(2)}, 19 chars ${cpm(19, e.tool).toFixed(2)}/${cpm(19, e.paper).toFixed(2)}`);
}
console.log('2.4 WPM plain PARIS (no Farnsworth): segments', [...new Set(schedule(morse, 2.4, 2.4).map((g) => (g.on ? 'on ' : 'off ') + g.ms.toFixed(0)))].join(', '));
for (const [k, v] of [['baseline', 5.2], ['session 2', 7.1], ['session 3', 8.4], ['session 4', 9.8], ['overall', 7.6]]) console.log(`${k}: ${v} cpm = ${(60 / v).toFixed(2)} s per character = ${(v / 5).toFixed(2)} WPM by the 5-character word; phrase of 19 in ${(19 / v * 60).toFixed(1)} s, 16 letters in ${(16 / v * 60).toFixed(1)} s`);
const e24 = entry(2.4);
console.log('session 4 against slowest-legal ceiling (16 letters, 3000 ms gaps):', (9.8 / cpm(16, e24.paper) * 100).toFixed(1), '%; against 300 ms dots:', (9.8 / cpm(16, entry(4).paper) * 100).toFixed(1), '%');
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
console.log('Table 2 means of the four sessions: accuracy', mean([87.3, 91.8, 94.2, 95.6]).toFixed(2), '(printed 94.7); sessions 2-4', mean([91.8, 94.2, 95.6]).toFixed(2), '; throughput', mean([5.2, 7.1, 8.4, 9.8]).toFixed(3), '(7.6); FP', mean([6.4, 4.2, 3.1, 2.3]).toFixed(3), '(3.9); FN', mean([8.9, 5.7, 4.1, 3.4]).toFixed(3), '(5.2)');
// Per-letter entry time at the paper's slow edge (2.4 WPM PARIS = 500 ms dot) and at 300 ms dots, closing gap included.
const L = Object.keys(ITU).filter((k) => /[A-Z]/.test(k));
const per = (c) => L.map((k) => (totalMs(schedule(ITU[k], c, Math.min(c, sFor(c)))) + LETTER_GAP) / 1000);
const p24 = per(2.4), p4 = per(4);
console.log('per-letter s at 2.4 WPM:', L.map((k, i) => k + ' ' + p24[i].toFixed(1)).join(', '));
console.log('per-letter s at 4 WPM:', L.map((k, i) => k + ' ' + p4[i].toFixed(1)).join(', '));
console.log('check-it-yourself: letter 4, overall 3.2 ->', (totalMs(schedule(morse, 4, 3.2)) / 1000).toFixed(2), 's; letter 2.4, overall 2.4 ->', (totalMs(schedule(morse, 2.4, 2.4)) / 1000).toFixed(2), 's');

const cs = Array.from({ length: 49 }, (_, i) => 2.4 + i * 0.1);
const dotOf = (c) => 1200 / c;
const fig1 = chart({
  title: 'Fastest entry the timing windows allow, THE QUICK BROWN FOX',
  xLabel: 'Dot blink length (ms); dash is 3 dots', yLabel: 'Characters per minute',
  series: [
    { name: '19 characters, spaces counted', kind: 'line', x: cs.map(dotOf), y: cs.map((c) => +cpm(19, entry(c).paper).toFixed(3)) },
    { name: '16 letters only', kind: 'line', dash: '6 4', x: cs.map(dotOf), y: cs.map((c) => +cpm(16, entry(c).paper).toFixed(3)) },
  ],
  xDomain: [150, 500], yDomain: [0, 25], xTicks: [150, 200, 250, 300, 350, 400, 450, 500], yTicks: [0, 5, 10, 15, 20, 25],
  hlines: [{ y: 9.8, text: 'session 4: 9.8 cpm' }, { y: 5.2, text: 'baseline: 5.2 cpm' }],
  desc: 'With the paper\'s fixed 1500 ms letter gap and 3000 ms word gap, the fastest possible entry of the test phrase falls from about 23 characters a minute with 167 ms dots to about 12.5 with 500 ms dots. The best session mean, 9.8, sits below even the slowest ceiling.',
});
const xi = L.map((_, i) => i);
const fig2 = chart({
  title: 'Time to enter each letter, closing pause included',
  xLabel: 'Letter', yLabel: 'Seconds',
  series: [
    { name: '500 ms dots (2.4 WPM)', kind: 'dots', size: 3.5, x: xi, y: p24.map((v) => +v.toFixed(3)) },
    { name: '300 ms dots (4 WPM)', kind: 'dots', size: 3.5, x: xi, y: p4.map((v) => +v.toFixed(3)) },
  ],
  xDomain: [-0.6, 25.6], yDomain: [0, 10], xTicks: xi, xFmt: (i) => L[i], yTicks: [0, 2, 4, 6, 8, 10],
  hlines: [{ y: 60 / 9.8, text: '9.8 cpm = 6.1 s a character' }],
  desc: 'Seconds to blink each letter A to Z in Morse and wait out the 1500 ms letter gap, at 500 ms and 300 ms dots. E takes 2.0 s at 500 ms dots, the longest letters (J, Q, Y) 8.0 s.',
});
if (!fs.existsSync(ART)) process.exit(0);
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ceiling', figure(fig1, 'Figure 1. The fastest the test phrase can be entered when every dot, dash and pause is exactly as long as the paper\'s windows require, for dot blinks from 167 ms (dash 500 ms) to 500 ms (dash 1500 ms). Timing from the Morse code translator\'s schedule, with the word gaps set to the paper\'s 3000 ms and one closing letter gap added.'));
md = inject(md, 'letters', figure(fig2, 'Figure 2. Seconds per letter under the paper\'s windows: the letter\'s blinks and gaps from the Morse code translator, plus the 1500 ms pause that ends a letter. Made with the tool\'s ITU table and schedule.'));
fs.writeFileSync(ART, md);
