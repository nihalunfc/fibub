// Figures for src/blog/discoveries/shoot-blight-transcriptome-gc-against-mapping-rate.md, made with the maths of the
// FASTQ inspector (src/lib/sci/fastq.ts: the streaming SeqStats reader, which counts bases, read lengths, N50, GC and
// the share of bases at or above Phred 30). Scaffold libraries are written here and read back by the real reader.
// Run: node scripts/blog-figures/shoot-blight-transcriptome-gc-against-mapping-rate.mjs
import fs from 'node:fs';
import { SeqStats } from '../../src/lib/sci/fastq.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/shoot-blight-transcriptome-gc-against-mapping-rate.md', import.meta.url);

// ---- Table 2 of Lin et al. (2025), Biology 14(11): 1488, doi:10.3390/biology14111488 (CC BY 4.0).
// [sample, clean reads, clean bases as printed in G, unique-map count as printed (commas removed), its printed %, Q20 %, Q30 %, GC %]
const ROWS = [
  ['BGPDA', 43773234, '6.57', 38260232, 87.41, 97.67, 93.65, 53.36],
  ['E1', 41553844, '6.23', 1953351, 4.7, 97.84, 93.54, 44.64],
  ['E2', 42628686, '6.39', 992314, 2.33, 97.84, 93.52, 44.25],
  ['E3', 40086040, '6.01', 2673855, 6.67, 97.76, 93.36, 44.81],
  ['M1', 44515990, '6.68', 3605476, 7.97, 97.76, 93.36, 45.01],
  ['M2', 42124290, '6.32', 11495698, 27.58, 97.81, 93.49, 45.22],
  ['M3', 43925140, '6.59', 7737151, 18.71, 98.03, 94.08, 44.86],
  ['L1', 45264002, '6.79', 2417185, 5.43, 97.79, 93.47, 45.65],
  ['L2', 41676764, '6.25', 2113060, 5.02, 97.78, 93.56, 48.55],
  ['L3', 41358898, '6.20', 2629376, 5.99, 97.89, 93.78, 47.57],
];
const GC_FUNGUS = 53.36; // the pure-culture library, which is 87.41 % fungal reads
const PURE = ROWS[0], INF = ROWS.slice(1);

// ---- read length: clean bases divided by clean reads, with the window the 3-significant-figure G value allows
const lenRows = ROWS.map(([s, n, bG]) => {
  const b = +bG * 1e9, lo = ((+bG - 0.005) * 1e9) / n, hi = ((+bG + 0.005) * 1e9) / n;
  return { s, got: b / n, lo, hi, holds150: 150 >= lo && 150 <= hi };
});

// ---- the unique-map percentage against the count and the read total printed in the same row
const mapRows = ROWS.map(([s, n, , c, pc]) => ({ s, got: (100 * c) / n, printed: pc, diff: pc - (100 * c) / n }));

// ---- Illumina four-level quality binning (Phred 2, 12, 23, 37): Q20 % = f23 + f37 and Q30 % = f37, so the printed
// pair fixes two of the four shares and bounds the mean quality and the error rate.
const qRows = ROWS.map(([s, , , , , q20, q30]) => {
  const f37 = q30 / 100, f23 = (q20 - q30) / 100, flow = 1 - q20 / 100;
  const mq = (f2) => 2 * f2 + 12 * (flow - f2) + 23 * f23 + 37 * f37;
  const er = (f2) => 100 * (f2 * 10 ** -0.2 + (flow - f2) * 10 ** -1.2 + f23 * 10 ** -2.3 + f37 * 10 ** -3.7);
  return { s, f37, f23, flow, mqLo: mq(flow), mqHi: mq(0), erLo: er(0), erHi: er(flow) };
});

// ---- the GC mixture law, demonstrated with the tool: two scaffold libraries, mixed, GC read back by the real reader
function library(reads, len, gcPct, bins, seed) {
  let s = seed >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const out = []; const g = gcPct / 100;
  let acc = 0;
  for (let i = 0; i < reads; i++) {
    let seq = '', qs = '';
    for (let j = 0; j < len; j++) {
      acc += g; let gcBase = false;
      if (acc >= 1) { acc -= 1; gcBase = true; }
      seq += gcBase ? (r() < 0.5 ? 'G' : 'C') : r() < 0.5 ? 'A' : 'T';
      const u = r(), Q = u < bins.f37 ? 37 : u < bins.f37 + bins.f23 ? 23 : 12;
      qs += String.fromCharCode(33 + Q);
    }
    out.push(`@read${i}\n${seq}\n+\n${qs}\n`);
  }
  return out.join('');
}
function inspect(text) { const st = new SeqStats(); st.push(text); st.end(); return st.result(); }
const BINS = { f37: 0.9365, f23: 0.0402 };
const READS = 3000, LEN = 150;
const hostGcFrom = (gc, f) => (gc - f * GC_FUNGUS) / (1 - f);
const HOST = hostGcFrom(ROWS[1][7], ROWS[1][4] / 100); // pinned on E1, the 24 h sample
const mixMeasured = INF.map(([s, , , , pc]) => {
  const f = pc / 100, nF = Math.round(READS * f);
  const text = library(READS - nF, LEN, HOST, BINS, 31) + library(nF, LEN, GC_FUNGUS, BINS, 97);
  const R = inspect(text);
  return { s, f, gc: R.gc * 100, law: HOST + f * (GC_FUNGUS - HOST), reads: R.reads, bases: R.bases, meanLen: R.meanLen, n50: R.n50, q30: R.q30 * 100, meanQ: R.meanQ };
});
const one = inspect(library(READS, LEN, GC_FUNGUS, BINS, 5));

// ---- is the GC column monotone in the fungal share, as any two-component mixture must be?
let inv = 0, pairs = 0;
for (let i = 0; i < INF.length; i++) for (let j = i + 1; j < INF.length; j++) {
  pairs++;
  const a = INF[i], b = INF[j];
  if ((a[4] - b[4]) * (a[7] - b[7]) < 0) inv++;
}
let sx = 0, sy = 0, sxx = 0, sxy = 0; const n = INF.length;
for (const r of INF) { const x = r[4] / 100, y = r[7]; sx += x; sy += y; sxx += x * x; sxy += x * y; }
const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx), inter = (sy - slope * sx) / n;
let tot = 0, res = 0; const my = sy / n;
for (const r of INF) { const x = r[4] / 100, y = r[7]; tot += (y - my) ** 2; res += (y - (inter + slope * x)) ** 2; }
const R2 = 1 - res / tot;
const ceil = INF.map(([s, , , , pc, , , gc]) => { const f = pc / 100, cap = HOST + f * (GC_FUNGUS - HOST); return { s, f, gc, cap, excess: gc - cap, needed: (100 * (gc - HOST)) / (GC_FUNGUS - HOST), printed: pc }; });

// ---- figures
const FF = Array.from({ length: 93 }, (_, i) => i);
const fig1 = chart({
  title: 'GC content against the share of fungal reads',
  xLabel: 'reads mapping to the fungal genome (%)', yLabel: 'GC content of the library (%)',
  series: [
    { name: 'two-component mixture law', x: FF, y: FF.map((p) => HOST + (p / 100) * (GC_FUNGUS - HOST)) },
    { name: 'scaffold mixtures measured by the tool', x: mixMeasured.map((m) => m.f * 100), y: mixMeasured.map((m) => m.gc), kind: 'dots', size: 3.6, colour: 'var(--c-tools)' },
    { name: "paper's Table 2", x: ROWS.map((r) => r[4]), y: ROWS.map((r) => r[7]), kind: 'dots', size: 3.6, colour: 'var(--ink)' },
    { name: 'least squares through the 9 infected samples', x: [0, 30], y: [inter, inter + slope * 0.3], colour: 'var(--muted)', dash: '5 4' },
  ],
  xDomain: [0, 92], yDomain: [42, 55],
  desc: 'The mixture law rises from the host transcriptome GC to the pure fungal culture GC. Scaffold libraries mixed at each printed share and measured by the tool lie on that line. The paper printed GC values do not: four of the nine infected samples sit above it, and a least-squares line through them slopes downwards.',
});

const IX = ceil.map((_, i) => i + 1);
const fig2 = chart({
  title: 'The most GC a library with that many fungal reads can have', width: 560, height: 300,
  xLabel: 'infected sample', yLabel: 'GC content (%)',
  xTicks: IX, xFmt: (v) => ceil[v - 1]?.s ?? '',
  series: [
    { name: 'ceiling from the printed mapping rate', x: IX, y: ceil.map((c) => c.cap), kind: 'dots', size: 4 },
    { name: 'printed GC', x: IX, y: ceil.map((c) => c.gc), kind: 'dots', size: 4, colour: 'var(--ink)' },
  ],
  yDomain: [43.5, 49.5],
  desc: 'For each infected sample, the largest GC content a mixture of host transcriptome and fungus can reach at the printed fungal read share, against the GC content printed. L2 and L3 are nearly four and three points above their ceilings.',
});

const MX = mapRows.map((_, i) => i + 1);
const fig3 = chart({
  title: "Mapping percentages against their own counts", width: 560, height: 280,
  xLabel: 'sample', yLabel: 'printed % − count ÷ reads (percentage points)',
  xTicks: MX, xFmt: (v) => mapRows[v - 1]?.s ?? '',
  series: [{ name: 'difference', x: MX, y: mapRows.map((r) => r.diff), kind: 'dots', size: 4 }],
  yDomain: [-0.6, 1.3], hlines: [{ y: 0, text: 'exact' }],
  desc: 'Four of the ten rows reproduce their own mapping percentage from the count and the read total to five decimal places; the other six miss by between minus 0.37 and plus 1.10 percentage points, in both directions.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'mixture', figure(fig1, "Figure 1. GC content against the fungal read share. The solid line is the only shape a two-component mixture can take, pinned at one end by the pure-culture library. Blue dots are scaffold libraries we mixed at each printed share and measured with the FASTQ inspector itself, which land on the line; dark dots are the paper's own GC column, which does not."));
md = inject(md, 'ceiling', figure(fig2, 'Figure 2. The largest GC content each infected library could have, given the fungal read share printed in the same row, against the GC content printed. A library cannot be more GC-rich than its richest component.'));
md = inject(md, 'mapping', figure(fig3, "Figure 3. Each row's printed mapping percentage minus the percentage its own unique-map count and clean-read total give. Four rows are exact; six are not, in both directions, so no single change of denominator explains them."));
fs.writeFileSync(ART, md);

console.log('read length:'); for (const r of lenRows) console.log(` ${r.s.padEnd(6)} ${r.got.toFixed(3)} window [${r.lo.toFixed(2)}, ${r.hi.toFixed(2)}] ${r.holds150 ? '150 ok' : 'NO'}`);
console.log('mapping %:'); for (const r of mapRows) console.log(` ${r.s.padEnd(6)} computed ${r.got.toFixed(4)} printed ${r.printed} diff ${r.diff.toFixed(4)}`);
console.log('quality:'); for (const r of qRows) console.log(` ${r.s.padEnd(6)} f37 ${r.f37.toFixed(4)} f23 ${r.f23.toFixed(4)} below20 ${r.flow.toFixed(4)} meanQ [${r.mqLo.toFixed(3)}, ${r.mqHi.toFixed(3)}] error rate [${r.erLo.toFixed(4)}, ${r.erHi.toFixed(4)}] %`);
console.log('host GC pinned on E1 =', HOST.toFixed(4));
console.log('implied host GC per sample:', INF.map(([s, , , , pc, , , gc]) => `${s} ${hostGcFrom(gc, pc / 100).toFixed(3)}`).join(', '));
console.log('tool mixtures:'); for (const m of mixMeasured) console.log(` ${m.s.padEnd(6)} f ${(100 * m.f).toFixed(2)}% tool GC ${m.gc.toFixed(4)} law ${m.law.toFixed(4)} diff ${(m.gc - m.law).toFixed(4)}`);
console.log('one pure library: reads', one.reads, 'bases', one.bases, 'meanLen', one.meanLen, 'n50', one.n50, 'GC', (one.gc * 100).toFixed(4), 'Q30', (one.q30 * 100).toFixed(3), 'meanQ', one.meanQ.toFixed(3));
console.log('monotonicity: inversions', inv, 'of', pairs, 'pairs');
console.log('least squares GC =', inter.toFixed(3), '+', slope.toFixed(3), '* f   R2', R2.toFixed(4), ' law needs slope', (GC_FUNGUS - HOST).toFixed(3));
console.log('ceiling test:'); for (const c of ceil) console.log(` ${c.s.padEnd(6)} f ${c.printed}% GC ${c.gc} ceiling ${c.cap.toFixed(3)} ${c.excess > 0 ? 'EXCEEDS by ' + c.excess.toFixed(3) : 'ok'} | share needed ${c.needed.toFixed(2)}% (${(c.needed / c.printed).toFixed(2)}x)`);
console.log('figure bytes', fig1.length, fig2.length, fig3.length);
