// #311 dN/dS: reference values from Biopython 1.88 Bio.codonalign.codonseq.cal_dn_ds(method='NG86') and its
// _count_site_NG86 / _count_diff_NG86 on the made-up example, and Python + SciPy 1.18 for the standard errors and
// the Z test. Biopython counts pathways through stop codons; NG86 (and this tool) leaves them out, checked by hand.
import * as M from '../../src/lib/sci/dnds.ts';
import { normCdf, normInv } from '../../src/lib/sci/stats.ts';

const A = 'ATGGCACTATCACCCCGTGCTCGATCCCCGACGGCTAGGGGGTGCGATTTGACCCTGTGGAAGCCCACCCTATACGTTCGCAGTAAGGGTCGTCTTAACGGTGGAGCGAGTCAACAATTATGCCCGCATACAATAAGCGACGATGTAGGACCAGAAGAGCTTCGGACCAGCAGCTCAATTTAA';
const B = 'ATGGCACTATCACCCCGATCTCGATCCCCTACTGCTAGGGGGTGCGATTTAACCCTGTGGAAGCCCACCCTTAACCTACGTAGTAAAGGTCGTCTTAATGGCGGAGCGAGCCAACAATTGTGCCCGCACAGCATAAGCGACGATGTAGGACCAGAAGAGCTGCGGACCAGCAGCTCAATTTAA';

export default async (check) => {
  const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  check('dnds: genetic code', M.CODE.ATG === 'M' && M.CODE.TGA === '*' && M.CODE.TGG === 'W' && M.CODE.AGA === 'R' && Object.keys(M.CODE).length === 64);
  check('dnds: synonymous sites of TTA = 2/3, CTG = 4/3, ATG = 0, GGG = 1', near(M.synSites('TTA'), 2 / 3) && near(M.synSites('CTG'), 4 / 3) && M.synSites('ATG') === 0 && near(M.synSites('GGG'), 1));
  const r = M.ng86(A, B);
  check('dnds: 60 codons compared, final stop skipped', r.codons === 60 && r.skipped === 1);
  check('dnds: S and N sites = Biopython', near(r.S, 45.33333333333334) && near(r.N, 134.6666666666667));
  check('dnds: Sd 14.5, Nd 4.5 = Biopython', r.Sd === 14.5 && r.Nd === 4.5);
  check('dnds: dN and dS = Biopython cal_dn_ds NG86', near(r.dN, 0.03418313137223944) && near(r.dS, 0.416959544284845));
  check('dnds: dN/dS', near(r.omega, 0.08198188970795518));
  check('dnds: standard errors and Z test = Python/SciPy', near(r.seS, 0.12078473903943421) && near(r.seN, 0.01620914261880127) && near(r.z, -3.140922625003483) && near(r.pZ, 0.001684165205810449, 1e-6));
  check('dnds: two-difference codon ACA→AGC averages two pathways (0.5 syn, 1.5 nonsyn)', JSON.stringify(M.codonDiff('ACA', 'AGC')) === JSON.stringify({ sd: 0.5, nd: 1.5, paths: 2 }));
  check('dnds: pathway through a stop codon left out (TGG→CGA)', JSON.stringify(M.codonDiff('TGG', 'CGA')) === JSON.stringify({ sd: 1, nd: 1, paths: 1 }));
  check('dnds: three-difference codon averages six pathways', M.codonDiff('AAA', 'GGG').paths === 6 && near(M.codonDiff('AAA', 'GGG').sd + M.codonDiff('AAA', 'GGG').nd, 3));
  check('dnds: gap codons skipped', M.ng86('ATG---AAA', 'ATGAAAAAG').codons === 2 && M.ng86('ATG---AAA', 'ATGAAAAAG').skipped === 1);
  check('dnds: internal stops found', JSON.stringify(M.internalStops('ATGTAAGGGTGA')) === '[2]');

  // New with /blog/discoveries/pvdbp-nicaragua-dn-ds-z-test-3-17-one-or-two-tailed-p-value/
  // (Ortega-Monroy et al. 2025, Front. Malar. 3: 1620450, CC BY). Reference p values from SciPy's norm.sf.
  {
    const p2 = (z) => 2 * normCdf(-Math.abs(z)), p1 = (z) => normCdf(-Math.abs(z));
    check('dnds: Z = 3.17 is p = 0.00152439 two-tailed and 0.000762195 one-tailed (SciPy norm.sf)', near(p2(3.17), 0.0015243897, 1e-7) && near(p1(3.17), 0.00076219487, 1e-7));
    check('dnds: only a one-tailed test puts Z = 3.17 below p = 0.001', p1(3.17) < 0.001 && p2(3.17) > 0.001);
    check('dnds: the two-tailed p reaches 0.001 only at Z = 3.29053', near(normInv(0.9995), 3.2905267314919255, 1e-7) && p2(normInv(0.9995)) <= 0.001 && p2(normInv(0.9995) - 1e-4) > 0.001);
    // No synonymous differences: dS must be +0, not -0, so dN/dS reads as +Infinity and not -Infinity.
    const only = M.ng86('ATGGCAAAATTTGGCCCAGATTGCACTGTAAGC', 'ATGTCAAAATTTGACCCAGATTGCGCTGTAAGC');
    check('dnds: a pair with only nonsynonymous differences gives Sd 0, Nd 3 over 11 codons', only.codons === 11 && only.Sd === 0 && only.Nd === 3);
    check('dnds: dS is exactly +0 (not negative zero), its standard error 0, and dN/dS is +Infinity', Object.is(only.dS, 0) && only.seS === 0 && only.omega === Infinity && Number.isFinite(only.z));
    check('dnds: making one of those changes synonymous gives a finite dN/dS of 0.6875', near(M.ng86('ATGGCAAAATTTGGCCCAGATTGCACTGTAAGC', 'ATGTCAAAATTTGACCCAGATTGCGCTGTGAGC').omega, 0.6875, 1e-3));
    // The article's synthetic 297-codon pair, built with the same generator as its figure script.
    const ok = Object.keys(M.CODE).filter((c) => M.CODE[c] !== '*');
    let seed = 1620450; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    const base = Array.from({ length: 297 }, () => ok[Math.floor(rnd() * ok.length)]);
    const order = base.map((_, i) => i).sort(() => rnd() - 0.5);
    const swap = (c) => { for (const p of [0, 1, 2]) for (const b of 'ACGT') { if (b === c[p]) continue; const m = c.slice(0, p) + b + c.slice(p + 1); if (M.CODE[m] && M.CODE[m] !== '*' && M.CODE[m] !== M.CODE[c]) return m; } return c; };
    const out = base.slice(); let done = 0;
    for (const i of order) { if (done >= 10) break; const m = swap(out[i]); if (m !== out[i]) { out[i] = m; done++; } }
    const self = M.ng86(base.join(''), base.join('')), r10 = M.ng86(base.join(''), out.join(''));
    check('dnds: the article\'s 297-codon sequence has 217 synonymous and 674 nonsynonymous sites (891 in all)', near(self.S, 217, 1e-9) && near(self.N, 674, 1e-9) && self.codons === 297);
    check('dnds: with 10 nonsynonymous differences it gives dN 0.0149706 +/- 0.0047461 and Z 3.154286', r10.Nd === 10 && r10.Sd === 0 && near(r10.S, 216.3333333333, 1e-8) && near(r10.dN, 0.014970556921903543, 1e-12) && near(r10.seN, 0.0047461002761898935, 1e-12) && near(r10.z, 3.1542858453723417, 1e-12));
    check('dnds: 11 such differences pass Z = 3.17, 10 do not, so the paper\'s Z needs about 10.1', (() => { const o = base.slice(); let d = 0; for (const i of order) { if (d >= 11) break; const m = swap(o[i]); if (m !== o[i]) { o[i] = m; d++; } } const r11 = M.ng86(base.join(''), o.join('')); return r10.z < 3.17 && r11.z > 3.17; })());
  }
};
