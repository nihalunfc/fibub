// Figures for src/blog/discoveries/sodium-superoxide-nao2-one-dimensional-spin-chain-34-k-spin-gap-checked.md,
// made with the maths of Spin chains (src/lib/sci/spin-chains.ts) and the Superconductor calculator (src/lib/sci/phsc.ts).
// Run: node scripts/blog-figures/sodium-superoxide-nao2-one-dimensional-spin-chain-34-k-spin-gap-checked.mjs
import fs from 'node:fs';
import { analyse, modelFrom } from '../../src/lib/sci/spin-chains.ts';
import { gapRatio, MUB, KB, BCS_RATIO } from '../../src/lib/sci/phsc.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/sodium-superoxide-nao2-one-dimensional-spin-chain-34-k-spin-gap-checked.md', import.meta.url);
// Goto, Miyajima and Kambe (2026), PRB 114, 274405, and Miyajima et al. (2021), PRB 104, L140402. Kelvin and tesla.
const J = 140, GAP0 = 51.2, TC = 34, B = [3.554, 10.1], GAP = [46.4, 38.0], ERR = 0.2, K_PER_T = MUB / KB;

const Ls = [6, 8, 10, 12, 14, 16];
const ring = (L, alt) => analyse(modelFrom(0.5, L, true, { Jx: 1, Jy: 1, Jz: 1, alt }), { k: 1, spinGap: true }).spinGap;
const shanks = ([a, b, c]) => c - (c - b) ** 2 / (c - b - (b - a));
const long = (alt) => { const g = [12, 14, 16].map((L) => ring(L, alt)); return { ring16: g[2], long: shanks(g) }; };
const scan = [0.08, 0.09, 0.1, 0.11, 0.12].map((alt) => ({ alt, ...long(alt) }));
let lo = 0.08, hi = 0.13; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (long(m).long * J < GAP0) lo = m; else hi = m; }
const even = Ls.map((L) => ring(L, 0)), dimer = Ls.map((L) => ring(L, 0.11));
// field: straight line through the two NMR gaps
const slope = (GAP[0] - GAP[1]) / (B[1] - B[0]), g = slope / K_PER_T, zero = GAP[0] + slope * B[0], eg = (Math.SQRT2 * ERR) / (B[1] - B[0]) / K_PER_T;
// activation: slope of -ln(rate) against 1/T between 20 K and 30 K if the gap opened at 34 K like a BCS gap
const bcs = (T, d) => d * gapRatio(T / TC), act = (d, f, a, b) => (f(a, d) / a - f(b, d) / b) / (1 / a - 1 / b);
console.log(JSON.stringify({ even, dimer, scan, inKelvin: scan.map((s) => s.long * J), needed: (lo + hi) / 2, meanField: 2 * (1 + 2 / Math.PI) * J * 0.11, ratio: (2 * GAP0) / TC, bcsRatio: 2 * BCS_RATIO, bcsGap: BCS_RATIO * TC,
  perTesla: 2 * K_PER_T, predicted: B.map((b) => GAP0 - 2 * K_PER_T * b), g, eg, zero, close: GAP0 / (2 * K_PER_T), closeMeV: GAP0 * KB / 1.602176634e-22,
  drop: GAP.map((d) => Math.exp(d * (1 / 20 - 1 / TC))), gapAt: [20, 25, 30, 33].map((T) => bcs(T, 1)), apparent: GAP.map((d) => act(d, bcs, 20, 30)) }, (_, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

const fig1 = chart({ title: 'The gap survives only if the bonds alternate', xLabel: 'Number of spins in the ring', yLabel: 'Spin gap (kelvin, J = 140 K)', height: 310, xDomain: [5, 17], yDomain: [0, 110], xTicks: Ls,
  series: [{ name: 'even bonds', x: Ls, y: even.map((v) => +(v * J).toFixed(1)) }, { name: 'alternating by 0.11', x: Ls, y: dimer.map((v) => +(v * J).toFixed(1)) }, { name: 'measured, 51.2 K', x: [5, 17], y: [GAP0, GAP0], dash: '4 4', colour: 'var(--muted)' }],
  desc: 'For rings of 6 to 16 spins the gap of the even chain keeps falling, from 96 to 38 kelvin, on its way to zero. With bonds alternating by 0.11 it levels off, from 101 to 58 kelvin, towards about 54.' });
const bs = [0, 20, GAP0 / (2 * K_PER_T)];
const fig2 = chart({ title: 'A magnetic field closes the gap', xLabel: 'Magnetic field (tesla)', yLabel: 'Spin gap (kelvin)', height: 300, xDomain: [0, 40], yDomain: [0, 60],
  series: [{ name: '51.2 K minus g μB B, g = 2', x: bs, y: bs.map((b) => +(GAP0 - 2 * K_PER_T * b).toFixed(2)) }, { name: 'NMR', kind: 'dots', size: 5, colour: 'var(--ink)', x: B, y: GAP, errors: [ERR, ERR] }, { name: '2021 study', kind: 'dots', size: 5, x: [0], y: [GAP0], colour: 'var(--c-tools)' }],
  desc: 'A straight line falls from 51.2 kelvin at zero field to zero at 38 tesla. The two gaps measured by NMR, 46.4 kelvin at 3.55 tesla and 38.0 kelvin at 10.1 tesla, lie on it.' });
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'chain', figure(fig1, 'Figure 1. Spin gap of a Heisenberg ring, solved exactly for 6 to 16 spins and scaled with the paper’s J = 140 K. The line for even bonds is heading to zero; the other is not.'));
  md = inject(md, 'field', figure(fig2, 'Figure 2. The gap against magnetic field. The line has no free setting: it uses the earlier zero-field gap and g = 2. The error bars, 0.2 K, are smaller than the dots.'));
  fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
