// #T174 FASTQ inspector: the arithmetic the article
// src/blog/discoveries/shoot-blight-transcriptome-gc-against-mapping-rate.md rests on.
// Scaffold libraries are written here and read back by the real streaming reader, so every target is an exact
// integer, an exact share of bases or a closed form, never a decimal we printed.
import { SeqStats } from '../../src/lib/sci/fastq.ts';

// A scaffold library with an exact GC share: a running fractional accumulator decides each base, so the G+C count
// is the rounded share of the whole library, not a random draw. Qualities use the four Illumina levels.
function library(reads, len, gcPct, bins, seed, offset = 33) {
  let s = seed >>> 0;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const g = gcPct / 100;
  let acc = 0, out = '';
  for (let i = 0; i < reads; i++) {
    let seq = '', qs = '';
    for (let j = 0; j < len; j++) {
      acc += g;
      let gcBase = false;
      if (acc >= 1) { acc -= 1; gcBase = true; }
      seq += gcBase ? (r() < 0.5 ? 'G' : 'C') : r() < 0.5 ? 'A' : 'T';
      const u = r(), Q = u < bins.f37 ? 37 : u < bins.f37 + bins.f23 ? 23 : 12;
      qs += String.fromCharCode(offset + Q);
    }
    out += `@read${i}\n${seq}\n+\n${qs}\n`;
  }
  return out;
}

function read(text, chunk = 65536) {
  const st = new SeqStats();
  for (let i = 0; i < text.length; i += chunk) st.push(text.slice(i, i + chunk));
  st.end();
  return st.result();
}

export default async (check, h) => {
  const BINS = { f37: 0.9365, f23: 0.0402 }; // the rest sit at Phred 12
  const LEN = 150;

  // 1. GC is linear in base counts, so a mixture of two libraries of equal read length is exactly linear.
  // 1,000 reads at 30 % GC and 3,000 at 70 % mix to 0.25 x 30 + 0.75 x 70 = 60 %.
  const lowGC = library(1000, LEN, 30, BINS, 11);
  const highGC = library(3000, LEN, 70, BINS, 22);
  const a = read(lowGC), b = read(highGC), mix = read(lowGC + highGC);
  // The windows below are one base wide: 100 x (1 / bases) in percentage points, with a hair of slack for the
  // floating-point comparison itself.
  const window = (r) => (100 * 1.001) / r.bases;
  h.near('fastq: the 30 % library reads back at 30 % GC, within one base', 100 * a.gc, 30, window(a));
  h.near('fastq: the 70 % library reads back at 70 % GC, within one base', 100 * b.gc, 70, window(b));
  // Each part rounds its own last base, so the mixture's window is two bases wide, not one.
  h.near('fastq: a 1 : 3 mixture of 30 % and 70 % GC reads back at 60 %', 100 * mix.gc, 60, 2 * window(mix));
  check('fastq: the mixture G+C count is within two bases of 60 % of its bases',
    Math.abs(mix.counts.G + mix.counts.C - 0.6 * mix.bases) <= 2);
  h.near('fastq: the mixture GC is the read-weighted mean of its parts',
    mix.gc, (a.bases * a.gc + b.bases * b.gc) / (a.bases + b.bases), 1e-12);
  check('fastq: the mixture holds every read of both parts', mix.reads === a.reads + b.reads && mix.bases === a.bases + b.bases);

  // 2. Reads, bases, mean length and N50 are exact for a library of fixed-length reads.
  const flat = read(library(3000, LEN, 45, BINS, 33));
  check('fastq: 3,000 reads of 150 bases read back as 3,000 reads', flat.reads === 3000);
  check('fastq: and as exactly 450,000 bases', flat.bases === 3000 * LEN);
  h.near('fastq: mean length is 150 exactly', flat.meanLen, 150, 0);
  check('fastq: N50 of fixed-length reads is the read length', flat.n50 === LEN && flat.minLen === LEN && flat.maxLen === LEN);
  check('fastq: the format is detected as FASTQ with no errors', flat.format === 'fastq' && flat.errors.length === 0);
  // N50 the standard way: the length at which half of all bases sit in reads that long or longer.
  // 100 reads of 100 bases (10,000 bases) and 10 of 1,000 (10,000 bases): half the bases are in the long ones,
  // so N50 is 1,000, not the mean length of 190.91.
  const mixedLen = read(library(10, 1000, 45, BINS, 44) + library(100, 100, 45, BINS, 55));
  check('fastq: mixed lengths read back as 110 reads of 20,000 bases', mixedLen.reads === 110 && mixedLen.bases === 20000);
  check('fastq: N50 of that library is 1,000, not its mean length', mixedLen.n50 === 1000);
  h.near('fastq: whose mean length is 20,000 over 110', mixedLen.meanLen, 20000 / 110, 1e-12);

  // 3. Q30 is a share of bases, not of reads, and the four quality levels fix the mean quality.
  // Mean quality = 12 x f12 + 23 x f23 + 37 x f37 with f12 = 1 - f23 - f37.
  const f12 = 1 - BINS.f23 - BINS.f37;
  const predicted = 12 * f12 + 23 * BINS.f23 + 37 * BINS.f37;
  h.rel('fastq: the Q30 share of bases is f37', flat.q30, BINS.f37, 1e-3);
  h.near('fastq: mean quality follows the four-level prediction', flat.meanQ, predicted, 0.05);
  check('fastq: Q30 counts bases, so it is not the share of reads at mean quality 30 or more',
    (() => { const hi = flat.readQ.reduce((t, n, q) => (q >= 30 ? t + n : t), 0); return hi / flat.reads !== flat.q30; })());
  check('fastq: the quality codes seen are exactly 12, 23 and 37', flat.minCode === 12 && flat.maxCode === 37);

  // 4. The same library written with the Phred+64 offset is detected and gives the same quality numbers.
  const p64 = read(library(3000, LEN, 45, BINS, 33, 64));
  check('fastq: a Phred+64 library is detected as offset 64', p64.offset === 64 && flat.offset === 33);
  h.near('fastq: offset 64 gives the same mean quality as offset 33', p64.meanQ, flat.meanQ, 1e-12);
  h.near('fastq: and the same Q30 share', p64.q30, flat.q30, 1e-12);
  check('fastq: and the same GC, which the offset cannot touch', p64.gc === flat.gc);

  // 5. The read-length identity behind the article: clean bases divided by clean reads is 150 in every row of
  // Table 2 of Lin et al. (2025), Biology 14(11): 1488, doi:10.3390/biology14111488 (CC BY 4.0), within the window
  // that three significant figures in gigabases allows, and that window is narrower than one base everywhere.
  const ROWS = [
    ['BGPDA', 43773234, 6.57], ['E1', 41553844, 6.23], ['E2', 42628686, 6.39], ['E3', 40086040, 6.01],
    ['M1', 44515990, 6.68], ['M2', 42124290, 6.32], ['M3', 43925140, 6.59], ['L1', 45264002, 6.79],
    ['L2', 41676764, 6.25], ['L3', 41358898, 6.20],
  ];
  for (const [s, reads, bG] of ROWS) {
    const lo = ((bG - 0.005) * 1e9) / reads, hi = ((bG + 0.005) * 1e9) / reads;
    check(`fastq: ${s} allows a read length of 150`, 150 >= lo && 150 <= hi);
    check(`fastq: and its window is narrower than one base`, hi - lo < 1);
  }
  h.near('fastq: the printed bases of BGPDA over its reads is 150 to two decimals',
    (6.57e9) / 43773234, 150, 0.1);
};
