// Figures and every number for src/blog/discoveries/biotodoma-cupido-mitogenome-annotation-closes-on-16621-bp.md
// Made with the maths of Genome browser lite (src/lib/sci/genome.ts): parseFeatures (GFF3), blockLen, mergeBlocks,
// FastaReader, GcIndex, featureSeq.
// Run: node scripts/blog-figures/biotodoma-cupido-mitogenome-annotation-closes-on-16621-bp.mjs
import fs from 'node:fs';
import { parseFeatures, blockLen, mergeBlocks, parseFasta, GcIndex, featureSeq } from '../../src/lib/sci/genome.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/biotodoma-cupido-mitogenome-annotation-closes-on-16621-bp.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs, all from the paper's own annotation table and its base-composition sentence:
// Zhang X, Jia S-X, Sun C-H (2025), Frontiers in Genetics 16: 1623517, doi:10.3389/fgene.2025.1623517 (CC BY 4.0).
// Columns: gene, start, end, printed length, strand (H/L), printed intergenic nucleotides, start codon, stop codon.
// ---------------------------------------------------------------------------
const ROWS = [
  ['trnF', 1, 70, 70, 'H', 0, '', ''], ['rrnS', 71, 1022, 952, 'H', 0, '', ''],
  ['trnV', 1023, 1095, 73, 'H', 0, '', ''], ['rrnL', 1096, 2814, 1719, 'H', 0, '', ''],
  ['trnL2', 2815, 2887, 73, 'H', 0, '', ''], ['nad1', 2888, 3862, 975, 'H', 0, 'ATG', 'TAA'],
  ['trnI', 3864, 3933, 70, 'H', 1, '', ''], ['trnQ', 3932, 4002, 71, 'L', -2, '', ''],
  ['trnM', 4002, 4070, 69, 'H', -1, '', ''], ['nad2', 4071, 5115, 1045, 'H', 0, 'ATG', 'T'],
  ['trnW', 5116, 5187, 72, 'H', 0, '', ''], ['trnA', 5190, 5258, 69, 'L', 2, '', ''],
  ['trnN', 5260, 5332, 73, 'L', 1, '', ''], ['trnC', 5368, 5435, 68, 'L', 35, '', ''],
  ['trnY', 5435, 5504, 70, 'L', -1, '', ''], ['cox1', 5506, 7104, 1599, 'H', 1, 'GTG', 'AGA'],
  ['trnS2', 7095, 7165, 71, 'L', -10, '', ''], ['trnD', 7168, 7237, 70, 'H', 2, '', ''],
  ['cox2', 7241, 7934, 694, 'H', 3, 'ATG', 'T'], ['trnK', 7935, 8007, 73, 'H', 0, '', ''],
  ['atp8', 8009, 8176, 168, 'H', 1, 'ATG', 'TAA'], ['atp6', 8158, 8849, 692, 'H', -19, 'ATG', 'TA'],
  ['cox3', 8850, 9633, 784, 'H', 0, 'ATG', 'T'], ['trnG', 9634, 9704, 71, 'H', 0, '', ''],
  ['nad3', 9705, 10053, 349, 'H', 0, 'ATG', 'T'], ['trnR', 10054, 10122, 69, 'H', 0, '', ''],
  ['nad4L', 10123, 10419, 297, 'H', 0, 'ATG', 'TAA'], ['nad4', 10413, 11790, 1378, 'H', -7, 'ATG', 'T'],
  ['trnH', 11791, 11859, 69, 'H', 0, '', ''], ['trnS', 11860, 11928, 69, 'H', 0, '', ''],
  ['trnL', 11941, 12013, 73, 'H', 12, '', ''], ['nad5', 12014, 13852, 1839, 'H', 0, 'ATG', 'TAA'],
  ['nad6', 13849, 14370, 522, 'L', -4, 'ATG', 'TAG'], ['trnE', 14371, 14439, 69, 'L', 0, '', ''],
  ['cytb', 14444, 15583, 1140, 'H', 4, 'ATG', 'TAA'], ['trnT', 15586, 15660, 75, 'H', 2, '', ''],
  ['trnP', 15660, 15730, 71, 'L', -1, '', ''], ['Dloop', 15731, 16621, 891, 'H', 0, '', ''],
];
const TOTAL = 16621;            // printed mitogenome length
const PRINTED = { A: 27.5, T: 26.6, G: 14.9, C: 30.9, AT: 54.1, GC: 45.9, atSkew: 0.017, gcSkew: -0.350 };

// ---------------------------------------------------------------------------
// 1. The table written out as a GFF3 and read back by the tool's own reader.
// GFF3 counts from 1 with the end included, which is exactly how the paper's table is written, so the
// coordinates go across unchanged. Inside the tool they become 0-based half-open intervals.
// ---------------------------------------------------------------------------
const kindOf = (g) => (/^trn/.test(g) ? 'tRNA' : /^rrn/.test(g) ? 'rRNA' : g === 'Dloop' ? 'D_loop' : 'CDS');
const gff = ['##gff-version 3', `##sequence-region NC_biotodoma 1 ${TOTAL}`,
  ...ROWS.map(([g, s, e, , st]) =>
    ['NC_biotodoma', 'paper_table', kindOf(g), s, e, '.', st === 'H' ? '+' : '-', kindOf(g) === 'CDS' ? '0' : '.',
      `ID=${g};Name=${g}`].join('\t'))].join('\n') + '\n';
const track = parseFeatures(gff, 'gff');
const byName = new Map(track.features.map((f) => [f.name, f]));

// Lengths straight from the tool.
const lenRows = ROWS.map(([g, s, e, L]) => {
  const f = byName.get(g);
  return { g, printed: L, tool: blockLen(f.exons), start0: f.start, end0: f.end, s, e };
});
const lenBad = lenRows.filter((r) => r.printed !== r.tool);

// Intergenic nucleotides recomputed from the parsed 0-based coordinates: start(i) - end(i-1).
const order = ROWS.map(([g]) => byName.get(g));
const igRows = ROWS.slice(1).map(([g, , , , , ig], i) => ({ g, printed: ig, tool: order[i + 1].start - order[i].end }));
const igBad = igRows.filter((r) => r.printed !== r.tool);

// The three ways the table has to close on 16,621.
const sumLen = ROWS.reduce((a, r) => a + r[3], 0);
const sumIg = ROWS.slice(1).reduce((a, r) => a + r[5], 0);
const lastEnd = ROWS.at(-1)[2];
const spacers = igRows.filter((r) => r.printed > 0), overlaps = igRows.filter((r) => r.printed < 0);
const spacerBp = spacers.reduce((a, r) => a + r.printed, 0), overlapBp = -overlaps.reduce((a, r) => a + r.printed, 0);
// Coverage from the tool's own interval merger.
const covered = mergeBlocks(track.features.map((f) => [f.start, f.end])).reduce((a, [x, y]) => a + y - x, 0);

// Row-by-row closure: the end of row i must equal the length of rows 1..i plus the gaps between them.
const closure = ROWS.map((_, i) => {
  const L = ROWS.slice(0, i + 1).reduce((a, r) => a + r[3], 0);
  const G = ROWS.slice(1, i + 1).reduce((a, r) => a + r[5], 0);
  return ROWS[i][2] - (L + G);
});

// ---------------------------------------------------------------------------
// 2. Reading frames. Every protein-coding row must leave a whole number of codons once its printed
// stop codon is taken off the end.
// ---------------------------------------------------------------------------
const cdsRows = ROWS.filter((r) => r[6]).map(([g, s, e, L, st, ig, startC, stopC]) => ({
  g, L, startC, stopC, strand: st, stopBases: stopC.length, codons: (L - stopC.length) / 3,
  whole: (L - stopC.length) % 3 === 0,
}));
const frameBad = cdsRows.filter((r) => !r.whole);

// ---------------------------------------------------------------------------
// 3. Base composition. The four printed percentages, the printed AT/GC totals and the two printed skews
// are six statements about four unknowns. Solve the AT/GC + skew set for the composition it implies.
// ---------------------------------------------------------------------------
const atSum = PRINTED.AT, gcSum = PRINTED.GC;
const impliedA = (atSum * (1 + PRINTED.atSkew)) / 2, impliedT = (atSum * (1 - PRINTED.atSkew)) / 2;
const impliedG = (gcSum * (1 + PRINTED.gcSkew)) / 2, impliedC = (gcSum * (1 - PRINTED.gcSkew)) / 2;
const printedSum = PRINTED.A + PRINTED.T + PRINTED.G + PRINTED.C;
const printedBases = (printedSum / 100) * TOTAL;            // bases the printed percentages account for
const shortfall = TOTAL - printedBases;
// A scaffold contig with exactly those base counts, read by the tool's own FASTA reader and GC index.
const counts = { A: Math.round((impliedA / 100) * TOTAL), T: Math.round((impliedT / 100) * TOTAL),
  G: Math.round((impliedG / 100) * TOTAL), C: Math.round((impliedC / 100) * TOTAL) };
counts.C += TOTAL - (counts.A + counts.T + counts.G + counts.C);   // make them sum to the printed length exactly
let seed = 16621; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
// Draw bases at the implied frequencies; reject any codon that is a stop in the standard genetic code.
const BASES = ['A', 'T', 'G', 'C'], FREQ = [impliedA, impliedT, impliedG, impliedC].map((x) => x / 100);
const drawBase = () => { let u = rnd(); for (let i = 0; i < 4; i++) { u -= FREQ[i]; if (u <= 0) return BASES[i]; } return 'C'; };
const STOP = new Set(['TAA', 'TAG', 'TGA']);
const drawCodon = () => { for (;;) { const c = drawBase() + drawBase() + drawBase(); if (!STOP.has(c)) return c; } };
const rc = (s) => [...s].reverse().map((b) => ({ A: 'T', T: 'A', G: 'C', C: 'G' })[b]).join('');
const pool = new Array(TOTAL).fill(null);
// Each protein gene: its printed start codon, filler codons, then its printed stop bases, on its own strand.
for (const [g, s, e, L, st, , startC, stopC] of ROWS) {
  if (!startC) continue;
  let coding = startC;
  while (coding.length < L - stopC.length) coding += drawCodon();
  coding = coding.slice(0, L - stopC.length) + stopC;
  const written = st === 'H' ? coding : rc(coding);
  for (let i = 0; i < L; i++) pool[s - 1 + i] = written[i];
}
// Fill every remaining position so that the whole contig carries exactly the implied base counts.
const need = { ...counts }; for (const b of pool) if (b) need[b]--;
const free = []; for (let i = 0; i < TOTAL; i++) if (!pool[i]) free.push(i);
const fill = [];
for (const b of BASES) for (let i = 0; i < need[b]; i++) fill.push(b);
if (fill.length !== free.length || Object.values(need).some((n) => n < 0)) throw new Error(`scaffold: free ${free.length} fill ${fill.length} need ${JSON.stringify(need)}`);
for (let i = fill.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [fill[i], fill[j]] = [fill[j], fill[i]]; }
free.forEach((pos, i) => (pool[pos] = fill[i]));
const scaffold = `>NC_biotodoma scaffold built by fibub from the paper's printed composition and codons\n${pool.join('')}\n`;
const contig = parseFasta(scaffold).contigs[0];
const idx = new GcIndex(contig.seq);
const toolPct = Object.fromEntries(['A', 'T', 'G', 'C'].map((b) => [b, (100 * [...contig.seq].filter((x) => x === b).length) / TOTAL]));
const toolGc = 100 * idx.fraction(0, TOTAL);
const toolAtSkew = (toolPct.A - toolPct.T) / (toolPct.A + toolPct.T), toolGcSkew = (toolPct.G - toolPct.C) / (toolPct.G + toolPct.C);
// Coding sequences and translations read back out of the scaffold by the tool.
const prot = cdsRows.map((r) => {
  const f = byName.get(r.g), cds = featureSeq(contig.seq, f, 'cds'), aa = featureSeq(contig.seq, f, 'protein');
  return { ...r, cdsLen: cds.length, aa: aa.length, firstAa: aa[0], stops: [...aa].filter((x) => x === '*').length,
    endsInStop: aa.at(-1) === '*' };
});

// ---------------------------------------------------------------------------
// Figures
// ---------------------------------------------------------------------------
// Figure 1: the gene map, drawn from the features the tool parsed.
const mapFig = (() => {
  const W = 560, H = 190, L = 10, R = 10, top = 46;
  const X = (bp) => L + (bp / TOTAL) * (W - L - R);
  const o = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of the 38 annotated features of the Biotodoma cupido mitochondrial genome, heavy strand above the line and light strand below, drawn from the coordinates in the paper's table." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`];
  o.push(`<title>Biotodoma cupido mitogenome: 38 features over 16,621 bp</title>`);
  o.push(`<text x="${L}" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Biotodoma cupido mitogenome: 38 features over 16,621 bp</text>`);
  o.push(`<line x1="${X(0)}" x2="${X(TOTAL)}" y1="${top + 30}" y2="${top + 30}" style="stroke:var(--muted)"/>`);
  for (const [g, s, e, , st] of ROWS) {
    const f = byName.get(g), x = X(f.start), w = Math.max(1.1, X(f.end) - X(f.start));
    const k = kindOf(g), up = st === 'H';
    const col = k === 'CDS' ? 'var(--c-tools)' : k === 'rRNA' ? 'var(--c-blog)' : k === 'D_loop' ? 'var(--muted)' : 'var(--ink)';
    o.push(`<rect x="${x.toFixed(1)}" y="${up ? top + 8 : top + 32}" width="${w.toFixed(1)}" height="20" style="fill:${col};opacity:.85"/>`);
  }
  for (const g of ['rrnS', 'rrnL', 'nad2', 'cox1', 'nad4', 'nad5', 'cytb', 'Dloop']) {
    const f = byName.get(g);
    o.push(`<text x="${((X(f.start) + X(f.end)) / 2).toFixed(1)}" y="${top + 4}" text-anchor="middle" style="fill:var(--ink);font-size:11px">${g}</text>`);
  }
  o.push(`<text x="${L}" y="${top + 72}" style="fill:var(--muted);font-size:11px">heavy strand above, light strand below</text>`);
  for (const bp of [0, 4000, 8000, 12000, 16000]) {
    o.push(`<line x1="${X(bp).toFixed(1)}" x2="${X(bp).toFixed(1)}" y1="${top + 56}" y2="${top + 61}" style="stroke:var(--muted)"/>`);
    o.push(`<text x="${X(bp).toFixed(1)}" y="${top + 100}" text-anchor="middle" style="fill:var(--muted);font-size:11px">${bp.toLocaleString('en')}</text>`);
  }
  o.push(`<text x="${(W / 2).toFixed(0)}" y="${H - 6}" text-anchor="middle" style="fill:var(--ink)">Position (bp)</text>`);
  o.push(watermark(W, 32));
  o.push('</svg>');
  return o.join('');
})();

// Figure 2: the spacers and overlaps along the genome.
const fig2 = chart({
  title: 'Spacers and overlaps between neighbouring features',
  xLabel: 'Position of the boundary (bp)', yLabel: 'Intergenic nucleotides',
  xDomain: [0, TOTAL], yDomain: [-22, 38],
  series: [
    { name: 'From the printed table', kind: 'dots', size: 3.4, x: igRows.map((r) => byName.get(r.g).start), y: igRows.map((r) => r.printed) },
    { name: 'From the parsed coordinates', kind: 'dots', size: 1.6, colour: 'var(--ink)', x: igRows.map((r) => byName.get(r.g).start), y: igRows.map((r) => r.tool) },
  ],
  hlines: [{ y: 0, text: 'end to end' }],
  desc: 'Intergenic nucleotides at each of the 37 boundaries, from the paper’s printed column and recomputed by the tool from the start and end coordinates. The two agree at every boundary. The largest spacer is 35 bp before trnC and the largest overlap 19 bp between atp8 and atp6.',
  height: 280,
});

// Figure 3: how the unannotated bases accumulate along the genome.
const cum = []; let run = 0;
for (const r of igRows) { if (r.printed > 0) run += r.printed; cum.push([byName.get(r.g).start, run]); }
const fig3 = chart({
  title: 'Bases left outside every feature, adding up along the genome',
  xLabel: 'Position (bp)', yLabel: 'Unannotated bases so far',
  xDomain: [0, TOTAL],
  series: [{ kind: 'step', x: [0, ...cum.map((c) => c[0]), TOTAL], y: [0, ...cum.map((c) => c[1]), run] }],
  desc: `The running total of bases that fall in no annotated feature. It reaches ${run} of ${TOTAL}, so the tool's own interval merger puts ${covered} bases, ${((100 * covered) / TOTAL).toFixed(2)} per cent of the genome, inside a feature.`,
  height: 270,
});

// ---------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'map', figure(mapFig, "Figure 1. The 38 annotated features, drawn from the coordinates in the paper's own table after Genome browser lite's GFF3 reader has parsed them. Blue: protein-coding genes. Amber: the two ribosomal RNA genes. Black: the 22 transfer RNA genes. Grey: the control region."));
md = inject(md, 'gaps', figure(fig2, 'Figure 2. The intergenic nucleotides at each of the 37 boundaries, as the paper prints them (large dots) and as the tool recomputes them from the parsed start and end coordinates (small dots). Every boundary agrees.'));
md = inject(md, 'cover', figure(fig3, `Figure 3. Bases outside every annotated feature, accumulating along the genome. The total is ${run} bp; the biggest single step is the 35 bp before trnC.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('features parsed', track.features.length, 'errors', track.errors.length, 'skipped', track.skipped);
console.log('length mismatches', lenBad.length, lenBad);
console.log('intergenic mismatches', igBad.length, igBad);
console.log('sum printed lengths', sumLen, '+ net intergenic', sumIg, '=', sumLen + sumIg, 'printed total', TOTAL, 'last end', lastEnd);
console.log('row-by-row closure, max |residual|', Math.max(...closure.map(Math.abs)));
console.log('spacers', spacers.length, spacerBp, 'bp; overlaps', overlaps.length, overlapBp, 'bp');
console.log('covered by at least one feature', covered, ((100 * covered) / TOTAL).toFixed(3), '%; uncovered', TOTAL - covered);
console.log('frame mismatches', frameBad.length);
console.table(cdsRows.map((r) => ({ gene: r.g, len: r.L, stop: r.stopC, codons: r.codons, whole: r.whole })));
console.log('printed percentages sum', printedSum, '-> bases', printedBases.toFixed(1), 'shortfall', shortfall.toFixed(1));
console.log('printed G+C from the four cells', (PRINTED.G + PRINTED.C).toFixed(1), 'printed GC total', PRINTED.GC);
console.log('implied by AT/GC + skews: A', impliedA.toFixed(3), 'T', impliedT.toFixed(3), 'G', impliedG.toFixed(3), 'C', impliedC.toFixed(3));
console.log('scaffold counts', counts, 'length', contig.length);
console.log('tool reads back: A', toolPct.A.toFixed(3), 'T', toolPct.T.toFixed(3), 'G', toolPct.G.toFixed(3), 'C', toolPct.C.toFixed(3), 'GC', toolGc.toFixed(3));
console.log('tool skews: AT', toolAtSkew.toFixed(4), 'GC', toolGcSkew.toFixed(4));
console.table(prot.map((r) => ({ gene: r.g, cdsLen: r.cdsLen, aa: r.aa, first: r.firstAa, stops: r.stops, endsInStop: r.endsInStop, printedStop: r.stopC })));
