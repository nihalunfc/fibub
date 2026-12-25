// Figures for src/blog/discoveries/reverse-l-system-design-radii-check-two-numbers-do-not.md, made with the maths of
// the L-systems tool (src/lib/sci/l-systems.ts: parseRules, expand, interpret, predictLengths, dimensionEstimate).
// Run: node scripts/blog-figures/reverse-l-system-design-radii-check-two-numbers-do-not.mjs
import fs from 'node:fs';
import { parseRules, expand, predictLengths, dimensionEstimate } from '../../src/lib/sci/l-systems.ts';
import { chart, figure, inject, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/reverse-l-system-design-radii-check-two-numbers-do-not.md', import.meta.url);
const out = {};

// --- the inverse-design equation r = n^(-1/D), and the forward one D = ln n / ln(1/r) ---
const rOf = (n, D) => Math.pow(n, -1 / D);
const DOf = (n, r) => Math.log(n) / Math.log(1 / r);
out.radii = { binary15: rOf(2, 1.5), ternary15: rOf(3, 1.5), quaternary15: rOf(4, 1.5), quaternary18: rOf(4, 1.8) };
out.printed = { binary: 0.63, ternary: 0.4808, quaternarySection3: 0.3969, quaternarySection5: 0.4629 };
out.whatIs0p4629 = { D: DOf(4, 0.4629), exact18: rOf(4, 1.8) };
out.sensitivity = { base: DOf(3, 0.5), up2pc: DOf(3, 0.51), down2pc: DOf(3, 0.49), printed: 1.543 };
let lo = 0.3, hi = 0.6; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; DOf(3, m) < 1.543 ? (lo = m) : (hi = m); }
out.sensitivity.rFor1543 = (lo + hi) / 2;
out.sensitivity.changeFor1543pc = ((lo + hi) / 2 / 0.5 - 1) * 100;
// the standard fractals the paper lists, as closed forms
out.standard = {
  cantor: Math.log(2) / Math.log(3), koch: Math.log(4) / Math.log(3), sierpinskiTriangle: Math.log(3) / Math.log(2),
  sierpinskiCarpet: Math.log(8) / Math.log(3), mengerSponge: Math.log(20) / Math.log(3),
};

// --- element counts of the branching template, from the tool's own rewriting ---
const { rules: BR, error: brErr } = parseRules('F -> F[-F][+F]');
if (brErr) throw new Error(brErr);
out.branch = {
  stringLengths: predictLengths('F', BR, 5),
  fCounts: [0, 1, 2, 3, 4].map((d) => (expand('F', BR, d, 1).s.match(/F/g) || []).length),
  cumulative: [0, 1, 2, 3, 4].map((d) => (3 ** (d + 1) - 1) / 2),
};

// --- Figure 1: the design curve D(r) for two, three and four branches ---
const rs = Array.from({ length: 120 }, (_, i) => 0.3 + (i * 0.45) / 119);
const fig1 = chart({
  title: 'Dimension against scaling ratio, D = ln n / ln(1/r)',
  xLabel: 'scaling ratio r', yLabel: 'similarity dimension D',
  series: [2, 3, 4].map((n) => ({ name: `${n} branches`, kind: 'line', x: rs, y: rs.map((r) => +DOf(n, r).toFixed(4)) })),
  xDomain: [0.3, 0.75], yDomain: [0.5, 2.6],
  hlines: [{ y: 1.5, text: 'target D = 1.5' }, { y: 1.8, text: 'D = 1.8' }],
  vlines: [
    { x: +rOf(4, 1.5).toFixed(4), text: '0.3969', left: true },
    { x: +rOf(3, 1.5).toFixed(4), text: '0.4808' },
    { x: 0.4629, text: '0.4629', left: true, dy: 16 },
    { x: +rOf(2, 1.5).toFixed(4), text: '0.6300' },
  ],
  desc: `The inverse-design curve for two, three and four branches. The paper's radii 0.6300, 0.4808 and 0.3969 meet the target dimension 1.5; the 0.4629 printed later for four branches meets 1.800 instead.`,
  height: 310,
});

// --- Figure 2: the tool's measured dimension against depth, for four classical systems ---
const SYS = [
  { name: 'Cantor set (ln2/ln3)', short: 'Cantor', axiom: 'F', rules: 'F -> FfF\nf -> fff', angle: 0, draw: 'F', skip: 'f', exact: Math.log(2) / Math.log(3) },
  { name: 'Koch curve (ln4/ln3)', short: 'Koch', axiom: 'F', rules: 'F -> F+F--F+F', angle: 60, draw: 'F', skip: '', exact: Math.log(4) / Math.log(3) },
  { name: 'Sierpinski arrowhead (ln3/ln2)', short: 'arrowhead', axiom: 'A', rules: 'A -> B-A-B\nB -> A+B+A', angle: 60, draw: 'AB', skip: '', exact: Math.log(3) / Math.log(2) },
  { name: 'Quadratic Koch island (3/2)', short: 'Koch island', axiom: 'F+F+F+F', rules: 'F -> F+F-F-FF+F+F-F', angle: 90, draw: 'F', skip: '', exact: 1.5 },
];
const depths = [2, 3, 4, 5];
out.measured = {};
const series2 = [];
for (const s of SYS) {
  const { rules, error } = parseRules(s.rules);
  if (error) throw new Error(s.name + ': ' + error);
  const y = depths.map((n) => { const d = dimensionEstimate(s.axiom, rules, n, s.angle, 0, s.draw, s.skip); return d ? +d.D.toFixed(5) : null; });
  out.measured[s.name] = { exact: s.exact, estimates: y, relErrPct: y.map((v) => (v == null ? null : +(((v - s.exact) / s.exact) * 100).toFixed(4))) };
  const col = COLOURS[series2.length / 2 % COLOURS.length];
  series2.push({ name: s.short, kind: 'dots', x: depths, y, size: 3.4, colour: col });
  series2.push({ name: '', noLegend: true, kind: 'line', x: [2, 5], y: [+s.exact.toFixed(5), +s.exact.toFixed(5)], dash: '4 4', colour: col });
}
const fig2 = chart({
  title: 'What the tool measures, against the exact dimension',
  xLabel: 'rewriting steps', yLabel: 'dimension',
  series: series2,
  xDomain: [1.8, 5.2], yDomain: [0.5, 1.75], xTicks: [2, 3, 4, 5],
  desc: 'The dimension the L-systems tool measures from the drawing at each rewriting depth, against the closed-form value (dashed). Two steps is 3 to 5 per cent out; five steps is within a hundredth of a per cent.',
  height: 300,
});

console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'design', figure(fig1, 'Figure 1. The design equation the paper inverts, drawn for two, three and four branches. Three of its four published radii land on the target dimension 1.5; the fourth, 0.4629, lands on 1.800. Our computation from the paper\'s own formula.'));
  md = inject(md, 'measured', figure(fig2, 'Figure 2. The L-systems tool\'s own dimension estimate for four classical systems at two to five rewriting steps, with the exact values dashed. The estimate is a measurement from a finite drawing, so it approaches the formula from below rather than matching it.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
