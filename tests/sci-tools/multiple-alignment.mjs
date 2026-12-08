// #T1524 Multiple alignment. BLOSUM62 and global affine pairwise scores were compared with Biopython 1.8x
// (substitution_matrices.load('BLOSUM62'), PairwiseAligner with open -10, extend -0.5, end gaps charged): the sum of the
// whole matrix is -543, and four random-pair optimal scores match exactly. The sum-of-pairs score of a
// fixed 4 x 11 alignment (90.0) was computed with an independent Python script. Quality on a made-up family with a
// known true alignment is measured by Q (share of true residue pairs recovered) and TC (true columns recovered).
import * as M from '../../src/lib/sci/multiple-alignment.ts';

export default async (check) => {
  const near = (a, b, t) => Math.abs(a - b) <= t;
  const sc = M.makeScoring('protein', { open: 10, ext: 0.5, endFactor: 1 });
  check('msa: BLOSUM62 matches Biopython (W-W 11, A-R -1, C-C 9, X-X -1; whole-matrix sum)', M.BLOSUM62[M.AA.indexOf('W')][M.AA.indexOf('W')] === 11 && M.BLOSUM62[0][1] === -1 && M.BLOSUM62[M.AA.indexOf('C')][M.AA.indexOf('C')] === 9 && M.BLOSUM62[22][22] === -1 && M.BLOSUM62.flat().reduce((a, b) => a + b, 0) === -543);
  const pairs = [["CYNHDSPSMEDSAMFVAPHGYDLAAAWAMEFATGPSWGKGGPIAFWDQIDLTFTEIIYSTMYRSGMFQKWKNPTDQTMKS", "CENSDIPSMEDSAMFVAPHGAAWAMEFATGPSWGKGGPIAFWDQIDLTFTGMTEIIYSTMYRSGMFQKWKNPTMQTMYS", 365.5], ["CYNHDSPSMEDSAMFVAPHGYDLAAAWAMEFATGPSWGKGGPIAFWDQIDLTFTEIIYSTMYRSGMFQKWKNPTDQTMKS", "CYNHDSPSMEDSAMFVTPHGAAWAMEFATGWSWGKGGPIAYPDQITLTFTSKYRIIYSTMYRSGMFQKWKEPTDQTAKS", 348.5]];
  const ok = pairs.every(([a, b, ref]) => near(M.pairAlign(Uint8Array.from(a, (c) => sc.code(c)), Uint8Array.from(b, (c) => sc.code(c)), sc).score, ref, 1e-9));
  check('msa: pairwise global affine scores equal Biopython (365.5 and 348.5)', ok);

  const aln = ['MKV-LAAGIVA', 'MKVILAA-IVA', 'MRVILSAGI-A', 'M-VILAAGLVA'];
  check('msa: weighted sum of pairs, unit weights, matches an independent script (90.0)', near(M.spScorePlain(aln, sc), 90, 1e-9));
  check('msa: sum of pairs is not changed by a gap-only column', near(M.spScorePlain(aln.map((s) => s.slice(0, 5) + '-' + s.slice(5)), sc), 90, 1e-9));

  const f = M.simulateFamily(12, 150, { seed: 3, sub: 0.07, indel: 0.012 });
  const r0 = M.align(f.seqs, { refine: 0 }), r2 = M.align(f.seqs, { refine: 2 }), q0 = M.compareAlignments(f.truth, r0.aligned), q2 = M.compareAlignments(f.truth, r2.aligned);
  check('msa: made-up family of 12 (150 aa, 7 % substitutions per branch): Q >= 0.9 and TC >= 0.65', q0.q >= 0.9 && q0.tc >= 0.65);
  check('msa: refinement never lowers the sum-of-pairs score and keeps Q above 0.9', r2.sp >= r0.sp - 1e-9 && q2.q >= 0.9);
  check('msa: every aligned row, with gaps removed, is the input sequence', r2.aligned.every((s, i) => s.replace(/-/g, '') === f.seqs[i].seq) && new Set(r2.aligned.map((s) => s.length)).size === 1);
  const rn = M.align(f.seqs, { tree: 'nj', distance: 'full', refine: 1 });
  check('msa: neighbour-joining guide tree with full pairwise distances also gives Q >= 0.9', M.compareAlignments(f.truth, rn.aligned).q >= 0.9);
  check('msa: guide tree Newick names every sequence', f.seqs.every((s) => r2.guide.newick.includes(s.name + ':') || r2.guide.newick.includes(s.name + ',') || r2.guide.newick.includes(s.name + ')')) && r2.guide.weights.reduce((a, b) => a + b, 0) > 0.999);

  const dna = M.parseFasta('>a\nATGGCGTACGTTAGCATC\n>b\nATGGCGTTAGCATC\n>c\nATGGCGTACGTTAGCATC\n');
  const rd = M.align(dna, { refine: 1 });
  check('msa: DNA with a 4-base deletion gets one gap of 4 and the identical sequences stay gap-free', rd.kind === 'dna' && rd.aligned[1].replace(/-/g, '') === 'ATGGCGTTAGCATC' && (rd.aligned[1].match(/-+/g) || []).join() === '----' && rd.aligned[0] === rd.aligned[2] && rd.aligned[0] === 'ATGGCGTACGTTAGCATC');

  const al = ['MKV-LA', 'MKVILA', 'MRVILS'];
  check('msa: conservation line * : . and space', M.conservationLine(al, 'protein') === '*:* *:' && M.conservationLine(['AC', 'AC'], 'dna') === '**' && M.conservationLine(['A-', 'AC'], 'dna') === '* ');
  check('msa: consensus keeps columns with a majority, marks others and gap columns', M.consensus(['ACGT-', 'ACGA-', 'ATGC-', 'A-GG-']) === 'AC' + 'G' + '.' + '-');
  const id = M.identityMatrix(['AAAA', 'AAAT', 'A-AT', 'TTTT']);
  check('msa: percent identity counts identical over aligned (gap-free) columns', near(id[0][1], 75, 1e-9) && near(id[0][2], 100 * 1 / 1 * (2 / 3), 1e-9) && near(id[1][2], 100, 1e-9) && id[0][0] === 100 && near(id[0][3], 0, 1e-9));
  const fa = M.toFasta(r2.names, r2.aligned), back = M.parseAlignedFasta(fa);
  check('msa: FASTA export reads back unchanged; Clustal export has its header and a conservation line', back.every((s, i) => s.seq === r2.aligned[i]) && M.toClustal(r2.names, r2.aligned, 'protein').startsWith('CLUSTAL') && /\*/.test(M.toClustal(r2.names, r2.aligned, 'protein')));

  let msg = ''; try { M.align([{ name: 'x', seq: 'ACGT' }]); } catch (e) { msg = e.message; }
  check('msa: a single sequence gives a plain message', /at least 2/.test(msg));
  const two = M.align([{ name: 'a', seq: 'MKVLAAGIVA' }, { name: 'b', seq: 'MKVLAAGIVA' }]);
  check('msa: two identical sequences align without gaps; unknown letters (X, B, Z) are accepted', two.aligned[0] === two.aligned[1] && !/-/.test(two.aligned[0]) && M.align([{ name: 'a', seq: 'MKVXLAAB' }, { name: 'b', seq: 'MKVALAAD' }]).aligned[0].length >= 8);
  const D = M.kmerDistances([Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8]), Uint8Array.from([1, 2, 3, 4, 5, 6, 7, 8]), Uint8Array.from([9, 9, 9, 9, 9, 9, 9, 9])], 3, 23);
  check('msa: k-mer distance is 0 for identical and 1 for unrelated sequences', D[0][1] === 0 && D[0][2] === 1);
};
