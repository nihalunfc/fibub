// Figures for src/blog/discoveries/human-random-digits-27-percent-predictable-secure-generator-stays-at-11.md.
// The digits come from the Random number generator's own maths: below() and the whole-number branch of pickNumbers()
// live inside src/tools/random-number-generator/Tool.astro, so they are copied here line for line (keep in step).
// The predictor is our reading of the paper's pattern-based method (Schulz et al. 2012, PLoS ONE 7: e41531).
// Run: node scripts/blog-figures/human-random-digits-27-percent-predictable-secure-generator-stays-at-11.mjs [--quick]
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
const ART = new URL('../../src/blog/discoveries/human-random-digits-27-percent-predictable-secure-generator-stays-at-11.md', import.meta.url);
const QUICK = process.argv.includes('--quick');

// --- copied from src/tools/random-number-generator/Tool.astro ---
// Fair random whole number from 0 to n-1 (n up to 2^32), no modulo bias.
const below = (n) => {
  const buf = new Uint32Array(1);
  const limit = 4294967296 - (4294967296 % n);
  do crypto.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % n;
};
// pickNumbers() with lowest 1, highest 9, how many 300, 0 decimal places, repeats allowed, not sorted:
const pickDigits = (lo = 1, hi = 9, count = 300, dp = 0) => {
  const step = Math.pow(10, dp);
  const a = Math.ceil(lo * step - 1e-9), b = Math.floor(hi * step + 1e-9);
  const span = b - a + 1;
  const ints = [];
  for (let i = 0; i < count; i++) ints.push(below(span));
  return ints.map((k) => (a + k) / step);
};
// --- end of copy ---

// The paper's predictor (our reading). A pattern is h past digits plus a candidate next digit (length n = h + 1).
// Exact version: count how often each pattern occurs in the training sequence; guess the most frequent continuation;
// ties (including a history never seen) broken at random with the tool's below(). h = 0 is the majority classifier.
function predictExact(train, test, h) {
  const counts = new Map();
  for (let i = 0; i + h < train.length; i++) { const k = train.slice(i, i + h + 1).join(''); counts.set(k, (counts.get(k) ?? 0) + 1); }
  let hits = 0, n = 0;
  for (let k = h; k < test.length; k++) {
    const hist = test.slice(k - h, k).join('');
    let best = -1, cands = [];
    for (let j = 1; j <= 9; j++) { const c = counts.get(hist + j) ?? 0; if (c > best) { best = c; cands = [j]; } else if (c === best) cands.push(j); }
    if (cands[below(cands.length)] === test[k]) hits++;
    n++;
  }
  return hits / n;
}
// Fuzzy version, closer to the paper's text: score of a pattern = sum over every training window of the same length of
// 1 / (1 + Damerau-Levenshtein distance). The "1 +" is our assumption (the paper writes "inverse" distances).
function osa(a, b) {
  const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, (_, i) => { const r = new Array(m + 1).fill(0); r[0] = i; return r; });
  for (let j = 0; j <= m; j++) d[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
    d[i][j] = v;
  }
  return d[n][m];
}
function predictFuzzy(train, test, h) {
  const wins = []; for (let i = 0; i + h < train.length; i++) wins.push(train.slice(i, i + h + 1));
  const cache = new Map();
  const score = (p) => { const key = p.join(''); if (cache.has(key)) return cache.get(key); let s = 0; for (const w of wins) s += 1 / (1 + osa(p, w)); cache.set(key, s); return s; };
  let hits = 0, n = 0;
  for (let k = h; k < test.length; k++) {
    const hist = test.slice(k - h, k);
    let best = -1, cands = [];
    for (let j = 1; j <= 9; j++) { const s = score([...hist, j]); if (s > best + 1e-12) { best = s; cands = [j]; } else if (Math.abs(s - best) <= 1e-12) cands.push(j); }
    if (cands[below(cands.length)] === test[k]) hits++;
    n++;
  }
  return hits / n;
}
// One study as in the paper: 20 people, two 300-digit series each, each series predicts the other (40 rates per h).
function study(pred, H) {
  const people = Array.from({ length: 20 }, () => [pickDigits(), pickDigits()]);
  return H.map((h) => people.flatMap(([a, b]) => [pred(a, b, h), pred(b, a, h)]));
}
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const H = [0, 1, 2, 3, 4, 5, 6, 7];

// Binomial chance band for one series: 300 - h predictions at p = 1/9.
const lgam = (z) => { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
const pmf = (k, n, p) => Math.exp(lgam(n + 1) - lgam(k + 1) - lgam(n - k + 1) + k * Math.log(p) + (n - k) * Math.log(1 - p));
const quant = (n, p, q) => { let c = 0; for (let k = 0; k <= n; k++) { c += pmf(k, n, p); if (c >= q) return k; } return n; };
const n0 = 300;
console.log('chance 1/9 =', (100 / 9).toFixed(2), '%; SD of one 300-guess rate', (100 * Math.sqrt((1 / 9) * (8 / 9) / n0)).toFixed(2), '%; SD of a 40-run mean', (100 * Math.sqrt((1 / 9) * (8 / 9) / n0 / 40)).toFixed(3), '%');
console.log('95 % band for one series of 300:', quant(n0, 1 / 9, 0.025), '-', quant(n0, 1 / 9, 0.975), 'hits =', (100 * quant(n0, 1 / 9, 0.025) / n0).toFixed(1), '-', (100 * quant(n0, 1 / 9, 0.975) / n0).toFixed(1), '%');
console.log('hits needed for 27 % of 293 guesses (h = 7):', Math.round(0.27 * 293), '; z of the paper\'s mean 27 % over 40 runs:', ((0.27 - 1 / 9) / Math.sqrt((1 / 9) * (8 / 9) / 293 / 40)).toFixed(1), '; z of 14 % at h = 0:', ((0.14 - 1 / 9) / Math.sqrt((1 / 9) * (8 / 9) / 300 / 40)).toFixed(1));
console.log('P(one series of 300 reaches 14 % or more by chance):', (() => { let s = 0; for (let k = 42; k <= 300; k++) s += pmf(k, 300, 1 / 9); return s.toFixed(3); })());

// Many studies with the exact predictor (fast).
const NS = QUICK ? 5 : 200;
const means = H.map(() => []), tops = [], maxMeans = [];
for (let s = 0; s < NS; s++) {
  const r = study(predictExact, H);
  r.forEach((v, i) => means[i].push(mean(v)));
  tops.push(Math.max(...r.slice(3).flat()));       // best single series for h > 2, as the paper reports its 46 %
  maxMeans.push(Math.max(...r.map(mean)));          // best mean over h, as the paper reports its 27 %
}
console.log(`exact predictor, ${NS} simulated studies of 20 people x 2 series:`);
H.forEach((h, i) => console.log(`  h=${h}: mean ${(100 * mean(means[i])).toFixed(2)} %, study-to-study range ${(100 * Math.min(...means[i])).toFixed(2)}-${(100 * Math.max(...means[i])).toFixed(2)} %`));
const srt = (v) => [...v].sort((a, b) => a - b), pct = (v, q) => srt(v)[Math.floor(q * (v.length - 1))];
console.log('  best mean over h (chosen after the fact): median', (100 * pct(maxMeans, 0.5)).toFixed(2), '%, 95th pct', (100 * pct(maxMeans, 0.95)).toFixed(2), '%, max', (100 * Math.max(...maxMeans)).toFixed(2), '%');
console.log('  best single series, h > 2: median', (100 * pct(tops, 0.5)).toFixed(2), '%, 95th pct', (100 * pct(tops, 0.95)).toFixed(2), '%, max', (100 * Math.max(...tops)).toFixed(2), '%');

// One study with the fuzzy predictor (slow), for the figure.
const fz = study(predictFuzzy, QUICK ? [0, 2] : H);
const fzMean = fz.map(mean);
(QUICK ? [0, 2] : H).forEach((h, i) => console.log(`fuzzy predictor, one study, h=${h}: mean ${(100 * fzMean[i]).toFixed(2)} %, lowest ${(100 * Math.min(...fz[i])).toFixed(1)} %, highest ${(100 * Math.max(...fz[i])).toFixed(1)} %`));
if (QUICK) process.exit(0);

// Figure 1: mean prediction rate against history length. Paper: 14 % at h = 0 rising to 27 % at h = 7 (only the two
// ends are printed in the text, so only those are drawn). Tool digits: simulated.
const ex = means.map(mean);
const fig1 = chart({
  title: 'Predicting the next digit: people against the secure generator',
  xLabel: 'History used by the predictor (digits)', yLabel: 'Next digit guessed right (%)',
  series: [
    { name: 'People (paper, h = 0 and 7)', kind: 'dots', x: [0, 7], y: [14, 27], size: 5 },
    { name: 'Tool digits, exact patterns (200 studies)', kind: 'line', x: H, y: ex.map((v) => 100 * v) },
    { name: 'Tool digits, fuzzy patterns (1 study)', kind: 'line', dash: '6 4', x: H, y: fzMean.map((v) => 100 * v) },
  ],
  xDomain: [0, 7], yDomain: [0, 30], xTicks: H, yTicks: [0, 5, 10, 15, 20, 25, 30],
  hlines: [{ y: 100 / 9, text: 'chance, 1 in 9' }],
  desc: `People's digits were 14 % predictable with no history and 27 % with 7 digits of history. Digits from the Random number generator stay at chance, ${(100 * Math.min(...ex)).toFixed(1)} to ${(100 * Math.max(...ex)).toFixed(1)} %, at every history length.`,
});
// Figure 2: spread of single-series rates for tool digits at h = 7 against the paper's individual range 14 to 46 %.
const all7 = [];
for (let s = 0; s < 25; s++) all7.push(...study(predictExact, [7])[0]);
const bins = Array.from({ length: 24 }, (_, i) => i * 2); // 0..46 %
const counts = bins.map((b) => all7.filter((v) => 100 * v >= b && 100 * v < b + 2).length);
console.log('figure 2: ', all7.length, 'series; lowest', (100 * Math.min(...all7)).toFixed(1), '%;', 'series at h = 7; share at or above 14 %:', (100 * all7.filter((v) => v >= 0.14).length / all7.length).toFixed(1), '%; highest', (100 * Math.max(...all7)).toFixed(1), '%');
const fig2 = chart({
  title: 'One series at a time (history 7): 1,000 series of tool digits',
  xLabel: 'Next digit guessed right (%)', yLabel: 'Number of series',
  series: [{ name: 'Tool digits', kind: 'step', x: bins.concat(48), y: counts.concat(0) }],
  xDomain: [0, 48], yDomain: [0, Math.ceil(Math.max(...counts) / 50) * 50], xTicks: [0, 11, 14, 27, 46],
  bands: [{ x0: 14, x1: 46, text: 'people: 14 to 46 %' }],
  desc: `Single 300-digit series from the Random number generator are guessed right ${(100 * Math.min(...all7)).toFixed(0)} to ${(100 * Math.max(...all7)).toFixed(0)} % of the time at a history of 7. The paper's people ranged from 14 to 46 %.`,
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'mean', figure(fig1, 'Figure 1. Mean share of next digits guessed right. Dots: the paper\'s 20 people (the text prints only the two ends). Lines: digits 1 to 9 from the Random number generator\'s own code, predicted with our reading of the paper\'s method, exact pattern counts (200 simulated studies) and fuzzy Damerau-Levenshtein scores (one study). Chance is 1 in 9.'));
md = inject(md, 'spread', figure(fig2, 'Figure 2. How predictable single 300-digit series of tool digits are at a history of 7 (1,000 series, exact pattern counts). The shaded band is the range the paper reports for its people.'));
fs.writeFileSync(ART, md);
console.log('svg bytes', fig1.length, fig2.length);
