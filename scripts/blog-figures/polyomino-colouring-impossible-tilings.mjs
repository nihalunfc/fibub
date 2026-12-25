// Figures for src/blog/discoveries/polyomino-colouring-impossible-tilings.md
// Every domino count is the Aztec diamond tool's own maths (src/lib/sci/aztec-diamond.ts): countTilings is an
// exact transfer-matrix count in big integers, countAztec the closed form 2^(n(n+1)/2), and lnKasteleyn the
// Kasteleyn-Temperley-Fisher product. The free-polyomino enumeration and the checkerboard parities are written
// here, since no fibub tool enumerates polyominoes.
// Run: node scripts/blog-figures/polyomino-colouring-impossible-tilings.mjs
import fs from 'node:fs';
import { countTilings, countAztec, lnKasteleyn, entropyPerSquare, CATALAN, inside } from '../../src/lib/sci/aztec-diamond.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/polyomino-colouring-impossible-tilings.md', import.meta.url);

// ---- free polyominoes of n cells, with their checkerboard imbalance
const freePolyominoes = (n) => {
  const seen = new Set(), out = [];
  const norm = (cs) => { const mx = Math.min(...cs.map((c) => c[0])), my = Math.min(...cs.map((c) => c[1]));
    return cs.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((c) => c.join(',')).join(' '); };
  const syms = (cs) => { const r = []; let c = cs; for (let i = 0; i < 4; i++) { c = c.map(([x, y]) => [y, -x]); r.push(c, c.map(([x, y]) => [-x, y])); } return r; };
  const grow = (cs) => { const s = new Set(cs.map((c) => c.join(','))), nb = new Set();
    for (const [x, y] of cs) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!s.has(k)) nb.add(k); }
    return [...nb].map((k) => k.split(',').map(Number)); };
  const rec = (cs) => { const k = syms(cs).map(norm).sort()[0]; if (seen.has(k)) return; seen.add(k);
    if (cs.length === n) { out.push(cs); return; } for (const p of grow(cs)) rec([...cs, p]); };
  rec([[0, 0]]); return out;
};
const imbalance = (cs) => { const e = cs.filter(([x, y]) => (((x + y) % 2) + 2) % 2 === 0).length; return Math.abs(2 * e - cs.length); };
const polyStats = [4, 5, 6].map((n) => { const ps = freePolyominoes(n), h = {};
  for (const p of ps) { const d = imbalance(p); h[d] = (h[d] || 0) + 1; }
  return { n, free: ps.length, hist: h, odd: Object.entries(h).filter(([d]) => +d > 0).reduce((a, [, v]) => a + v, 0) }; });

// ---- the paper's four instances, as the tool counts them
const board = (rows, cols, holes) => { const b = new Array(rows * cols).fill(false); for (const [r, c] of holes) b[r * cols + c] = true; return countTilings(rows, cols, b); };
const diamond = (dropCentre) => { const M = 11, b = new Array(M * M).fill(true); let cells = 0, even = 0;
  for (let x = -5; x <= 5; x++) for (let y = -5; y <= 5; y++) if (Math.abs(x) + Math.abs(y) <= 5) { if (dropCentre && x === 0 && y === 0) continue; b[(x + 5) * M + (y + 5)] = false; cells++; if ((((x + y) % 2) + 2) % 2 === 0) even++; }
  return { cells, even, odd: cells - even, imbalance: Math.abs(2 * even - cells), tilings: countTilings(M, M, b).toString() }; };

const instances = {
  full8: board(8, 8, []).toString(),
  oppositeCorners: board(8, 8, [[0, 0], [7, 7]]).toString(),
  edgeCorners: board(8, 8, [[0, 0], [7, 0]]).toString(),
  middleSame: board(8, 8, [[3, 3], [4, 4]]).toString(),
  middleOpposite: board(8, 8, [[3, 3], [3, 4]]).toString(),
  diamond61: diamond(false), diamond60: diamond(true),
};
// Aztec diamonds: the transfer-matrix count against the closed form
const aztec = [2, 3, 4, 5].map((n) => { const M = 2 * n, b = new Array(M * M).fill(true); let cells = 0;
  for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) if (inside(i, j, n)) { b[(i + n) * M + (j + n)] = false; cells++; }
  return { n, cells, expected: 2 * n * (n + 1), counted: countTilings(M, M, b).toString(), closed: countAztec(n).toString() }; });

// ---- Figure 1: how the exact count grows, against the bulk entropy
const ns = Array.from({ length: 12 }, (_, i) => i + 1);
const lg = (r) => ns.map((c) => +(Number(lnKasteleyn(r, c)) / Math.LN10).toFixed(4));
const exact = (r) => ns.map((c) => { const t = countTilings(r, c); return t === 0n ? NaN : +(Math.log10(Number(t))).toFixed(4); });
const fig1 = chart({
  title: 'Exact domino-tiling counts against the bulk entropy',
  desc: 'Base-ten logarithm of the number of domino tilings of an r by c board, for r = 4, 6 and 8, with the Catalan-over-pi entropy line.',
  xLabel: 'columns c', yLabel: 'log₁₀ (number of tilings)', xTicks: ns, xDomain: [1, 12],
  series: [
    { name: '4 rows', x: ns, y: exact(4) },
    { name: '6 rows', x: ns, y: exact(6) },
    { name: '8 rows', x: ns, y: exact(8) },
    { name: 'Catalan/π, 8 rows', x: ns, y: ns.map((c) => +((entropyPerSquare * 8 * c) / Math.LN10).toFixed(4)), dash: '4 4', colour: 'var(--muted)' },
  ],
});
// ---- Figure 2: remove one corner and one other square of the 8 by 8 board
const same = { x: [], y: [] }, opp = { x: [], y: [] };
for (let k = 1; k < 64; k++) { const r = k >> 3, c = k & 7;
  const t = Number(board(8, 8, [[0, 0], [r, c]])) / 1e6;
  ((r + c) % 2 === 0 ? same : opp).x.push(k); ((r + c) % 2 === 0 ? same : opp).y.push(+t.toFixed(4)); }
const fig2 = chart({
  title: 'Take one corner and one other square from a chessboard',
  desc: 'Number of domino tilings of the 8 by 8 board with cell 0 and one other cell removed, against the index of the second cell, split by chessboard colour.',
  xLabel: 'index of the second removed square (row × 8 + column)', yLabel: 'tilings (millions)',
  xTicks: [0, 8, 16, 24, 32, 40, 48, 56, 63], xDomain: [0, 63], yDomain: [-0.3, 6.8],
  series: [
    { name: 'same colour as the corner', x: same.x, y: same.y, kind: 'dots', size: 2.6 },
    { name: 'opposite colour', x: opp.x, y: opp.y, kind: 'dots', size: 2.6 },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'growth', figure(fig1, 'Exact counts from the tool, in big integers, for boards up to 8 by 12. The dashed line is the bulk entropy per square, Catalan’s constant over π; a finite board always falls short of it because of its edges. Odd-area boards have no tilings and leave gaps in the curves.'));
md = inject(md, 'parity', figure(fig2, 'Every square the same colour as the removed corner gives exactly zero tilings — all 31 of them. Every square of the opposite colour gives between 0.68 and 6.49 million. That is the paper’s colouring argument, counted rather than argued.'));
fs.writeFileSync(ART, md);
console.log(JSON.stringify({ polyStats, instances, aztec,
  entropy: { catalanOverPi: entropyPerSquare, CATALAN, at8x12: Number(lnKasteleyn(8, 12)) / 96, at12x12: Number(lnKasteleyn(12, 12)) / 144, at100: Number(lnKasteleyn(100, 100)) / 10000 },
  sameZero: same.y.every((v) => v === 0), sameCount: same.y.length, oppCount: opp.y.length,
  oppMin: Math.min(...opp.y), oppMax: Math.max(...opp.y) }, (k, v) => (typeof v === 'bigint' ? v.toString() : v), 1));
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
