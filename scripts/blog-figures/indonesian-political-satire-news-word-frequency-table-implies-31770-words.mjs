// Figures for src/blog/discoveries/indonesian-political-satire-news-word-frequency-table-implies-31770-words.md, made with
// the Word cloud maker's own maths (countWords, layout, toSvg, fontSize in src/lib/docs/wordcloud.ts, imported unchanged).
// Run: node scripts/blog-figures/indonesian-political-satire-news-word-frequency-table-implies-31770-words.mjs
import fs from 'node:fs';
import { chart, figure, inject, watermark } from './svg.mjs';
import { countWords, layout, toSvg, fontSize } from '../../src/lib/docs/wordcloud.ts';
const ART = new URL('../../src/blog/discoveries/indonesian-political-satire-news-word-frequency-table-implies-31770-words.md', import.meta.url);

// Paper: Irwanti M, Putranto A (2026), Frontiers in Communication 11: 1832654, doi:10.3389/fcomm.2026.1832654 (CC BY 4.0).
// Table 3 (30 most frequent words, NVivo): word, count, weighted percentage (printed to 0.01 %, with a decimal comma).
const T3 = [['humor', 297, 0.93], ['sebagai', 269, 0.85], ['kritik', 249, 0.78], ['tidak', 229, 0.72], ['untuk', 229, 0.72], ['satire', 219, 0.69], ['politik', 218, 0.69], ['menjadi', 203, 0.64], ['sosial', 194, 0.61], ['komedi', 164, 0.52], ['lebih', 133, 0.42], ['bahwa', 126, 0.40], ['bukan', 116, 0.37], ['masyarakat', 108, 0.34], ['adalah', 102, 0.32], ['seperti', 100, 0.31], ['publik', 99, 0.31], ['ruang', 99, 0.31], ['indonesia', 98, 0.31], ['secara', 93, 0.29], ['budaya', 89, 0.28], ['panggung', 52, 0.16], ['sering', 52, 0.16], ['tokoh', 51, 0.16], ['demokrasi', 50, 0.16], ['hidup', 50, 0.16], ['menyampaikan', 45, 0.14], ['disampaikan', 44, 0.14], ['kekuasaan', 44, 0.14], ['pesan', 44, 0.14]];
// Indonesian function words in the list (our classification): as, not, for, become, more, that, not, is, like, -ly, often.
const FUNCTION = ['sebagai', 'tidak', 'untuk', 'menjadi', 'lebih', 'bahwa', 'bukan', 'adalah', 'seperti', 'secara', 'sering'];

// 1. Each printed percentage is count / N rounded to 0.01 %, so each row brackets N.
let lo = 0, hi = Infinity;
const rows = T3.map(([w, c, p], i) => { const a = c / ((p + 0.005) / 100), b = c / ((p - 0.005) / 100); lo = Math.max(lo, a); hi = Math.min(hi, b); return { w, c, p, rank: i + 1, a, b }; });
console.log(`corpus size N consistent with all 30 rows: ${Math.ceil(lo)} to ${Math.floor(hi)} words (${Math.floor(hi) - Math.ceil(lo) + 1} values)`);
console.log('rows that set the bounds:', rows.find((r) => r.a === lo).w, rows.find((r) => r.b === hi).w);
const N = Math.round((lo + hi) / 2);
console.log('N used for shares:', N, '; listed 30 words =', T3.reduce((s, r) => s + r[1], 0), 'uses =', (T3.reduce((s, r) => s + r[1], 0) / N * 100).toFixed(1), '% of all words');
// 2. The tool's Share column: count / total of the words it kept (fillTable in Tool.astro, toCsv in wordcloud.ts).
const counts = T3.map(([word, count]) => ({ word, count }));
const tot30 = counts.reduce((s, c) => s + c.count, 0);
const content = counts.filter((c) => !FUNCTION.includes(c.word)), totC = content.reduce((s, c) => s + c.count, 0);
console.log('function words:', FUNCTION.length, 'uses', tot30 - totC, '=', ((tot30 - totC) / tot30 * 100).toFixed(1), '% of the 30-word list');
console.log('humor share: paper', 0.93, '% of corpus; tool, 30 words', (297 / tot30 * 100).toFixed(1), '%; tool, 19 content words', (297 / totC * 100).toFixed(1), '%');
// 3. Rank-frequency steps
const steps = rows.slice(1).map((r, i) => r.c / rows[i].c);
console.log('step ratios: rank 21->22', (52 / 89).toFixed(3), '; smallest other step', Math.min(...steps.filter((_, i) => i !== 20)).toFixed(3));
const x = rows.slice(0, 21).map((r) => Math.log(r.rank)), y = rows.slice(0, 21).map((r) => Math.log(r.c));
const mx = x.reduce((s, v) => s + v) / 21, my = y.reduce((s, v) => s + v) / 21;
let sxy = 0, sxx = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; });
const slope = sxy / sxx, icpt = my - slope * mx, fit = (r) => Math.exp(icpt + slope * Math.log(r));
console.log('log-log fit ranks 1-21: slope', slope.toFixed(3), '; expects rank 22:', fit(22).toFixed(0), 'rank 30:', fit(30).toFixed(0), '; printed 52 and 44');
// 4. The tool on a short made-up Indonesian passage (Check it yourself)
const demo = 'Humor politik menjadi kritik sosial. Humor tidak selalu lucu, tetapi humor menjadi ruang kritik untuk publik.';
const d1 = countWords(demo, { stop: true, min: 1 }), d2 = countWords(demo, { stop: true, min: 1, extraStop: ['tidak', 'untuk', 'menjadi', 'tetapi', 'selalu'] });
const sh = (l, w) => (l.find((c) => c.word === w).count / l.reduce((s, c) => s + c.count, 0) * 100).toFixed(1);
console.log('demo: words kept', d1.length, 'uses', d1.reduce((s, c) => s + c.count, 0), 'humor', sh(d1, 'humor'), '%; with 5 extra stop words: kept', d2.length, 'uses', d2.reduce((s, c) => s + c.count, 0), 'humor', sh(d2, 'humor'), '%');
console.log('font sizes (min 14, max 90): humor', fontSize(297, 44, 297, 14, 90).toFixed(1), 'budaya', fontSize(89, 44, 297, 14, 90).toFixed(1), 'pesan', fontSize(44, 44, 297, 14, 90).toFixed(1));

// Figure 1: the bracket each row puts on N.
const fig1 = chart({
  title: 'Corpus size implied by each row of the word table',
  xLabel: 'Rank in the printed table', yLabel: 'Total words N (thousands)',
  series: [
    { name: 'Highest N the row allows', kind: 'dots', x: rows.map((r) => r.rank), y: rows.map((r) => +(r.b / 1000).toFixed(3)), size: 3 },
    { name: 'Lowest N the row allows', kind: 'dots', x: rows.map((r) => r.rank), y: rows.map((r) => +(r.a / 1000).toFixed(3)), size: 3, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 31], yDomain: [30, 34], xTicks: [1, 5, 10, 15, 20, 25, 30], yTicks: [30, 31, 32, 33, 34],
  hlines: [{ y: +(lo / 1000).toFixed(3), text: `all rows agree: ${Math.ceil(lo).toLocaleString('en')} to ${Math.floor(hi).toLocaleString('en')} words` }],
  desc: 'For each of the 30 rows, the range of total corpus words that reproduces its printed percentage. All 30 ranges overlap in a window of about 16 words near 31,770.',
});
// Figure 2: the tool's word cloud of the 19 content words, with the tool's own spiral layout and square-root sizes.
const W = 560, H = 300;
const measure = (w, s) => w.length * s * 0.58; // our assumption: average bold system-font letter width 0.58 em
const lay = layout(content, W, H, { shape: 'rectangle', minSize: 14, maxSize: 64, vertical: false, measure, seed: 7 });
console.log('cloud: placed', lay.placed.length, 'dropped', lay.dropped.join(',') || 'none');
let svg = toSvg(lay, W, H, { shape: 'rectangle', colour: false, font: 'system-ui, sans-serif', bg: '#ffffff' })
  .replace('<svg ', '<svg class="blog-fig" role="img" aria-label="Word cloud of the 19 content words in the paper\'s top-30 list, sized by count with the Word cloud maker\'s square-root scale; humor, kritik, satire and politik are largest." style="width:100%;height:auto" ')
  .replace(/ width="560" height="300"/, '')
  .replace('fill="#ffffff"', 'style="fill:var(--bg)"').replace(/fill="#000000"/g, 'style="fill:var(--ink)"')
  .replace('</svg>', watermark(W, H) + '</svg>');
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bounds', figure(fig1, 'Figure 1. Every printed percentage is a word count divided by the corpus size and rounded to 0.01 %, so each row allows a range of corpus sizes. All 30 ranges overlap, between 31,765 and 31,780 words. Our recomputation from the printed table.'));
md = inject(md, 'cloud', figure(svg, 'Figure 2. The 19 content words of the top-30 list (11 Indonesian function words left out), laid out by the Word cloud maker\'s own spiral and square-root sizing from the printed counts. Letter widths are our approximation of the browser\'s font.'));
fs.writeFileSync(ART, md);
console.log('svg bytes', fig1.length, svg.length);
