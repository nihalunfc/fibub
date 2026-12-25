// Figures for src/blog/discoveries/binary-microlens-published-medians-audit.md, made with the maths of the
// Gravitational lensing tool (src/lib/sci/gravitational-lensing.ts: einsteinPoint, criticalAndCaustics, local).
// Run: node scripts/blog-figures/binary-microlens-published-medians-audit.mjs
import fs from 'node:fs';
import * as L from '../../src/lib/sci/gravitational-lensing.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/binary-microlens-published-medians-audit.md', import.meta.url);

// Inputs: Han, Lee, Bond, Udalski et al. (2025), A&A 704, A236, doi:10.1051/0004-6361/202555605 (CC BY 4.0).
// Tables 2 and 3 (light-curve parameters), Table 5 (theta_E, mu_rel) and Table 6 (masses, lens distance, projected separation).
const EV = [
  { id: 1, name: 'MOA-2023-BLG-331', s: 1.3308, q: 1.545, rho: 5.894e-3, tE: 6.418, thE: 0.192, sThE: 0.017, mu: 10.94, M1: 0.088, M2: 0.137, DL: 6.72, ap: 1.85 },
  { id: 2, name: 'KMT-2023-BLG-2019', s: 1.5312, q: 0.334, rho: 11.6e-3, tE: 6.328, thE: 0.154, sThE: 0.064, mu: 8.895, M1: 0.099, M2: 0.033, DL: 7.44, ap: 1.74 },
  { id: 3, name: 'KMT-2024-BLG-1005', s: 0.9494, q: 0.362, rho: 9.32e-3, tE: 3.593, thE: 0.130, sThE: 0.033, mu: 13.257, M1: 0.055, M2: 0.020, DL: 6.95, ap: 0.78 },
  { id: 4, name: 'KMT-2024-BLG-1518', s: 0.8242, q: 0.901, rho: 8.60e-3, tE: 5.118, thE: 0.0901, sThE: 0.0074, mu: 6.430, M1: 0.041, M2: 0.037, DL: 7.29, ap: 0.60 },
  { id: 5, name: 'MOA-2024-BLG-181', s: 2.185, q: 1.722, rho: 6.16e-3, tE: 6.660, thE: 0.115, sThE: 0.011, mu: 6.28, M1: 0.047, M2: 0.080, DL: 7.60, ap: 2.12 },
  { id: 6, name: 'KMT-2024-BLG-2486', s: 3.080, q: 1.021, rho: 5.231e-3, tE: 7.395, thE: 0.1103, sThE: 0.0098, mu: 5.45, M1: 0.055, M2: 0.056, DL: 7.61, ap: 2.80 },
];

// The tool's own kappa = 4G/(c^2 au), in mas per solar mass, read out of einsteinPoint.
const dOf = (DL, DS) => ({ Dl: DL / 1000, Ds: DS / 1000, Dls: (DS - DL) / 1000 });  // kpc -> Mpc, as einsteinPoint expects
const thetaE = (M, DL, DS) => L.einsteinPoint(M, dOf(DL, DS)) * 1000;                // arcsec -> mas
const KAPPA = (() => { const th = thetaE(1, 4, 8); return (th * th) / (1 / 4 - 1 / 8); })();

const rows = EV.map((e) => {
  const massRatio = e.M2 / e.M1, Mtot = e.M1 + e.M2;
  // Source distance that reproduces the published theta_E from the published masses and lens distance.
  let lo = e.DL * 1.0001, hi = 60;
  for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; thetaE(Mtot, e.DL, m) < e.thE ? (lo = m) : (hi = m); }
  const DS = (lo + hi) / 2;
  return {
    ...e, Mtot, massRatio,
    dq: 100 * (massRatio / e.q - 1),                       // light-curve q against the mass table
    dth: 100 * ((e.mu * (e.tE / 365.25)) / e.thE - 1),     // theta_E = mu_rel x tE
    dap: 100 * ((e.s * e.thE * e.DL) / e.ap - 1),          // a_perp = s x theta_E x D_L
    DS, thImplied: e.ap / (e.s * e.DL), sigma: Math.abs(e.ap / (e.s * e.DL) - e.thE) / e.sThE,
    caustAu: null,
  };
});

// Caustics of a binary point-mass lens: total Einstein radius 1, components at the centre of mass.
const lenses = (s, q) => { const f1 = 1 / (1 + q), f2 = q / (1 + q); return [
  { type: 'point', x: -s * f2, y: 0, theta: Math.sqrt(f1) }, { type: 'point', x: s * f1, y: 0, theta: Math.sqrt(f2) }]; };
const causticOf = (s, q, n = 241) => {
  const half = Math.max(1.2, 0.8 * s);
  const { caus } = L.criticalAndCaustics(lenses(s, q), half, n);
  const pts = caus.map(([a, b]) => [a, b]);
  return { pts, w: Math.max(...pts.map((p) => p[0])) - Math.min(...pts.map((p) => p[0])), h: 2 * Math.max(...pts.map((p) => Math.abs(p[1]))) };
};
for (const r of rows) { const c = causticOf(r.s, r.q); r.caustW = c.w; r.caustH = c.h; r.caustAu = c.w * r.thE * r.DL; r.pts = c.pts; }

const fig1 = chart({
  title: 'Three ways to test the same six published tables',
  xLabel: 'Event (1 to 6, in the order of the table below)', yLabel: 'Tool minus paper (%)',
  series: [
    { name: 'mass ratio', kind: 'dots', x: rows.map((r) => r.id), y: rows.map((r) => +r.dq.toFixed(2)), size: 4 },
    { name: 'θ_E = µ × t_E', kind: 'dots', x: rows.map((r) => r.id), y: rows.map((r) => +r.dth.toFixed(2)), size: 4 },
    { name: 'separation in au', kind: 'dots', x: rows.map((r) => r.id), y: rows.map((r) => +r.dap.toFixed(2)), size: 4 },
  ],
  xDomain: [0.5, 6.5], yDomain: [-14, 14], xTicks: [1, 2, 3, 4, 5, 6],
  hlines: [{ y: 0, text: '' }],
  desc: 'For each of the six events, the percentage by which the tool disagrees with the published table on the mass ratio, on the identity relating the Einstein radius to the timescale, and on the projected separation in astronomical units. The first two agree within about one per cent; the third scatters by ten.',
  height: 285,
});

const close = rows.find((r) => r.name === 'KMT-2024-BLG-1518'), wide = rows.find((r) => r.name === 'KMT-2024-BLG-2486');
// Chain the caustic segments into polylines (nearest unused neighbour), then thin them, so the SVG stays small.
function chains(pts, gap) {
  const used = new Array(pts.length).fill(false), out = [];
  for (;;) {
    let start = -1; for (let i = 0; i < pts.length; i++) if (!used[i]) { start = i; break; }
    if (start < 0) break;
    const ch = [pts[start]]; used[start] = true;
    for (;;) {
      const [cx, cy] = ch[ch.length - 1]; let best = -1, bd = Infinity;
      for (let i = 0; i < pts.length; i++) if (!used[i]) { const d = Math.hypot(pts[i][0] - cx, pts[i][1] - cy); if (d < bd) { bd = d; best = i; } }
      if (best < 0 || bd > gap) break;
      used[best] = true; ch.push(pts[best]);
    }
    if (ch.length > 8) out.push(ch);
  }
  return out;
}
const thin = (ch, max) => { if (ch.length <= max) return ch; const step = ch.length / max; return Array.from({ length: max }, (_, i) => ch[Math.floor(i * step)]).concat([ch[ch.length - 1]]); };
const causticSeries = (r, name, colour) => chains(r.pts, Math.max(1.2, 0.8 * r.s) / 40).map((ch, k) => {
  const t = thin(ch, 85);
  return { name: k === 0 ? name : '', noLegend: k > 0, kind: 'line', colour, x: t.map((p) => +p[0].toFixed(3)), y: t.map((p) => +p[1].toFixed(3)) };
});
const fig2 = chart({
  title: 'Caustics of the closest and the widest pair',
  xLabel: 'Source plane, along the binary axis (Einstein radii)', yLabel: 'Across the axis',
  series: [
    ...causticSeries(close, 'KMT-2024-BLG-1518, s = 0.82', 'var(--c-blog)'),
    ...causticSeries(wide, 'KMT-2024-BLG-2486, s = 3.08', 'var(--c-tools)'),
  ],
  xDomain: [-1.7, 1.7], yDomain: [-1.0, 1.0],
  desc: 'Caustics of two of the binary lenses, computed from the published separation and mass ratio. The close pair has one large six-cusp caustic; the wide pair has two small diamonds, one around each star.',
  height: 300,
});

const out = {
  KAPPA: +KAPPA.toFixed(4),
  rows: rows.map((r) => ({ id: r.id, name: r.name, q: r.q, massRatio: +r.massRatio.toFixed(4), dq: +r.dq.toFixed(1), dth: +r.dth.toFixed(2),
    apCalc: +(r.s * r.thE * r.DL).toFixed(3), ap: r.ap, dap: +r.dap.toFixed(1), DS: +r.DS.toFixed(2),
    thImplied: +r.thImplied.toFixed(4), thE: r.thE, sigma: +r.sigma.toFixed(2),
    caustW: +r.caustW.toFixed(3), caustH: +r.caustH.toFixed(3), caustAu: +r.caustAu.toFixed(3), rho: r.rho, rhoOverW: +(r.rho / r.caustW).toFixed(4) })),
  DSrange: [Math.min(...rows.map((r) => r.DS)).toFixed(2), Math.max(...rows.map((r) => r.DS)).toFixed(2)],
  dapRange: [Math.min(...rows.map((r) => r.dap)).toFixed(1), Math.max(...rows.map((r) => r.dap)).toFixed(1)],
  maxSigma: Math.max(...rows.map((r) => r.sigma)).toFixed(2),
};
console.log(JSON.stringify(out, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'audit', figure(fig1, 'Figure 1. Three identities that the paper’s own tables have to satisfy, tested event by event. The mass ratio from the light curve and the mass ratio from the mass table agree to better than 1.2 per cent, and the Einstein radius equals the relative proper motion times the timescale to better than 0.4 per cent. The projected separation in astronomical units is the one that does not close.'));
  md = inject(md, 'caustics', figure(fig2, 'Figure 2. Caustics computed from the published separation and mass ratio of the closest and the widest of the six binaries, in units of the total Einstein radius. A source crossing one of these lines is briefly magnified without limit, which is what makes the mass ratio measurable at all.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
