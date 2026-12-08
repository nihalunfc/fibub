// Figures and every number for
// src/blog/discoveries/multi-epitope-construct-594-residues-recovers-its-103-residue-adjuvant.md
// Made with the maths of Pairwise sequence alignment (src/lib/sci/align.ts: align, proteinScoring, blocks) with
// src/lib/sci/protparam.ts and src/lib/sci/hydropathy.ts for the mass, charge and hydropathy arithmetic.
// Run: node scripts/blog-figures/multi-epitope-construct-594-residues-recovers-its-103-residue-adjuvant.mjs
import fs from 'node:fs';
import { align, proteinScoring, sameGroup } from '../../src/lib/sci/align.ts';
import { analyse } from '../../src/lib/sci/protparam.ts';
import { gravy, SCALE_FIBUB } from '../../src/lib/sci/hydropathy.ts';
import { chart, figure, inject, watermark, mark, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/multi-epitope-construct-594-residues-recovers-its-103-residue-adjuvant.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs, all printed in the paper:
// Guo W, Wang X, Hu J, Zhang B, Zhao L, Zhang G, Qi J, Wei Z, Bao Y, Tian M, Wang S (2025),
// Frontiers in Immunology 16: 1505313, doi:10.3389/fimmu.2025.1505313 (CC BY 4.0).
// The 29 epitope sequences below are the ones the paper's tables print. One B-cell row came through our reading of
// the page ambiguously and is left out of every sequence comparison; it is all serine, threonine and alanine on
// either reading, so it carries no charged residue and does not affect the charge arithmetic.
// ---------------------------------------------------------------------------
const CTL = [['CTL1', 'GSMGTTTTL'], ['CTL2', 'LTVAPAAAL'], ['CTL3', 'ASAGCSSNK'], ['CTL4', 'GAAVNGKTW'],
  ['CTL5', 'APSESTGTS'], ['CTL6', 'KPGDAEATV'], ['CTL7', 'RDTQGGSSL'], ['CTL8', 'GANSPALYL'], ['CTL9', 'GGSATAGAF']];
const HTL = [['HTL1', 'VRDRWLRLTVAPAAA'], ['HTL2', 'TNNKITFDKVNTRIT'], ['HTL3', 'SNTGASGSSGAPAAA'],
  ['HTL4', 'GGNAGAAVNGKTWAI'], ['HTL5', 'TITWKPGDAEATVTT'], ['HTL6', 'AAFALIGGACSKSNN'],
  ['HTL7', 'KSGTTIHVTEYSTAT'], ['HTL8', 'LALTACLTAPGATAD'], ['HTL9', 'RTSNLKFQDAYNGAG'], ['HTL10', 'YLQVPSAAMGRDIKV']];
const BC = [['B1', 'TSAGAAPTTGSGGAST'], ['B2', 'VSGTNNKITFDKVNTR'], ['B3', 'TIGIGDPTAGLGAVVS'],
  ['B4', 'PQLIVDGQTQNVSGQV'], ['B5', 'AAPSESTGTSGAPSST'], ['B7', 'SATWVSSGCPGGGGCN'],
  ['B8', 'SGCPGGGGCNVIELTI'], ['B9', 'NGWDINTPAFEWYNQS'], ['B10', 'GRDIKVQFQSGGANSP']];
const ALL = [...CTL, ...HTL, ...BC];
const N_CTL = 9, N_HTL = 10, N_BC = 10;                 // epitope counts the paper states
const LINKERS = { AAY: 'AAY', GPGPG: 'GPGPG', KK: 'KK', EAAAK: 'EAAAK' };
const TOTAL = 594;                                       // printed residue count
const MW_KDA = 58, PI = 9.52, INSTAB = 27.26, ALIPH = 58.69, GRAVY_P = -0.341;
const POSITIVE = 56, NEGATIVE = 33;                      // printed charged-residue counts
const LTB_MATURE = 103;                                  // mature heat-labile enterotoxin B chain, PDB 2XRS / UniProt 22-124

// ---------------------------------------------------------------------------
// 1. The length budget. The total is independent of the order the parts are assembled in, so the four plausible
// readings of "joined by its own linker" each give one adjuvant length.
// ---------------------------------------------------------------------------
const epitopeResidues = N_CTL * 9 + N_HTL * 15 + N_BC * 16;
const READINGS = [
  ['each epitope followed by its own linker, except the very last', 9, 10, 9],
  ['linkers inside each group; the groups joined by GPGPG and KK', 8, 10, 10],
  ['linkers inside each group only, groups butted together', 8, 9, 9],
  ['each epitope followed by its own linker, including the last', 9, 10, 10],
].map(([name, a, g, k]) => {
  const parts = epitopeResidues + LINKERS.EAAAK.length + 3 * a + 5 * g + 2 * k;
  return { name, a, g, k, parts, adjuvant: TOTAL - parts };
});
const chosen = READINGS[0];
const BUDGET = [['Adjuvant', chosen.adjuvant], ['EAAAK', 5], ['9 CTL epitopes', N_CTL * 9], ['AAY × 9', 27],
  ['10 HTL epitopes', N_HTL * 15], ['GPGPG × 10', 50], ['10 B-cell epitopes', N_BC * 16], ['KK × 9', 18]];
const budgetSum = BUDGET.reduce((a, b) => a + b[1], 0);

// ---------------------------------------------------------------------------
// 2. Local alignment of every pair of printed epitopes, with the tool's own Smith-Waterman and its
// eight-group protein scoring.
// ---------------------------------------------------------------------------
const sc = proteinScoring();
const pairs = [];
for (let i = 0; i < ALL.length; i++) for (let j = i + 1; j < ALL.length; j++) {
  const al = align(ALL[i][1], ALL[j][1], sc, 'local');
  const ident = [...al.a].filter((c, k) => c === al.b[k]).length;
  const simil = [...al.a].filter((c, k) => c !== al.b[k] && sameGroup(c, al.b[k])).length;
  if (ident >= 5) pairs.push({ x: ALL[i][0], y: ALL[j][0], xs: ALL[i][1], ys: ALL[j][1],
    aligned: al.a.length, ident, simil, score: al.score, stretch: al.a,
    pctShort: (100 * ident) / Math.min(ALL[i][1].length, ALL[j][1].length) });
}
pairs.sort((p, q) => q.ident - p.ident || q.pctShort - p.pctShort);
const nested = ALL.filter(([n, s]) => ALL.some(([n2, s2]) => n2 !== n && s2.includes(s)))
  .map(([n, s]) => ({ small: n, inside: ALL.find(([n2, s2]) => n2 !== n && s2.includes(s))[0], len: s.length, seq: s }));
const duplicated = nested.reduce((a, r) => a + r.len, 0);
const identTotal = pairs.reduce((a, r) => a + r.ident, 0);

// ---------------------------------------------------------------------------
// 3. Charge, mass and hydropathy. Every part except one B-cell row and the adjuvant is readable, so each printed
// property turns into a statement about the adjuvant.
// ---------------------------------------------------------------------------
const POS = 'KR', NEG = 'DE';
const cnt = (s, set) => [...s].filter((c) => set.includes(c)).length;
const GROUPS = [['9 CTL epitopes', CTL.map((e) => e[1]).join('')], ['10 HTL epitopes', HTL.map((e) => e[1]).join('')],
  ['B-cell epitopes (9 readable of 10)', BC.map((e) => e[1]).join('')], ['AAY × 9', 'AAY'.repeat(9)],
  ['GPGPG × 10', 'GPGPG'.repeat(10)], ['KK × 9', 'KK'.repeat(9)], ['EAAAK', 'EAAAK']];
const charge = GROUPS.map(([name, s]) => ({ name, len: s.length, pos: cnt(s, POS), neg: cnt(s, NEG) }));
const readable = charge.reduce((a, g) => ({ len: a.len + g.len, pos: a.pos + g.pos, neg: a.neg + g.neg }), { len: 0, pos: 0, neg: 0 });
const unread = TOTAL - readable.len;                  // the missing B-cell epitope plus the adjuvant
const adjPos = POSITIVE - readable.pos, adjNeg = NEGATIVE - readable.neg;
const kkShare = (100 * 18) / POSITIVE;
const readSeq = GROUPS.map((g) => g[1]).join('');
const massChain = analyse(readSeq).avg, massRes = massChain - 18.0153;
const leftMass = MW_KDA * 1000 - massRes - 18.0153;
const perResidue = leftMass / unread;
const gReadable = gravy(readSeq, SCALE_FIBUB);
const gRest = (GRAVY_P * TOTAL - gReadable * readable.len) / unread;

// ---------------------------------------------------------------------------
// Figures
// ---------------------------------------------------------------------------
// Figure 1: where the 594 residues go, and the four readings.
const fig1 = (() => {
  const W = 560, H = 260, L = 10, R = 10, T = 44, barH = 34;
  const X = (n) => L + (n / TOTAL) * (W - L - R);
  const o = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="A bar of 594 residues split into the adjuvant, the EAAAK linker, the nine CTL epitopes with their AAY linkers, the ten HTL epitopes with their GPGPG linkers and the ten B-cell epitopes with their KK linkers, followed by the four readings of the assembly and the adjuvant length each implies." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`];
  o.push('<title>Where the 594 residues go</title>');
  o.push(`<text x="${L}" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Where the 594 residues go</text>`);
  let at = 0;
  BUDGET.forEach(([name, n], i) => {
    const fillc = /linker|EAAAK|AAY|GPGPG|KK/.test(name) ? 'var(--muted)' : i === 0 ? 'var(--c-blog)' : 'var(--c-tools)';
    o.push(`<rect x="${X(at).toFixed(1)}" y="${T}" width="${(X(at + n) - X(at)).toFixed(1)}" height="${barH}" style="fill:${fillc};opacity:.9"/>`);
    if (n >= 27) o.push(`<text x="${((X(at) + X(at + n)) / 2).toFixed(1)}" y="${T + 22}" text-anchor="middle" style="fill:var(--bg);font-size:11px;font-weight:600">${n}</text>`);
    at += n;
  });
  o.push(`<text x="${L}" y="${T + barH + 16}" style="fill:var(--muted);font-size:11px">amber: adjuvant · blue: epitopes · grey: linkers · total ${budgetSum}</text>`);
  let y = T + barH + 42;
  o.push(`<text x="${L}" y="${y}" style="fill:var(--ink);font-weight:600;font-size:12px">Adjuvant length implied by each reading of the assembly</text>`);
  READINGS.forEach((r, i) => {
    y += 19;
    o.push(`<text x="${L}" y="${y}" style="fill:var(--${i === 0 ? 'ink' : 'muted'});font-size:11px">${r.adjuvant} aa — ${r.name}</text>`);
  });
  o.push(watermark(W, H));
  o.push('</svg>');
  return o.join('');
})();

// Figure 2: the epitope pairs that overlap.
const fig2 = (() => {
  const W = 560, H = 60 + pairs.length * 20, L = 118, R = 110, T = 42;
  const maxI = Math.max(...pairs.map((p) => p.ident));
  const X = (n) => L + (n / maxI) * (W - L - R);
  const o = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="Horizontal bars for the thirteen pairs of selected epitopes that share five or more identical residues in the tool's local alignment, longest first, with the shared stretch written beside each bar." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`];
  o.push('<title>Epitope pairs that share a stretch</title>');
  o.push(`<text x="${12}" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Epitope pairs that share a stretch (identical residues)</text>`);
  pairs.forEach((p, i) => {
    const y = T + i * 20;
    o.push(`<text x="${L - 6}" y="${y + 11}" text-anchor="end" style="fill:var(--ink);font-size:11px">${p.x} / ${p.y}</text>`);
    o.push(`<rect x="${L}" y="${y + 2}" width="${(X(p.ident) - L).toFixed(1)}" height="12" style="fill:${p.pctShort === 100 ? 'var(--c-blog)' : 'var(--c-tools)'};opacity:.9"/>`);
    o.push(`<text x="${(X(p.ident) + 5).toFixed(1)}" y="${y + 11}" style="fill:var(--muted);font-size:11px">${p.ident} · ${p.stretch}</text>`);
  });
  o.push(`<text x="${12}" y="${H - 8}" style="fill:var(--muted);font-size:11px">amber: the shorter epitope lies entirely inside the longer one</text>`);
  o.push(mark(W - 12, 18));
  o.push('</svg>');
  return o.join('');
})();

// Figure 3: where the construct's charged residues come from.
const fig3 = chart({
  title: 'Charged residues, part by part',
  xLabel: 'Part of the construct', yLabel: 'Residues',
  xDomain: [-0.6, charge.length + 0.6], yDomain: [0, 20],
  xTicks: charge.map((_, i) => i).concat([charge.length]),
  xFmt: (v) => (v === charge.length ? 'adjuvant' : ['CTL', 'HTL', 'B cell', 'AAY', 'GPGPG', 'KK', 'EAAAK'][v] ?? ''),
  series: [
    { name: 'Lys + Arg (positive)', kind: 'dots', size: 4.5, x: charge.map((_, i) => i).concat([charge.length]), y: charge.map((g) => g.pos).concat([adjPos]) },
    { name: 'Asp + Glu (negative)', kind: 'dots', size: 4.5, x: charge.map((_, i) => i).concat([charge.length]), y: charge.map((g) => g.neg).concat([adjNeg]) },
  ],
  desc: `The Lys plus Arg and Asp plus Glu counts of each readable part of the construct, and what the paper's printed totals of ${POSITIVE} positive and ${NEGATIVE} negative residues leave for the adjuvant. The nine KK linkers alone supply ${18} of the ${POSITIVE} positive residues.`,
  height: 300,
});

// ---------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'budget', figure(fig1, `Figure 1. The printed 594 residues split into the parts the paper names. The adjuvant is the only unknown, and the four plausible readings of how the linkers are placed give it a length of ${READINGS.map((r) => r.adjuvant).sort((a, b) => a - b).join(', ')} residues.`));
md = inject(md, 'overlaps', figure(fig2, `Figure 2. The ${pairs.length} pairs of selected epitopes that share five or more identical residues, found by running the tool's local (Smith-Waterman) alignment on every one of the ${(ALL.length * (ALL.length - 1)) / 2} pairs of printed sequences.`));
md = inject(md, 'charge', figure(fig3, "Figure 3. Charged residues part by part, and what the paper's own totals leave for the adjuvant."));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('epitopes read', ALL.length, 'lengths ok', CTL.every((e) => e[1].length === 9) && HTL.every((e) => e[1].length === 15) && BC.every((e) => e[1].length === 16));
console.log('epitope residues', epitopeResidues);
for (const r of READINGS) console.log(`  parts ${r.parts} -> adjuvant ${r.adjuvant} aa   [${r.name}]`);
console.log('mature LTB B chain', LTB_MATURE, 'aa; budget sums to', budgetSum, 'printed', TOTAL);
console.log('\npairs with >= 5 identical residues:', pairs.length, 'of', (ALL.length * (ALL.length - 1)) / 2);
for (const p of pairs) console.log(`  ${p.x}/${p.y}: ${p.ident} identical, ${p.simil} similar, over ${p.aligned} aligned, score ${p.score}, ${p.pctShort.toFixed(0)}% of the shorter, "${p.stretch}"`);
console.log('nested epitopes:', nested.map((n) => `${n.small} (${n.len} aa) inside ${n.inside}`).join('; '), '=> duplicated residues', duplicated, `${((100 * duplicated) / TOTAL).toFixed(1)} % of the construct`);
console.log('identical residues across all overlapping pairs', identTotal);
console.log('\ncharge, part by part:');
for (const g of charge) console.log(`  ${g.name.padEnd(36)} len ${String(g.len).padStart(4)}  K+R ${String(g.pos).padStart(3)}  D+E ${String(g.neg).padStart(3)}`);
console.log(`  readable total: ${readable.len} residues, K+R ${readable.pos}, D+E ${readable.neg}`);
console.log(`  printed totals ${POSITIVE} positive, ${NEGATIVE} negative => the unread ${unread} residues carry K+R ${adjPos}, D+E ${adjNeg}`);
console.log(`  the nine KK linkers alone are ${kkShare.toFixed(1)} % of the positive residues`);
console.log('\nmass: readable residues', massRes.toFixed(1), 'Da; 58 kDa leaves', leftMass.toFixed(0), 'Da for', unread, 'residues =', perResidue.toFixed(1), 'Da per residue');
console.log('hydropathy: readable GRAVY', gReadable.toFixed(4), '=> the unread', unread, 'residues must average', gRest.toFixed(3));
console.log('printed properties: MW', MW_KDA, 'kDa, pI', PI, 'instability', INSTAB, 'aliphatic', ALIPH, 'GRAVY', GRAVY_P);
