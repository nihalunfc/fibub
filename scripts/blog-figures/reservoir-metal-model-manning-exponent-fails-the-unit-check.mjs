// Figures for src/blog/discoveries/reservoir-metal-model-manning-exponent-fails-the-unit-check.md
// Made with the maths of the Unit-safe formula sheet (src/lib/sci/unit-safe-formula-sheet.ts: solve(), which
// reads the units, checks the dimensions of both sides and solves for any one variable).
// Run: node scripts/blog-figures/reservoir-metal-model-manning-exponent-fails-the-unit-check.mjs
import fs from 'node:fs';
import { solve } from '../../src/lib/sci/unit-safe-formula-sheet.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/reservoir-metal-model-manning-exponent-fails-the-unit-check.md', import.meta.url);

// Every input is printed in Gede Adi et al. (2020), E3S Web of Conferences 148: 07009 (CC BY 4.0).
const AREA = [7562765, 4636079, 1579893, 6643936, 5801860, 4997683, 4810759, 3752429, 4635497];  // Table 1, m2
const VOL = [75627650, 46360790, 15798930, 66439360, 58018600, 49976830, 48107590, 37524290, 46354970]; // Table 1, m3
const N = '0.04', S = '0.0001';            // Table 1, every segment
const QDAY = '5356800';                     // Table 3, m3/day
const LOADS = [['Cd', '0.01185', 63.478], ['Pb', '0.1169', 626.202], ['Cr', '0.00832', 44.568]];  // Table 3
const WSET = '0.1';                         // settling velocity, m/day

const PRINTED = 'Q = (1/n) * A^(5/3) * B^(2/3) * S^(1/2)';
const CORRECT = 'Q = (1/n) * A^(5/3) * B^(-2/3) * S^(1/2)';
const val = (f, vars, t) => { const r = solve(f, vars, t); if (!r.ok) throw new Error(r.message); return r.value; };
const mn = (f, B, nUnit) => val(f, { Q: { value: '', unit: 'm^3/s' }, n: { value: N, unit: nUnit }, A: { value: String(10 * B), unit: 'm^2' }, B: { value: String(B), unit: 'm' }, S: { value: S, unit: '1' } }, 'Q');

const Bs = Array.from({ length: 61 }, (_, i) => 10 ** (1 + i * (3.4 - 1) / 60));   // 10 m to 2512 m wide
const Qp = Bs.map((B) => mn(PRINTED, B, 'm*s'));
const Qc = Bs.map((B) => mn(CORRECT, B, 's/m^(1/3)'));
const QSTATED = val('Q = V / t', { Q: { value: '', unit: 'm^3/s' }, V: { value: QDAY, unit: 'm^3' }, t: { value: '1', unit: 'day' } }, 'Q');

// Residence time per segment and cumulative down the chain.
const tSeg = VOL.map((v) => val('t = V / Q', { t: { value: '', unit: 'day' }, V: { value: String(v), unit: 'm^3' }, Q: { value: QDAY, unit: 'm^3/day' } }, 't'));
const tCum = tSeg.reduce((a, v) => [...a, (a.at(-1) ?? 0) + v], []);
const tSettle = val('t = h / w', { t: { value: '', unit: 'day' }, h: { value: '10', unit: 'm' }, w: { value: WSET, unit: 'm/day' } }, 't');

// Velocity: what Manning says with the printed slope, and what the stated discharge needs.
const slopes = Array.from({ length: 61 }, (_, i) => 10 ** (-10 + i * 6 / 60));
const vMan = slopes.map((s) => val('v = (1/n) * R^(2/3) * S^(1/2)', { v: { value: '', unit: 'm/s' }, n: { value: N, unit: 's/m^(1/3)' }, R: { value: '10', unit: 'm' }, S: { value: String(s), unit: '1' } }, 'v'));
const vNeed = (B) => val('v = Q / A', { v: { value: '', unit: 'm/s' }, Q: { value: QDAY, unit: 'm^3/day' }, A: { value: String(10 * B), unit: 'm^2' } }, 'v');

let md = fs.readFileSync(ART, 'utf8');

md = inject(md, 'manning', figure(chart({
  title: 'Discharge from the two exponent sets, at 10 m depth', xLabel: 'Channel width B (m, log scale)', yLabel: 'Discharge Q (m³/s, log scale)',
  series: [
    { name: 'As printed, B to the +2/3', kind: 'line', x: Bs.map(Math.log10), y: Qp.map((q) => Math.log10(q)) },
    { name: 'Hydraulic radius form, B to the −2/3', kind: 'line', x: Bs.map(Math.log10), y: Qc.map((q) => Math.log10(q)) },
  ],
  xDomain: [1, 3.4], yDomain: [1, 11],
  xTicks: [1, 1.5, 2, 2.5, 3], xFmt: (t) => String(Math.round(10 ** t)),
  yTicks: [2, 4, 6, 8, 10], yFmt: (t) => `10${['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'][t]}`,
  hlines: [{ y: Math.log10(QSTATED), text: `the paper’s own inflow, ${QSTATED.toFixed(1)} m³/s` }],
  desc: 'Discharge against channel width on log axes for the printed exponent set and for the hydraulic-radius form, with the inflow the paper states marked. The two curves separate by four orders of magnitude at a width of a few hundred metres.', height: 290,
}), `Both curves use the paper's own n = 0.04 and slope 0.0001 at a 10 m depth, with n given the unit each exponent set demands. The printed form rises with width, the correct one falls, and at a width of 756 m they differ by a factor of ${(mn(PRINTED, 756, 'm*s') / mn(CORRECT, 756, 's/m^(1/3)')).toFixed(0)}.`));

md = inject(md, 'slope', figure(chart({
  title: 'What slope the stated discharge needs', xLabel: 'Water-surface slope S (log scale)', yLabel: 'Mean velocity (m/s, log scale)',
  series: [{ name: '', noLegend: true, kind: 'line', x: slopes.map(Math.log10), y: vMan.map((v) => Math.log10(v)) }],
  xDomain: [-10, -4], yDomain: [-4, 0.5],
  xTicks: [-10, -9, -8, -7, -6, -5, -4], xFmt: (t) => `10${'⁻'}${String(-t).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join('')}`,
  yTicks: [-4, -3, -2, -1, 0], yFmt: (t) => (t === 0 ? '1' : `10${'⁻'}${'⁰¹²³⁴⁵⁶⁷⁸⁹'[-t]}`),
  hlines: [{ y: Math.log10(vNeed(756)), text: `needed at 756 m wide, ${vNeed(756).toFixed(4)} m/s` }],
  vlines: [{ x: -4, text: 'the printed slope', left: true }, { x: Math.log10(4.9949e-9), text: 'implied slope', dy: 16 }],
  desc: 'Manning mean velocity against water-surface slope on log axes, at the paper hydraulic radius of 10 m and n of 0.04, with the velocity the stated inflow requires through a 756 m wide section marked. The printed slope sits four and a half decades to the right of the crossing point.', height: 290,
}), `Manning's velocity at a 10 m hydraulic radius and n = 0.04, against slope. The stated inflow through a section 756 m wide and 10 m deep needs ${vNeed(756).toFixed(4)} m/s, which the equation delivers at a slope of 5.0 × 10⁻⁹, not the 10⁻⁴ printed in Table 1.`));

md = inject(md, 'times', figure(chart({
  title: 'Time in the reservoir against the settling timescale', xLabel: 'Segment, inflow to outflow', yLabel: 'Days',
  series: [
    { name: 'Time in this segment', kind: 'dots', x: tSeg.map((_, i) => i + 1), y: tSeg.map((v) => +v.toFixed(2)), size: 3.6 },
    { name: 'Time since the inflow', kind: 'line', x: tCum.map((_, i) => i + 1), y: tCum.map((v) => +v.toFixed(2)) },
  ],
  xDomain: [1, 9], yDomain: [0, 110], xTicks: [1, 2, 3, 4, 5, 6, 7, 8, 9],
  hlines: [{ y: tSettle, text: `one settling time, ${tSettle.toFixed(0)} days` }],
  desc: 'Per-segment residence time and the running total down the nine segments, against the time a particle needs to fall 10 m at the stated settling velocity. No single segment reaches a tenth of the settling time and the whole chain reaches five sixths of it.', height: 285,
}), `Each segment's own residence time (volume over the stated inflow) and the running total, against the ${tSettle.toFixed(0)} days a particle needs to fall through 10 m at the paper's settling velocity. The longest single segment is ${Math.max(...tSeg).toFixed(2)} days; the whole reservoir is ${tCum.at(-1).toFixed(2)} days.`));

fs.writeFileSync(ART, md);

// Everything quoted in the article.
console.log('printed form with n as a plain number:', solve(PRINTED, { Q: { value: '', unit: 'm^3/s' }, n: { value: N, unit: '1' }, A: { value: '7560', unit: 'm^2' }, B: { value: '756', unit: 'm' }, S: { value: S, unit: '1' } }, 'Q').message);
console.log('printed form, n in m*s, A = 7560 m2, B = 756 m:', mn(PRINTED, 756, 'm*s').toExponential(6), 'm3/s');
console.log('correct form, n in s/m^(1/3):', mn(CORRECT, 756, 's/m^(1/3)').toFixed(3), 'm3/s; ratio', (mn(PRINTED, 756, 'm*s') / mn(CORRECT, 756, 's/m^(1/3)')).toFixed(1), '= 756^(4/3) =', (756 ** (4 / 3)).toFixed(1));
console.log('stated inflow', QSTATED.toFixed(4), 'm3/s');
for (const [m, c, printed] of LOADS) {
  const w = val('W = c * Q', { W: { value: '', unit: 'kg/day' }, c: { value: c, unit: 'g/m^3' }, Q: { value: QDAY, unit: 'm^3/day' } }, 'W');
  console.log(` load ${m}: tool ${w.toFixed(3)} kg/day, paper ${printed} (gap ${(w - printed).toFixed(3)})`);
}
console.log('volume/area per segment:', VOL.map((v, i) => (v / AREA[i]).toFixed(6)).join(' '));
console.log('total volume', VOL.reduce((a, b) => a + b, 0), 'residence time', tCum.at(-1).toFixed(3), 'days');
console.log('segment residence times', tSeg.map((v) => v.toFixed(2)).join(' '));
console.log('velocity needed at 756 m wide', vNeed(756).toFixed(7), 'm/s; Manning velocity at the printed slope',
  val('v = (1/n) * R^(2/3) * S^(1/2)', { v: { value: '', unit: 'm/s' }, n: { value: N, unit: 's/m^(1/3)' }, R: { value: '10', unit: 'm' }, S: { value: S, unit: '1' } }, 'v').toFixed(6));
console.log('implied slope', solve('v = (1/n) * R^(2/3) * S^(1/2)', { v: { value: String(vNeed(756)), unit: 'm/s' }, n: { value: N, unit: 's/m^(1/3)' }, R: { value: '10', unit: 'm' }, S: { value: '', unit: '1' } }, 'S').value.toExponential(4));
console.log('width that carries the inflow at the Manning velocity:', (QSTATED / 1.160397 / 10).toFixed(3), 'm -> segment 1 would be',
  (AREA[0] / (QSTATED / 1.160397 / 10) / 1000).toFixed(0), 'km long');
for (const D of [0.1, 1, 2.5]) console.log(` Peclet over a 1111 m segment at D = ${D} m2/s:`,
  val('Pe = v * L / D', { Pe: { value: '', unit: '1' }, v: { value: String(vNeed(756)), unit: 'm/s' }, L: { value: '1111', unit: 'm' }, D: { value: String(D), unit: 'm^2/s' } }, 'Pe').toFixed(2));
console.log('settling time', tSettle.toFixed(1), 'days; sediment infill per year',
  (100 * val('f = R * T / V', { f: { value: '', unit: '1' }, R: { value: '4200000', unit: 'm^3/year' }, T: { value: '1', unit: 'year' }, V: { value: String(VOL.reduce((a, b) => a + b, 0)), unit: 'm^3' } }, 'f')).toFixed(4), '%');
