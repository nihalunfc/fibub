// Figures for src/blog/discoveries/melon-strain-clustering-reproduced-from-trait-means.md, made with the maths of the
// Cluster heatmap (src/lib/sci/cluster-heatmap.ts: zScore, distanceMatrix, linkage, tree, leafOrder,
// dendrogramSegments, and cutTree from src/lib/sci/ordination.ts).
// Run: node scripts/blog-figures/melon-strain-clustering-reproduced-from-trait-means.mjs
import fs from 'node:fs';
import * as H from '../../src/lib/sci/cluster-heatmap.ts';
import { cutTree } from '../../src/lib/sci/ordination.ts';
import { chart, figure, inject, watermark, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/melon-strain-clustering-reproduced-from-trait-means.md', import.meta.url);

// Every number below is typed from the paper's own printed tables:
// Supriyanta B, Wahyurini E, Alana AD (2023), BIO Web of Conferences 69: 01027, doi:10.1051/bioconf/20236901027 (CC BY 4.0).
// Tables 1-3: strain means. Table 4: genetic and phenotypic variance, broad-sense heritability (%) and KKG (%).
const names = ['DS-1-2-10-21-11', 'DS-1-2-10-21-22', 'DS-1-2-10-21-31', 'DNG-1-47-13', 'DNG-1-47-22', 'DNG-1-42-31', 'DNG-1-42-32', 'APL-11', 'APL-12'];
const traits = ['PH2', 'PH4', 'PH6', 'NL4', 'SD6', 'MFA', 'FFA', 'HA', 'FD', 'TFT', 'FW', 'FL'];
const M = [
  [29.08, 140.07, 200.68, 25.11, 5.52, 28.00, 37.00, 69.22, 8.73, 1.97, 393.16, 9.07],
  [34.43, 137.62, 187.07, 25.00, 6.24, 27.00, 37.33, 69.78, 8.99, 2.25, 400.58, 8.62],
  [17.68, 132.74, 184.12, 25.67, 5.79, 28.00, 36.67, 70.44, 9.53, 2.52, 448.14, 9.64],
  [20.22, 122.81, 175.06, 21.44, 5.11, 34.00, 41.67, 69.89, 8.47, 2.41, 362.44, 8.89],
  [40.06, 142.60, 191.84, 29.44, 5.23, 29.67, 40.33, 64.89, 7.67, 2.13, 315.59, 8.67],
  [27.81, 164.60, 239.50, 28.67, 4.88, 32.67, 42.67, 67.00, 7.98, 1.88, 296.79, 8.11],
  [44.76, 159.44, 195.58, 28.56, 5.45, 33.33, 42.67, 64.67, 7.76, 1.94, 291.16, 11.44],
  [36.28, 136.88, 195.24, 21.89, 5.40, 30.33, 38.67, 66.00, 8.62, 2.20, 368.91, 12.00],
  [35.08, 152.98, 200.78, 24.44, 5.26, 30.33, 38.67, 65.33, 8.52, 2.55, 352.66, 13.11],
];
// Table 4, in the order it is printed: [sigma^2 g, sigma^2 p, h2 %, KKG %]
const T4 = {
  PH2: [71.970, 92.483, 77.82, 26.753], PH4: [66.259, 401.344, 16.51, 5.680], PH6: [117.751, 743.513, 15.84, 5.518],
  NL2: [1.087, 1.530, 71.08, 15.756], NL4: [6.758, 11.195, 60.36, 10.163], NL6: [8.872, 20.820, 42.62, 8.010],
  SD6: [0.079, 0.320, 24.64, 5.1762], MFA: [6.222, 6.426, 96.83, 8.213], FFA: [5.491, 6.194, 88.64, 5.930],
  HA: [4.475, 7.760, 57.67, 3.135], FW: [2181.771, 3642.678, 59.89, 13.017], FD: [0.253, 0.569, 44.42, 5.947],
  TFT: [0.051, 0.088, 57.78, 10.237], FL: [2.877, 3.703, 77.70, 17.045],
};
// The paper's three clusters (its cluster text spells two strains DNG-1-47-31/-32 where its tables say DNG-1-42-31/-32).
const PAPER = { 'DNG-1-42-31': 1, 'DNG-1-42-32': 1, 'DNG-1-47-22': 1, 'DNG-1-47-13': 2, 'APL-11': 2, 'APL-12': 2, 'DS-1-2-10-21-11': 3, 'DS-1-2-10-21-22': 3, 'DS-1-2-10-21-31': 3 };

const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const part = (lab) => { const m = new Map(); lab.forEach((g, i) => { if (!m.has(g)) m.set(g, []); m.get(g).push(names[i]); }); return [...m.values()].map((a) => a.slice().sort().join('+')).sort().join('|'); };
const PP = part(names.map((n) => PAPER[n]));

// 1. Does Table 4 agree with Tables 1-3? Implied mean = sqrt(sigma^2 g) / KKG x 100.
const impl = Object.entries(T4).map(([t, [g, p, h2, kkg]]) => {
  const j = traits.indexOf(t), tm = j >= 0 ? mean(M.map((r) => r[j])) : NaN;
  return { t, implied: Math.sqrt(g) / kkg * 100, table: tm, h2calc: g / p * 100, h2: h2 };
});
const seen = impl.filter((x) => Number.isFinite(x.table));
const worst = seen.reduce((a, b) => (Math.abs(b.implied / b.table - 1) > Math.abs(a.implied / a.table - 1) ? b : a));

// 2. Clustering, 24 settings.
const Zcol = H.zScore(M, 'col');
const settings = [];
for (const scale of ['none', 'col']) for (const metric of ['euclidean', 'manhattan', 'correlation']) for (const method of ['single', 'complete', 'average', 'ward']) {
  const X = scale === 'none' ? M : Zcol;
  const Z = H.linkage(X, metric, method);
  settings.push({ scale, metric, method, match: part(cutTree(Z, 9, 3)) === PP, groups: part(cutTree(Z, 9, 3)).split('|') });
}
const g1 = ['DNG-1-42-31', 'DNG-1-42-32', 'DNG-1-47-22'].sort().join('+');
const survives = settings.filter((s) => s.groups.includes(g1)).length;

// 3. The dendrogram we reproduce (standardised traits, Euclidean, Ward), and the 0-25 rescaling SPSS prints.
const Zw = H.linkage(Zcol, 'euclidean', 'ward');
const root = H.tree(Zw, 9), order = H.leafOrder(root), segs = H.dendrogramSegments(root, order);
const hs = Zw.map((r) => r[2]), hmax = Math.max(...hs), hmin = Math.min(...hs);
const re = (h) => 25 * (h - hmin) / (hmax - hmin);
const kAt = (c) => 9 - hs.filter((h) => re(h) <= c).length;

// 4. Which trait drives raw (unstandardised) distance?
const sd = traits.map((t, j) => { const v = M.map((r) => r[j]), mu = mean(v); return Math.sqrt(v.reduce((s, x) => s + (x - mu) ** 2, 0) / (v.length - 1)); });
const totV = sd.reduce((s, x) => s + x * x, 0);
const share = traits.map((t, j) => ({ t, pct: sd[j] * sd[j] / totV * 100 }));

// 5. Jackknife: drop one trait at a time.
const jack = traits.map((t, d) => {
  const X = H.zScore(M.map((r) => r.filter((_, j) => j !== d)), 'col');
  return { t, ward: part(cutTree(H.linkage(X, 'euclidean', 'ward'), 9, 3)) === PP, complete: part(cutTree(H.linkage(X, 'euclidean', 'complete'), 9, 3)) === PP };
});

// ---- Figure 1: the dendrogram, hand drawn from the tool's own linkage heights.
const W = 560, Hh = 300, L = 150, R = 40, T = 44, B = 46;
const X = (h) => L + (re(h) / 25) * (W - L - R), Y = (i) => T + (i + 0.5) * ((Hh - T - B) / 9);
const colFor = (nm) => COLOURS[(PAPER[nm] - 1) % 3];
const d1 = [`<svg class="blog-fig" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Dendrogram of nine melon strains from the tool's own linkage, with the paper's three clusters in three colours and the printed cut level of 6.12 marked." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  `<title>Nine melon strains clustered from their printed trait means</title>`,
  `<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Nine melon strains, standardised traits, Ward linkage</text>`];
for (const [i, id] of order.entries()) d1.push(`<text x="${L - 6}" y="${(Y(i) + 4).toFixed(1)}" text-anchor="end" style="fill:${colFor(names[id])}">${names[id]}</text>`);
const posOf = new Map(order.map((id, i) => [id, i]));
const mid = new Map();
const walk = (t) => { if (!t.left || !t.right) return posOf.get(t.id); const a = walk(t.left), b = walk(t.right), m = (a + b) / 2; mid.set(t, m); d1.push(`<path d="M${X(t.left.h).toFixed(1)} ${Y(a).toFixed(1)}H${X(t.h).toFixed(1)}V${Y(b).toFixed(1)}H${X(t.right.h).toFixed(1)}" style="fill:none;stroke:var(--ink);stroke-width:1.6"/>`); return m; };
walk(root);
for (const c of [6.12]) d1.push(`<line x1="${(L + c / 25 * (W - L - R)).toFixed(1)}" x2="${(L + c / 25 * (W - L - R)).toFixed(1)}" y1="${T - 8}" y2="${Hh - B}" style="stroke:var(--c-blog);stroke-dasharray:4 4"/><text x="${(L + c / 25 * (W - L - R) + 4).toFixed(1)}" y="${T + 4}" style="fill:var(--c-blog)">printed cut 6.12 &#8594; ${kAt(6.12)} clusters</text>`);
for (const t of [0, 5, 10, 15, 20, 25]) d1.push(`<line x1="${(L + t / 25 * (W - L - R)).toFixed(1)}" x2="${(L + t / 25 * (W - L - R)).toFixed(1)}" y1="${Hh - B}" y2="${Hh - B + 4}" style="stroke:var(--muted)"/><text x="${(L + t / 25 * (W - L - R)).toFixed(1)}" y="${Hh - B + 17}" text-anchor="middle" style="fill:var(--muted)">${t}</text>`);
d1.push(`<line x1="${L}" x2="${W - R}" y1="${Hh - B}" y2="${Hh - B}" style="stroke:var(--muted)"/>`);
d1.push(`<text x="${(L + W - R) / 2}" y="${Hh - 8}" text-anchor="middle" style="fill:var(--ink)">Merge distance, rescaled to 0 to 25</text>`);
d1.push(watermark(W, Hh), '</svg>');
const fig1 = figure(d1.join(''), `Figure 1. The dendrogram the Cluster heatmap's own linkage gives for the paper's nine strains, from the twelve trait means we could read, standardised trait by trait, Euclidean distance, Ward linkage. Colours are the paper's three clusters: they come out exactly. The distances are rescaled to 0-25 the way the paper's software prints them; on this tree the paper's cut level of 6.12 would leave ${kAt(6.12)} groups, not three.`);

// ---- Figure 2: Table 4 against Tables 1-3.
const fig2 = chart({
  title: 'Table 4 against the strain means: difference in %',
  desc: 'For twelve traits the mean implied by the printed genetic variance and KKG matches the mean of the nine printed strain values to better than 0.03 %, except fruit diameter at 0.20 %.',
  xLabel: 'Trait, in the order Table 4 prints them', yLabel: 'Implied mean / table mean − 1 (%)',
  xTicks: seen.map((_, i) => i + 1), xFmt: (v) => seen[v - 1]?.t ?? '',
  series: [{ x: seen.map((_, i) => i + 1), y: seen.map((x) => (x.implied / x.table - 1) * 100), kind: 'dots', size: 3.4, name: 'Implied minus table mean' },
    { x: [0.5, seen.length + 0.5], y: [0, 0], colour: 'var(--muted)', dash: '4 4', noLegend: true }],
  height: 250,
});

// ---- Figure 3: 24 settings, matched or not.
const W3 = 560, H3 = 250, L3 = 92, T3 = 56;
const cw = (W3 - L3 - 20) / 12, rh = 30;
const d3 = [`<svg class="blog-fig" viewBox="0 0 ${W3} ${H3}" role="img" aria-label="A grid of the twelve metric and linkage combinations for raw and standardised traits: four of the twenty-four reproduce the paper's three clusters, all of them standardised." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`,
  `<title>Which settings reproduce the paper's three clusters</title>`,
  `<text x="8" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Which settings reproduce the paper's three clusters</text>`,
  `<text x="8" y="36" style="fill:var(--muted);font-size:12px">filled = the same three groups; ring = a different split</text>`];
['none', 'col'].forEach((scale, r) => {
  d3.push(`<text x="${L3 - 8}" y="${T3 + r * rh + 4}" text-anchor="end" style="fill:var(--ink)">${scale === 'none' ? 'as printed' : 'standardised'}</text>`);
  settings.filter((s) => s.scale === scale).forEach((s, c) => {
    const cx = L3 + c * cw + cw / 2, cy = T3 + r * rh;
    d3.push(s.match ? `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="7" style="fill:var(--c-tools)"/>` : `<circle cx="${cx.toFixed(1)}" cy="${cy}" r="6" style="fill:none;stroke:var(--muted);stroke-width:1.6"/>`);
  });
});
settings.filter((s) => s.scale === 'none').forEach((s, c) => {
  const cx = L3 + c * cw + cw / 2;
  d3.push(`<text x="${cx.toFixed(1)}" y="${T3 + 2 * rh + 6}" text-anchor="middle" transform="rotate(-40 ${cx.toFixed(1)} ${T3 + 2 * rh + 6})" style="fill:var(--muted);font-size:11px">${s.metric.slice(0, 4)} ${s.method.slice(0, 4)}</text>`);
});
// jackknife row
d3.push(`<text x="8" y="${H3 - 34}" style="fill:var(--ink)">Leave one trait out (standardised, Euclidean): Ward keeps the three groups ${jack.filter((j) => j.ward).length} times in ${jack.length},</text>`);
d3.push(`<text x="8" y="${H3 - 18}" style="fill:var(--ink)">complete linkage ${jack.filter((j) => j.complete).length} times. It fails when ${jack.filter((j) => !j.ward).map((j) => j.t).join(' or ')} is dropped.</text>`);
d3.push(watermark(W3, H3), '</svg>');
const fig3 = figure(d3.join(''), `Figure 3. The same nine strains clustered 24 ways with the tool's own maths: three distances by four linkages, on the trait means as printed and on standardised traits. Four settings give exactly the paper's three clusters and every one of them standardises first. The paper's middle group (${g1.split('+').join(', ')}) survives ${survives} of the 24.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'dendrogram', fig1);
md = inject(md, 'table4', fig2);
md = inject(md, 'settings', fig3);
fs.writeFileSync(ART, md);

console.log('h2: printed vs sigma2g/sigma2p (all 14):');
impl.forEach((x) => console.log(' ', x.t.padEnd(4), x.h2.toFixed(2).padStart(6), x.h2calc.toFixed(2).padStart(7), 'diff', (x.h2calc - x.h2).toFixed(3)));
console.log('implied vs table mean, worst:', worst.t, worst.implied.toFixed(3), worst.table.toFixed(3), ((worst.implied / worst.table - 1) * 100).toFixed(3) + '%');
console.log('unseen traits recovered: NL2', (Math.sqrt(T4.NL2[0]) / T4.NL2[3] * 100).toFixed(3), 'NL6', (Math.sqrt(T4.NL6[0]) / T4.NL6[3] * 100).toFixed(3));
console.log('merge heights', hs.map((h) => h.toFixed(3)).join(' '));
console.log('rescaled', hs.map((h) => re(h).toFixed(2)).join(' '), '-> clusters at 6.12 =', kAt(6.12), '; three clusters need a cut between', re(hs[5]).toFixed(2), 'and', re(hs[6]).toFixed(2));
console.log('matching settings:', settings.filter((s) => s.match).map((s) => s.scale + '/' + s.metric + '/' + s.method).join(', '));
console.log('trait share of raw squared distance:', share.map((s) => s.t + ' ' + s.pct.toFixed(2) + '%').join(', '));
console.log('jack ward', jack.filter((j) => j.ward).length, 'complete', jack.filter((j) => j.complete).length, 'ward fails on', jack.filter((j) => !j.ward).map((j) => j.t).join(','));
const D = H.distanceMatrix(Zcol, 'euclidean'), D0 = H.distanceMatrix(M, 'euclidean');
const wb = (DD) => { const w = [], b = []; for (let i = 0; i < 9; i++) for (let j = i + 1; j < 9; j++) (PAPER[names[i]] === PAPER[names[j]] ? w : b).push(DD[i][j]); return [mean(w), mean(b)]; };
console.log('standardised within/between', wb(D).map((v) => v.toFixed(3)).join(' / '), 'ratio', (wb(D)[1] / wb(D)[0]).toFixed(3));
console.log('as printed within/between', wb(D0).map((v) => v.toFixed(2)).join(' / '), 'ratio', (wb(D0)[1] / wb(D0)[0]).toFixed(3));
