// Figures for src/blog/discoveries/graphical-stirling-numbers-mycielskian-of-a-star.md.
// Two independent routes to the graphical Stirling numbers S(G; k):
//   (a) the paper's closed forms, built from the Stirling triangle of the Combinatorics calculator
//       (src/lib/sci/combinatorics.ts: stirling2, bell, choose);
//   (b) the chromatic polynomial from the Graph colouring tool (src/lib/sci/graph-colouring.ts),
//       turned into the falling-factorial basis with the same Stirling triangle.
// Run: node scripts/blog-figures/graphical-stirling-numbers-mycielskian-of-a-star.mjs
import fs from 'node:fs';
import { stirling2, bell, choose } from '../../src/lib/sci/combinatorics.ts';
import { makeGraph, edgesOf, chromaticPolynomial, chiFromPoly } from '../../src/lib/sci/graph-colouring.ts';
import { chart, figure, inject } from './svg.mjs';

const S2 = stirling2(80), B = bell(80);
const s2 = (n, k) => (n < 0 || k < 0 || n >= S2.length ? 0n : (S2[n][k] ?? 0n));

/** S(G; j) from the chromatic polynomial: P(G, k) = sum_i a_i k^i and k^i = sum_j S(i, j) (k)_j. */
function graphicalStirling(g, budget = 4_000_000) {
  const p = chromaticPolynomial(g, budget);
  if (!p) return null;
  const out = [];
  for (let j = 0; j <= g.names.length; j++) { let s = 0n; p.forEach((a, i) => { s += a * s2(i, j); }); out.push(s); }
  return { S: out, chi: chiFromPoly(p) };
}
/** The paper's Theorem 1, formula (4): a convolution of Stirling numbers over the partite classes. */
function multipartiteFormula(parts, k) {
  let total = 0n;
  const rec = (i, left, prod) => {
    if (i === parts.length) { if (left === 0) total += prod; return; }
    for (let j = 1; j <= left; j++) { const v = s2(parts[i], j); if (v === 0n) continue; rec(i + 1, left - j, prod * v); }
  };
  rec(0, k, 1n);
  return total;
}
/** The paper's formula (3) for the Mycielskian of the n-vertex star. */
const starMycFormula = (n, q) => {
  let s = s2(2 * n - 1, q - 2);
  for (let a = 0; a <= n - 1; a++) s += 2n * choose(n - 1, a) * s2(2 * n - 2 - a, q - 2);
  return s;
};

const completeMultipartite = (parts) => {
  const names = [], owner = [];
  parts.forEach((sz, pi) => { for (let i = 0; i < sz; i++) { names.push(`p${pi + 1}.${i + 1}`); owner.push(pi); } });
  const E = [];
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (owner[i] !== owner[j]) E.push([i, j]);
  return makeGraph(names, E);
};
const star = (n) => makeGraph(Array.from({ length: n }, (_, i) => 's' + (i + 1)), Array.from({ length: n - 1 }, (_, i) => [0, i + 1]));
function mycielskian(g) {
  const n = g.names.length, names = [];
  for (let i = 0; i < n; i++) names.push('v' + (i + 1));
  for (let i = 0; i < n; i++) names.push('u' + (i + 1));
  names.push('w');
  const E = [...edgesOf(g)];
  for (let i = 0; i < n; i++) for (const j of g.adj[i]) E.push([i, n + j]);
  for (let i = 0; i < n; i++) E.push([n + i, 2 * n]);
  return makeGraph(names, E);
}

// ---- 1. complete multipartite graphs: formula (4) and B(G) = prod B(n_i) ----
const SETS = [[2, 2], [3, 2], [3, 3], [2, 2, 2], [4, 3], [5, 2], [1, 2, 3], [4, 4], [3, 3, 3]];
let okForm = 0, okBell = 0;
for (const parts of SETS) {
  const g = completeMultipartite(parts), gs = graphicalStirling(g), V = g.names.length;
  const f = []; for (let k = 0; k <= V; k++) f.push(multipartiteFormula(parts, k));
  const same = f.every((v, k) => v === (gs.S[k] ?? 0n));
  const Bg = gs.S.reduce((a, b) => a + b, 0n), Bp = parts.reduce((a, n) => a * B[n], 1n);
  if (same) okForm++; if (Bg === Bp) okBell++;
  console.log(`K(${parts.join(',')}) on ${V} vertices: formula (4) = chromatic polynomial: ${same} | S(G;k) = ${gs.S.slice(1).join(', ')} | chi = ${gs.chi} | B(G) = ${Bg}, prod B(n_i) = ${Bp} ${Bg === Bp ? 'equal' : 'DIFFER'}`);
}
console.log(`formula (4) matched on ${okForm} of ${SETS.length} graphs; B(G) = prod B(n_i) on ${okBell} of ${SETS.length}`);

// ---- 2. the three corollaries ----
console.log('n | Cor.1 S(K(n,n);4) | formula | Cor.2 S(K(n,n);5) | formula | Cor.3 S(K(n,n,n);5) | formula');
let okCor = 0, nCor = 0;
for (let n = 1; n <= 8; n++) {
  const c1 = 2 - 2 ** (n + 1) + 3 ** (n - 1) + 4 ** (n - 1);
  const c2 = 6 ** (n - 1) - (5 / 3) * 4 ** (n - 1) - 2 * 3 ** (n - 1) + 2 ** (n + 1) - 4 / 3;
  const c3 = (18 - 18 * 2 ** n + 2 * 3 ** n + 3 * 4 ** n) / 4;
  const f1 = Number(multipartiteFormula([n, n], 4)), f2 = Number(multipartiteFormula([n, n], 5)), f3 = Number(multipartiteFormula([n, n, n], 5));
  const good = [c1 === f1, Math.abs(c2 - f2) < 1e-6, c3 === f3];
  nCor += 3; okCor += good.filter(Boolean).length;
  console.log(`${n} | ${c1} | ${f1} ${good[0] ? 'ok' : 'X'} | ${c2} | ${f2} ${good[1] ? 'ok' : 'X'} | ${c3} | ${f3} ${good[2] ? 'ok' : 'X'}`);
}
console.log(`corollaries 1 to 3: ${okCor} of ${nCor} values agree`);
console.log('Corollary 2 has the non-integer coefficients -5/3 and -4/3; 4^(n-1) = 1 mod 3, so -(5*4^(n-1) + 4)/3 is a whole number for every n:',
  [1, 2, 3, 4, 5, 6, 7, 8].every((n) => (5 * 4 ** (n - 1) + 4) % 3 === 0));

// ---- 3. the Mycielskian of a star ----
const PAPER_B = { 2: 11n, 3: 106n, 4: 1695n, 5: 39325n };
const bigLog10 = (x) => { const s = x.toString(); return s.length - 1 + Math.log10(Number(s.slice(0, 15)) / 10 ** (Math.min(15, s.length) - 1)); };
const ns = [], logB = [], paperN = [], paperLog = [];
let okMyc = 0, nMyc = 0;
for (let n = 2; n <= 12; n++) {
  const V = 2 * n + 1;
  const f = []; for (let q = 0; q <= V; q++) f.push(starMycFormula(n, q));
  const Bf = f.reduce((a, b) => a + b, 0n);
  let viaPoly = null;
  if (n <= 7) { const g = mycielskian(star(n)); const gs = graphicalStirling(g); if (gs) viaPoly = gs; }
  const same = viaPoly ? f.every((v, q) => v === (viaPoly.S[q] ?? 0n)) : null;
  if (same !== null) { nMyc++; if (same) okMyc++; }
  ns.push(n); logB.push(bigLog10(Bf));
  if (PAPER_B[n] !== undefined) { paperN.push(n); paperLog.push(bigLog10(PAPER_B[n])); }
  console.log(`M(St_${n}): ${V} vertices, ${n <= 7 ? edgesOf(mycielskian(star(n))).length : 4 * n - 3} edges | formula (3) = chromatic polynomial: ${same} | S(;3) = ${f[3]} (2^n+1 = ${2 ** n + 1}) | S(;2n) = ${f[2 * n]} (2n^2-3n+3 = ${2 * n * n - 3 * n + 3}) | S(;2n+1) = ${f[2 * n + 1]} | B = ${Bf}${PAPER_B[n] !== undefined ? ` (paper ${PAPER_B[n]}, ${Bf === PAPER_B[n] ? 'equal' : 'DIFFERS'})` : ''}`);
}
console.log(`formula (3) matched the chromatic polynomial on ${okMyc} of ${nMyc} graphs we could build the polynomial for`);
console.log('S(;3) = 2^n+1 for n = 2..12:', ns.every((n) => starMycFormula(n, 3) === BigInt(2 ** n + 1)));
console.log('S(;2n) = 2n^2-3n+3 for n = 2..12:', ns.every((n) => starMycFormula(n, 2 * n) === BigInt(2 * n * n - 3 * n + 3)));
console.log('S(;2n+1) = 1 (all singletons) for n = 2..12:', ns.every((n) => starMycFormula(n, 2 * n + 1) === 1n));
console.log('S(;2) = 0 for n = 2..12, so every one of these graphs needs 3 colours:', ns.every((n) => starMycFormula(n, 2) === 0n));

// ---- figures ----
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const sup = (v) => (v === 0 ? '1' : '10' + String(Math.round(v)).split('').map((d) => SUP[+d]).join(''));
let md = fs.readFileSync(new URL('../../src/blog/discoveries/graphical-stirling-numbers-mycielskian-of-a-star.md', import.meta.url), 'utf8');

md = inject(md, 'bell', figure(chart({
  title: 'Graphical Bell number of the Mycielskian of an n-vertex star',
  xLabel: 'n (vertices of the star)', yLabel: 'B(M(St n)), log scale',
  xTicks: ns, xFmt: (v) => String(v),
  yTicks: [2, 5, 8, 11, 14, 17], yFmt: sup,
  series: [
    { name: 'formula (3)', x: ns, y: logB, kind: 'line' },
    { name: 'paper', x: paperN, y: paperLog, kind: 'dots', size: 3.2 },
  ],
  desc: 'Graphical Bell number of the Mycielskian of the n-vertex star on a log scale, from the paper\'s formula, with the four values the paper prints marked.',
}), 'The number of ways to split the vertices of M(St n) into independent sets. The paper prints the first four (11, 106, 1695 and 39,325, the dots); the same formula, summed with the Combinatorics calculator’s Stirling triangle, carries on past them.'));

const profiles = [3, 4, 5, 6].map((n) => {
  const V = 2 * n, xs = [], ys = [];
  for (let k = 1; k <= V; k++) { const v = multipartiteFormula([n, n], k); if (v > 0n) { xs.push(k); ys.push(bigLog10(v)); } }
  return { name: `n = ${n}`, x: xs, y: ys, kind: 'line' };
});
md = inject(md, 'profile', figure(chart({
  title: 'Proper partitions of K(n, n) by number of blocks',
  xLabel: 'blocks k', yLabel: 'S(K(n,n); k), log scale',
  xTicks: [2, 4, 6, 8, 10, 12], xFmt: (v) => String(v),
  yTicks: [0, 2, 4, 6, 8], yFmt: sup,
  series: profiles,
  vlines: [{ x: 4, text: 'Cor. 1' }, { x: 5, text: 'Cor. 2', dy: 14 }],
  desc: 'Number of proper partitions of the complete bipartite graph K(n, n) into k blocks, for n from 3 to 6, on a log scale.',
}), 'The whole distribution, not just the two values the paper gives closed forms for. The count rises to a peak near k = n + 1 and falls to exactly 1 at k = 2n, where every vertex is its own block.'));

fs.writeFileSync(new URL('../../src/blog/discoveries/graphical-stirling-numbers-mycielskian-of-a-star.md', import.meta.url), md);
console.log('charts written');
