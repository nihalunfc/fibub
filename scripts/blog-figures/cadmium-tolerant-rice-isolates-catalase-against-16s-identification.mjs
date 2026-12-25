// Figures for src/blog/discoveries/cadmium-tolerant-rice-isolates-catalase-against-16s-identification.md.
// Maths: src/lib/sci/gramkey.ts (parseKey, candidates, buildTree, keyLines, rank, EXAMPLE_KEY), which powers the
// Gram stain key, and src/lib/sci/align.ts (align, dnaScoring), which powers Pairwise sequence alignment.
// Every count and percentage below comes out of those functions.
// Run: node scripts/blog-figures/cadmium-tolerant-rice-isolates-catalase-against-16s-identification.mjs
import fs from 'node:fs';
import { parseKey, candidates, buildTree, keyLines, rank, EXAMPLE_KEY } from '../../src/lib/sci/gramkey.ts';
import { align, dnaScoring } from '../../src/lib/sci/align.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/cadmium-tolerant-rice-isolates-catalase-against-16s-identification.md', import.meta.url);

// From the paper: Hadi S.N., Haryanto T.A.D., Tamad and Ahadiyat Y.R. (2025), BIO Web of Conferences 184: 01022,
// doi:10.1051/bioconf/202518401022 (CC BY 4.0). Table 1 is eleven phenotypic tests on five isolates; the glucose
// row is reported as positive with gas, positive without gas, or negative, which we have written as two columns.
// Table 2 is the BLAST-N result on each isolate's 16S rDNA.
const PAPER_TABLE = `Group,Oxidase,Catalase,Urease,Starch hydrolysis,H2S,Indole,Glucose fermentation,Gas from glucose,Motility,Nitrogen fixation,Phosphate solubilisation,IAA production
GML2,+,-,-,+,-,-,+,+,+,+,-,-
SRU2,+,-,-,+,-,-,+,-,+,+,+,-
JTL1,+,-,-,+,-,-,+,-,+,+,+,-
PLK1,+,-,-,+,-,-,-,-,+,+,+,-
KBS1,+,-,-,+,-,-,+,-,+,+,+,-
`;
const BLAST = [
  { id: 'GML2', taxon: 'Priestia megaterium', pct: 99.93, bp: 1422 },
  { id: 'SRU2', taxon: 'Priestia megaterium', pct: 99.93, bp: 1421 },
  { id: 'JTL1', taxon: 'Neobacillus ginsengisoli', pct: 100.0, bp: 1422 },
  { id: 'PLK1', taxon: 'Gottfriedia sp.', pct: 100.0, bp: 1421 },
  { id: 'KBS1', taxon: 'Priestia megaterium', pct: 100.0, bp: 1424 },
];
// The six tests the paper reports that fibub's teaching key also carries, with the paper's result for all isolates.
const SHARED = [['Catalase', '-'], ['Oxidase', '+'], ['Motility', '+'], ['Indole', '-'], ['Urease', '-'], ['H2S', '-']];

const { key: teach, errors: tErr } = parseKey(EXAMPLE_KEY);
const T = (n) => teach.tests.findIndex((t) => t.name === n);
const results = new Map(SHARED.map(([n, a]) => [T(n), a]));
const ranked = rank(teach, results);
const left = candidates(teach, results).map((g) => teach.groups[g].name);
const perTest = SHARED.map(([n, a]) => {
  const t = T(n);
  return {
    name: n, answer: a,
    agree: teach.groups.filter((g) => g.vals[t] === a).length,
    conflict: teach.groups.filter((g) => g.vals[t] && g.vals[t] !== 'v' && g.vals[t] !== a).length,
    variable: teach.groups.filter((g) => g.vals[t] === 'v').length,
    unused: teach.groups.filter((g) => !g.vals[t]).length,
  };
});

// The paper's own table read as a key by the same tool.
const { key: own, errors: oErr } = parseKey(PAPER_TABLE);
const constant = own.tests.filter((_, i) => new Set(own.groups.map((g) => g.vals[i])).size === 1);
const tree = buildTree(own, 'order');
const lines = keyLines(own, tree.tree);
const classesAfter = (k) => new Set(own.groups.map((g) => g.vals.slice(0, k).join(''))).size;

// 16S identity: the real aligner on a synthetic 1422-base pair with k substitutions (our sequence, not the paper's).
const L = 1422, REF = 'A'.repeat(L);
const withMismatches = (k) => { const s = REF.split(''); for (let i = 0; i < k; i++) s[10 + i * 37] = 'G'; return s.join(''); };
const idents = Array.from({ length: 9 }, (_, k) => {
  const a = align(REF, withMismatches(k), dnaScoring(), 'global');
  return { k, columns: a.columns, identities: a.identities, pct: (100 * a.identities) / a.columns };
});

// Figure 1: how fibub's teaching key reacts to each of the paper's six shared results.
const fig1 = chart({
  title: 'Teaching groups that agree with, or contradict, each result', xLabel: 'Test, with the result all five isolates gave', yLabel: 'Groups out of 19',
  series: [
    { name: 'Groups that agree', kind: 'dots', x: perTest.map((_, i) => i), y: perTest.map((p) => p.agree), size: 5 },
    { name: 'Groups that contradict', kind: 'dots', x: perTest.map((_, i) => i), y: perTest.map((p) => p.conflict), size: 5, colour: 'var(--c-tools)' },
  ],
  xDomain: [-0.4, 5.4], yDomain: [0, 17],
  xTicks: perTest.map((_, i) => i), xFmt: (t) => `${perTest[t].name} ${perTest[t].answer}`,
  desc: 'For each of the six tests shared between the paper and fibub teaching key, how many of the nineteen groups agree with the paper result and how many contradict it. Catalase negative contradicts fourteen of the nineteen.',
  height: 290,
});

// Figure 2: how many of the five isolates the paper's own table can tell apart.
const kk = Array.from({ length: own.tests.length + 1 }, (_, k) => k);
const fig2 = chart({
  title: 'What the paper’s own eleven tests separate', xLabel: 'Tests used, in the table’s own order', yLabel: 'Distinct result patterns among the 5 isolates',
  series: [{ name: '', noLegend: true, kind: 'step', x: kk, y: kk.map(classesAfter) }, { name: '', noLegend: true, kind: 'dots', x: kk, y: kk.map(classesAfter), size: 3.5, colour: 'var(--c-tools)' }],
  xDomain: [0, own.tests.length], yDomain: [0, 6],
  hlines: [{ y: 5, text: 'five isolates' }, { y: 3, text: 'three named taxa' }],
  desc: 'Number of distinct phenotype patterns among the five isolates as the tests are added in the table order. It stays at one for six tests, reaches three at the eighth and never rises again.',
  height: 290,
});

// Figure 3: what one mismatch is worth in a 1,422-base 16S alignment.
const fig3 = chart({
  title: 'Per cent identity in a 1,422-base alignment', xLabel: 'Mismatched bases', yLabel: 'Identity (%)',
  series: [{ name: '', noLegend: true, kind: 'line', x: idents.map((r) => r.k), y: idents.map((r) => +r.pct.toFixed(4)) },
    { name: '', noLegend: true, kind: 'dots', x: idents.map((r) => r.k), y: idents.map((r) => +r.pct.toFixed(4)), size: 4, colour: 'var(--c-tools)' }],
  xDomain: [0, 8], yDomain: [99.4, 100.05],
  hlines: [{ y: 99.93, text: 'the paper’s 99.93 %' }],
  desc: 'Per cent identity against the number of mismatched bases for a 1422 base alignment. One mismatch gives 99.93 per cent, two gives 99.86, so a printed 99.93 can only mean a single mismatch.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tests', figure(fig1, 'Figure 1. fibub’s teaching key holds 19 bacterial groups against 15 tests. Six of them are tests the paper reports, and all five isolates gave the same answer on each. Catalase-negative contradicts 14 of the 19 groups outright; no other result in the set contradicts more than 10.'));
md = inject(md, 'resolve', figure(fig2, 'Figure 2. Reading the paper’s own table as a key. The first six tests give every isolate the same answer, so nothing is separated. The glucose tests take it to three patterns, and the remaining tests add nothing.'));
md = inject(md, 'identity', figure(fig3, 'Figure 3. What one base is worth in a near-full-length 16S alignment, from fibub’s own aligner on a synthetic 1,422-base pair. The steps are 0.0703 percentage points, so 99.93 % pins the difference at exactly one base.'));
fs.writeFileSync(ART, md);

console.log('teaching key errors:', tErr.length, 'tests', teach.tests.length, 'groups', teach.groups.length);
console.log('paper table read:', oErr.length, 'errors;', own.tests.length, 'tests,', own.groups.length, 'isolates');
console.log('tests identical for all five isolates:', constant.length, '->', constant.map((t) => t.name).join(', '));
console.log('couplets needed:', tree.couplets);
console.log(lines.join('\n'));
console.log('distinct patterns after k tests:', kk.map((k) => `${k}:${classesAfter(k)}`).join(' '));
console.log('\nper test against the 19 teaching groups:');
for (const p of perTest) console.log(' ', p.name.padEnd(10), p.answer, 'agree', p.agree, 'contradict', p.conflict, 'variable', p.variable, 'not used', p.unused);
console.log('\ngroups still allowed by catalase- and oxidase+ alone:', candidates(teach, new Map([[T('Catalase'), '-'], [T('Oxidase'), '+']])).map((g) => teach.groups[g].name).join(' | '));
console.log('groups still allowed by all six results:', left.join(' | ') || '(none)');
console.log('\nranking of all 19 groups:');
for (const f of ranked) console.log(' ', teach.groups[f.group].name.padEnd(34), 'agree', f.agree, 'var', f.variable, 'conflict', f.conflict, 'unused', f.unused, 'score', f.score.toFixed(2), f.conflicts.map((t) => teach.tests[t].name).join(','));
console.log('\n16S identity steps:');
for (const r of idents.slice(0, 4)) console.log(` ${r.k} mismatches: ${r.identities}/${r.columns} = ${r.pct.toFixed(4)} % -> prints as ${r.pct.toFixed(2)}`);
console.log('one mismatch in 1421 / 1422 / 1424 bp:', [1421, 1422, 1424].map((n) => (100 * (n - 1) / n).toFixed(4)).join(' | '));
for (const b of BLAST) console.log(` ${b.id}: ${b.pct} % over ${b.bp} bp -> mismatches = ${((1 - b.pct / 100) * b.bp).toFixed(3)}  (${b.taxon})`);
console.log('sizes:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' kB').join(' '));
