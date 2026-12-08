// #T172 Pairwise sequence alignment. The aligner itself is pinned against Biopython 1.88 PairwiseAligner in
// tests/sci.mjs (12 kept cases plus the gap, dot-plot and blocks checks). This file holds the checks that come from
// published papers.
import { align, proteinScoring, sameGroup } from '../../src/lib/sci/align.ts';
import { analyse } from '../../src/lib/sci/protparam.ts';

export default async (check, h) => {
  // --- Multi-epitope construct of Guo W et al. (2025), Frontiers in Immunology 16: 1505313,
  // doi:10.3389/fimmu.2025.1505313 (CC BY 4.0). Pinned by
  // src/blog/discoveries/multi-epitope-construct-594-residues-recovers-its-103-residue-adjuvant.md.
  const CTL = { CTL1: 'GSMGTTTTL', CTL2: 'LTVAPAAAL', CTL3: 'ASAGCSSNK', CTL4: 'GAAVNGKTW', CTL5: 'APSESTGTS',
    CTL6: 'KPGDAEATV', CTL7: 'RDTQGGSSL', CTL8: 'GANSPALYL', CTL9: 'GGSATAGAF' };
  const HTL = { HTL1: 'VRDRWLRLTVAPAAA', HTL2: 'TNNKITFDKVNTRIT', HTL3: 'SNTGASGSSGAPAAA', HTL4: 'GGNAGAAVNGKTWAI',
    HTL5: 'TITWKPGDAEATVTT', HTL6: 'AAFALIGGACSKSNN', HTL7: 'KSGTTIHVTEYSTAT', HTL8: 'LALTACLTAPGATAD',
    HTL9: 'RTSNLKFQDAYNGAG', HTL10: 'YLQVPSAAMGRDIKV' };
  const BC = { B1: 'TSAGAAPTTGSGGAST', B2: 'VSGTNNKITFDKVNTR', B3: 'TIGIGDPTAGLGAVVS', B4: 'PQLIVDGQTQNVSGQV',
    B5: 'AAPSESTGTSGAPSST', B7: 'SATWVSSGCPGGGGCN', B8: 'SGCPGGGGCNVIELTI', B9: 'NGWDINTPAFEWYNQS',
    B10: 'GRDIKVQFQSGGANSP' };
  const EP = { ...CTL, ...HTL, ...BC };

  check('align: the paper’s epitope lengths are 9, 15 and 16 as printed',
    Object.values(CTL).every((s) => s.length === 9) && Object.values(HTL).every((s) => s.length === 15) && Object.values(BC).every((s) => s.length === 16));

  // The length budget: 594 printed residues less everything but the adjuvant leaves the mature LTB B chain's 103.
  const parts = 9 * 9 + 10 * 15 + 10 * 16 + 'EAAAK'.length + 3 * 9 + 5 * 10 + 2 * 9;
  check(`align: the printed parts come to 491 residues, so 594 leaves 103 for the adjuvant (${parts})`, parts === 491 && 594 - parts === 103);

  // Local (Smith-Waterman) alignment: three short epitopes lie entirely inside longer ones.
  const sc = proteinScoring();
  const nested = [['CTL4', 'HTL4', 'GAAVNGKTW', 5, 13], ['CTL5', 'B5', 'APSESTGTS', 2, 10], ['CTL6', 'HTL5', 'KPGDAEATV', 5, 13]];
  for (const [small, big, stretch, bStart, bEnd] of nested) {
    const al = align(EP[small], EP[big], sc, 'local');
    check(`align: ${small} lies entirely inside ${big} (${stretch})`,
      al.a === stretch && al.b === stretch && al.gaps === 0 && al.identities === 9 && al.columns === 9 &&
      al.score === 45 && al.aStart === 1 && al.aEnd === 9 && al.bStart === bStart && al.bEnd === bEnd);
  }
  { const al = align(EP.HTL2, EP.B2, sc, 'local');
    check('align: HTL2 and B2 share the 13-residue stretch TNNKITFDKVNTR', al.a === 'TNNKITFDKVNTR' && al.b === al.a && al.identities === 13 && al.gaps === 0 && al.score === 65); }
  { const al = align(EP.B7, EP.B8, sc, 'local');
    check('align: B7 and B8 share the 10-residue stretch SGCPGGGGCN', al.a === 'SGCPGGGGCN' && al.b === al.a && al.identities === 10 && al.gaps === 0); }
  { // A control: two unrelated epitopes share fewer than 5 identical residues and score far below a containment.
    const al = align(EP.CTL1, EP.B4, sc, 'local');
    check(`align: two unrelated epitopes share only 2 identical residues and score 18, not 45 (${al.identities}, ${al.score})`, al.identities === 2 && al.columns === 6 && al.score === 18); }
  { // Exactly 13 of the 378 pairs share 5 or more identical residues.
    const ids = Object.keys(EP); let n = 0;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      const al = align(EP[ids[i]], EP[ids[j]], sc, 'local');
      if ([...al.a].filter((c, k) => c === al.b[k]).length >= 5) n++;
    }
    check(`align: 13 of the 378 epitope pairs share 5 or more identical residues (${n})`, ids.length === 28 && n === 13); }

  // The charge budget: what the readable parts carry, so what the paper's printed totals force on the adjuvant.
  { const readable = Object.values(EP).join('') + 'EAAAK' + 'AAY'.repeat(9) + 'GPGPG'.repeat(10) + 'KK'.repeat(9);
    const cnt = (set) => [...readable].filter((c) => set.includes(c)).length;
    const pos = cnt('KR'), neg = cnt('DE');
    check(`align: the readable 475 residues carry 42 Lys+Arg and 21 Asp+Glu (${readable.length}, ${pos}, ${neg})`, readable.length === 475 && pos === 42 && neg === 21);
    check('align: the printed 56 and 33 then force 14 and 12 on the adjuvant', 56 - pos === 14 && 33 - neg === 12);
    check('align: the nine KK linkers alone are 18 of the 56 positive residues', 'KK'.repeat(9).length === 18);
    h.rel('align: the readable residues weigh 45,846 Da', analyse(readable).avg - 18.0153, 45846.0, 1e-5); }

  check('align: the eight-group protein scoring treats the shared stretches as identical, not merely similar',
    sameGroup('I', 'V') && !sameGroup('K', 'D') && sc.score('W', 'W') === 5);
};
