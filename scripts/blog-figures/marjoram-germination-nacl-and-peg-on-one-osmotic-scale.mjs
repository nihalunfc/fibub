// Figures for src/blog/discoveries/marjoram-germination-nacl-and-peg-on-one-osmotic-scale.md.
// Maths: src/lib/sci/osmosis.ts (RT, equilibrium) and src/lib/sci/solve-osmosis.ts (the osmotic-pressure card),
// which power the Osmosis lab. Every osmotic potential here is pi = i C R T computed by the tool, not typed in.
// Run: node scripts/blog-figures/marjoram-germination-nacl-and-peg-on-one-osmotic-scale.mjs
import fs from 'node:fs';
import { RT, equilibrium, SPECIMENS, SOLUTES, isotonicConc } from '../../src/lib/sci/osmosis.ts';
import { osm } from '../../src/lib/sci/solve-osmosis.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/marjoram-germination-nacl-and-peg-on-one-osmotic-scale.md', import.meta.url);

// From the paper: Aboukhalid et al. (2026), BIO Web of Conferences 215: 01006, doi:10.1051/bioconf/202621501006 (CC BY 4.0).
// Salinity series: NaCl 0, 50, 100, 150 mM, final germination 88, 85, 39, 38 %. Water-stress series: PEG 6000 at
// 0, -0.1, -0.7, -1.0 MPa, final germination 85, 82, 64, 45 %. Incubation 25 C. 3 dishes of 25 seeds = 75 per treatment.
const TC = 25, SEEDS = 75;
const NACL = [{ mM: 0, g: 88 }, { mM: 50, g: 85 }, { mM: 100, g: 39 }, { mM: 150, g: 38 }];
const PEG = [{ psi: 0, g: 85 }, { psi: -0.1, g: 82 }, { psi: -0.7, g: 64 }, { psi: -1.0, g: 45 }];

// Ask the tool's own osmotic-pressure card for each salt level, exactly as the page would.
const field = (typed, u, mult) => ({ v: typed * mult, typed, u, list: [typed * mult], typedList: [typed * mult], blank: false });
const psiOf = (mM) => { // -pi from pi = i C R T, via the Osmosis lab's solver
  const out = osm({ C: field(mM, 'mmol/L', 1e-3), T: field(TC, '', 1) }, { find: 'pi', ch: { sol: 'nacl', tk: 'c' } });
  const mpa = Number(/is ([\d.]+) MPa/.exec(out.answer)[1]);
  return { shown: mpa, exact: -2 * (mM / 1000) * RT(TC) };
};
const salt = NACL.map((r) => ({ ...r, ...psiOf(r.mM) }));
// And the reverse card: what NaCl molarity each PEG potential is worth.
const naclFor = (mpa) => Number(/is ([\d.]+) mol\/L/.exec(osm({ pi: field(mpa, 'MPa', 1), T: field(TC, '', 1) }, { find: 'C', ch: { sol: 'nacl', tk: 'c' } }).answer)[1]);

// The PEG curve read as a function of potential (linear between the stated levels, extended past -1.0 on its last slope).
const pegAt = (psi) => {
  if (psi > 0) return PEG[0].g;
  for (let i = 1; i < PEG.length; i++) { const a = PEG[i - 1], b = PEG[i]; if (psi <= a.psi && psi >= b.psi) return a.g + ((psi - a.psi) / (b.psi - a.psi)) * (b.g - a.g); }
  const a = PEG[PEG.length - 2], b = PEG[PEG.length - 1];
  return b.g + ((psi - b.psi) / (b.psi - a.psi)) * (b.g - a.g);
};
// The van 't Hoff factor the salt result would need, if the salt acted by water potential alone.
const psiForG = (g) => { // invert the PEG curve
  let lo = 0, hi = -3; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; pegAt(mid) > g ? (lo = mid) : (hi = mid); } return (lo + hi) / 2;
};
const needI = salt.filter((r) => r.mM > 0).map((r) => ({ mM: r.mM, psi: psiForG(r.g), i: Math.abs(psiForG(r.g)) / ((r.mM / 1000) * RT(TC)) }));

// Figure 1: the two series on one axis.
const fig1 = chart({
  title: 'Marjoram germination against osmotic potential', xLabel: 'Osmotic potential (MPa)', yLabel: 'Final germination (%)',
  series: [
    { name: 'PEG 6000 (as printed)', kind: 'line', x: PEG.map((r) => r.psi), y: PEG.map((r) => r.g) },
    { name: 'NaCl (converted, i = 2)', kind: 'line', x: salt.map((r) => +r.exact.toFixed(4)), y: salt.map((r) => r.g) },
    { name: '', noLegend: true, kind: 'dots', x: salt.map((r) => +r.exact.toFixed(4)), y: salt.map((r) => r.g), size: 4, colour: 'var(--c-tools)' },
    { name: '', noLegend: true, kind: 'dots', x: PEG.map((r) => r.psi), y: PEG.map((r) => r.g), size: 4, colour: 'var(--c-blog)' },
  ],
  xDomain: [-1.05, 0.02], yDomain: [30, 95],
  desc: 'Final germination of marjoram seed against osmotic potential, with the salt treatments converted from millimolar to megapascals by the van t Hoff relation. The salt series falls far below the PEG series at the same potential.',
  height: 290,
});

// Figure 2: what a purely osmotic salt effect would predict.
const cc = Array.from({ length: 101 }, (_, i) => i * 2); // 0 to 200 mM
const fig2 = chart({
  title: 'If salt acted by water potential alone', xLabel: 'NaCl concentration (mmol/L)', yLabel: 'Final germination (%)',
  series: [
    { name: 'Predicted from the PEG curve', kind: 'line', x: cc, y: cc.map((c) => +pegAt(-2 * (c / 1000) * RT(TC)).toFixed(2)) },
    { name: 'Measured with NaCl', kind: 'dots', x: NACL.map((r) => r.mM), y: NACL.map((r) => r.g), size: 4 },
  ],
  xDomain: [0, 200], yDomain: [25, 95],
  vlines: [{ x: 150, text: 'strongest salt level', left: true }],
  desc: 'Germination predicted for each salt concentration by reading the PEG water-stress curve at the same osmotic potential, against the germination actually measured with NaCl. The measured points sit about 30 points low at 100 and 150 millimolar.',
  height: 290,
});

// Figure 3: the tool's potato cylinder across the same solution ladder.
const [potato] = SPECIMENS, saltSolute = SOLUTES[1];
const mm = Array.from({ length: 101 }, (_, i) => i * 2.5); // 0 to 250 mM
const fig3 = chart({
  title: 'A potato cylinder in the same solutions', xLabel: 'NaCl concentration (mmol/L)', yLabel: 'Change in mass at equilibrium (%)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: mm, y: mm.map((c) => +equilibrium(potato, saltSolute, c / 1000, TC).change.toFixed(3)) },
    { name: '', noLegend: true, kind: 'dots', x: NACL.map((r) => r.mM), y: NACL.map((r) => +equilibrium(potato, saltSolute, r.mM / 1000, TC).change.toFixed(3)), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 250], yDomain: [-14, 10], hlines: [{ y: 0, text: 'no change' }],
  vlines: [{ x: 150, text: 'isotonic with potato sap', left: true }],
  desc: 'Equilibrium mass change of the Osmosis lab potato cylinder across the salt ladder, falling through zero at 150 millimolar and plasmolysing above it. The four treatment levels are marked.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'common', figure(fig1, 'Figure 1. The paper’s two stress series on one axis. The salt levels are converted from millimolar to osmotic potential by the Osmosis lab’s own π = iCRT card at 25 °C; the PEG levels are the potentials the paper itself states. Germination values are the paper’s.'));
md = inject(md, 'predict', figure(fig2, 'Figure 2. The line is the germination each salt concentration would give if sodium chloride acted only by lowering water potential: the PEG curve read at the matching potential. The dots are what the paper measured with salt.'));
md = inject(md, 'potato', figure(fig3, 'Figure 3. What the same four solutions do to the Osmosis lab’s potato cylinder (sap 0.3 osmol/L, wall stiffness 4 MPa, a teaching model). The paper’s strongest salt level lands exactly on the cylinder’s isotonic point.'));
fs.writeFileSync(ART, md);

console.log('RT(25) =', RT(TC).toFixed(6), 'MPa L/mol');
console.log('salt ladder:', salt.map((r) => `${r.mM} mM -> tool shows ${r.shown} MPa (exact ${r.exact.toFixed(4)})`).join(' | '));
console.log('PEG levels as NaCl:', PEG.slice(1).map((r) => `${r.psi} MPa -> ${naclFor(-r.psi)} mol/L = ${(naclFor(-r.psi) * 1000).toFixed(1)} mM`).join(' | '));
console.log('PEG curve at each salt potential:', salt.map((r) => `${r.mM} mM: PEG ${pegAt(r.exact).toFixed(1)} vs salt ${r.g} (gap ${(r.g - pegAt(r.exact)).toFixed(1)})`).join(' | '));
console.log('required i:', needI.map((r) => `${r.mM} mM needs psi ${r.psi.toFixed(4)} MPa -> i = ${r.i.toFixed(3)}`).join(' | '));
console.log('salt concentration matching PEG -1.0 MPa (45 %):', (() => { let lo = 50, hi = 150; const gAt = (c) => 85 + ((c - 50) / 50) * (39 - 85); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; gAt(m) > 45 ? (lo = m) : (hi = m); } return `${((lo + hi) / 2).toFixed(2)} mM = ${(-2 * (((lo + hi) / 2) / 1000) * RT(TC)).toFixed(4)} MPa`; })());
console.log('seed quantum:', (100 / SEEDS).toFixed(4), 'points;', [88, 85, 82, 65, 64, 45, 39, 38].map((g) => `${g} % -> ${(g * SEEDS / 100).toFixed(2)} seeds (nearest ${Math.round((g * SEEDS) / 100)} = ${((Math.round((g * SEEDS) / 100) / SEEDS) * 100).toFixed(3)} %)`).join(' | '));
console.log('potato:', NACL.map((r) => { const e = equilibrium(potato, saltSolute, r.mM / 1000, TC); return `${r.mM} mM: ${e.change.toFixed(3)} % ${e.state}`; }).join(' | '));
console.log('isotonic NaCl for potato:', (isotonicConc(potato, saltSolute) * 1000).toFixed(1), 'mM');
console.log('sizes:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' kB').join(' '));
