// Figures for src/blog/discoveries/peru-exome-carrier-frequency-hardy-weinberg-affected-births-recomputed.md.
// Maths: src/lib/sci/carrier.ts (the Carrier risk calculator: exact fractions, onePerson, offspringAR, parseProb) and
// src/lib/sci/distributions.ts (dpoisRaw, gammaPQ: the Distribution explorer's Poisson and chi-square tail).
// Inputs from Abarca Barriga, Vasquez-Sotomayor and Punil Luciano (2026), Front. Genet. 17:1876411,
// doi:10.3389/fgene.2026.1876411 (CC BY 4.0): 178 patients; carrier counts GJB2 7, ABCA4 4, PAH 3, BBS1 2; 65, 71, 29, 11, 1, 1
// patients with 0 to 5 variants; 170 variants; 40.26, 12.92, 7.22 and 3.19 per 100,000 as the paper's printed prevalences.
// Run: node scripts/blog-figures/peru-exome-carrier-frequency-hardy-weinberg-affected-births-recomputed.mjs
import fs from 'node:fs';
import * as C from '../../src/lib/sci/carrier.ts';
import { dpoisRaw, gammaPQ } from '../../src/lib/sci/distributions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/peru-exome-carrier-frequency-hardy-weinberg-affected-births-recomputed.md', import.meta.url);
const N = 178, P = C.parseProb;
const genes = [['GJB2', 7, 40.26], ['ABCA4', 4, 12.92], ['PAH', 3, 7.22], ['BBS1', 2, 3.19]];
// Hardy-Weinberg: carrier frequency c = 2q(1-q), so q = (1 - sqrt(1 - 2c)) / 2, and affected = q^2.
const qFromC = (c) => (1 - Math.sqrt(1 - 2 * c)) / 2;
const hw = (c) => qFromC(c) ** 2 * 1e5;
const couple = (k) => C.offspringAR(C.q(k, N), C.q(k, N)).childAffected.num() * 1e5;

const cs = Array.from({ length: 61 }, (_, i) => i * 0.001);
const fig1 = chart({
  title: 'Affected per 100,000: Hardy-Weinberg against two carrier parents',
  xLabel: 'Carrier frequency in the sample', yLabel: 'Affected per 100,000',
  series: [
    { name: 'Hardy-Weinberg q²', kind: 'line', x: cs, y: cs.map((c) => +hw(c).toFixed(3)) },
    { name: 'Two carriers × 1/4', kind: 'line', x: cs, y: cs.map((c) => +(c * c / 4 * 1e5).toFixed(3)), dash: '5 4' },
    { name: '', noLegend: true, kind: 'dots', x: genes.map((g) => g[1] / N), y: genes.map((g) => g[2]), size: 4, colour: 'var(--ink)', label: { text: 'paper: GJB2', at: [7 / N, 40.26], dx: -8, dy: -8, anchor: 'end' } },
  ],
  xDomain: [0, 0.06], yDomain: [0, 90],
  desc: 'The Hardy-Weinberg prevalence q squared and the two-carrier-parents risk c squared over 4, each per 100,000, against the carrier frequency. The four printed prevalences for GJB2, ABCA4, PAH and BBS1 lie exactly on the Hardy-Weinberg curve, a few per cent above the two-carrier line.',
  height: 275,
});

const ds = Array.from({ length: 50 }, (_, i) => 0.5 + i * 0.01);
const resid = (d) => C.onePerson(C.q(7, N), { testNegative: true, detection: P(String(+d.toFixed(2))) }, false).posterior[0].num() * 100;
const fig2 = chart({
  title: 'Carrier risk left after a negative test (GJB2 prior 7/178)',
  xLabel: 'Detection rate of the test', yLabel: 'Residual carrier risk (%)',
  series: [{ name: '', noLegend: true, kind: 'line', x: ds, y: ds.map((d) => +resid(d).toFixed(4)) },
    { name: '', noLegend: true, kind: 'dots', x: [0.9], y: [+resid(0.9).toFixed(4)], size: 5, colour: 'var(--ink)', label: { text: '90 %: 0.41 %', dx: 8, dy: -8 } }],
  xDomain: [0.5, 1], yDomain: [0, 4.5], xFmt: (v) => Math.round(v * 100) + ' %',
  hlines: [{ y: 7 / N * 100, text: 'before the test: 3.93 %' }],
  desc: 'The Bayesian residual carrier risk for a prior of 7 in 178 after a negative test, as the detection rate runs from 50 to 99 per cent. At 90 per cent the risk is 7 in 1717, about 0.41 per cent.',
  height: 275,
});

// Variants per patient against a Poisson with the observed mean.
const obs = [65, 71, 29, 11, 1, 1], mean = 170 / N;
const exp = obs.map((_, k) => N * dpoisRaw(k, mean));
const o4 = [65, 71, 29, 13], e4 = [exp[0], exp[1], exp[2], N - exp[0] - exp[1] - exp[2]];
const chi2 = o4.reduce((s, o, i) => s + (o - e4[i]) ** 2 / e4[i], 0), pval = gammaPQ(1, chi2 / 2)[1];
const ks = [0, 1, 2, 3, 4, 5];
const fig3 = chart({
  title: 'Variants per patient: observed and Poisson',
  xLabel: 'Variants carried by one patient', yLabel: 'Patients (of 178)',
  series: [
    { name: 'Poisson, mean 0.955', kind: 'line', x: ks, y: exp.map((v) => +v.toFixed(2)) },
    { name: 'Observed', kind: 'dots', x: ks, y: obs, size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [0, 5], yDomain: [0, 80], xTicks: ks,
  desc: `Observed numbers of patients with 0 to 5 variants (65, 71, 29, 11, 1, 1) against the Poisson expectation for a mean of 170 variants in 178 patients, which is 0.955. A chi-square test on four pooled classes gives ${chi2.toFixed(2)} on 2 degrees of freedom, p = ${pval.toFixed(2)}.`,
  height: 260,
});

const a = C.onePerson(P('7/178'), { testNegative: true, detection: P('90 %') }, false).posterior[0];
const p7 = C.q(7, N), o0 = C.offspringAR(p7, p7), o1 = C.offspringAR(a, p7), o2 = C.offspringAR(a, a);
console.log(JSON.stringify({
  genes: genes.map(([g, k, pp]) => ({ g, c: +(k / N).toFixed(4), q: +qFromC(k / N).toFixed(5), hw: +hw(k / N).toFixed(2), paper: pp, couple: +couple(k).toFixed(2), ratio: +(hw(k / N) / couple(k)).toFixed(3) })),
  residual: [0.5, 0.8, 0.9, 0.95, 0.99].map((d) => ({ d, r: String(C.onePerson(C.q(7, N), { testNegative: true, detection: P(String(d)) }, false).posterior[0]), pct: +resid(d).toFixed(3) })),
  residual90: { frac: String(a), pct: C.pct(a), oneIn: C.oneIn(a) },
  child_noTests: { frac: String(o0.childAffected), pct: C.pct(o0.childAffected), oneIn: C.oneIn(o0.childAffected) },
  child_oneNeg: { frac: String(o1.childAffected), pct: C.pct(o1.childAffected), oneIn: C.oneIn(o1.childAffected) },
  child_bothNeg: { frac: String(o2.childAffected), pct: C.pct(o2.childAffected), oneIn: C.oneIn(o2.childAffected) },
  poisson: { mean: +mean.toFixed(4), exp: exp.map((v) => +v.toFixed(1)), pooled: e4.map((v) => +v.toFixed(1)), chi2: +chi2.toFixed(2), p: +pval.toFixed(2), p1: +(1 - Math.exp(-mean)).toFixed(4), p2: +(1 - Math.exp(-mean) * (1 + mean)).toFixed(4), obs1: +(113 / N).toFixed(4), obs2: +(42 / N).toFixed(4) },
  peruPop: Math.round(13830 / 40.26e-5),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'hw', figure(fig1, 'Figure 1. The paper\'s printed prevalences (dots) fall exactly on the Hardy-Weinberg curve q², with q from carrier frequency = 2q(1−q). The dashed line is the chance that two unrelated carriers meet and have an affected child, which sits 1 to 4 per cent lower.'));
  md = inject(md, 'resid', figure(fig2, 'Figure 2. What a negative test does to a carrier risk of 7 in 178, from the Bayesian table in the Carrier risk calculator. Better tests shrink the leftover risk, but it never reaches zero.'));
  md = inject(md, 'pois', figure(fig3, 'Figure 3. How many variants each of the 178 patients carried (dots), against a Poisson curve with the same mean. The variants fall as independent chance events.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
