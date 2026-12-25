// #T163 DNA sequence tools: the genetic code, reverse complement, six-frame translation, ORF finding, GC content
// and codon usage (src/lib/sci/seqtools.ts). The module is checked against Biopython 1.88 in the tool's own notes;
// the cases here are textbook results plus the primer audit from the Bacillus patagoniensis protease article
// (/blog/discoveries/bacillus-protease-orf-length-codon-count-and-kcat-mass-audit/).
import * as S from '../../src/lib/sci/seqtools.ts';

export default async (check) => {
  const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute tolerance: percentages here sit near 0 and near 100

  // ---- The genetic code and the complement ----
  check('seqtools: ATG GCA TAA translates to M A stop', S.translate('ATGGCATAA') === 'MA*');
  check('seqtools: translation starts at the chosen offset and drops a part codon', S.translate('GATGGCATAA', 1) === 'MA*' && S.translate('ATGGC') === 'M');
  check('seqtools: reverse complement of ATGC is GCAT, and an ambiguity code becomes N', S.reverseComplement('ATGC') === 'GCAT' && S.reverseComplement('ATGRCN') === 'NGYCAT');
  check('seqtools: complement does not reverse', S.complement('ATN') === 'TAN');
  check('seqtools: reverse complement twice gives the sequence back', S.reverseComplement(S.reverseComplement('GGATCCGAATTCACGT')) === 'GGATCCGAATTCACGT');

  // ---- GC content ----
  check('seqtools: GC of ATGC is 50 %, N is left out, S counts as GC and W as AT', S.gc('ATGC') === 0.5 && S.gc('ATGCN') === 0.5 && S.gc('SSWW') === 0.5 && S.gc('GGGG') === 1);
  check('seqtools: GC of a sequence with no countable bases is NaN', Number.isNaN(S.gc('NNN')));

  // ---- FASTA parsing ----
  { const p = S.parse('>x\nATGC atgc\nZZ'); check('seqtools: FASTA parse upper-cases, keeps spaces out and counts dropped letters', p.name === 'x' && p.seq === 'ATGCATGC' && p.dropped === 2 && p.records === 1); }

  // ---- ORF finding, both strands, 1-based coordinates ----
  { const seq = 'TTTTTT' + 'ATG' + 'AAAGCGTGG'.repeat(4) + 'TAA' + 'TTTT';
    const top = S.findOrfs(seq, 5, 'atg', true);
    check('seqtools: a planted ORF is found on the top strand with 1-based ends and the stop included', top.length === 1 && top[0].strand === '+' && top[0].start === 7 && top[0].end === 48 && top[0].nt === 42 && top[0].aa === 13 && top[0].protein === 'MKAWKAWKAWKAW');
    const bottom = S.findOrfs(S.reverseComplement(seq), 5, 'atg', true);
    check('seqtools: the same ORF is found on the bottom strand of the reverse complement', bottom.length === 1 && bottom[0].strand === '−' && bottom[0].protein === 'MKAWKAWKAWKAW');
    check('seqtools: top strand only finds nothing in the reverse complement', S.findOrfs(S.reverseComplement(seq), 5, 'atg', false).length === 0); }

  // ---- Codon usage ----
  { const u = S.codonUsage(['ATGGCAGCATAA']);
    check('seqtools: codon counts and RSCU for a 4-codon CDS (GCA used for both alanines, RSCU 4)', u.total === 4 && u.n.GCA === 2 && u.n.ATG === 1 && u.n.TAA === 1 && u.rscu.GCA === 4 && u.rscu.GCT === 0 && u.rscu.ATG === 1); }

  // ---- New with the Bacillus patagoniensis protease article (Li et al. 2025, CC BY 4.0) ----
  const FWD = 'GGGTCGCGGATCCGAATTCGCAGAGGAAGCGAAAGAG';
  const REV = 'CGAGTGCGGCCGCAAGCTTACGTGTTGCTGCTTCTGCG';
  check('seqtools: the paper’s forward primer is 37 nt, 59.5 % GC, and its 18 gene-specific bases read AEEAKE',
    FWD.length === 37 && abs(S.gc(FWD) * 100, 59.5, 0.05) && S.translate(FWD.slice(19)) === 'AEEAKE' && abs(S.gc(FWD.slice(19)) * 100, 55.6, 0.05));
  check('seqtools: the paper’s reverse primer is 38 nt, 63.2 % GC, with a 68.4 % GC tail',
    REV.length === 38 && abs(S.gc(REV) * 100, 63.2, 0.05) && abs(S.gc(REV.slice(0, 19)) * 100, 68.4, 0.05));
  { const rc = S.reverseComplement(REV);
    check('seqtools: reverse-complementing that primer shows the HindIII site making a TAA stop in one frame only',
      rc === 'CGCAGAAGCAGCAACACGTAAGCTTGCGGCCGCACTCG' && S.translate(rc, 0) === 'RRSSNT*ACGRT' && !S.translate(rc, 1).includes('*') && !S.translate(rc, 2).includes('*')); }
  check('seqtools: 378 codons need 1134 bases without a stop and 1137 with one, and 1134 bases hold 377 plus a stop',
    378 * 3 === 1134 && 378 * 3 + 3 === 1137 && 1134 / 3 - 1 === 377);
};
