// Figures for src/blog/discoveries/coin-flips-land-same-side-50-8-percent-350757-flips-fair-coin-check.md.
// The flips come from the Dice roller's coin tab. Its below() and the coin line live inside
// src/tools/dice-roller/Tool.astro, so they are copied here line for line (keep in step with that file).
// Paper: Bartoš F, Sarafoglou A, Godmann HR et al. (2025), JASA 120: 2118-2127, doi:10.1080/01621459.2025.2516210 (CC BY 4.0).
// Run: node scripts/blog-figures/coin-flips-land-same-side-50-8-percent-350757-flips-fair-coin-check.mjs [--quick]
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/coin-flips-land-same-side-50-8-percent-350757-flips-fair-coin-check.md', import.meta.url);
const QUICK = process.argv.includes('--quick');

// --- copied from src/tools/dice-roller/Tool.astro ---
const below = (n) => {
  const buf = new Uint32Array(1);
  const limit = 4294967296 - (4294967296 % n);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
};
const flipCoins = (n) => Array.from({ length: n }, () => below(2) === 0); // true = heads (coin tab)
// --- end of copy ---

const N = 350757, SAME = 178079, HEADS = 175421;
const N_EX = 338985, SAME_EX = 171517, HEADS_EX = 169635;
const wald = (k, n) => { const p = k / n, se = Math.sqrt(p * (1 - p) / n); return [p, p - 1.96 * se, p + 1.96 * se]; };
const z = (k, n) => (k - n / 2) / Math.sqrt(n / 4);
const f4 = (v) => v.toFixed(4);
console.log('same side', wald(SAME, N).map(f4).join(' '), 'z', z(SAME, N).toFixed(2), '; heads', wald(HEADS, N).map(f4).join(' '), 'z', z(HEADS, N).toFixed(2));
console.log('excluding 4 people:', wald(SAME_EX, N_EX).map(f4).join(' '), 'z', z(SAME_EX, N_EX).toFixed(2), '; heads', f4(HEADS_EX / N_EX));
const rmN = N - N_EX, rmS = SAME - SAME_EX, rmH = HEADS - HEADS_EX;
console.log('the 4 removed people together:', rmN, 'flips,', rmS, 'same side =', f4(rmS / rmN), 'z', z(rmS, rmN).toFixed(2), ';', rmH, 'heads =', f4(rmH / rmN), 'z', z(rmH, rmN).toFixed(2));
console.log('Larwood and Ku: same', 10231 + 10014, 'of 40000 =', f4((10231 + 10014) / 40000), 'z', z(20245, 40000).toFixed(2), '; combined', SAME + 20245, 'of', N + 40000, '=', f4((SAME + 20245) / (N + 40000)));
console.log('McGaw: 4171 of 8200 =', f4(4171 / 8200), 'z', z(4171, 8200).toFixed(2));
console.log('highest person 1682/2800 =', f4(1682 / 2800), 'z', z(1682, 2800).toFixed(2), '; lowest 780/1600 =', f4(780 / 1600), 'z', z(780, 1600).toFixed(2));
console.log('phases add up:', 75036 + 203440 + 72281, 'flips;', 5 + 35 + 7, 'people in the three phases');
for (const p of [SAME / N, 0.5095, 0.5098, 0.5148]) console.log(`$1 bet 1000 times at p=${f4(p)}: expected gain $${(1000 * (2 * p - 1)).toFixed(1)}`);
// Flips needed to detect p against 0.5 (two-sided 5 %, 80 % and 95 % power): closed form.
const need = (p, zb) => Math.ceil(((1.96 * 0.5 + zb * Math.sqrt(p * (1 - p))) / (p - 0.5)) ** 2);
for (const p of [0.508, 0.5077, 0.506]) console.log(`flips to detect ${p}: 80 % power ${need(p, 0.8416)}, 95 % power ${need(p, 1.6449)}`);
console.log('fair-coin 95 % band at 350,757 flips: +/-', (100 * 1.96 * 0.5 / Math.sqrt(N)).toFixed(3), 'points; at 10,000: +/-', (100 * 1.96 * 0.5 / 100).toFixed(2), '; band edge equals 0.8 points at n =', Math.ceil((1.96 * 0.5 / 0.008) ** 2));

// Simulated studies: each flip starts on a side chosen by the tool and lands on a side chosen by the tool.
const NS = QUICK ? 3 : 100;
const sameP = [], headsP = [];
let run = null;
for (let s = 0; s < NS; s++) {
  const start = flipCoins(N), land = flipCoins(N);
  let same = 0, heads = 0;
  const running = [];
  for (let i = 0; i < N; i++) { if (start[i] === land[i]) same++; if (land[i]) heads++; if (s === 0) running.push(same); }
  sameP.push(same / N); headsP.push(heads / N);
  if (s === 0) run = running;
}
const mn = (v) => v.reduce((a, b) => a + b, 0) / v.length, sd = (v) => Math.sqrt(v.reduce((a, b) => a + (b - mn(v)) ** 2, 0) / (v.length - 1));
console.log(`${NS} simulated studies of ${N} tool flips: same side mean ${(100 * mn(sameP)).toFixed(3)} %, SD ${(100 * sd(sameP)).toFixed(3)}, range ${(100 * Math.min(...sameP)).toFixed(3)}-${(100 * Math.max(...sameP)).toFixed(3)} %; heads range ${(100 * Math.min(...headsP)).toFixed(3)}-${(100 * Math.max(...headsP)).toFixed(3)} %`);
console.log('largest simulated same-side excess is', ((Math.max(...sameP) - 0.5) / (SAME / N - 0.5) * 100).toFixed(0), '% of the paper\'s excess');
console.log('one run after 1000 / 10000 / 100000 / all flips:', [1000, 10000, 100000, N].map((n) => (100 * run[n - 1] / n).toFixed(2)).join(' / '), '%');
if (QUICK) process.exit(0);

// Figure 1: the 100 simulated studies against the paper's estimates.
const lo = 49.7, w = 0.02, nb = Math.round((51.0 - lo) / w);
const bx = Array.from({ length: nb + 1 }, (_, i) => +(lo + i * w).toFixed(2));
const cnt = bx.map((b) => sameP.filter((p) => 100 * p >= b && 100 * p < b + w).length);
const fig1 = chart({
  title: 'Same-side share in 350,757 flips: 100 runs of the tool\'s coin',
  xLabel: 'Flips that landed on the side they started (%)', yLabel: 'Simulated studies',
  series: [{ name: 'Tool coin, 100 simulated studies', kind: 'step', x: bx, y: cnt }],
  xDomain: [49.7, 51.0], yDomain: [0, Math.max(...cnt) + 2], xTicks: [49.8, 50, 50.2, 50.4, 50.6, 50.8, 51.0],
  vlines: [{ x: 100 * SAME / N, text: 'paper 50.77 %', left: false }, { x: 100 * SAME_EX / N_EX, text: 'without 4 people 50.60 %', left: true, dy: 16 }],
  desc: `A hundred simulated studies of 350,757 flips with the Dice roller's fair coin land between ${(100 * Math.min(...sameP)).toFixed(2)} and ${(100 * Math.max(...sameP)).toFixed(2)} % same side. The paper's 50.77 % is far outside that range, and so is 50.60 % without the four strongest flippers.`,
});
// Figure 2: one long run of tool flips, running same-side share against the number of flips (log steps), with the
// fair-coin 95 % band and the paper's estimate.
const xs = []; for (let e = 2; e <= Math.log10(N) + 1e-9; e += 0.05) xs.push(Math.min(N, Math.round(10 ** e))); if (xs[xs.length - 1] !== N) xs.push(N);
const lx = xs.map((n) => +Math.log10(n).toFixed(3));
const fig2 = chart({
  title: 'How many flips does it take to see 50.8 %?',
  xLabel: 'Flips so far (log scale: 2 = 100, 4 = 10,000)', yLabel: 'Same side (%)',
  series: [
    { name: 'Tool coin, one run', kind: 'line', x: lx, y: xs.map((n) => +(100 * run[n - 1] / n).toFixed(3)) },
    { name: 'Fair-coin 95 % band', kind: 'line', dash: '6 4', colour: 'var(--muted)', x: lx, y: xs.map((n) => +(50 + 98 / Math.sqrt(n)).toFixed(3)) },
    { name: '', noLegend: true, kind: 'line', dash: '6 4', colour: 'var(--muted)', x: lx, y: xs.map((n) => +(50 - 98 / Math.sqrt(n)).toFixed(3)) },
  ],
  xDomain: [2, 5.6], yDomain: [45, 55], xTicks: [2, 3, 4, 5], yTicks: [45, 47.5, 50, 52.5, 55],
  hlines: [{ y: 100 * SAME / N, text: 'paper 50.77 %' }],
  desc: 'The fair-coin band narrows with the square root of the number of flips. At 10,000 flips it is still plus or minus 0.98 points, wider than the effect; at 350,757 flips it is plus or minus 0.17 points.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'runs', figure(fig1, 'Figure 1. One hundred simulated studies, each of 350,757 flips with the Dice roller\'s coin (both the starting side and the landing side picked by the tool). Dashed lines: the paper\'s pooled estimate, and the estimate after dropping the four people above 53 %.'));
md = inject(md, 'band', figure(fig2, 'Figure 2. One run of 350,757 tool flips: the share that landed on their starting side after each number of flips (log scale), the fair-coin 95 % band (50 ± 98/√n %), and the paper\'s 50.77 %.'));
fs.writeFileSync(ART, md);
console.log('svg bytes', fig1.length, fig2.length);
