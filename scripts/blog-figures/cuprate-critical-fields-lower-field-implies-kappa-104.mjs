// Figures for src/blog/discoveries/cuprate-critical-fields-lower-field-implies-kappa-104.md,
// made with the maths of the Ginzburg-Landau simulator (src/lib/sci/ginzburg-landau.ts).
// Run: node scripts/blog-figures/cuprate-critical-fields-lower-field-implies-kappa-104.mjs
import fs from 'node:fs';
import * as G from '../../src/lib/sci/ginzburg-landau.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/cuprate-critical-fields-lower-field-implies-kappa-104.md', import.meta.url);

// Values stated in the paper: Lynnyk, Puzniak, Shi, Zhao and Jin (2023), Materials 16(14): 5111,
// doi:10.3390/ma16145111 (CC BY 4.0, licence from Crossref). Tc(onset) 117.5 K, Tc* 120 K (WHH fit),
// -mu0 dHc2/dT = 2.23 T/K, mu0 Hc2(0) = 186 T, xi = 1.33 nm, kappa = 77, lambda(0) = 102 nm,
// mu0 Hc1 = 44 mT at 5 K (intragranular), intergranular 0.5 mT, demagnetising factor D = 0.27.
const P = { TcOn: 117.5, TcStar: 120, slope: 2.23, Hc2: 186, xi: 1.33, kappa: 77, lambda: 102, Hc1: 0.044, D: 0.27 };
const PHI0 = 2.067833848e-15; // Wb, the magnetic flux quantum

const whh = (Tc) => 0.693 * Tc * P.slope;                                   // WHH dirty-limit Hc2(0)
const xiOf = (Hc2) => Math.sqrt(PHI0 / (2 * Math.PI * Hc2)) * 1e9;          // nm, from Hc2 = Phi0/(2 pi xi^2)
const HcOf = (Hc2, k) => Hc2 / G.hc2OverHc(k);                              // tool: Hc2/Hc = sqrt(2) kappa
const Hc1Of = (Hc2, k) => G.hc1OverHc(k) * HcOf(Hc2, k);                    // tool: Hc1/Hc = (ln kappa + 0.497)/(sqrt2 kappa)
const ratio = (k) => G.hc1OverHc(k) / G.hc2OverHc(k);                       // Hc1/Hc2, falls with kappa
function kappaFromRatio(target) {
  let lo = 2, hi = 2000;
  for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; if (ratio(m) > target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

const R = {
  whhOn: whh(P.TcOn), whhStar: whh(P.TcStar),
  xiFromHc2: xiOf(P.Hc2), xiFrom91: xiOf(91),
  kappaFromLengths: P.lambda / P.xi,
  Hc: HcOf(P.Hc2, P.kappa),
  Hc1pred: Hc1Of(P.Hc2, P.kappa),
  Hc1london: (PHI0 / (4 * Math.PI * (P.lambda * 1e-9) ** 2)) * (Math.log(P.kappa) + 0.497),
  kappaFromFields: kappaFromRatio(P.Hc1 / P.Hc2),
  kappaFromFieldsD: kappaFromRatio(P.Hc1 / (1 - P.D) / P.Hc2),
  Hsh: G.superheatingLargeKappa() * HcOf(P.Hc2, P.kappa),
  kappaCrit: G.kappaCritical(),
};
R.lambdaFromFields = R.kappaFromFields * P.xi;
R.lambdaFromFieldsD = R.kappaFromFieldsD * P.xi;
R.shortfall = P.Hc1 / R.Hc1pred;
R.nNeeded = 1 - P.Hc1 / R.Hc1pred;
R.Hc1withD = R.Hc1pred * (1 - P.D);

// ---------- Figure 1: the predicted lower critical field against kappa, with Hc2(0) pinned at 186 T ----------
const kGrid = Array.from({ length: 221 }, (_, i) => 20 * Math.pow(400 / 20, i / 220));
const fig1 = chart({
  title: 'Lower critical field implied by Hc2(0) = 186 T', xLabel: 'Ginzburg-Landau parameter κ', yLabel: 'µ₀Hc1 (mT)',
  series: [
    { name: 'GL theory', kind: 'line', x: kGrid, y: kGrid.map((k) => Hc1Of(P.Hc2, k) * 1000) },
    { name: 'Measured 44 mT', kind: 'line', x: [20, 400], y: [44, 44], colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [20, 400], yDomain: [20, 200],
  xTicks: [20, 50, 77, 104, 200, 400],
  vlines: [{ x: P.kappa, text: 'κ = 77 (paper)' }, { x: R.kappaFromFields, text: 'κ = 104', dy: 18 }],
  desc: 'The Ginzburg-Landau lower critical field falls as the GL parameter rises. At the paper’s kappa of 77 it is 76 mT, while the measured value is 44 mT, which needs kappa near 104.',
  height: 280,
});

// ---------- Figure 2: the three GL fields in units of Hc, against kappa ----------
const kWide = Array.from({ length: 241 }, (_, i) => 0.2 * Math.pow(500 / 0.2, i / 240));
const fig2 = chart({
  title: 'The Ginzburg-Landau field hierarchy', xLabel: 'Ginzburg-Landau parameter κ', yLabel: 'Field ÷ Hc',
  series: [
    { name: 'Hc2/Hc', kind: 'line', x: kWide, y: kWide.map((k) => Math.log10(G.hc2OverHc(k))) },
    { name: 'Hc1/Hc', kind: 'line', x: kWide, y: kWide.map((k) => (k > 0.72 ? Math.log10(G.hc1OverHc(k)) : NaN)), colour: 'var(--c-tools)' },
    { name: 'Hsh/Hc', kind: 'line', x: kWide, y: kWide.map((k) => (k >= 2 ? Math.log10(G.superheatingLargeKappa()) : k <= 0.5 ? Math.log10(G.superheatingSmallKappa(k)) : NaN)), colour: 'var(--ink)', dash: '4 3' },
  ],
  xDomain: [0.2, 500], yDomain: [-2.4, 3],
  xTicks: [0.2, 0.707, 2, 10, 77, 500], yTicks: [-2, -1, 0, 1, 2, 3],
  xFmt: (t) => (t === 0.707 ? '0.71' : String(+t.toPrecision(2))), yFmt: (t) => (t >= 0 ? `10^${t}` : `10^${t}`),
  vlines: [{ x: Math.SQRT1_2, text: 'type I | type II' }, { x: P.kappa, text: 'κ = 77', left: true }],
  hlines: [{ y: 0, text: '= Hc' }],
  desc: 'On logarithmic axes, Hc2/Hc rises as sqrt(2) kappa, Hc1/Hc falls, and the superheating field stays near 0.745 Hc at large kappa. At kappa = 77 the two critical fields are four orders of magnitude apart.',
  height: 290,
});

// ---------- Figure 3: the Meissner screening profile at kappa = 77 ----------
const ms = G.meissnerState(P.kappa, 0.02, { h: 0.5, L: 500 });
const Bof = (i) => {
  const n = ms.x.length;
  const j = Math.min(n - 2, Math.max(0, i));
  return (ms.A[j + 1] - ms.A[j]) / (ms.x[j + 1] - ms.x[j]);
};
const idx = Array.from({ length: 251 }, (_, i) => i * 2);
const xnm = idx.map((i) => ms.x[i] * P.xi);
const Bnorm = idx.map((i) => Bof(i) / Bof(0));
const fnorm = idx.map((i) => ms.f[i] ** 2);
// e-folding length of the screened field, in nm, read back from the profile
let eFold = NaN;
for (let i = 1; i < ms.x.length - 1; i++) {
  const a = Bof(i - 1) / Bof(0), b = Bof(i) / Bof(0);
  if (a >= 1 / Math.E && b < 1 / Math.E) { const t = (a - 1 / Math.E) / (a - b); eFold = (ms.x[i - 1] + t * (ms.x[i] - ms.x[i - 1])) * P.xi; break; }
}
const fig3 = chart({
  title: 'How deep the field reaches: κ = 77, ξ = 1.33 nm', xLabel: 'Depth below the surface (nm)', yLabel: 'B/B(0)  and  |ψ|²',
  series: [
    { name: 'Magnetic field B', kind: 'line', x: xnm, y: Bnorm },
    { name: 'Electron pairs |ψ|²', kind: 'line', x: xnm, y: fnorm, colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 400], yDomain: [0, 1.05],
  vlines: [{ x: P.lambda, text: 'λ = 102 nm' }],
  hlines: [{ y: 1 / Math.E, text: '1/e' }],
  desc: 'The magnetic field falls away over about 102 nm while the density of superconducting pairs is already back to its bulk value within a few nanometres, the signature of a strongly type-II superconductor.',
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'hc1', figure(fig1, 'Figure 1. The Ginzburg-Landau lower critical field that follows from the paper’s own zero-temperature upper critical field of 186 T, as the GL parameter κ is varied, computed with the Ginzburg-Landau simulator’s Hc1/Hc and Hc2/Hc relations. The paper’s κ = 77 gives 75.9 mT; its measured 44 mT needs κ = 104.3.'));
md = inject(md, 'hier', figure(fig2, 'Figure 2. The three fields of Ginzburg-Landau theory divided by the thermodynamic critical field Hc, on logarithmic axes. Hc1 exists only above κ = 1/√2, where the wall energy changes sign. The superheating field is drawn only where the tool’s small-κ and large-κ limits apply.'));
md = inject(md, 'screen', figure(fig3, 'Figure 3. The Meissner screening profile the Ginzburg-Landau simulator solves for κ = 77 at a small applied field, with depths converted to nanometres using the paper’s ξ = 1.33 nm. The field’s 1/e depth read back off the curve is ' + eFold.toFixed(1) + ' nm.'));
fs.writeFileSync(ART, md);

console.log(JSON.stringify({ ...R, eFold, kappaCrit: R.kappaCrit }, null, 1));
console.log('fig sizes', fig1.length, fig2.length, fig3.length);
