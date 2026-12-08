// Figures for src/blog/discoveries/odi-cricket-team-ranking-paired-comparison-tables-do-not-follow-their-own-worths.md,
// made with the Elo calculator's own maths (expected in src/lib/sports/elo-calculator.ts). A Bradley-Terry worth pi
// is an Elo rating of 400 log10(pi) + constant, so the tool's expected score IS the Bradley-Terry preference probability.
// Run: node scripts/blog-figures/odi-cricket-team-ranking-paired-comparison-tables-do-not-follow-their-own-worths.mjs
import fs from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { expected } from '../../src/lib/sports/elo-calculator.ts';
const ART = new URL('../../src/blog/discoveries/odi-cricket-team-ranking-paired-comparison-tables-do-not-follow-their-own-worths.md', import.meta.url);
// Paper: Alkhezi HM, Shafee A, Alkhezi Y (2025), Frontiers in Applied Mathematics and Statistics, doi:10.3389/fams.2025.1568445
// (CC BY 4.0). Tables 2, 3, 4 and 6, printed as text. Teams 1-6: New Zealand, Australia, India, South Africa, England, Pakistan.
const T = ['New Zealand', 'Australia', 'India', 'South Africa', 'England', 'Pakistan'];
const W = [0.1756, 0.2561, 0.2324, 0.2276, 0.2089, 0.0963];
const g = 2.64;
const T2 = { '1-2': [4, 9, 4], '1-3': [7, 10, 1], '1-4': [3, 3, 0], '1-5': [5, 10, 0], '1-6': [10, 3, 2], '2-3': [14, 14, 2], '2-4': [4, 14, 1], '2-5': [6, 9, 0], '2-6': [11, 3, 0], '3-4': [9, 7, 0], '3-5': [7, 6, 0], '3-6': [3, 1, 0], '4-5': [8, 7, 2], '4-6': [4, 6, 0], '5-6': [12, 2, 1] };
const T4 = { '1-2': [0.3421, 0.6579], '1-3': [0.3674, 0.7326], '1-4': [0.3542, 0.6458], '1-5': [0.4856, 0.5144], '1-6': [0.5282, 0.4718], '2-3': [0.5214, 0.4786], '2-4': [0.5865, 0.4135], '2-5': [0.6232, 0.3768], '2-6': [0.6893, 0.3107], '3-4': [0.5262, 0.4738], '3-5': [0.5184, 0.4816], '3-6': [0.5382, 0.4618], '4-5': [0.5152, 0.4848], '4-6': [0.4512, 0.5488], '5-6': [0.5606, 0.4394] };
const T6 = { '1-2': [0.3451, 0.6345, 0.0204], '1-3': [0.3261, 0.6626, 0.0113], '1-4': [0.3234, 0.6452, 0.0344], '1-5': [0.3461, 0.6314, 0.0225], '1-6': [0.5121, 0.4836, 0.0143], '2-3': [0.5032, 0.4632, 0.0336], '2-4': [0.5337, 0.4559, 0.0012], '2-5': [0.5523, 0.4304, 0.0173], '2-6': [0.6532, 0.3026, 0.0442], '3-4': [0.5472, 0.4203, 0.0225], '3-5': [0.5832, 0.3931, 0.1901], '3-6': [0.5211, 0.4210, 0.0511], '4-5': [0.5623, 0.4135, 0.0242], '4-6': [0.4823, 0.4133, 0.0044], '5-6': [0.4723, 0.5033, 0.0244] };
const short = ['NZ', 'AUS', 'IND', 'SA', 'ENG', 'PAK'];
const sum = W.reduce((a, b) => a + b);
console.log('Table 3 worths sum to', sum.toFixed(4), '; gamma printed', g);
const R = W.map((w) => 1500 + 400 * Math.log10(w / W[0])); // Elo scale, New Zealand at 1500
console.log('Elo ratings from Table 3:', short.map((s, i) => `${s} ${R[i].toFixed(1)}`).join(', '));
let n = 0, ties = 0; const rows = [];
for (const k in T4) {
  const [i, j] = k.split('-').map((x) => +x - 1); const bt = expected(R[i], R[j]); const [a, b] = T4[k]; const t6 = T6[k]; const [wi, wj, tt] = T2[k];
  n += wi + wj + tt; ties += tt; rows.push({ k, i, j, bt, a, s4: a + b, s6: t6[0] + t6[1] + t6[2], t6 });
  console.log(`${short[i]} v ${short[j]}: from worths ${bt.toFixed(4)}, Table 4 ${a} (diff ${(a - bt).toFixed(4)}, row sum ${(a + b).toFixed(4)}${(bt > 0.5) !== (a > 0.5) ? ', OTHER SIDE FAVOURED' : ''}); Table 6 ${t6.join(' / ')} (sum ${(t6[0] + t6[1] + t6[2]).toFixed(4)}); results ${wi}-${wj}-${tt}`);
}
const d = rows.map((r) => Math.abs(r.a - r.bt)); console.log('Table 4 vs worths: mean |diff|', (d.reduce((a, b) => a + b) / d.length).toFixed(4), 'max', Math.max(...d).toFixed(4), '; within 0.01:', d.filter((x) => x < 0.01).length, 'of 15');
console.log('Table 6 rows not summing to 1 within 0.001:', rows.filter((r) => Math.abs(r.s6 - 1) > 0.001).map((r) => `${short[r.i]}v${short[r.j]} ${r.s6.toFixed(4)}`).join(', '));
console.log('Table 6 favourite against the worths:', rows.filter((r) => (r.t6[0] > r.t6[1]) !== (W[r.i] > W[r.j])).map((r) => `${short[r.i]}v${short[r.j]}`).join(', '));
console.log('matches', n, 'ties', ties, (100 * ties / n).toFixed(1), '%');
// Rao-Kupper: P(i beats j) = pi/(pi + g pj); equal teams tie with probability (g - 1)/(g + 1).
const tieEq = (gg) => (gg - 1) / (gg + 1);
console.log('Rao-Kupper tie for equal teams at gamma 2.64:', tieEq(g).toFixed(4), '; win each', (1 / (1 + g)).toFixed(4), '; gamma for an 11 % tie', (1.11 / 0.89).toFixed(4));
// Plain maximum-likelihood fits of the Table 2 counts (no prior): Bradley-Terry on wins (MM algorithm), then Rao-Kupper with ties.
const pairs = Object.entries(T2).map(([k, v]) => { const [i, j] = k.split('-').map((x) => +x - 1); return { i, j, wi: v[0], wj: v[1], t: v[2] }; });
let p = Array(6).fill(1 / 6);
for (let it = 0; it < 5000; it++) { const np = p.map((_, a) => { let w = 0, dd = 0; for (const q of pairs) { if (q.i !== a && q.j !== a) continue; const b = q.i === a ? q.j : q.i; w += q.i === a ? q.wi : q.wj; dd += (q.wi + q.wj) / (p[a] + p[b]); } return w / dd; }); const s = np.reduce((x, y) => x + y); p = np.map((x) => x / s); }
const Rf = p.map((x) => 1500 + 400 * Math.log10(x / p[0]));
console.log('Bradley-Terry fit to Table 2 wins:', short.map((s, i) => `${s} ${p[i].toFixed(4)} (Elo ${Rf[i].toFixed(1)})`).join(', '));
const llRK = (pp, gg) => { let L = 0; for (const q of pairs) { const a = pp[q.i], b = pp[q.j]; const pi = a / (a + gg * b), pj = b / (b + gg * a); L += q.wi * Math.log(pi) + q.wj * Math.log(pj) + (q.t ? q.t * Math.log(1 - pi - pj) : 0); } return L; };
let best = null;
for (let gg = 1.001; gg <= 3; gg += 0.001) { const pp = p.slice(); for (let it = 0; it < 30; it++) for (let a = 0; a < 6; a++) { let bl = llRK(pp, gg), bv = pp[a]; for (const f of [0.9, 0.97, 0.99, 1.01, 1.03, 1.1]) { const t = pp.slice(); t[a] *= f; const l = llRK(t, gg); if (l > bl) { bl = l; bv = t[a]; } } pp[a] = bv; } const l = llRK(pp, gg); if (!best || l > best.l) best = { gg, l, pp }; }
console.log('Rao-Kupper fit: gamma', best.gg.toFixed(3), '-> equal-team tie', tieEq(best.gg).toFixed(4), '; log-likelihood', best.l.toFixed(2), 'against', llRK(best.pp, g).toFixed(2), 'at gamma 2.64 with the same worths');
console.log('check-it-yourself: 1500 v 1566', (100 * expected(1500, 1566)).toFixed(1), '%; 1545 v 1396', (100 * expected(1545, 1396)).toFixed(1), '%');

// Figure 1: Table 4 against the Bradley-Terry probability the tool gives from Table 3's worths.
const fig1 = chart({
  title: 'Table 4 against its own worths, through the Elo formula',
  xLabel: 'Win probability from Table 3 worths (tool\'s expected score)', yLabel: 'Table 4 preference probability',
  series: [
    { name: 'Equal', kind: 'line', x: [0.3, 0.8], y: [0.3, 0.8], colour: 'var(--muted)', dash: '4 4', noLegend: true },
    { name: 'Pairs', kind: 'dots', x: rows.map((r) => +r.bt.toFixed(4)), y: rows.map((r) => r.a), size: 4, colour: 'var(--c-blog)', noLegend: true },
  ],
  xDomain: [0.3, 0.8], yDomain: [0.3, 0.8], xTicks: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8], yTicks: [0.3, 0.4, 0.5, 0.6, 0.7, 0.8],
  hlines: [{ y: 0.5 }], vlines: [{ x: 0.5 }],
  desc: 'Fifteen team pairs. If Table 4 followed the worths, the dots would lie on the diagonal. Three sit within 0.01 of it; South Africa against Pakistan is 0.70 from the worths but 0.45 in Table 4, on the wrong side of a half.',
});
// Figure 2: the tie probability for two equal teams under Rao-Kupper, against gamma.
const gs = Array.from({ length: 101 }, (_, i) => 1 + i * 0.02);
const fig2 = chart({
  title: 'Tie chance for two equal teams, Rao-Kupper model',
  xLabel: 'Tie parameter gamma', yLabel: 'Chance of a tie (%)',
  series: [{ name: 'tie', kind: 'line', x: gs, y: gs.map((x) => +(100 * tieEq(x)).toFixed(3)), noLegend: true }],
  xDomain: [1, 3], yDomain: [0, 50], xTicks: [1, 1.5, 2, 2.5, 3], yTicks: [0, 10, 20, 30, 40, 50],
  hlines: [{ y: 11, text: 'paper: ties under 11 %' }, { y: +(100 * ties / n).toFixed(2), text: 'Table 2: 13 of 224, 5.8 %' }],
  vlines: [{ x: g, text: 'printed 2.64', left: true, dy: 0 }, { x: best.gg, text: `fit ${best.gg.toFixed(2)}`, dy: 0 }],
  desc: 'Under Rao-Kupper two equal teams tie with probability (gamma - 1)/(gamma + 1). The printed gamma of 2.64 gives 45 %; the paper says ties are under 11 % and Table 2 has 5.8 %; a fit to Table 2 gives gamma 1.13.',
});
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'pairs', figure(fig1, 'Figure 1. Each dot is one of the 15 team pairs: across, the win probability the Elo calculator gives from Table 3\'s worths (Bradley-Terry); up, the probability printed in Table 4. On the dashed diagonal they would agree.'));
md = inject(md, 'ties', figure(fig2, 'Figure 2. Chance of a tie between two equal teams in the Rao-Kupper model, against its tie parameter. The printed 2.64 implies 45 %; the paper\'s own statement, its data and our fit all sit near the bottom.'));
fs.writeFileSync(ART, md);
