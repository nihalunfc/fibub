// Figures for src/blog/discoveries/adaptive-huffman-compression-ratio-longest-codeword.md, made with the maths of
// the Huffman coding tool (src/lib/sci/huffman.ts: huffman(), which returns the code, its average length, the
// entropy, the Kraft sum, the fixed-length baseline and the longest codeword).
// Run: node scripts/blog-figures/adaptive-huffman-compression-ratio-longest-codeword.mjs
import fs from 'node:fs';
import { huffman } from '../../src/lib/sci/huffman.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/adaptive-huffman-compression-ratio-longest-codeword.md', import.meta.url);

// From the paper: Tokovarov, M. (2017), ITM Web of Conferences 15, 01004, doi:10.1051/itmconf/20171501004 (CC BY 4.0).
// "It has been decided to take the max number of words equal to 16384"; "around 95% of all common English texts may
// be covered by 7000 words"; "In case if ASCII coding is taken into consideration the average length in bits equals
// to 32" (4 letters); "which yields the maximal entropy equals to 14 bits"; "the average compression ratio equals to
// 14/32 = 0.43".
const N = 16384;          // the paper's word-code alphabet
const COVER_K = 7000;     // words said to cover 95 % of common English text
const COVER_P = 0.95;
const ASCII_WORD = 32;    // bits per word in ASCII, on the paper's 4-letter average
const PAPER_RATIO = 14 / ASCII_WORD;

// Table 1 of the paper: the eleven most frequent words it lists, with their weights and codewords.
const TABLE1 = [['he', 937, '101001001'], ['have', 887, '100111001'], ['as', 866, '100110101'], ['be', 866, '100110100'],
  ['are', 815, '100011101'], ['from', 796, '100011001'], ['his', 793, '100011000'], ['has', 781, '100010101'],
  ['at', 770, '100010011'], ['Trump', 755, '100000000'], ['not', 752, '1111111110']];

// A Zipf law over N words, with the exponent fixed by the paper's own 95 %/7,000 statement (OUR calibration).
const weights = (s) => Array.from({ length: N }, (_, i) => (i + 1) ** -s);
const topMass = (s, k) => { const w = weights(s); const all = w.reduce((a, b) => a + b, 0); return w.slice(0, k).reduce((a, b) => a + b, 0) / all; };
let lo = 0.2, hi = 3;
for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; topMass(m, COVER_K) < COVER_P ? (lo = m) : (hi = m); }
const S = (lo + hi) / 2;

const SYMS = Array.from({ length: N }, (_, i) => 'w' + (i + 1));
const code = (s) => huffman(SYMS, weights(s));
const fit = code(S), pure = code(1), flat = huffman(SYMS, weights(0));

// Where the paper's own Table 1 weights sit in the calibrated model.
const total = weights(S).reduce((a, b) => a + b, 0);
const p1 = weights(S)[0] / total;
const rankOf = (p) => Math.round((p / p1) ** (-1 / S));
const lenAt = (rank) => fit.codes[rank - 1].code.length;
// The paper: "more than million characters"; 4-letter words plus a space is 5 characters per word.
const TOKENS = 1e6 / 5;
const table1 = TABLE1.map(([w, c, bits]) => {
  const p = c / TOKENS;
  return { word: w, weight: c, bits: bits.length, ideal: -Math.log2(p), rank: rankOf(p), modelLen: lenAt(rankOf(p)) };
});
// Is Table 1's own little code self-consistent? Prefix-free, lengths not increasing with weight, Kraft share.
const prefixFree = TABLE1.every(([, , a], i) => TABLE1.every(([, , b], j) => i === j || (!a.startsWith(b) && !b.startsWith(a))));
const monotone = TABLE1.every(([, wi, ci], i) => TABLE1.every(([, wj, cj], j) => !(wi > wj && ci.length > cj.length)));
const kraftShare = TABLE1.reduce((a, [, , c]) => a + 2 ** -c.length, 0);
// The same eleven words taken on their own, through the tool.
const own = huffman(TABLE1.map((r) => r[0]), TABLE1.map((r) => r[1]));

// Figure 1: how long the codewords really are, by word rank.
const RANKS = [];
for (let i = 0; i < 260; i++) RANKS.push(Math.round(10 ** (i * (Math.log10(N) / 259))));
const uniq = [...new Set(RANKS)].filter((r) => r >= 1 && r <= N);
const fig1 = chart({
  title: 'Codeword length against word rank (16,384 words)',
  xLabel: 'Word rank (log scale)', yLabel: 'Codeword length (bits)',
  series: [
    { name: 'Zipf fitted to the paper’s 95 % / 7,000 words', kind: 'line', x: uniq.map((r) => Math.log10(r)), y: uniq.map((r) => fit.codes[r - 1].code.length) },
    { name: 'Plain Zipf, exponent 1', kind: 'line', x: uniq.map((r) => Math.log10(r)), y: uniq.map((r) => pure.codes[r - 1].code.length) },
  ],
  xDomain: [0, Math.log10(N)], yDomain: [0, 20], xFmt: (t) => (10 ** t >= 1000 ? (10 ** t / 1000).toPrecision(2) + 'k' : String(Math.round(10 ** t))),
  hlines: [{ y: 14, text: 'the paper’s 14 bits' }],
  desc: 'Huffman codeword length against word rank for 16,384 words. Lengths run from 3 bits for the commonest word to 18 bits for the rarest, so the paper’s 14 bits is neither the average nor the longest.',
  height: 280,
});

// Figure 2: the compression ratio against how skewed the word distribution is.
const SS = [0, 0.2, 0.4, 0.6, 0.8, 1, S, 1.2, 1.4, 1.6].sort((a, b) => a - b);
const pts = SS.map((s) => ({ s, h: s === 0 ? flat : s === S ? fit : s === 1 ? pure : code(s) }));
const fig2 = chart({
  title: 'Compression ratio against the skew of the word distribution',
  xLabel: 'Zipf exponent (0 = every word equally likely)', yLabel: 'Average bits per word ÷ 32',
  series: [
    { name: 'Huffman average length ÷ 32', kind: 'line', x: pts.map((p) => p.s), y: pts.map((p) => +(p.h.avg / ASCII_WORD).toFixed(4)) },
    { name: 'Entropy ÷ 32 (the floor)', kind: 'line', x: pts.map((p) => p.s), y: pts.map((p) => +(p.h.H / ASCII_WORD).toFixed(4)), dash: '5 4' },
  ],
  xDomain: [0, 1.6], yDomain: [0.1, 0.48],
  hlines: [{ y: +PAPER_RATIO.toFixed(4), text: 'the paper’s 0.43' }],
  vlines: [{ x: +S.toFixed(3), text: 'fitted ' + S.toFixed(2) }],
  desc: 'The compression ratio a word-level Huffman code reaches, against the Zipf exponent. The paper’s 0.43 is only reached when every word is equally likely; a realistic skew gives about 0.27.',
  height: 280,
});

console.log(JSON.stringify({
  S, fit: { H: fit.H, avg: fit.avg, maxLen: fit.maxLen, minLen: Math.min(...fit.codes.map((c) => c.code.length)), fixed: fit.fixed, kraft: fit.kraft, ratio32: fit.avg / 32, ratio40: fit.avg / 40 },
  pure: { H: pure.H, avg: pure.avg, maxLen: pure.maxLen, ratio32: pure.avg / 32 },
  flat: { H: flat.H, avg: flat.avg, maxLen: flat.maxLen, ratio32: flat.avg / 32 },
  table1, prefixFree, monotone, kraftShare, own: { H: own.H, avg: own.avg, fixed: own.fixed, kraft: own.kraft, maxLen: own.maxLen, lens: own.codes.map((c) => c.code.length) },
  ratios: pts.map((p) => [p.s, +(p.h.avg / 32).toFixed(4), +(p.h.H / 32).toFixed(4), p.h.maxLen]),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'lengths', figure(fig1, 'Figure 1. Huffman codeword lengths for 16,384 words, against word rank, for two Zipf distributions. The commonest word gets 3 bits and the rarest 18, so the paper’s 14 bits is neither the average length nor the longest one.'));
  md = inject(md, 'ratio', figure(fig2, 'Figure 2. The compression ratio a word-level Huffman code reaches against 32-bit ASCII words, as the word distribution goes from flat (left) to strongly skewed. The paper’s 0.43 is the flat-distribution value; the exponent fitted to its own 95 % / 7,000-word statement gives about 0.27.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
