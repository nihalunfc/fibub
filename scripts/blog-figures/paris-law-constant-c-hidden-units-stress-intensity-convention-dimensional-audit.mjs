// Figures for src/blog/discoveries/paris-law-constant-c-hidden-units-stress-intensity-convention-dimensional-audit.md,
// made with the maths of the Dimensional analysis checker (src/lib/sci/phdim.ts).
// Run: node scripts/blog-figures/paris-law-constant-c-hidden-units-stress-intensity-convention-dimensional-audit.mjs
import fs from 'node:fs';
import { parseUnit, declarations, check as dimCheck, format, named, scale, add, NONE, same } from '../../src/lib/sci/phdim.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/paris-law-constant-c-hidden-units-stress-intensity-convention-dimensional-audit.md', import.meta.url);

// Inputs from the paper: Fageehi and Alshoaibi (2025), Crystals 15(9): 801, doi:10.3390/cryst15090801 (CC BY 4.0).
// Equation (2) da/dN = C(ΔK_eq)^m; the (C, m) pairs printed in its text; the SIF unit its mesh section quotes.
const ALLOYS = [
  { name: 'Aluminium 7075-T6', C: 5.27e-10, m: 2.947 },
  { name: 'ASTM A514 steel', C: 5e-11, m: 3.5 },
  { name: 'Ti-6Al-4V', C: null, m: 4.1 },
  { name: 'Inconel 718 (aged)', C: 1.0e-12, m: null },
];

// --- What the checker says about the paper's three equations ---
const sifUnit = 'MPa m^(1/2)';
const dK = parseUnit(sifUnit);
const lengthHalf = same(dK, add(parseUnit('MPa'), scale(parseUnit('m'), 0.5)));

// Equation (2) with the exponent left as a symbol.
const d2 = declarations(`dadN = m\nC = 1\ndK = ${sifUnit}\nmExp = 1`).dims;
const eq2 = dimCheck('dadN = C*dK^mExp', d2);

// Equation (2) with each printed exponent put in: what unit must C then carry?
const needC = ALLOYS.filter((a) => a.m !== null).map((a) => {
  const r = dimCheck(`dK^${a.m}`, declarations(`dK = ${sifUnit}`).dims);
  const rhs = r.sides[0].dim;                       // dimensions of ΔK^m
  const want = parseUnit('m');                      // we want da/dN in metres per cycle
  const unit = want.map((v, i) => v - rhs[i]);      // so C must carry the difference
  return { ...a, rhs: format(rhs), cUnit: format(unit), cNamed: named(unit) };
});

// Equation (1): the argument of the arccos must be a pure number.
const d1 = declarations(`KI = ${sifUnit}\nKII = ${sifUnit}`).dims;
const eq1 = dimCheck('(3*KII^2 + KI*sqrt(KI^2 + 8*KII^2))/(KI^2 + 9*KII^2)', d1);

// Equation (3): the equivalent SIF range.
const d3 = declarations(`dKI = ${sifUnit}\ndKII = ${sifUnit}\ndKeq = ${sifUnit}\nth = rad`).dims;
const eq3 = dimCheck('dKeq = 0.5*cos(th/2)*(dKI*(1 + cos(th)) - 3*dKII*sin(th))', d3);

// --- The size of the ambiguity: ΔK in MPa·mm^0.5 is √1000 times the number in MPa·m^0.5 ---
const RATIO = Math.sqrt(1000);
const factor = (m) => RATIO ** m;

// Figure 1: that factor against the exponent.
const ms = Array.from({ length: 121 }, (_, i) => 2 + (i / 120) * 3);
const fig1 = chart({
  title: 'Reading ΔK in MPa·mm⁰·⁵ instead of MPa·m⁰·⁵',
  xLabel: 'Paris exponent m', yLabel: 'How many times faster da/dN comes out',
  series: [{ name: '', noLegend: true, kind: 'line', x: ms, y: ms.map((m) => +Math.log10(factor(m)).toFixed(4)) }],
  xDomain: [2, 5], yDomain: [3, 8],
  yTicks: [3, 4, 5, 6, 7, 8], yFmt: (t) => `10${['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸'][Math.round(t)]}`,
  vlines: ALLOYS.filter((a) => a.m !== null).map((a, i) => ({ x: a.m, text: `m = ${a.m}`, dy: i * 15 })),
  desc: `The factor 1000^(m/2) by which a Paris-law rate changes if the stress intensity range is read in MPa per root millimetre instead of MPa per root metre: ${factor(2.947).toPrecision(3)} at m = 2.947 and ${factor(4.1).toPrecision(3)} at m = 4.1.`,
  height: 280,
});

// Figure 2: the two readings of the same printed constants, as rate curves.
const dKs = Array.from({ length: 121 }, (_, i) => 3 * Math.exp((i / 120) * Math.log(40 / 3))); // MPa·m^0.5
const rate = (a, conv) => dKs.map((k) => Math.log10(a.C * (conv === 'm' ? k : k * RATIO) ** a.m));
const pair = ALLOYS.filter((a) => a.C !== null && a.m !== null);
const fig2 = chart({
  title: 'The same printed C and m, read two ways',
  xLabel: 'Stress intensity range ΔK (MPa·m⁰·⁵)', yLabel: 'da/dN (mm per cycle)',
  series: [
    ...pair.map((a, i) => ({ name: `${a.name}, ΔK in MPa·m⁰·⁵`, kind: 'line', x: dKs.map(Math.log10), y: rate(a, 'm').map((v) => +v.toFixed(4)), colour: i ? 'var(--c-tools)' : 'var(--c-blog)' })),
    ...pair.map((a, i) => ({ name: `${a.name}, ΔK in MPa·mm⁰·⁵`, kind: 'line', dash: '5 3', x: dKs.map(Math.log10), y: rate(a, 'mm').map((v) => +v.toFixed(4)), colour: i ? 'var(--c-tools)' : 'var(--c-blog)' })),
  ],
  xDomain: [Math.log10(3), Math.log10(40)], yDomain: [-11, 2],
  xTicks: [3, 5, 10, 20, 40].map(Math.log10), xFmt: (t) => String(Math.round(10 ** t)),
  yTicks: [-11, -9, -7, -5, -3, -1, 1], yFmt: (t) => `1e${t}`,
  hlines: [{ y: Math.log10(2.5e-7), text: 'one atom spacing per cycle' }, { y: 0, text: '1 mm per cycle' }],
  desc: 'Crack growth rate against stress intensity range for the two complete constant pairs the paper prints, under each reading of the stress intensity unit. The two readings are four to five decades apart.',
  height: 300,
});

const at10 = pair.map((a) => ({ name: a.name, inM: a.C * 10 ** a.m, inMM: a.C * (10 * RATIO) ** a.m }));
// The four readings of the same printed numbers, all at ΔK = 10 MPa·m^0.5, expressed in metres per cycle.
const FOUR = pair.map((a) => ({
  name: a.name,
  sifM_rateM: a.C * 10 ** a.m,              // ΔK in MPa·m^0.5, da/dN in m/cycle
  sifM_rateMM: (a.C * 10 ** a.m) / 1000,    // ΔK in MPa·m^0.5, da/dN in mm/cycle
  sifMM_rateM: a.C * (10 * RATIO) ** a.m,   // ΔK in MPa·mm^0.5, da/dN in m/cycle
  sifMM_rateMM: (a.C * (10 * RATIO) ** a.m) / 1000,
}));
const ATOM = 2.5e-10; // metres: about one atomic spacing, a floor for continuum crack advance
console.log(JSON.stringify({
  lengthHalf, sifIsHalfLength: format(dK), dKNamed: named(dK),
  eq2: { balanced: eq2.balanced, problems: eq2.problems },
  needC: needC.map((n) => ({ name: n.name, m: n.m, rhs: n.rhs, cUnit: n.cUnit, cNamed: n.cNamed })),
  eq1: { dim: format(eq1.sides[0].dim), dimensionless: same(eq1.sides[0].dim, NONE), problems: eq1.problems.length },
  eq3: { balanced: eq3.balanced, problems: eq3.problems.length },
  factors: [2.947, 3.0, 3.5, 4.1].map((m) => [m, +factor(m).toPrecision(4)]),
  at10: at10.map((a) => ({ name: a.name, inM: +a.inM.toPrecision(3), inMM: +a.inMM.toPrecision(3), ratio: +(a.inMM / a.inM).toPrecision(4) })),
  fourReadings: FOUR.map((f) => ({ name: f.name,
    sifM_rateM: +f.sifM_rateM.toPrecision(3), atoms_sifM_rateM: +(f.sifM_rateM / ATOM).toPrecision(3),
    sifM_rateMM: +f.sifM_rateMM.toPrecision(3), atoms_sifM_rateMM: +(f.sifM_rateMM / ATOM).toPrecision(3),
    sifMM_rateM: +f.sifMM_rateM.toPrecision(3), sifMM_rateMM: +f.sifMM_rateMM.toPrecision(3) })),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'factor', figure(fig1, 'Figure 1. The hidden cost of an unstated unit. If a Paris-law constant C was fitted with ΔK in MPa per root millimetre and you use it with ΔK in MPa per root metre, the growth rate is wrong by 1000^(m/2). Dashed lines mark the three exponents this paper prints.'));
  md = inject(md, 'rates', figure(fig2, 'Figure 2. The paper\'s own constants for aluminium 7075-T6 and ASTM A514, plotted as crack growth rate against stress intensity range under each reading of the stress intensity unit. Solid: ΔK in MPa·m⁰·⁵. Dashed: ΔK in MPa·mm⁰·⁵. Reference lines: one atomic spacing per cycle (2.5 × 10⁻⁷ mm) and 1 mm per cycle.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
