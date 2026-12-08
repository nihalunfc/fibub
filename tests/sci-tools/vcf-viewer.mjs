// #T173 VCF viewer: the six variant classes, transitions, genotype classes, Ti/Tv, FILTER and genotype counts, plus
// the arithmetic the article src/blog/discoveries/variant-caller-comparison-truth-set-and-indel-counts.md rests on.
// Targets are exact integers or closed forms, never a decimal we printed.
import { VcfStats, varType, isTransition, gtKind, parseGT } from '../../src/lib/sci/vcf.ts';

export default async (check, h) => {
  // The four record shapes the audit turns on. An MNV is neither a SNP nor an indel, which is the whole point.
  check('vcf: A to G is an SNV', varType('A', 'G') === 'SNV');
  check('vcf: A to ATG is an insertion', varType('A', 'ATG') === 'insertion');
  check('vcf: ATG to A is a deletion', varType('ATG', 'A') === 'deletion');
  check('vcf: AT to GC is an MNV, not a SNP and not an indel', varType('AT', 'GC') === 'MNV');
  check('vcf: ACGT to A is a deletion, AC to GTT is complex', varType('ACGT', 'A') === 'deletion' && varType('AC', 'GTT') === 'complex');
  // Transitions are exactly the four purine-purine and pyrimidine-pyrimidine swaps.
  const bases = ['A', 'C', 'G', 'T'], ti = [];
  for (const a of bases) for (const b of bases) if (a !== b && isTransition(a, b)) ti.push(a + b);
  check('vcf: exactly four transitions, AG GA CT TC', ti.sort().join() === 'AG,CT,GA,TC');
  check('vcf: genotype classes', gtKind(parseGT('0/0')) === 'homRef' && gtKind(parseGT('0|1')) === 'het' && gtKind(parseGT('1/1')) === 'homAlt' && gtKind(parseGT('./.')) === 'missing');

  // A scaffold VCF built to carry one published summary row, read back by the real parser.
  // GATK on chromosome 20 in Pinto, Sousa and Silva (2026), PLOS One 21: e0339891: 103,825 SNPs, 275 indels at an
  // In/Del of 0.96 (which only 135 and 140 satisfy), Ti/Tv 1.92, het/hom 2.50 and 123,220 records passing filters,
  // leaving 19,120 records that are neither SNPs nor indels.
  const SNP = 103825, INS = 135, DEL = 140, OTHER = 19120, TOTAL = 123220, TV = 35557, HH = 2.5;
  check('vcf: 135 insertions over 140 deletions is the only split of 275 that rounds to 0.96', (() => {
    let n = 0; for (let a = 0; a <= 275; a++) { const b = 275 - a; if (b > 0 && +(a / b).toFixed(2) === 0.96) n++; }
    return n === 1 && +(INS / DEL).toFixed(2) === 0.96;
  })());
  h.near('vcf: the scaffold accounts for every record', SNP + INS + DEL + OTHER, TOTAL, 0);
  const text = (() => {
    const L = ['##fileformat=VCFv4.2', '##contig=<ID=chr20,length=64444167>', '#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE'];
    const nHet = Math.round((TOTAL * HH) / (1 + HH));
    let pos = 1000, k = 0;
    const row = (ref, alt) => { k++; L.push(`chr20\t${(pos += 7)}\t.\t${ref}\t${alt}\t60\tPASS\t.\tGT\t${k <= nHet ? '0/1' : '1/1'}`); };
    for (let i = 0; i < SNP - TV; i++) row('A', 'G');
    for (let i = 0; i < TV; i++) row('A', 'C');
    for (let i = 0; i < INS; i++) row('A', 'ATG');
    for (let i = 0; i < DEL; i++) row('ATG', 'A');
    for (let i = 0; i < OTHER; i++) row('AT', 'GC');
    return L.join('\n');
  })();
  const st = new VcfStats(); st.push(text); st.end();
  const R = st.result();
  h.near('vcf: scaffold reads back as 123,220 records', R.records, TOTAL, 0);
  h.near('vcf: 103,825 SNVs', R.byType.SNV, SNP, 0);
  h.near('vcf: 135 insertions', R.byType.insertion, INS, 0);
  h.near('vcf: 140 deletions', R.byType.deletion, DEL, 0);
  h.near('vcf: 19,120 MNVs, the class a SNP-and-indel table has nowhere to put', R.byType.MNV, OTHER, 0);
  h.near('vcf: transitions plus transversions equal the SNV count', R.ti + R.tv, SNP, 0);
  h.rel('vcf: Ti/Tv comes back as the printed 1.92', R.ti / R.tv, 1.92, 1e-4);
  h.near('vcf: every record passed FILTER', R.pass, TOTAL, 0);
  h.rel('vcf: het over hom-alt comes back as the printed 2.50', R.samples[0].het / R.samples[0].homAlt, HH, 1e-4);
  h.near('vcf: het plus hom-alt is every record', R.samples[0].het + R.samples[0].homAlt, TOTAL, 0);

  // F1 is fixed by its own row: 2PR/(P+R), with a window from rounding P and R to four decimals.
  const rows = [[0.7869, 0.9864, 0.8754], [0.7412, 0.9862, 0.8463], [0.7220, 0.9322, 0.8137], [0.6617, 0.9847, 0.7915],
    [0.6761, 0.9545, 0.7915], [0.6286, 0.9758, 0.7646], [0.8326, 0.9813, 0.9009], [0.8005, 0.9838, 0.8827],
    [0.7766, 0.9837, 0.868], [0.7722, 0.9754, 0.862], [0.7394, 0.9748, 0.8409]];
  const f1 = (p, r) => (2 * p * r) / (p + r);
  check('vcf: all 11 published F1 values are inside their own four-decimal rounding window', rows.every(([p, r, F]) => {
    let lo = Infinity, hi = -Infinity;
    for (const dp of [-5e-5, 5e-5]) for (const dr of [-5e-5, 5e-5]) { const v = f1(p + dp, r + dr); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    return F >= lo - 5e-5 && F <= hi + 5e-5;
  }));
  check('vcf: the two callers printing the same F1 really do tie at 4 decimals', +f1(0.6617, 0.9847).toFixed(4) === +f1(0.6761, 0.9545).toFixed(4));
  // T = n x precision / recall inverts a confusion matrix exactly, which pins the direction of the division.
  const TP = 70000, FP = 30000, FN = 5000, nCalls = TP + FP, P = TP / (TP + FP), Rc = TP / (TP + FN);
  h.rel('vcf: n x precision / recall returns the truth-set size', (nCalls * P) / Rc, TP + FN, 1e-12);
  h.rel('vcf: and T x recall / precision returns the number of calls', ((TP + FN) * Rc) / P, nCalls, 1e-12);
};
