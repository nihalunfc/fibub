// Figures for src/blog/discoveries/t2k-on-its-oscillation-maximum-nova-is-not.md, made with the maths of the
// Neutrino oscillations calculator (src/lib/sci/neutrino-oscillations.ts: three-flavour PMNS with matter).
// Run: node scripts/blog-figures/t2k-on-its-oscillation-maximum-nova-is-not.mjs
import fs from 'node:fs';
import * as N from '../../src/lib/sci/neutrino-oscillations.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/t2k-on-its-oscillation-maximum-nova-is-not.md', import.meta.url);

// Values stated in the paper: Mikola, V. for the T2K and NOvA collaborations (2024), EPJ Web of Conferences
// 312: 02002, doi:10.1051/epjconf/202431202002 (CC BY 4.0, verbatim in the PDF).
// Baselines 295 km (T2K) and 810 km (NOvA); off-axis 2.5 degrees; peak energies 0.6 and 2 GeV;
// illustrative parameter set sin^2 2theta13 = 0.085, sin^2 theta23 = 0.5, |dm2_32| = 2.44e-3 eV^2, deltaCP = 0;
// a second caption gives dm2_32 = 2.5e-3 eV^2 and compares deltaCP = 0 and 270 degrees.
const DM32 = 2.44e-3, S2_2TH13 = 0.085, DM32B = 2.5e-3;
const TH13 = (Math.asin(Math.sqrt(S2_2TH13)) / 2) * (180 / Math.PI); // theta13 from sin^2 2theta13
const NF = N.nufitParams('NO');          // only for theta12 and dm2_21, which the paper does not state
const RHO = 2.7;                          // g/cm3, continental crust: OUR assumption
const BEAMS = [{ id: 'T2K', L: 295, E: 0.6 }, { id: 'NOvA', L: 810, E: 2.0 }];

const params = (delta, ord) => ({ th12: NF.th12, th13: TH13, th23: 45, delta, dm21: NF.dm21, dm3l: ord === 'NO' ? DM32 + NF.dm21 : DM32, ordering: ord });
const Pe = (L, E, delta, ord, anti, rho = RHO) => N.probMatrix(params(delta, ord), E, rho ? N.slab(L, rho) : N.vacuum(L), anti)[1][0];
const Pmm = (L, E, delta, ord, rho = RHO) => N.probMatrix(params(delta, ord), E, rho ? N.slab(L, rho) : N.vacuum(L), false)[1][1];

// The first oscillation maximum: phase = (K_PHASE/2) dm2 L/E = pi/2.
const KH = N.K_PHASE / 2;
const LoE = (dm) => Math.PI / (2 * KH * dm);
const phase = (dm, L, E) => (KH * dm * L) / E;

const R = {
  th13: TH13, s2th13: Math.sin((TH13 * Math.PI) / 180) ** 2,
  nufitS2th13: Math.sin((NF.th13 * Math.PI) / 180) ** 2,
  nufitS2_2th13: Math.sin((2 * NF.th13 * Math.PI) / 180) ** 2,
  loeMax: LoE(DM32), loeMaxB: LoE(DM32B),
  dm31NO: N.dm31Of(params(0, 'NO')), dm31IO: N.dm31Of(params(0, 'IO')),
  // "sin^2 2theta23 = 0.5": both solutions of that equation
  s2th23FromS2_2th23: [Math.sin(Math.asin(Math.sqrt(0.5)) / 2) ** 2, Math.cos(Math.asin(Math.sqrt(0.5)) / 2) ** 2],
  A06: N.matterA(RHO, 0.5, 0.6), A2: N.matterA(RHO, 0.5, 2),
  beams: BEAMS.map((b) => ({
    ...b, loe: b.L / b.E,
    phaseDeg: (phase(DM32, b.L, b.E) * 180) / Math.PI, sin2: Math.sin(phase(DM32, b.L, b.E)) ** 2,
    phaseDegB: (phase(DM32B, b.L, b.E) * 180) / Math.PI, sin2B: Math.sin(phase(DM32B, b.L, b.E)) ** 2,
    Emax: b.L / LoE(DM32), EmaxB: b.L / LoE(DM32B),
    PmmAtPeak: Pmm(b.L, b.E, 0, 'NO'),
    PeNO0: Pe(b.L, b.E, 0, 'NO', false), PeNO0vac: Pe(b.L, b.E, 0, 'NO', false, 0),
    PebarNO0: Pe(b.L, b.E, 0, 'NO', true), PebarNO0vac: Pe(b.L, b.E, 0, 'NO', true, 0),
    PeIO0: Pe(b.L, b.E, 0, 'IO', false), PeIO0vac: Pe(b.L, b.E, 0, 'IO', false, 0),
    PeNO270: Pe(b.L, b.E, 270, 'NO', false), PebarNO270: Pe(b.L, b.E, 270, 'NO', true),
  })),
};
R.beams.forEach((b) => {
  b.matterNO = b.PeNO0 / b.PeNO0vac - 1;
  b.matterIO = b.PeIO0 / b.PeIO0vac - 1;
  b.matterBarNO = b.PebarNO0 / b.PebarNO0vac - 1;
  b.asymNO0 = (b.PeNO0 - b.PebarNO0) / (b.PeNO0 + b.PebarNO0);
  b.asymNO270 = (b.PeNO270 - b.PebarNO270) / (b.PeNO270 + b.PebarNO270);
});

// ---------- Figure 1: muon-neutrino survival against energy, both baselines ----------
const EG = Array.from({ length: 161 }, (_, i) => 0.3 + (i * (4 - 0.3)) / 160);
const fig1 = chart({
  title: 'Muon neutrinos that survive the trip', xLabel: 'Neutrino energy (GeV)', yLabel: 'P(νμ → νμ)',
  series: [
    { name: '295 km', kind: 'line', x: EG, y: EG.map((E) => Pmm(295, E, 0, 'NO')) },
    { name: '810 km', kind: 'line', x: EG, y: EG.map((E) => Pmm(810, E, 0, 'NO')), colour: 'var(--c-tools)' },
  ],
  xDomain: [0.3, 4], yDomain: [0, 1.02],
  vlines: [{ x: 0.6, text: '0.6' }, { x: 2.0, text: '2.0' }, { x: R.beams[1].Emax, text: '1.59', left: true, dy: 18 }],
  desc: 'Survival probability against energy for the two baselines with the paper’s parameters. The 295 km curve dips to almost zero at 0.6 GeV; the 810 km curve has its minimum at 1.59 GeV, not at the 2 GeV the paper quotes.',
  height: 290,
});

// ---------- Figure 2: the bi-probability ellipses, NO and IO, at each beam's own setting ----------
const DS = Array.from({ length: 91 }, (_, i) => i * 4);
const ellipse = (L, E, ord) => ({ x: DS.map((d) => Pe(L, E, d, ord, false) * 100), y: DS.map((d) => Pe(L, E, d, ord, true) * 100) });
const e1 = ellipse(295, 0.6, 'NO'), e2 = ellipse(295, 0.6, 'IO'), e3 = ellipse(810, 2.0, 'NO'), e4 = ellipse(810, 2.0, 'IO');
const fig2 = chart({
  title: 'CP ellipses: the two orderings overlap', xLabel: 'P(νμ → νe), per cent', yLabel: 'P(ν̄μ → ν̄e), per cent',
  series: [
    { name: '295 NO', kind: 'line', x: e1.x, y: e1.y },
    { name: '295 IO', kind: 'line', x: e2.x, y: e2.y, dash: '5 4' },
    { name: '810 NO', kind: 'line', x: e3.x, y: e3.y, colour: 'var(--c-tools)' },
    { name: '810 IO', kind: 'line', x: e4.x, y: e4.y, colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [2, 6.5], yDomain: [2, 5],
  desc: 'Each closed curve is the pair of appearance probabilities as the CP phase runs through 360 degrees. Normal and inverted ordering give overlapping curves at both baselines, so one measurement alone cannot separate them.',
  height: 300,
});

// ---------- Figure 3: how much the Earth changes the appearance probability ----------
const EG3 = Array.from({ length: 111 }, (_, i) => 0.4 + (i * (4 - 0.4)) / 110);
const shift = (L, ord) => EG3.map((E) => (Pe(L, E, 0, ord, false) / Pe(L, E, 0, ord, false, 0) - 1) * 100);
const fig3 = chart({
  title: 'What the rock does to electron-neutrino appearance', xLabel: 'Neutrino energy (GeV)', yLabel: 'Change from vacuum (%)',
  series: [
    { name: '295 NO', kind: 'line', x: EG3, y: shift(295, 'NO') },
    { name: '295 IO', kind: 'line', x: EG3, y: shift(295, 'IO'), dash: '5 4' },
    { name: '810 NO', kind: 'line', x: EG3, y: shift(810, 'NO'), colour: 'var(--c-tools)' },
    { name: '810 IO', kind: 'line', x: EG3, y: shift(810, 'IO'), colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [0.4, 4], yDomain: [-40, 60],
  hlines: [{ y: 0, text: 'vacuum' }],
  vlines: [{ x: 0.6, text: '0.6' }, { x: 2.0, text: '2.0' }],
  desc: 'The percentage by which 2.7 g per cubic centimetre of crust changes the electron-neutrino appearance probability. At 810 km the effect is about twice as large as at 295 km, and it changes sign with the mass ordering.',
  height: 300,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'dis', figure(fig1, `Figure 1. Muon-neutrino survival against energy at the two baselines, from the Neutrino oscillations calculator's three-flavour probability matrix with the paper's own illustrative parameters and 2.7 g/cm³ of crust. Dashed lines mark the paper's quoted peak energies and the energy at which 810 km actually reaches its first minimum, ${R.beams[1].Emax.toFixed(2)} GeV.`));
md = inject(md, 'biprob', `<figure class="blog-figure">${fig2}<figcaption>Figure 2. The bi-probability or "CP ellipse" plot: each closed curve traces the neutrino and antineutrino appearance probabilities as δ<sub>CP</sub> runs through a full turn, at 295 km with 0.6 GeV and at 810 km with 2 GeV. Solid is normal ordering, dashed inverted. The pairs overlap at both baselines, which is why a joint fit is needed.</figcaption></figure>`);
md = inject(md, 'matter', figure(fig3, 'Figure 3. The fractional change the Earth makes to electron-neutrino appearance, computed by running the tool once in vacuum and once through a 2.7 g/cm³ slab. The effect roughly doubles from 295 km to 810 km and reverses sign between the two mass orderings.'));
fs.writeFileSync(ART, md);

console.log(JSON.stringify(R, null, 1));
console.log('sizes', fig1.length, fig2.length, fig3.length);
