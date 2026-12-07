// Figures for src/blog/discoveries/pvdbp-nicaragua-dn-ds-z-test-3-17-one-or-two-tailed-p-value.md, made with the
// maths of the dN/dS calculator (src/lib/sci/dnds.ts) and the harmonic sums of the Coalescent simulator
// (src/lib/sci/coalescent.ts), plus normCdf from src/lib/sci/stats.ts, which dnds.ts itself uses for the p value.
// Run: node scripts/blog-figures/pvdbp-nicaragua-dn-ds-z-test-3-17-one-or-two-tailed-p-value.mjs
import fs from 'node:fs';
import { ng86, CODE } from '../../src/lib/sci/dnds.ts';
import { normCdf, normInv } from '../../src/lib/sci/stats.ts';
import { harmonic } from '../../src/lib/sci/coalescent.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pvdbp-nicaragua-dn-ds-z-test-3-17-one-or-two-tailed-p-value.md', import.meta.url);

// From Ortega-Monroy et al. (2025), Front. Malar. 3: 1620450, doi:10.3389/fmala.2025.1620450 (CC BY).
const Z_PAPER = 3.17, N_SEQ = 63, BP = 891, CODONS = BP / 3, THETA_W = 0.004, PI_RESULTS = 0.006, PI_ABSTRACT = 0.0044, D_PAPER = 1.531;

// --- Step 1: the two tails ---
const p2 = (z) => 2 * normCdf(-Math.abs(z)), p1 = (z) => normCdf(-Math.abs(z));
const zFor2Tail = normInv(0.9995);

// --- Step 3: Watterson's theta and Tajima's D, using the Coalescent simulator's harmonic sums ---
const a1 = harmonic(N_SEQ), a2 = harmonic(N_SEQ, 2);
const sImplied = THETA_W * a1 * BP;
function tajimaD(k, S, n) { // Tajima (1989); a1 and a2 from the tool, the rest from the published formula
  const A1 = harmonic(n), A2 = harmonic(n, 2);
  const b1 = (n + 1) / (3 * (n - 1)), b2 = (2 * (n * n + n + 3)) / (9 * n * (n - 1));
  const c1 = b1 - 1 / A1, c2 = b2 - (n + 2) / (A1 * n) + A2 / (A1 * A1);
  const e1 = c1 / A1, e2 = c2 / (A1 * A1 + A2);
  const v = e1 * S + e2 * S * (S - 1);
  return v > 0 ? (k - S / A1) / Math.sqrt(v) : NaN;
}

// --- Steps 4 and 5: a synthetic 297-codon pair, OUR OWN sequence, run through the tool ---
const CODONS_OK = Object.keys(CODE).filter((c) => CODE[c] !== '*');
let seed = 1620450; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const base = Array.from({ length: CODONS }, () => CODONS_OK[Math.floor(rnd() * CODONS_OK.length)]);
const A = base.join('');
const order = base.map((_, i) => i).sort(() => rnd() - 0.5);
const nonsynAt = (c) => { // one single-base change that alters the amino acid and makes no stop codon
  for (const p of [0, 1, 2]) for (const b of 'ACGT') {
    if (b === c[p]) continue;
    const m = c.slice(0, p) + b + c.slice(p + 1);
    if (CODE[m] && CODE[m] !== '*' && CODE[m] !== CODE[c]) return m;
  }
  return c;
};
const mutated = (k) => { const out = base.slice(); let done = 0; for (const i of order) { if (done >= k) break; const m = nonsynAt(out[i]); if (m !== out[i]) { out[i] = m; done++; } } return out.join(''); };
const KS = Array.from({ length: 24 }, (_, i) => i + 1);
const runs = KS.map((k) => { const r = ng86(A, mutated(k)); return { k, Nd: r.Nd, Sd: r.Sd, dN: r.dN, seN: r.seN, dS: r.dS, z: r.z, p2: r.pZ }; });
const sites = ng86(A, A);

// Interpolate the number of nonsynonymous differences that gives the paper's Z.
const hi = runs.find((r) => r.z >= Z_PAPER), lo = runs[runs.indexOf(hi) - 1];
const ndForZ = lo.Nd + ((Z_PAPER - lo.z) * (hi.Nd - lo.Nd)) / (hi.z - lo.z);

// The same closed-form route applied to the paper's own pi (mean pairwise differences over the region).
const jc = (p) => -0.75 * Math.log(1 - (4 * p) / 3);
const jcSe = (p, L) => { const x = 1 - (4 * p) / 3; return Math.sqrt((p * (1 - p)) / (L * x * x)); };
const zFromK = (k) => { const p = k / sites.N; return jc(p) / jcSe(p, sites.N); };

console.log(JSON.stringify({
  tails: { z: Z_PAPER, two: +p2(Z_PAPER).toPrecision(6), one: +p1(Z_PAPER).toPrecision(6), zNeededForTwoTailed001: +zFor2Tail.toFixed(4) },
  watterson: { a1: +a1.toFixed(6), a2: +a2.toFixed(6), sImplied: +sImplied.toFixed(2) },
  tajima: [16, 17, 18].map((S) => ({ S, results: +tajimaD(PI_RESULTS * BP, S, N_SEQ).toFixed(3), abstract: +tajimaD(PI_ABSTRACT * BP, S, N_SEQ).toFixed(3) })),
  dPaper: D_PAPER,
  synthetic: { codons: sites.codons, S: +sites.S.toFixed(3), N: +sites.N.toFixed(3) },
  runs: runs.filter((r) => [5, 8, 10, 11, 15].includes(r.Nd)).map((r) => ({ Nd: r.Nd, Sd: r.Sd, dN: +r.dN.toFixed(5), seN: +r.seN.toFixed(5), z: +r.z.toFixed(3), p2: +r.p2.toPrecision(3), dSisZero: Object.is(r.dS, 0), omega: r.dN / r.dS })),
  ndForZ: +ndForZ.toFixed(2),
  fromPaperPi: { k: +(PI_RESULTS * BP).toFixed(3), z: +zFromK(PI_RESULTS * BP).toFixed(4), two: +p2(zFromK(PI_RESULTS * BP)).toPrecision(4), one: +p1(zFromK(PI_RESULTS * BP)).toPrecision(4) },
  fromAbstractPi: { k: +(PI_ABSTRACT * BP).toFixed(3), z: +zFromK(PI_ABSTRACT * BP).toFixed(4) },
}));

// Figure 1: p value against Z, both tails, on a log axis.
const zs = Array.from({ length: 121 }, (_, i) => 2 + i * 0.02);
const fig1 = chart({
  title: 'Turning a selection Z into a p value',
  xLabel: 'Z statistic (dN − dS, divided by its standard error)', yLabel: 'p value (log scale)',
  series: [
    { name: 'Two-tailed', kind: 'line', x: zs, y: zs.map((z) => Math.log10(p2(z))) },
    { name: 'One-tailed', kind: 'line', x: zs, y: zs.map((z) => Math.log10(p1(z))), colour: 'var(--c-tools)' },
  ],
  xDomain: [2, 4.4], yDomain: [Math.log10(2e-5), Math.log10(0.05)],
  yTicks: [-2, -3, -4], yFmt: (v) => (10 ** v).toExponential(0).replace('e-2', ' = 0.01').replace('e-3', ' = 0.001').replace('1 ', ''),
  hlines: [{ y: Math.log10(0.001), text: 'p = 0.001' }],
  vlines: [{ x: Z_PAPER, text: `Z = ${Z_PAPER}`, left: true }, { x: +zFor2Tail.toFixed(4), text: `${zFor2Tail.toFixed(2)}`, dy: 16 }],
  desc: `The p value against the Z statistic, both tails, on a logarithmic scale. At the paper's Z of 3.17 the one-tailed p is 0.00076, below 0.001, while the two-tailed p is 0.00152, above it; the two-tailed p reaches 0.001 only at Z = ${zFor2Tail.toFixed(2)}.`,
  height: 300,
});

// Figure 2: Tajima's D against pi for S = 16, 17 and 18, with the paper's printed D and its two pi values.
const pis = Array.from({ length: 101 }, (_, i) => 0.002 + (i * 0.006) / 100);
const fig2 = chart({
  title: 'Which nucleotide diversity fits the printed Tajima\'s D?',
  xLabel: 'Nucleotide diversity π (per site)', yLabel: "Tajima's D",
  series: [16, 17, 18].map((S, i) => ({ name: `${S} segregating sites`, kind: 'line', x: pis, y: pis.map((pi) => +tajimaD(pi * BP, S, N_SEQ).toFixed(4)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i], dash: i === 2 ? '5 4' : undefined })),
  xDomain: [0.002, 0.008], yDomain: [-1.2, 3.2],
  xFmt: (v) => v.toFixed(3),
  hlines: [{ y: D_PAPER, text: `printed D = ${D_PAPER}` }],
  vlines: [{ x: PI_ABSTRACT, text: '0.0044 (abstract)', left: true, dy: 150 }, { x: PI_RESULTS, text: '0.006 (results)', dy: 150 }],
  desc: `Tajima's D against nucleotide diversity for 63 sequences over 891 base pairs, for 16, 17 and 18 segregating sites. The paper's printed D of 1.531 lines up with the results section's value of 0.006, not with the abstract's 0.0044.`,
  height: 310,
});

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'tails', figure(fig1, `Figure 1. The p value a Z statistic gives, both tails, with the normal distribution function the dN/dS calculator itself uses. At Z = 3.17 the one-tailed p is 0.000762 and the two-tailed p is 0.001524: only one of them is "below 0.001". The two-tailed p crosses 0.001 at Z = ${zFor2Tail.toFixed(4)}.`));
  md = inject(md, 'tajima', figure(fig2, `Figure 2. Tajima's D worked out from its published formula with the Coalescent simulator's harmonic sums, for 63 sequences over 891 base pairs. θ_w = 0.004 means 16 to 18 segregating sites; across all three the printed D of 1.531 matches the results section's π = 0.006 and not the abstract's 0.0044.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
