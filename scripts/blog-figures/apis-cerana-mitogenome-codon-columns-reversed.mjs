// Figures and every number for src/blog/discoveries/apis-cerana-mitogenome-codon-columns-reversed.md
// Made with the maths of the Plasmid map tool (src/lib/sci/genbank.ts and src/lib/sci/plasmidmap.ts):
// parseGenBank, featureLength, strandOf, labelOf, formatLocation, writeGenBank, circularMap, assignTracks, toSvg.
// Run: node scripts/blog-figures/apis-cerana-mitogenome-codon-columns-reversed.mjs
import fs from 'node:fs';
import { parseGenBank, featureLength, strandOf, labelOf, formatLocation, writeGenBank } from '../../src/lib/sci/genbank.ts';
import { circularMap, linearMap, assignTracks, toSvg } from '../../src/lib/sci/plasmidmap.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/apis-cerana-mitogenome-codon-columns-reversed.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs. Every number below is read off Table 2 and the Results text of
// Ding X, Yu X, Chen J, Su R, Li J (2026), Frontiers in Genetics 16: 1737945,
// doi:10.3389/fgene.2025.1737945 (CC BY 4.0). Columns: gene, kind, start, end,
// printed length, printed direction (J/N), printed intergenic nucleotides.
// ---------------------------------------------------------------------------
const ROWS = [
  ['trnS1', 'tRNA', 1, 60, 60, 'J', null], ['trnE', 'tRNA', 64, 129, 66, 'J', 3],
  ['trnM', 'tRNA', 164, 229, 66, 'J', 34], ['trnQ', 'tRNA', 459, 520, 62, 'J', 229],
  ['trnA', 'tRNA', 521, 586, 66, 'J', 0], ['trnI', 'tRNA', 605, 670, 66, 'J', 18],
  ['ND2', 'CDS', 671, 1666, 996, 'J', 0], ['trnC', 'tRNA', 1666, 1731, 66, 'N', -1],
  ['trnY', 'tRNA', 1737, 1805, 69, 'N', 5], ['trnW', 'tRNA', 1822, 1890, 69, 'J', 16],
  ['COX1', 'CDS', 1891, 3456, 1566, 'J', 0], ['trnL2', 'tRNA', 3452, 3521, 70, 'J', -5],
  ['COX2', 'CDS', 3611, 4291, 681, 'J', 89], ['trnD', 'tRNA', 4290, 4357, 68, 'J', -2],
  ['trnK', 'tRNA', 4364, 4435, 72, 'J', 6], ['ATP8', 'CDS', 4442, 4603, 162, 'J', 6],
  ['ATP6', 'CDS', 4585, 5262, 678, 'J', -19], ['COX3', 'CDS', 5280, 6059, 780, 'J', 17],
  ['trnG', 'tRNA', 6128, 6193, 66, 'J', 68], ['ND3', 'CDS', 6194, 6547, 354, 'J', 0],
  ['trnR', 'tRNA', 6567, 6632, 66, 'N', 19], ['trnN', 'tRNA', 6652, 6719, 68, 'J', 19],
  ['trnF', 'tRNA', 6738, 6808, 71, 'N', 18], ['ND5', 'CDS', 6815, 8482, 1668, 'N', 6],
  ['trnH', 'tRNA', 8484, 8549, 66, 'N', 1], ['ND4', 'CDS', 8567, 9895, 1329, 'N', 17],
  ['ND4L', 'CDS', 9896, 10159, 264, 'N', 0], ['trnT', 'tRNA', 10183, 10249, 67, 'J', 23],
  ['trnP', 'tRNA', 10265, 10343, 79, 'N', 15], ['ND6', 'CDS', 10393, 10905, 513, 'J', 49],
  ['CYTB', 'CDS', 10918, 12066, 1149, 'J', 12], ['trnS2', 'tRNA', 12090, 12156, 67, 'J', 23],
  ['ND1', 'CDS', 12169, 13083, 915, 'N', 12], ['trnL1', 'tRNA', 13084, 13152, 69, 'N', 0],
  ['lrRNA', 'rRNA', 13131, 14454, 1324, 'N', -22], ['trnV', 'tRNA', 14480, 14546, 67, 'N', 25],
  ['srRNA', 'rRNA', 14547, 15319, 773, 'N', 0], ['ATrich', 'D-loop', 15320, 16137, 818, 'J', 0],
];
// Printed start and stop codon columns, protein-coding genes only.
const CODONS = {
  ND2: ['ATT', 'TAA'], COX1: ['ATT', 'TAA'], COX2: ['ATT', 'TAA'], ATP8: ['ATC', 'TAA'],
  ATP6: ['ATG', 'TAA'], COX3: ['ATG', 'TAA'], ND3: ['ATT', 'TAA'], ND5: ['TTA', 'TAA'],
  ND4: ['TTA', 'TAT'], ND4L: ['TTA', 'AAT'], ND6: ['ATT', 'TAA'], CYTB: ['ATG', 'TAA'], ND1: ['TTA', 'AAT'],
};
const TOTAL = 16137;                                      // printed genome length
const PCT = { A: 42.41, T: 41.82, C: 9.59, G: 6.18 };     // printed base composition, per cent
const PRINTED = { at: 84.23, pcg: 11055, trnText: 1468, trnTable: 1486, lrRNA: 1324, srRNA: 773, atRich: 818, atSkew: 0.01, gcSkew: -0.22, jGenes: 23, nGenes: 14 };

const sum = (a) => a.reduce((x, y) => x + y, 0);
const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------------------------------------------------------------------------
// 1. The table written out as a GenBank flat file and read back by the tool's own reader.
// A GenBank location is 1-based with the end included, exactly how the paper's table is written,
// so the two coordinate columns go across unchanged; minus-strand rows become complement(a..b).
// The sequence is a placeholder of the printed length (all n), so no base is invented.
// ---------------------------------------------------------------------------
const KIND = { tRNA: 'tRNA', rRNA: 'rRNA', CDS: 'CDS', 'D-loop': 'D-loop' };
const gbFeature = ([g, kind, a, b, , dir]) => {
  const loc = dir === 'N' ? `complement(${a}..${b})` : `${a}..${b}`;
  const lines = [`     ${KIND[kind].padEnd(16)}${loc}`, `                     /gene="${g}"`];
  if (kind === 'tRNA' || kind === 'rRNA' || kind === 'CDS') lines.push(`                     /product="${g}"`);
  return lines.join('\n');
};
const placeholder = 'n'.repeat(TOTAL);
const seqBlock = [];
for (let i = 0; i < TOTAL; i += 60) {
  const chunk = placeholder.slice(i, i + 60).match(/.{1,10}/g).join(' ');
  seqBlock.push(`${String(i + 1).padStart(9)} ${chunk}`);
}
const GB = [
  `LOCUS       ApisCeranaSC           ${TOTAL} bp    DNA     circular INV 21-JAN-2026`,
  'DEFINITION  Apis cerana southern China mitochondrion, annotation table of',
  '            Frontiers in Genetics 16: 1737945, coordinates only.',
  'FEATURES             Location/Qualifiers',
  `     source          1..${TOTAL}`,
  '                     /organism="Apis cerana"',
  ...ROWS.map(gbFeature),
  'ORIGIN',
  ...seqBlock,
  '//',
].join('\n');

const rec = parseGenBank(GB);
const feats = rec.features.filter((f) => f.type !== 'source');
const parsed = feats.map((f) => ({
  label: labelOf(f), type: f.type, len: featureLength(f), strand: strandOf(f),
  start: f.parts[0].start + 1, end: f.parts[f.parts.length - 1].end, loc: formatLocation(f),
}));

// Lengths and strands against the printed columns.
const lenBad = [], strandBad = [];
ROWS.forEach((row, i) => {
  const p = parsed[i];
  if (p.len !== row[4]) lenBad.push([row[0], p.len, row[4]]);
  if (p.strand !== (row[5] === 'N' ? -1 : 1)) strandBad.push(row[0]);
});

// Intergenic nucleotides recomputed from the parsed coordinates.
const ign = parsed.map((p, i) => (i ? p.start - parsed[i - 1].end - 1 : null));
const ignBad = ROWS.map((row, i) => (i && ign[i] !== row[6] ? [row[0], ign[i], row[6]] : null)).filter(Boolean);

// Closure of the whole molecule.
const sumLen = sum(parsed.map((p) => p.len));
const spacers = ign.slice(1).filter((g) => g > 0), overlaps = ign.slice(1).filter((g) => g < 0);
const spacerBp = sum(spacers), overlapBp = sum(overlaps);
const lastEnd = parsed[parsed.length - 1].end;
const closure = sumLen + spacerBp + overlapBp;

// Class totals, which settle the paper's own disagreement about the transfer RNAs.
const byKind = (k) => parsed.filter((p, i) => ROWS[i][1] === k);
const trn = byKind('tRNA'), cds = byKind('CDS'), rrn = byKind('rRNA');
const trnTotal = sum(trn.map((p) => p.len)), cdsTotal = sum(cds.map((p) => p.len));
const trnCum = trn.map(((s) => (p) => (s += p.len))(0));
const jRows = parsed.filter((p) => p.strand === 1).length, nRows = parsed.filter((p) => p.strand === -1).length;

// ---------------------------------------------------------------------------
// 2. The codon columns. The invertebrate mitochondrial code has exactly two stop codons.
// For a minus-strand gene the printed letters are plus-strand letters, so the gene's own
// reading frame is the reverse complement of the column, and the two columns swap ends.
// ---------------------------------------------------------------------------
const STOPS = new Set(['TAA', 'TAG']);
const STARTS = new Set(['ATT', 'ATC', 'ATA', 'ATG', 'TTA', 'TTG', 'GTG']);
const rc = (s) => s.split('').reverse().map((c) => ({ A: 'T', T: 'A', G: 'C', C: 'G' })[c]).join('');
const codonRows = Object.entries(CODONS).map(([g, [st, sp]]) => {
  const row = ROWS.find((x) => x[0] === g);
  return {
    gene: g, strand: row[5], len: row[4], whole: row[4] % 3 === 0,
    start: st, stop: sp, startOk: STARTS.has(st), stopOk: STOPS.has(sp),
    flipStart: rc(sp), flipStop: rc(st), flipStartOk: STARTS.has(rc(sp)), flipStopOk: STOPS.has(rc(st)),
  };
});
const impossible = codonRows.filter((c) => !c.stopOk);
const fixedByFlip = impossible.filter((c) => c.flipStartOk && c.flipStopOk);
const plusBrokenByFlip = codonRows.filter((c) => c.strand === 'J' && !(c.flipStartOk && c.flipStopOk));
const notWhole = codonRows.filter((c) => !c.whole);

// ---------------------------------------------------------------------------
// 3. Base composition. The four printed percentages sum to 100.00, and the integer
// base counts they allow are narrow enough to list.
// ---------------------------------------------------------------------------
const pctSum = r3(PCT.A + PCT.T + PCT.G + PCT.C);
const atPct = r3(PCT.A + PCT.T), gcPct = r3(PCT.G + PCT.C);
const atSkew = (PCT.A - PCT.T) / (PCT.A + PCT.T), gcSkew = (PCT.G - PCT.C) / (PCT.G + PCT.C);
const window = (p) => { // integer counts whose percentage rounds to the printed cell
  const out = [];
  for (let n = Math.floor((p - 0.005) * TOTAL / 100) - 1; n <= Math.ceil((p + 0.005) * TOTAL / 100) + 1; n++) {
    if (Math.abs(Math.round((100 * n) / TOTAL * 100) / 100 - p) < 1e-9) out.push(n);
  }
  return out;
};
const wins = { A: window(PCT.A), T: window(PCT.T), G: window(PCT.G), C: window(PCT.C) };
const solutions = [];
for (const a of wins.A) for (const t of wins.T) for (const g of wins.G) for (const c of wins.C) if (a + t + g + c === TOTAL) solutions.push({ a, t, g, c });

// ---------------------------------------------------------------------------
// Figure 1: the circular map the tool draws from the parsed record.
// ---------------------------------------------------------------------------
const COLOUR = { CDS: 'ink', tRNA: 'muted', rRNA: 'ink', 'D-loop': 'line' };
const mapFeats = parsed.map((p, i) => ({
  label: p.label, parts: [{ start: p.start - 1, end: p.end }],
  strand: p.strand, color: COLOUR[ROWS[i][1]],
}));
const bands = mapFeats.map((f) => ({ a: f.parts[0].start, b: f.parts[0].end }));
const tracks = assignTracks(bands, TOTAL, true);
const nTracks = Math.max(...tracks) + 1;
const stacked = tracks.map((t, i) => (t > 0 ? mapFeats[i].label : null)).filter(Boolean);

const circ = circularMap('Apis cerana mitogenome', TOTAL, mapFeats, [], 560);
const m = linearMap('Apis cerana southern China mitogenome', TOTAL, mapFeats, [], 640);
let mapSvg = toSvg(m, { ink: 'var(--ink)', muted: 'var(--muted)', line: 'var(--line)', bg: 'transparent' })
  .replace(/\n/g, '')
  .replace(/(\d+)\.\d+/g, '$1')
  .replace(`width="${m.w}" height="${m.h}"`, `class="blog-fig" role="img" aria-label="Map of the 38 annotated features of the Apis cerana mitochondrial genome, drawn from the paper's coordinates" style="width:100%;height:auto"`)
  .replace('<rect width="100%" height="100%" fill="transparent"/>', '');
mapSvg = mapSvg.replace('</svg>', `${watermark(m.w, m.h, 10)}</svg>`);

// ---------------------------------------------------------------------------
// Figure 2: printed against recomputed intergenic nucleotides at all 37 boundaries.
// ---------------------------------------------------------------------------
const idx = ROWS.slice(1).map((_, i) => i + 1);
const fig2 = chart({
  title: 'Intergenic nucleotides: printed and recomputed',
  xLabel: 'boundary, in genome order (1 = trnS1 to trnE)',
  yLabel: 'bases between neighbours',
  width: 560, height: 280,
  yDomain: [-40, 240],
  series: [
    { name: 'printed in the table', x: idx, y: ROWS.slice(1).map((row) => row[6]), kind: 'dots', size: 4.2, colour: 'var(--c-blog)' },
    { name: 'from the parsed coordinates', x: idx, y: ign.slice(1), kind: 'dots', size: 1.8, colour: 'var(--ink)' },
  ],
  hlines: [{ y: 0, text: 'touching end to end' }],
  desc: 'All 37 printed intergenic values sit exactly on the values recomputed from the coordinates.',
});

// ---------------------------------------------------------------------------
// Figure 3: the running total of the 22 transfer RNA lengths against the two printed totals.
// ---------------------------------------------------------------------------
const fig3 = chart({
  title: 'Transfer RNA lengths, added up in genome order',
  xLabel: 'transfer RNA genes added, in genome order',
  yLabel: 'bases',
  width: 560, height: 280,
  xDomain: [1, 22], yDomain: [0, 1560],
  series: [
    { name: 'running total from the table', x: trn.map((_, i) => i + 1), y: trnCum, kind: 'line', colour: 'var(--ink)' },
    { name: 'running total from the table', x: trn.map((_, i) => i + 1), y: trnCum, kind: 'dots', size: 2.4, colour: 'var(--ink)', noLegend: true },
  ],
  hlines: [{ y: PRINTED.trnTable, text: `Table 3: ${PRINTED.trnTable} bp` }, { y: PRINTED.trnText, text: `text: ${PRINTED.trnText} bp` }],
  desc: 'The 22 transfer RNA lengths add up to 1,486 bp, the value in the table rather than the one in the text.',
});

// ---------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'map', figure(mapSvg, `Figure 1. The map Plasmid map draws from the paper's own coordinates, after its GenBank reader has parsed them. Black: the 13 protein-coding genes and the two ribosomal RNA genes. Grey: the 22 transfer RNA genes. Pale: the AT-rich region. Arrows point along the strand each feature is annotated on, and the five features pushed onto a second row are exactly the five the tool's own overlap test finds.`));
md = inject(md, 'gaps', figure(fig2, 'Figure 2. The gap at each of the 37 boundaries, as the paper prints it (large dots) and as the tool recomputes it from the parsed coordinates (small dots). Every boundary agrees, including the five negative ones where neighbours overlap.'));
md = inject(md, 'trna', figure(fig3, `Figure 3. The 22 transfer RNA lengths from the table, added up in genome order. The total lands on ${trnTotal.toLocaleString('en')} bp, the figure printed in Table 3, and not on the ${PRINTED.trnText.toLocaleString('en')} bp printed in the text.`));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('GenBank scaffold', GB.length, 'characters; records', rec.records, 'circular', rec.circular, 'sequence', rec.seq.length, 'bp');
console.log('features parsed', rec.features.length, 'skipped', rec.skipped, '(non-source:', feats.length, ')');
console.log('length mismatches', lenBad.length, lenBad, '| strand mismatches', strandBad.length, strandBad);
console.log('intergenic mismatches', ignBad.length, ignBad);
console.log('sum of lengths', sumLen, '+ spacers', spacerBp, '+ overlaps', overlapBp, '=', closure, '| printed total', TOTAL, '| last end', lastEnd);
console.log('spacers', spacers.length, 'overlaps', overlaps.length, overlaps.join(','));
console.log('tRNA genes', trn.length, 'total', trnTotal, '(text', PRINTED.trnText, ', table', PRINTED.trnTable, ')');
console.log('CDS', cds.length, 'total', cdsTotal, '(printed', PRINTED.pcg, ') | rRNA', rrn.map((p) => p.len).join('+'), '| D-loop', parsed[parsed.length - 1].len);
console.log('rows on J', jRows, 'on N', nRows, '(printed genes J', PRINTED.jGenes, 'N', PRINTED.nGenes, ')');
console.log('tRNA lengths', trn.map((p) => p.len).join(','), 'range', Math.min(...trn.map((p) => p.len)), Math.max(...trn.map((p) => p.len)));
console.log('locations written back, minus strand examples:', parsed.filter((p) => p.strand === -1).slice(0, 3).map((p) => `${p.label} ${p.loc}`).join(' | '));
console.table(codonRows);
console.log('impossible stops', impossible.map((c) => `${c.gene} ${c.stop}`).join(', '));
console.log('repaired by swap+reverse complement', fixedByFlip.map((c) => `${c.gene} start ${c.flipStart} stop ${c.flipStop}`).join(', '));
console.log('plus-strand genes broken by the same operation', plusBrokenByFlip.length, 'of', codonRows.filter((c) => c.strand === 'J').length);
console.log('coding lengths not a whole number of codons', notWhole.length);
console.log('percentages sum', pctSum, 'AT', atPct, '(printed', PRINTED.at, ') GC', gcPct);
console.log('AT skew', r3(atSkew), '(printed', PRINTED.atSkew, ') GC skew', r3(gcSkew), '(printed', PRINTED.gcSkew, ')');
console.log('integer windows', wins, 'solutions', solutions.length, solutions);
console.log('map: features', mapFeats.length, 'rings', nTracks, 'pushed inwards', stacked.join(','), '| svg', mapSvg.length, 'chars');
console.log('fig2', fig2.length, 'fig3', fig3.length, 'chars');
const gb2 = writeGenBank({ name: rec.name, definition: rec.definition, circular: true, seq: rec.seq, features: rec.features }, '21-JAN-2026');
const rec2 = parseGenBank(gb2);
console.log('round trip: features', rec2.features.length, 'identical locations', rec2.features.every((f, i) => formatLocation(f) === formatLocation(rec.features[i])));
