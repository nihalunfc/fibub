// Figures for src/blog/discoveries/mobius-word-continued-fraction-minus-eleven-over-97.md.
// Every composition, fixed point, pole, circle image and cross ratio comes from src/lib/sci/conformal-maps.ts,
// the module behind the Conformal maps tool. The minus continued fraction is evaluated with BigInt here.
// Run: node scripts/blog-figures/mobius-word-continued-fraction-minus-eleven-over-97.mjs
import fs from 'node:fs';
import { mobCompose, mobApply, mobInverse, mobDet, mobPole, mobFixed, mobCircle, crossRatio } from '../../src/lib/sci/conformal-maps.ts';
import { cfRational, convergents } from '../../src/lib/sci/continued-fractions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mobius-word-continued-fraction-minus-eleven-over-97.md', import.meta.url);

const re = (x) => [x, 0];
export const mob = (a, b, c, d) => ({ a: re(a), b: re(b), c: re(c), d: re(d) });
export const A = mob(1, -1, 1, 0);      // a(z) = 1 - 1/z
export const B = mob(1, 2, 0, 1);       // b(z) = z + 2
export const ID = mob(1, 0, 0, 1);
/** Compose the letters of a word left to right, with the tool's own mobCompose. */
export const word = (s) => { let m = ID; for (const ch of s) m = mobCompose(m, ch === 'a' ? A : B); return m; };
export const WORD1 = 'aabbbbbaabbbabaa';          // the paper's a^2 b^5 a^2 b^3 a b a^2
const ent = (m) => [m.a[0], m.b[0], m.c[0], m.d[0]];

// ---- prefixes
const pre = [];
{
  let m = ID;
  for (let i = 0; i < WORD1.length; i++) {
    m = mobCompose(m, WORD1[i] === 'a' ? A : B);
    const [a, b, c, d] = ent(m);
    const im = mobCircle(m, [0, 0], 1);
    pre.push({ k: i + 1, a, b, c, d, atInf: c ? a / c : NaN, r: im.kind === 'circle' ? im.r : NaN, m: { ...m } });
  }
}
// the minus-continued-fraction convergents of [0, 9, 6, 2], in exact integers
const MINUS = [0n, 9n, 6n, 2n];
const minusConvergents = (t) => { const out = []; let p1 = 1n, p2 = 0n, q1 = 0n, q2 = -1n; for (const a of t) { const p = a * p1 - p2, q = a * q1 - q2; out.push([p, q]); [p2, p1] = [p1, p]; [q2, q1] = [q1, q]; } return out; };
const CONV = minusConvergents(MINUS);

// ---- Figure 1: the value at infinity of each prefix, against the convergents
const fig1 = figure(chart({
  title: 'Value at infinity of each prefix of the word',
  xLabel: 'Letters composed', yLabel: 'a / c',
  xDomain: [1, 16], yDomain: [-0.2, 1.1], xTicks: [1, 4, 8, 12, 16], width: 560, height: 300,
  series: [{ name: 'prefix value', kind: 'dots', size: 4, x: pre.map((p) => p.k), y: pre.map((p) => p.atInf) }],
  hlines: CONV.map(([p, q]) => ({ y: Number(p) / Number(q), text: `${p}/${q}` })),
  desc: 'The value at infinity of each of the sixteen prefixes of the word a squared b to the fifth a squared b cubed a b a squared, with the four convergents of the printed minus continued fraction drawn as reference lines.',
}), 'Figure 1. Composing the word one letter at a time. Appending b cannot change the value at infinity, so the dots move only on the seven a’s, and four of those landings are exactly the convergents 0/1, −1/9, −6/53 and −11/97 of the paper’s printed expansion.');

// ---- Figure 2: the image of the unit circle shrinks
const fig2 = figure(chart({
  title: 'What each prefix does to the unit circle',
  xLabel: 'Letters composed', yLabel: 'Radius of the image circle',
  xDomain: [1, 16], xTicks: [1, 4, 8, 12, 16], yTicks: [-5, -4, -3, -2, -1, 0], yDomain: [-5.3, 0.4],
  yFmt: (t) => (t === 0 ? '1' : `1e${t}`), width: 560, height: 300,
  series: [{ name: 'image radius', kind: 'dots', size: 4, x: pre.map((p) => p.k), y: pre.map((p) => (Number.isFinite(p.r) ? Math.log10(p.r) : NaN)) }],
  desc: 'The radius of the image of the unit circle under each prefix of the word, on a logarithmic axis. Two prefixes send the circle to a straight line and are left blank.',
}), 'Figure 2. The same prefixes, now measured by what they do to the unit circle. The radius is exactly 1/|d² − c²| for an integer matrix of determinant 1, and by the end of the word it is 1/13091. The two missing points are the prefixes whose pole sits on the circle, so the image is a line and has no radius.');

// ---- Figure 3: circles go to circles
const ring = (m, n = 72) => {
  const x = [], y = [];
  for (let i = 0; i <= n; i++) { const t = (2 * Math.PI * i) / n; const p = mobApply(m, [Math.cos(t), Math.sin(t)]); if (!p) { x.push(NaN); y.push(NaN); continue; } x.push(p[0]); y.push(p[1]); }
  return { x, y };
};
const r0 = ring(ID), ra = ring(A), rb = ring(B), rab = ring(word('ab'));
const fig3 = figure(chart({
  title: 'Circles go to circles, under every word',
  xLabel: 'Real part', yLabel: 'Imaginary part',
  xDomain: [-1.4, 3.2], yDomain: [-1.3, 1.3], width: 560, height: 320,
  series: [
    { name: 'unit circle', x: r0.x, y: r0.y, colour: 'var(--muted)', dash: '4 4' },
    { name: 'under a', x: ra.x, y: ra.y },
    { name: 'under b', x: rb.x, y: rb.y },
    { name: 'under ab', x: rab.x, y: rab.y, colour: 'var(--ink)' },
  ],
  desc: 'The unit circle and its images under the two generators a and b and under the word ab, each drawn as the image of 72 points of the circle rather than from a circle formula.',
}), 'Figure 3. Each curve is 72 points of the unit circle pushed through a prefix of the word with the tool’s own mobApply. They come out as circles because that is what Möbius transformations do, and they shrink towards the attracting fixed point at −0.1133.');

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'convergents', fig1);
md = inject(md, 'collapse', fig2);
md = inject(md, 'circles', fig3);
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article
const W = word(WORD1);
console.log('Example 1 matrix', ent(W), 'det', mobDet(W)[0], 'trace', W.a[0] + W.d[0], 'a/c', (W.a[0] / W.c[0]).toFixed(12), '-11/97', (-11 / 97).toFixed(12));
let rev = ID; for (const ch of WORD1) rev = mobCompose(ch === 'a' ? A : B, rev);
console.log('right-to-left matrix', ent(rev), 'a/c', (rev.a[0] / rev.c[0]).toFixed(6));
console.log('a^2b^4ab', ent(word('aabbbbab')), '| b^2a^2b^3a', ent(word('bbaabbba')));
const minusMob = (t) => { let m = mob(1, t[t.length - 1], 0, 1); for (let i = t.length - 2; i >= 0; i--) m = mobCompose(mob(t[i], -1, 1, 0), m); return m; };
console.log('[0,8,2+z] as a matrix', ent(minusMob([0, 8, 2])), '| [4,6,z]', ent(minusMob([4, 6, 0])));
console.log('minus convergents of [0,9,6,2]:', CONV.map(([p, q]) => `${p}/${q}`).join(' '));
console.log('fixed points of the word', mobFixed(W).map((p) => p.map((v) => +v.toFixed(8))), 'pole', mobPole(W).map((v) => +v.toFixed(8)), '150/97 =', (150 / 97).toFixed(8));
console.log('image of the unit circle', JSON.stringify(mobCircle(W, [0, 0], 1)), '1/13091 =', (1 / 13091).toExponential(4));
console.log('|attracting fixed point - (-11/97)| =', Math.abs(mobFixed(W)[1][0] + 11 / 97).toExponential(2));
const pow = (m, k) => { let r = ID; for (let i = 0; i < k; i++) r = mobCompose(r, m); return r; };
console.log('a^3', ent(pow(A, 3)), '| a^-1 b', ent(mobCompose(mobInverse(A), B)), 'cubed', ent(pow(mobCompose(mobInverse(A), B), 3)));
console.log('x = -1/(z-1): trace', mob(0, -1, 1, -1).a[0] + mob(0, -1, 1, -1).d[0], 'x^3', ent(pow(mob(0, -1, 1, -1), 3)), '| y^3', ent(pow(mob(0, -1, 1, 1), 3)));
const P = [[0, 0], [1, 0], [2, 1], [-1, 2]];
console.log('cross ratio before', crossRatio(...P).map((v) => +v.toFixed(10)), 'after', crossRatio(...P.map((p) => mobApply(W, p))).map((v) => +v.toFixed(10)));
console.log('plus CF of -11/97 =', cfRational(-11n, 97n).join(', '), '| convergents', convergents(cfRational(-11n, 97n)).map((c) => `${c.p}/${c.q}`).join(' '));
console.log('fixed points of a', mobFixed(A).map((p) => p.map((v) => +v.toFixed(6))));
