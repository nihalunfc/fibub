// Figures for src/blog/discoveries/bacillus-protease-orf-length-codon-count-and-kcat-mass-audit.md.
// Figure 1 is the codon ladder (3n and 3n+3 bases for n amino acids). Figure 2 is kcat against assumed molecular
// mass for the paper's Vmax. The primer numbers quoted in the article come from the DNA sequence tools' own maths
// (src/lib/sci/seqtools.ts) and the tag mass from the protein maths behind the ion exchange pH tool
// (src/lib/sci/protparam.ts); this script prints them so they can be checked by eye.
// Run: node scripts/blog-figures/bacillus-protease-orf-length-codon-count-and-kcat-mass-audit.mjs
import fs from 'node:fs';
import * as S from '../../src/lib/sci/seqtools.ts';
import * as P from '../../src/lib/sci/protparam.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/bacillus-protease-orf-length-codon-count-and-kcat-mass-audit.md', import.meta.url);

// Values from the paper (Li et al. 2025, Front. Microbiol. 16:1558419, CC BY 4.0), all from its running text.
const AA = 378, BP = 1134, SIGNAL = 27, MW = 36017.65, VMAX = 26553, KCAT = 11948.8, KM = 0.544;
const FWD = 'GGGTCGCGGATCCGAATTCGCAGAGGAAGCGAAAGAG';
const REV = 'CGAGTGCGGCCGCAAGCTTACGTGTTGCTGCTTCTGCG';
const TAG = 'MGSSHHHHHHSSGLVPRGSH';

// ---- Figure 1: the codon ladder -------------------------------------------------------------------
const ns = Array.from({ length: 17 }, (_, i) => 370 + i);
const fig1 = chart({
  title: 'How many bases a reading frame needs', xLabel: 'Amino acids encoded', yLabel: 'Open reading frame (bp)',
  series: [
    { name: 'Coding part only (3n)', kind: 'line', x: ns, y: ns.map((n) => 3 * n) },
    { name: 'With the stop codon (3n + 3)', kind: 'line', x: ns, y: ns.map((n) => 3 * n + 3) },
    { name: 'The paper: 378 aa + stop in 1,134 bp', kind: 'dots', x: [AA], y: [BP], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [370, 386], yDomain: [1106, 1164],
  hlines: [{ y: BP, text: '1,134 bp' }, { y: 3 * AA + 3, text: '1,137 bp' }],
  yFmt: (v) => v.toFixed(0),
  desc: 'Bases needed against amino acids encoded. The lower line is three times the amino-acid count, the upper line adds a stop codon. The paper places 378 amino acids plus a stop codon at 1,134 bp, which falls on the lower line, three bases below the upper one.',
  height: 290,
});

// ---- Figure 2: kcat against assumed molecular mass ------------------------------------------------
// kcat (per second) = Vmax (U/mg) x M (g/mol) / 60000, with one U = 1 µmol product per minute.
const kcatOf = (M) => (VMAX * M) / 60000;
const Ms = Array.from({ length: 101 }, (_, i) => 20000 + i * 250);
const mRecovered = (KCAT * 60000) / VMAX;
const fig2 = chart({
  title: 'kcat from Vmax: everything turns on the mass used', xLabel: 'Molecular mass assumed (Da)', yLabel: 'kcat (s⁻¹)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: Ms, y: Ms.map(kcatOf) },
    { name: '', noLegend: true, kind: 'dots', x: [mRecovered, MW], y: [kcatOf(mRecovered), kcatOf(MW)], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [20000, 45000], yDomain: [8500, 20500],
  hlines: [{ y: KCAT, text: 'printed kcat 11,948.8 s⁻¹' }],
  vlines: [{ x: mRecovered, text: '27,000 Da', dy: 0 }, { x: MW, text: "36,018 Da (paper's own)", dy: 16 }],
  xFmt: (v) => (v / 1000).toFixed(0) + 'k',
  desc: "kcat rises in a straight line with the molecular mass assumed. The printed kcat of 11,948.8 per second meets the line at 27,000 Da; the paper's own predicted mass of 36,018 Da would give 15,940 per second.",
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'codons', figure(fig1, 'Figure 1. The only two lengths an open reading frame can have, for protein lengths around the one in the paper. 1,134 bp holds 378 codons with no stop codon, or 377 codons and a stop; 378 codons plus a stop needs 1,137 bp.'));
md = inject(md, 'kcat', figure(fig2, "Figure 2. kcat worked out from the paper's Vmax of 26,553 U/mg against the molecular mass assumed. The printed kcat pins the mass at 27,000 Da, five figures of a round number, not the 36,018 Da the same paper predicts for the protein."));
fs.writeFileSync(ART, md);

// ---- The numbers quoted in the article, printed for checking --------------------------------------
const pct = (s) => +(S.gc(s) * 100).toFixed(1);
const rc = S.reverseComplement(REV);
const tag = P.analyse(TAG);
console.log('forward: length', FWD.length, 'GC', pct(FWD), '| tail', pct(FWD.slice(0, 19)), '| gene part', FWD.length - 19, 'nt', pct(FWD.slice(19)), '->', S.translate(FWD.slice(19)));
console.log('reverse: length', REV.length, 'GC', pct(REV), '| tail', pct(REV.slice(0, 19)), '| gene part', REV.length - 19, 'nt', pct(REV.slice(19)));
console.log('revcomp(reverse) =', rc);
for (let f = 0; f < 3; f++) console.log('  frame', f + 1, S.translate(rc, f));
for (const [name, site] of [['BamHI', 'GGATCC'], ['EcoRI', 'GAATTC'], ['HindIII', 'AAGCTT'], ['NotI', 'GCGGCCGC']]) console.log(' site', name, 'forward at', FWD.indexOf(site) + 1, 'reverse at', REV.indexOf(site) + 1);
console.log('codons:', AA, 'aa need', 3 * AA, 'bp without a stop and', 3 * AA + 3, 'with one;', BP, 'bp holds', BP / 3 - 1, 'codons plus a stop');
console.log('tag', TAG, tag.length, 'residues, average mass', tag.avg.toFixed(3), 'Da; adds', (tag.avg - 18.015).toFixed(1), 'Da; fusion =', (MW + tag.avg - 18.015).toFixed(0), 'Da');
console.log('mean residue mass', (MW / (AA - SIGNAL)).toFixed(2), 'Da over', AA - SIGNAL, 'residues; the 110 Da rule would give', (110 * (AA - SIGNAL) + 18).toFixed(0), 'Da');
console.log("kcat with the paper's mass =", kcatOf(MW).toFixed(0), 's-1; mass recovered from the printed kcat =', mRecovered.toFixed(1), 'Da');
console.log('kcat/Km from the printed parts =', (KCAT / KM).toFixed(1), '(paper prints 21972.7; Km 0.5438 gives', (KCAT / 0.5438).toFixed(1) + ')');
