// Figures for src/blog/discoveries/groundwater-pollution-index-one-cell-uses-another-seasons-cadmium.md
// Made with the maths of the Outlier test tool (src/lib/sci/outlier-test.ts: grubbs, generalizedEsd,
// iqrFences, modifiedZ) and the Descriptive statistics module for the summaries.
// Run: node scripts/blog-figures/groundwater-pollution-index-one-cell-uses-another-seasons-cadmium.mjs
import fs from 'node:fs';
import { grubbs, generalizedEsd, iqrFences, modifiedZ, grubbsCritical } from '../../src/lib/sci/outlier-test.ts';
import { describe } from '../../src/lib/sci/descriptive-stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/groundwater-pollution-index-one-cell-uses-another-seasons-cadmium.md', import.meta.url);

// Table 2 of Singh and Gupta (2024), E3S Web of Conferences 596: 01005 (CC BY 4.0): mean concentration in mg/L
// at ten sites C1..C10, in the order summer, monsoon, winter.
const M = {
  Cd: [[0.0036, 0.0023, 0.0031], [0.0052, 0.0038, 0.0046], [0.0033, 0.0024, 0.0028], [0.0054, 0.0039, 0.0046], [0.0056, 0.0040, 0.0046], [0.0045, 0.0033, 0.0037], [0.0038, 0.0027, 0.0031], [0.0025, 0.0017, 0.0021], [0.0023, 0.0016, 0.0018], [0.0016, 0.0011, 0.0013]],
  Cu: [[0.0480, 0.0390, 0.0445], [0.0546, 0.0426, 0.0495], [0.0534, 0.0430, 0.0498], [0.0588, 0.0475, 0.0542], [0.0673, 0.0540, 0.0629], [0.0568, 0.0453, 0.0523], [0.0564, 0.0457, 0.0526], [0.0485, 0.0393, 0.0453], [0.0410, 0.0323, 0.0378], [0.0328, 0.0272, 0.0306]],
  Cr: [[0.0522, 0.0416, 0.0468], [0.0514, 0.0424, 0.0475], [0.0479, 0.0393, 0.0443], [0.0577, 0.04694, 0.0531], [0.0658, 0.0536, 0.0608], [0.0539, 0.0420, 0.0498], [0.0409, 0.0336, 0.0378], [0.0426, 0.0341, 0.0393], [0.0361, 0.0292, 0.0335], [0.0319, 0.0256, 0.0294]],
  Fe: [[0.3587, 0.2927, 0.3387], [0.4230, 0.3360, 0.3950], [0.4417, 0.3540, 0.4117], [0.5767, 0.4543, 0.5360], [0.6040, 0.4757, 0.5623], [0.4313, 0.3437, 0.4023], [0.3457, 0.2783, 0.3243], [0.3493, 0.2637, 0.3260], [0.3370, 0.2547, 0.3104], [0.3140, 0.2467, 0.2940]],
  Mn: [[0.1453, 0.1173, 0.1333], [0.1453, 0.1173, 0.1337], [0.1417, 0.1153, 0.1310], [0.1487, 0.1203, 0.1370], [0.1583, 0.1250, 0.1447], [0.1373, 0.1117, 0.1270], [0.1270, 0.1030, 0.1170], [0.1217, 0.0980, 0.1117], [0.1220, 0.0977, 0.1113], [0.1160, 0.0930, 0.1060]],
  Zn: [[3.2290, 2.5293, 2.9673], [3.6063, 2.7640, 3.3007], [4.3733, 3.3510, 4.0127], [5.2930, 4.0313, 4.8053], [5.9077, 4.4780, 5.3450], [4.7537, 3.6543, 4.3620], [2.5747, 2.0393, 2.3787], [2.4740, 1.9713, 2.2770], [2.8500, 2.1810, 2.6103], [2.4040, 1.8493, 2.1983]],
  Pb: [[0.0152, 0.0121, 0.0140], [0.0176, 0.0135, 0.0162], [0.0168, 0.0130, 0.0155], [0.0202, 0.0154, 0.0186], [0.0253, 0.0193, 0.0233], [0.0137, 0.0108, 0.0127], [0.0139, 0.0108, 0.0127], [0.0153, 0.0120, 0.0140], [0.0132, 0.0102, 0.0120], [0.0115, 0.0088, 0.0106]],
};
// The "±" column of Table 2, which the paper does not define, in the same site order.
const SPREAD = {
  summer: { Cd: [0.0004, 0.0002, 0.0004, 0.0003, 0.0007, 0.0004, 0.0003, 0.0004, 0.0004, 0.0002], Cu: [0.007, 0.004, 0.006, 0.007, 0.004, 0.008, 0.007, 0.008, 0.004, 0.003], Cr: [0.004, 0.004, 0.006, 0.006, 0.004, 0.004, 0.003, 0.003, 0.004, 0.003], Fe: [0.004, 0.051, 0.006, 0.028, 0.019, 0.048, 0.050, 0.011, 0.010, 0.012], Mn: [0.004, 0.012, 0.011, 0.011, 0.004, 0.008, 0.008, 0.006, 0.004, 0.008], Zn: [0.076, 0.501, 0.223, 0.138, 0.331, 0.341, 0.238, 0.171, 0.112, 0.319], Pb: [0.003, 0.002, 0.001, 0.007, 0.003, 0.001, 0.001, 0.004, 0.002, 0.001] },
  winter: { Cd: [0.0002, 0.0002, 0.0004, 0.0003, 0.0006, 0.0016, 0.0002, 0.0001, 0.0003, 0.0002], Cu: [0.007, 0.004, 0.006, 0.007, 0.004, 0.019, 0.006, 0.008, 0.004, 0.003], Cr: [0.003, 0.003, 0.005, 0.005, 0.003, 0.004, 0.003, 0.002, 0.004, 0.003], Fe: [0.039, 0.046, 0.005, 0.026, 0.016, 0.177, 0.043, 0.009, 0.009, 0.008], Mn: [0.004, 0.010, 0.011, 0.010, 0.004, 0.049, 0.007, 0.006, 0.004, 0.007], Zn: [0.077, 0.446, 0.177, 0.124, 0.281, 1.694, 0.205, 0.143, 0.105, 0.296], Pb: [0.002, 0.002, 0.001, 0.007, 0.003, 0.007, 0.001, 0.003, 0.002, 0.001] },
};
// Table 5 of the same paper: the heavy metal pollution index per site and season.
const HPI = [[125.320, 86.030, 111.0166], [170.133, 126.371, 152.1675], [121.435, 101.151, 106.117], [180.683, 134.401, 158.1452], [198.214, 144.171, 167.4247], [143.412, 106.810, 122.1100], [126.190, 91.413, 107.3229], [98.897, 71.428, 85.3385], [88.141, 63.857, 74.3221], [67.931, 49.214, 58.4417]];
// Permissible limits printed in the paper's text, mg/L (BIS values where the two differ).
const S = { Cd: 0.003, Cu: 1.5, Cr: 0.05, Fe: 0.3, Mn: 0.1, Zn: 5, Pb: 0.01 };
const METALS = Object.keys(S);
const SW = METALS.reduce((s, m) => s + 1 / S[m], 0);
const hpi = (i, k) => (100 * METALS.reduce((s, m) => s + M[m][i][k] / S[m] / S[m], 0)) / SW;

const ours = HPI.map((_, i) => [0, 1, 2].map((k) => hpi(i, k)));
const ratios = ours.flatMap((r, i) => r.map((v, k) => v / HPI[i][k]));
const SEASONS = ['summer', 'monsoon', 'winter'];

const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const siteMax = (season) => Array.from({ length: 10 }, (_, i) => Math.max(...METALS.map((m) => SPREAD[season][m][i] / med(SPREAD[season][m]))));
const relSpread = (season) => METALS.flatMap((m) => { const c = SPREAD[season][m], mm = med(c); return c.map((v, i) => ({ site: i + 1, r: v / mm })); });

let md = fs.readFileSync(ART, 'utf8');

md = inject(md, 'hpi', figure(chart({
  title: 'The pollution index recomputed, all thirty cells', xLabel: 'Index as printed in Table 5', yLabel: 'Index from the paper’s own Table 2',
  series: [
    { name: '', noLegend: true, kind: 'line', x: [40, 210], y: [40, 210], colour: 'var(--muted)', dash: '4 4' },
    { name: 'The other 29 cells', kind: 'dots', x: HPI.flatMap((r, i) => r.filter((_, k) => !(i === 2 && k === 1))), y: ours.flatMap((r, i) => r.filter((_, k) => !(i === 2 && k === 1))).map((v) => +v.toFixed(3)), size: 3.2 },
    { name: 'Site 3, monsoon', kind: 'dots', x: [HPI[2][1]], y: [+ours[2][1].toFixed(3)], size: 5 },
  ],
  xDomain: [40, 210], yDomain: [40, 210],
  desc: 'All thirty published pollution index values against the same index recomputed from the paper own concentration table and its own permissible limits. Twenty-nine sit on the one-to-one line; the site 3 monsoon cell sits nine and a half per cent below it.', height: 285,
}), `The index recomputed from the paper's Table 2 and the limits printed in its own text. Twenty-nine of the thirty cells agree to within ${(100 * Math.max(...ratios.filter((r) => Math.abs(r - 1) < 0.05).map((r) => Math.abs(r - 1)))).toFixed(1)} per cent. The marked cell is ${(100 * (1 - ours[2][1] / HPI[2][1])).toFixed(1)} per cent low.`));

md = inject(md, 'weights', figure(chart({
  title: 'How much each metal moves the index', xLabel: 'Metal', yLabel: 'Index points per mg/L (log scale)',
  series: [{ name: '', noLegend: true, kind: 'dots', x: METALS.map((_, i) => i + 1), y: METALS.map((m) => Math.log10(100 / (S[m] * S[m] * SW))), size: 4.5 }],
  xDomain: [0.5, 7.5], yDomain: [-2.5, 4.8], xTicks: [1, 2, 3, 4, 5, 6, 7], xFmt: (t) => METALS[t - 1] ?? '',
  yTicks: [-2, -1, 0, 1, 2, 3, 4], yFmt: (t) => (t < 0 ? `10${'⁻'}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[-t]}` : `10${['⁰', '¹', '²', '³', '⁴'][t]}`),
  desc: 'Index points added per milligram per litre of each metal, on a log scale. Cadmium is more than two million times larger than zinc, so the seven-metal index is almost entirely cadmium and lead.', height: 280,
}), `With a unit weight inversely proportional to the permissible limit, one milligram per litre of cadmium moves the index by ${(100 / (S.Cd ** 2 * SW)).toFixed(0)} points and the same amount of zinc by ${(100 / (S.Zn ** 2 * SW)).toFixed(4)}. Cadmium carries ${(100 / (S.Cd * SW)).toFixed(2)} per cent of the total weight and lead ${(100 / (S.Pb * SW)).toFixed(2)} per cent.`));

const gstat = (season) => METALS.map((m) => grubbs(SPREAD[season][m], 0.05, 'high').steps[0]);
const GC = grubbsCritical(10, 0.05, 1);
md = inject(md, 'spread', figure(chart({
  title: 'Grubbs statistic for the largest spread in each column', xLabel: 'Metal', yLabel: 'Grubbs G of the column’s largest value',
  series: [
    { name: 'Summer column', kind: 'dots', x: METALS.map((_, i) => i + 1 - 0.1), y: gstat('summer').map((st) => +st.stat.toFixed(3)), size: 3.6 },
    { name: 'Winter column', kind: 'dots', x: METALS.map((_, i) => i + 1 + 0.1), y: gstat('winter').map((st) => +st.stat.toFixed(3)), size: 4.2 },
  ],
  xDomain: [0.5, 7.5], yDomain: [0.9, 3.1], xTicks: [1, 2, 3, 4, 5, 6, 7], xFmt: (t) => METALS[t - 1] ?? '',
  hlines: [{ y: GC, text: `one-sided 5 % critical value, ${GC.toFixed(4)}` }],
  desc: 'The Grubbs statistic for the largest of the ten printed spreads in each metal and season column, against the one-sided five per cent critical value for ten values. Five of the seven winter columns are above the line and all five pick the same site; the two summer columns above it pick two different sites.',
  height: 290,
}), `The tool's Grubbs statistic for the largest value in each of the fourteen spread columns. The five winter columns above the line (${METALS.filter((m, i) => gstat('winter')[i].flagged && gstat('winter')[i].index === 5).join(', ')}) all pick site 6; the two below it, ${METALS.filter((m, i) => !(gstat('winter')[i].flagged && gstat('winter')[i].index === 5)).join(' and ')}, are the columns printed to the coarsest rounding. Two summer columns also clear the line, at ${gstat('summer').map((st, i) => (st.flagged ? `${METALS[i]} (site ${st.index + 1})` : '')).filter(Boolean).join(' and ')} — different sites, which is what ten numbers do.`));

fs.writeFileSync(ART, md);

// Everything quoted in the article.
console.log('sum of unit weights', SW.toFixed(4));
METALS.forEach((m) => console.log(` ${m}: weight share ${(100 / (S[m] * SW)).toFixed(4)} %, index points per mg/L ${(100 / (S[m] * S[m] * SW)).toFixed(4)}`));
console.log('\nrecomputed index against Table 5:');
HPI.forEach((r, i) => console.log(` C${i + 1}: ${ours[i].map((v) => v.toFixed(3)).join(' / ')}  vs  ${r.map((v) => v.toFixed(3)).join(' / ')}  ratios ${ours[i].map((v, k) => (v / r[k]).toFixed(4)).join(' ')}`));
const good = ratios.filter((r) => Math.abs(r - 1) < 0.05);
console.log('29 cells: mean ratio', (good.reduce((a, b) => a + b, 0) / good.length).toFixed(5), 'worst', (100 * Math.max(...good.map((r) => Math.abs(r - 1)))).toFixed(2), '%');
console.log('C3 monsoon: ours', ours[2][1].toFixed(3), 'printed', HPI[2][1], 'gap', (HPI[2][1] - ours[2][1]).toFixed(3), 'index points');
const other = METALS.filter((m) => m !== 'Cd').reduce((s, m) => s + M[m][2][1] / S[m] / S[m], 0);
console.log(' cadmium that makes the printed value exact:', (((HPI[2][1] * SW) / 100 - other) * S.Cd * S.Cd).toFixed(7), 'mg/L');
console.log(' site 3 cadmium as printed: summer', M.Cd[2][0], 'monsoon', M.Cd[2][1], 'winter', M.Cd[2][2]);
console.log(' index with the winter cadmium in the monsoon row:', ((100 * (other + M.Cd[2][2] / S.Cd / S.Cd)) / SW).toFixed(3));

console.log('\nGrubbs on the spread columns; one-sided critical G at n = 10, alpha 0.05 =', grubbsCritical(10, 0.05, 1).toFixed(4), '(two-sided', grubbsCritical(10, 0.05, 2).toFixed(4) + ')');
for (const season of ['summer', 'winter']) {
  console.log(` ${season}:`);
  for (const m of METALS) {
    const c = SPREAD[season][m], st = grubbs(c, 0.05, 'high').steps[0];
    console.log(`  ${m}: largest ${Math.max(...c)} at C${st.index + 1}, G = ${st.stat.toFixed(4)}, p = ${st.p.toExponential(2)}, ${st.flagged ? 'flagged' : 'not flagged'}`);
  }
}
console.log('\nwinter-to-summer spread ratio at site 6, and the median of the other nine:');
for (const m of METALS) { const r = SPREAD.winter[m].map((v, i) => v / SPREAD.summer[m][i]); console.log(`  ${m}: C6 ${r[5].toFixed(2)}, median elsewhere ${med(r.filter((_, i) => i !== 5)).toFixed(2)}`); }
console.log('\nratio of site 6 winter spread to the next largest in its column:');
for (const m of METALS) { const v = [...SPREAD.winter[m]].sort((a, b) => b - a); console.log(`  ${m}: ${v[0]} / ${v[1]} = ${(v[0] / v[1]).toFixed(2)}`); }
console.log('\nis any site an index outlier? (all four methods, each season)');
SEASONS.forEach((s, k) => {
  const col = HPI.map((r) => r[k]), g = grubbs(col, 0.05, 'both'), e = generalizedEsd(col, 3, 0.05), f = iqrFences(col, 1.5), z = modifiedZ(col, 3.5);
  console.log(`  ${s}: Grubbs G = ${g.steps[0].stat.toFixed(4)} (p ${g.steps[0].p.toFixed(3)}), flagged ${g.flagged.length}; ESD flagged ${(e.steps ?? []).filter((x) => x.flagged).length}; IQR fences ${f.lo.toFixed(2)} to ${f.hi.toFixed(2)}, outside ${col.filter((v) => v < f.lo || v > f.hi).length}; modified z flagged ${z.flagged.length}`);
  const d = describe(col);
  console.log(`     mean ${d.mean.toFixed(3)} SD ${d.sd.toFixed(3)} CV ${d.cv.toFixed(1)} % min ${d.min} max ${d.max}`);
});
