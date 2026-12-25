// Figures for src/blog/discoveries/rubidium-90s-rydberg-superatom-c6-and-blockade-radius.md,
// made with the maths of the Rydberg atoms tool (src/lib/sci/rydberg-atoms.ts).
// Run: node scripts/blog-figures/rubidium-90s-rydberg-superatom-c6-and-blockade-radius.mjs
import fs from 'node:fs';
import * as R from '../../src/lib/sci/rydberg-atoms.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rubidium-90s-rydberg-superatom-c6-and-blockade-radius.md', import.meta.url);

// Inputs from the paper: Yan et al. (2022), Photonics 9(4): 242, doi 10.3390/photonics9040242 (CC BY 4.0).
// Rb-87 driven from 5S1/2 to 90S (J = 1/2, m_J = 1/2); C6 about 2 pi x 1.67e13 s^-1 um^6; Omega = 2.0 MHz; Gamma = 0.02 MHz.
const N_PAPER = 90, OMEGA_MHZ = 2.0, C6_PAPER_GHZ = 1.67e13 / 1e9; // s^-1 um^6 over 2 pi, in GHz um^6
const NS = [50, 60, 70, 80, 85, 90, 95, 100];
const RANGE = 5, GAP_GHZ = 25, T_BB = 300;           // the tool's defaults; the paper states none

const at = new R.Atom('Rb87');
const S = (n, l, j) => ({ n, l, j2: Math.round(2 * j) });
const rows = NS.map((n) => { const c = R.c6(at, S(n, 0, 0.5), 1, RANGE, GAP_GHZ); return { n, nstar: n - at.defect(n, 0, 1), c6: c.c6, nearest: c.nearest, used: c.used }; });
const here = rows.find((r) => r.n === N_PAPER);

// power law in n* over the computed values
const xs = rows.map((r) => Math.log(r.nstar)), ys = rows.map((r) => Math.log(Math.abs(r.c6)));
const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
const slope = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
const intercept = my - slope * mx;

const fig1 = chart({
  title: 'Van der Waals coefficient of rubidium nS states', xLabel: 'Principal quantum number n', yLabel: '|C6| (GHz µm⁶)',
  series: [
    { name: `Power law, n*^${slope.toFixed(2)}`, kind: 'line', x: NS, y: rows.map((r) => +((intercept + slope * Math.log(r.nstar)) / Math.LN10).toFixed(4)), colour: 'var(--muted)', dash: '5 4' },
    { name: 'Tool', kind: 'dots', x: NS, y: rows.map((r) => +Math.log10(Math.abs(r.c6)).toFixed(4)), size: 3.6 },
    { name: 'The paper (n = 90)', kind: 'dots', x: [N_PAPER], y: [+Math.log10(C6_PAPER_GHZ).toFixed(4)], size: 5 },
  ],
  xDomain: [47, 103], yDomain: [1, 5], yFmt: (v) => `1e${Math.round(v)}`,
  vlines: [{ x: 80, text: 'n = 80: gap 15 MHz', left: true, dy: 0 }],
  desc: 'Magnitude of the van der Waals coefficient of rubidium-87 nS1/2 states from n = 50 to 100, on a log scale, with the fitted power law in the effective quantum number and the paper\'s quoted value at n = 90.',
  height: 280,
});

// Figure 2: blockade radius against Rabi frequency, both 2 pi readings, with the van der Waals crossover.
const oms = Array.from({ length: 61 }, (_, k) => 0.2 * 10 ** ((k * 2) / 60)); // 0.2 to 20 MHz
const rbPlain = (o) => R.blockadeC6(here.c6, o);
const rbAngular = (o) => Math.abs(here.c6 * 1e3 * 2 * Math.PI / o) ** (1 / 6);
const cross = (Math.abs(here.c6) / here.nearest) ** (1 / 6);
const fig2 = chart({
  title: 'Blockade radius of Rb 90S against Rabi frequency', xLabel: 'Rabi frequency (MHz)', yLabel: 'Blockade radius (µm)',
  series: [
    { name: 'Ω/2π in MHz (the tool)', kind: 'line', x: oms.map((o) => +Math.log10(o).toFixed(4)), y: oms.map((o) => +rbPlain(o).toFixed(3)) },
    { name: 'Ω as 2.0 rad/µs', kind: 'line', x: oms.map((o) => +Math.log10(o).toFixed(4)), y: oms.map((o) => +rbAngular(o).toFixed(3)) },
  ],
  xDomain: [Math.log10(0.2), Math.log10(20)], yDomain: [5, 30], xFmt: (v) => String(+(10 ** v).toPrecision(2)),
  hlines: [{ y: +cross.toFixed(2), text: `C6/R⁶ meets the 0.298 GHz gap at ${cross.toFixed(2)} µm` }],
  vlines: [{ x: Math.log10(OMEGA_MHZ), text: 'the paper: 2.0', dy: 0 }],
  desc: 'Blockade radius of rubidium 90S against the Rabi frequency, on the two readings of the paper\'s 2.0 MHz, with the radius at which the van der Waals description meets the nearest pair-state gap.',
  height: 280,
});

const L0 = R.lifetime(at, S(N_PAPER, 0, 0.5), 0), LT = R.lifetime(at, S(N_PAPER, 0, 0.5), T_BB);
const ex = at.expect(S(N_PAPER, 0, 0.5)), E = at.energy(N_PAPER, 0, 1);
console.log(JSON.stringify({
  c6: rows.map((r) => ({ n: r.n, c6: +r.c6.toPrecision(7), nearestGHz: +r.nearest.toPrecision(4), used: r.used })),
  c6_90_GHz: +here.c6.toPrecision(7), c6_90_over2pi_s: +(Math.abs(here.c6) * 1e9).toPrecision(5),
  paperRatio: +(Math.abs(here.c6) / C6_PAPER_GHZ).toFixed(4), exponent: +slope.toFixed(4),
  blockade_um: +rbPlain(OMEGA_MHZ).toFixed(4), blockadePaperC6_um: +R.blockadeC6(C6_PAPER_GHZ, OMEGA_MHZ).toFixed(4),
  blockadeAngular_um: +rbAngular(OMEGA_MHZ).toFixed(4), ratioOfReadings: +(rbAngular(OMEGA_MHZ) / rbPlain(OMEGA_MHZ)).toFixed(5), twoPiSixth: +((2 * Math.PI) ** (1 / 6)).toFixed(5),
  crossover_um: +cross.toFixed(4), blockadeOverCrossover: +(rbPlain(OMEGA_MHZ) / cross).toFixed(3),
  crossover_n80_um: +((Math.abs(rows.find((r) => r.n === 80).c6) / rows.find((r) => r.n === 80).nearest) ** (1 / 6)).toFixed(3),
  lifetime0_us: +(L0.tau * 1e6).toFixed(2), lifetimeT_us: +(LT.tau * 1e6).toFixed(2), rateT: +LT.rate.toPrecision(4),
  gammaPlain: 0.02e6, gammaAngular: +(2 * Math.PI * 0.02e6).toPrecision(4),
  meanR_a0: +ex.r.toPrecision(6), meanR_nm: +(ex.r * R.K.a0 * 1e9).toFixed(2),
  bindingEV: +E.toPrecision(9), bindingCm: +R.evToCm(E).toPrecision(8), defect: +at.defect(90, 0, 1).toFixed(6), nstar: +(90 - at.defect(90, 0, 1)).toFixed(5),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'c6n', figure(fig1, 'Figure 1. Magnitude of the van der Waals coefficient of rubidium-87 nS1/2 states, computed from the atom by the Rydberg atoms tool, with the fitted power law in the effective quantum number. The paper\'s quoted value at n = 90 sits on the line; n = 80 is lifted by a pair channel only 15 MHz away.'));
  md = inject(md, 'blockade', figure(fig2, 'Figure 2. Blockade radius of rubidium 90S against the Rabi frequency, on both readings of the paper\'s "Ω = 2.0 MHz". The horizontal line is the radius at which C6/R⁶ reaches the nearest pair-state gap, below which the van der Waals description fails.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
