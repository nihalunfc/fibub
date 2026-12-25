// Figures for src/blog/discoveries/orthogonal-cutting-dimensional-analysis-pi-groups-rank-recheck.md,
// made with the maths of the Buckingham Pi tool (src/lib/sci/dimensional.ts: parseVariables, dimMatrix, rref,
// nullSpace, piGroups, productDim, groupText).
// Run: node scripts/blog-figures/orthogonal-cutting-dimensional-analysis-pi-groups-rank-recheck.mjs
import fs from 'node:fs';
import { parseVariables, dimMatrix, rref, nullSpace, piGroups, productDim, dimString, groupText, autoRepeating } from '../../src/lib/sci/dimensional.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/orthogonal-cutting-dimensional-analysis-pi-groups-rank-recheck.md', import.meta.url);

// The paper's nine variables (Ramirez-Paredes, Paz and Lema 2026, Machines 14(8): 893,
// doi:10.3390/machines14080893, CC BY 4.0). Dimensions are the standard ones for each quantity;
// thermal diffusivity is the paper's own k / (rho cp), which carries no temperature.
const TEXT = `F, M L T^-2, cutting or thrust force
Vc, L T^-1, cutting speed
t1, L, uncut chip thickness
w, L, width of cut
Lc, L, tool-chip contact length
alpha, 1, rake angle
rho, M L^-3, density
sigma_y, M L^-1 T^-2, yield strength
alpha_th, L^2 T^-1, thermal diffusivity`;
const vars = parseVariables(TEXT);
const names = vars.map((v) => v.name);
const { rows, D } = dimMatrix(vars);
const rank = rref(D).pivots.length;
const basis = nullSpace(D, vars.length);
const vec = (o) => vars.map((v) => o[v.name] ?? 0);
const PRINTED = {
  'Pi_F = F / (sigma_y w t1)': vec({ F: 1, sigma_y: -1, w: -1, t1: -1 }),
  'Pi_Lc = Lc / t1': vec({ Lc: 1, t1: -1 }),
  'Pi_alpha = alpha': vec({ alpha: 1 }),
  'Pi_V = rho Vc^2 / sigma_y': vec({ rho: 1, Vc: 2, sigma_y: -1 }),
  'Pi_Pe = Vc t1 / alpha_th': vec({ Vc: 1, t1: 1, alpha_th: -1 }),
};
const EXTRA = {
  'Pi_w = w / t1 (missing)': vec({ w: 1, t1: -1 }),
  'F / (sigma_y t1^2)': vec({ F: 1, sigma_y: -1, t1: -2 }),
  'sigma_y t1^2 / (rho alpha_th^2) (inside the repeating set)': vec({ sigma_y: 1, t1: 2, rho: -1, alpha_th: -2 }),
};
const isZeroDim = (v) => productDim(vars, v).every((q) => q[0] === 0);
const rankOf = (vs) => rref(vs.map((v) => v.map((x) => [x, 1]))).pivots.length;
const printedRank = rankOf(Object.values(PRINTED));
const withW = rankOf([...Object.values(PRINTED), EXTRA['Pi_w = w / t1 (missing)']]);
let repeatingError = 'accepted';
try { piGroups(vars, [7, 2, 6, 8]); } catch (e) { repeatingError = e.message; }

// --- Figure 1: what the merged group hides.
// OUR ASSUMPTION, not the paper's: suppose the force really grows as w^p with p slightly below 1. The paper's
// merged group divides by w once, so the leftover w^(p-1) shows up as a trend against w / t1 that the five
// printed groups have no term for. Each curve is scaled to 1 at w / t1 = 10.
const RATIO = Array.from({ length: 77 }, (_, i) => 2 + i * 0.5);
const curves = [1, 0.95, 0.9].map((p) => ({ p, y: RATIO.map((r) => +((r / 10) ** (p - 1)).toFixed(4)) }));
const fig1 = chart({
  title: 'What the merged force group hides', xLabel: 'Width of cut over chip thickness, w / t₁', yLabel: 'Π_F relative to its value at w / t₁ = 10',
  series: curves.map((c) => ({ name: `Force ∝ w^${c.p}`, kind: 'line', x: RATIO, y: c.y, dash: c.p === 1 ? undefined : '5 4' })),
  xDomain: [2, 40], yDomain: [0.82, 1.2],
  hlines: [{ y: 1, text: '' }],
  desc: 'If the cutting force does not grow exactly in proportion to the width of cut, the paper’s combined group varies with the width-to-thickness ratio, and the five printed groups have no term that can absorb it. The missing sixth group, w over t1, is that term.',
  height: 280,
});

// --- Figure 2: the printed contact-length correlation under three unit readings.
// Lc = 4.534e-2 * eta * t1^0.515 * Vc^-0.065 * alpha^0.733 (the paper's Eq. 9, with eta = 1).
const C9 = 4.534e-2, lc = (t1, vc, al) => C9 * t1 ** 0.515 * vc ** -0.065 * al ** 0.733;
const T1MM = Array.from({ length: 51 }, (_, i) => 0.05 + i * 0.005);
// The formula's output unit is undefined, so we plot the dimensionless ratio L_c / t1, taking the answer to be
// in the same length unit as the chip thickness that went in.
const readings = [
  { name: 'mm, m/min, degrees', f: (t) => lc(t, 200, 10) / t },
  { name: 'mm, m/min, radians', f: (t) => lc(t, 200, 10 * Math.PI / 180) / t },
  { name: 'm, m/s, radians (SI)', f: (t) => lc(t / 1000, 200 / 60, 10 * Math.PI / 180) / (t / 1000) },
];
const spread = (t) => Math.max(...readings.map((r) => r.f(t))) / Math.min(...readings.map((r) => r.f(t)));
const fig2 = chart({
  title: 'The printed contact-length formula, read in three unit systems', xLabel: 'Uncut chip thickness t₁ (mm)', yLabel: 'Contact length over chip thickness, L_c / t₁',
  series: readings.map((r) => ({ name: r.name, kind: 'line', x: T1MM, y: T1MM.map((t) => +Math.log10(r.f(t)).toFixed(4)) })),
  xDomain: [0.05, 0.3], yFmt: (t) => (10 ** t).toPrecision(2),
  desc: 'Because the formula is not dimensionally consistent, the contact length it gives depends on the units the inputs are in. The dimensionless ratio of contact length to chip thickness spans a factor of about 37 between the three readings.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'width', figure(fig1, 'Figure 1. A simulation of ours, not the paper’s data. If the cutting force grows as the width of cut to a power slightly under 1, the paper’s combined group Π_F = F / (σ_y w t₁) drifts with the width-to-thickness ratio by about 25 % across the range shown. The sixth group the rank allows, w / t₁, is the term that would catch it.'));
md = inject(md, 'units', figure(fig2, `Figure 2. The paper's printed contact-length correlation evaluated at a cutting speed of 200 (m/min or its SI equal) and a rake angle of 10°, read in three unit systems and shown as the dimensionless ratio of contact length to chip thickness. The residual dimension the tool reports for the formula is L^−0.55 T^0.065, so the constant carries units, and the three readings are a factor of ${spread(0.1).toPrecision(3)} apart at t₁ = 0.1 mm.`));
fs.writeFileSync(ART, md);

console.log('rows with a non-zero entry', rows, '(0=M, 1=L, 2=T, 3=theta)');
console.log('rank', rank, '-> independent groups', vars.length - rank, '| null-space basis size', basis.length);
basis.forEach((v) => console.log('   ', groupText(names, v)));
console.log('auto repeating', autoRepeating(vars).map((i) => names[i]).join(', '));
console.log('the paper\'s four repeating variables:', repeatingError);
for (const [k, v] of Object.entries({ ...PRINTED, ...EXTRA })) console.log('dimensionless?', k, isZeroDim(v), dimString(productDim(vars, v)));
console.log('rank of the five printed groups', printedRank, '| with w/t1 added', withW);
console.log('Eq 9 residual dimension (exponents x1000):', dimString(productDim(vars, vec({ Lc: -1000, t1: 515, Vc: -65 }))));
console.log('Eq 9 Lc/t1:', readings.map((r) => r.name + ' ' + r.f(0.1).toPrecision(4)).join(' | '), '| spread at 0.1 mm', spread(0.1).toPrecision(4), 'at 0.05', spread(0.05).toPrecision(4), 'at 0.3', spread(0.3).toPrecision(4));
console.log('unit factors: t1 mm vs m', (1000 ** 0.515).toPrecision(4), '| Vc m/min vs m/s', (60 ** 0.065).toPrecision(4), '| alpha deg vs rad', ((180 / Math.PI) ** 0.733).toPrecision(4));
console.log('sizes', fig1.length, fig2.length);
