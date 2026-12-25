// Figures for src/blog/discoveries/graphene-fermi-velocity-calibration-implies-tight-binding-hopping-2-56-ev.md
// Made with the maths of the Band structure explorer (src/lib/sci/phbands.ts: tbBands, tbPath, grapheneVF, HBAR_EVS).
// Run: node scripts/blog-figures/graphene-fermi-velocity-calibration-implies-tight-binding-hopping-2-56-ev.mjs
import fs from 'node:fs';
import { tbBands, tbPath, grapheneVF, HBAR_EVS } from '../../src/lib/sci/phbands.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/graphene-fermi-velocity-calibration-implies-tight-binding-hopping-2-56-ev.md', import.meta.url);

// ---- Values the paper states: Tene, Guevara, Viteri, Maldonado, Pisarra, Sindona, Vacacela Gomez and Bellucci (2022),
// Nanomaterials 12(12): 2028, doi:10.3390/nano12122028 (CC BY 4.0).
const D_CC = 0.142;             // C-C bond length, nm (the paper: 1.420 angstrom)
const A_LAT = 0.246;            // lattice constant, nm (the paper: 2.460 angstrom)
const VF = { pi: 0.8268e6, pis: 0.8319e6, used: 0.829e6, ref36: 1e6, sic: 1.149e6, bn: 1.487e6, quartz: 2.482e6, susp: 2.973e6 };
const WIDTHS = { narrow: 2.7, w10: 10, w100: 100, wide: 200, bound: 1.5 };  // nm
const GAPS = { narrow: 1.27, wide: 0.017 };   // eV, as the paper states them
const WINDOW_EV = 0.2, WINDOW_THZ = 48.36;    // the paper's validity window and its stated frequency

// ---- The tool's own relation, inverted. grapheneVF(t, d) = 3 t d / (2 hbar), so t = 2 hbar v / (3 d).
const tFromV = (v) => (2 * HBAR_EVS * v) / (3 * D_CC * 1e-9);
const HOPPING = Object.fromEntries(Object.entries(VF).map(([k, v]) => [k, tFromV(v)]));
const T_USED = HOPPING.used, T_REF = HOPPING.ref36, T_BOOK = 2.7;

// ---- The paper's own confinement relations, written out here: gap = 2 pi hbar v / w and m* = gap / (2 v^2).
const gapOf = (v, wNm) => (2 * Math.PI * HBAR_EVS * v) / (wNm * 1e-9);
const ME = 9.1093837015e-31, QE = 1.602176634e-19;
const massOf = (v, wNm) => (gapOf(v, wNm) * QE) / (2 * v * v) / ME;   // in electron masses

// ---- How linear the real band is. tbBands takes k in units of 1/d, so the Dirac line is E = (3t/2) q
// with q the dimensionless offset from K; that is exactly hbar v_F times the real wavevector.
const K = [(2 * Math.PI) / 3, (2 * Math.PI) / (3 * Math.sqrt(3))];
const M = [(2 * Math.PI) / 3, 0];
const unit = (v) => { const n = Math.hypot(v[0], v[1]); return [v[0] / n, v[1] / n]; };
const DIRS = { 'K to Γ': unit([-K[0], -K[1]]), 'K to M': unit([M[0] - K[0], M[1] - K[1]]) };
const bandAt = (t, dir, q) => tbBands({ kind: 'graphene', t, delta: 0 }, K[0] + dir[0] * q, K[1] + dir[1] * q)[1];
const devAtEnergy = (t, dir, E) => { let lo = 0, hi = 1; for (let k = 0; k < 70; k++) { const m = (lo + hi) / 2; bandAt(t, dir, m) < E ? (lo = m) : (hi = m); } const q = (lo + hi) / 2; return { q, dev: (E / (1.5 * t * q) - 1) * 100 }; };

// ---------------- charts ----------------
const pathFor = (t) => { const p = tbPath({ kind: 'graphene', t, delta: 0 }, 90); return { x: p.pts.map((o) => o.x), y: p.pts.map((o) => tbBands({ kind: 'graphene', t, delta: 0 }, o.kx, o.ky)[1]), ticks: p.ticks }; };
const PA = pathFor(T_USED), PB = pathFor(T_REF);
const figBands = chart({
  title: 'Graphene’s upper π band for the two hoppings', xLabel: 'Along Γ – K – M – Γ', yLabel: 'Energy above the Dirac point (eV)',
  series: [
    { name: `t = ${T_USED.toFixed(3)} eV (paper’s v_F)`, kind: 'line', x: PA.x, y: PA.y.map((v) => +v.toFixed(4)) },
    { name: `t = ${T_REF.toFixed(3)} eV (v_F = 10⁶ m/s)`, kind: 'line', x: PB.x, y: PB.y.map((v) => +v.toFixed(4)), colour: 'var(--c-tools)', dash: '5 4' },
  ],
  xTicks: PA.ticks.map((t) => t.at), xFmt: (v) => (PA.ticks.find((t) => Math.abs(t.at - v) < 1e-9) ?? { label: '' }).label,
  yDomain: [0, 9.7],
  desc: `The upper pi band of graphene along the usual zone path, from the tight-binding model, for the hopping the paper's own Fermi velocity implies and for the hopping a velocity of one million metres per second would need. The bandwidth is 3t at Gamma.`,
  height: 290,
});

const ws = []; for (let k = 0; k <= 120; k++) ws.push(1.5 * Math.pow(200 / 1.5, k / 120));
const figGap = chart({
  title: 'Confinement gap against ribbon width', xLabel: 'Ribbon width (nm)', yLabel: 'Gap (eV)',
  series: [
    { name: `v_F = 0.829 × 10⁶ m/s`, kind: 'line', x: ws, y: ws.map((w) => +gapOf(VF.used, w).toFixed(5)) },
    { name: `v_F = 1.0 × 10⁶ m/s`, kind: 'line', x: ws, y: ws.map((w) => +gapOf(VF.ref36, w).toFixed(5)), colour: 'var(--c-tools)', dash: '5 4' },
    { name: 'the paper’s two stated gaps', kind: 'dots', x: [WIDTHS.narrow, WIDTHS.wide], y: [GAPS.narrow, GAPS.wide], size: 4, colour: 'var(--ink)' },
  ],
  xDomain: [1.5, 200], yDomain: [0, 2.8],
  desc: `The gap a graphene ribbon opens by confinement, 2 pi hbar v / w, for the paper's calibrated Fermi velocity and for one million metres per second, with the two gaps the paper prints marked.`,
  height: 290,
});

const es = []; for (let k = 1; k <= 100; k++) es.push((k / 100) * 1.2);
const figLinear = chart({
  title: 'How far the Dirac line holds', xLabel: 'Energy above the Dirac point (eV)', yLabel: 'Tight-binding band − Dirac line (%)',
  series: Object.entries(DIRS).map(([name, dir], idx) => ({ name, kind: 'line', x: es, y: es.map((E) => +devAtEnergy(T_USED, dir, E).dev.toFixed(3)), colour: idx ? 'var(--c-tools)' : 'var(--c-blog)' })),
  xDomain: [0, 1.2], yDomain: [-10, 10],
  hlines: [{ y: 0, text: '' }],
  vlines: [{ x: WINDOW_EV, text: 'the paper’s window', dy: 0 }, { x: GAPS.narrow / 2, text: '2.7 nm band edge', dy: 16 }],
  desc: `The difference between the real tight-binding band and the straight Dirac line, in per cent, in the two directions away from K. Inside the paper's 0.2 eV window the error is under 1.4 per cent; at the band edge of its narrowest ribbon it is about 4 per cent.`,
  height: 300,
});

// ---------------- numbers ----------------
const out = {
  hopping: Object.fromEntries(Object.entries(HOPPING).map(([k, v]) => [k, +v.toFixed(4)])),
  vfBook: +grapheneVF(T_BOOK, D_CC).toPrecision(6), vfFrom28: +grapheneVF(2.8, D_CC).toPrecision(6),
  avgCheck: +((VF.pi + VF.pis) / 2 / 1e6).toFixed(5),
  latticeCheck: +(Math.sqrt(3) * D_CC).toFixed(5),
  gaps: Object.fromEntries(Object.entries(WIDTHS).map(([k, w]) => [k, { w, used: +gapOf(VF.used, w).toFixed(5), ref: +gapOf(VF.ref36, w).toFixed(5) }])),
  masses: Object.fromEntries(['narrow', 'w10', 'w100', 'wide'].map((k) => [k, +massOf(VF.used, WIDTHS[k]).toFixed(5)])),
  // E = h f with Planck's constant (4.135667696e-15 eV s), not hbar omega: this is how the paper's 48.36 THz arises.
  windowTHz: +(WINDOW_EV / 4.135667696e-15 / 1e12).toFixed(3), windowStated: WINDOW_THZ,
  bandwidth: { used: +(3 * T_USED).toFixed(4), ref: +(3 * T_REF).toFixed(4), book: +(3 * T_BOOK).toFixed(4) },
  atM: +tbBands({ kind: 'graphene', t: T_USED, delta: 0 }, M[0], M[1])[1].toFixed(4),
  linear: Object.fromEntries(Object.entries(DIRS).map(([name, dir]) => [name, {
    at02: (() => { const r = devAtEnergy(T_USED, dir, 0.2); return { q: +r.q.toFixed(5), dev: +r.dev.toFixed(3) }; })(),
    atEdge: (() => { const r = devAtEnergy(T_USED, dir, GAPS.narrow / 2); return { q: +r.q.toFixed(5), dev: +r.dev.toFixed(3) }; })(),
    at1eV: +devAtEnergy(T_USED, dir, 1).dev.toFixed(3),
  }])),
  // what the paper's two printed gaps imply for the velocity, read backwards
  vFromGap: { narrow: +((GAPS.narrow * WIDTHS.narrow * 1e-9) / (2 * Math.PI * HBAR_EVS) / 1e6).toFixed(5), wide: +((GAPS.wide * WIDTHS.wide * 1e-9) / (2 * Math.PI * HBAR_EVS) / 1e6).toFixed(5) },
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'bands', figure(figBands, `Figure 1. Graphene's upper pi band along the zone path, from the Band structure explorer's tight-binding model, with the hopping the paper's own calibrated Fermi velocity implies (${T_USED.toFixed(3)} eV) and the hopping that a velocity of one million metres per second would need (${T_REF.toFixed(3)} eV). The two cones have the same shape; only the scale differs.`));
  md = inject(md, 'gap', figure(figGap, `Figure 2. The confinement gap of a graphene ribbon against its width, by the paper's own relation, for its calibrated velocity and for one million metres per second. The two black points are the gaps the paper prints for 2.7 nm and 200 nm ribbons; both sit on the lower curve.`));
  md = inject(md, 'linear', figure(figLinear, `Figure 3. How much the real tight-binding band departs from a straight Dirac line, in the two directions away from the K point, at the paper's own hopping. Inside its 0.2 eV validity window the departure stays under 1.4 per cent; at the band edge of its narrowest ribbon it is about 4 per cent and the two directions differ by 8 per cent.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [figBands, figGap, figLinear].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
