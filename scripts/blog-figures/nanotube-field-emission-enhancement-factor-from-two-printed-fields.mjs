// Figures for src/blog/discoveries/nanotube-field-emission-enhancement-factor-from-two-printed-fields.md,
// made with the transfer-matrix transmission of the Wave packet tunnelling tool (src/lib/sci/phpacket.ts).
// Run: node scripts/blog-figures/nanotube-field-emission-enhancement-factor-from-two-printed-fields.mjs
import fs from 'node:fs';
import { transmission, staircase, rectT } from '../../src/lib/sci/phpacket.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/nanotube-field-emission-enhancement-factor-from-two-printed-fields.md', import.meta.url);

// ---- Values read from the paper: Nwanno CE, Thapa A, Watt J, Simkins Bendayan D, Li W (2024), Nanomaterials
// 14(11): 988, doi:10.3390/nano14110988 (CC BY 4.0). Work function 5 eV; field enhancement factor 2037;
// turn-on field 2.33 V/um at 10 uA/cm2; threshold field 3.29 V/um at 1 mA/cm2; 20.5 mA/cm2 at 4.5 V/um;
// anode-cathode gap 615 um; Fowler-Nordheim constants A = 1.56e-6 A V^-2 eV and B = 6.83e9 eV^-3/2 V m^-1.
const PHI = 5;                 // eV
const BETA_PAPER = 2037;
const A_FN = 1.56e-6, B_FN = 6.83e9;
const GAP = 615e-6;            // m
const PTS = [
  { label: 'Turn-on, 10 µA/cm²', E: 2.33e6, J: 0.1 },        // V/m, A/m2
  { label: 'Threshold, 1 mA/cm²', E: 3.29e6, J: 10 },
  { label: 'Maximum, 20.5 mA/cm²', E: 4.5e6, J: 205 },
];
// Electron constants used by the tool's electron unit mode: c = hbar^2 / 2m in eV nm^2.
const C_ELECTRON = 0.0380998;
const EF = 7;                  // eV, free-electron Fermi energy of copper (OUR assumption; the paper gives none)

const BPHI = B_FN * Math.pow(PHI, 1.5);          // V/m
const dWKB = (F) => Math.exp(-BPHI / (F * 1e9)); // F in V/nm: the Fowler-Nordheim exponential
const jFN = (E, b) => (A_FN * b * b * E * E) / PHI * Math.exp(-BPHI / (b * E));

/** Exact plane-wave transmission at the Fermi level through the triangular field-emission barrier,
 *  with the tool's own transfer matrix on a staircase of the sloping potential. F in V/nm. */
function tExact(F, ef = EF, n = 20000, reach = 8) {
  const xMax = (reach * PHI) / F;
  const segs = staircase((x) => PHI - F * x + ef, 0, xMax, n);
  segs.push({ x0: xMax, x1: Infinity, V: PHI - F * xMax + ef });
  return transmission(ef, segs, C_ELECTRON);
}

// ---- Audit 1: the enhancement factor the two printed definition points imply.
const yOf = (p) => Math.log(p.J / (p.E * p.E));
const slope2 = (yOf(PTS[1]) - yOf(PTS[0])) / (1 / PTS[1].E - 1 / PTS[0].E);
const BETA_2PT = -BPHI / slope2;
// ---- Audit 2: the notional emitting-area fraction each enhancement factor needs, point by point.
const alphaOf = (b) => PTS.map((p) => p.J / jFN(p.E, b));
const aPaper = alphaOf(BETA_PAPER), a2pt = alphaOf(BETA_2PT);
// ---- Audit 3: the exact transmission against the Fowler-Nordheim exponential.
const fields = PTS.map((p) => (BETA_2PT * p.E) / 1e9).concat(PTS.map((p) => (BETA_PAPER * p.E) / 1e9));
const ratios = fields.map((F) => ({ F, t: tExact(F), d: dWKB(F), r: tExact(F) / dWKB(F) }));
// ---- Audit 4: does using the exact transmission change the slope, and so the enhancement factor?
const F1 = (BETA_2PT * PTS[0].E) / 1e9, F2 = (BETA_2PT * PTS[1].E) / 1e9;
const bEff = (-(Math.log(tExact(F2)) - Math.log(tExact(F1))) / (1 / F2 - 1 / F1)) * 1e9;
// ---- Audit 5: the transfer matrix against the closed-form rectangular barrier (validation).
const valid = [rectT(EF, EF + PHI, 1, C_ELECTRON), transmission(EF, [{ x0: -0.5, x1: 0.5, V: EF + PHI }], C_ELECTRON)];
// ---- Audit 6: rectangular stand-ins for the triangular barrier at turn-on.
const xt1 = PHI / F1;
const rectFull = rectT(EF, EF + PHI, xt1, C_ELECTRON), rectMean = rectT(EF, EF + PHI / 2, xt1, C_ELECTRON);

console.log(JSON.stringify({
  BPHI, slope2, BETA_2PT, aPaper, a2pt,
  spreadPaper: aPaper[0] / aPaper[2], spread2pt: a2pt[0] / a2pt[2],
  ratios, bEff, bEffRatio: bEff / BPHI, betaFromExact: (BETA_2PT * bEff) / BPHI,
  efSweep: [5, 7, 9, 11].map((ef) => [ef, tExact(F1, ef) / dWKB(F1)]),
  valid, xt: PTS.map((p) => PHI / ((BETA_2PT * p.E) / 1e9)), rectFull, rectMean,
  volts: PTS.map((p) => p.E * GAP), anode: [2 * Math.sqrt(0.803 / Math.PI), (Math.PI * 0.803 ** 2) / 4],
  emitArea_um2: [a2pt[0] * 0.803e8, a2pt[0] * 0.5064e8],
}, null, 1));

// ---- Figure 1: the Fowler-Nordheim plot.
const invE = (E) => 1e6 / E;                     // in (V/um)^-1
const xs = [invE(5.0e6), invE(2.1e6)];
const lineFor = (b, anchor) => { const s = -BPHI / b; const y0 = yOf(PTS[anchor]) ; return (x) => y0 + s * (x * 1e-6 - 1 / PTS[anchor].E); };
const L2 = lineFor(BETA_2PT, 0), LP = lineFor(BETA_PAPER, 0);
const gx = Array.from({ length: 81 }, (_, i) => xs[0] + ((xs[1] - xs[0]) * i) / 80);
const fig1 = chart({
  title: 'Fowler–Nordheim plot of the three printed points',
  xLabel: '1 / macroscopic field  ((V/µm)⁻¹)', yLabel: 'ln(J / E²)',
  desc: 'The three printed field and current-density pairs on a Fowler-Nordheim plot, with the line through the two definition points and the steeper line that the printed enhancement factor of 2037 would give.',
  series: [
    { name: 'Printed points', x: PTS.map((p) => invE(p.E)), y: PTS.map(yOf), kind: 'dots', size: 4, colour: 'var(--ink)' },
    { name: 'Slope for β = 2443', x: gx, y: gx.map(L2), kind: 'line', colour: 'var(--c-blog)' },
    { name: 'Slope for β = 2037', x: gx, y: gx.map(LP), kind: 'line', colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xDomain: [xs[0], xs[1]], height: 300,
});

// ---- Figure 2: the barrier the electron sees, and the rectangular stand-ins.
const xg = Array.from({ length: 241 }, (_, i) => (i * 1.4 * xt1) / 240);
const fig2 = chart({
  title: 'The barrier at the turn-on local field',
  xLabel: 'Distance from the surface (nm)', yLabel: 'Potential energy (eV)',
  desc: 'The triangular Fowler-Nordheim barrier at a local field of 5.69 V per nanometre, with the Fermi level, and the full-height and mean-height rectangular barriers of the same base width that the wave packet tool can run.',
  series: [
    { name: 'Triangular barrier', x: xg, y: xg.map((x) => PHI - F1 * x + EF), kind: 'line', colour: 'var(--c-blog)' },
    { name: 'Rectangle, full height', x: [0, 0, xt1, xt1], y: [EF, EF + PHI, EF + PHI, EF], kind: 'line', colour: 'var(--c-tools)', dash: '5 4' },
    { name: 'Rectangle, mean height', x: [0, 0, xt1, xt1], y: [EF, EF + PHI / 2, EF + PHI / 2, EF], kind: 'line', colour: 'var(--muted)', dash: '2 3' },
  ],
  hlines: [{ y: EF, text: 'Fermi level' }],
  xDomain: [0, 1.4 * xt1], yDomain: [2, 13], height: 300,
});

// ---- Figure 3: exact transmission divided by the Fowler-Nordheim exponential.
const Fg = Array.from({ length: 29 }, (_, i) => 4 + (i * 8) / 28);
const fig3 = chart({
  title: 'Exact transmission ÷ Fowler–Nordheim exponential',
  xLabel: 'Local field at the tip (V/nm)', yLabel: 'Ratio',
  desc: 'The exact transfer-matrix transmission at the Fermi level divided by the Fowler-Nordheim exponential, for three Fermi energies. The ratio stays near two across the whole field range the paper covers.',
  series: [5, 7, 9].map((ef, i) => ({ name: `Fermi energy ${ef} eV`, x: Fg, y: Fg.map((F) => tExact(F, ef, 6000, 8) / dWKB(F)), kind: 'line', colour: ['var(--muted)', 'var(--c-blog)', 'var(--c-tools)'][i], dash: i === 1 ? undefined : '5 4' })),
  xDomain: [4, 12], yDomain: [1.7, 2.15], height: 290,
  bands: [{ x0: F1, x1: (BETA_2PT * PTS[2].E) / 1e9, text: 'the paper’s range' }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'fnplot', figure(fig1, 'Figure 1. The paper’s three printed field and current-density pairs on a Fowler–Nordheim plot. The solid line is the slope through the two definition points, which implies an enhancement factor of 2443; the dashed line is the slope the printed 2037 requires, anchored at the same turn-on point. It misses the other two points.'));
md = inject(md, 'barrier', figure(fig2, 'Figure 2. The triangular barrier an electron at the Fermi level tunnels through at a local field of 5.69 V/nm, drawn with copper’s free-electron Fermi energy (our assumption). The two dashed rectangles of the same base width are what the Wave packet tunnelling tool can run directly.'));
md = inject(md, 'ratio', figure(fig3, 'Figure 3. The exact transfer-matrix transmission divided by the Fowler–Nordheim exponential, against local field, for three assumed Fermi energies. Over the paper’s own field range the ratio is flat near two, which is why a slope-based enhancement factor survives even though the absolute scale does not.'));
fs.writeFileSync(ART, md);
console.log('charts written');
