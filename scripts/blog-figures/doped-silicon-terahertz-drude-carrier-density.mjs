// Figures for src/blog/discoveries/doped-silicon-terahertz-drude-carrier-density.md, made with the maths of the
// Dielectric function calculator (src/lib/sci/dielectric-function.ts: the Drude term, eps1 zero crossings,
// sigma1 and plasmaFromDensity).
// Run: node scripts/blog-figures/doped-silicon-terahertz-drude-carrier-density.mjs
import fs from 'node:fs';
import * as D from '../../src/lib/sci/dielectric-function.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/doped-silicon-terahertz-drude-carrier-density.md', import.meta.url);

// Every input below is printed in Mazaheri et al. (2024), EPJ Web of Conferences 309, 09006,
// doi:10.1051/epjconf/202430909006 (CC BY 4.0): Table 1 (wafer, omega_p, omega_tau, resistivity, n)
// plus m* = 0.29 m_e (n-doped), 0.39 m_e (p-doped), eps_inf = 11.5 or 12, and the 0.1-10 THz band.
const W = [
  { id: 14, wp: 127.7, wt: 4.7, rho: 0.003, n: 5.13e18, einf: 12, ms: 0.39 },
  { id: 15, wp: 19.3, wt: 13.3, rho: 0.90, n: 1.17e17, einf: 11.5, ms: 0.29 },
  { id: 17, wp: 20.2, wt: 13.0, rho: 1.29, n: 2.23e17, einf: 11.5, ms: 0.29 },
  { id: 19, wp: 128.5, wt: 5.4, rho: 0.003, n: 5.21e18, einf: 12, ms: 0.39 },
  { id: 24, wp: 18.5, wt: 12.0, rho: 1.57, n: 2.81e16, einf: 11.5, ms: 0.29 },
];
const TWOPI = 2 * Math.PI;
// Reading A: the tabulated number is the ordinary frequency omega_p / 2 pi in THz.
// Reading B: it is the angular frequency in 10^12 rad/s, so the ordinary frequency is that number / 2 pi.
const eV = (thz) => thz / D.THZ;
const pars = (w, reading) => (reading === 'A' ? [eV(w.wp), eV(w.wt)] : [eV(w.wp / TWOPI), eV(w.wt / TWOPI)]);
const model = (w, reading) => ({ einf: w.einf, comps: [{ kind: 'drude', p: pars(w, reading) }] });
// Carrier density (cm^-3) that a Drude plasma frequency implies for a given mass, by inverting plasmaFromDensity.
const one = (ms) => D.plasmaFromDensity(1e6, ms); // omega_p (eV) for n = 1 cm^-3
const nFrom = (wpEV, ms) => (wpEV / one(ms)) ** 2;
const massFrom = (nCm3, wpEV) => (D.plasmaFromDensity(nCm3 * 1e6, 1) / wpEV) ** 2;
// Drude d.c. resistivity straight out of the tool: sigma1 is flat as the photon energy goes to zero.
const rhoDC = (w, reading) => { const E = 1e-5, e = D.epsAt(model(w, reading), E); return 1 / D.sigma1(e[1], E); };
const edge = (w, reading) => {
  const Es = D.logGrid(eV(0.02), eV(400), 4000), e = D.epsSpectrum(model(w, reading), Es);
  return D.zeroCrossings(Es, e.map((x) => x[0])).filter((z) => z.rising).map((z) => z.x * D.THZ);
};

const out = W.map((w) => {
  const [wpA] = pars(w, 'A'), [wpB] = pars(w, 'B');
  return {
    id: w.id, nPrinted: w.n, kRatio: w.n / w.wp ** 2,
    mA: massFrom(w.n, wpA), mB: massFrom(w.n, wpB),
    nFreeA: nFrom(wpA, 1), nFreeB: nFrom(wpB, 1), nStarB: nFrom(wpB, w.ms), nStarA: nFrom(wpA, w.ms),
    rhoA: rhoDC(w, 'A'), rhoB: rhoDC(w, 'B'), rhoPrinted: w.rho,
    edgeA: edge(w, 'A'), edgeB: edge(w, 'B'),
    wpA_eV: wpA, wpB_eV: wpB, gA_eV: pars(w, 'A')[1], gB_eV: pars(w, 'B')[1],
  };
});

// Figure 1: eps1 of the two degenerate wafers under both readings, with the measured band marked.
const fs1 = D.logGrid(0.1, 60, 300); // THz
const e1of = (w, reading) => { const M = model(w, reading); return fs1.map((f) => D.epsAt(M, eV(f))[0]); };
const fig1 = chart({
  title: 'Wafer #14: where ε₁ crosses zero, two readings', xLabel: 'Frequency (THz)', yLabel: 'ε₁',
  series: [
    { name: 'rad/ps', kind: 'line', x: fs1.map(Math.log10), y: e1of(W[0], 'B') },
    { name: 'THz', kind: 'line', x: fs1.map(Math.log10), y: e1of(W[0], 'A') },
  ],
  xTicks: [0.1, 0.3, 1, 3, 10, 30].map((v) => Math.log10(v)), xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  xDomain: [Math.log10(0.1), Math.log10(60)], yDomain: [-40, 25],
  bands: [{ x0: Math.log10(0.1), x1: Math.log10(10), text: 'measured, 0.1 to 10 THz' }],
  hlines: [{ y: 0, text: 'ε₁ = 0' }],
  desc: 'The real part of the dielectric function of the most heavily doped wafer, worked out from the paper\'s own Drude parameters under the two possible readings of its frequency column. Read as rad/ps the zero crossing falls at 5.8 THz, inside the 0.1 to 10 THz band the experiment covers; read as THz it falls at 36.6 THz, far outside it.',
  height: 280,
});

// Figure 2: printed density divided by the density the plasma frequency implies with the free-electron mass.
const ids = out.map((o) => o.id);
const fig2 = chart({
  title: 'Printed carrier density ÷ Drude density (free-electron mass)', xLabel: 'Wafer', yLabel: 'ratio',
  series: [
    { name: 'ratio', kind: 'dots', x: ids, y: out.map((o) => o.nPrinted / o.nFreeB), size: 5 },
  ],
  xTicks: ids, xFmt: (t) => '#' + t, xDomain: [12, 26], yDomain: [0, 2],
  hlines: [{ y: 1, text: 'one law for every row' }],
  desc: 'For each wafer, the carrier density printed in the paper divided by the density its own plasma frequency implies with the free-electron mass. Wafers 14, 15 and 19 sit on 1.00 within half a per cent; wafer 17 sits at 1.74 and wafer 24 at 0.26, so at least one number in each of those two rows is wrong.',
  height: 250,
});

const T = (x, d = 3) => (typeof x === 'number' ? x.toPrecision(d) : x);
for (const o of out) console.log(`#${o.id} n=${T(o.nPrinted)} | m*(A)=${T(o.mA, 3)} m*(B)=${T(o.mB, 4)} | n*(B)=${T(o.nStarB)} nfree(B)=${T(o.nFreeB)} | rhoA=${T(o.rhoA)} rhoB=${T(o.rhoB)} printed=${o.rhoPrinted} | edgeA=${o.edgeA.map((v) => T(v)).join()} edgeB=${o.edgeB.map((v) => T(v)).join()} | wpB=${T(o.wpB_eV, 4)} gB=${T(o.gB_eV, 4)} wpA=${T(o.wpA_eV, 4)} gA=${T(o.gA_eV, 4)}`);
console.log('ratio spread of the three consistent rows:', [0, 1, 3].map((i) => (out[i].nPrinted / out[i].nFreeB).toFixed(4)).join(' '));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'edge', figure(fig1, 'Figure 1. ε₁ for wafer #14 from the paper\'s own Drude plasma frequency and damping, under the two readings of its frequency column. Read as an angular frequency in rad/ps (dark line) the plasma edge lands inside the measured band; read as a frequency in THz it lands decades above it.'));
  md = inject(md, 'ratio', figure(fig2, 'Figure 2. The printed carrier density divided by the density each wafer\'s own plasma frequency implies with the free-electron mass. Three wafers share one law to within half a per cent; two do not.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
