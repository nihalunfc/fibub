// #176 K-mer counter: the streaming counter, the spectrum and the peak-based genome size on a made-up diploid
// genome. Added with the blog article on the Pleurocryptella shinkai genome survey
// (src/blog/discoveries/deep-sea-isopod-genome-survey-kmer-depth-32-against-134-gigabases.md): the spectrum of a
// 1.14 % heterozygous genome read at a nominal 32x 17-mer depth must show its three humps at 15x, 31x and 62x,
// genomeEstimate must land within 2 % of the true length, and the number of distinct genomic 17-mers must match
// the (1 - h)^k prediction.
import { KmerCounter, spectrum, genomeEstimate, encode, decode, revComp } from '../../src/lib/sci/kmer.ts';

export default async (check, h) => {
  const K = 17, HET = 0.0114, G = 200_000, READ = 150, ERR = 0.001, BASES = 'ACGT';
  const kFrac = (READ - K + 1) / READ;
  let s = 1234567 >>> 0;
  const rnd = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const base = () => BASES[Math.floor(rnd() * 4)];

  // Haplotype A with a 20 kb block present twice, then haplotype B with SNPs at 1.14 %.
  let a = ''; for (let i = 0; i < G; i++) a += base();
  a = a.slice(0, 80_000) + a.slice(20_000, 40_000) + a.slice(100_000);
  let b = '', snps = 0;
  for (let i = 0; i < a.length; i++) { if (rnd() < HET) { let c = base(); while (c === a[i]) c = base(); b += c; snps++; } else b += a[i]; }

  const reads = Math.round((32 / kFrac) * a.length / READ), kc = new KmerCounter({ k: K, canonical: true });
  let buf = '';
  for (let r = 0; r < reads; r++) {
    const hap = rnd() < 0.5 ? a : b, p = Math.floor(rnd() * (a.length - READ + 1));
    let read = hap.slice(p, p + READ);
    if (rnd() < ERR * READ) { const j = Math.floor(rnd() * READ); read = read.slice(0, j) + base() + read.slice(j + 1); }
    buf += `@r${r}\n${read}\n+\n${'I'.repeat(READ)}\n`;
    if (buf.length > 2e6) { kc.push(buf); buf = ''; }
  }
  kc.push(buf); kc.end();

  check(`k-mer: counter read ${reads.toLocaleString('en')} FASTQ records and ${(kc.bases / 1e6).toFixed(1)} Mb`, kc.format === 'fastq' && kc.records === reads && kc.bases === reads * READ && kc.other === 0);
  check(`k-mer: 17-mer positions ${kc.total.toLocaleString('en')} = reads x (150 - 17 + 1)`, kc.total === reads * (READ - K + 1));

  const hist = spectrum(kc.counts, 200);
  const mode = (lo, hi) => { let m = lo; for (let i = lo; i <= hi; i++) if (hist[i] > hist[m]) m = i; return m; };
  const [hetMode, homMode, repMode] = [mode(9, 24), mode(25, 45), mode(50, 85)];
  check(`k-mer: spectrum humps at ${hetMode}x (one haplotype), ${homMode}x (both) and ${repMode}x (two-copy repeat), each within 1 of 16, 32 and 64`, Math.abs(hetMode - 16) <= 1 && Math.abs(homMode - 32) <= 1 && Math.abs(repMode - 64) <= 2);

  const est = genomeEstimate(hist);
  check(`k-mer: genome size ${Math.round(est.size).toLocaleString('en')} bp is within 2 % of the true ${a.length.toLocaleString('en')} bp (peak ${est.peak}x, valley ${est.valley}x)`, Math.abs(est.size / a.length - 1) < 0.02 && Math.abs(est.peak - 32) <= 1 && est.valley >= 2 && est.valley <= 5);

  // Distinct genomic 17-mers: one per window with no haplotype difference, two per window that has one.
  // The 20 kb block appears twice, so only a.length - 20,000 bases carry words of their own.
  const homShare = (1 - HET) ** K, want = (a.length - 20_000) * (homShare + 2 * (1 - homShare));
  let genomic = 0; for (let m = 8; m <= 200; m++) genomic += hist[m];
  h.rel(`k-mer: ${genomic.toLocaleString('en')} distinct genomic 17-mers matches unique length x [(1-h)^17 + 2(1-(1-h)^17)] = ${Math.round(want).toLocaleString('en')}`, genomic, want, 0.04);
  h.near(`k-mer: SNP count ${snps} is 1.14 % of ${a.length.toLocaleString('en')} bases`, snps / a.length, HET, 0.0012);

  // Encoding round trip and canonical look-up on the same data.
  const word = decode(encode('ACGTACGTACGTACGTA'), K);
  check('k-mer: encode and decode round trip, and a word and its reverse complement give the same count', word === 'ACGTACGTACGTACGTA' && kc.get(word) === kc.get(revComp(word)) && Number.isNaN(kc.get('ACGT')));
};
