// Figure for src/blog/guides/interview-practice.md, made with the Interview practice tool's own code
// (src/lib/everyday/interview-practice.ts: BANK, pool, pick, fmt, secs). Run: node scripts/blog-figures/interview-practice-guide.mjs
// pick() takes a random number source, so we pass a seeded one here to make the chart repeatable.
import fs from 'node:fs';
import { BANK, pool, pick, fmt, secs } from '../../src/lib/everyday/interview-practice.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/interview-practice.md', import.meta.url);
let seed = 20261206; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const RUNS = 2000, PRESSES = 80;
function seen(qs) {
  const avg = new Array(PRESSES).fill(0); let toAll = 0;
  for (let r = 0; r < RUNS; r++) {
    const s = new Set(); let last = '', done = 0;
    for (let k = 0; k < PRESSES; k++) { last = pick(qs, last, rnd); s.add(last); avg[k] += s.size; if (!done && s.size === qs.length) done = k + 1; }
    toAll += done || PRESSES;
  }
  return { avg: avg.map((v) => +(v / RUNS).toFixed(2)), toAll: toAll / RUNS };
}
const beh = pool('behavioural', '', false), any = pool('all', '', false);
const B = seen(beh), A = seen(any);
const x = Array.from({ length: PRESSES }, (_, i) => i + 1);
console.log(JSON.stringify({ sizes: Object.fromEntries(Object.entries(BANK).map(([k, v]) => [k, v.qs.length])), any: any.length, behAt10: B.avg[9], behAt20: B.avg[19], behAll: B.toAll, anyAt20: A.avg[19], anyAt52: A.avg[51], fmt90: fmt(90), fmt45: fmt(45), th: secs('45', 0, 600, 30), an: secs('5', 10, 1800, 120) }));
const svg = chart({
  title: 'New questions seen as you keep pressing New question', xLabel: 'Presses of New question', yLabel: 'Different questions seen',
  series: [
    { name: `Behavioural (${beh.length})`, kind: 'line', x, y: B.avg },
    { name: `Any type (${any.length})`, kind: 'line', x, y: A.avg },
  ],
  xDomain: [1, PRESSES], yDomain: [0, 55],
  desc: `After 10 presses you have seen ${B.avg[9]} of the ${beh.length} behavioural questions on average; after 20 presses of Any type, ${A.avg[19]} of ${any.length}.`, height: 280,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'seen', figure(svg, `Average number of different questions met after each press, from ${RUNS} simulated practice runs per line using the tool's pick() (which never repeats the question just shown). Random picks mean some questions come up twice before others appear once.`));
fs.writeFileSync(ART, md);
console.log('Chart written:', (svg.length / 1024).toFixed(1) + ' KB');
