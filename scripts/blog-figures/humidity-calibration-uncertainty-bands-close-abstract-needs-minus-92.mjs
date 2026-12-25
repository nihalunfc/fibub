// Figures for src/blog/discoveries/humidity-calibration-uncertainty-bands-close-abstract-needs-minus-92.md,
// made with the maths of the Scientific notation formatter (src/lib/sci/scinote.ts: parseLine, roundUnc, format,
// typedSig, splitPrefix) and src/lib/sci/decimal.ts (exact digit-by-digit rounding).
// Run: node scripts/blog-figures/humidity-calibration-uncertainty-bands-close-abstract-needs-minus-92.mjs
import fs from 'node:fs';
import { parseLine, roundUnc, format, typedSig, splitPrefix } from '../../src/lib/sci/scinote.ts';
import { fixed, toNumber } from '../../src/lib/sci/decimal.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/humidity-calibration-uncertainty-bands-close-abstract-needs-minus-92.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs, all read from the paper: Furtado, Zenebe, Subas, Schwinghammer and Giri (2025),
// EPJ Web of Conferences 323: 07003, doi:10.1051/epjconf/202532307003 (CC BY 4.0).
// Table 4's rows, exactly as printed, with each band's temperature interval in degrees Celsius.
const TABLE4 = [
  { method: 'Primary', lo: -90, hi: -80, printed: ['0.40', '0.20'], legend: 1 },
  { method: 'Primary', lo: -80, hi: -60, printed: ['0.20', '0.05'], legend: 2 },
  { method: 'Primary', lo: -60, hi: -20, printed: ['0.050'] },
  { method: 'Primary', lo: -20, hi: 70, printed: ['0.030'] },
  { method: 'Primary', lo: 70, hi: 90, printed: ['0.040'] },
  { method: 'Primary', lo: 90, hi: 95, printed: ['0.045'] },
  { method: 'Comparison', lo: -90, hi: -75, printed: ['0.50', '0.20'], legend: 3 },
  { method: 'Comparison', lo: -75, hi: -60, printed: ['0.20', '0.07'], legend: 4 },
  { method: 'Comparison', lo: -60, hi: -20, printed: ['0.070'] },
  { method: 'Comparison', lo: -20, hi: 60, printed: ['0.050'] },
  { method: 'Comparison', lo: 60, hi: 95, printed: ['0.070'] },
];
// Table 4's four legend formulas, as printed: a constant in kelvin plus |t + offset| times a slope.
const LEGEND = {
  1: { base: 0.2, off: 80, slope: 0.02 },
  2: { base: 0.05, off: 60, slope: 0.0075 },
  3: { base: 0.2, off: 75, slope: 0.02 },
  4: { base: 0.07, off: 60, slope: 0.0087 },
};
const leg = (n, t) => LEGEND[n].base + Math.abs(t + LEGEND[n].off) * LEGEND[n].slope;
// The abstract's and Conclusion's quoted ranges.
const ABSTRACT = { primary: ['0.4 K', '45 mK'], comparison: ['0.54 K', '70 mK'] };

// ---------------------------------------------------------------------------
// 1. The band formulas against the cells they are supposed to join.
const closures = [
  { name: 'legend 1 at the lower limit', t: -90, n: 1, cell: 0.40 },
  { name: 'legend 1 at the band edge', t: -80, n: 1, cell: 0.20 },
  { name: 'legend 2 at the band edge', t: -80, n: 2, cell: 0.20 },
  { name: 'legend 2 at the upper limit', t: -60, n: 2, cell: 0.05 },
  { name: 'legend 3 at the lower limit', t: -90, n: 3, cell: 0.50 },
  { name: 'legend 3 at the band edge', t: -75, n: 3, cell: 0.20 },
  { name: 'legend 4 at the band edge', t: -75, n: 4, cell: 0.20 },
  { name: 'legend 4 at the upper limit', t: -60, n: 4, cell: 0.07 },
].map((c) => ({ ...c, got: leg(c.n, c.t), mK: (leg(c.n, c.t) - c.cell) * 1000 }));

// The slope legend 4 would need for the band to join: (0.20 - 0.07) / 15 = 13/1500 exactly.
const exact4 = (0.20 - 0.07) / 15;
const slopeSigs = [2, 3, 4, 5].map((n) => {
  const s = Number(exact4.toPrecision(n));
  return { n, slope: s, mK: (0.07 + 15 * s - 0.20) * 1000 };
});

// The frost point the abstract's 0.54 K implies, from legend 3 read backwards.
const tFor054 = -LEGEND[3].off - (0.54 - LEGEND[3].base) / LEGEND[3].slope;
const at90 = leg(3, -90);

// ---------------------------------------------------------------------------
// 2. Every printed cell through the tool's two rounding rules.
const cells = [...new Set(TABLE4.flatMap((r) => r.printed))].sort((a, b) => Number(a) - Number(b));
const rounded = TABLE4.flatMap((r) => r.printed).map((text, i) => {
  const p = parseLine(text);
  const pdg = roundUnc(p.v, 'pdg'), two = roundUnc(p.v, 'two'), one = roundUnc(p.v, 'one');
  return {
    i: i + 1, text, value: toNumber(p.v), typed: typedSig(p.v),
    pdg: fixed(pdg.u, Math.max(0, -pdg.u.e)), pdgN: pdg.n, pdgVal: toNumber(pdg.u),
    two: fixed(two.u, Math.max(0, -two.u.e)), one: fixed(one.u, Math.max(0, -one.u.e)), oneVal: toNumber(one.u),
  };
});
const pdgAgrees = rounded.filter((r) => r.pdgN === r.typed).length;
const moved = rounded.filter((r) => Math.abs(r.pdgVal - r.value) > 1e-12);

// 3. The abstract's mixed units, read by the tool's SI-prefix reader.
const mk = parseLine('45 mK'), mk70 = parseLine('70 mK');
const mkK = toNumber(mk.v) * 10 ** splitPrefix('mK')[0];
const mk70K = toNumber(mk70.v) * 10 ** splitPrefix('mK')[0];

// 4. What the tool writes for a value quoted with each of these uncertainties.
const demo = (line, rule, unit) => format(parseLine(line), { notation: 'plain', sig: 4, rule, unit });
const demos = [
  ['-70.000 ± 0.2005 K', 'two'],
  ['-70.000 ± 0.2005 K', 'pdg'],
  ['92.5 ± 0.045 K', 'two'],
  ['92.5 ± 0.045 K', 'pdg'],
  ['50.0 ± 0.39 %rh', 'two'],
].map(([line, rule]) => ({ line, rule, out: demo(line, rule, '') }));
const siDemo = format(parseLine('0.045 K'), { notation: 'si', sig: 2, rule: 'two', unit: 'K' });

// ---------------------------------------------------------------------------
// Figure 1: the two methods' expanded uncertainty across the whole stated range.
const curve = (method) => {
  const rows = TABLE4.filter((r) => r.method === method);
  const xs = [], ys = [];
  for (const r of rows) {
    const n = 40;
    for (let k = 0; k <= n; k++) {
      const t = r.lo + ((r.hi - r.lo) * k) / n;
      xs.push(t);
      ys.push(r.legend ? leg(r.legend, t) : Number(r.printed[0]));
    }
  }
  return { xs, ys };
};
const prim = curve('Primary'), comp = curve('Comparison');
const fig1 = chart({
  title: 'Expanded uncertainty (k = 2) across the stated range',
  xLabel: 'Frost or dew point temperature (°C)', yLabel: 'Expanded uncertainty (K)',
  series: [
    { name: 'Primary method', kind: 'line', x: prim.xs, y: prim.ys },
    { name: 'Comparison method', kind: 'line', x: comp.xs, y: comp.ys },
    { name: '', noLegend: true, kind: 'dots', x: [tFor054], y: [0.54], size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [-95, 95], yDomain: [0, 0.6],
  vlines: [{ x: -90, text: 'stated lower limit', dy: 0 }],
  hlines: [{ y: 0.54, text: 'the abstract’s 0.54 K' }],
  desc: `The paper's own band formulas and constant cells, drawn across its whole stated range. The comparison method reaches 0.50 K at the stated lower limit of -90 °C; the abstract's 0.54 K sits above both curves and is only reached at ${tFor054.toFixed(0)} °C.`,
  height: 300,
});

// Figure 2: the band join that does not close, and what precision would close it.
const ZOOM = Array.from({ length: 121 }, (_, i) => -78 + i * 0.05);
const fig2 = chart({
  title: 'The one band join that does not close',
  xLabel: 'Frost point temperature (°C)', yLabel: 'Expanded uncertainty (mK)',
  series: [
    { name: 'legend 3', kind: 'line', x: ZOOM.filter((t) => t <= -75), y: ZOOM.filter((t) => t <= -75).map((t) => leg(3, t) * 1000) },
    { name: 'legend 4 as printed', kind: 'line', x: ZOOM.filter((t) => t >= -75), y: ZOOM.filter((t) => t >= -75).map((t) => leg(4, t) * 1000) },
    { name: 'legend 4 at 13/1500', kind: 'line', x: ZOOM.filter((t) => t >= -75), y: ZOOM.filter((t) => t >= -75).map((t) => (0.07 + Math.abs(t + 60) * exact4) * 1000), colour: 'var(--ink)', dash: '5 4' },
  ],
  xDomain: [-78, -72], yDomain: [185, 215],
  vlines: [{ x: -75, text: 'band edge' }],
  hlines: [{ y: 200, text: 'the cell both bands print, 0.20 K' }],
  desc: 'The join between the comparison method’s two lowest bands, in millikelvin. The printed slope of 0.0087 overshoots the shared 0.20 K cell by 0.5 mK; the slope that closes the join exactly is 13/1500.',
  height: 300,
});

// Figure 3: each printed cell under the three rounding rules the tool offers.
const fig3 = chart({
  title: 'Two rounding rules on the same eleven cells',
  xLabel: 'Table 4 cell, in printed order', yLabel: 'Rounded value ÷ printed value',
  series: [
    { name: 'Particle Data Group rule', kind: 'dots', x: rounded.map((r) => r.i), y: rounded.map((r) => r.pdgVal / r.value), size: 4 },
    { name: 'Always one figure', kind: 'dots', x: rounded.map((r) => r.i), y: rounded.map((r) => r.oneVal / r.value), size: 3, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.5, 15.5], yDomain: [0.9, 1.25],
  hlines: [{ y: 1, text: 'unchanged (the two-figure rule, which the table follows)' }],
  desc: 'Each of Table 4’s fifteen printed values divided into what the Particle Data Group rounding rule and a one-figure rule would print instead. Most cells keep their value; 0.045 K rises by 11 % under both rules, and 0.045 is the only cell the Particle Data Group rule changes.',
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bands', figure(fig1, `Figure 1. The paper's own Table 4, drawn: the two band formulas and the constant cells over the whole stated range, with the abstract's quoted 0.54 K marked. The comparison method's formula reaches 0.54 K only at ${tFor054.toFixed(0)} °C, two degrees below the table's own lower limit.`));
md = inject(md, 'join', figure(fig2, 'Figure 2. The comparison method’s band edge at −75 °C, in millikelvin. Three of the four band formulas meet their neighbour exactly; this one overshoots by 0.5 mK, because its slope is the exact 13/1500 rounded to two significant figures.'));
md = inject(md, 'rules', figure(fig3, 'Figure 3. All fifteen printed cells of Table 4 through the Scientific notation formatter’s rounding rules, as a ratio to the value printed. The table follows the "always two figures" convention; the Particle Data Group rule moves only the 0.045 K cell, and by 11 %.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('--- band closures (mK away from the shared cell)');
for (const c of closures) console.log('  %s: %s K against %s K  (%s mK)', c.name.padEnd(30), c.got.toFixed(6), c.cell.toFixed(3), c.mK.toFixed(4));
console.log('--- legend 4 slope: exact %s ; printed 0.0087', exact4.toFixed(10));
for (const s of slopeSigs) console.log('   %s figures -> %s, join off by %s mK', s.n, s.slope, s.mK.toFixed(4));
console.log('--- abstract 0.54 K from legend 3 needs t = %s °C; at -90 °C the formula gives %s K (ratio %s)', tFor054.toFixed(3), at90.toFixed(3), (0.54 / at90).toFixed(4));
console.log('--- mixed units: 45 mK = %s K, 70 mK = %s K', mkK, mk70K);
console.log('--- printed cells through the rules');
console.log('  cell  typedSig  PDG      two-figure  one-figure');
for (const r of rounded) console.log('  %s   %s         %s    %s       %s', r.text.padEnd(5), r.typed, r.pdg.padEnd(6), r.two.padEnd(6), r.one);
console.log('  PDG agrees with the printed figure count on %s of %s cells; it changes the value of: %s',
  pdgAgrees, rounded.length, moved.map((r) => `${r.text} -> ${r.pdg}`).join(', '));
console.log('--- the tool\'s output');
for (const d of demos) console.log('  %s [%s] -> %s | %s | %s', d.line.padEnd(22), d.rule.padEnd(4), d.out.unicode, d.out.concise, d.out.siunitx);
console.log('  SI mode on 0.045 K ->', siDemo.unicode, '|', siDemo.note);
