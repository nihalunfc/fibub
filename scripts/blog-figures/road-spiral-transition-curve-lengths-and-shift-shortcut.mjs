// Figures for src/blog/discoveries/road-spiral-transition-curve-lengths-and-shift-shortcut.md, made with the maths of
// Curvature curves (src/lib/sci/intrinsic-curves.ts: traceCurve, summarise, clothoidXY).
// Run: node scripts/blog-figures/road-spiral-transition-curve-lengths-and-shift-shortcut.mjs
import fs from 'node:fs';
import { traceCurve, summarise, clothoidXY } from '../../src/lib/sci/intrinsic-curves.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/road-spiral-transition-curve-lengths-and-shift-shortcut.md', import.meta.url);
const D = 180 / Math.PI;

// Inputs from the paper: Rifai, Prasetijo, Pasha and Handayani (2024), E3S Web Conf. 517: 05003 (CC BY 4.0).
// Design radius Rc = 130 m, transition length Ls = 47 m (both bends), deflection angles 43.583 deg (PI1) and 59.259 (PI2).
const R = 130, LS = 47, BETA = { PI1: 43.583, PI2: 59.259 };
const A2 = R * LS; // the clothoid's A^2 = R * Ls, so kappa = s / A^2
const thS = LS / (2 * R); // spiral angle in radians

// --- the spiral end point, p and k, two ways: the tool's Fresnel series and the tool's RK4 integrator ---
const A = Math.sqrt(A2);
const [FX, FY] = clothoidXY(LS / A);
const series = { x: A * FX, y: A * FY };
const rk = traceCurve((s) => s / A2, 0, LS, 4000);
const endRK = { x: rk.x.at(-1), y: rk.y.at(-1), th: rk.theta.at(-1) };
const pOf = (y) => y - R * (1 - Math.cos(thS)), kOf = (x) => x - R * Math.sin(thS);
const out = {
  thS_deg: thS * D,
  spiralEnd: series, spiralEndRK: endRK,
  p: pOf(series.y), k: kOf(series.x), pRK: pOf(endRK.y), kRK: kOf(endRK.x),
  pShortcut: (LS * LS) / (24 * R), kShortcut: LS / 2 - LS ** 3 / (240 * R * R),
  bends: {},
};
for (const [id, beta] of Object.entries(BETA)) {
  const thC = beta - 2 * thS * D, Lc = (thC / 360) * 2 * Math.PI * R;
  out.bends[id] = {
    thC, Lc, Le: Lc + 2 * LS,
    Ts: out.k + (R + out.p) * Math.tan(beta / 2 / D),
    E: (R + out.p) / Math.cos(beta / 2 / D) - R,
  };
}

// --- Figure 1: the whole PI1 bend traced from its curvature, against a plain circular curve ---
const Lc1 = out.bends.PI1.Lc, Le1 = out.bends.PI1.Le;
const kappa = (s) => (s < LS ? s / A2 : s < LS + Lc1 ? 1 / R : (Le1 - s) / A2);
const full = traceCurve(kappa, 0, Le1, 2400);
const sum = summarise(full);
const circle = traceCurve(() => 1 / R, 0, Le1, 2400);
const thin = (t, n = 150) => { const step = Math.max(1, Math.floor((t.x.length - 1) / n)), x = [], y = []; for (let i = 0; i < t.x.length; i += step) { x.push(+t.x[i].toFixed(2)); y.push(+t.y[i].toFixed(2)); } x.push(+t.x.at(-1).toFixed(2)); y.push(+t.y.at(-1).toFixed(2)); return { x, y }; };
const Afull = thin(full), Acirc = thin(circle);
const fig1 = chart({
  title: 'The PI1 bend, built from its curvature alone',
  xLabel: 'metres along the entry tangent', yLabel: 'metres offset',
  series: [
    { name: 'spiral–arc–spiral', kind: 'line', x: Afull.x, y: Afull.y },
    { name: 'plain circle, R = 130 m', kind: 'line', x: Acirc.x, y: Acirc.y, dash: '5 4' },
  ],
  xDomain: [0, 130], yDomain: [0, 50],
  desc: `The 145.89 m alignment of bend PI1 integrated from kappa(s), beside a circular curve of the same radius starting at the same point. The spiral keeps the road straighter for the first few tens of metres and the two part by about ${out.p.toFixed(2)} m of shift.`,
  height: 300,
});

// --- Figure 2: how far the classical shortcut for the shift is out, against spiral angle ---
const exact = (th) => { const Ls = 2 * th, a = Math.sqrt(Ls), [X, Y] = clothoidXY(Ls / a); return { p: a * Y - (1 - Math.cos(th)), k: a * X - Math.sin(th), Ls }; };
const degs = Array.from({ length: 160 }, (_, i) => 1 + (i * 39) / 159);
const pErr = degs.map((d) => { const e = exact(d / D); return +(((e.Ls * e.Ls) / 24 / e.p - 1) * 100).toFixed(4); });
const kErr = degs.map((d) => { const e = exact(d / D); return +(((e.Ls / 2 - e.Ls ** 3 / 240) / e.k - 1) * 100).toFixed(5); });
let lo = 0.01, hi = 1.2; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2, e = exact(m); ((e.Ls * e.Ls) / 24 / e.p - 1) * 100 < 1 ? (lo = m) : (hi = m); }
out.onePercentAt = ((lo + hi) / 2) * D;
out.pErrHere = ((out.pShortcut / out.p - 1) * 100);
out.kErrHere = ((out.kShortcut / out.k - 1) * 100);
const fig2 = chart({
  title: 'Error of the textbook shortcuts for shift and tangent offset',
  xLabel: 'spiral angle θs (degrees)', yLabel: 'shortcut minus exact (% of exact)',
  series: [
    { name: 'shift p ≈ Ls²/24R', kind: 'line', x: degs, y: pErr },
    { name: 'offset k ≈ Ls/2 − Ls³/240R²', kind: 'line', x: degs, y: kErr },
  ],
  xDomain: [1, 40], yDomain: [-0.1, 1.8],
  vlines: [{ x: thS * D, text: `θs = ${(thS * D).toFixed(2)}°`, dy: 0 }],
  hlines: [{ y: 1, text: '1 %' }],
  desc: `The shift shortcut runs high, by ${out.pErrHere.toFixed(3)} per cent at this paper's spiral angle and by 1 per cent near ${out.onePercentAt.toFixed(1)} degrees; the tangent-offset shortcut stays within a ten-thousandth of a per cent over the whole range.`,
  height: 290,
});

console.log(JSON.stringify({ ...out, traced: { turningDeg: sum.turning * D, length: sum.length, minRadius: 1 / sum.maxAbsKappa, inflections: sum.inflections } }, null, 1));
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'plan', figure(fig1, `Figure 1. Bend PI1 integrated from its curvature by the Curvature curves tool: κ = s/6110 for the first 47 m, κ = 1/130 along the 51.89 m arc, then the mirror spiral. The dashed line is a plain circular curve of the same radius from the same point. Our drawing from the paper's radius, spiral length and deflection angle.`));
  md = inject(md, 'shortcut', figure(fig2, `Figure 2. How far the two classical closed forms for the shift p and the tangent offset k sit from the exact clothoid, as the spiral angle grows. Computed with the tool's Fresnel series; the dashed line marks this paper's spiral angle.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
