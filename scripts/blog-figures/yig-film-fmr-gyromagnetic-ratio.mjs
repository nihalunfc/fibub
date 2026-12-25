// Figures for src/blog/discoveries/yig-film-fmr-gyromagnetic-ratio.md, made with the maths of the
// Micromagnetics tool (src/lib/sci/micromagnetics.ts: setGFactor, kittel.filmInPlane, resonanceField, linewidthFWHM).
// Run: node scripts/blog-figures/yig-film-fmr-gyromagnetic-ratio.mjs
import fs from 'node:fs';
import * as M from '../../src/lib/sci/micromagnetics.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/yig-film-fmr-gyromagnetic-ratio.md', import.meta.url);

// From Ge et al. (2026), Applied Sciences 16(14), 7165, doi:10.3390/app16147165 (CC BY 4.0):
// 48 nm YIG annealed at 850 C, Kittel fit gamma/2pi = 2.01 GHz/kOe and 4 pi Meff = 1.537 kOe, alpha = 4.2e-3;
// 75 nm film gamma/2pi = 1.96 GHz/kOe, alpha = 5.84e-3; FMR swept 3 to 7 GHz in 0.5 GHz steps.
// Reference YIG: gamma/2pi = 2.8 GHz/kOe (g = 2.0047) and 4 pi Ms = 1.76 kG (Gurevich and Melkov 1996).
const GPK = 1.3996244937; // GHz per kOe for g = 1 (mu_B / h, with 1 kOe = 0.1 T)
const gOf = (gammaPerKOe) => gammaPerKOe / GPK;
const G_PAPER = gOf(2.01), G_PAPER75 = gOf(1.96), G_YIG = 2.0047;
const MS_PAPER = 0.1537 / M.MU0, MS_YIG = 0.176 / M.MU0; // A/m, from 4 pi M in kOe
const FS = [3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7];

const fieldFor = (g, Ms, f) => { M.setGFactor(g); return M.resonanceField({ Ms, K1: 0, N: [0, 1, 0], alpha: 0 }, f * 1e9, Math.PI / 2, 0.8); };
const fOf = (g, Ms, B) => { M.setGFactor(g); return M.kittel.filmInPlane(B, M.MU0 * Ms) / 1e9; };

// The paper's own fit turned into (frequency, resonance field) pairs: these are the data any other fit must match.
const H = FS.map((f) => fieldFor(G_PAPER, MS_PAPER, f));
const HY = FS.map((f) => fieldFor(G_YIG, MS_YIG, f));

// How well can the Kittel form fit those pairs if g is held near 2? Scan g, optimising 4 pi Meff (>= 0) at each g.
const rmsAt = (g) => {
  let best = Infinity;
  for (let Mi = 0; Mi <= 0.5; Mi += 0.0002) { let s = 0; for (let i = 0; i < FS.length; i++) s += (fOf(g, Mi / M.MU0, H[i]) - FS[i]) ** 2; if (s < best) best = s; }
  return Math.sqrt(best / FS.length);
};
const gs = Array.from({ length: 91 }, (_, i) => 1.30 + i * 0.01);
const rms = gs.map(rmsAt);
const bestG = gs[rms.indexOf(Math.min(...rms))];

const Bgrid = Array.from({ length: 121 }, (_, i) => (i * 0.3) / 120); // tesla, 0 to 300 mT
const fig1 = chart({
  title: 'Kittel curves: the paper\'s fit against YIG', xLabel: 'μ₀H in the film plane (mT)', yLabel: 'resonance frequency (GHz)',
  series: [
    { name: 'paper fit', kind: 'line', x: Bgrid.map((b) => b * 1e3), y: Bgrid.map((b) => fOf(G_PAPER, MS_PAPER, b)) },
    { name: 'YIG, g 2.005', kind: 'line', x: Bgrid.map((b) => b * 1e3), y: Bgrid.map((b) => fOf(G_YIG, MS_YIG, b)) },
  ],
  xDomain: [0, 300], yDomain: [0, 11],
  hlines: [{ y: 3, text: '3 GHz' }, { y: 7, text: '7 GHz' }],
  desc: 'Resonance frequency against in-plane field. The curve from the paper\'s own fitted gyromagnetic ratio and effective magnetisation needs 91 to 280 mT to cover 3 to 7 GHz; a YIG film with the textbook gyromagnetic ratio and saturation covers the same frequencies between 50 and 177 mT.',
  height: 270,
});
const fig2 = chart({
  title: 'How badly the same data fit at other g-factors', xLabel: 'g-factor held fixed in the fit', yLabel: 'best residual (GHz, rms)',
  series: [{ name: '', noLegend: true, kind: 'line', x: gs, y: rms }],
  xDomain: [1.3, 2.2], yDomain: [0, 0.6],
  vlines: [{ x: 1.4361, text: '1.436' }, { x: 2.0047, text: '2.005', left: false, dy: 14 }],
  desc: 'For each fixed g-factor, the smallest root-mean-square frequency error the Kittel formula can reach on the paper\'s own nine resonance points with the effective magnetisation free and non-negative. The minimum is a sharp zero at g = 1.436; at g = 2.005 the best possible residual is about 0.4 GHz.',
  height: 260,
});

const al = (aPaper, gPaper) => aPaper * (G_YIG / gPaper);
M.setGFactor(G_PAPER);
const lwPaper = FS.map((f) => M.linewidthFWHM(f * 1e9, 0.0042) * 1e4);
M.setGFactor(G_YIG);
const lwFixed = FS.map((f) => M.linewidthFWHM(f * 1e9, al(0.0042, G_PAPER)) * 1e4);
console.log('g from 2.01 GHz/kOe:', G_PAPER.toFixed(4), ' from 1.96:', G_PAPER75.toFixed(4));
console.log('4piMeff 1.537 kOe -> Ms', (MS_PAPER / 1e3).toFixed(2), 'kA/m; 4piMs 1.76 kOe -> Ms', (MS_YIG / 1e3).toFixed(2), 'kA/m');
console.log('paper resonance fields (mT):', H.map((b) => (b * 1e3).toFixed(2)).join(' '));
console.log('YIG resonance fields (mT):', HY.map((b) => (b * 1e3).toFixed(2)).join(' '));
console.log('rms at g=1.4361:', rmsAt(1.4361).toExponential(2), ' at g=2.0047:', rmsAt(2.0047).toFixed(4), ' best g on the grid:', bestG.toFixed(2));
console.log('alpha corrected: 48 nm', al(0.0042, G_PAPER).toExponential(4), ' 75 nm', al(0.00584, G_PAPER75).toExponential(4));
console.log('linewidth 3 and 7 GHz with the paper g (Oe):', lwPaper[0].toFixed(2), lwPaper[8].toFixed(2), ' same slope at g=2.005 with the corrected alpha:', lwFixed[0].toFixed(2), lwFixed[8].toFixed(2));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'kittel', figure(fig1, 'Figure 1. The Kittel in-plane resonance curve from the paper\'s own fitted numbers (dark) and from a YIG film with the textbook gyromagnetic ratio and saturation magnetisation. Both drawn by the Micromagnetics tool\'s maths.'));
  md = inject(md, 'rms', figure(fig2, 'Figure 2. The smallest residual the Kittel formula can reach on the paper\'s nine resonance points when the g-factor is held fixed and the effective magnetisation is free. Only g near 1.436 fits.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
