// Figures for src/blog/discoveries/diagonal-hamming-code-24-check-bits-eight-bit-errors.md, made with the maths of
// the Error-correcting codes playground (src/lib/sci/ecc.ts: hammingSize, hammingEncode, hammingDecode).
// Run: node scripts/blog-figures/diagonal-hamming-code-24-check-bits-eight-bit-errors.mjs
import fs from 'node:fs';
import { hammingSize, hammingEncode, hammingDecode } from '../../src/lib/sci/ecc.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/diagonal-hamming-code-24-check-bits-eight-bit-errors.md', import.meta.url);

// Inputs from the paper: Kavya C. H. and Varadarajan S. (2025), ETASR 15(5): 28201-28207, doi:10.48084/etasr.12069
// (CC BY 4.0). Table III: 32 data bits with 36 / 32 / 38 / 24 redundant bits and claimed correction of 5 / 16 / 3 / 8
// bits. Table IX: the DHC and PDHC utilisation columns. Table VIII: the four claimed improvements.
const TABLE3 = [
  { code: 'DMC', d: 32, h: 36, t: 5, overhead: 112.5, rate: 47 },
  { code: 'MDMC', d: 32, h: 32, t: 16, overhead: 100, rate: 50 },
  { code: 'HVD', d: 32, h: 38, t: 3, overhead: 118.5, rate: 45.75 },
  { code: 'DH', d: 32, h: 24, t: 8, overhead: 75, rate: 57 },
];
const TABLE9 = { cells: [72, 74], nets: [183, 335], luts: [221, 175], regs: [88, 232], delay: [34.928, 27.848], power: [5.755, 3.642] };
const TABLE8 = [ // the paper's claimed improvement, and the Table IX pair it is a claim about
  { label: 'Latency', claimed: 40, from: TABLE9.delay, sign: -1 },
  { label: 'Power', claimed: 35, from: TABLE9.power, sign: -1 },
  { label: 'Area', claimed: 30, from: TABLE9.luts, sign: -1 },
  { label: 'Registers', claimed: -62.03, from: TABLE9.regs, sign: -1 },
];

// ---------- exact combinatorics (BigInt, so nothing rounds) ----------
const comb = (n, k) => { if (k < 0 || k > n) return 0n; let r = 1n; for (let i = 1; i <= k; i++) r = (r * BigInt(n - k + i)) / BigInt(i); return r; };
const ballVolume = (n, t) => { let s = 0n; for (let i = 0; i <= t; i++) s += comb(n, i); return s; };
const bitsNeeded = (s) => s.toString(2).length; // ceil(log2 s) for s not a power of two

// ---------- Table III audit ----------
// Each printed value gets the rounding budget of its own last printed place: 47 allows half a unit, 45.75 allows
// half of a hundredth.
const dp = (v) => (String(v).split('.')[1] ?? '').length;
const roundsTo = (exact, printed) => Math.abs(+exact.toFixed(dp(printed)) - printed) < 1e-9;
const t3 = TABLE3.map((r) => {
  const n = r.d + r.h, ov = (100 * r.h) / r.d, rate = (100 * r.d) / n;
  const vol = ballVolume(n, r.t), need = bitsNeeded(vol);
  return { ...r, n, ov: +ov.toFixed(4), rate: +rate.toFixed(4), ovOk: roundsTo(ov, r.overhead), rateOk: roundsTo(rate, r.rate),
    vol: vol.toString(), need, possible: need <= r.h, ceiling: Math.min(1, Number(2n ** BigInt(r.h)) / Number(vol)) };
});
// The HVD row's two printed numbers both imply a redundancy of about 37.93 bits, not the 38 the same row gives.
const hvdFromOverhead = +(32 * 1.185).toFixed(3), hvdFromRate = +(32 / 0.4575 - 32).toFixed(3);

// ---------- the DH code rebuilt as eight interleaved Hamming (7,4) words ----------
// 32 data bits in a 4-row by 8-column matrix; each of the 8 diagonals carries 4 data bits and 3 Hamming bits,
// which is exactly the (7,4) code the playground encodes. The stored word is 8 blocks of 7 bits = 56 bits.
const { n: n74, k: k74 } = hammingSize(3);
const PAYLOAD = [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1]; // our own 32-bit payload
const blocks = Array.from({ length: 8 }, (_, j) => PAYLOAD.slice(4 * j, 4 * j + 4));
const STORED = blocks.flatMap((b) => hammingEncode(b, 3));
const decodeWord = (bits) => Array.from({ length: 8 }, (_, j) => hammingDecode(bits.slice(7 * j, 7 * j + 7), 3));
const dataOf = (bits) => decodeWord(bits).flatMap((r) => r.data);
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// Exhaustive over every error pattern of weight 1, 2 and 3 (56, 1540 and 27720 of them), decoded by the tool itself.
const exhaustive = [1, 2, 3].map((w) => {
  let total = 0, good = 0, silent = 0, flagged = 0;
  const walk = (start, chosen) => {
    if (chosen.length === w) {
      total++; const r = STORED.slice(); for (const p of chosen) r[p] ^= 1;
      if (same(dataOf(r), PAYLOAD)) good++;
      else if (decodeWord(r).some((d) => d.status === 'double')) flagged++; else silent++;
      return;
    }
    for (let p = start; p < 56; p++) { chosen.push(p); walk(p + 1, chosen); chosen.pop(); }
  };
  walk(0, []);
  return { w, total, good, silent, flagged, pct: +((100 * good) / total).toFixed(4) };
});
// Beyond weight 3 the same count has a closed form: one error in each of w different diagonals, C(8,w) x 7^w.
const closed = (w) => ({ w, good: comb(8, w) * 7n ** BigInt(w), total: comb(56, w) });
const fracByWeight = Array.from({ length: 8 }, (_, i) => {
  const w = i + 1, c = closed(w);
  return { w, pct: +((100 * Number(c.good)) / Number(c.total)).toFixed(4), ceiling: +(100 * Math.min(1, Number(2n ** 24n) / Number(ballVolume(56, w)))).toFixed(4) };
});
for (const e of exhaustive) { // the tool and the closed form must agree exactly
  const c = closed(e.w);
  if (BigInt(e.good) !== c.good || BigInt(e.total) !== c.total) throw new Error(`weight ${e.w}: the exhaustive run and the closed form disagree`);
}
// A burst of 8 adjacent data bits along one matrix row: cell (row, col) sits on diagonal (col - row + 8) mod 8,
// so the 8 cells of one row are on 8 different diagonals and every one of them is corrected.
const burstDiagonals = (row) => new Set(Array.from({ length: 8 }, (_, col) => (col - row + 8) % 8)).size;

// ---------- a worked double error on the real (7,4) code ----------
const cw74 = hammingEncode([1, 0, 1, 1], 3);
const recv74 = cw74.slice(); recv74[2] ^= 1; recv74[5] ^= 1; // flip d1 (position 3) and d3 (position 6)
const d74 = hammingDecode(recv74, 3);

// ---------- Table IX / Table VIII ----------
const pct = (a, b) => +((100 * (b - a)) / a).toFixed(2);
const t9 = { luts: pct(...TABLE9.luts), delay: pct(...TABLE9.delay), power: pct(...TABLE9.power), regs: pct(...TABLE9.regs),
  cells: pct(...TABLE9.cells), nets: pct(...TABLE9.nets), regsWrongBase: +((100 * (TABLE9.regs[1] - TABLE9.regs[0])) / TABLE9.regs[1]).toFixed(2) };
const t8 = TABLE8.map((r) => ({ label: r.label, claimed: r.claimed, actual: pct(...r.from) }));

// ---------- Figure 1: check bits the sphere-packing bound demands ----------
const ts = Array.from({ length: 16 }, (_, i) => i + 1);
const fig1 = chart({
  title: 'Check bits a 32-bit word needs, by errors corrected', xLabel: 'Random bit errors the code must correct',
  yLabel: 'Check bits needed (sphere-packing bound)',
  series: [
    { name: 'Bound for a 56-bit word', kind: 'line', x: ts, y: ts.map((t) => bitsNeeded(ballVolume(56, t))) },
    { name: 'The code has 24', kind: 'line', x: [1, 16], y: [24, 24], colour: 'var(--ink)', dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: t3.map((r) => r.t), y: t3.map((r) => r.need), size: 4.5, colour: 'var(--c-tools)' },
  ],
  xDomain: [1, 16], yDomain: [0, 56], xTicks: [1, 3, 5, 8, 10, 12, 16],
  vlines: [{ x: 5, text: 'last t that fits' }],
  desc: 'The sphere-packing bound: the number of check bits a 32-data-bit word needs to correct every pattern of up to t random bit errors. At 24 check bits the bound allows t = 5 and forbids t = 6 and above.',
  height: 280,
});

// ---------- Figure 2: what the code actually corrects, weight by weight ----------
const fig2 = chart({
  title: 'Error patterns the diagonal code decodes correctly', xLabel: 'Bits in error, anywhere in the 56-bit word',
  yLabel: 'Patterns decoded correctly (%)',
  series: [
    { name: 'The diagonal Hamming code', kind: 'line', x: fracByWeight.map((r) => r.w), y: fracByWeight.map((r) => r.pct) },
    { name: 'Best possible with 24 check bits', kind: 'line', x: fracByWeight.map((r) => r.w), y: fracByWeight.map((r) => r.ceiling), colour: 'var(--ink)', dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: exhaustive.map((r) => r.w), y: exhaustive.map((r) => r.pct), size: 4.5, colour: 'var(--c-tools)' },
  ],
  xDomain: [1, 8], yDomain: [0, 105], xTicks: [1, 2, 3, 4, 5, 6, 7, 8],
  desc: `The share of error patterns of each weight that the eight interleaved Hamming (7,4) words decode back to the data that was stored: 100 per cent at one error, ${fracByWeight[1].pct} per cent at two and ${fracByWeight[7].pct} per cent at eight.`,
  height: 280,
});

// ---------- Figure 3: Table VIII's claims against Table IX's own numbers ----------
const names = t8.map((r) => r.label);
const fig3 = chart({
  title: 'Claimed gain against the paper’s own utilisation table', xLabel: 'Quantity (Table VIII row)',
  yLabel: 'Change from DHC to PDHC (%)',
  series: [
    { name: 'Claimed in Table VIII', kind: 'dots', x: names.map((_, i) => i + 1), y: t8.map((r) => -r.claimed), size: 5 },
    { name: 'From Table IX', kind: 'dots', x: names.map((_, i) => i + 1), y: t8.map((r) => r.actual), size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 4.5], yDomain: [-55, 185], xTicks: [1, 2, 3, 4], xFmt: (v) => names[v - 1] ?? '',
  hlines: [{ y: 0, text: 'no change' }],
  desc: 'For each of the four improvements the paper claims, the claimed figure and the figure its own utilisation table gives. Power agrees; latency, area and the register count do not.',
  height: 280,
});

console.log(JSON.stringify({ t3, hvdFromOverhead, hvdFromRate, n74, k74, storedLength: STORED.length, checkBits: STORED.length - 32,
  exhaustive, fracByWeight, burstDiagonals: [0, 1, 2, 3].map(burstDiagonals),
  worked: { codeword: cw74.join(''), received: recv74.join(''), syndrome: d74.syndrome, position: d74.position, data: d74.data.join(''), status: d74.status },
  t9, t8 }, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'bound', figure(fig1, 'Figure 1. The sphere-packing bound for a 32-data-bit word, worked out exactly with whole-number arithmetic. A code with 24 check bits has 2^24 syndromes to spend; correcting every pattern of up to five random errors needs 23 bits, so it just fits, while six needs 26 and eight needs 31. The four dots are the paper’s four codes, each at its own word length and claimed correction capability; the two above the dashed line, MDMC and DH, ask for more than their check bits can give.'));
  md = inject(md, 'weights', figure(fig2, 'Figure 2. How often the diagonal code gets the data back, for error patterns of each weight. The blue dots at one, two and three errors come from decoding every single pattern (56, 1,540 and 27,720 of them) with the Error-correcting codes playground’s own Hamming decoder; the line beyond them is the closed form, which agrees exactly. The dashed line is the most any code with 24 check bits could manage.'));
  md = inject(md, 'claims', figure(fig3, 'Figure 3. The four improvements the paper claims for its pipelined version, against the change its own utilisation table shows. Downward is better for all four.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
