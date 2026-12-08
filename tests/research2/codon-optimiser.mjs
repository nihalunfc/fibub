// Codon optimiser: relative adaptiveness, CAI (Sharp and Li 1987), GC, GC3 and translation against Biopython (Bio.SeqUtils.CodonAdaptationIndex, gc_fraction, Seq.translate),
// plus properties of the optimiser: the protein never changes, most-frequent mode picks the top codon, sites and runs are removed, tables parse.
import { readFileSync } from 'node:fs';
import * as C from '../../src/lib/sci/codon-optimiser.ts';
const REF = JSON.parse(readFileSync(new URL('./codon-optimiser.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const w = C.weights(REF.counts);
const okCodons = Object.keys(REF.w).filter((c) => C.CODE[c] !== '*' && C.SYN[C.CODE[c]].every((x) => REF.counts[x] > 0));
check(okCodons.length > 40 && okCodons.every((c) => Math.abs(w[c] - REF.w[c]) < 1e-12), `relative adaptiveness w of ${okCodons.length} codons equals Biopython's index`);
check(REF.tests.every((t) => Math.abs(C.cai(t.dna.slice(0, -3), w) - t.cai) < 1e-9), `CAI of ${REF.tests.length} genes equals Biopython CodonAdaptationIndex.calculate (Met and Trp left out; the stop codon is removed first, since Biopython counts a stop that is in its index)`);
check(REF.tests.every((t) => { const b = t.dna.slice(0, -3), g = C.gcStats(b); return Math.abs(g.gc - t.gc) < 1e-9 && Math.abs(g.gc3 - t.gc3) < 1e-9; }), 'GC % and GC3 % equal python');
check(REF.tests.every((t) => C.translate(t.dna.slice(0, -3)) === t.prot), 'translation equals Bio.Seq.translate for all codons');
const E = C.hostFreq(C.HOSTS[0]), H = C.hostFreq(C.HOSTS[1]);
// most frequent mode
const prot = 'MKLLVAGSTRPQHDEFNWYCI';
const mx = C.optimise(prot, { mode: 'max', freq: E });
check(C.translate(mx.dna) === prot && mx.dna.slice(3, 6) === 'AAA' && mx.dna.slice(6, 9) === 'CTG', 'most-frequent mode keeps the protein and picks AAA for Lys and CTG for Leu in E. coli');
check(C.cai(mx.dna, C.weights(E)) > 0.999, 'most-frequent codons give a CAI of 1.0 against the same table');
const hm = C.optimise(prot, { mode: 'max', freq: H }); check(hm.dna.slice(3, 6) === 'AAG' && hm.dna !== mx.dna, 'a different host gives different codons (AAG for Lys in human)');
// sampled: seeded, usage-proportional
const long = 'L'.repeat(6000);
const s1 = C.optimise(long, { mode: 'sample', freq: E, seed: 5 }), s2 = C.optimise(long, { mode: 'sample', freq: E, seed: 5 }), s3 = C.optimise(long, { mode: 'sample', freq: E, seed: 6 });
check(s1.dna === s2.dna && s1.dna !== s3.dna, 'sampling is repeatable with the same seed and differs with another');
const cnt = {}; for (let i = 0; i < s1.dna.length; i += 3) cnt[s1.dna.slice(i, i + 3)] = (cnt[s1.dna.slice(i, i + 3)] ?? 0) + 1;
const pf = C.fractions(E); check(Object.keys(cnt).every((c) => Math.abs(cnt[c] / 6000 - pf[c]) < 0.03), 'sampled codon shares match the usage fractions within 3 percentage points over 6000 Leu');
// harmonise
const src = 'ATG' + 'CTG'.repeat(5) + 'TTA'.repeat(5) + 'AAA'.repeat(3); const sp = C.translate(src);
const hz = C.optimise(sp, { mode: 'harmonise', freq: H, srcFreq: E, srcDna: src });
check(C.translate(hz.dna) === sp && hz.dna.slice(3, 6) === 'CTG' && hz.dna.slice(18, 21) !== 'CTG', 'harmonising keeps the protein and maps the most-used source Leu to the most-used target Leu and a rare one elsewhere');
// removing sites and runs
const g = C.optimise('GSRSGSRSGSRGSLSR'.repeat(3), { mode: 'max', freq: E, avoid: ['GGTCTC', 'GAATTC'], maxRun: 5 });
const pr = 'GSRSGSRSGSRGSLSR'.repeat(3), v = C.violations(g.dna, ['GGTCTC', 'GAATTC'], 5);
check(C.translate(g.dna) === pr && v.length === 0, 'optimising with avoided sites and runs leaves none and keeps the protein');
const fk = C.optimise('EFEFEF'.repeat(6), { mode: 'max', freq: E, avoid: ['GAATTC'], maxRun: 0 }); check(!fk.dna.includes('GAATTC') && C.translate(fk.dna) === 'EFEFEF'.repeat(6), 'a site made by neighbouring codons (GAA TTC) is broken by a silent change');
const poly = C.optimise('K'.repeat(8), { mode: 'max', freq: E, maxRun: 5 }); check(!/AAAAAA/.test(poly.dna) && C.translate(poly.dna) === 'K'.repeat(8), 'a homopolymer run of A is removed');
// hairpin
const hp = C.optimise('MSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKF', { mode: 'max', freq: E, fixHairpin: true }); check(C.hairpin5(hp.dna).stem <= 8 && C.translate(hp.dna) === 'MSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKF', 'the 5′ hairpin fix keeps the protein');
// tables
const u = C.parseUsage('UUU 17.6(714298)  UCU 15.2(618711)  UAU 12.2(495699)\nTTC 20.3 CTG 39.6'); check(u.found === 5 && u.freq.TTT === 17.6 && u.freq.CTG === 39.6, 'a Kazusa-style table (RNA or DNA letters) is read');
check(C.HOSTS.length === 8 && C.HOSTS.every((h) => h.perThousand.length === 64 && Math.abs(h.perThousand.reduce((a, b) => a + b, 0) - 1000) < 120), 'all 8 built-in tables have 64 codons that sum to about 1000 per thousand');
// edge cases
let m = ''; try { C.readInput('MKL*MKL'); } catch (e) { m = e.message; } check(/stop/.test(m), 'a stop inside a protein gives a friendly message');
m = ''; try { C.readInput('ATGAAACTGA'); } catch (e) { m = e.message; } check(/multiple of 3/.test(m), 'DNA with a length not divisible by 3 gives a friendly message');
const ri = C.readInput('>x\nATGAAATAA'); check(ri.kind === 'dna' && ri.protein === 'MK' && ri.hadStop, 'DNA input is detected, translated and its stop codon noted');
console.log(fails ? `FAILED ${fails} of ${n}` : `ALL ${n} PASSED`); process.exit(fails ? 1 : 0);
