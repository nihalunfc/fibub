// Figures for src/blog/discoveries/deep-sea-isopod-genome-survey-kmer-depth-32-against-134-gigabases.md,
// made with the maths of the K-mer counter (src/lib/sci/kmer.ts: KmerCounter, spectrum, genomeEstimate).
// Run: node scripts/blog-figures/deep-sea-isopod-genome-survey-kmer-depth-32-against-134-gigabases.mjs
import fs from 'node:fs';
import { KmerCounter, spectrum, genomeEstimate } from '../../src/lib/sci/kmer.ts';
import { poisson } from '../../src/lib/sci/sbssa.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/deep-sea-isopod-genome-survey-kmer-depth-32-against-134-gigabases.md', import.meta.url);

// ---- Numbers from the paper (Wang, Hui and Sha 2025, Diversity 17(4): 297, CC BY 4.0) ----
const P = {
  k: 17, hetPeak: 16, mainPeak: 32, repeatPeak: 64,
  size: 1056738515,            // bp, "estimated genome size"
  raw: 136.21e9, clean: 134.09e9, effective: 98.45, depth: 128,
  het: 1.14, repeats: 66.31, gcReads: 32.40, gcScaffold: 35.09,
  readLen: 150,                // PE150 library (stated as the platform read length)
};

// ---- Audit 1: the data volumes against each other ----
const effective = (100 * P.clean) / P.raw;                 // paper says 98.45 %
const depthClean = P.clean / P.size;                       // read depth from the clean data
const depthRaw = P.raw / P.size;                           // read depth from the raw data
const kmersFromSize = P.size * P.mainPeak;                 // 17-mers the size formula must have used

// ---- Audit 2: read depth and k-mer depth are not the same number ----
// A read of length L yields L - k + 1 k-mers, so k-mer depth = read depth x (L - k + 1) / L.
const kFrac = (P.readLen - P.k + 1) / P.readLen;           // 134/150
const kmerDepthIfAllClean = depthClean * kFrac;            // what a 134.09 Gb run would show
const dataForPeak32 = (P.mainPeak / kFrac) * P.size;       // data volume that puts the peak at 32
const shareUsed = (100 * dataForPeak32) / P.clean;

// ---- Audit 3: how much of the spectrum should sit in the heterozygous peak ----
// A k-mer is heterozygous when it spans at least one of the SNP sites between the two haplotypes.
const h = P.het / 100;
const homShare = (1 - h) ** P.k;                           // share of k-mer positions with no SNP
const hetShare = 1 - homShare;
const distinctRatio = (2 * hetShare) / homShare;            // distinct het k-mers per distinct hom k-mer
const hetFracDistinct = (2 * hetShare) / (2 * hetShare + homShare);
const byK = [11, 13, 15, 17, 19, 21, 25].map((k) => {
  const hom = (1 - h) ** k;
  return { k, frac: (2 * (1 - hom)) / (2 * (1 - hom) + hom) };
});

// ---- A scaled-down diploid genome at the paper's heterozygosity, run through the real counter ----
// OUR simulation: haploid length 1 Mb (not 1.06 Gb), 1.14 % heterozygosity, PE150-length reads, 0.1 % base
// errors, and just enough data to put the homozygous peak at 32x, as the paper reports.
const G = 1_000_000, ERR = 0.001, BASES = 'ACGT';
let s = 20250420 >>> 0;
const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const base = () => BASES[Math.floor(rnd() * 4)];

let hapA = '';
for (let i = 0; i < G; i++) hapA += base();
// A 60 kb block present twice, so some k-mers sit at twice the homozygous depth (the paper's 64x peak).
hapA = hapA.slice(0, 400_000) + hapA.slice(100_000, 160_000) + hapA.slice(460_000);
const LEN = hapA.length;
let hapB = '', snps = 0;
for (let i = 0; i < LEN; i++) {
  if (rnd() < h) { let c = base(); while (c === hapA[i]) c = base(); hapB += c; snps++; } else hapB += hapA[i];
}

const reads = Math.round((P.mainPeak / kFrac) * LEN / P.readLen); // homozygous k-mer depth = 32x
const kc = new KmerCounter({ k: P.k, canonical: true });
let buf = '';
for (let r = 0; r < reads; r++) {
  const hap = rnd() < 0.5 ? hapA : hapB, p = Math.floor(rnd() * (LEN - P.readLen + 1));
  let read = hap.slice(p, p + P.readLen);
  if (rnd() < ERR * P.readLen) { const j = Math.floor(rnd() * P.readLen); read = read.slice(0, j) + base() + read.slice(j + 1); }
  buf += `@r${r}\n${read}\n+\n${'I'.repeat(P.readLen)}\n`;
  if (buf.length > 4e6) { kc.push(buf); buf = ''; }
}
kc.push(buf); kc.end();
const hist = spectrum(kc.counts, 200);
const est = genomeEstimate(hist);
const peakOf = (lo, hi) => { let b = lo; for (let m = lo; m <= hi; m++) if (hist[m] > hist[b]) b = m; return b; };
const sim = {
  reads, snps, bases: kc.bases, distinct: kc.counts.size, totalKmers: kc.total,
  hetPeak: peakOf(10, 24), mainPeak: peakOf(25, 45), repeatPeak: peakOf(50, 85),
  valley: est.valley, estPeak: est.peak, size: est.size, ratio: est.size / LEN,
  hetArea: hist.slice(9, 25).reduce((a, b) => a + b, 0), homArea: hist.slice(25, 46).reduce((a, b) => a + b, 0),
};
sim.areaRatio = sim.hetArea / sim.homArea;

// A second, repeat-free run, to test the predicted ratio of the two peaks' areas on its own.
function plainRun() {
  let a = '';
  for (let i = 0; i < G; i++) a += base();
  let b = '';
  for (let i = 0; i < G; i++) { if (rnd() < h) { let c = base(); while (c === a[i]) c = base(); b += c; } else b += a[i]; }
  const n = Math.round((P.mainPeak / kFrac) * G / P.readLen), c2 = new KmerCounter({ k: P.k, canonical: true });
  let bu = '';
  for (let r = 0; r < n; r++) {
    const hap = rnd() < 0.5 ? a : b, p = Math.floor(rnd() * (G - P.readLen + 1));
    let read = hap.slice(p, p + P.readLen);
    if (rnd() < ERR * P.readLen) { const j = Math.floor(rnd() * P.readLen); read = read.slice(0, j) + base() + read.slice(j + 1); }
    bu += `@r${r}\n${read}\n+\n${'I'.repeat(P.readLen)}\n`;
    if (bu.length > 4e6) { c2.push(bu); bu = ''; }
  }
  c2.push(bu); c2.end();
  const hh = spectrum(c2.counts, 200), e2 = genomeEstimate(hh);
  const het = hh.slice(8, 25).reduce((x, y) => x + y, 0), hom = hh.slice(25, 60).reduce((x, y) => x + y, 0);
  return { het, hom, ratio: het / hom, genomic: het + hom, size: Math.round(e2.size), peak: e2.peak, valley: e2.valley, off: +(100 * (e2.size / G - 1)).toFixed(2) };
}
const plain = plainRun();
// Predicted distinct genomic 17-mers: one per SNP-free window, two per window carrying a difference.
const predDistinct = Math.round(G * (homShare + 2 * hetShare));
plain.predicted = predDistinct;
plain.predOff = +(100 * (plain.genomic / predDistinct - 1)).toFixed(2);
// Why the two peaks cannot be split with one cut: the Poisson tails overlap.
let leak = 0; for (let n = 0; n < 25; n++) leak += poisson(n, 32);
let leakUp = 0; for (let n = 25; n < 200; n++) leakUp += poisson(n, 16);
plain.leakDown = +(100 * leak).toFixed(1);
plain.leakUp = +(100 * leakUp).toFixed(2);

// ---- Charts ----
const ms = Array.from({ length: 87 }, (_, i) => i + 4);
const fig1 = chart({
  title: 'A 17-mer spectrum at the paper’s heterozygosity', xLabel: 'Times a 17-mer is seen (multiplicity)', yLabel: 'Distinct 17-mers (thousands)',
  series: [{ name: '', noLegend: true, kind: 'line', x: ms, y: ms.map((m) => +(hist[m] / 1000).toFixed(2)) }],
  xDomain: [4, 90], vlines: [
    { x: sim.hetPeak, text: `${sim.hetPeak}× one haplotype` },
    { x: sim.mainPeak, text: `${sim.mainPeak}× both`, dy: 14 },
    { x: sim.repeatPeak, text: `${sim.repeatPeak}× two-copy repeat`, left: true, dy: 28 },
  ],
  desc: `A simulated 17-mer spectrum for a 1 Mb diploid genome with 1.14 per cent heterozygosity, counted by fibub's k-mer counter. Peaks fall at ${sim.hetPeak}, ${sim.mainPeak} and ${sim.repeatPeak} times, the same 16, 32 and 64 pattern the paper reports.`,
  height: 280,
});

const vols = Array.from({ length: 61 }, (_, i) => 5 + i * 2.5); // Gb
const fig2 = chart({
  title: 'What data volume puts the 17-mer peak at 32×?', xLabel: 'Sequence data used (Gb)', yLabel: '17-mer depth of the main peak (×)',
  series: [{ name: '', noLegend: true, kind: 'line', x: vols, y: vols.map((v) => +((v * 1e9 / P.size) * kFrac).toFixed(2)) }],
  xDomain: [5, 155], yDomain: [0, 130],
  hlines: [{ y: P.mainPeak, text: 'paper’s main peak, 32×' }, { y: +kmerDepthIfAllClean.toFixed(1), text: `all 134.09 Gb would give ${kmerDepthIfAllClean.toFixed(0)}×` }],
  vlines: [{ x: +(dataForPeak32 / 1e9).toFixed(1), text: `${(dataForPeak32 / 1e9).toFixed(1)} Gb` }, { x: 134.09, text: '134.09 Gb', left: true, dy: 14 }],
  desc: `17-mer depth rises in a straight line with the data used. The paper's main peak of 32 times corresponds to about ${(dataForPeak32 / 1e9).toFixed(0)} Gb of reads, not the 134.09 Gb of clean data it reports.`,
  height: 280,
});

const fig3 = chart({
  title: 'Share of distinct k-mers that are heterozygous', xLabel: 'Word length k', yLabel: 'Share of distinct k-mers (%)',
  series: [
    { name: 'At 1.14 % heterozygosity', kind: 'line', x: byK.map((d) => d.k), y: byK.map((d) => +(100 * d.frac).toFixed(1)) },
    { name: 'At 0.3 % (a typical animal)', kind: 'line', x: byK.map((d) => d.k), y: byK.map((d) => { const hom = (1 - 0.003) ** d.k; return +((100 * 2 * (1 - hom)) / (2 * (1 - hom) + hom)).toFixed(1); }) },
  ],
  xDomain: [11, 25], yDomain: [0, 50],
  desc: `At 1.14 per cent heterozygosity, ${(100 * hetFracDistinct).toFixed(0)} per cent of distinct 17-mers carry a difference between the two haplotypes, which is why the half-depth peak is so plain in this genome.`,
  height: 270,
});

console.log(JSON.stringify({
  effective: +effective.toFixed(2), depthClean: +depthClean.toFixed(1), depthRaw: +depthRaw.toFixed(1),
  kmersFromSize, kFrac: +kFrac.toFixed(4), kmerDepthIfAllClean: +kmerDepthIfAllClean.toFixed(1),
  dataForPeak32Gb: +(dataForPeak32 / 1e9).toFixed(2), shareUsed: +shareUsed.toFixed(1),
  homShare: +homShare.toFixed(4), hetShare: +hetShare.toFixed(4), distinctRatio: +distinctRatio.toFixed(3),
  hetFracDistinct: +(100 * hetFracDistinct).toFixed(1), byK: byK.map((d) => ({ k: d.k, pc: +(100 * d.frac).toFixed(1) })),
  sim: { ...sim, size: Math.round(sim.size), ratio: +sim.ratio.toFixed(4), areaRatio: +sim.areaRatio.toFixed(3), LEN }, plain: { ...plain, ratio: +plain.ratio.toFixed(3) },
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'spectrum', figure(fig1, `Figure 1. A 17-mer spectrum our simulation puts through the K-mer counter: a 1 Mb diploid genome with 1.14 % heterozygosity and a two-copy 20 kb repeat, read at enough depth to place the homozygous peak at 32x. The three peaks land at ${sim.hetPeak}x, ${sim.mainPeak}x and ${sim.repeatPeak}x, the pattern the paper reports. Simulated, not the paper's data.`));
  md = inject(md, 'depth', figure(fig2, 'Figure 2. 17-mer depth against the amount of sequence used, for a 1.0567 Gb genome and 150-base reads. The paper’s own three numbers do not meet at one point.'));
  md = inject(md, 'hetk', figure(fig3, 'Figure 3. The share of distinct k-mers that differ between the two haplotypes, against word length, at the paper’s heterozygosity and at a more usual animal value.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((x) => (x.length / 1024).toFixed(1) + ' KB').join(', '));
}
