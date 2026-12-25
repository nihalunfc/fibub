// Primer design: Tm checks against Biopython MeltingTemp.Tm_NN (DNA_NN3 = SantaLucia 1998 unified table; salt methods 5 and 7), plus search behaviour.
import { readFileSync } from 'node:fs';
import * as P from '../../src/lib/sci/primer-design.ts';
const REF = JSON.parse(readFileSync(new URL('./primer-design.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const cfg = { owc: { mono: 50, mg: 1.5, dntp: 0.2, primer: 250, salt: 'owczarzy2008' }, owc0: { mono: 50, mg: 0, dntp: 0, primer: 250, salt: 'owczarzy2008' }, sl98: { mono: 50, mg: 1.5, dntp: 0.2, primer: 250, salt: 'santalucia1998' }, sl98na: { mono: 50, mg: 0, dntp: 0, primer: 500, salt: 'santalucia1998' }, owcK: { mono: 100, mg: 3, dntp: 0.8, primer: 100, salt: 'owczarzy2008' } };
for (const k of Object.keys(cfg)) {
  let worst = 0; for (const r of REF) worst = Math.max(worst, Math.abs(P.nnTm(r.seq, cfg[k]) - r[k]));
  check(worst < 1e-6, `Tm_NN ${k}: ${REF.length} sequences agree with Biopython (largest difference ${worst.toExponential(2)} C)`);
}
check(Math.abs(P.nnTm('ACTCACATCGGTGTCACCTG', P.DEFAULT_TM) - REF[0].owc) < 1e-6, 'default conditions give the Biopython value for the example forward primer');
// search on a random template
let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const tpl = Array.from({ length: 900 }, () => 'ACGT'[Math.floor(rnd() * 4)]).join('');
const res = P.search(tpl, { start: 400, end: 450 }, P.DEFAULTS, P.DEFAULT_TM, 5);
check(res.pairs.length >= 3, `search finds pairs on a 900 bp random template (${res.pairs.length})`);
const b = res.pairs[0];
check(b.f.end <= 400 && b.r.start >= 450 && b.size >= 100 && b.size <= 500, `best pair brackets the target (product ${b.size} bp)`);
check(P.rc(b.r.seq) === tpl.slice(b.r.start, b.r.end) && b.f.seq === tpl.slice(b.f.start, b.f.end) && b.amplicon === tpl.slice(b.f.start, b.r.end), 'primer sequences match the template (reverse primer is the reverse complement)');
check(res.pairs.every((p) => p.f.tm >= 57 && p.f.tm <= 63 && p.r.tm >= 57 && p.r.tm <= 63 && p.tmDiff <= 3.0001), 'every pair respects the Tm limits and the Tm difference');
check(res.pairs.every((p, i) => i === 0 || p.penalty >= res.pairs[i - 1].penalty), 'pairs are ranked by penalty');
const q = P.search(tpl, { start: 400, end: 430 }, P.QPCR, P.DEFAULT_TM, 5);
check(q.pairs.length > 0 && q.pairs.every((p) => p.size >= 70 && p.size <= 150), 'qPCR limits give amplicons of 70 to 150 bp');
// edge cases
let m = ''; try { P.search(tpl, { start: 400, end: 450 }, { ...P.DEFAULTS, maxSize: 60, minSize: 50 }, P.DEFAULT_TM); } catch (e) { m = e.message; }
check(/too long/.test(m), 'a target longer than the largest product gives a friendly message');
const poly = 'A'.repeat(300);
check(P.search(poly, { start: 140, end: 160 }, P.DEFAULTS, P.DEFAULT_TM).pairs.length === 0, 'a poly-A template gives no pairs and a note');
const bt = P.bracketTarget('ACGT[TTTT]ACGTA'); check(bt.seq === 'ACGTTTTTACGTA' && bt.start === 4 && bt.end === 8, 'bracket notation marks the target');
check(P.readTemplate('>x y\nacgt nn\n1 ac').seq === 'ACGTAC' && P.readTemplate('>x y\nacgt nn\n1 ac').dropped === 2, 'FASTA reading keeps A, C, G, T and counts what it drops');
console.log(fails ? `FAILED ${fails} of ${n}` : `ALL ${n} PASSED`); process.exit(fails ? 1 : 0);
