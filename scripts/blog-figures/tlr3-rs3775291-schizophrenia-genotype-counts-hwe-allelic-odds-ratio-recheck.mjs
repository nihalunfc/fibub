// Figures for src/blog/discoveries/tlr3-rs3775291-schizophrenia-genotype-counts-hwe-allelic-odds-ratio-recheck.md.
// Maths: src/lib/sci/hwefst.ts (Allele frequency calculator: popStats, hweExact, hweChiYates, weirCockerham), src/lib/sci/oddsratio.ts (Odds and risk ratio: single)
// and chiSqUpper from src/lib/sci/geochron.ts (the chi-square tail used by both).
// Inputs from Wang Y et al. (2026), Frontiers in Genetics 17:1839603, doi:10.3389/fgene.2026.1839603 (CC BY 4.0): genotype counts TT/TC/CC,
// controls 51/170/224, schizophrenia 32/168/194; age <= 40 controls 26/60/70, schizophrenia 15/97/104; age > 40 controls 25/110/154, schizophrenia 17/71/90.
// Printed HWE: schizophrenia chi2 4.43 P 0.11, controls chi2 0.27 P 0.88. Run: node scripts/blog-figures/tlr3-rs3775291-schizophrenia-genotype-counts-hwe-allelic-odds-ratio-recheck.mjs
import fs from 'node:fs';
import * as H from '../../src/lib/sci/hwefst.ts';
import * as O from '../../src/lib/sci/oddsratio.ts';
import { chiSqUpper } from '../../src/lib/sci/geochron.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/tlr3-rs3775291-schizophrenia-genotype-counts-hwe-allelic-odds-ratio-recheck.md', import.meta.url);
const G = { ctrl: [51, 170, 224], sz: [32, 168, 194], c40: [26, 60, 70], s40: [15, 97, 104], c41: [25, 110, 154], s41: [17, 71, 90] };
const st = (k) => H.popStats({ name: k, AA: G[k][0], AB: G[k][1], BB: G[k][2] });
const r3 = (v) => +v.toFixed(3);
const hw = {};
for (const k of Object.keys(G)) { const s = st(k), y = H.hweChiYates(...G[k]); hw[k] = { n: s.n, pT: r3(s.p), Ho: r3(s.Ho), He: r3(s.He), Fis: r3(s.Fis), chi2: +s.chi2.toFixed(2), p1: r3(s.pChi), p2df: r3(chiSqUpper(s.chi2, 2)), exact: r3(s.pExact), yatesChi: +y.chi2.toFixed(2), yatesP: r3(y.p) }; }
console.log('HWE', JSON.stringify(hw, null, 0));
console.log('paper p from chi2 at 2 df', r3(chiSqUpper(4.43, 2)), r3(chiSqUpper(0.27, 2)), ' at 1 df', r3(chiSqUpper(4.43, 1)), r3(chiSqUpper(0.27, 1)));
// Association: allele (T vs C), dominant (TT vs TC+CC), 2x3 genotype chi-square.
function chi2xk(rows) { const rt = rows.map((r) => r.reduce((a, b) => a + b, 0)), ct = rows[0].map((_, j) => rows.reduce((a, r) => a + r[j], 0)), n = rt.reduce((a, b) => a + b, 0); let x = 0; rows.forEach((r, i) => r.forEach((o, j) => { const e = rt[i] * ct[j] / n; x += (o - e) ** 2 / e; })); return { chi2: x, df: (rows.length - 1) * (ct.length - 1) }; }
const assoc = (c, s) => {
  // allele table rows: controls, schizophrenia; a = T in SZ... use "exposed = schizophrenia", columns T, C
  const tC = 2 * c[0] + c[1], cC = 2 * c[2] + c[1], tS = 2 * s[0] + s[1], cS = 2 * s[2] + s[1];
  const al = O.single(tC, cC, tS, cS), dom = O.single(c[1] + c[2], c[0], s[1] + s[2], s[0]);
  const g = chi2xk([c, s]);
  return { allele: { T_ctrl: tC, C_ctrl: cC, T_sz: tS, C_sz: cS, or_ctrlT_vs_szT: r3(al.or), ci: al.orCI.map(r3), chi2: +al.chi.chi2.toFixed(2), p: r3(al.chi.p) }, dominant: { chi2: +dom.chi.chi2.toFixed(2), p: +dom.chi.p.toFixed(4), or: r3(dom.or) }, geno: { chi2: +g.chi2.toFixed(2), df: g.df, p: +chiSqUpper(g.chi2, g.df).toFixed(4) } };
};
const A = { all: assoc(G.ctrl, G.sz), le40: assoc(G.c40, G.s40), gt40: assoc(G.c41, G.s41) };
console.log('assoc', JSON.stringify(A));
console.log('sums', G.c40[0] + G.c41[0], G.s40[0] + G.s41[0], G.c40[1] + G.c41[1], G.s40[1] + G.s41[1], G.c40[2] + G.c41[2], G.s40[2] + G.s41[2]);
const wc = H.weirCockerham([{ name: 'c', AA: 51, AB: 170, BB: 224 }, { name: 's', AA: 32, AB: 168, BB: 194 }]);
console.log('Fst cases vs controls', r3(wc.Fst), 'Fis', r3(wc.Fis));
// Expected vs observed genotype counts, controls and patients (for the chart)
const cats = ['TT', 'TC', 'CC'];
const sc = st('ctrl'), ss = st('sz');
const fig1 = chart({
  title: 'Observed against Hardy-Weinberg expected genotypes',
  xLabel: 'Genotype (1 = TT, 2 = TC, 3 = CC)', yLabel: 'Share of the group (%)',
  series: [
    { name: 'Controls observed', kind: 'dots', x: [1, 2, 3], y: [sc.fAA, sc.fAB, sc.fBB].map((v) => +(v * 100).toFixed(2)), size: 5, colour: 'var(--ink)' },
    { name: 'Controls expected', kind: 'line', x: [1, 2, 3], y: [sc.eAA, sc.eAB, sc.eBB].map((v) => +(v / sc.n * 100).toFixed(2)), dash: '5 4' },
    { name: 'Patients observed', kind: 'dots', x: [1, 2, 3], y: [ss.fAA, ss.fAB, ss.fBB].map((v) => +(v * 100).toFixed(2)), size: 5, colour: 'var(--muted)' },
    { name: 'Patients expected', kind: 'line', x: [1, 2, 3], y: [ss.eAA, ss.eAB, ss.eBB].map((v) => +(v / ss.n * 100).toFixed(2)) },
  ],
  xDomain: [0.8, 3.2], yDomain: [0, 60], xTicks: [1, 2, 3],
  desc: 'The share of each genotype observed in 445 controls and 394 patients, as dots, with the Hardy-Weinberg expectation as lines. The patients sit close to their line, while the controls have more TT and fewer TC than expected, the departure the printed chi-square of 4.43 belongs to.',
  height: 275,
});
// P against chi-square: 1 df and 2 df curves, with the two printed pairs and the true statistics
const xs = Array.from({ length: 61 }, (_, i) => i * 0.1);
const fig2 = chart({
  title: 'P value for a chi-square: 1 and 2 degrees of freedom',
  xLabel: 'Chi-square', yLabel: 'P value',
  series: [
    { name: '1 df (two alleles)', kind: 'line', x: xs.slice(1), y: xs.slice(1).map((x) => +chiSqUpper(x, 1).toFixed(4)) },
    { name: '2 df', kind: 'line', x: xs, y: xs.map((x) => +chiSqUpper(x, 2).toFixed(4)), dash: '5 4' },
    { name: 'Printed (4.43, 0.11) and (0.27, 0.88)', kind: 'dots', x: [4.43, 0.27], y: [0.11, 0.88], size: 5, colour: 'var(--ink)' },
  ],
  xDomain: [0, 6], yDomain: [0, 1], hlines: [{ y: 0.05, text: 'P = 0.05' }],
  desc: 'P value against chi-square for one and two degrees of freedom. The two pairs printed in the paper, chi-square 4.43 with P 0.11 and chi-square 0.27 with P 0.88, lie on the 2 degrees of freedom curve, whereas a two-allele Hardy-Weinberg test has 1 degree of freedom.',
  height: 275,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'geno', figure(fig1, 'Figure 1. Observed genotype shares (dots) against Hardy-Weinberg expectations (lines) for the paper\'s 445 controls and 394 patients. Controls show a surplus of TT and a deficit of TC; patients follow their expectation closely.'));
  md = inject(md, 'pval', figure(fig2, 'Figure 2. The two printed (chi-square, P) pairs sit on the 2 degrees of freedom curve, not on the 1 degree of freedom curve a two-allele Hardy-Weinberg test uses.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
