// Figures and numbers for src/blog/discoveries/primordial-black-hole-dark-matter-fine-tuning-relic-hawking-and-collapse-checked.md,
// made with the maths of the Relic abundance tool (src/lib/sci/relic-abundance.ts: solveBoltzmann, requiredSigma, GEV2_TO_CM3S),
// the Black hole thermodynamics tool (src/lib/sci/black-hole-thermodynamics.ts: hawkingT, lifetime, alphaPage, massEvaporatingIn)
// and the Special functions tool (src/lib/sci/special-functions.ts: erfc). Run:
//   node scripts/blog-figures/primordial-black-hole-dark-matter-fine-tuning-relic-hawking-and-collapse-checked.mjs
import fs from 'node:fs';
import { solveBoltzmann, requiredSigma, GEV2_TO_CM3S } from '../../src/lib/sci/relic-abundance.ts';
import { hawkingT, lifetime, alphaPage, massEvaporatingIn, YEAR } from '../../src/lib/sci/black-hole-thermodynamics.ts';
import { erfc } from '../../src/lib/sci/special-functions.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/primordial-black-hole-dark-matter-fine-tuning-relic-hawking-and-collapse-checked.md', import.meta.url);

// From the paper: Profumo (2026), Phys. Rev. D 114, 063025, doi:10.1103/nk1q-5k51 (CC BY 4.0), arXiv 2606.12775.
// Barbieri-Giudice Delta = max |d ln Omega / d ln x_i|. Tiers: ~1 natural, 10-100 moderate, >>100 highly tuned (SUSY criterion Delta < 10).
// B1 off-resonance Higgs-portal singlet: <sigma v> ~ lambda^2 / (8 pi M_S^2), normalised so M_S = 2 TeV, lambda = 1 gives 0.12; Delta = 2.
// B2 Higgs funnel: M_S 60.7 GeV, lambda 0.026, Gamma_h 4.07e-3 GeV, Delta ~ 6500 (rough pole estimate 1.2e5). B3 coannihilation: Delta = x_F M_NLSP / M_chi ~ 26-50 (benchmark ~48), x_F ~ 25.
// Asteroid-mass window 1e17 to 1e22 g. Radiation domination: beta = 1/2 erfc(delta_c / (sqrt2 sigma)), Delta_sigma = 1 + delta_c^2 / sigma^2,
// delta_c 0.45-0.55; beta ~ 1e-9 to 1e-15 for f_PBH = 1, needing delta_c^2/(2 sigma^2) ~ 20-35, sigma ~ 0.05-0.07; Layer 1 Delta 57-70 (RD), ~14 (MD).
const R = {};
// 1. Relic abundance: real scalar (g = 1) at 2 TeV. Required s-wave <sigma v> for 0.12.
const base = { m: 2000, g: 1, a: 2.2e-26, b: 0 };
const req = requiredSigma(base); R.aReq = req.value; R.omega = req.omega;
const sol0 = solveBoltzmann({ ...base, a: R.aReq }); R.xf = sol0.xf;
R.aPaperFormula = 1 / (8 * Math.PI * 2000 ** 2) * GEV2_TO_CM3S; // lambda = 1, M = 2 TeV, in cm3/s
R.omegaPaperFormula = solveBoltzmann({ ...base, a: R.aPaperFormula }).omega;
// Coupling lambda: a scales as lambda^2. Mass M: a scales as 1/M^2 at fixed lambda.
const eps = 0.01, om = (m, a) => solveBoltzmann({ m, g: 1, a, b: 0 }).omega;
const dl = (f) => (Math.log(f(1 + eps)) - Math.log(f(1 - eps))) / (Math.log(1 + eps) - Math.log(1 - eps));
R.deltaA = Math.abs(dl((k) => om(2000, R.aReq * k)));
R.deltaLambda = Math.abs(dl((k) => om(2000, R.aReq * k * k)));
R.deltaMass = Math.abs(dl((k) => om(2000 * k, R.aReq / (k * k))));
R.deltaMassFixedA = Math.abs(dl((k) => om(2000 * k, R.aReq)));
// Coannihilation: the tool's freeze-out x_F across masses, and Delta = x_F (1 + delta).
R.xfByMass = {}; for (const m of [100, 500, 1000, 2000]) { const r = requiredSigma({ m, g: 2, a: 2.2e-26, b: 0 }); R.xfByMass[m] = solveBoltzmann({ m, g: 2, a: r.value, b: 0 }).xf; }
R.coann = { d004: R.xfByMass[1000] * 1.04, d1: R.xfByMass[1000] * 2 };
// 2. Hawking evaporation at the window's edges, Page emission (photons, gravitons, 3 neutrino species): the tool's default.
const alpha = alphaPage(6), kg = (g) => g / 1000, KEV = 1.160451812e7; // K per keV
R.T1e17 = hawkingT(kg(1e17)); R.T1e22 = hawkingT(kg(1e22)); R.T1e17keV = R.T1e17 / KEV; R.T1e22keV = R.T1e22 / KEV;
R.life1e17Gyr = lifetime(kg(1e17), alpha) / YEAR / 1e9; R.life1e22Gyr = lifetime(kg(1e22), alpha) / YEAR / 1e9;
R.mEvapNow = massEvaporatingIn(13.787e9 * YEAR, alpha) * 1000; // grams
// 3. Collapse: beta = 1/2 erfc(delta_c / (sqrt2 sigma)); Delta exact = d ln beta / d ln sigma; approximation 1 + delta_c^2/sigma^2.
const beta = (s, dc) => 0.5 * erfc(dc / (Math.SQRT2 * s));
const sigmaFor = (b, dc) => { let lo = 0.005, hi = 1; for (let k = 0; k < 100; k++) { const m = Math.sqrt(lo * hi); (beta(m, dc) < b) ? (lo = m) : (hi = m); } return lo; };
const dExact = (s, dc) => { const h = 1e-5; return (Math.log(beta(s * (1 + h), dc)) - Math.log(beta(s * (1 - h), dc))) / (Math.log(1 + h) - Math.log(1 - h)); };
R.collapse = {};
for (const dc of [0.45, 0.55]) for (const b of [1e-9, 1e-15]) { const s = sigmaFor(b, dc); R.collapse[`dc${dc}_b${b}`] = { sigma: s, exponent: dc * dc / (2 * s * s), exact: dExact(s, dc), approx: 1 + dc * dc / (s * s) }; }
R.paperCheck = { dc045s006: 1 + 0.45 ** 2 / 0.06 ** 2, dc055s006: 1 + 0.55 ** 2 / 0.06 ** 2, beta045s006: beta(0.06, 0.45), beta055s006: beta(0.06, 0.55) };
// What a 1 % change in sigma does to beta (and so to the dark matter density) at beta = 1e-15.
{ const s = sigmaFor(1e-15, 0.45); R.onePercent = beta(s * 1.01, 0.45) / beta(s, 0.45); }

// Figure 1: Delta against the beta needed (log), exact erfc against the paper's 1 + delta_c^2/sigma^2.
const lb = [], ex = [], ap = [];
for (let l = -6; l >= -20.001; l -= 0.25) { const s = sigmaFor(10 ** l, 0.45); lb.push(-l); ex.push(dExact(s, 0.45)); ap.push(1 + 0.45 ** 2 / s ** 2); }
const f1 = figure(chart({
  title: 'Sensitivity of PBH dark matter to the fluctuation size σ (radiation era)', xLabel: 'Collapse fraction β needed (10^−x)', yLabel: 'Δ = |d ln β / d ln σ|',
  series: [
    { name: 'exact, from erfc', colour: 'var(--c-blog)', x: lb, y: ex },
    { name: '1 + δc²/σ² (paper)', colour: 'var(--c-tools)', x: lb, y: ap },
  ],
  hlines: [{ y: 10, text: 'Δ = 10' }, { y: 100, text: 'Δ = 100' }],
  xDomain: [6, 20], yDomain: [0, 100], xTicks: [6, 8, 10, 12, 14, 16, 18, 20], xFmt: (v) => `10⁻${String(v).replace(/./g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])}`,
  desc: `At beta = 1e-9 Delta is ${R.collapse['dc0.45_b1e-9'].exact.toFixed(0)}; at 1e-15, ${R.collapse['dc0.45_b1e-15'].exact.toFixed(0)}.`,
}), `Figure 1. The Special functions tool's erfc gives the fraction of the early universe that collapses, β = ½ erfc(δc/√2σ), and its log-slope with respect to σ, the Barbieri-Giudice Δ. For the β of 10⁻⁹ to 10⁻¹⁵ that asteroid-mass PBH dark matter needs, Δ runs from ${R.collapse['dc0.45_b1e-9'].exact.toFixed(0)} to ${R.collapse['dc0.45_b1e-15'].exact.toFixed(0)}, so a 0.1 % change in σ shifts the dark matter density by about 4 to 6 %. The paper's shortcut 1 + δc²/σ² lies on top of the exact curve (within 0.1). The curve does not depend on δc: a larger threshold just needs a larger σ.`);

// Figure 2: relic density against mass at fixed coupling (a ∝ 1/M²), normalised at 2 TeV.
const ms = [], oms = [];
for (let k = 0; k <= 20; k++) { const l = Math.log10(200) + k * 0.1; const m = 10 ** l; ms.push(l); oms.push(Math.log10(om(m, R.aReq * (2000 / m) ** 2))); }
const f2 = figure(chart({
  title: 'Off-resonance WIMP: relic density against mass, fixed coupling', xLabel: 'Mass (GeV)', yLabel: 'Ω h²',
  series: [{ name: 'Relic abundance tool', colour: 'var(--c-blog)', x: ms, y: oms }],
  hlines: [{ y: Math.log10(0.12), text: 'Ω h² = 0.12' }],
  xDomain: [Math.log10(200), Math.log10(20000)], yDomain: [-3, 1], xTicks: [Math.log10(200), 3, Math.log10(2000), 4],
  xFmt: (v) => String(Math.round(10 ** v)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), yTicks: [-3, -2, -1, 0, 1], yFmt: (v) => String(+(10 ** v).toPrecision(1)),
  desc: `Slope ${R.deltaMass.toFixed(2)}: a 1 % heavier particle makes about 2 % more dark matter.`,
}), `Figure 2. The Relic abundance tool's full freeze-out solution for a real scalar whose cross-section falls as 1/M² at fixed coupling, set to give Ω h² = 0.12 at 2 TeV. On log axes the line has slope ${R.deltaMass.toFixed(2)}: the Barbieri-Giudice Δ with respect to the mass is about 2, the paper's "natural" benchmark. The small shortfall from exactly 2 comes from the freeze-out point, which shifts slowly with mass.`);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'collapse', f1); md = inject(md, 'relic', f2);
fs.writeFileSync(ART, md);
console.log(JSON.stringify(R, (k, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));
