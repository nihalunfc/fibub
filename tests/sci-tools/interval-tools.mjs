// #T175 Interval tools. The reader's coordinate conventions, and merge / intersect / subtract against a
// brute-force base-by-base implementation written here from the definitions. Every check is an exact integer
// identity or a closed form. Added with
// src/blog/discoveries/cereal-pal-gene-coordinates-tandem-arrays-and-a-duplicated-row.md.
import { parseIntervals, detectFormat, merge, intersect, subtract, overlapping, notOverlapping, coveredBases, summary, toBed, sortIv, chromCompare } from '../../src/lib/sci/intervals.ts';

const gff = (rows) => '##gff-version 3\n' + rows.map(([c, a, b], i) => `${c}\tfibub\tgene\t${a}\t${b}\t.\t+\t.\tID=g${i}`).join('\n') + '\n';
const bed = (rows) => rows.map(([c, a, b]) => `${c}\t${a}\t${b}`).join('\n') + '\n';
// Brute force: mark every base of every interval in a set, then count or compare the marks.
const marks = (v) => { const m = new Map(); for (const x of v) { let s = m.get(x.chrom); if (!s) m.set(x.chrom, (s = new Set())); for (let i = x.start; i < x.end; i++) s.add(i); } return m; };
const nMarks = (m) => [...m.values()].reduce((a, s) => a + s.size, 0);

// A tiny repeatable generator, so the random sets are the same on every run.
let seed = 20261207;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const randomSet = (n, span = 400) => Array.from({ length: n }, () => {
  const c = ['cA', 'cB'][Math.floor(rnd() * 2)], s = Math.floor(rnd() * span), len = 1 + Math.floor(rnd() * 60);
  return [c, s, s + len];
});

export default async (check, h) => {
  // --- The two coordinate conventions are the whole point of the reader. ---
  check('intervals: formats are detected', detectFormat(gff([['c1', 100, 199]])) === 'gff' && detectFormat(bed([['c1', 99, 199]])) === 'bed');
  const g1 = parseIntervals(gff([['c1', 100, 199]])), b1 = parseIntervals(bed([['c1', 99, 199]]));
  check('intervals: GFF 100..199 and BED 99-199 are the same interval',
    g1.items[0].start === b1.items[0].start && g1.items[0].end === b1.items[0].end && g1.items[0].start === 99 && g1.items[0].end === 199);
  // For a hundred random pairs, a GFF feature's length must be end - start + 1 exactly.
  let lenOk = true;
  for (let i = 0; i < 100; i++) {
    const a = 1 + Math.floor(rnd() * 1e6), b = a + Math.floor(rnd() * 5000);
    const x = parseIntervals(gff([['c1', a, b]])).items[0];
    if (x.end - x.start !== b - a + 1) lenOk = false;
  }
  check('intervals: a GFF feature is end - start + 1 bases long, 100 random pairs', lenOk);
  check('intervals: BED round trip keeps the positions', toBed(parseIntervals(bed([['c1', 10, 20], ['c1', 30, 45]])).items, true) === 'c1\t10\t20\nc1\t30\t45\n');
  check('intervals: chromosome order is numeric where it can be', chromCompare('chr2', 'chr10') < 0 && chromCompare('chr10', 'chrX') < 0);

  // --- merge, intersect and subtract against brute force, on 40 random sets. ---
  let mergeOk = true, disjointOk = true, splitOk = true, compOk = true;
  for (let t = 0; t < 40; t++) {
    const A = parseIntervals(bed(randomSet(12))).items, B = parseIntervals(bed(randomSet(12))).items;
    const mA = marks(A);
    for (const d of [0, 1, 5, 25]) {
      const m = merge(A, d);
      // Merging at distance 0 must not change the covered bases at all.
      if (d === 0 && nMarks(marks(m)) !== nMarks(mA)) mergeOk = false;
      // Merged blocks must be disjoint and sorted within each chromosome.
      const byC = new Map();
      for (const x of m) (byC.get(x.chrom) ?? byC.set(x.chrom, []).get(x.chrom)).push(x);
      for (const list of byC.values()) for (let i = 1; i < list.length; i++) if (list[i].start < list[i - 1].end) disjointOk = false;
      // Every original base must still be covered, whatever the join distance.
      const mm = marks(m);
      for (const [c, s] of mA) for (const i of s) if (!mm.get(c)?.has(i)) mergeOk = false;
    }
    if (coveredBases(A) !== nMarks(mA)) mergeOk = false;
    // A's bases that overlap B, plus A with B cut out, must be all of A's bases.
    const inter = nMarks(marks(intersect(A, B))), sub = nMarks(marks(subtract(A, B)));
    if (inter + sub !== nMarks(mA)) splitOk = false;
    // intersect -u and -v must partition A's intervals exactly.
    const u = overlapping(A, B).length, v = notOverlapping(A, B).length;
    if (u + v !== A.length) compOk = false;
  }
  check('intervals: merge keeps every covered base and coveredBases matches brute force', mergeOk);
  check('intervals: merged blocks are disjoint and sorted', disjointOk);
  check('intervals: intersect bases + subtract bases = A bases, 40 random pairs', splitOk);
  check('intervals: intersect -u and -v partition A, 40 random pairs', compOk);

  // --- The PAL gene table of the article, as exact integer identities. ---
  // Rice, barley and maize rows of the paper's Table 1 (chromosome coordinates), with Table 2 protein lengths.
  const PAL = [
    ['Chr2', 24973386, 24977336, 701], ['Chr2', 24984871, 24989388, 718], ['Chr2', 24992827, 24995414, 713], ['Chr2', 25006467, 25009121, 713],
    ['Chr4', 25906849, 25910074, 707], ['Chr4', 25926988, 25929732, 714], ['Chr5', 20953410, 20955923, 716],
    ['Chr11', 29012490, 29014744, 700], ['Chr12', 20292893, 20295410, 680],
    ['chr1H', 87346260, 87350619, 715], ['chr1H', 91840019, 91842498, 707], ['chr2H', 176958154, 176963590, 707], ['chr2H', 177374428, 177376948, 723],
    ['chr2H', 638986925, 638989544, 671], ['chr2H', 639339735, 639342347, 469], ['chr3H', 13107105, 13109066, 544],
    ['chr6H', 385750044, 385753866, 704], ['chr6H', 386020334, 386023043, 712],
    ['chr01', 53535992, 53538060, 294], ['chr01', 256851882, 256854364, 698], ['chr02', 27097090, 27137764, 824], ['chr02', 27155785, 27158244, 709],
    ['chr04', 144247018, 144250639, 662], ['chr04', 144354579, 144359013, 728], ['chr04', 144388204, 144390354, 716],
    ['chr05', 183583429, 183587535, 644], ['chr05', 183634336, 183638030, 721], ['chr05', 183663250, 183665394, 714], ['chr05', 183755350, 183757494, 714],
    ['chr06', 163986487, 163987301, 238], ['chr07', 132860160, 132862797, 226],
  ];
  const P = parseIntervals(gff(PAL.map(([c, a, b]) => [c, a, b])));
  check('intervals: the 31 chromosome-mapped PAL genes read with no errors', P.errors.length === 0 && P.items.length === 31 && P.format === 'gff');
  check('intervals: they cover exactly 128,936 bases and the longest is 40,675', coveredBases(P.items) === 128936 && summary(P.items).maxLen === 40675);
  // A gene can never be shorter than its own coding sequence, 3 x (amino acids + 1) with the stop codon.
  const span = (i) => P.items[i].end - P.items[i].start;
  check('intervals: no PAL span is shorter than 3 × (amino acids + 1)', PAL.every(([, , , aa], i) => span(i) >= 3 * (aa + 1)));
  // Three maize genes have a span exactly equal to their coding length - but only read inclusively.
  const exact = PAL.map(([, , , aa], i) => span(i) === 3 * (aa + 1)).filter(Boolean).length;
  const exactHalfOpen = PAL.map(([, a, b, aa]) => b - a === 3 * (aa + 1)).filter(Boolean).length;
  check('intervals: 3 maize spans equal 3 × (aa + 1) read inclusively, 0 read half-open', exact === 3 && exactHalfOpen === 0);
  // The rice Chr2 tandem array closes at a join gap of exactly 11,052 bases and not at 11,051.
  const blocks = (d) => merge(P.items, d).filter((x) => x.chrom === 'Chr2');
  check('intervals: rice Chr2 is 2 blocks at a 11,051 base join and 1 block of 35,736 at 11,052',
    blocks(11051).length === 2 && blocks(11052).length === 1 && blocks(11052)[0].end - blocks(11052)[0].start === 35736 && blocks(11052)[0].count === 4);
  check('intervals: the maize chr05 array of 4 closes at exactly 89,955',
    merge(P.items, 89954).filter((x) => x.chrom === 'chr05').length === 2 && merge(P.items, 89955).filter((x) => x.chrom === 'chr05' && x.count === 4).length === 1);
  check('intervals: 31 genes become 18 blocks at a 500 kb join', merge(P.items, 500000).length === 18);
  // Per-chromosome counts from the tool's own summary.
  const chroms = new Map(summary(P.items).chroms);
  check('intervals: summary counts 4 genes on rice Chr2 and 4 on maize chr05', chroms.get('Chr2').n === 4 && chroms.get('chr05').n === 4);
  h.rel('intervals: rice Chr2 bases = the four spans added up', chroms.get('Chr2').bases, 3951 + 4518 + 2588 + 2655, 1e-15);
};
