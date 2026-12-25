// Figures for src/blog/discoveries/pristimantis-16s-distance-matrix-tree-and-one-impossible-standard-deviation.md,
// made with the maths of the Tree builder (src/lib/sci/treebuild.ts: nj, upgma, patristic, edgesNewick, distance).
// Run: node scripts/blog-figures/pristimantis-16s-distance-matrix-tree-and-one-impossible-standard-deviation.mjs
import fs from 'node:fs';
import { nj, upgma, patristic, edgesNewick, distance } from '../../src/lib/sci/treebuild.ts';
import { chart, figure, inject, watermark, mark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pristimantis-16s-distance-matrix-tree-and-one-impossible-standard-deviation.md', import.meta.url);

// Inputs: Loza-Carvajal, Yanez-Munoz, Quilumbaquin and Ortega-Andrade (2025), PeerJ 13: e20512,
// doi:10.7717/peerj.20512 (CC BY 4.0), Table 1: 16S uncorrected p-distances between six species.
// Below the diagonal, the mean in per cent; above the diagonal, the min-max range with its standard deviation.
const NAMES = ['P. paganus', 'P. bicantus', 'P. marcoreyesi', 'P. nelsongalloi', 'P. sacharuna', 'P. tungurahua'];
const SHORT = ['paganus', 'bicantus', 'marcoreyesi', 'nelsongalloi', 'sacharuna', 'tungurahua'];
// [i, j, mean %, min, max, sd]; min/max/sd are the fractions the paper prints (null where it prints one value).
const CELLS = [
  [0, 1, 6.5, 0.031, 0.08, 0.01], [0, 2, 2.8, 0.024, 0.031, 0.002], [0, 3, 7.5, 0.036, 0.105, 0.015],
  [0, 4, 4.5, 0.032, 0.077, 0.013], [0, 5, 5.2, 0.046, 0.076, 0.01], [1, 2, 7.2, 0.051, 0.086, 0.01],
  [1, 3, 6.4, 0.034, 0.11, 0.015], [1, 4, 4.8, 0.047, 0.051, 0.002], [1, 5, 6.2, 0.025, 0.072, 0.011],
  [2, 3, 8.4, 0.074, 0.103, 0.01], [2, 4, 5.8, 0.058, 0.058, null], [2, 5, 6.9, 0.044, 0.091, 0.015],
  [3, 4, 4.5, 0.039, 0.056, 0.01], [3, 5, 6.6, 0.029, 0.093, 0.015], [4, 5, 4.7, 0.047, 0.047, null],
];
const SITES_16S = 1234; // the paper's 16S partition, positions 1-1234 of the 64-terminal matrix

const n = NAMES.length;
const D = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : 0)));
for (const [i, j, mean] of CELLS) { D[i][j] = D[j][i] = mean / 100; }
const r = (v, k = 3) => +v.toFixed(k);

// 1. Is the table self-consistent? Each below-diagonal mean must sit inside the above-diagonal range.
const inRange = CELLS.map(([i, j, mean, min, max]) => ({ pair: `${SHORT[i]}-${SHORT[j]}`, mean, ok: mean / 100 >= min - 1e-12 && mean / 100 <= max + 1e-12 }));

// 2. Is it a metric? Every triangle must have non-negative slack.
let tight = Infinity, tightAt = null, worst = 0, worstAt = null;
for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) {
  if (i === j || i === k || j === k) continue;
  const slack = D[i][k] + D[k][j] - D[i][j];
  if (slack < tight) { tight = slack; tightAt = [SHORT[i], SHORT[k], SHORT[j]]; }
  if (slack < worst) { worst = slack; worstAt = [SHORT[i], SHORT[k], SHORT[j]]; }
}

// 3. Build both trees, and test additivity by comparing tip-to-tip distances with the table.
const edges = nj(D), njNewick = edgesNewick(edges, SHORT), upNewick = upgma(D, SHORT);
const P = patristic(edges, n);
const fit = CELLS.map(([i, j, mean]) => ({ pair: `${SHORT[i]}-${SHORT[j]}`, printed: mean, tree: r(P[i][j] * 100), dev: r(P[i][j] * 100 - mean) }));
const rms = Math.sqrt(fit.reduce((s, f) => s + f.dev ** 2, 0) / fit.length);
const maxDev = fit.reduce((a, f) => (Math.abs(f.dev) > Math.abs(a.dev) ? f : a), fit[0]);
const negative = edges.filter((e) => e.len < 0).length;

// 4. Jukes-Cantor correction, through the tool's own distance(): p-distances understate real divergence.
const jc = (p) => distance({ sites: SITES_16S, diff: Math.round(p * SITES_16S), ts: 0, tv: 0 }, 'jc');
const DJ = D.map((row) => row.map((v) => (v === 0 ? 0 : jc(v))));
const jcNj = edgesNewick(nj(DJ), SHORT), jcUp = upgma(DJ, SHORT);
const topo = (s) => s.replace(/:[-\d.e]+/g, '');
// Compare two trees by their splits, so that a rooted and an unrooted drawing of the same tree agree.
function splits(newick) {
  const out = new Set(); const stack = [[]];
  for (const tok of newick.replace(/:[-\d.e]+/g, '').replace(/;/g, '').match(/\(|\)|,|[^(),]+/g)) {
    if (tok === '(') stack.push([]);
    else if (tok === ')') { const kids = stack.pop().sort(); stack[stack.length - 1].push(...kids); if (kids.length > 1 && kids.length < SHORT.length - 1) out.add(kids.join('|')); }
    else if (tok !== ',') stack[stack.length - 1].push(tok.trim());
  }
  // A split and its complement are the same split on an unrooted tree.
  const all = [...SHORT].sort();
  return new Set([...out].map((s) => { const a = s.split('|'), b = all.filter((x) => !a.includes(x)); return [a.join('|'), b.sort().join('|')].sort()[0]; }));
}
const sameSplits = (a, b) => { const A = splits(a), B = splits(b); return A.size === B.size && [...A].every((s) => B.has(s)); };
const inflation = [0.024, 0.028, 0.045, 0.058, 0.084, 0.11].map((p) => ({ p, jc: r(jc(p), 5), pct: r((jc(p) / p - 1) * 100, 2) }));

// 5. Does each printed standard deviation fit its own mean, minimum and maximum?
// Popoviciu's bound: for values in [min, max] with mean m, the population variance is at most (m-min)(max-m).
// A sample standard deviation (n-1 in the denominator) is larger by sqrt(n/(n-1)), so an SD above the bound
// puts a ceiling on how many comparisons there can have been.
const sdAudit = CELLS.filter(([, , , , , sd]) => sd !== null).map(([i, j, mean, min, max, sd]) => {
  let cap = 0; // the most generous bound allowed by rounding each printed figure to three decimals
  for (const dm of [-0.0005, 0, 0.0005]) for (const dn of [-0.0005, 0, 0.0005]) for (const dx of [-0.0005, 0, 0.0005]) {
    const m2 = mean / 100 + dm, n2 = min + dn, x2 = max + dx;
    if (m2 <= n2 || m2 >= x2) continue;
    cap = Math.max(cap, Math.sqrt((m2 - n2) * (x2 - m2)));
  }
  const sdLow = sd - 0.0005, ratio = sdLow / cap;
  return { pair: `${SHORT[i]}-${SHORT[j]}`, mean, min, max, sd, cap: r(cap, 5), strict: r(Math.sqrt((mean / 100 - min) * (max - mean / 100)), 5), ratio: r(ratio), nMax: ratio > 1 ? Math.floor(ratio ** 2 / (ratio ** 2 - 1)) : null };
});

const res = {
  rangeChecksPassed: inRange.filter((c) => c.ok).length, rangeChecks: inRange.length,
  tightestTriangle: r(tight * 100), tightestAt: tightAt, triangleViolations: worst < -1e-12 ? worstAt : 'none',
  njNewick, upNewick, njTopology: topo(njNewick), upTopology: topo(upNewick), sameTopology: sameSplits(njNewick, upNewick), njSplits: [...splits(njNewick)], upSplits: [...splits(upNewick)],
  negativeBranches: negative, rms: r(rms), maxDev, fit,
  jcTopologyUnchanged: sameSplits(jcNj, njNewick) && sameSplits(jcUp, upNewick), inflation,
  smallest: Math.min(...CELLS.map((c) => c[2])), largest: Math.max(...CELLS.map((c) => c[2])),
  sdAudit, sdFails: sdAudit.filter((s) => s.nMax !== null).map((s) => s.pair),
  sdFailsAtPrinted: sdAudit.filter((s) => s.sd > s.strict).map((s) => s.pair),
};

// Figure 1: the UPGMA dendrogram the tool builds from the paper's own matrix.
function dendrogram(newick, title) {
  // Parse the Newick the tool printed, then draw it as a rectangular dendrogram with the root at the right.
  let pos = 0;
  const parse = () => {
    if (newick[pos] === '(') {
      pos++; const kids = [];
      for (;;) { kids.push(parse()); if (newick[pos] === ',') { pos++; continue; } break; }
      pos++; // ')'
      const len = newick[pos] === ':' ? (pos++, readNum()) : 0;
      return { kids, len };
    }
    let name = ''; while (!':,)'.includes(newick[pos])) name += newick[pos++];
    const len = newick[pos] === ':' ? (pos++, readNum()) : 0;
    return { name, len };
  };
  const readNum = () => { let s = ''; while (/[-\d.e]/.test(newick[pos])) s += newick[pos++]; return parseFloat(s); };
  const root = parse();
  const tips = []; const depth = (nd, d) => { nd.depth = d; if (nd.kids) nd.kids.forEach((k) => depth(k, d + k.len)); else tips.push(nd); };
  depth(root, 0);
  const height = Math.max(...tips.map((t) => t.depth));
  let row = 0; const place = (nd) => { if (!nd.kids) { nd.y = row++; return nd.y; } const ys = nd.kids.map(place); nd.y = (Math.min(...ys) + Math.max(...ys)) / 2; return nd.y; };
  place(root);
  const W = 560, H = 44 + tips.length * 30, L = 122, R = 46, T = 30;
  const X = (d) => L + ((height - d) / height) * (W - L - R); // d = distance from root; tips on the left
  const Y = (y) => T + y * 30 + 10;
  const out = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`, `<title>${title}</title>`];
  const draw = (nd) => {
    if (!nd.kids) { out.push(`<text x="${(L - 6).toFixed(1)}" y="${(Y(nd.y) + 4).toFixed(1)}" text-anchor="end" style="fill:var(--ink)"><tspan style="font-style:italic">P. ${nd.name}</tspan></text>`); return; }
    const ys = nd.kids.map((k) => Y(k.y));
    out.push(`<line x1="${X(nd.depth).toFixed(1)}" x2="${X(nd.depth).toFixed(1)}" y1="${Math.min(...ys).toFixed(1)}" y2="${Math.max(...ys).toFixed(1)}" style="stroke:var(--c-tools);stroke-width:2"/>`);
    for (const k of nd.kids) { out.push(`<line x1="${X(nd.depth).toFixed(1)}" x2="${X(k.depth).toFixed(1)}" y1="${Y(k.y).toFixed(1)}" y2="${Y(k.y).toFixed(1)}" style="stroke:var(--c-tools);stroke-width:2"/>`); draw(k); }
    out.push(`<text x="${(X(nd.depth) - 3).toFixed(1)}" y="${(Math.min(...ys) - 5).toFixed(1)}" text-anchor="end" style="fill:var(--muted);font-size:12px">${((height - nd.depth) * 2 * 100).toFixed(2)}%</text>`);
  };
  // Node labels: a UPGMA node's height is the mean distance between the two clusters it joins, twice its depth below the tips.
  draw(root);
  out.push(`<text x="${L}" y="${H - 8}" style="fill:var(--muted);font-size:12px">joining distance, right to left: ${(height * 2 * 100).toFixed(2)} % at the root</text>`);
  out.push(mark(W - 8, 18));
  out.push('</svg>');
  return out.join('');
}
const fig1 = dendrogram(upNewick, 'UPGMA tree of six Pristimantis species, built from the paper’s own 16S distance matrix');

// Figure 2: how well a tree can reproduce the table (additivity).
const fig2 = chart({
  title: 'Can one tree hold all fifteen distances at once?',
  xLabel: "Distance printed in the paper (%)", yLabel: 'Distance across the tool’s tree (%)',
  series: [
    { name: '', noLegend: true, kind: 'line', x: [2, 9], y: [2, 9], colour: 'var(--muted)', dash: '4 4' },
    { name: '', noLegend: true, kind: 'dots', x: fit.map((f) => f.printed), y: fit.map((f) => f.tree), size: 3.8, colour: 'var(--c-tools)' },
  ],
  xDomain: [2, 9], yDomain: [2, 9],
  desc: `Each of the fifteen printed pairwise distances against the distance between the same two species measured along the neighbour-joining tree. The dashed line is perfect agreement; the root-mean-square gap is ${r(rms)} percentage points and the largest is ${maxDev.dev} for ${maxDev.pair}.`,
  height: 290,
});

// Figure 3: each printed standard deviation against the largest one its own mean, minimum and maximum allow.
const fig3 = chart({
  title: 'Every standard deviation against its own ceiling',
  xLabel: 'Largest standard deviation the printed mean, minimum and maximum allow', yLabel: 'Standard deviation printed',
  series: [
    { name: '', noLegend: true, kind: 'line', x: [0, 0.04], y: [0, 0.04], colour: 'var(--muted)', dash: '4 4' },
    { name: '', noLegend: true, kind: 'dots', x: sdAudit.map((s) => s.cap), y: sdAudit.map((s) => s.sd), size: 3.8, colour: 'var(--c-tools)' },
    ...sdAudit.filter((s) => s.nMax !== null).map((s) => ({ name: '', noLegend: true, kind: 'dots', x: [s.cap], y: [s.sd], size: 4.6, colour: 'var(--c-blog)', label: { text: s.pair, dx: 8, dy: 4 } })),
  ],
  xDomain: [0, 0.04], yDomain: [0, 0.02],
  desc: `For each of the thirteen cells with a standard deviation, the printed value against Popoviciu's ceiling worked out from the same cell's mean, minimum and maximum. Twelve sit below the dashed line of equality. One, nelsongalloi-sacharuna, sits above it.`,
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tree', figure(fig1, `Figure 1. The UPGMA tree the Tree builder returns when it is given nothing but the paper's own matrix of mean 16S p-distances. Figures are the mean distance between the two groups each node joins. Neighbour joining gives the same groupings.`));
md = inject(md, 'additivity', figure(fig2, `Figure 2. Agreement between the fifteen printed distances and the distances measured along the neighbour-joining tree the tool builds from them. A matrix that one tree can hold exactly would put every point on the dashed line.`));
md = inject(md, 'sd', figure(fig3, `Figure 3. Each printed standard deviation against the largest value its own mean, minimum and maximum permit, allowing the most generous rounding of all three. Points must fall on or below the dashed line.`));
fs.writeFileSync(ART, md);
console.log(JSON.stringify(res, null, 1));
console.log('fig sizes', fig1.length, fig2.length, fig3.length);
