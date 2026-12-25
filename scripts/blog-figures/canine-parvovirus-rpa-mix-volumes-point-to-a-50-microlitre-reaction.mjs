// Figures for src/blog/discoveries/canine-parvovirus-rpa-mix-volumes-point-to-a-50-microlitre-reaction.md.
// Figure 1: the final concentration the paper's printed RPA volumes deliver, against the total volume assumed,
// as a percentage of the nominal recipe for this chemistry. Figure 2: the plasmid copy number against the
// mass-per-base-pair convention used. The reaction maths is the PCR master mix tool's own
// (src/lib/sci/mastermix.ts), used forwards for the table and inverted for the figure.
// Run: node scripts/blog-figures/canine-parvovirus-rpa-mix-volumes-point-to-a-50-microlitre-reaction.mjs
import fs from 'node:fs';
import { perReaction, masterMix } from '../../src/lib/sci/mastermix.ts';
import { molarMass as naMolarMass, copies as naCopies } from '../../src/lib/sci/nucconc.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/canine-parvovirus-rpa-mix-volumes-point-to-a-50-microlitre-reaction.md', import.meta.url);

// ---- From the paper (Weng et al. 2025, Front. Vet. Sci. 12:1691815, CC BY 4.0) --------------------
const RPA = { buffer: 29.5, primer: 2.4, template: 1, mg: 2.5, primerStock: 10, mgStock: 280, stated: 47.5 };
const NOMINAL = { primer: 0.48, mg: 14, buffer: 59 }; // the published format for this chemistry, in µM, mM and %
const PLASMID = { ng: 866, bp: 7176, printed: 1.1e11, working: 1e7 };
const NA = 6.02214076e23;

const listed = RPA.buffer + 2 * RPA.primer + RPA.template + RPA.mg;
const primerAt = (V) => (RPA.primer * RPA.primerStock) / V;   // µM
const mgAt = (V) => (RPA.mg * RPA.mgStock) / V;               // mM

// ---- Figure 1: one crossing point ----------------------------------------------------------------
const Vs = Array.from({ length: 81 }, (_, i) => 42 + i * 0.2);
const fig1 = chart({
  title: 'What the printed volumes deliver, against the total assumed', xLabel: 'Total reaction volume assumed (µL)', yLabel: 'Final concentration (% of nominal)',
  series: [
    { name: 'Each primer (480 nM = 100 %)', kind: 'line', x: Vs, y: Vs.map((V) => (primerAt(V) / NOMINAL.primer) * 100) },
    { name: 'Magnesium acetate (14 mM = 100 %)', kind: 'line', x: Vs, y: Vs.map((V) => (mgAt(V) / NOMINAL.mg) * 100), dash: '6 4' },
  ],
  xDomain: [42, 58], yDomain: [85, 120],
  hlines: [{ y: 100, text: 'nominal recipe' }],
  vlines: [{ x: RPA.stated, text: 'stated 47.5 µL', left: true, dy: 0 }, { x: 50, text: '50 µL', dy: 16 }],
  yFmt: (v) => v.toFixed(0),
  desc: "Final concentration as a percentage of the nominal recipe, against the total reaction volume assumed. The primer curve and the magnesium curve lie exactly on top of each other and both reach 100 per cent at 50 microlitres; at the stated 47.5 microlitres both are 5.3 per cent high.",
  height: 290,
});

// ---- Figure 2: the copy number and the constant it pins ------------------------------------------
const copies = (perBp) => (PLASMID.ng * NA) / (PLASMID.bp * 1e9 * perBp);
const bpFor = (c) => (PLASMID.ng * NA) / (PLASMID.bp * 1e9 * c);
const lo = bpFor(1.15e11), hi = bpFor(1.05e11); // the mass-per-bp values that round to 1.1e11
const exactMw = naMolarMass('ds', PLASMID.bp, '', true), exactPerBp = exactMw / PLASMID.bp;
const Ps = Array.from({ length: 101 }, (_, i) => 600 + i);
const fig2 = chart({
  title: 'A 7,176 bp plasmid at 866 ng/µL: copies per µL', xLabel: 'Average mass per base pair assumed (g/mol)', yLabel: 'Copies per µL (× 10¹¹)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: Ps, y: Ps.map((p) => copies(p) / 1e11) },
    { name: '', noLegend: true, kind: 'dots', x: [650, exactPerBp], y: [copies(650) / 1e11, copies(exactPerBp) / 1e11], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [600, 700], yDomain: [1.0, 1.26],
  bands: [{ x0: lo, x1: hi, text: 'rounds to 1.1' }],
  hlines: [{ y: PLASMID.printed / 1e11, text: 'paper: 1.1 × 10¹¹' }],
  vlines: [{ x: exactPerBp, text: '617.9 (exact)', left: true, dy: 30 }, { x: 650, text: '650 (convention)', dy: 30 }],
  yFmt: (v) => v.toFixed(2),
  desc: 'Copies per microlitre against the average mass per base pair assumed. The conventional 650 g per mol gives 1.118 times ten to the eleventh; the exact residue masses, 617.9 g per mol per base pair, give 1.176. Only values between about 632 and 692 round to the 1.1 times ten to the eleventh the paper prints.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'rpavol', figure(fig1, "Figure 1. Every final concentration in a fixed mixture is proportional to one over the total volume, so the primer line and the magnesium line coincide exactly (the dashed line lies on the solid one). They reach the nominal recipe at 50 µL, not at the stated 47.5 µL."));
md = inject(md, 'copies', figure(fig2, 'Figure 2. The plasmid standard recomputed from its length and mass concentration. The paper’s 1.1 × 10¹¹ copies/µL is correct, and narrows the mass-per-base-pair convention used to roughly 632 to 692 g/mol, which includes the usual 650.'));
fs.writeFileSync(ART, md);

// ---- The numbers quoted in the article -----------------------------------------------------------
console.log('RPA components listed add up to', listed.toFixed(1), 'µL');
for (const V of [RPA.stated, 50]) console.log(' total', V, 'µL -> water', (V - listed).toFixed(1), '| primer', (primerAt(V) * 1000).toFixed(1), 'nM | MgOAc', mgAt(V).toFixed(2), 'mM | buffer', ((RPA.buffer / V) * 100).toFixed(1), '%');
console.log(' water with the magnesium outside the 47.5 µL:', (RPA.stated - (listed - RPA.mg)).toFixed(1), 'µL, total', RPA.stated + RPA.mg, 'µL');
console.log(' inverting the primer alone:', ((RPA.primer * RPA.primerStock) / NOMINAL.primer).toFixed(1), 'µL; the magnesium alone:', ((RPA.mg * RPA.mgStock) / NOMINAL.mg).toFixed(1), 'µL');
console.log(' over-concentration at 47.5 µL:', (((50 / RPA.stated) - 1) * 100).toFixed(1), '%');

const comps = [
  { name: 'Probe master mix', stock: 2, stockUnit: 'X', final: 1, finalUnit: 'X', inMix: true },
  { name: 'Forward primer', stock: 10, stockUnit: 'µM', final: 0.2, finalUnit: 'µM', inMix: true },
  { name: 'Reverse primer', stock: 10, stockUnit: 'µM', final: 0.2, finalUnit: 'µM', inMix: true },
  { name: 'TaqMan probe', stock: 10, stockUnit: 'µM', final: 0.1, finalUnit: 'µM', inMix: true },
  { name: 'Template', stock: 1, stockUnit: 'X', final: 1, finalUnit: 'µL', inMix: false },
];
const mm = masterMix(comps, 20, 96, 10);
console.log('qPCR per reaction:', mm.rows.map((r) => `${r.name} ${+r.one.toFixed(2)} µL`).join(', '), '| water', +mm.water.one.toFixed(2), 'µL');
console.log('qPCR for 96 + 10 %:', mm.rows.filter((r) => r.inMix).map((r) => `${r.name} ${+r.total.toFixed(1)}`).join(', '), '| water', +mm.water.total.toFixed(1), '| mix per tube', +mm.mixPerTube.toFixed(1), '| mix in all', +mm.mixTotal.toFixed(1), 'µL');
console.log('a 2x mix always takes half the reaction:', [10, 20, 25, 50].map((V) => perReaction(comps[0], V)).join(', '), 'µL for 10, 20, 25, 50 µL');
console.log('plasmid: 650 g/mol ->', copies(650).toExponential(3), 'copies/µL; dilution to the working standard', Math.round(copies(650) / PLASMID.working), 'fold');
console.log('plasmid, exact residue masses:', exactPerBp.toFixed(1), 'g/mol per bp ->', naCopies(PLASMID.ng, exactMw).toExponential(3), 'copies/µL; dilution', Math.round(naCopies(PLASMID.ng, exactMw) / PLASMID.working), 'fold');
console.log('mass-per-bp values that round to 1.1e11:', lo.toFixed(0), 'to', hi.toFixed(0), 'g/mol');
