// Figures for src/blog/discoveries/high-volume-fly-ash-scc-mix-table-recovers-fly-ash-specific-gravity.md,
// made with the maths of the Concrete mix calculator (src/lib/sci/eng-concrete.ts: mixDesign, targetStrength,
// normCdf), which proportions a mix by the absolute volume method.
// Run: node scripts/blog-figures/high-volume-fly-ash-scc-mix-table-recovers-fly-ash-specific-gravity.mjs
import fs from 'node:fs';
import { mixDesign, targetStrength, normCdf } from '../../src/lib/sci/eng-concrete.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/high-volume-fly-ash-scc-mix-table-recovers-fly-ash-specific-gravity.md', import.meta.url);

// Inputs from the paper: Rohman, Afrianto and Cahyono (2025), Engineering, Technology & Applied Science Research
// 15(6), 30112-30118, doi:10.48084/etasr.13726 (CC BY 4.0). Table III gives 15 trial mixes: free water (kg/m3),
// water/powder ratio, cement, fly ash, fine aggregate, coarse aggregate (kg/m3) and superplasticiser (kg/m3).
// Specific gravities: cement 3.15 (text), fine aggregate 2.54 and coarse aggregate 2.63 with absorptions 3.52 %
// and 2.23 % (Table I). The paper gives NO specific gravity for the fly ash and NO air content.
const SG_C = 3.15, SG_FA = 2.54, SG_CA = 2.63, ABS_FA = 3.52, ABS_CA = 2.23;
const MIX = [
  [150, 0.3, 250, 250, 848, 848, 6.0], [150, 0.4, 188, 188, 910, 910, 4.5], [150, 0.5, 150, 150, 948, 948, 3.6],
  [150, 0.6, 125, 125, 973, 973, 3.0], [150, 0.7, 107, 107, 990, 990, 2.6],
  [175, 0.3, 292, 292, 793, 793, 7.0], [175, 0.4, 219, 219, 866, 866, 5.3], [175, 0.5, 175, 175, 910, 910, 4.2],
  [175, 0.6, 146, 146, 939, 939, 3.5], [175, 0.7, 125, 125, 960, 960, 3.0],
  [200, 0.3, 333, 333, 750, 750, 8.0], [200, 0.4, 250, 250, 823, 823, 6.0], [200, 0.5, 200, 200, 873, 873, 4.8],
  [200, 0.6, 167, 167, 906, 906, 4.0], [200, 0.7, 143, 143, 930, 930, 3.4],
].map(([w, wp, c, fly, fa, ca, sp]) => ({ w, wp, c, fly, fa, ca, sp, powder: c + fly }));

// Volume (m3 per m3) of everything except the fly ash, from the paper's own specific gravities.
const vOther = (r) => r.w / 1000 + r.c / (SG_C * 1000) + r.fa / (SG_FA * 1000) + r.ca / (SG_CA * 1000);
// With no air, the leftover volume is the fly ash's, so its specific gravity follows from one division.
const sgFly = (r) => r.fly / ((1 - vOther(r)) * 1000);

// Least squares for (1/specific gravity, air fraction) from a set of rows: fly/1000 * x + air = 1 - vOther.
function solve(rows) {
  let S11 = 0, S12 = 0, S22 = 0, T1 = 0, T2 = 0;
  for (const r of rows) { const b = 1 - vOther(r), a1 = r.fly / 1000; S11 += a1 * a1; S12 += a1; S22 += 1; T1 += a1 * b; T2 += b; }
  const det = S11 * S22 - S12 * S12, x = (T1 * S22 - T2 * S12) / det, air = (S11 * T2 - S12 * T1) / det;
  const res = rows.map((r) => (r.fly / 1000 * x + air - (1 - vOther(r))) * 1000); // litres per m3
  return { sg: 1 / x, airPct: air * 100, res, worst: Math.max(...res.map(Math.abs)) };
}
const groups = [150, 175, 200].map((w) => ({ w, ...solve(MIX.filter((r) => r.w === w)) }));
const all = solve(MIX);

// The working value: the five 150 kg/m3 mixes with no air.
const SG_FLY = 2.18;
const blend = 2 / (1 / SG_C + 1 / SG_FLY); // 50/50 powder by mass, so volumes add

// Hand the tool the paper's own water, powder and coarse aggregate and let it fill the cubic metre with sand.
const tool = MIX.map((r) => {
  const m = mixDesign({ wc: r.w / r.powder, water: r.w, air: 0, caFrac: 1, caRodded: r.ca, sgC: blend,
    sgCA: SG_CA, sgFA: SG_FA, caM: 0, caA: 0, faM: 0, faA: 0 });
  return { ...r, toolFine: m.fa, diff: m.fa - r.fa, pct: (m.fa / r.fa - 1) * 100, density: m.density,
    volume: r.w / 1000 + r.c / (SG_C * 1000) + r.fly / (SG_FLY * 1000) + r.fa / (SG_FA * 1000) + r.ca / (SG_CA * 1000) };
});

// Figure 1: the fly ash specific gravity each row implies when the volumes must close with no air.
const fig1 = chart({
  title: 'Fly ash specific gravity each mix implies',
  xLabel: 'Water / powder ratio', yLabel: 'Implied specific gravity',
  series: [150, 175, 200].map((w) => ({ name: `${w} kg/m³ water`, kind: 'dots', size: 4,
    x: MIX.filter((r) => r.w === w).map((r) => r.wp), y: MIX.filter((r) => r.w === w).map((r) => sgFly(r)) })),
  xDomain: [0.25, 0.75], yDomain: [1.8, 4.3],
  bands: [{ x0: 0.25, x1: 0.75, text: '' }],
  hlines: [{ y: 2.6, text: 'plausible ceiling for fly ash' }, { y: 1.9, text: 'plausible floor' }],
  desc: 'Specific gravity of the fly ash implied by each of the 15 mixes if the volumes fill one cubic metre with no air. The five mixes at 150 kg of water land near 2.18; the 175 and 200 kg groups climb to 2.95 and 4.10, which no fly ash reaches.',
  height: 285,
});

// Figure 2: the sand the tool's absolute-volume routine asks for, against the sand the table prints.
const fig2 = chart({
  title: 'Sand: absolute volume method against the printed table',
  xLabel: 'Water / powder ratio', yLabel: 'Sand (kg/m³)',
  series: [
    ...[150, 175, 200].map((w) => ({ name: `${w} kg/m³ water`, kind: 'line',
      x: tool.filter((r) => r.w === w).map((r) => r.wp), y: tool.filter((r) => r.w === w).map((r) => +r.toolFine.toFixed(1)) })),
    ...[150, 175, 200].map((w, i) => ({ name: '', noLegend: true, kind: 'dots', size: 3.4, colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i],
      x: MIX.filter((r) => r.w === w).map((r) => r.wp), y: MIX.filter((r) => r.w === w).map((r) => r.fa) })),
  ],
  xDomain: [0.25, 0.75], yDomain: [620, 1020],
  desc: 'Lines: the sand content the absolute volume method needs to fill one cubic metre, from the tool. Dots: the sand content the paper prints. They coincide at 150 kg of water and separate by 38 and up to 99 kg per cubic metre at 175 and 200 kg.',
  height: 285,
});

// Figure 3: the stated masses add to one almost constant number, which is the mechanism.
const fig3 = chart({
  title: 'Every mix adds to the same total mass',
  xLabel: 'Powder content (kg/m³)', yLabel: 'Water + powder + aggregate (kg/m³)',
  series: [150, 175, 200].map((w) => ({ name: `${w} kg/m³ water`, kind: 'dots', size: 4,
    x: MIX.filter((r) => r.w === w).map((r) => r.powder), y: MIX.filter((r) => r.w === w).map((r) => r.w + r.powder + r.fa + r.ca) })),
  xDomain: [180, 700], yDomain: [2335, 2375], hlines: [{ y: 2346, text: '2346 kg/m³' }],
  desc: 'The water, powder and aggregate masses of each mix added up. Thirteen of the fifteen come to exactly 2346 kg per cubic metre, which is what fixes the aggregate split.',
  height: 275,
});

// Oven-dry batching for one mix, and the target-strength card.
const dry = mixDesign({ wc: 200 / 400, water: 200, air: 0, caFrac: 1, caRodded: 873, sgC: blend, sgCA: SG_CA,
  sgFA: SG_FA, caM: 0, caA: ABS_CA, faM: 0, faA: ABS_FA });

console.log(JSON.stringify({
  blendedPowderSG: +blend.toFixed(5),
  perRow: tool.map((r) => ({ w: r.w, wp: r.wp, powder: r.powder, sgFlyImplied: +sgFly(r).toFixed(4),
    paperSand: r.fa, toolSand: +r.toolFine.toFixed(1), diff: +r.diff.toFixed(1), pct: +r.pct.toFixed(2),
    volume: +r.volume.toFixed(5), spPct: +(r.sp / r.powder * 100).toFixed(3), totalMass: r.w + r.powder + r.fa + r.ca })),
  groups: groups.map((g) => ({ water: g.w, sg: +g.sg.toFixed(4), airPct: +g.airPct.toFixed(3), worstResidualLitres: +g.worst.toFixed(3) })),
  allFifteen: { sg: +all.sg.toFixed(4), airPct: +all.airPct.toFixed(3), worstResidualLitres: +all.worst.toFixed(2) },
  ovenDry: { sand: +dry.fa.toFixed(1), stone: +dry.ca.toFixed(1), waterToAdd: +dry.field.water.toFixed(1),
    absorbedFine: +(-dry.faFree).toFixed(1), absorbedCoarse: +(-dry.caFree).toFixed(1) },
  target: [1.34, 1.65, 2.33].map((k) => ({ k, s: +((28 - 21) / k).toFixed(2), fcr: +targetStrength(21, k, (28 - 21) / k).fcr.toFixed(1), belowPct: +(normCdf(-k) * 100).toFixed(2) })),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'sg', figure(fig1, 'Figure 1. The fly ash specific gravity implied by each mix, if its stated masses fill exactly one cubic metre with no air. The five mixes made with 150 kg of water agree on about 2.18; the other ten imply values that rise with the water content and leave the physical range altogether.'));
  md = inject(md, 'sand', figure(fig2, 'Figure 2. The sand content the Concrete mix calculator derives by absolute volume, given the paper\'s own water, powder, coarse aggregate and specific gravities and a fly ash specific gravity of 2.18 (lines), against the sand content the paper prints (dots).'));
  md = inject(md, 'mass', figure(fig3, 'Figure 3. Water plus powder plus both aggregates for every mix. Thirteen of the fifteen come to 2346 kg per cubic metre, and that constant is what sets the aggregate content.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
