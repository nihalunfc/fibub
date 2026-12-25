// Figures for src/blog/discoveries/cereal-pal-gene-coordinates-tandem-arrays-and-a-duplicated-row.md.
// Maths: src/lib/sci/intervals.ts (parseIntervals, merge, summary, coveredBases, toBed), which powers Interval
// tools. The paper has no file, so its printed coordinates are written into a minimal GFF3 scaffold of ours and
// handed to the tool's own reader; every start, end and length below is what the reader returns.
// Run: node scripts/blog-figures/cereal-pal-gene-coordinates-tandem-arrays-and-a-duplicated-row.mjs
import fs from 'node:fs';
import { parseIntervals, merge, summary, coveredBases } from '../../src/lib/sci/intervals.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/cereal-pal-gene-coordinates-tandem-arrays-and-a-duplicated-row.md', import.meta.url);

// From the paper: Manalu T.S. and Essa A. (2025), BIO Web of Conferences 198: 03005,
// doi:10.1051/bioconf/202519803005 (CC BY 4.0). Table 1 gives each gene's locus and Chr:start..end; Table 2 gives
// the protein length, molecular weight and isoelectric point. Wheat rows carry scaffold:start..end, not a
// chromosome coordinate, which is why they are kept separate here.
// name chrom start end aa  (rice, barley, maize: chromosome coordinates)
const CHROM = `OsPAL1 Chr2 24973386 24977336 701
OsPAL2 Chr2 24984871 24989388 718
OsPAL3 Chr2 24992827 24995414 713
OsPAL4 Chr2 25006467 25009121 713
OsPAL5 Chr4 25906849 25910074 707
OsPAL6 Chr4 25926988 25929732 714
OsPAL7 Chr5 20953410 20955923 716
OsPAL8 Chr11 29012490 29014744 700
OsPAL9 Chr12 20292893 20295410 680
HvPAL1 chr1H 87346260 87350619 715
HvPAL2 chr1H 91840019 91842498 707
HvPAL3 chr2H 176958154 176963590 707
HvPAL4 chr2H 177374428 177376948 723
HvPAL5 chr2H 638986925 638989544 671
HvPAL6 chr2H 639339735 639342347 469
HvPAL7 chr3H 13107105 13109066 544
HvPAL8 chr6H 385750044 385753866 704
HvPAL9 chr6H 386020334 386023043 712
ZmPAL1 chr01 53535992 53538060 294
ZmPAL2 chr01 256851882 256854364 698
ZmPAL3 chr02 27097090 27137764 824
ZmPAL4 chr02 27155785 27158244 709
ZmPAL5 chr04 144247018 144250639 662
ZmPAL6 chr04 144354579 144359013 728
ZmPAL7 chr04 144388204 144390354 716
ZmPAL8 chr05 183583429 183587535 644
ZmPAL9 chr05 183634336 183638030 721
ZmPAL10 chr05 183663250 183665394 714
ZmPAL11 chr05 183755350 183757494 714
ZmPAL12 chr06 163986487 163987301 238
ZmPAL13 chr07 132860160 132862797 226`;
// name scaffold start end aa  (wheat: the paper prints Chr <group>:<scaffold>:<start>..<end>)
const SCAF = `TaPAL1 1A_3294685 35461 38180 713
TaPAL2 1A_3266877 2359 5142 614
TaPAL3 1A_3306555 2609 5508 714
TaPAL4 1B_3484356 7245 10136 713
TaPAL5 1B_3416960 9823 15551 708
TaPAL6 1B_3470294 1 1450 441
TaPAL7 1B_3481671 11356 12699 446
TaPAL8 1B_2176255 2332 4992 714
TaPAL9 1B_3452853 3051 5838 707
TaPAL10 1B_3481456 1 1319 438
TaPAL11 1D_1884488 3635 6376 714
TaPAL12 1D_1911923 5042 8316 708
TaPAL13 1D_1884488 37 2313 707
TaPAL14 1D_1884487 10434 13332 714
TaPAL15 2A_6433383 1 1913 557
TaPAL16 2A_6435924 1 1829 530
TaPAL17 2A_6384500 8098 10852 713
TaPAL18 2A_6385501 8498 11601 713
TaPAL19 2A_5244490 4773 10690 459
TaPAL20 2A_5291821 9836 11989 651
TaPAL21 2B_8029675 3296 6047 713
TaPAL22 2B_8085347 1180 4041 648
TaPAL23 2B_8089568 15666 18363 713
TaPAL24 2B_5242717 1 2296 667
TaPAL25 2D_9823921 30 1453 338
TaPAL26 2D_9823366 1 1712 397
TaPAL27 2D_9841349 1 1602 525
TaPAL28 2D_5345334 6641 8146 459
TaPAL29 2D_5326107 11 4611 459
TaPAL30 3A_3441198 712 2239 481
TaPAL31 4A_2225950 227 2981 713
TaPAL32 5B_10860598 2743 5437 707
TaPAL33 5B_10865506 1303 3967 713
TaPAL34 6B_4398171 3169 5732 618
TaPAL35 6D_1494678 3382 5520 712
TaPAL36 6D_3306417 1365 5385 704`;
// Table 2 rows the duplicate check needs.
const T2 = { HvPAL8: [704, 75619.36, 5.89], TaPAL36: [704, 75619.36, 5.89], OsPAL1: [701, 75498.33, 6.07] };

const rowsOf = (txt) => txt.split('\n').map((l) => { const [name, chrom, s, e, aa] = l.split(' '); return { name, chrom, start: +s, end: +e, aa: +aa }; });
const CH = rowsOf(CHROM), WH = rowsOf(SCAF);
// The minimal GFF3 scaffold: one gene line per printed row, 1-based and inclusive, which is what GFF means.
const toGff = (rows) => '##gff-version 3\n' + rows.map((g) => `${g.chrom}\tfibub\tgene\t${g.start}\t${g.end}\t.\t+\t.\tID=${g.name};Name=${g.name}`).join('\n') + '\n';
const P = parseIntervals(toGff(CH)), W = parseIntervals(toGff(WH));
const aaOf = Object.fromEntries([...CH, ...WH].map((g) => [g.name, g.aa]));
// After the reader, start is 0-based and end is not included, so end - start is the inclusive span of the printed pair.
const spans = [...P.items, ...W.items].map((x) => ({ name: x.name, span: x.end - x.start, start1: x.start + 1, aa: aaOf[x.name] }));
const need = (aa) => 3 * (aa + 1); // coding bases, stop codon included
const slack = spans.map((s) => ({ ...s, need: need(s.aa), slack: s.span - need(s.aa) })).sort((a, b) => a.slack - b.slack);

// Figure 1: span against the coding length the protein needs, log-log, with the equality line.
const lg = Math.log10;
const fig1 = chart({
  title: 'Gene span against the coding length its protein needs', xLabel: 'Coding bases needed, 3 × (amino acids + 1)', yLabel: 'Span of the printed coordinates (bases)',
  series: [
    { name: 'Span = coding length exactly', kind: 'line', x: [lg(600), lg(45000)], y: [lg(600), lg(45000)], dash: '5 4', colour: 'var(--muted)' },
    { name: 'One gene', kind: 'dots', x: slack.map((s) => +lg(s.need).toFixed(5)), y: slack.map((s) => +lg(s.span).toFixed(5)), size: 3.4 },
  ],
  xDomain: [lg(600), lg(2700)], yDomain: [lg(700), lg(45000)],
  xTicks: [700, 1000, 1400, 2000, 2600].map(lg), xFmt: (t) => String(Math.round(10 ** t)),
  yTicks: [1000, 3000, 10000, 30000].map(lg), yFmt: (t) => String(Math.round(10 ** t)),
  desc: 'Each gene span against three times its protein length plus one, on log axes, with the equality line. No point falls below the line and four sit exactly on it.',
  height: 290,
});

// Figure 2: how many blocks the tool's merge leaves as the join-gap grows. This is the Join gaps up to control.
const gaps = Array.from({ length: 121 }, (_, i) => i * 5000);
const fig2 = chart({
  title: 'Merged blocks as the join gap grows', xLabel: 'Join gaps up to (kb)', yLabel: 'Blocks left from 31 genes',
  series: [{ name: '', noLegend: true, kind: 'step', x: gaps.map((g) => g / 1000), y: gaps.map((g) => merge(P.items, g).length) }],
  xDomain: [0, 600], yDomain: [15, 32],
  vlines: [{ x: 11.052, text: 'rice Chr2: 4 genes join' }, { x: 89.955, text: 'maize chr05: 4 genes join' }],
  desc: 'Number of merged blocks left from the 31 chromosome-mapped PAL genes as the allowed gap between them grows from zero to 600 kilobases. It falls in steps from 31 to 18.',
  height: 290,
});

// Figure 3: wheat protein length against where the gene starts on its scaffold.
const fig3 = chart({
  title: 'Wheat PAL length against its start on the scaffold', xLabel: 'Annotated start on the scaffold (bases, log scale)', yLabel: 'Protein length (amino acids)',
  series: [{ name: '', noLegend: true, kind: 'dots', x: W.items.map((x) => +lg(x.start + 1).toFixed(5)), y: W.items.map((x) => aaOf[x.name]), size: 4 }],
  xDomain: [0, lg(60000)], yDomain: [200, 780],
  xTicks: [1, 10, 100, 1000, 10000].map(lg), xFmt: (t) => String(Math.round(10 ** t)),
  hlines: [{ y: 690, text: 'full-length PAL' }],
  vlines: [{ x: lg(40), text: 'within 40 bases of the scaffold end' }],
  desc: 'Protein length of each of the 36 wheat PAL genes against the base at which the gene starts on its scaffold, on a log scale. Nine of the ten genes starting within forty bases encode fewer than 690 amino acids.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'spans', figure(fig1, 'Figure 1. Every gene span the paper prints against the coding length its own protein needs, 3 × (amino acids + 1). Nothing falls below the dashed equality line, and four genes land exactly on it — but only when start..end is read as including both ends.'));
md = inject(md, 'merge', figure(fig2, 'Figure 2. Interval tools’ merge on the 31 chromosome-mapped genes, as the “Join gaps up to” setting grows. Each step down is a tandem pair or array closing: 31 separate genes become 18 blocks by 500 kb.'));
md = inject(md, 'edges', figure(fig3, 'Figure 3. The wheat rows are scaffold coordinates, not chromosome coordinates. The ten genes annotated within 40 bases of a scaffold end are almost all short, which is what a truncated gene model looks like.'));
fs.writeFileSync(ART, md);

console.log('reader:', P.format, P.items.length, 'items,', P.errors.length, 'errors;', W.format, W.items.length, 'wheat items,', W.errors.length, 'errors');
const s = summary(P.items);
console.log('summary: count', s.count, 'total bases', s.total, 'covered', s.covered, 'min', s.minLen, 'median', s.medianLen, 'max', s.maxLen);
console.log('covered bases:', coveredBases(P.items), '| per chromosome:', s.chroms.map(([c, v]) => `${c}:${v.n}`).join(' '));
console.log('\ntightest spans (span - 3(aa+1)):');
for (const r of slack.slice(0, 8)) console.log(' ', r.name.padEnd(9), 'span', r.span, 'needs', r.need, 'slack', r.slack);
console.log('violations:', slack.filter((r) => r.slack < 0).length, '| exact equalities:', slack.filter((r) => r.slack === 0).map((r) => r.name).join(', '));
const half = spans.filter((s2) => s2.span - 1 === need(s2.aa)).length;
console.log('spans equal to 3(aa+1): inclusive reading', slack.filter((r) => r.slack === 0).length, '| half-open reading', half);
console.log('spans divisible by 3: inclusive', spans.filter((x) => x.span % 3 === 0).length, '| half-open', spans.filter((x) => (x.span - 1) % 3 === 0).length, 'of', spans.length);
console.log('\nmerged clusters:');
for (const d of [20000, 50000, 100000, 200000, 500000]) {
  const m = merge(P.items, d).filter((x) => x.count > 1);
  console.log(` gap <= ${d / 1000} kb: ${merge(P.items, d).length} blocks;`, m.map((c) => `${c.chrom} ${c.count} genes in ${c.end - c.start} bp`).join(' | '));
}
const edge = W.items.filter((x) => x.start + 1 <= 40), rest = W.items.filter((x) => x.start + 1 > 40);
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
console.log('\nwheat: start <= 40 bp:', edge.length, 'genes, mean', mean(edge.map((x) => aaOf[x.name])).toFixed(1), 'aa;',
  'start > 40 bp:', rest.length, 'genes, mean', mean(rest.map((x) => aaOf[x.name])).toFixed(1), 'aa');
console.log('short (< 690 aa):', edge.filter((x) => aaOf[x.name] < 690).length, '/', edge.length, 'at the edge vs', rest.filter((x) => aaOf[x.name] < 690).length, '/', rest.length, 'elsewhere');
// Fisher's exact test on the 2x2: short protein against starting within 40 bases of the scaffold end.
const fact = (n) => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const C = (n, k) => fact(n) / (fact(k) * fact(n - k));
const hyper = (a, b, c, d) => (C(a + b, a) * C(c + d, c)) / C(a + b + c + d, a + c);
{
  const a = edge.filter((x) => aaOf[x.name] < 690).length, b = edge.length - a;
  const c = rest.filter((x) => aaOf[x.name] < 690).length, d = rest.length - c;
  const n1 = a + b, n2 = c + d, k = a + c, obs = hyper(a, b, c, d);
  let pv = 0;
  for (let i = Math.max(0, k - n2); i <= Math.min(n1, k); i++) { const hv = hyper(i, n1 - i, k - i, n2 - (k - i)); if (hv <= obs + 1e-12) pv += hv; }
  console.log(`2x2 table ${a} ${b} / ${c} ${d}: Fisher two-sided p = ${pv.toExponential(3)}`);
  // closure thresholds for the merge figure
  console.log('largest internal gap, rice Chr2:', 25006467 - 24995414, 'bp; maize chr05:', 183755350 - 183665394, 'bp; rice Chr4:', 25926988 - 25910074, 'bp');
}
console.log('Table 2 duplicate: HvPAL8', T2.HvPAL8.join('/'), 'TaPAL36', T2.TaPAL36.join('/'), '-> identical:', JSON.stringify(T2.HvPAL8) === JSON.stringify(T2.TaPAL36));
console.log('their spans differ:', spans.find((x) => x.name === 'HvPAL8').span, 'vs', spans.find((x) => x.name === 'TaPAL36').span);
console.log('sizes:', [fig1, fig2, fig3].map((x) => (x.length / 1024).toFixed(1) + ' kB').join(' '));
