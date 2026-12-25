// Figures and every number for src/blog/discoveries/limousin-porencephaly-common-ancestor-six-generations-inbreeding-loops.md
// Figure 1 is drawn by the Pedigree drawing tool itself (src/lib/sci/pedidraw.ts, through the shared SVG painter);
// the inbreeding of a loop comes from the Crossing planner's maths (src/lib/sci/pedigree.ts).
// Run: node scripts/blog-figures/limousin-porencephaly-common-ancestor-six-generations-inbreeding-loops.mjs
import fs from 'node:fs';
import { readPeople, checkPeople, layout, drawPedigree, drawingSize, consanguineous, roman } from '../../src/lib/sci/pedidraw.ts';
import { build, coancestry, inbreeding } from '../../src/lib/sci/pedigree.ts';
import { cells } from '../../src/lib/sci/pedigree.ts';
import { svgPainter } from '../../src/lib/sci/plot.ts';
import { chart, figure, inject, watermark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/limousin-porencephaly-common-ancestor-six-generations-inbreeding-loops.md', import.meta.url);

// ---- Values printed in the paper: Jacinto et al. (2026), Genetics Selection Evolution 58: 40,
// doi:10.1186/s12711-026-01057-6 (CC BY 4.0). 34 affected calves, 24 with pedigree records, all tracing to one
// common male ancestor within six generations; F_ROH 0.17, 0.14, 0.17 for cases 1 to 3 and 0.19 for the sire;
// 13 heterozygous carriers among 19,857 French animals, stated as a frequency of 0.0003.
const CALVES = 34, WITH_PED = 24, GENS = 6, FROH = [0.17, 0.14, 0.17], FROH_SIRE = 0.19;
const CARRIERS = 13, SCREENED = 19857, STATED_FREQ = 0.0003;

// ---- OUR reconstruction. The paper's pedigree is a figure, so this is a minimal scaffold in the tool's own
// format that says only what the text says: two lines of descent from one bull, meeting six generations later.
const TABLE = `id	father	mother	sex	affected	carrier	deceased	proband	twin	adopted	note
Sy	-	-	M
SyDam1	-	-	F
SyDam2	-	-	F
A1	Sy	SyDam1	M
A1dam	-	-	F
A2	A1	A1dam	M
A2dam	-	-	F
A3	A2	A2dam	M
A3dam	-	-	F
Sire	A3	A3dam	M		yes
B1	Sy	SyDam2	F
B1sire	-	-	M
B2	B1sire	B1	F
B2sire	-	-	M
B3	B2sire	B2	F
B3sire	-	-	M
Dam1	B3sire	B3	F		yes
Dam2	B3sire	B3	F		yes
Case1	Sire	Dam1	M	yes			yes
Case2	Sire	Dam2	F	yes					 	homozygous`;

const { people, errors: readErrors } = readPeople(cells(TABLE));
const problems = checkPeople(people);
const L = layout(people);
const genOf = (id) => L.rows.findIndex((r) => r.includes(id)) + 1;
const consang = [['Sire', 'Dam1'], ['Sire', 'Dam2'], ['B1sire', 'B1'], ['A3', 'A3dam']].map(([a, b]) => [a, b, consanguineous(people, a, b)]);
// Negative control: cut the second line's descent from Sy and the tool should see no blood relationship.
const cut = people.map((p) => (p.id === 'B1' ? { ...p, father: 'B1outside' } : p)).concat([{ id: 'B1outside', father: '', mother: '', sex: 'M', affected: false, carrier: false, deceased: false, proband: false, twin: '', adopted: '', note: '' }]);
const cutConsang = consanguineous(cut, 'Sire', 'Dam1');

// ---- Figure 1: the tool's own drawing of the reconstructed pedigree.
const dim = drawingSize(L), W1 = dim.w, H1 = dim.h;
const sp = svgPainter(W1, H1, 'system-ui, sans-serif');
drawPedigree(sp, people, L, { ink: 'var(--ink)', bg: 'var(--bg)', muted: 'var(--muted)', accent: 'var(--accent)' });
const body = String(sp).replace(/^[\s\S]*?<svg[^>]*>\n?/, '').replace(/<\/svg>\s*$/, '');
const fig1 = [
  `<svg class="blog-fig" viewBox="0 0 ${W1} ${H1}" role="img" aria-label="A reconstructed cattle pedigree in six generations: one bull at the top, two lines of descent, and a sire and two dams whose partner lines are drawn double because they share that ancestor. Two affected calves are filled in, one marked as the proband." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  '<title>The reconstructed pedigree, drawn by the tool</title>', body, watermark(W1, H1, 8), '</svg>',
].join('');

// ---- The inbreeding one loop through a single ancestor can carry, from the Crossing planner's maths.
const row = (id, f, m, f0 = 0) => ({ id, female: f, male: m, f0 });
function loopF(d) { // ancestor d generations above each of the calf's parents
  const rows = [row('Sy', null, null)], tips = {};
  for (const t of ['A', 'B']) {
    let cur = 'Sy';
    for (let k = 1; k <= d; k++) { rows.push(row(`${t}m${k}`, null, null), row(`${t}${k}`, `${t}m${k}`, cur)); cur = `${t}${k}`; }
    tips[t] = cur;
  }
  rows.push(row('Calf', tips.B, tips.A));
  const P = build(rows);
  return { d, F: inbreeding(P, 'Calf'), coan: coancestry(P, tips.A, tips.B) };
}
const LOOPS = [1, 2, 3, 4, 5, 6].map(loopF);
const loopHere = LOOPS[3];                       // Sy four generations above each parent = six generations above the calf
const loopsNeeded = FROH[0] / loopHere.F;
const halfSib = LOOPS[0].F;                      // 0.125: the closest a single loop through one ancestor gets

// ---- How many bulls would make such a shared ancestor a coincidence? (OUR model.)
const SLOTS = 63;                                 // male ancestors within six generations: 1 + 2 + 4 + 8 + 16 + 32
const ALL_ANC = 126;                              // all ancestors within six generations
const expectedCommon = (M) => M * (1 - (1 - 1 / M) ** SLOTS) ** WITH_PED;
let lo = 2, hi = 1000;
for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; expectedCommon(m) > 1 ? (lo = m) : (hi = m); }
const poolThreshold = (lo + hi) / 2;

// ---- Carrier arithmetic (Hardy-Weinberg).
const carrierFreq = CARRIERS / SCREENED, q = carrierFreq / 2, qq = q * q;
const expectedHom = qq * SCREENED, oneIn = 1 / qq;

// ---- What F_ROH = 0.17 means as generations in a closed herdbook: F = 1 - (1 - 1/2Ne)^t.
const neFor = (t, F) => 1 / (2 * (1 - (1 - F) ** (1 / t)));
const tFor = (Ne, F) => Math.log(1 - F) / Math.log(1 - 1 / (2 * Ne));
const NE = [20, 30, 40].map((t) => ({ t, Ne: neFor(t, FROH[0]) }));

// ---- Figure 2: what one loop can carry, against the measured autozygosity.
const fig2 = chart({
  title: 'What one shared ancestor can carry', xLabel: 'Generations from the calf back to the shared ancestor', yLabel: 'Inbreeding coefficient F',
  series: [
    { name: 'One loop through a single ancestor', kind: 'line', x: LOOPS.map((l) => l.d + 2), y: LOOPS.map((l) => Math.log10(l.F)) },
    { name: 'One loop (the tool, point by point)', kind: 'dots', x: LOOPS.map((l) => l.d + 2), y: LOOPS.map((l) => Math.log10(l.F)), size: 4 },
  ],
  xDomain: [2.6, 8.4], yDomain: [-4.2, -0.3], xTicks: [3, 4, 5, 6, 7, 8],
  yTicks: [-4, -3, -2, -1], yFmt: (v) => (10 ** v).toFixed(Math.min(4, -v)),
  hlines: [{ y: Math.log10(FROH[0]), text: 'measured F(ROH) 0.17' }, { y: Math.log10(FROH[1]), text: '0.14' }],
  bands: [{ x0: 5.65, x1: 6.35, text: 'the paper' }],
  desc: 'The inbreeding coefficient a single loop through one shared ancestor produces, falling by a factor of four per generation from 0.125 to 0.00012, against the measured genome-wide autozygosity of 0.14 to 0.17.',
  height: 290,
});

// ---- Figure 3: when is a shared ancestor within six generations a coincidence?
const MS = Array.from({ length: 61 }, (_, i) => 10 ** (0.5 + i * (2.5 - 0.5) / 60));
const fig3 = chart({
  title: 'When a common ancestor would be chance alone', xLabel: 'Bulls in the breed’s six-generation male ancestry', yLabel: 'Bulls expected to be shared by all 24 calves',
  series: [
    { name: 'All 24 calves', kind: 'line', x: MS.map((m) => Math.log10(m)), y: MS.map((m) => Math.log10(Math.max(expectedCommon(m), 1e-30))) },
    { name: 'Any 2 calves', kind: 'line', x: MS.map((m) => Math.log10(m)), y: MS.map((m) => Math.log10(Math.max(m * (1 - (1 - 1 / m) ** SLOTS) ** 2, 1e-30))), dash: '5 4' },
  ],
  xDomain: [0.5, 2.5], yDomain: [-14, 3],
  xTicks: [0.5, 1, 1.5, 2, 2.5], xFmt: (v) => String(Math.round(10 ** v)),
  yTicks: [-12, -9, -6, -3, 0, 3], yFmt: (v) => (v === 0 ? '1' : `1e${v}`),
  hlines: [{ y: 0, text: 'one expected by chance' }],
  vlines: [{ x: Math.log10(poolThreshold), text: `${poolThreshold.toFixed(0)} bulls` }],
  desc: `The number of bulls expected to appear in every one of 24 calves' six-generation pedigrees by chance alone, against the size of the pool they are drawn from. It passes one at about ${poolThreshold.toFixed(0)} bulls and falls away steeply above that.`,
  height: 300,
});

const out = {
  readErrors, problems, rows: L.rows.length, roman: L.rows.map((_, i) => roman(i + 1)).join(' '),
  genSy: genOf('Sy'), genCase: genOf('Case1'), labels: Object.fromEntries(['Sy', 'Sire', 'Dam1', 'Case1', 'Case2'].map((id) => [id, L.label.get(id)])),
  couples: L.couples.map((c) => `${c.father}x${c.mother}:${c.consang}`), consang, cutConsang,
  loops: LOOPS.map((l) => ({ gensBack: l.d + 2, F: l.F })), loopHere: loopHere.F, loopsNeeded: +loopsNeeded.toFixed(1), halfSib,
  slots: SLOTS, allAnc: ALL_ANC, poolThreshold: +poolThreshold.toFixed(1),
  expectedAt: Object.fromEntries([20, 32, 50, 100, 200].map((m) => [m, +expectedCommon(m).toPrecision(3)])),
  carrierFreq: +carrierFreq.toPrecision(4), q: +q.toPrecision(4), statedFreq: STATED_FREQ, qq: +qq.toPrecision(4),
  expectedHom: +expectedHom.toPrecision(3), oneIn: Math.round(oneIn), froh: FROH, frohSire: FROH_SIRE,
  ne: NE.map((d) => ({ t: d.t, Ne: +d.Ne.toFixed(1) })), tAt100: +tFor(100, FROH[0]).toFixed(1), tAt50: +tFor(50, FROH[0]).toFixed(1),
  size: { W1, H1 },
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pedigree', figure(fig1, 'Figure 1. Our reconstruction of the pedigree the paper describes, drawn by the Pedigree drawing tool from the table in the article. Squares are males, circles females, filled symbols the two affected calves, dotted symbols the obligate carriers, and the arrow marks the proband. The tool worked out the six generations, the numbering and the double partner lines (blood relatives) by itself. It is a scaffold, not the paper’s own pedigree.'));
  md = inject(md, 'loops', figure(fig2, 'Figure 2. The inbreeding coefficient one loop through a single shared ancestor can produce, from the Crossing planner, against the measured genome-wide autozygosity of the three affected calves. A shared ancestor six generations back carries about 0.2 per cent.'));
  md = inject(md, 'pool', figure(fig3, 'Figure 3. Our coincidence model: how many bulls would be expected to turn up in all 24 calves’ six-generation pedigrees if ancestry were drawn at random from a pool of the given size.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
