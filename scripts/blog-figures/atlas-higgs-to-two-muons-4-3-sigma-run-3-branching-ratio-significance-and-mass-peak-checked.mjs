// Figures and numbers for src/blog/discoveries/atlas-higgs-to-two-muons-4-3-sigma-run-3-branching-ratio-significance-and-mass-peak-checked.md,
// made with the maths of the Invariant mass tool (src/lib/sci/invariant-mass.ts: fromPtEtaPhiM, pairMass, makeParams,
// expected, fit, significance, toyCounts, pValue, gaussCdf, PDG) and the Uncertainty calculator's quadrature rule. Run:
//   node scripts/blog-figures/atlas-higgs-to-two-muons-4-3-sigma-run-3-branching-ratio-significance-and-mass-peak-checked.mjs
import fs from 'node:fs';
import { fromPtEtaPhiM, pairMass, makeParams, expected, fit, significance, toyCounts, pValue, gaussCdf, PDG } from '../../src/lib/sci/invariant-mass.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/atlas-higgs-to-two-muons-4-3-sigma-run-3-branching-ratio-significance-and-mass-peak-checked.md', import.meta.url);

// From the paper: ATLAS Collaboration (2026), Measurement of the H -> mu+ mu- decay in pp collisions with the ATLAS
// detector, arXiv:2612.11444 (CC BY 4.0). Run 3 307 fb-1 at 13.6 TeV + Run 2 140 fb-1 at 13 TeV; 4.3 sigma observed,
// 3.0 expected; Run 3 alone 3.8 observed, 2.5 expected (CERN/ATLAS briefing); mu = 1.45 +- 0.33 (stat) +0.15 -0.12 (syst),
// total +0.37 -0.35; SM BR (2.17 +- 0.04)e-4; mH 125.09 GeV; fit range 110-160 GeV with 3,876,440 data events;
// about 1887 SM signal events expected in 120-130 GeV, about 87 % of the signal; 23 categories; HL-LHC about 3000 fb-1.
// Earlier ATLAS Run 2 result (Phys. Lett. B 812 (2021) 135980): 2.0 sigma observed, 1.7 expected, 139 fb-1.
// Other inputs: PDG tau mass 1.77686 GeV; LHC Higgs WG (CERN Yellow Report 4) BR(H -> tau tau) 6.256e-2 at 125.09 GeV.
// Our assumptions, not the paper's: one Gaussian peak for the signal, one exponential for the background (falling by
// e^lam across 110-160 GeV, lam = 1.5), 1 GeV bins, all categories merged into one.
const R = {};
const MH = 125.09, MMU = PDG.muon, MTAU = 1.77686, BRMM = 2.17e-4, BRTT = 6.256e-2;
// 1. How rare: one in N, and the mass-squared scaling from tau pairs.
R.oneIn = 1 / BRMM;
const beta = (m) => Math.sqrt(1 - (4 * m * m) / (MH * MH));
R.scaled = BRTT * (MMU / MTAU) ** 2 * (beta(MMU) / beta(MTAU)) ** 3;
R.scaledVsSM = R.scaled / BRMM - 1;
// 2. One decay at rest: each muon carries mH/2; the tool's pair mass of a back-to-back pair and of a tilted event.
const pMu = Math.sqrt((MH / 2) ** 2 - MMU * MMU);
R.pMu = pMu; R.gammaMu = MH / 2 / MMU;
R.restPair = pairMass(fromPtEtaPhiM(pMu, 0, 0, MMU), fromPtEtaPhiM(pMu, 0, Math.PI, MMU));
const ev = [fromPtEtaPhiM(54.5, 0.6, 0.3, MMU), fromPtEtaPhiM(43.5, -0.9, 3.1, MMU)];
R.event = pairMass(ev[0], ev[1]);
// 3. Resolution implied by '87 % of the signal in 120-130 GeV' for a Gaussian peak.
let lo = 0.5, hi = 10; for (let i = 0; i < 80; i++) { const s = (lo + hi) / 2, f = gaussCdf(130, MH, s) - gaussCdf(120, MH, s); if (f > 0.87) lo = s; else hi = s; }
R.sigma = (lo + hi) / 2;
// 4. Error and significance arithmetic (Uncertainty calculator's quadrature rule).
R.totUp = Math.hypot(0.33, 0.15); R.totDn = Math.hypot(0.33, 0.12);
R.kappa = Math.sqrt(1.45); R.kappaErr = 0.36 / (2 * Math.sqrt(1.45));
R.expComb = Math.hypot(1.7, 2.5);
R.run3Scaled = 1.7 * Math.sqrt(307 / 140);
R.obsComb = (1.7 * 2.0 + 2.5 * 3.8) / R.expComb; // Stouffer, weighted by expected significance
R.p43 = pValue(4.3); R.p30 = pValue(3.0); R.p50 = pValue(5);
R.lumi5 = 447 * (5 / 3.0) ** 2; // fb-1 for an expected 5 sigma, statistics only
R.hl = 3.0 * Math.sqrt(3000 / 447);
R.hlStat = 0.33 * Math.sqrt(447 / 3000);
// 5. Toy: all 23 categories merged into one histogram, fitted with the Invariant mass tool.
const edges = []; for (let m = 110; m <= 160; m += 1) edges.push(m);
const spec = { kind: 'gauss', nPeaks: 1, bg: 'exp', bgOrder: 0, tieWidths: false, edges, counts: new Array(edges.length - 1).fill(0) };
const NS = 1887 / 0.87, NTOT = 3876440, LAM = 1.5;
const truth = (mu) => ({ mean1: MH, sigma1: R.sigma, N1: NS * mu, B: NTOT - NS * mu, lam: LAM });
function fitIt(counts, start) {
  const s = { ...spec, counts };
  const ps = makeParams(s, { mean1: MH, sigma1: R.sigma, N1: start, B: NTOT, lam: LAM, fixed: { mean1: true, sigma1: true } });
  const best = fit(s, ps); return { s, best, z: significance(s, best, 1).z };
}
// Asimov (no fluctuations) for the SM: the median expected significance of a one-category analysis.
const asimov = fitIt(expected(spec, truth(1)), NS);
R.asimovZ = asimov.z;
R.sOverSqrtB = (() => { const mu = expected(spec, truth(1)), bg = expected(spec, { ...truth(1), N1: 0 }); let S = 0, B = 0; for (let i = 10; i < 20; i++) { S += mu[i] - bg[i]; B += bg[i]; } return { S, B, z: S / Math.sqrt(B) }; })();
// A seeded toy with the measured 1.45 times the SM signal.
const toy = fitIt(toyCounts(spec, truth(1.45), 20261220), NS * 1.45);
R.toy = { N: toy.best.values.N1, err: toy.best.errors.N1, mu: toy.best.values.N1 / NS, muErr: toy.best.errors.N1 / NS, z: toy.z };
// Spread of 200 toys at mu = 1.45 (statistics only).
const mus = []; for (let k = 0; k < 200; k++) { const t = fitIt(toyCounts(spec, truth(1.45), 1000 + k), NS * 1.45); mus.push(t.best.values.N1 / NS); }
const mean = mus.reduce((a, b) => a + b, 0) / mus.length; R.toys = { mean, sd: Math.sqrt(mus.reduce((a, b) => a + (b - mean) ** 2, 0) / (mus.length - 1)) };
R.gainNeeded = 3.0 / R.asimovZ;

// Figure 1: the toy spectrum with the background fit subtracted, and the fitted Gaussian.
const bgOnly = expected(toy.s, { ...toy.best.values, N1: 0 }), full = toy.best.mu;
const centres = edges.slice(0, -1).map((e) => e + 0.5);
const resid = toy.s.counts.map((n, i) => n - bgOnly[i]);
const f1 = figure(chart({
  title: 'One merged category: a toy muon-pair spectrum minus its background', xLabel: 'Muon-pair mass m_μμ (GeV)', yLabel: 'Events per GeV above background',
  series: [
    { name: 'toy data minus fitted background', colour: 'var(--ink)', kind: 'dots', size: 3, x: centres, y: resid, errors: toy.s.counts.map((n) => Math.sqrt(n)) },
    { name: `fitted signal, μ = ${R.toy.mu.toFixed(2)} ± ${R.toy.muErr.toFixed(2)}`, colour: 'var(--c-blog)', x: centres, y: full.map((v, i) => v - bgOnly[i]) },
  ],
  xDomain: [110, 160], yDomain: [-1500, 2000],
  desc: `A seeded toy of 3.9 million events with 1.45 times the SM signal; the Invariant mass tool's fit finds mu ${R.toy.mu.toFixed(2)} plus or minus ${R.toy.muErr.toFixed(2)}, ${R.toy.z.toFixed(1)} sigma.`,
}), `Figure 1. A seeded toy made with the Invariant mass tool's maths: 3,876,440 events between 110 and 160 GeV, as in the paper's fit range, on a smooth falling background (our assumed shape), plus 1.45 times the ${Math.round(NS)} Standard Model signal events implied by the paper's 1,887 in 120 to 130 GeV, as a Gaussian of σ = ${R.sigma.toFixed(2)} GeV. Fitted as a single category, the signal comes out at μ = ${R.toy.mu.toFixed(2)} ± ${R.toy.muErr.toFixed(2)}, only ${R.toy.z.toFixed(1)}σ: the error bars (√N, about ${Math.round(Math.sqrt(toy.s.counts[15]))} per bin) dwarf the bump. Splitting events into 23 categories by how they were made is what lifts ATLAS to 4.3σ.`);

// Figure 2: expected significance against integrated luminosity, sqrt(L) scaling through the combined point.
const Ls = []; for (let L = 0; L <= 3000; L += 20) Ls.push(L);
const f2 = figure(chart({
  title: 'Expected significance grows as √(luminosity)', xLabel: 'Integrated luminosity (fb⁻¹)', yLabel: 'Expected significance (σ)',
  series: [
    { name: '3.0σ × √(L ÷ 447 fb⁻¹)', colour: 'var(--c-blog)', x: Ls, y: Ls.map((L) => 3.0 * Math.sqrt(L / 447)) },
    { name: 'ATLAS expected: Run 2, Run 3, combined', colour: 'var(--c-tools)', kind: 'dots', size: 4.5, x: [139, 307, 447], y: [1.7, 2.5, 3.0] },
  ],
  hlines: [{ y: 5, text: '5σ, "observation"' }], vlines: [{ x: R.lumi5, text: `${Math.round(R.lumi5)} fb⁻¹` }],
  xDomain: [0, 3000], yDomain: [0, 9],
  desc: `Scaling 3.0 sigma at 447 inverse femtobarns gives 5 sigma at about ${Math.round(R.lumi5)} and ${R.hl.toFixed(1)} sigma at 3000.`,
}), `Figure 2. With statistics as the limit, expected significance grows as the square root of the data. Scaling the combined 3.0σ at 447 fb⁻¹ reaches the 5σ "observation" mark at about ${Math.round(R.lumi5)} fb⁻¹ and ${R.hl.toFixed(1)}σ at the High-Luminosity LHC's 3,000 fb⁻¹ (ignoring the higher energy, better analyses and systematic limits). The three dots are ATLAS's own expected values; Run 2's 1.7σ at 139 fb⁻¹ scaled by √(307 ÷ 140) predicts Run 3's ${R.run3Scaled.toFixed(2)}σ (ATLAS: 2.5σ).`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'toy', f1); md = inject(md, 'lumi', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(4) : v)));
