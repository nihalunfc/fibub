// Figures for src/blog/discoveries/caesium-fountain-second-order-zeeman-coefficient.md, made with the maths of the
// Zeeman-Stark tool (src/lib/sci/zeeman-stark.ts: landeF, zeroFieldEnergy, breitRabi, breitRabiClosed).
// Run: node scripts/blog-figures/caesium-fountain-second-order-zeeman-coefficient.mjs
import fs from 'node:fs';
import * as Z from '../../src/lib/sci/zeeman-stark.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/caesium-fountain-second-order-zeeman-coefficient.md', import.meta.url);

// Constants exactly as printed in Bisht, Das and Arora (2025), Atoms 13(4), 26,
// doi:10.3390/atoms13040026 (CC BY 4.0): g_e, g_I, mu_B and nu_0, plus the 104 nT C-field.
const GE = 2.00254032, GI = -0.00039885395, MUB = 9.27400899e-24, HP = 6.62607015e-34;
const NU0 = 9192631770;              // Hz, the definition of the second
const A = NU0 / 4 / 1e6;             // MHz, so that A (I + 1/2) = nu_0
const I = 3.5;
const MUB_H = MUB / HP;              // Hz per tesla, from the paper's own mu_B
const G4 = Z.landeF(0.5, I, 4, GE, GI), G3 = Z.landeF(0.5, I, 3, GE, GI);
const LIN = (G4 - G3) * MUB_H;       // Hz per tesla for the m_F = +1 microwave line
const BETA = ((GE - GI) * MUB_H) ** 2 / (2 * NU0); // Hz per tesla squared

// Exact clock-transition shift from the closed Breit-Rabi form (F = 4, M = 0 minus F = 3, M = 0).
const clock = (B) => (Z.breitRabiClosed(A, I, GE, GI, B, 'MHz', 0, 1) - Z.breitRabiClosed(A, I, GE, GI, B, 'MHz', 0, -1)) * 1e6;
const shift = (B) => clock(B) - clock(0);
const mLine = (B, M) => (Z.breitRabiClosed(A, I, GE, GI, B, 'MHz', M, 1) - Z.breitRabiClosed(A, I, GE, GI, B, 'MHz', M, -1)) * 1e6 - NU0;

const Bg = Array.from({ length: 160 }, (_, i) => 10 ** (0 + (i * 3.3) / 159)); // 1 G to 2000 G
const ratio = Bg.map((bG) => shift(bG * 1e-4) / (BETA * (bG * 1e-4) ** 2));
let lo = 1e-4, hi = 1; for (let i = 0; i < 80; i++) { const m = Math.sqrt(lo * hi); (Math.abs(shift(m) / (BETA * m * m) - 1) < 0.01) ? (lo = m) : (hi = m); }
const B1pc = lo * 1e4; // gauss

const fig1 = chart({
  title: 'Exact Breit-Rabi over the βB² shortcut', xLabel: 'magnetic field (gauss)', yLabel: 'exact ÷ quadratic',
  series: [{ name: '', noLegend: true, kind: 'line', x: Bg.map(Math.log10), y: ratio }],
  xTicks: [1, 3, 10, 30, 100, 300, 1000, 2000].map((v) => Math.log10(v)), xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  xDomain: [0, 3.3], yDomain: [0.9, 1.01],
  hlines: [{ y: 1, text: 'exact = βB²' }, { y: 0.99, text: '1 % low' }],
  vlines: [{ x: Math.log10(B1pc), text: `${B1pc.toFixed(0)} G`, left: true }],
  desc: 'The exact caesium clock-transition shift from the Breit-Rabi formula divided by the quadratic beta B squared. The two agree to better than one part in a million through a gauss and only part by one per cent near 662 gauss.',
  height: 265,
});

// The whole ground-state level fan, straight out of breitRabi.
const Bs = Array.from({ length: 41 }, (_, i) => (i * 0.5) / 40);
const fan = Z.breitRabi({ j1: 0.5, j2: I, a: A, g1: GE, g2: GI }, Bs, 'MHz');
const branches = [];
for (const s of fan) for (let k = 0; k < s.E[0].length; k++) branches.push({ name: '', noLegend: true, kind: 'line', x: Bs.map((b) => b * 1e3), y: Bs.map((_, bi) => +(s.E[bi][k] / 1e3).toFixed(3)), colour: k ? 'var(--c-blog)' : 'var(--c-tools)' });
const fig2 = chart({
  title: 'Caesium ground state from 0 to 500 mT', xLabel: 'magnetic field (mT)', yLabel: 'energy (GHz)',
  series: branches, xDomain: [0, 500], yDomain: [-12, 12],
  desc: 'All sixteen magnetic sublevels of the caesium 6S1/2 ground state against field, by exact diagonalisation. At low field they split into F = 4 and F = 3; by a few hundred millitesla the hyperfine coupling has been broken and the levels regroup by electron spin.',
  height: 265,
});

console.log('gF(F=4) =', G4.toFixed(7), ' gF(F=3) =', G3.toFixed(7), ' difference =', (G4 - G3).toFixed(7), ' (gJ-gI)/4 =', ((GE - GI) / 4).toFixed(7));
console.log('zero-field splitting F=4 to 3:', (Z.zeroFieldEnergy({ j1: 0.5, j2: I, a: A, g1: GE, g2: GI }, 4) - Z.zeroFieldEnergy({ j1: 0.5, j2: I, a: A, g1: GE, g2: GI }, 3)).toFixed(6), 'MHz');
console.log('linear coefficient of the m = +1 line:', LIN.toExponential(6), 'Hz/T =', (LIN * 1e-9).toFixed(5), 'Hz/nT');
console.log('beta =', BETA.toExponential(6), 'Hz/T^2 =', (BETA * 1e-8).toFixed(4), 'Hz/G^2');
console.log('m=+1 offset at 104 nT (exact):', mLine(1.04e-7, 1).toFixed(4), 'Hz; from the linear formula', (LIN * 1.04e-7).toFixed(4), 'Hz');
console.log('B implied by the paper\'s own 729 Hz DDS difference:', (729 / LIN * 1e9).toFixed(3), 'nT');
console.log('B implied by nu(1,-1) = 732.44581 Hz:', (732.44581 / LIN * 1e9).toFixed(3), 'nT');
console.log('clock shift at 104.0 nT: quadratic', (BETA * (1.04e-7) ** 2).toExponential(5), 'Hz; as a fraction of nu0', (BETA * (1.04e-7) ** 2 / NU0).toExponential(4));
console.log('the dimensionless 8: 8 nuZ^2 / nu0 =', (8 * (LIN * 1.04e-7) ** 2 / NU0).toExponential(6), 'Hz vs beta B^2', (BETA * (1.04e-7) ** 2).toExponential(6));
console.log('1 % departure of the quadratic at', B1pc.toFixed(1), 'G =', (B1pc / 10).toFixed(2), 'mT');
console.log('beta with the free-electron g instead of g_e:', (((Z.GS - GI) * MUB_H) ** 2 / (2 * NU0) * 1e-8).toFixed(4), 'Hz/G^2');
console.log('eq 11 as printed, sqrt(1.24e-16 / beta):', Math.sqrt(1.24e-16 / BETA).toExponential(4), '(units of T per root hertz, not T)');
console.log('with nu0 restored:', (Math.sqrt((1.24e-16 * NU0) / BETA) * 1e9).toFixed(3), 'nT; differential around 104 nT:', ((NU0 * 1.24e-16) / (2 * BETA * 1.04e-7) * 1e12).toFixed(2), 'pT');
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'ratio', figure(fig1, 'Figure 1. How far the quadratic second-order Zeeman shift βB² departs from the exact Breit-Rabi result, drawn with the Zeeman-Stark tool\'s own closed form. A fountain works at about a milligauss, eleven decades inside the flat part.'));
  md = inject(md, 'fan', figure(fig2, 'Figure 2. The sixteen magnetic sublevels of the caesium ground state from zero to 500 mT, by exact diagonalisation in the tool. The clock transition joins the two M = 0 levels (lighter lines).'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
