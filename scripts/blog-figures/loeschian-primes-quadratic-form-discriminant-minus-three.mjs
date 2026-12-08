// Figures for src/blog/discoveries/loeschian-primes-quadratic-form-discriminant-minus-three.md, made with the maths of
// the Quadratic forms tool (src/lib/sci/quadratic-forms.ts): the discriminant -3 form a^2 - ab + b^2, its reduction,
// class number, representation counts and the primes it represents.
// Run: node scripts/blog-figures/loeschian-primes-quadratic-form-discriminant-minus-three.mjs
import fs from 'node:fs';
import { disc, reducePD, reducedForms, classNumber, units, isFundamental, evalForm, represent, representationCounts, primesRepresented, primesUpTo } from '../../src/lib/sci/quadratic-forms.ts';
import { chart, figure, inject } from './svg.mjs';

const LOESCH = [1, -1, 1];   // a^2 - ab + b^2, the Eisenstein norm, exactly as the paper writes it
const GAUSS = [1, 0, 1];     // a^2 + b^2, the Gaussian norm
const N = 10_000_000;

// ---- 1. the form itself ----
console.log('disc(a^2 - ab + b^2) =', disc(LOESCH), '  disc(a^2 + b^2) =', disc(GAUSS));
console.log('reduction path:', JSON.stringify(reducePD(LOESCH).map((s) => s.form)), reducePD(LOESCH).map((s) => s.how).join(' -> '));
console.log('h(-3) =', classNumber(-3), JSON.stringify(reducedForms(-3)), 'units w =', units(-3), 'fundamental:', isFundamental(-3));
console.log('h(-4) =', classNumber(-4), JSON.stringify(reducedForms(-4)), 'units w =', units(-4));
console.log('h(-23) =', classNumber(-23), JSON.stringify(reducedForms(-23)));
console.log("the paper's own examples:", [[2, 1], [3, 1], [4, 1], [5, 2], [7, 3]].map(([a, b]) => `(${a},${b}) -> ${evalForm(LOESCH, a, b)}`).join('  '));

// ---- 2. one sweep each, then every claim ----
let t = Date.now();
const cL = representationCounts(LOESCH, N), cG = representationCounts(GAUSS, N);
const ps = primesUpTo(N);
console.log(`swept both forms to ${N.toLocaleString('en')} and sieved ${ps.length.toLocaleString('en')} primes in ${((Date.now() - t) / 1000).toFixed(1)} s`);

let badL = 0, badG = 0;
for (const p of ps) {
  if ((cL[p] > 0) !== (p === 3 || p % 3 === 1)) badL++;
  if ((cG[p] > 0) !== (p === 2 || p % 4 === 1)) badG++;
}
console.log(`criterion "p = 3 or p = 1 mod 3": mismatches among ${ps.length.toLocaleString('en')} primes = ${badL}`);
console.log(`criterion "p = 2 or p = 1 mod 4": mismatches = ${badG}`);

// the congruence rule the tool itself prints, for both discriminants
const ruleFor = (f, upTo) => {
  const D = disc(f), M = 4 * -D, yes = new Set(), no = new Set();
  for (const { p, out } of primesRepresented(f, upTo, 0).map((r) => ({ p: r.p, out: r.yes }))) { if (D % p === 0 || p === 2) continue; (out ? yes : no).add(p % M); }
  return { M, yes: [...yes].sort((a, b) => a - b), overlap: [...yes].some((k) => no.has(k)) };
};
const r3 = ruleFor(LOESCH, 3000), r4 = ruleFor(GAUSS, 3000), r23 = ruleFor(reducedForms(-23)[0], 3000);
console.log(`disc -3: p mod ${r3.M} in {${r3.yes.join(', ')}}, overlap ${r3.overlap}`);
console.log(`disc -4: p mod ${r4.M} in {${r4.yes.join(', ')}}, overlap ${r4.overlap}`);
console.log(`disc -23, principal form: overlap ${r23.overlap} (so no congruence rule separates it)`);

// two primes in the same class mod 23 split between the two classes of forms
const f23 = reducedForms(-23);
const split = [];
for (const p of ps.slice(0, 500)) {
  const byPrincipal = represent(f23[0], p).length > 0, byOther = represent(f23[1], p).length > 0;
  if (byPrincipal || byOther) split.push({ p, r: p % 23, form: byPrincipal ? 'x²+xy+6y²' : '2x²±xy+3y²' });
}
const byRes = {};
for (const s of split) (byRes[s.r] ??= []).push(s);
for (const [r, list] of Object.entries(byRes)) {
  const forms = new Set(list.map((s) => s.form));
  if (forms.size > 1) { console.log(`disc -23: primes = ${r} mod 23 split between the forms:`, list.slice(0, 6).map((s) => `${s.p} by ${s.form}`).join(', ')); break; }
}

// ---- 3. counting functions ----
const marks = [1e2, 1e3, 1e4, 1e5, 1e6, 1e7];
const xs = [], fracL = [], fracG = [], fracB = [], race = [];
let nP = 0, nL = 0, nG = 0, nB = 0, nNon = 0, next = 0;
const grid = [];
for (let e = 2; e <= 7; e += 1 / 12) grid.push(Math.round(10 ** e));
const table = [];
let gi = 0, mi = 0;
const flush = (upTo) => {
  while (gi < grid.length && grid[gi] <= upTo) { xs.push(Math.log10(grid[gi])); fracL.push(nL / nP); fracG.push(nG / nP); fracB.push(nB / nP); race.push(nNon - (nL - 1)); gi++; }
  while (mi < marks.length && marks[mi] <= upTo) { table.push([marks[mi], nP, nL, nG, nB]); mi++; }
};
for (const p of ps) {
  flush(p - 1);
  nP++; const l = cL[p] > 0, g = cG[p] > 0;
  if (l) nL++; else if (p > 3) nNon++;
  if (g) nG++;
  if (l && g) nB++;
}
flush(N);
for (const [x, a, l, g, b] of table) console.log(`x = ${x.toExponential(0)}: primes ${a}, Loeschian ${l} (${(100 * l / a).toFixed(3)} %), Gaussian ${g} (${(100 * g / a).toFixed(3)} %), both ${b} (${(100 * b / a).toFixed(3)} %)`);
console.log('final race value (non-Loeschian minus Loeschian primes above 3, up to 10^7):', race[race.length - 1]);

// twin pairs
let tw = 0, twOk = 0;
for (let k = 0; k < ps.length - 1; k++) { const p = ps[k], q = ps[k + 1]; if (q - p !== 2 || p <= 3) continue; tw++; if (cL[p] === 0 && cL[q] > 0) twOk++; }
console.log(`twin pairs (p, p+2) with p > 3 below 10^7: ${tw}; smaller non-Loeschian and larger Loeschian in ${twOk} of them`);

// Mersenne numbers
const mers = [2, 3, 5, 7, 13, 17, 19, 31, 61, 89, 107, 127];
console.log('2^q - 1 mod 3 for prime exponents q:', mers.map((q) => `${q}:${(2n ** BigInt(q) - 1n) % 3n}`).join(' '));
console.log('canonical representation of the small Mersenne primes:', [3, 7, 31, 127, 8191, 131071, 524287].map((m) => `${m}=${JSON.stringify(represent(LOESCH, m).filter(([a, b]) => a > 0 && b >= 0 && 2 * b <= a)[0])}`).join(' '));

// the paper's canonical range: sweep the fundamental domain a > 0, 0 <= b <= a/2 with the tool's own evalForm
const CAP = 2_000_000;
const canon = new Int32Array(CAP + 1);
for (let a = 1; 3 * a * a <= 4 * CAP; a++) for (let b = 0; 2 * b <= a; b++) { const v = evalForm(LOESCH, a, b); if (v >= 0 && v <= CAP) canon[v]++; }
let noCanon = 0, manyCanon = 0, checked = 0;
for (let n = 1; n <= CAP; n++) { if (cL[n] === 0) continue; checked++; if (canon[n] === 0) noCanon++; if (canon[n] > 1) manyCanon++; }
console.log(`Loeschian numbers up to ${CAP.toLocaleString('en')}: ${checked.toLocaleString('en')}; with no (a > 0, 0 <= b <= a/2) representation: ${noCanon}; with more than one: ${manyCanon.toLocaleString('en')}`);
let primeMany = 0, primeChecked = 0;
for (const p of ps) { if (p > CAP) break; if (cL[p] === 0) continue; primeChecked++; if (canon[p] !== 1) primeMany++; }
console.log(`Loeschian primes up to ${CAP.toLocaleString('en')}: ${primeChecked.toLocaleString('en')}; with other than exactly one canonical representation: ${primeMany}`);
const firstMany = []; for (let n = 1; n <= 2000 && firstMany.length < 6; n++) if (canon[n] > 1) firstMany.push(`${n} (${canon[n]})`);
console.log('smallest Loeschian numbers with more than one canonical representation:', firstMany.join(', '));
console.log('ratio of representation count to canonical count for a few n:', [49, 91, 133, 147].map((n) => `${n}: r=${cL[n]} canonical=${canon[n]}`).join('  '));

// ---- figures ----
const tick = (v) => '10' + '⁰¹²³⁴⁵⁶⁷'[Math.round(v)];
let md = fs.readFileSync(new URL('../../src/blog/discoveries/loeschian-primes-quadratic-form-discriminant-minus-three.md', import.meta.url), 'utf8');

md = inject(md, 'shares', figure(chart({
  title: 'Share of the primes below x represented by each form',
  xLabel: 'x', yLabel: 'share of primes below x',
  xDomain: [2, 7], xTicks: [2, 3, 4, 5, 6, 7], xFmt: tick, yDomain: [0.18, 0.54],
  series: [
    { name: 'a²−ab+b²', x: xs, y: fracL, kind: 'line' },
    { name: 'a²+b²', x: xs, y: fracG, kind: 'line', dash: '5 3' },
    { name: 'both', x: xs, y: fracB, kind: 'line' },
  ],
  hlines: [{ y: 0.5, text: '1/2' }, { y: 0.25, text: '1/4' }],
  desc: 'Share of primes below x that the discriminant -3 form represents, that the sum-of-two-squares form represents, and that both represent, from 100 to ten million.',
}), 'Each form represents half the primes and both represent a quarter, exactly as the paper says — and both shares approach their limits from below, because of the Chebyshev bias in the residue classes mod 3 and mod 4.'));

md = inject(md, 'race', figure(chart({
  title: 'Why the half is approached from below: the mod 3 prime race',
  xLabel: 'x', yLabel: 'non-Löschian minus Löschian primes',
  xDomain: [2, 7], xTicks: [2, 3, 4, 5, 6, 7], xFmt: tick,
  series: [{ name: 'lead', x: xs, y: race, kind: 'line', noLegend: true }],
  hlines: [{ y: 0, text: 'tie' }],
  desc: 'The excess of primes congruent to 2 mod 3 over primes congruent to 1 mod 3, up to x, from 100 to ten million.',
}), `Counting the primes above 3: those that are 2 mod 3 (never Löschian) stay ahead of those that are 1 mod 3 (always Löschian) all the way to ten million, ending ${race[race.length - 1].toLocaleString('en')} ahead out of ${(nP - 2).toLocaleString('en')}. The deficit shrinks as a share but not in absolute size, which is why the measured share of Löschian primes is ${(100 * nL / nP).toFixed(3)} % and not 50.000 %.`));

fs.writeFileSync(new URL('../../src/blog/discoveries/loeschian-primes-quadratic-form-discriminant-minus-three.md', import.meta.url), md);
console.log('charts written');
