// Figures for src/blog/discoveries/binary-egyptian-fractions-mean-value-3-over-pi-squared.md
// Every count comes from the Egyptian fractions tool's own maths (src/lib/sci/egyptian-fractions.ts):
// splits(n) lists every 1/n = 1/x + 1/y with x < y, and expansions(a, b, 2) every two-term expansion of a/b.
// The main term is derived here from the Dirichlet series sum d(n^2) n^-s = zeta(s)^3 / zeta(2s), using the
// real zeta of src/lib/sci/special-functions.ts; its leading constant 3/pi^2 is the one the paper prints.
// Run: node scripts/blog-figures/binary-egyptian-fractions-mean-value-3-over-pi-squared.mjs
import fs from 'node:fs';
import { splits, expansions, erdosStraus } from '../../src/lib/sci/egyptian-fractions.ts';
import { zeta } from '../../src/lib/sci/special-functions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/binary-egyptian-fractions-mean-value-3-over-pi-squared.md', import.meta.url);
const XMAX = 60000;

// ---- the paper's counting function at a = 1, straight from the tool
// 1/n = 1/x + 1/y has (x - n)(y - n) = n^2, so the ordered count is d(n^2); splits(n) lists the x < y half.
const R1 = (n) => 2 * splits(n).length + 1;

// ---- main term: residue of zeta(s)^3/zeta(2s) * X^s/s at s = 1
// With B(w) = (w zeta(1+w))^3 / [(1+w) zeta(2+2w)],  D(X) = X [ B(0)/2 L^2 + B'(0) L + B''(0)/2 ],  L = log X.
const B = (w) => { const a = w === 0 ? 1 : w * zeta(1 + w); return (a * a * a) / ((1 + w) * zeta(2 + 2 * w)); };
const rich = (f, h) => { const d1 = (p) => (f(p) - f(-p)) / (2 * p), d2 = (p) => (f(p) - 2 * f(0) + f(-p)) / (p * p);
  return { b1: (4 * d1(h) - d1(2 * h)) / 3, b2: (4 * d2(h) - d2(2 * h)) / 3 }; };
const B0 = B(0), { b1: B1, b2: B2 } = rich(B, 0.004);
const term = (X, k) => { const L = Math.log(X); return X * ((B0 / 2) * L * L + (k >= 2 ? B1 * L : 0) + (k >= 3 ? B2 / 2 : 0)); };

// ---- one pass of the tool over every n up to XMAX
const SAMPLE = [];
for (let i = 1; i <= 200; i++) SAMPLE.push(Math.round((XMAX * i) / 200));
for (const x of [1000, 5000, 20000]) if (!SAMPLE.includes(x)) SAMPLE.push(x);
SAMPLE.sort((a, b) => a - b);
const marks = new Set(SAMPLE);
let S = 0; const rows = [];
for (let n = 1; n <= XMAX; n++) { S += R1(n); if (marks.has(n)) rows.push({ X: n, S }); }
const xs = rows.map((r) => r.X);

const fig1 = chart({
  title: 'What is left over after the mean value theorem',
  desc: 'The difference between the exact count of two-term Egyptian fractions and the three-term main term, divided by the square root of X.',
  xLabel: 'X', yLabel: '(exact − main term) / √X',
  series: [
    { name: 'three-term main term', x: xs, y: rows.map((r) => +((r.S - term(r.X, 3)) / Math.sqrt(r.X)).toFixed(3)) },
    { name: 'two-term main term', x: xs, y: rows.map((r) => +((r.S - term(r.X, 2)) / Math.sqrt(r.X)).toFixed(3)), dash: '4 4' },
  ],
  hlines: [{ y: 0, text: '' }],
});
const fig2 = chart({
  title: 'How slowly the asymptotic settles',
  desc: 'Exact count divided by the main term truncated after one, two and three terms, against X.',
  xLabel: 'X', yLabel: 'exact / main term', yDomain: [0.95, 1.45],
  series: [
    { name: 'X log²X only', x: xs, y: rows.map((r) => +(r.S / term(r.X, 1)).toFixed(4)) },
    { name: '+ X log X', x: xs, y: rows.map((r) => +(r.S / term(r.X, 2)).toFixed(4)) },
    { name: '+ X', x: xs, y: rows.map((r) => +(r.S / term(r.X, 3)).toFixed(4)) },
  ],
  hlines: [{ y: 1, text: 'exact' }],
});

// ---- a = 4: which n have no two-term expansion at all
const twoTerm = (n) => expansions(4n, BigInt(n), 2, { maxSolutions: 1e9, distinct: false }).list;
const allOneMod4 = (n) => { if (n % 2 === 0) return false; let x = n; for (let p = 3; p * p <= x; p += 2) if (x % p === 0) { if (p % 4 !== 1) return false; while (x % p === 0) x /= p; } return !(x > 1 && x % 4 !== 1); };
let none3000 = 0, mismatch = 0, none1000 = 0;
for (let n = 1; n <= 3000; n++) { const z = twoTerm(n).length === 0; if (z) { none3000++; if (n <= 1000) none1000++; } if (z !== allOneMod4(n)) mismatch++; }

const out = {
  B0, B1, B2, leadingConstant: B0 / 2, piConstant: 3 / Math.PI ** 2,
  identityUpTo: 3000,
  S20000: rows.find((r) => r.X === 20000)?.S, S60000: S,
  at: [5000, 20000, 60000].map((X) => { const r = rows.find((q) => q.X === X); return { X, exact: r.S, d1: term(X, 1), d2: term(X, 2), d3: term(X, 3), ratio1: r.S / term(X, 1), ratio3: r.S / term(X, 3), deltaOverSqrt: (r.S - term(X, 3)) / Math.sqrt(X) }; }),
  worstRatio1: Math.max(...rows.map((r) => r.S / term(r.X, 1))),
  ratio2at: [5000, 20000, 60000].map((X) => { const r = rows.find((q) => q.X === X); return { X, ratio2: r.S / term(X, 2) }; }),
  deltaSqrt: (() => { const v = rows.filter((r) => r.X >= 1000).map((r) => (r.S - term(r.X, 3)) / Math.sqrt(r.X)); return { min: Math.min(...v), max: Math.max(...v), absMax: Math.max(...v.map(Math.abs)) }; })(),
  deltaSqrt2: (() => { const v = rows.filter((r) => r.X >= 1000).map((r) => (r.S - term(r.X, 2)) / Math.sqrt(r.X)); return { min: Math.min(...v), max: Math.max(...v) }; })(),
  firstWithin1pc: rows.find((r) => Math.abs(r.S / term(r.X, 2) - 1) < 0.01)?.X,
  lastOutside1pcLeading: rows.filter((r) => Math.abs(r.S / term(r.X, 1) - 1) > 0.01).slice(-1)[0]?.X,
  a4: { none1000, none3000, mismatch, example: { n: 11, two: twoTerm(11).map((l) => l.map(String).join(' + ')), three: erdosStraus(11).list.length },
        n25: { two: twoTerm(25).length, three: erdosStraus(25).list.length }, n1: { two: twoTerm(1).length, three: erdosStraus(1).list.length } },
  splits6: splits(6).map((s) => `1/${s.x} + 1/${s.y}`), R1_6: R1(6),
};

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'delta', figure(fig1, 'The leftover after subtracting the main term, scaled by √X, for X from 300 to 60,000. The paper proves it is at most about √X with a small extra saving; over X from 1,000 to 60,000 it stays between −0.3√X and +3.1√X and shows no sign of growing faster. The dashed line leaves out the plain X term, so it grows like √X: that is what the third coefficient is.'));
md = inject(md, 'ratio', figure(fig2, 'The exact count is still 34 % above the leading X log²X term at X = 60,000. The X log X term does nearly all of the repair, and the plain X term the last quarter of a per cent.'));
fs.writeFileSync(ART, md);
console.log(JSON.stringify(out, null, 1));
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
