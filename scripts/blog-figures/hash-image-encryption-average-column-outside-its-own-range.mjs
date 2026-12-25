// Figures for src/blog/discoveries/hash-image-encryption-average-column-outside-its-own-range.md, made with the
// maths of the CSV profiler (src/lib/sci/csvprofile.ts: profileTable, numStats, correlation) plus the Entropy
// calculator (src/lib/sci/entropy.ts) and the Checksum checker (src/lib/sci/checksum.ts).
// Run: node scripts/blog-figures/hash-image-encryption-average-column-outside-its-own-range.mjs
import fs from 'node:fs';
import { readTable, toCsvText } from '../../src/lib/sci/dataset.ts';
import { profileTable, numStats, correlation } from '../../src/lib/sci/csvprofile.ts';
import { byteCounts, entropy } from '../../src/lib/sci/entropy.ts';
import { Md5, Crc32, HEX_LEN, ALG_NAME } from '../../src/lib/sci/checksum.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/hash-image-encryption-average-column-outside-its-own-range.md', import.meta.url);

// Inputs from the paper: Al-Asad G., Al-Husainy M., Bani-Hani M., Al-Zu'bi A., Albatienh S. and Abuoliem H. (2024),
// ETASR 14(6): 18750-18755, doi:10.48084/etasr.8961 (CC BY 4.0). Tables II (NMAE %), III (PSNR dB), IV (entropy,
// bits per byte) and VI (hashing time, s), each with six image columns and an "Avg" column; Table I output lengths.
const IMAGES = ['Baboon', 'Lake', 'Peppers', 'Lena', 'Petra', 'Minaret'];
const BITS = { Blake2b: 512, Blake2s: 256, MD5: 128, RipeMD160: 160, RipeMD320: 320, SHA1: 160, SHA256: 256, SHA384: 384, SHA512: 512, Tiger: 192, Whirlpool: 512 };
const SHA_FAMILY = ['MD5', 'SHA1', 'SHA256', 'SHA384', 'SHA512'];
const T4 = { // Table IV: entropy of the encrypted image, bits per byte
  Blake2b: [7.61571, 7.75430, 7.56580, 7.79362, 7.74919, 7.62779, 7.28809], Blake2s: [7.71233, 7.80908, 7.65379, 7.83838, 7.80612, 7.70927, 7.43590],
  MD5: [7.99976, 7.99901, 7.99885, 7.99950, 7.99975, 7.99944, 7.99976], RipeMD160: [7.80270, 7.85961, 7.73594, 7.88163, 7.85967, 7.78711, 7.58309],
  RipeMD320: [7.67612, 7.78778, 7.61850, 7.82034, 7.78405, 7.67778, 7.37989], SHA1: [7.99975, 7.99899, 7.99913, 7.99947, 7.99977, 7.99948, 7.99980],
  SHA256: [7.99977, 7.99906, 7.99912, 7.99944, 7.99977, 7.99949, 7.99978], SHA384: [7.99974, 7.99906, 7.99902, 7.99961, 7.99975, 7.99949, 7.99978],
  SHA512: [7.99976, 7.99906, 7.99899, 7.99948, 7.99977, 7.99947, 7.99974], Tiger: [7.76613, 7.83903, 7.70067, 7.86394, 7.83730, 7.75532, 7.52483],
  Whirlpool: [7.61619, 7.75384, 7.56771, 7.79459, 7.93070, 7.65841, 7.28741] };
const T3 = { // Table III: PSNR of the encrypted image against the original, dB
  Blake2b: [6.369, 7.519, 8.878, 9.274, 7.132, 7.976, 8.684], Blake2s: [6.266, 7.394, 8.571, 9.072, 6.911, 7.778, 8.456],
  MD5: [5.526, 6.795, 6.634, 7.825, 5.573, 6.612, 7.32], RipeMD160: [6.119, 7.321, 8.376, 8.878, 6.7, 7.612, 8.276],
  RipeMD320: [6.315, 7.477, 8.587, 9.167, 7, 7.851, 8.557], SHA1: [5.525, 6.8, 6.644, 7.816, 5.58, 6.612, 7.305],
  SHA256: [5.528, 6.799, 6.632, 7.83, 5.571, 6.610, 7.301], SHA384: [5.528, 6.799, 6.641, 7.818, 5.572, 6.610, 7.304],
  SHA512: [5.534, 6.806, 6.627, 7.811, 5.583, 6.611, 7.303], Tiger: [6.183, 7.377, 8.352, 8.965, 6.8, 7.676, 8.376],
  Whirlpool: [6.309, 7.488, 8.777, 9.276, 6.322, 7.805, 8.659] };
const T6 = { // Table VI: hashing time, seconds
  Blake2b: [0.961, 0.228, 0.163, 0.285, 0.654, 0.544, 0.97], Blake2s: [0.827, 0.145, 0.142, 0.268, 0.558, 0.478, 0.929],
  MD5: [1.315, 0.218, 0.221, 0.397, 0.843, 0.723, 1.341], RipeMD160: [1.51, 0.132, 0.135, 0.234, 0.516, 0.510, 0.531],
  RipeMD320: [0.668, 0.14, 0.141, 0.258, 0.555, 0.405, 0.666], SHA1: [0.917, 0.21, 0.216, 0.367, 0.772, 0.546, 0.796],
  SHA256: [0.751, 0.167, 0.166, 0.273, 0.585, 0.429, 0.63], SHA384: [0.897, 0.196, 0.19, 0.346, 0.706, 0.535, 0.872],
  SHA512: [0.893, 0.195, 0.202, 0.336, 0.718, 0.523, 0.794], Tiger: [0.656, 0.13, 0.127, 0.244, 0.513, 0.372, 0.564],
  Whirlpool: [0.948, 0.187, 0.193, 0.339, 0.729, 0.531, 0.79] };
const T2_PART = { SHA512: [80.796, 83.218, 62.97, 68.264, 72.327, 72.723, 68.763], RipeMD160: [75.272, 77.691, 50.567, 59.297, 62.799, 64.430, 60.956] };
const NAMES = Object.keys(T4);

// ---------- the audit, done through the CSV profiler's own parser and statistics ----------
// Each table becomes a CSV with one column per algorithm and one row per image: the shape the profiler profiles.
// The printed Avg row is kept out, so the profiler never sees it and the row means are its own work.
function profileOf(T) {
  const csv = toCsvText(['image', ...NAMES], IMAGES.map((img, r) => [img, ...NAMES.map((a) => T[a][r])]));
  const prof = profileTable(readTable(csv));
  const by = new Map(prof.columns.filter((c) => c.num).map((c) => [c.name, c.num]));
  return { prof, rows: NAMES.map((a) => {
    const s = by.get(a), printed = T[a][6];
    const below = printed < s.min, above = printed > s.max;
    return { alg: a, bits: BITS[a], mean: +s.mean.toFixed(5), sd: +s.sd.toFixed(5), min: s.min, max: s.max, median: +s.median.toFixed(5),
      printed, diff: +(printed - s.mean).toFixed(5), below, above, outside: below || above };
  }) };
}
const P4 = profileOf(T4), P3 = profileOf(T3), P6 = profileOf(T6);
const outsideCount = (P) => P.rows.filter((r) => r.outside).length;

// Does the printed Avg column at least keep the right order? Spearman, through the profiler's own correlation.
const spearman = (P) => {
  const c = correlation([P.rows.map((r) => r.mean), P.rows.map((r) => r.printed)], 'spearman');
  return +c.r[0][1].toFixed(4);
};

// ---------- the abstract's own thresholds, against the recomputed means ----------
const thresholds = NAMES.map((a) => {
  const e = numStats(T4[a].slice(0, 6)).mean, p = numStats(T3[a].slice(0, 6)).mean;
  return { alg: a, family: SHA_FAMILY.includes(a) ? 'SHA/MD5' : 'other', entropyMean: +e.toFixed(5), psnrMean: +p.toFixed(4),
    entropyPass: e > 7.999, psnrPass: p < 6.62, printedEntropyPass: T4[a][6] > 7.999, printedPsnrPass: T3[a][6] < 6.62 };
});
const thresholdSeparates = thresholds.every((t) => (t.family === 'SHA/MD5') === (t.entropyPass && t.psnrPass));
const printedSeparates = thresholds.every((t) => (t.family === 'SHA/MD5') === (t.printedEntropyPass && t.printedPsnrPass));
const speedRank = (key) => P6.rows.slice().sort((a, b) => a[key] - b[key]).map((r) => r.alg);
const t2 = Object.entries(T2_PART).map(([a, v]) => ({ alg: a, mean: +numStats(v.slice(0, 6)).mean.toFixed(3), printed: v[6], pass72: numStats(v.slice(0, 6)).mean > 72, printedPass72: v[6] > 72 }));

// ---------- matched digest lengths: the family split is not about length ----------
const matched = [['SHA1', 'RipeMD160'], ['SHA256', 'Blake2s'], ['SHA512', 'Blake2b'], ['SHA512', 'Whirlpool']].map(([a, b]) => ({
  bits: BITS[a], a, b,
  entropyA: +numStats(T4[a].slice(0, 6)).mean.toFixed(5), entropyB: +numStats(T4[b].slice(0, 6)).mean.toFixed(5),
  psnrA: +numStats(T3[a].slice(0, 6)).mean.toFixed(4), psnrB: +numStats(T3[b].slice(0, 6)).mean.toFixed(4),
}));

// ---------- what a real digest's bytes look like, with the Checksum checker's own code ----------
const te = new TextEncoder();
const md5hex = (s) => { const m = new Md5(); m.update(te.encode(s)); return m.digest(); };
const crc32hex = (s) => { const c = new Crc32(); c.update(te.encode(s)); return c.digest(); };
const rfc1321 = { '': 'd41d8cd98f00b204e9800998ecf8427e', abc: '900150983cd24fb0d6963f7d28e17f72', 'message digest': 'f96b697d7cb7938d525a2f31aaf161d0' };
const md5Ok = Object.entries(rfc1321).every(([k, v]) => md5hex(k) === v);
const digestStream = async (alg, blocks) => { const out = []; for (let i = 0; i < blocks; i++) out.push(...new Uint8Array(await crypto.subtle.digest(alg, te.encode('fibub-' + i)))); return Uint8Array.from(out); };
const streamEntropy = {};
for (const alg of ['SHA-256', 'SHA-512', 'SHA-1']) streamEntropy[alg] = +entropy(byteCounts(await digestStream(alg, 8192))).toFixed(5);
{ const out = []; for (let i = 0; i < 8192; i++) { const h = md5hex('fibub-' + i); for (let j = 0; j < 32; j += 2) out.push(parseInt(h.slice(j, j + 2), 16)); }
  streamEntropy['MD5'] = +entropy(byteCounts(Uint8Array.from(out))).toFixed(5); }

// ---------- our own test picture, XORed with a repeating pad the way the paper describes ----------
// OUR OWN image, not the paper's: a gradient, a bright block and thin dark lines, 512 x 512, 8 bits per pixel.
function testImage(w, h, seed) {
  let s = seed; const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const img = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let v = 60 + 120 * (x / w) + 40 * Math.sin((6 * Math.PI * y) / h);
    if (x > w * 0.3 && x < w * 0.5 && y > h * 0.4 && y < h * 0.7) v = 230;
    if ((x + y) % 97 === 0) v = 10;
    v += 6 * (r() - 0.5); img[y * w + x] = Math.max(0, Math.min(255, Math.round(v)));
  }
  return img;
}
const IMG = testImage(512, 512, 20261207);
const imgEntropy = +entropy(byteCounts(IMG)).toFixed(5);
const padBytes = (n, seed) => { let s = seed; const a = new Uint8Array(n); for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) % 2147483648; a[i] = (s >>> 7) & 255; } return a; };
const xorPad = (img, pad) => { const o = new Uint8Array(img.length); for (let i = 0; i < img.length; i++) o[i] = img[i] ^ pad[i % pad.length]; return o; };
const PAD_LENGTHS = [1, 2, 4, 8, 16, 20, 24, 32, 40, 48, 64];
const padCurve = PAD_LENGTHS.map((L) => {
  const es = Array.from({ length: 12 }, (_, k) => entropy(byteCounts(xorPad(IMG, padBytes(L, 3000 + k * 17)))));
  return { bytes: L, bits: L * 8, mean: +(es.reduce((a, b) => a + b, 0) / es.length).toFixed(5), lo: +Math.min(...es).toFixed(5), hi: +Math.max(...es).toFixed(5) };
});

// ---------- Figure 1: Table IV, printed average against the row it sits on ----------
const xs = NAMES.map((_, i) => i + 1);
const fig1 = chart({
  title: 'Entropy: each printed average against its own six images', xLabel: '', yLabel: 'Entropy (bits per byte)',
  series: [
    { name: 'The six images (mean, range)', kind: 'dots', x: xs, y: P4.rows.map((r) => +((r.min + r.max) / 2).toFixed(5)), errors: P4.rows.map((r) => +((r.max - r.min) / 2).toFixed(5)), size: 3 },
    { name: 'Printed "Avg"', kind: 'dots', x: xs, y: P4.rows.map((r) => r.printed), size: 5, colour: 'var(--c-tools)' },
    { name: 'Ceiling for 8-bit pixels', kind: 'line', x: [0.5, 11.5], y: [8, 8], colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [0.5, 11.5], yDomain: [7.2, 8.06], xTicks: xs, xFmt: (v) => (NAMES[v - 1] ?? '').replace('RipeMD', 'RIPE').replace('Whirlpool', 'Whirl'),
  desc: `For each of the eleven hash functions, the range of the six per-image entropies and the value printed in the Avg column. Nine of the eleven printed averages fall outside the range of the numbers they are meant to average.`,
  height: 290,
});

// ---------- Figure 2: the PSNR column's constant offset ----------
const fig2 = chart({
  title: 'PSNR: printed average minus the average of the row', xLabel: '', yLabel: 'Printed Avg − row mean (dB)',
  series: [
    { name: '', noLegend: true, kind: 'dots', x: xs, y: P3.rows.map((r) => r.diff), size: 5 },
    { name: '', noLegend: true, kind: 'line', x: [0.5, 11.5], y: [0, 0], colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [0.5, 11.5], yDomain: [-0.1, 1.1], xTicks: xs, xFmt: (v) => (NAMES[v - 1] ?? '').replace('RipeMD', 'RIPE').replace('Whirlpool', 'Whirl'),
  hlines: [{ y: +(P3.rows.reduce((a, r) => a + r.diff, 0) / 11).toFixed(4), text: 'mean offset' }],
  desc: 'Every one of the eleven printed PSNR averages is higher than the mean of its own six numbers, and nine of them by between 0.78 and 0.83 dB. A scatter of rounding errors would sit either side of zero.',
  height: 275,
});

// ---------- Figure 3: which hash is fastest depends on which average you use ----------
const order = speedRank('mean');
const fig3 = chart({
  title: 'Hashing time: row mean against the printed average', xLabel: '', yLabel: 'Time (s)',
  series: [
    { name: 'Mean of the six images', kind: 'dots', x: order.map((_, i) => i + 1), y: order.map((a) => P6.rows.find((r) => r.alg === a).mean), size: 4.5 },
    { name: 'Printed "Avg"', kind: 'dots', x: order.map((_, i) => i + 1), y: order.map((a) => P6.rows.find((r) => r.alg === a).printed), size: 4.5, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 11.5], yDomain: [0.2, 1.45], xTicks: order.map((_, i) => i + 1),
  xFmt: (v) => (order[v - 1] ?? '').replace('RipeMD', 'RIPE').replace('Whirlpool', 'Whirl'),
  desc: `Hashing times ranked by the mean of each row. By that measure Tiger is the fastest, as the abstract says; by the printed Avg column the fastest is ${speedRank('printed')[0]}.`,
  height: 290,
});

console.log(JSON.stringify({
  outside: { entropy: outsideCount(P4), psnr: outsideCount(P3), time: outsideCount(P6), total: outsideCount(P4) + outsideCount(P3) + outsideCount(P6) },
  entropyRows: P4.rows, psnrRows: P3.rows, timeRows: P6.rows,
  psnrOffsets: { all: P3.rows.map((r) => r.diff), mean: +(P3.rows.reduce((a, r) => a + r.diff, 0) / 11).toFixed(4), min: Math.min(...P3.rows.map((r) => r.diff)), max: Math.max(...P3.rows.map((r) => r.diff)) },
  spearman: { entropy: spearman(P4), psnr: spearman(P3), time: spearman(P6) },
  duplicateRows: { entropy: P4.prof.duplicateRows, psnr: P3.prof.duplicateRows, time: P6.prof.duplicateRows },
  thresholds, thresholdSeparates, printedSeparates, t2,
  speedByMean: speedRank('mean'), speedByPrinted: speedRank('printed'),
  matched, digestLengths: Object.fromEntries(Object.entries(HEX_LEN).map(([k, v]) => [ALG_NAME[k], v * 4])),
  md5Ok, crc32: crc32hex('123456789'), streamEntropy, imgEntropy, padCurve,
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'entropyrange', figure(fig1, 'Figure 1. The paper’s entropy table, read column by column with the CSV profiler. The blue bars are the range of each hash function’s six per-image values; the lighter dots are the value printed in the same row’s Avg column. A mean has to sit inside the range of the numbers it averages, and nine of these eleven do not.'));
  md = inject(md, 'psnroffset', figure(fig2, 'Figure 2. For the PSNR table, the printed average minus the mean of the same row’s six values. Every offset is positive and nine of the eleven sit between 0.78 and 0.83 dB, so whatever made this column did one systematic thing rather than eleven random ones.'));
  md = inject(md, 'speed', figure(fig3, 'Figure 3. Hashing times, with the eleven algorithms ranked by the mean of their own six measurements. Recomputing the averages puts Tiger fastest, which is what the abstract claims; the printed Avg column puts RIPEMD-160 fastest and makes MD5 slower than its own slowest image.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
