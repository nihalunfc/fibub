// Figures for src/blog/discoveries/fox-trapezoidal-alexander-weaving-knots.md, made with the maths of the
// Knot drawer (src/lib/sci/braids.ts: parseBraid, alexander via the Burau representation, components, writhe).
// Run: node scripts/blog-figures/fox-trapezoidal-alexander-weaving-knots.mjs   (rewrites the charts inside the article)
import fs from 'node:fs';
import { parseBraid, alexander, lpText, components, writhe, NAMED } from '../../src/lib/sci/braids.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/fox-trapezoidal-alexander-weaving-knots.md', import.meta.url);

// The three conditions discussed in Chbili (2024), Symmetry 16(4): 495 (CC BY 4.0), applied to |a_i|.
const tests = (c) => {
  const a = c.map(Math.abs), mx = Math.max(...a), first = a.indexOf(mx), last = a.lastIndexOf(mx);
  let alternating = true; for (let i = 1; i < c.length; i++) if (!(c[i] * c[i - 1] < 0)) alternating = false;      // Murasugi
  let up = true; for (let i = 1; i <= first; i++) if (!(a[i] > a[i - 1])) up = false;                             // strictly up to the plateau
  let down = true; for (let i = last + 1; i < a.length; i++) if (!(a[i] < a[i - 1])) down = false;
  let flat = true; for (let i = first; i <= last; i++) if (a[i] !== mx) flat = false;
  let logConcave = true; for (let i = 1; i < a.length - 1; i++) if (!(a[i] * a[i] >= a[i - 1] * a[i + 1])) logConcave = false;  // Stoimenow
  const palindromic = a.every((x, i) => x === a[a.length - 1 - i]);
  return { alternating, trapezoidal: up && down && flat, plateau: last - first + 1, logConcave, palindromic, peak: mx };
};
const data = (word) => {
  const b = parseBraid(word), D = alexander(b), c = D.c.map(Number);
  const det = Math.abs(c.reduce((s, x, i) => s + x * (i % 2 ? -1 : 1), 0));
  return { word, text: lpText(D), c, knot: components(b).length === 1, crossings: b.word.length, writhe: writhe(b),
    genus: (c.length - 1) / 2, det, ...tests(c) };
};

// Weaving knots W(3,n): the closure of (sigma1 sigma2^-1)^n, alternating, a knot when n is odd and not a multiple of 3.
const WEAVE = [5, 7, 11, 13, 17, 19, 23, 25].map((n) => ({ n, ...data(`(σ1 σ2^-1)^${n}`) }));
// Lucas numbers, for the determinant pattern the tool exposes.
const LUC = [2n, 1n]; for (let i = 2; i <= 30; i++) LUC.push(LUC[i - 1] + LUC[i - 2]);

// The tool's own named knots: 3_1 to 7_1 are alternating; 8_19 is the first non-alternating knot in Rolfsen's table.
const ALT = ['3_1', '4_1', '5_1', '5_2', '6_1', '6_2', '6_3', '7_1'];
const named = NAMED.filter((k) => ALT.includes(k.id) || k.id === '8_19').map((k) => ({ id: k.id, ...data(k.word) }));

// 12a146: the paper prints its Alexander coefficients, but the tool has no braid word for it, so only the
// coefficient tests can be run, from the paper's printed numbers.
const P12 = [1, -3, 6, -7, 7, -7, 7, -7, 6, -3, 1];
const t12 = { ...tests(P12), det: Math.abs(P12.reduce((s, x, i) => s + x * (i % 2 ? -1 : 1), 0)), at1: P12.reduce((s, x) => s + x, 0) };

// ---- figure 1: the coefficients of W(3,5) and W(3,7), scaled by their peak, with 8_19 as the control
const norm = (c) => { const m = Math.max(...c.map(Math.abs)); return c.map((x) => Math.abs(x) / m); };
const idx = (c) => c.map((_, i) => i - (c.length - 1) / 2);
const c819 = named.find((k) => k.id === '8_19').c;
const fig1 = chart({
  title: 'Alexander coefficients: trapezoid or not', xLabel: 'power of t', yLabel: '|coefficient| / largest',
  series: [
    { name: 'W(3,5)', kind: 'line', x: idx(WEAVE[0].c), y: norm(WEAVE[0].c) },
    { name: 'W(3,7)', kind: 'line', x: idx(WEAVE[1].c), y: norm(WEAVE[1].c) },
    { name: '8_19', kind: 'line', x: idx(c819), y: norm(c819), colour: 'var(--muted)', dash: '5 4' },
  ],
  yDomain: [-0.05, 1.12],
  desc: 'Absolute Alexander coefficients divided by the largest, against the power of t. The two alternating weaving knots rise and fall in one smooth hump; the non-alternating knot 8_19 has a hole in the middle.',
  height: 280,
});

// ---- figure 2: determinant of W(3,n) against the square of the nth Lucas number
const fig2 = chart({
  title: 'Determinant of W(3,n) is a Lucas number squared', xLabel: 'n', yLabel: 'log₁₀ of the value',
  series: [
    { name: '|D(-1)|', kind: 'dots', x: WEAVE.map((w) => w.n), y: WEAVE.map((w) => Math.log10(w.det)), size: 5 },
    { name: 'L_n squared', kind: 'line', x: WEAVE.map((w) => w.n), y: WEAVE.map((w) => Math.log10(Number(LUC[w.n] * LUC[w.n]))), colour: 'var(--c-tools)' },
  ],
  xTicks: [5, 10, 15, 20, 25],
  desc: 'The knot determinant of the weaving knot W(3,n), computed by the tool, against the square of the nth Lucas number. The two agree exactly for every n tested.',
  height: 250,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'shape', figure(fig1, "Figure 1. Absolute Alexander coefficients, divided by the largest, from the Knot drawer's Burau computation. The alternating weaving knots W(3,5) and W(3,7) make a single hump with a strict peak, which is the sharpest form of Fox's trapezoid. The non-alternating 8_19, drawn dashed, has zero coefficients inside its span and fails every one of the three conditions."));
md = inject(md, 'lucas', figure(fig2, 'Figure 2. Knot determinant of W(3,n) against the square of the nth Lucas number, on a log scale. Exact agreement for n = 5, 7, 11, 13, 17, 19, 23 and 25, over nine orders of magnitude.'));
fs.writeFileSync(ART, md);

console.log('W(3,5) text:', WEAVE[0].text);
console.log('n  knot crossings genus det            L_n^2          match plateau alt trap logconc peak');
for (const w of WEAVE) console.log(String(w.n).padStart(2), w.knot, String(w.crossings).padStart(3), String(w.genus).padStart(3), String(w.det).padStart(12), String(LUC[w.n] * LUC[w.n]).padStart(12), w.det === Number(LUC[w.n] * LUC[w.n]), w.plateau, w.alternating, w.trapezoidal, w.logConcave, w.peak);
console.log('\nname  coefficients                      alt   trap  plateau logconc genus det');
for (const k of named) console.log(k.id.padEnd(5), k.c.join(',').padEnd(34), String(k.alternating).padEnd(6), String(k.trapezoidal).padEnd(6), String(k.plateau).padStart(5), String(k.logConcave).padEnd(7), k.genus, k.det);
console.log('\n12a146 from the paper printed coefficients:', JSON.stringify(t12));
