// Figures for src/blog/discoveries/mixed-polarity-reversible-gates-three-input-functions.md
// The AND-OR side is the real tool's maths: src/lib/sci/logic.ts (Quine-McCluskey prime implicants plus an
// exact minimum cover), which powers the Logic simplifier. The reversible-gate side (positive-polarity
// Reed-Muller weight, and the minimal mixed-polarity XOR cover) is computed here by exhaustive search, since
// no fibub tool owns it yet; both are exact integer counts, not fits.
// Run: node scripts/blog-figures/mixed-polarity-reversible-gates-three-input-functions.mjs
import fs from 'node:fs';
import { minimise, literals, pattern, sopText, primeImplicants } from '../../src/lib/sci/logic.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mixed-polarity-reversible-gates-three-input-functions.md', import.meta.url);

// ---- positive-polarity Reed-Muller weight (= how many positive-control Toffoli gates a target needs)
const anfWeight = (f, n) => {
  const N = 1 << n, a = [];
  for (let i = 0; i < N; i++) a.push((f >> i) & 1);
  for (let b = 0; b < n; b++) for (let i = 0; i < N; i++) if (i & (1 << b)) a[i] ^= a[i ^ (1 << b)];
  return a.reduce((s, v) => s + v, 0);
};
// ---- the 3^n mixed-polarity product terms, as truth-table bit masks
const cubeMasks = (n) => {
  const N = 1 << n, out = [];
  const rec = (v, spec) => {
    if (v === n) { let m = 0; for (let x = 0; x < N; x++) { let ok = 1; for (let b = 0; b < n; b++) { const s = spec[b]; if (s === 1 && !((x >> b) & 1)) ok = 0; if (s === 0 && ((x >> b) & 1)) ok = 0; } if (ok) m |= 1 << x; } out.push(m); return; }
    for (const s of [-1, 0, 1]) rec(v + 1, [...spec, s]);
  };
  rec(0, []); return out;
};
// ---- fewest mixed-polarity cubes whose XOR is f: breadth-first over GF(2)^(2^n)
const esopDist = (n) => {
  const M = 1 << (1 << n), C = cubeMasks(n), d = new Int32Array(M).fill(-1);
  d[0] = 0; let fr = [0];
  while (fr.length) { const nx = []; for (const u of fr) for (const c of C) { const v = u ^ c; if (d[v] < 0) { d[v] = d[u] + 1; nx.push(v); } } fr = nx; }
  return d;
};

const table = (n) => {
  const N = 1 << n, M = 1 << N, d = esopDist(n), V = 'abcdef'.slice(0, n).split('');
  const rows = [];
  for (let f = 0; f < M; f++) {
    const on = []; for (let x = 0; x < N; x++) if ((f >> x) & 1) on.push(x);
    const r = minimise(V, on);
    rows.push({ f, anf: anfWeight(f, n), esop: d[f], sop: r.sop.length, lits: r.sop.reduce((s, c) => s + literals(c, n), 0), exact: r.exact,
                ones: on.length });
  }
  return rows;
};
const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);

const R2 = table(2), R3 = table(3);
const out = {
  n2: { anf: sum(R2, 'anf'), esop: sum(R2, 'esop'), sop: sum(R2, 'sop'), lits: sum(R2, 'lits'),
        improved: R2.filter((r) => r.esop < r.anf).length, balanced: R2.filter((r) => r.ones === 2).length, maxEsop: Math.max(...R2.map((r) => r.esop)) },
  n3: { anf: sum(R3, 'anf'), esop: sum(R3, 'esop'), sop: sum(R3, 'sop'), lits: sum(R3, 'lits'),
        improved: R3.filter((r) => r.esop < r.anf).length, balanced: R3.filter((r) => r.ones === 4).length, maxEsop: Math.max(...R3.map((r) => r.esop)) },
};
out.n2.cut = 100 * (1 - out.n2.esop / out.n2.anf);
out.n3.cut = 100 * (1 - out.n3.esop / out.n3.anf);
out.n3.sopVsEsop = { less: R3.filter((r) => r.sop < r.esop).length, equal: R3.filter((r) => r.sop === r.esop).length, more: R3.filter((r) => r.sop > r.esop).length };
out.n3.full = R3.filter((r) => r.anf === 8).map((r) => ({ f: r.f, esop: r.esop, sop: r.sop, on: r.ones }));
out.n3.hardest = (() => { const h = R3.filter((r) => r.esop === out.n3.maxEsop); const hist = {}; for (const r of h) hist[r.anf] = (hist[r.anf] || 0) + 1; return { count: h.length, anfHist: hist, maxAnf: Math.max(...h.map((r) => r.anf)) }; })();
out.n3.allExact = R3.every((r) => r.exact);

// the paper's worked function F = a AND NOT b, OR, b AND c  (a is the most significant variable)
const EQ = minimise(['a', 'b', 'c'], [3, 4, 5, 7]);
let fEq = 0; for (const m of [3, 4, 5, 7]) fEq |= 1 << m;
const d3 = esopDist(3);
out.eq = { sop: sopText(EQ.sop, ['a', 'b', 'c'], 'prime'), cubes: EQ.sop.map((c) => pattern(c, 3)),
           primes: primeImplicants([3, 4, 5, 7], [], 3).primes.map((c) => pattern(c, 3)),
           lits: EQ.sop.reduce((s, c) => s + literals(c, 3), 0), anf: anfWeight(fEq, 3), esop: d3[fEq], exact: EQ.exact };

// ---- Figure 1: mean gate counts against the positive-polarity count
const ks = [...Array(9).keys()];
const meanBy = (rows, key) => ks.map((k) => { const s = rows.filter((r) => r.anf === k); return s.length ? +(s.reduce((a, r) => a + r[key], 0) / s.length).toFixed(3) : NaN; });
const fig1 = chart({
  title: 'Three-input functions: what mixed polarity buys',
  desc: 'Mean minimal gate or term count against the positive-polarity Reed-Muller weight, over all 256 Boolean functions of three variables.',
  xLabel: 'Positive-control gates needed (Reed-Muller weight)', yLabel: 'Mean minimal count',
  xTicks: ks, xDomain: [0, 8], yDomain: [0, 8.4],
  series: [
    { name: 'No saving', x: ks, y: ks, dash: '4 4', colour: 'var(--muted)' },
    { name: 'Mixed polarity', x: ks, y: meanBy(R3, 'esop') },
    { name: 'AND-OR terms', x: ks, y: meanBy(R3, 'sop') },
  ],
});
// ---- Figure 2: how many of the 256 functions need each count
const hist = (rows, key) => ks.map((k) => rows.filter((r) => r[key] === k).length);
const fig2 = chart({
  title: 'How many of the 256 functions need each count',
  desc: 'Number of three-variable Boolean functions needing each gate or term count, for positive-control only, mixed polarity and minimal AND-OR.',
  xLabel: 'Gates or product terms', yLabel: 'Functions', xTicks: ks, xDomain: [0, 8],
  series: [
    { name: 'Positive only', x: ks, y: hist(R3, 'anf'), kind: 'step' },
    { name: 'Mixed polarity', x: ks, y: hist(R3, 'esop'), kind: 'step' },
    { name: 'AND-OR SOP', x: ks, y: hist(R3, 'sop'), kind: 'step' },
  ],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'saving', figure(fig1, 'Over all 256 three-variable functions, grouped by how many positive-control Toffoli gates the target needs. The dashed line is no saving. Mixed-polarity controls never cost more, and the minimal AND-OR cover never beats them.'));
md = inject(md, 'hist', figure(fig2, 'The positive-control curve is the binomial C(8, k) exactly, because the Reed-Muller coefficients are a free choice of subset. Mixed polarity never needs more than three gates.'));
fs.writeFileSync(ART, md);
console.log(JSON.stringify(out, null, 1));
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
