// Figures for src/blog/discoveries/factor-viii-standard-vs-extended-half-life-switch-half-life-auc-clearance-recomputed.md.
// Maths: src/lib/sci/nca.ts (the NCA PK tool: nca(), log-linear terminal fit, linear-up/log-down AUC, C0, CL, Vz).
// Inputs from Chovi-Trull M et al. (2025), Hematology Reports 17(5):53, doi:10.3390/hematolrep17050053 (CC BY 4.0 per Crossref, see article):
// median values (n = 8) for standard half-life (SHL) and extended half-life (EHL) factor VIII: dose per injection 30.1 and 28.9 IU/kg,
// C24 18.4 and 29.0, C48 5.2 and 14.1, C72 1.9 and 6.8 IU/dL, half-life 13.8 and 22.9 h, AUC 10,879 and 18,182 IU h/L,
// T5%, T2%, T1% 48.4, 70.2, 91.4 h (SHL) and 82.6, 116.6, 150.1 h (EHL). Our assumption: a profile built from the medians.
// Run: node scripts/blog-figures/factor-viii-standard-vs-extended-half-life-switch-half-life-auc-clearance-recomputed.mjs
import fs from 'node:fs';
import * as N from '../../src/lib/sci/nca.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/factor-viii-standard-vs-extended-half-life-switch-half-life-auc-clearance-recomputed.md', import.meta.url);
const P = { SHL: { c: [18.4, 5.2, 1.9], dose: 30.1, tPaper: [48.4, 70.2, 91.4], t12: 13.8, auc: 10879, peak: 79, ir: 2.9 },
            EHL: { c: [29.0, 14.1, 6.8], dose: 28.9, tPaper: [82.6, 116.6, 150.1], t12: 22.9, auc: 18182, peak: 66, ir: 2.2 } };
const T = [24, 48, 72], level = [5, 2, 1];
const out = {};
for (const k of ['SHL', 'EHL']) {
  const p = P[k];
  // Concentrations in IU/L (x10 of IU/dL) so the AUC comes out in the paper's IU h/L; bolus dose in IU/kg gives CL in L/h/kg.
  const pts = T.map((t, i) => ({ t, c: p.c[i] * 10 }));
  const r = N.nca(pts, { route: 'bolus', method: 'linlog', dose: p.dose, lambda: { mode: 'best' } });
  const lam = Math.LN2 / r.halfLife;
  const tAt = (pct) => 24 + Math.log(p.c[0] / pct) / lam;
  out[k] = { r, lam, tCalc: level.map(tAt) };
}
const stat = (k) => { const r = out[k].r, p = P[k]; return { k, t12: +r.halfLife.toFixed(2), paperT12: p.t12, c0: +(r.c0 / 10).toFixed(1), aucLast: Math.round(r.aucLast), aucInf: Math.round(r.aucInf), paperAuc: p.auc,
  aucRatio: +(r.aucInf / p.auc).toFixed(3), extrapPct: +r.extrap.toFixed(1), clmLhkg: +(r.cl * 1000).toFixed(3), clPaperAuc_mLhkg: +(p.dose / p.auc * 1000).toFixed(3), vzmLkg: +(r.vz * 1000).toFixed(1),
  vFromPaper_mLkg: +(p.dose / p.auc * 1000 * p.t12 / Math.LN2).toFixed(1), tCalc: out[k].tCalc.map((v) => +v.toFixed(1)), tPaper: p.tPaper, peakIR: +(p.peak / p.dose).toFixed(2), paperIR: p.ir, weekly: k === 'SHL' ? 3 * p.dose : 2 * p.dose }; };
console.log(JSON.stringify([stat('SHL'), stat('EHL')], null, 1));
console.log('weekly dose cut %', +((1 - 57.8 / 86.4) * 100).toFixed(1), ' C24/C48 half-life EHL', +(24 * Math.LN2 / Math.log(29 / 14.1)).toFixed(2), ' SHL C24/C48', +(24 * Math.LN2 / Math.log(18.4 / 5.2)).toFixed(2), 'SHL C48/C72', +(24 * Math.LN2 / Math.log(5.2 / 1.9)).toFixed(2));
// AUC unit check: peak 66 IU/dL decaying with t1/2 22.9 h: C0 * t12 / ln2
console.log('EHL AUC from peak, IU h/dL', +(66 * 22.9 / Math.LN2).toFixed(0), ' = IU h/L', +(66 * 22.9 / Math.LN2 * 10).toFixed(0));

const tgrid = Array.from({ length: 41 }, (_, i) => 24 + i * 4);
const log10 = (v) => Math.log10(v);
const curve = (k) => { const o = out[k]; return tgrid.map((t) => +log10(P[k].c[0] * Math.exp(-o.lam * (t - 24))).toFixed(4)); };
const p10 = (v) => String(+(10 ** v).toPrecision(2));
const fig1 = chart({
  title: 'Factor VIII after a dose: medians and a log-linear fit',
  xLabel: 'Hours after the dose', yLabel: 'Factor VIII (IU/dL, log scale)',
  series: [
    { name: 'Standard, fit', kind: 'line', x: tgrid, y: curve('SHL') },
    { name: 'Extended, fit', kind: 'line', x: tgrid, y: curve('EHL') },
    { name: 'Standard, paper medians', kind: 'dots', x: T, y: P.SHL.c.map(log10), size: 4, colour: 'var(--ink)' },
    { name: 'Extended, paper medians', kind: 'dots', x: T, y: P.EHL.c.map(log10), size: 4, colour: 'var(--muted)' },
  ],
  xDomain: [24, 184], yDomain: [-0.2, 1.7], yFmt: p10, yTicks: [log10(1), log10(2), log10(5), log10(10), log10(20), log10(50)],
  hlines: [{ y: log10(5), text: '5 IU/dL' }, { y: log10(1), text: '1 IU/dL' }],
  desc: 'A log-linear fit through the median factor VIII levels at 24, 48 and 72 hours, for a standard half-life product (steeper line, half-life 14.7 hours) and an extended half-life product (half-life 22.9 hours), with the paper medians as dots. The log scale makes each decay a straight line, and the horizontal lines mark 5 and 1 IU/dL.',
  height: 300,
});
const lv = [5, 2, 1];
const fig2 = chart({
  title: 'Hours until factor VIII falls to 5, 2 and 1 IU/dL',
  xLabel: 'Level reached (IU/dL)', yLabel: 'Hours after the dose',
  series: [
    { name: 'Standard, paper', kind: 'dots', x: lv, y: P.SHL.tPaper, size: 5, colour: 'var(--muted)' },
    { name: 'Standard, fit', kind: 'line', x: lv, y: out.SHL.tCalc.map((v) => +v.toFixed(1)) },
    { name: 'Extended, paper', kind: 'dots', x: lv, y: P.EHL.tPaper, size: 5, colour: 'var(--ink)' },
    { name: 'Extended, fit', kind: 'line', x: lv, y: out.EHL.tCalc.map((v) => +v.toFixed(1)) },
  ],
  xDomain: [1, 5], yDomain: [30, 170], xTicks: [1, 2, 5],
  desc: 'The paper medians for the time to reach 5, 2 and 1 IU/dL, as dots, against the times a single exponential fit through the 24 hour, 48 hour and 72 hour medians predicts, as lines. The fit follows the 5 per cent times closely and falls short at 1 per cent, because the real decay has a slower tail.',
  height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'decay', figure(fig1, 'Figure 1. Median factor VIII levels at 24, 48 and 72 hours (dots) with the log-linear fit the NCA PK tool makes through them. The fit for the extended product gives a half-life of 22.9 hours, the paper\'s own figure.'));
  md = inject(md, 'times', figure(fig2, 'Figure 2. Time to reach 5, 2 and 1 IU/dL: the paper\'s medians (dots) against one-exponential times from the fit (lines). Both products have a slower tail than a single exponential.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
