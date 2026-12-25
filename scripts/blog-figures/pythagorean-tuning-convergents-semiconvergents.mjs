// Figures for src/blog/discoveries/pythagorean-tuning-convergents-semiconvergents.md.
// The continued fraction of log2(3/2) is computed here by exact integer comparison of powers (no decimal
// logarithm enters the chain), and everything else comes from src/lib/sci/continued-fractions.ts, the module
// behind the Continued fractions tool: convergents, semiconvergents, evalCF, approxError, legendre.
// Run: node scripts/blog-figures/pythagorean-tuning-convergents-semiconvergents.mjs
import fs from 'node:fs';
import { convergents, semiconvergents, evalCF, parseNumber, approxError, legendre, sternBrocotPath, pathRuns } from '../../src/lib/sci/continued-fractions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pythagorean-tuning-convergents-semiconvergents.md', import.meta.url);

// ---- exact continued fraction of log_p(q) for positive rationals, by integer comparison only
const gcdb = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a || 1n; };
const red = (p, q) => { const d = gcdb(p, q); return [p / d, q / d]; };
const fmul = (a, b) => red(a[0] * b[0], a[1] * b[1]);
const fle = (a, b) => a[0] * b[1] <= b[0] * a[1];
export function cfLog(p, q, terms) {
  const out = [];
  for (let k = 0; k < terms; k++) {
    let n = 0n, pw = [1n, 1n];
    while (fle(fmul(pw, p), q)) { pw = fmul(pw, p); n++; }
    out.push(n);
    const r = red(q[0] * pw[1], q[1] * pw[0]);
    if (r[0] === r[1]) break;
    [p, q] = [r, p];
  }
  return out;
}
const TERMS = cfLog([2n, 1n], [3n, 2n], 10);
const CV = convergents(TERMS);
const X = parseNumber('0.584962500721156181453738943947816508');   // log2(3/2) to 36 places, for the error column
const L2 = Math.log2(1.5);
const cents = (r) => 1200 * Math.log2(r);

// the lineage: convergents and semiconvergents, in order of denominator, up to 53
const chainAll = [];
for (let k = 1; k < TERMS.length; k++) for (const f of semiconvergents(TERMS, k)) chainAll.push({ p: f.p, q: f.q, conv: false });
for (const c of CV) if (c.k >= 1) { const hit = chainAll.find((f) => f.p === c.p && f.q === c.q); if (hit) hit.conv = true; else chainAll.push({ p: c.p, q: c.q, conv: true }); }
const LINE = chainAll.filter((f) => f.q <= 53n && f.q >= 2n).sort((a, b) => Number(a.q - b.q));

// ---- Figure 1: error in cents of each lineage fifth
const conv = LINE.filter((f) => f.conv), semi = LINE.filter((f) => !f.conv);
const err = (f) => 1200 * (Number(f.p) / Number(f.q)) - 1200 * L2;
const fig1 = figure(chart({
  title: 'How far each scale size puts the fifth from the true one',
  xLabel: 'Tones in the scale (denominator q)', yLabel: 'Error of the fifth (cents)',
  xDomain: [1, 56], yDomain: [-110, 110], xTicks: [2, 5, 7, 12, 17, 29, 41, 53], width: 560, height: 300,
  series: [
    { name: 'convergents', kind: 'dots', size: 4.4, x: conv.map((f) => Number(f.q)), y: conv.map(err) },
    { name: 'semiconvergents', kind: 'dots', size: 4.4, x: semi.map((f) => Number(f.q)), y: semi.map(err) },
  ],
  hlines: [{ y: 0, text: 'the true fifth, 701.955 cents' }],
  desc: 'For each denominator in the continued-fraction chain of log base 2 of three halves, the error in cents of the fifth that an equal division of the octave into that many parts gives, with convergents and semiconvergents marked separately.',
}), 'Figure 1. Every scale size the paper names is a denominator in the chain. Convergents alternate sides of the true fifth; the semiconvergents between two convergents stay on one side and creep in. By 53 tones the fifth is 0.068 cents out, which no ear can hear.');

// ---- Figure 2: the two step sizes of each n-tone Pythagorean chain, against the equal-tempered step
const L3 = Math.log2(3);
function chainSteps(n) {
  const t = [];
  for (let k = 0; k < n; k++) { const e = Math.floor(k * L3); t.push({ k, e, v: k * L3 - e }); }
  t.sort((a, b) => a.v - b.v);
  const by = new Map();
  for (let i = 0; i < n; i++) {
    const a = t[i], b = i + 1 < n ? t[i + 1] : { v: 1 };
    const c = 1200 * (b.v - a.v), key = c.toFixed(6);
    const e = by.get(key) || { cents: c, count: 0 };
    e.count++; by.set(key, e);
  }
  return [...by.values()].sort((a, b) => b.cents - a.cents);
}
const sizes = [7, 12, 17, 29, 41, 53];
const big = sizes.map((n) => chainSteps(n)[0]), small = sizes.map((n) => chainSteps(n)[1]);
const fig2 = figure(chart({
  title: 'Each Pythagorean chain has exactly two step sizes',
  xLabel: 'Tones in the chain', yLabel: 'Step size (cents)',
  xDomain: [6, 56], yDomain: [0, 230], xTicks: sizes, width: 560, height: 300,
  series: [
    { name: 'equal step 1200/n', x: [7, 12, 17, 29, 41, 53], y: sizes.map((n) => 1200 / n) },
    { name: 'larger step', kind: 'dots', size: 4.4, x: sizes, y: big.map((s) => s.cents) },
    { name: 'smaller step', kind: 'dots', size: 4.4, x: sizes, y: small.map((s) => s.cents), colour: 'var(--ink)' },
  ],
  desc: 'The two distinct step sizes of the Pythagorean chain with 7, 12, 17, 29, 41 and 53 tones, in cents, plotted against the equal-tempered step of 1200 divided by the number of tones.',
}), 'Figure 2. Each chain has two step sizes and no more, and their counts multiply out to exactly one octave. From 17 tones on, the smaller step is the Pythagorean comma itself, 23.46 cents, and the larger one keeps halving while its count stays at 12.');

// ---- Figure 3: Legendre's criterion on the lineage
const qerr = LINE.map((f) => Number(f.q) * Number(f.q) * approxError(X, f.p, f.q));
const fig3 = figure(chart({
  title: "Legendre's criterion on the same chain",
  xLabel: 'Tones in the scale (denominator q)', yLabel: 'q squared x error',
  xDomain: [1, 56], yDomain: [0, 1.4], xTicks: [2, 5, 7, 12, 17, 29, 41, 53], width: 560, height: 300,
  series: [
    { name: 'convergents', kind: 'dots', size: 4.4, x: LINE.filter((f) => f.conv).map((f) => Number(f.q)), y: LINE.map((f, i) => (f.conv ? qerr[i] : NaN)).filter(Number.isFinite) },
    { name: 'semiconvergents', kind: 'dots', size: 4.4, x: LINE.filter((f) => !f.conv).map((f) => Number(f.q)), y: LINE.map((f, i) => (!f.conv ? qerr[i] : NaN)).filter(Number.isFinite) },
  ],
  hlines: [{ y: 0.5, text: "Legendre's threshold, 1/2" }],
  desc: 'q squared times the absolute error of each fraction in the chain, against the threshold of one half below which Legendre guarantees a fraction is a convergent. Three convergents fall below it, one convergent does not, and every semiconvergent is above it.',
}), "Figure 3. Legendre's criterion is sufficient, not necessary. Everything below the dashed line is certainly a convergent; 24/41 is a convergent that sits above it, so the test says nothing about the 41-tone scale.");

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'errors', fig1);
md = inject(md, 'steps', fig2);
md = inject(md, 'legendre', fig3);
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article
console.log('CF of log2(3/2) =', TERMS.join(', '));
console.log('evalCF back =', (() => { const f = evalCF(TERMS); return f.p + '/' + f.q; })());
console.log('convergent denominators', CV.map((c) => String(c.q)).join(', '));
for (let k = 1; k < TERMS.length - 1; k++) console.log(' semiconvergents at k=' + k, semiconvergents(TERMS, k).map((f) => f.p + '/' + f.q).join(' '));
console.log('apotome 3^7/2^11 =', cents(2187 / 2048).toFixed(4), 'closed form', (1200 * (7 * L3 - 11)).toFixed(4));
console.log('limma 2^8/3^5 =', cents(256 / 243).toFixed(4), 'closed form', (1200 * (8 - 5 * L3)).toFixed(4));
console.log('comma 3^12/2^19 =', cents(531441 / 524288).toFixed(4), '= apotome - limma', (cents(2187 / 2048) - cents(256 / 243)).toFixed(4));
console.log('5 apotomes + 7 limmas =', (5 * cents(2187 / 2048) + 7 * cents(256 / 243)).toFixed(10));
for (const n of sizes) console.log('n=' + n, chainSteps(n).map((s) => `${s.count} x ${s.cents.toFixed(4)}c`).join(' + '), '=', chainSteps(n).reduce((s, x) => s + x.count * x.cents, 0).toFixed(8));
console.log('Legendre column:');
LINE.forEach((f, i) => console.log(`  ${f.p}/${f.q} q^2 x error ${qerr[i].toFixed(4)} certified ${legendre(X, f.p, f.q)} convergent ${f.conv} fifth ${(1200 * Number(f.p) / Number(f.q)).toFixed(3)}c error ${err(f).toFixed(4)}c`));
console.log('Stern-Brocot 31/53', sternBrocotPath(31n, 53n), pathRuns(sternBrocotPath(31n, 53n)).join(','), '| 7/12', sternBrocotPath(7n, 12n));
