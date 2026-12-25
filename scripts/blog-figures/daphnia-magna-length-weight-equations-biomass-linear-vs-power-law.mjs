// Figures for src/blog/discoveries/daphnia-magna-length-weight-equations-biomass-linear-vs-power-law.md, made with the maths of the
// Zooplankton biomass tool (src/lib/sci/zooplankton.ts: massOf, analyse, netVolume).
// Run: node scripts/blog-figures/daphnia-magna-length-weight-equations-biomass-linear-vs-power-law.mjs
import fs from 'node:fs';
import { massOf, analyse, netVolume } from '../../src/lib/sci/zooplankton.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/daphnia-magna-length-weight-equations-biomass-linear-vs-power-law.md', import.meta.url);

// Equations printed in Ku et al. (2022), Sustainability 14(15): 9216, doi:10.3390/su14159216 (CC BY 4.0).
// Three earlier published equations (W in µg): eq1 W = 1.89e-6 L^2.25 (L in µm), eq2 W = 4.88e-5 L^1.80 (L in µm),
// eq3 ln W = 1.603 + 2.84 ln L (L in mm). The paper's own best fit: dry weight (mg) = 0.055 L - 0.052 (L in mm), R2 0.904, n = 90, L 0.796 to 2.791 mm.
const eq1 = (mm) => massOf(mm * 1000, 1.89e-6, 2.25, 'power');
const eq2 = (mm) => massOf(mm * 1000, 4.88e-5, 1.80, 'power');
const eq3 = (mm) => massOf(mm, 1.603, 2.84, 'ln');
const lin = (mm) => 1000 * (0.055 * mm - 0.052); // mg to µg
const mm = Array.from({ length: 41 }, (_, i) => 0.8 + i * 0.05);
const at = (L) => ({ L, eq1: eq1(L), eq2: eq2(L), eq3: eq3(L), lin: lin(L) });
const pts = [0.796, 1.0, 1.5, 1.866, 2.0, 2.791].map(at);
const zero = 0.052 / 0.055; // length where the linear fit crosses zero (mm)
// Example net tow (our assumption): a 0.3 m net hauled 5 m at 100 % efficiency; 40 Daphnia counted in the whole sample; lengths measured
// on 8 animals (mm). Biomass by each equation. 'power' form in µm; here we pass µm lengths to eq1 and eq2, mm to eq3, and use the linear
// fit on mm via a = -52, b = 55 on the power form with b = 1 (W = a + ... is not a power law), so it is computed by hand.
const V = netVolume(0.3, 5, 1);
const Ls = [1.2, 1.5, 1.7, 1.9, 2.0, 2.2, 2.4, 1.0];
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const dens = 40 / V;
const tow = (f) => ({ meanMass: mean(Ls.map(f)), biomass: dens * mean(Ls.map(f)) });
const a1 = analyse([{ taxon: 'Daphnia', count: 40, a: 1.89e-6, b: 2.25 }], Ls.map((L) => ({ taxon: 'Daphnia', length: L * 1000 })), V, 1, 'power');
const a3 = analyse([{ taxon: 'Daphnia', count: 40, a: 1.603, b: 2.84 }], Ls.map((L) => ({ taxon: 'Daphnia', length: L })), V, 1, 'ln');
const r1 = (v) => +v.toFixed(1);
console.log(JSON.stringify({ pts: pts.map((p) => ({ L: p.L, eq1: r1(p.eq1), eq2: r1(p.eq2), eq3: r1(p.eq3), lin: r1(p.lin) })), zero: +zero.toFixed(3),
  V: +V.toFixed(4), dens: +dens.toFixed(1), meanL: +mean(Ls).toFixed(3), tow: { eq1: r1(a1.totalBiomass), eq3: r1(a3.totalBiomass), eq2: r1(tow(eq2).biomass), lin: r1(tow(lin).biomass),
  meanMass: [a1.rows[0].meanMass, a3.rows[0].meanMass, tow(eq2).meanMass, tow(lin).meanMass].map(r1), massAtMean: [a1.rows[0].massAtMeanLength, a3.rows[0].massAtMeanLength].map(r1) },
  ratio: [1.0, 1.866, 2.791].map((L) => +(lin(L) / eq3(L)).toFixed(2)) }));

const fig1 = chart({
  title: 'Daphnia magna: dry weight from body length', xLabel: 'Body length (mm)', yLabel: 'Dry weight (µg)',
  series: [
    { name: 'Eq. 1 (power)', kind: 'line', x: mm, y: mm.map((L) => r1(eq1(L))) },
    { name: 'Eq. 2 (power)', kind: 'line', x: mm, y: mm.map((L) => r1(eq2(L))) },
    { name: 'Eq. 3 (log)', kind: 'line', x: mm, y: mm.map((L) => r1(eq3(L))), colour: 'var(--ink)' },
    { name: 'Paper: linear fit', kind: 'line', x: mm, y: mm.map((L) => r1(lin(L))), colour: 'var(--muted)', dash: '5 3' },
  ],
  xDomain: [0.8, 2.8], yDomain: [-20, 160], hlines: [{ y: 0, text: '' }],
  desc: 'Dry weight in micrograms against body length from 0.8 to 2.8 millimetres for three published equations and the linear fit of the 2022 paper. The linear fit is negative below about 0.95 millimetres and climbs fastest at the large end.', height: 300,
});
const fig2 = chart({
  title: 'Linear fit divided by the log equation', xLabel: 'Body length (mm)', yLabel: 'Ratio of weights',
  series: [{ name: '', noLegend: true, kind: 'line', x: mm.filter((L) => L >= 1), y: mm.filter((L) => L >= 1).map((L) => +(lin(L) / eq3(L)).toFixed(3)) }],
  xDomain: [1, 2.8], yDomain: [0, 3], hlines: [{ y: 1, text: 'same weight' }],
  desc: 'Ratio of the weight from the linear fit to the weight from the logarithmic equation, for lengths from 1 to 2.8 millimetres. At 1.0 mm the linear fit gives 0.6 of the weight of the log equation, at 1.87 mm 1.7 times, and at 2.8 mm 1.1 times.', height: 240,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'curves', figure(fig1, 'Figure 1. Dry weight against body length from the three equations the paper reviews and its own linear fit (our recomputation with the Zooplankton biomass tool\'s equation forms). The dashed line dips below zero for the smallest animals.'));
  md = inject(md, 'ratio', figure(fig2, 'Figure 2. How many times heavier the linear fit says an animal is than the logarithmic equation does, by body length.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
