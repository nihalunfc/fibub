// #T170 Plasmid map: the GenBank reader (src/lib/sci/genbank.ts) and the map geometry (src/lib/sci/plasmidmap.ts).
// New with the article /blog/discoveries/apis-cerana-mitogenome-codon-columns-reversed/: the published annotation
// table of the Apis cerana-southern China mitochondrial genome (Ding X, Yu X, Chen J, Su R, Li J, 2026,
// Frontiers in Genetics 16: 1737945, doi:10.3389/fgene.2025.1737945, CC BY 4.0) written out as a GenBank file.
// The table over-determines itself three ways, so these checks pin lengths, strands, gaps and the closing total.
import { parseGenBank, featureLength, strandOf, labelOf, formatLocation, writeGenBank } from '../../src/lib/sci/genbank.ts';
import { assignTracks, linearMap, circularMap, niceStep, spread } from '../../src/lib/sci/plasmidmap.ts';

// gene, kind, start, end, printed length, direction (J/N), printed intergenic nucleotides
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
const TOTAL = 16137;

export default async (check, h) => {
  // ---- The published table as a GenBank file, read by the tool's own parser.
  const seq = [];
  for (let i = 0; i < TOTAL; i += 60) seq.push(`${String(i + 1).padStart(9)} ${'n'.repeat(Math.min(60, TOTAL - i)).match(/.{1,10}/g).join(' ')}`);
  const GB = [
    `LOCUS       ApisCeranaSC           ${TOTAL} bp    DNA     circular INV 21-JAN-2026`,
    'DEFINITION  Apis cerana southern China mitochondrion, coordinates only.',
    'FEATURES             Location/Qualifiers',
    `     source          1..${TOTAL}`,
    ...ROWS.map(([g, kind, a, b, , dir]) => [`     ${kind.padEnd(16)}${dir === 'N' ? `complement(${a}..${b})` : `${a}..${b}`}`, `                     /gene="${g}"`].join('\n')),
    'ORIGIN', ...seq, '//',
  ].join('\n');
  const rec = parseGenBank(GB);
  check('plasmid-map: Apis cerana table parses as 39 GenBank features, none skipped, circular', rec.features.length === 39 && rec.skipped === 0 && rec.circular === true && rec.records === 1 && rec.seq.length === TOTAL);
  const feats = rec.features.filter((f) => f.type !== 'source');
  check('plasmid-map: labelOf reads the /gene qualifier of every row', feats.length === 38 && feats.map((f) => labelOf(f)).join(',') === ROWS.map((r) => r[0]).join(','));

  // ---- Lengths and strands: featureLength against all 38 printed lengths.
  const lens = feats.map((f) => featureLength(f));
  check('plasmid-map: all 38 featureLength values match the printed lengths', lens.every((L, i) => L === ROWS[i][4]));
  check('plasmid-map: strandOf matches the printed J/N column on all 38 rows', feats.every((f, i) => strandOf(f) === (ROWS[i][5] === 'N' ? -1 : 1)));
  h.near('plasmid-map: COX1 length (Apis cerana, 1891..3456)', featureLength(feats[10]), 1566, 0);
  h.near('plasmid-map: ND4 length (complement(8567..9895))', featureLength(feats[25]), 1329, 0);
  check('plasmid-map: ND4 is on the minus strand and COX1 on the plus strand', strandOf(feats[25]) === -1 && strandOf(feats[10]) === 1);

  // ---- Class totals. 1,486 bp of tRNAs is the figure in the paper's Table 3; its text says 1,468.
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const kindSum = (k) => sum(lens.filter((_, i) => ROWS[i][1] === k));
  h.near('plasmid-map: the 22 transfer RNA genes total 1486 bp', kindSum('tRNA'), 1486, 0);
  h.near('plasmid-map: the 13 protein-coding genes total 11055 bp', kindSum('CDS'), 11055, 0);
  h.near('plasmid-map: the two ribosomal RNA genes total 2097 bp', kindSum('rRNA'), 1324 + 773, 0);
  h.near('plasmid-map: all 38 annotated features cover 15456 bp', sum(lens), 15456, 0);
  check('plasmid-map: every protein-coding length is a whole number of codons', lens.every((L, i) => ROWS[i][1] !== 'CDS' || L % 3 === 0));
  check('plasmid-map: 24 rows on the plus strand and 14 on the minus', feats.filter((f) => strandOf(f) === 1).length === 24 && feats.filter((f) => strandOf(f) === -1).length === 14);

  // ---- Gaps, overlaps and closure of the whole molecule.
  const ends = feats.map((f) => f.parts[f.parts.length - 1].end), starts = feats.map((f) => f.parts[0].start + 1);
  const ign = starts.map((s, i) => (i ? s - ends[i - 1] - 1 : null));
  check('plasmid-map: all 37 recomputed intergenic values match the printed column', ign.every((g, i) => i === 0 || g === ROWS[i][6]));
  const spacers = ign.slice(1).filter((g) => g > 0), overlaps = ign.slice(1).filter((g) => g < 0);
  h.near('plasmid-map: 730 bp of spacers between features', sum(spacers), 730, 0);
  h.near('plasmid-map: 49 bp of overlap in five places', -sum(overlaps), 49, 0);
  check('plasmid-map: the five overlaps are 1, 5, 2, 19 and 22 bp', overlaps.join(',') === '-1,-5,-2,-19,-22');
  h.near('plasmid-map: lengths + spacers - overlaps close on the printed 16137 bp', sum(lens) + sum(spacers) + sum(overlaps), TOTAL, 0);
  h.near('plasmid-map: the last row ends on the stated genome length', ends[ends.length - 1], TOTAL, 0);

  // ---- The map geometry: assignTracks is the overlap test behind the drawn rows.
  const mapFeats = feats.map((f, i) => ({ label: labelOf(f), parts: [{ start: starts[i] - 1, end: ends[i] }], strand: strandOf(f), color: 'ink' }));
  const tracks = assignTracks(mapFeats.map((f) => ({ a: f.parts[0].start, b: f.parts[0].end })), TOTAL, true);
  check('plasmid-map: the 38 features need exactly 2 tracks', Math.max(...tracks) + 1 === 2);
  check('plasmid-map: the displaced features are exactly the five overlapping ones', tracks.map((t, i) => (t > 0 ? mapFeats[i].label : null)).filter(Boolean).join(',') === 'trnC,trnL2,trnD,ATP6,lrRNA');
  check('plasmid-map: two features that only touch share a track', assignTracks([{ a: 0, b: 60 }, { a: 60, b: 120 }], 200, true).join(',') === '0,0');
  check('plasmid-map: a one-base overlap forces a second track', assignTracks([{ a: 0, b: 61 }, { a: 60, b: 120 }], 200, true).join(',') === '0,1');
  const lin = linearMap('Apis', TOTAL, mapFeats, [], 640), cir = circularMap('Apis', TOTAL, mapFeats, [], 560);
  check('plasmid-map: both views draw every feature and nothing is empty', lin.prims.length > 38 && cir.prims.length > 38 && cir.w === 1.5 * cir.h);

  // ---- Round trip through the writer, which is the Download GenBank button.
  const rec2 = parseGenBank(writeGenBank({ name: rec.name, definition: rec.definition, circular: true, seq: rec.seq, features: rec.features }, '21-JAN-2026'));
  check('plasmid-map: writeGenBank round-trips all 39 locations unchanged', rec2.features.length === 39 && rec2.features.every((f, i) => formatLocation(f) === formatLocation(rec.features[i])));
  check('plasmid-map: ND4 is written back as complement(8567..9895)', formatLocation(feats[25]) === 'complement(8567..9895)' && formatLocation(feats[10]) === '1891..3456');

  // ---- Two small helpers the map's ruler and labels rest on.
  check('plasmid-map: niceStep rounds a raw ruler step to 1, 2 or 5 times a power of ten', [niceStep(1613.7), niceStep(900), niceStep(3), niceStep(0.3)].join(',') === '2000,1000,5,0.5');
  check('plasmid-map: spread keeps labels a gap apart inside the box', spread([10, 11, 12], 10, 0, 100).join(',') === '10,20,30' && spread([0, 1], 10, 5, 100).join(',') === '5,15');
};
