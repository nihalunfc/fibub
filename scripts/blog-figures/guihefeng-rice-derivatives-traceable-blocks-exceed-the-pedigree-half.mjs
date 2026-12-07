// Figures and every number for src/blog/discoveries/guihefeng-rice-derivatives-traceable-blocks-exceed-the-pedigree-half.md,
// made with the maths of the Crossing planner (src/lib/sci/pedigree.ts: the numerator relationship matrix,
// inbreeding and coancestry by the tabular method).
// Run: node scripts/blog-figures/guihefeng-rice-derivatives-traceable-blocks-exceed-the-pedigree-half.mjs
import fs from 'node:fs';
import { build, coancestry, inbreeding } from '../../src/lib/sci/pedigree.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/guihefeng-rice-derivatives-traceable-blocks-exceed-the-pedigree-half.md', import.meta.url);

// ---- Values printed in the paper: Chen et al. (2026), Plants 15(3): 520, doi:10.3390/plants15030520 (CC BY 4.0).
// Share of the genome in GuiHeFeng-traceable blocks (GTB), for the nine derivatives; 7,471 bins of 50 kb;
// 1,310 bins (kGTBs) traceable in all nine; per-chromosome kGTB counts from the paper's Figure 4.
const OBS = [
  ['HeFengDao445', 63.2], ['GuiFeng18', 59.94], ['NaGuXiang', 59.73], ['NaXiangSiMiao', 59.17],
  ['GuiNongFeng', 52.63], ['JingYouXiang139', 51.98], ['HeXiFengZhan2', 50.59], ['GuiYaXiang', 50.07],
  ['NaFengZhan', 48.94],
];
const BINS = 7471, BIN_KB = 50, KGTB = 1310;
const CHR = [181, 138, 192, 118, 112, 85, 181, 85, 94, 67, 22, 35];

const row = (id, female, male, f0 = 0) => ({ id, female, male, f0 });

// ---- The pedigree the paper states: every derivative is GuiHeFeng crossed with one other parent.
// The other parents are not named, so each is a founder of its own (unrelated, not inbred).
const statedRows = [row('GuiHeFeng', null, null), ...OBS.flatMap(([name], i) => [row(`Other${i + 1}`, null, null), row(name, 'GuiHeFeng', `Other${i + 1}`)])];
const stated = build(statedRows);
const statedShare = OBS.map(([name]) => 2 * coancestry(stated, name, 'GuiHeFeng'));
const statedF = OBS.map(([name]) => inbreeding(stated, name));
const halfSib = coancestry(stated, OBS[0][0], OBS[1][0]);

// ---- With GuiHeFeng entered as a fully inbred pure line (f0 = 1), as the tool's guide advises for inbred founders.
const inbredFounder = build(statedRows.map((r) => (r.id === 'GuiHeFeng' ? { ...r, f0: 1 } : r)));
const inbredCoan = coancestry(inbredFounder, OBS[0][0], 'GuiHeFeng');

// ---- A family of candidate pedigrees: the second parent is itself a GuiHeFeng line that carries a share s of
// GuiHeFeng ancestry. Each is built as a real pedigree and handed to the tool; nothing here is a typed-in curve.
function candidate(s) {
  const rows = [row('GuiHeFeng', null, null)];
  // Two second parents, each carrying the same share s of GuiHeFeng ancestry but through its own
  // outcrosses, so the two derivatives are related only through GuiHeFeng itself.
  const makeOther = (tag) => {
    if (s === 1) return 'GuiHeFeng';
    if (s === 0) { rows.push(row(`${tag}U`, null, null)); return `${tag}U`; }
    if (s === 0.75) { rows.push(row(`${tag}U1`, null, null), row(`${tag}G1`, 'GuiHeFeng', `${tag}U1`), row(`${tag}BC`, `${tag}G1`, 'GuiHeFeng')); return `${tag}BC`; }
    let cur = 'GuiHeFeng', share = 1, k = 0;
    while (share > s + 1e-12) { rows.push(row(`${tag}U${k}`, null, null), row(`${tag}G${k}`, cur, `${tag}U${k}`)); cur = `${tag}G${k}`; share /= 2; k++; }
    return cur;
  };
  const otherA = makeOther('A'), otherB = makeOther('B');
  rows.push(row('Derivative', 'GuiHeFeng', otherA), row('Sister', 'GuiHeFeng', otherB));
  const P = build(rows);
  return {
    s, share: 2 * coancestry(P, 'Derivative', 'GuiHeFeng'), F: inbreeding(P, 'Derivative'),
    coanPair: coancestry(P, 'Derivative', 'Sister'),
  };
}
const LADDER = [0, 0.125, 0.25, 0.5, 0.75, 1].map(candidate);

// ---- Reading each measured share back as a pedigree: s = 2 x (share - 1/2), and then F of that line = share - 1/2.
const implied = OBS.map(([name, pct]) => ({ name, pct, s: 2 * (pct / 100 - 0.5), F: pct / 100 - 0.5 }));

// ---- The null model for blocks shared by all nine (independent inheritance; OUR baseline, not the paper's).
const shares = OBS.map(([, p]) => p / 100).slice().sort((a, b) => b - a);
let acc = 1;
const nullCum = shares.map((v) => { acc *= v; return acc * BINS; });
const nullAll = nullCum[nullCum.length - 1];
const nullFlat = 0.5 ** 9 * BINS;
const meanShare = OBS.reduce((a, b) => a + b[1], 0) / OBS.length;

// ---- Figure 1: the nine measured shares against what the stated pedigree predicts.
const idx = OBS.map((_, i) => i + 1);
const fig1 = chart({
  title: 'GuiHeFeng-traceable share of each derivative', xLabel: 'Derivative, in falling order (see the table)', yLabel: 'Share of the genome (%)',
  series: [
    { name: 'Measured (paper)', kind: 'dots', x: idx, y: OBS.map(([, p]) => p), size: 4.5 },
    { name: 'Stated pedigree: GuiHeFeng × one other parent', kind: 'line', x: [0.5, 9.5], y: [statedShare[0] * 100, statedShare[0] * 100], dash: '5 4', colour: 'var(--ink)' },
  ],
  xDomain: [0.5, 9.5], yDomain: [45, 70], xTicks: idx,
  hlines: [{ y: LADDER[2].share * 100, text: 'other parent a quarter GuiHeFeng' }, { y: LADDER[3].share * 100, text: 'other parent half GuiHeFeng' }],
  desc: `The measured GuiHeFeng-traceable share for each of the nine derivatives, from ${OBS[0][1]} down to ${OBS[8][1]} per cent, against the ${(statedShare[0] * 100).toFixed(0)} per cent the stated pedigree predicts.`,
  height: 290,
});

// ---- Figure 2: the expected share as a function of the second parent's own GuiHeFeng ancestry, from the tool.
const fig2 = chart({
  title: 'What the second parent would have to be', xLabel: "Second parent's own GuiHeFeng share (%)", yLabel: 'Expected share in the derivative (%)',
  series: [
    { name: 'Crossing planner, from the pedigree', kind: 'line', x: LADDER.map((d) => d.s * 100), y: LADDER.map((d) => d.share * 100) },
    { name: 'The nine measured derivatives', kind: 'dots', x: implied.map((d) => d.s * 100), y: implied.map((d) => d.pct), size: 4.5 },
  ],
  xDomain: [-5, 100], yDomain: [45, 100],
  desc: 'The expected GuiHeFeng share of a derivative rises from 50 to 100 per cent as the second parent becomes more GuiHeFeng itself; the nine measured shares imply second parents from 0 to 26 per cent GuiHeFeng.',
  height: 290,
});

// ---- Figure 3: what the relatedness costs a breeder - the inbreeding of a cross between two such derivatives.
const fig3 = chart({
  title: 'Crossing two of the derivatives', xLabel: "Second parents' own GuiHeFeng share (%)", yLabel: 'Inbreeding coefficient',
  series: [
    { name: 'F of a cross between two derivatives', kind: 'line', x: LADDER.map((d) => d.s * 100), y: LADDER.map((d) => +d.coanPair.toFixed(5)) },
    { name: 'F of a derivative itself', kind: 'line', x: LADDER.map((d) => d.s * 100), y: LADDER.map((d) => +d.F.toFixed(5)), dash: '5 4' },
  ],
  xDomain: [0, 100], yDomain: [0, 0.55],
  desc: 'The inbreeding coefficient of a cross between two derivatives that share GuiHeFeng, and of a derivative itself, as the second parents become more GuiHeFeng.',
  height: 290,
});

const out = {
  statedShare: statedShare.map((v) => +v.toFixed(6)), statedF: statedF.map((v) => +v.toFixed(6)), halfSib,
  inbredCoan, meanShare: +meanShare.toFixed(3), implied: implied.map((d) => ({ ...d, s: +(d.s * 100).toFixed(2), F: +d.F.toFixed(4) })),
  ladder: LADDER.map((d) => ({ s: d.s, share: +d.share.toFixed(5), F: +d.F.toFixed(5), coanPair: +d.coanPair.toFixed(5) })),
  genomeMb: BINS * BIN_KB / 1000, chrSum: CHR.reduce((a, b) => a + b, 0), kgtbShare: +(KGTB / BINS).toFixed(5),
  nullAll: +nullAll.toFixed(1), nullFlat: +nullFlat.toFixed(1), ratio: +(KGTB / nullAll).toFixed(1), ratioFlat: +(KGTB / nullFlat).toFixed(1),
  nullCum: nullCum.map((v) => +v.toFixed(1)),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'shares', figure(fig1, `Figure 1. The GuiHeFeng-traceable share of the genome measured in each of the nine derivatives (points), with the ${(statedShare[0] * 100).toFixed(0)} per cent the stated pedigree predicts (dashed) and the two higher expectations the Crossing planner gives when the second parent is itself part GuiHeFeng.`));
  md = inject(md, 'ladder', figure(fig2, 'Figure 2. The line is the Crossing planner\'s own answer for a family of pedigrees in which the second parent carries more and more GuiHeFeng ancestry. The points are the nine measured shares, read back onto it.'));
  md = inject(md, 'crosses', figure(fig3, 'Figure 3. What the hidden relatedness costs a breeder: the inbreeding coefficient of a cross between two of these derivatives (solid) and of a derivative itself (dashed), from the Crossing planner.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
