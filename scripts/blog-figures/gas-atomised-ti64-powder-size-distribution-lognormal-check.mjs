// Figures for src/blog/discoveries/gas-atomised-ti64-powder-size-distribution-lognormal-check.md, made with the
// maths of the Particle size tool (src/lib/sci/particles.ts: dValues, particleMask, particleLabels, measure).
// Run: node scripts/blog-figures/gas-atomised-ti64-powder-size-distribution-lognormal-check.mjs
import fs from 'node:fs';
import { dValues, particleMask, particleLabels, measure } from '../../src/lib/sci/particles.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/gas-atomised-ti64-powder-size-distribution-lognormal-check.md', import.meta.url);

// Inputs: Drawin et al. (2020), MATEC Web Conf. 321: 07013, doi:10.1051/matecconf/202032107013 (CC BY 4.0), Table 3.
const RUNS = [
  { name: '50 mm rod', gmr: 106, d: [32, 75, 170], cum: [[14, 1.1], [45, 21.5], [105, 68.1]], spht: 0.93, ar: 0.88 },
  { name: '70 mm rod', gmr: 44, d: [34, 79, 185], cum: [[14, 0.9], [45, 18.7], [105, 66.1]], spht: 0.87, ar: 0.82 },
  { name: '100 mm rod', gmr: 22, d: [43, 99, 192], cum: [[14, 0.5], [45, 11.4], [105, 53.8]], spht: 0.88, ar: 0.83 },
];

// Standard normal cdf and its inverse (Abramowitz-Stegun erf approximation, then bisection).
const erf = (x) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.5 * x); const y = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));  return s * (1 - y); };
const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
const Pinv = (p) => { let lo = -8, hi = 8; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; Phi(m) < p ? (lo = m) : (hi = m); } return (lo + hi) / 2; };

// Fit a log-normal to the two middle cumulative points only (45 and 105 um), then predict everything else.
const fit = (r) => {
  const [[, ], [x1, p1], [x2, p2]] = r.cum;
  const sig = (Math.log(x2) - Math.log(x1)) / (Pinv(p2 / 100) - Pinv(p1 / 100));
  return { sig, mu: Math.log(x2) - Pinv(p2 / 100) * sig };
};
// Rounding budget: move each input percentage by +-0.05 (one unit in the last printed place, halved) and take the
// worst change in the answer, then add half a unit in the answer's own last printed place.
const budget = (r, f, half) => {
  const base = f(fit(r)); let worst = 0;
  for (const a of [-0.05, 0.05]) for (const b of [-0.05, 0.05]) {
    const rr = { ...r, cum: [r.cum[0], [r.cum[1][0], r.cum[1][1] + a], [r.cum[2][0], r.cum[2][1] + b]] };
    worst = Math.max(worst, Math.abs(f(fit(rr)) - base));
  }
  return worst + half;
};

const rows = RUNS.map((r) => {
  const F = fit(r), q = (p) => Math.exp(F.mu + Pinv(p) * F.sig), cdf = (x) => 100 * Phi((Math.log(x) - F.mu) / F.sig);
  return {
    name: r.name, gmr: r.gmr, sig: F.sig, mu: F.mu,
    pred: [0.1, 0.5, 0.9].map(q), printed: r.d,
    budD: [0.1, 0.5, 0.9].map((p) => budget(r, (f) => Math.exp(f.mu + Pinv(p) * f.sig), 0.5)),
    f14: cdf(14), f14Printed: r.cum[0][1],
    span: (r.d[2] - r.d[0]) / r.d[1], spht: r.spht, ar: r.ar, cdf,
  };
});

// Figure 1: the fitted cumulative curves with the printed percentiles on top.
const XS = Array.from({ length: 220 }, (_, i) => 8 * Math.exp((i / 219) * Math.log(400 / 8)));
const fig1 = chart({
  title: 'Three atomisation runs: printed percentiles against the fitted curve',
  xLabel: 'Particle diameter (µm)', yLabel: 'Volume below (%)',
  series: [
    ...rows.map((r, i) => ({ name: `${r.name} (GMR ${r.gmr})`, kind: 'line', x: XS, y: XS.map((x) => +r.cdf(x).toFixed(2)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
    ...rows.map((r, i) => ({ name: '', noLegend: true, kind: 'dots', size: 3.6, x: r.printed, y: [10, 50, 90], colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  ],
  xDomain: [8, 400], yDomain: [0, 100], xTicks: [10, 25, 50, 100, 200, 400], yTicks: [0, 10, 25, 50, 75, 90, 100],
  desc: 'Cumulative volume curves fitted to each run\'s 45 and 105 micrometre points, with the printed d10, d50 and d90 shown as dots. The 100 mm run\'s d90 sits well left of its curve.',
  height: 290,
});

// Figure 2: the same powder by number, area and volume weighting, from the tool's own weighted percentiles.
const SIG = 0.65, MU_V = Math.log(79), MU_N = MU_V - 3 * SIG * SIG;
const grid = Array.from({ length: 4000 }, (_, i) => -6 + (12 * i) / 3999);
const gd = grid.map((z) => Math.exp(MU_N + SIG * z)), gp = grid.map((z) => Math.exp(-(z * z) / 2));
const WTS = [
  { name: 'By number', w: gp },
  { name: 'By area', w: gp.map((p, i) => p * gd[i] ** 2) },
  { name: 'By volume (the paper)', w: gp.map((p, i) => p * gd[i] ** 3) },
];
const PS = Array.from({ length: 99 }, (_, i) => (i + 1) / 100);
const curves = WTS.map((W) => dValues(gd, PS, W.w));
const meds = WTS.map((W) => dValues(gd, [0.1, 0.5, 0.9], W.w));
const fig2 = chart({
  title: 'One powder, three weightings: where the median lands',
  xLabel: 'Particle diameter (µm)', yLabel: 'Share below (%)',
  series: [
    ...WTS.map((W, i) => ({ name: W.name, kind: 'line', x: curves[i], y: PS.map((p) => p * 100), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
  ],
  xDomain: [5, 300], yDomain: [0, 100], xTicks: [5, 10, 25, 50, 100, 200, 300], yTicks: [0, 25, 50, 75, 100],
  hlines: [{ y: 50, text: 'median' }],
  vlines: meds.map((m, i) => ({ x: +m[1].toFixed(1), text: `${m[1].toFixed(1)} µm`, left: i === 0, dy: 14 * i })),
  desc: 'Cumulative curves of the same log-normal powder weighted by number, by area and by volume. The medians sit at 22.2, 51.8 and 79.0 micrometres.',
  height: 290,
});

// Shape: perfect digital discs and ellipses through the real tool pipeline.
const shape = (a, b) => {
  const W = Math.ceil(4 * a) + 24, H = Math.ceil(4 * a) + 24, g = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = ((x - W / 2) / a) ** 2 + ((y - H / 2) / b) ** 2 <= 1 ? 200 : 40;
  const R = { x0: 0, y0: 0, x1: W, y1: H };
  const m = particleMask(g, W, H, R, 120, false, true, 4), L = particleLabels(m, W, H, 0), P = measure(L.lab, L.n, W, H, R)[0];
  return { circ: P.circ, perimRatio: P.perim / (Math.PI * P.d), feretRatio: P.feretMin / P.feretMax, ar: P.minor / P.major };
};
const discs = [5, 10, 20, 45, 90, 200].map((r) => ({ r, ...shape(r, r) }));
const ells = [0.88, 0.82, 0.83].map((k) => ({ k, ...shape(180, 180 * k) }));

console.log(JSON.stringify({
  rows: rows.map((r) => ({
    name: r.name, sig: +r.sig.toFixed(4), span: +r.span.toFixed(3),
    pred: r.pred.map((v) => +v.toFixed(1)), printed: r.printed, bud: r.budD.map((v) => +v.toFixed(2)),
    f14: +r.f14.toFixed(3), f14Printed: r.f14Printed, f14Ratio: +(r.f14Printed / r.f14).toFixed(1),
    sphtPerim: +(1 / Math.sqrt(r.spht)).toFixed(4),
  })),
  weights: { shift3: +Math.exp(3 * SIG * SIG).toFixed(3), shift2: +Math.exp(2 * SIG * SIG).toFixed(3), medians: meds.map((m) => m.map((v) => +v.toFixed(2))), theory: [0.1, 0.5, 0.9].map((p) => [+Math.exp(MU_N + Pinv(p) * SIG).toFixed(2), +Math.exp(MU_N + 2 * SIG * SIG + Pinv(p) * SIG).toFixed(2), +Math.exp(MU_V + Pinv(p) * SIG).toFixed(2)]) },
  discs: discs.map((d) => ({ r: d.r, circ: +d.circ.toFixed(4), perimRatio: +d.perimRatio.toFixed(4) })),
  ellipses: ells.map((e) => ({ k: e.k, circ: +e.circ.toFixed(4), feretRatio: +e.feretRatio.toFixed(4), ar: +e.ar.toFixed(4) })),
}, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'cdf', figure(fig1, 'Figure 1. For each run, a log-normal fitted only to the printed volume percentages below 45 µm and below 105 µm, with the printed d10, d50 and d90 drawn as dots. Dots on the curve mean the table agrees with itself. The 100 mm run\'s d90 sits 35 µm left of its curve. Recomputed from the paper\'s Table 3; not the paper\'s measured curves.'));
  md = inject(md, 'weight', figure(fig2, 'Figure 2. The same log-normal powder (width σ = 0.65, volume median 79 µm) as the Particle size tool\'s weighted percentiles report it by number, by area and by volume. A computation, not a measurement.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
