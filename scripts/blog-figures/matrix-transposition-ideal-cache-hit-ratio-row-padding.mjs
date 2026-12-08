// Figures for src/blog/discoveries/matrix-transposition-ideal-cache-hit-ratio-row-padding.md, made with the maths
// of the Cache simulator (src/lib/sci/cache.ts: simulate(), which classes every miss as compulsory, capacity or
// conflict). Run: node scripts/blog-figures/matrix-transposition-ideal-cache-hit-ratio-row-padding.mjs
import fs from 'node:fs';
import { simulate } from '../../src/lib/sci/cache.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/matrix-transposition-ideal-cache-hit-ratio-row-padding.md', import.meta.url);

// ---------------------------------------------------------------------------
// The paper: Pedro-Zapater A, Rodriguez C, Segarra J, Gran Tejero R, Vinals-Yufera V (2020),
// "Ideal and Predictable Hit Ratio for Matrix Transposition in Data Caches", Mathematics 8(2): 184,
// doi:10.3390/math8020184, CC BY 4.0. Its closed forms for the ideal hit ratio, with L = elements per
// cache line, N = matrix side and r = N mod L. Written out from the paper's equations (1) to (4).
const ASYMPTOTE = (L) => 1 - 1 / (2 * L);
function published(N, L) {
  const r = N % L;
  if (r === 0) return 1 - 1 / (2 * L) - 1 / (2 * L * (N - 1));
  if (r === 1) return 1 - 1 / (2 * L) - 1 / (2 * N);
  return 1 - 1 / (2 * L) - (1 + L - r) / (2 * L * (N - 1));
}

// ---------------------------------------------------------------------------
// OUR trace generator (not the paper's code): an in-place transposition of an N x N matrix.
// For every pair i < j the program reads A[i][j] and A[j][i] and writes both back, so each
// off-diagonal element is read once and written once: 2N(N-1) accesses in all.
// `stride` is the distance in elements from the start of one row to the start of the next:
// stride = N is a plain contiguous array, stride = ceil(N/L)*L pads every row to a line boundary.
function transposeTrace(N, elem, stride) {
  const at = (i, j) => (i * stride + j) * elem, out = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) out.push(at(i, j), at(j, i), at(i, j), at(j, i));
  return out;
}
// Tiled version: swap T x T blocks of tiles, transposing the diagonal tiles in place.
function tiledTrace(N, elem, stride, T) {
  const at = (i, j) => (i * stride + j) * elem, out = [], nt = Math.ceil(N / T);
  for (let bi = 0; bi < nt; bi++) for (let bj = bi; bj < nt; bj++)
    for (let i = bi * T; i < Math.min(N, (bi + 1) * T); i++) for (let j = bj * T; j < Math.min(N, (bj + 1) * T); j++) {
      if (bi === bj && j <= i) continue;
      out.push(at(i, j), at(j, i), at(i, j), at(j, i));
    }
  return out;
}

// Run a trace through the real tool. `ways` = 'full' with a cache big enough for the whole array gives the
// IDEAL hit ratio: every miss is compulsory, so the misses are exactly the lines the program touches.
function run(trace, line, size, ways = 'full') {
  const r = simulate(trace, { size, block: line, ways, policy: 'lru', hit: 1 }, null, 100);
  return { n: r.n, hits: r.l1.hits, misses: r.l1.misses, compulsory: r.l1.compulsory, conflict: r.l1.conflict, capacity: r.l1.capacity, H: r.l1.hits / r.n, blocks: r.g1.blocks, sets: r.g1.sets };
}
const bigEnough = (trace, line) => { let s = line; while (s < (Math.max(...trace) + line) * 2) s *= 2; return s; };
const ideal = (N, L, elem, padded) => {
  const stride = padded ? Math.ceil(N / L) * L : N, line = L * elem;
  const t = transposeTrace(N, elem, stride);
  return run(t, line, bigEnough(t, line));
};

const ELEM = 4; // 4-byte elements (our choice: a 32-bit float or int)
const LS = [4, 8, 16];
const NS = []; for (let N = 12; N <= 72; N++) NS.push(N);

// Chart 1: the tool's ideal hit ratio against the paper's closed forms, for three line lengths.
const sim = LS.map((L) => NS.map((N) => ideal(N, L, ELEM, true).H));
const eqs = LS.map((L) => NS.map((N) => published(N, L)));
const worst = LS.map((L, k) => Math.max(...NS.map((_, i) => Math.abs(sim[k][i] - eqs[k][i]))));

// Chart 2: the same simulation on a plain contiguous array, as a gap in percentage points.
const contig = LS.map((L) => NS.map((N) => ideal(N, L, ELEM, false).H));
const gap = LS.map((L, k) => NS.map((_, i) => 100 * (contig[k][i] - eqs[k][i])));

// Chart 3: a tiled transposition in a finite cache. N = 64, tile T = 8 = L, S = 16 sets, ways swept.
const N3 = 64, T3 = 8, L3 = 8, S3 = 16, line3 = L3 * ELEM;
const tt = tiledTrace(N3, ELEM, Math.ceil(N3 / L3) * L3, T3);
const WAYS = [1, 2, 4, 8, 16];
const ways = WAYS.map((W) => run(tt, line3, S3 * W * line3, W === 1 ? 1 : W));
const idealH = published(N3, L3);

// A small worked case for "Check it yourself": N = 6, L = 4, 4-byte elements, rows padded to 8.
const small = (() => {
  const t = transposeTrace(6, 4, 8);
  return { trace: t, res: run(t, 16, 256), eq: published(6, 4) };
})();

const say = (x, d = 6) => Number(x.toFixed(d));
console.log('worst |simulated - published| (padded rows):', worst.map((w) => w.toExponential(2)).join(', '));
LS.forEach((L, k) => console.log(`L=${L}: asymptote ${say(ASYMPTOTE(L))}, largest contiguous-vs-published gap ${say(Math.max(...gap[k]), 4)} points`));
console.log('tiled N=64 T=8 S=16:', ways.map((w, i) => `W=${WAYS[i]} H=${say(w.H)} conflict=${w.conflict}`).join(' | '), 'ideal', say(idealH));
console.log('small case N=6: accesses', small.res.n, 'misses', small.res.misses, 'H', say(small.res.H), 'published', say(small.eq));
console.log('first 12 addresses:', small.trace.slice(0, 12).join(' '));
console.log('all 60 addresses:', small.trace.join(' '));

// ---------------------------------------------------------------------------
const c1 = chart({
  title: 'Ideal hit ratio for an in-place transposition',
  xLabel: 'Matrix side N (elements)', yLabel: 'Hit ratio',
  desc: 'Simulated ideal hit ratios for matrix transposition at 4, 8 and 16 elements per cache line, with the published closed forms drawn through them. The dots sit on the lines at every N.',
  yDomain: [0.855, 0.975],
  series: [
    ...LS.map((L, k) => ({ name: `${L} elements per line`, x: NS, y: eqs[k], kind: 'line' })),
    ...LS.map((L, k) => ({ x: NS.filter((_, i) => i % 3 === 0), y: sim[k].filter((_, i) => i % 3 === 0), kind: 'dots', size: 2.6, noLegend: true, colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][k] })),
  ],
  hlines: LS.map((L) => ({ y: ASYMPTOTE(L), text: `1 - 1/${2 * L}` })),
});

const c2 = chart({
  title: 'A contiguous array beats the published formula',
  xLabel: 'Matrix side N (elements)', yLabel: 'Hit ratio gap (percentage points)',
  desc: 'The gap between the ideal hit ratio of a plain contiguous array and the published formula, in percentage points, against matrix side. It is zero when the line length divides N and positive otherwise, by up to 1.3 points.',
  series: LS.map((L, k) => ({ name: `${L} elements per line`, x: NS, y: gap[k], kind: 'line' })),
  hlines: [{ y: 0, text: 'rows padded to a line' }],
});

const c3 = chart({
  title: 'Tiled transposition: how many ways it takes',
  xLabel: 'Ways (log2)', yLabel: 'Hit ratio',
  desc: 'Hit ratio of a tiled in-place transposition of a 64 by 64 matrix in a 16-set cache, against the number of ways. One and two ways leave thousands of conflict misses; four ways reaches the ideal hit ratio exactly.',
  xTicks: [0, 1, 2, 3, 4], xFmt: (t) => String(2 ** t),
  series: [{ name: 'Simulated', x: WAYS.map((w) => Math.log2(w)), y: ways.map((w) => w.H), kind: 'line' },
           { name: 'Simulated', x: WAYS.map((w) => Math.log2(w)), y: ways.map((w) => w.H), kind: 'dots', size: 3, noLegend: true }],
  hlines: [{ y: idealH, text: `ideal ${say(idealH, 4)}` }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ideal', figure(c1, 'Figure 1. The ideal hit ratio of an in-place transposition, simulated with the Cache simulator’s own engine in a cache large enough that every miss is compulsory, with each matrix row padded to a cache-line boundary. The three lines are the paper’s closed forms; the dots are the simulation. The dashed lines are the paper’s asymptote 1 - 1/(2L).'));
md = inject(md, 'gap', figure(c2, 'Figure 2. The same simulation on a plain contiguous array, minus the published formula, in percentage points. Where the line length divides N the two agree exactly; otherwise an unpadded array shares lines between rows and does better than the formula allows.'));
md = inject(md, 'ways', figure(c3, 'Figure 3. A tiled in-place transposition of a 64 by 64 matrix (tile 8, 32-byte lines, 16 sets, LRU) as the ways increase. Our tiling needs four ways to reach the ideal hit ratio; the simulator reports every remaining miss as a conflict miss.'));
fs.writeFileSync(ART, md);
console.log('charts written into', ART.pathname);
