// Figures for src/blog/discoveries/rainbow-colour-maps-geoscience-survey-colour-check.md, made with the maths of the
// Figure checker (src/lib/sci/figcheck.ts: the Vienot-Brettel-Mollon colour-vision simulation and the greyscale
// conversion the tool uses for its "as a black-and-white printer would see it" panel).
// Run: node scripts/blog-figures/rainbow-colour-maps-geoscience-survey-colour-check.mjs
import fs from 'node:fs';
import { simulate, greyscale, XYZ_FROM_RGB, toLinear } from '../../src/lib/sci/figcheck.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rainbow-colour-maps-geoscience-survey-colour-check.md', import.meta.url);

// ---- the two colour maps we test (both written out here, not taken from any package) ----
const cl = (v) => Math.max(0, Math.min(1, v));
// "jet"/rainbow in its usual piecewise-linear form.
const jet = (x) => [cl(1.5 - Math.abs(4 * x - 3)), cl(1.5 - Math.abs(4 * x - 2)), cl(1.5 - Math.abs(4 * x - 1))];
// OUR control: a black-red-orange-yellow-white ramp whose three channels switch on in turn, so its lightness rises
// all the way. Not a published colour map.
const heat = (x) => [cl(3 * x), cl(3 * x - 1), cl(3 * x - 2)];

const px = (rgb) => new Uint8ClampedArray([Math.round(255 * rgb[0]), Math.round(255 * rgb[1]), Math.round(255 * rgb[2]), 255]);
const hexPx = (h) => { const s = h.replace('#', ''); return new Uint8ClampedArray([parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16), 255]); };
const toHex = (p) => '#' + [p[0], p[1], p[2]].map((v) => v.toString(16).padStart(2, '0')).join('');

// CIE L*a*b* built on the tool's own sRGB->XYZ matrix and transfer function, D65 white.
const Xn = 0.9504559, Zn = 1.0890578;
function lab(p) {
  const r = toLinear(p[0] / 255), g = toLinear(p[1] / 255), b = toLinear(p[2] / 255), M = XYZ_FROM_RGB;
  const X = M[0][0] * r + M[0][1] * g + M[0][2] * b, Y = M[1][0] * r + M[1][1] * g + M[1][2] * b, Z = M[2][0] * r + M[2][1] * g + M[2][2] * b;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (841 / 108) * t + 4 / 29);
  const fx = f(X / Xn), fy = f(Y), fz = f(Z / Zn);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const VIEWS = [null, 'protan', 'deutan', 'tritan'];
const seen = (rgb, t) => (t ? simulate(px(rgb), t, 1) : px(rgb));

const N = 101, xs = Array.from({ length: N }, (_, i) => i / (N - 1));

// ---- 1. lightness in print ----
const greys = (f) => xs.map((x) => greyscale(px(f(x)))[0]);
const gJet = greys(jet), gHeat = greys(heat);
const turns = (g) => { let n = 0; for (let i = 1; i < g.length - 1; i++) if ((g[i] - g[i - 1]) * (g[i + 1] - g[i]) < 0) n++; return n; };
let samePairs = 0, widest = null;
for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (gJet[i] === gJet[j]) { samePairs++; if (!widest || xs[j] - xs[i] > widest[1] - widest[0]) widest = [xs[i], xs[j], gJet[i]]; }

// ---- 2. how far apart the levels look ----
const pathLen = (f, t) => { const L = xs.map((x) => lab(seen(f(x), t))); let s = 0; for (let i = 1; i < N; i++) s += dE(L[i], L[i - 1]); return s; };
const minFar = (f, t) => { const L = xs.map((x) => lab(seen(f(x), t))); let m = Infinity, at = null; for (let i = 0; i < N; i++) for (let j = i + 10; j < N; j++) { const d = dE(L[i], L[j]); if (d < m) { m = d; at = [xs[i], xs[j]]; } } return { m, at }; };
const sep10 = (f, t) => { const L = xs.map((x) => lab(seen(f(x), t))); return xs.slice(0, N - 10).map((_, i) => dE(L[i], L[i + 10])); };

// ---- 3. the red-green pair ----
const RED = '#d62728', GREEN = '#2ca02c'; // the red and green of the Matplotlib "tab10" defaults
const SEV = Array.from({ length: 21 }, (_, i) => i / 20);
const pairSep = (t) => SEV.map((s) => dE(lab(simulate(hexPx(RED), t, s)), lab(simulate(hexPx(GREEN), t, s))));

// ---- charts ----
const fig1 = chart({
  title: 'Printed in grey: how light each level comes out',
  xLabel: 'Position along the colour map (0 to 1)', yLabel: 'Grey level (0 = black, 255 = white)',
  desc: 'The grey a black-and-white printer gives each level of the rainbow (jet) map rises from 33 to 246 and falls back to 60, so two different values can print as the same grey. The control ramp rises all the way.',
  yDomain: [0, 260], xDomain: [0, 1],
  series: [
    { name: 'Rainbow (jet)', x: xs, y: gJet, kind: 'line' },
    { name: 'Control ramp (ours)', x: xs, y: gHeat, kind: 'line' },
  ],
  hlines: [{ y: widest[2], text: `grey ${widest[2]} at ${widest[0]} and ${widest[1]}` }],
});

const fig2 = chart({
  title: 'Rainbow map: how different two levels a tenth apart look',
  xLabel: 'Lower of the two positions', yLabel: 'Colour difference ΔE*ab',
  desc: 'The colour difference between a level and the level a tenth of the way further along the rainbow map, for normal colour vision and for the three kinds of dichromacy simulated by the Figure checker. Simulated vision flattens the middle of the map.',
  xDomain: [0, 0.9],
  series: VIEWS.map((t, i) => ({ name: t === null ? 'Normal vision' : t === 'protan' ? 'Protanopia' : t === 'deutan' ? 'Deuteranopia' : 'Tritanopia', x: xs.slice(0, N - 10), y: sep10(jet, t), kind: 'line', colour: ['var(--ink)', 'var(--c-blog)', 'var(--c-tools)', 'var(--muted)'][i] })),
  hlines: [{ y: 2.3, text: 'about one just-noticeable step' }],
});

const fig3 = chart({
  title: 'A red line and a green line, as the deficiency deepens',
  xLabel: 'Strength of the deficiency (0 = normal, 1 = full dichromacy)', yLabel: 'Colour difference ΔE*ab',
  desc: 'The colour difference between a standard plotting red and a standard plotting green as the simulated deficiency is strengthened. Under full deuteranopia the two differ by about 8, close to indistinguishable.',
  xDomain: [0, 1], yDomain: [0, 130],
  series: ['protan', 'deutan', 'tritan'].map((t, i) => ({ name: t === 'protan' ? 'Protanopia' : t === 'deutan' ? 'Deuteranopia' : 'Tritanopia', x: SEV, y: pairSep(t), kind: 'line', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--muted)'][i] })),
  hlines: [{ y: 10, text: 'ΔE 10: a hard pair to tell apart' }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'grey', figure(fig1, 'Figure 1. The grey level the Figure checker’s greyscale conversion gives each step of the rainbow (jet) colour map, against a monotone control ramp we wrote ourselves. Rainbow lightness turns twice, so one grey can stand for two very different values.'));
md = inject(md, 'sep', figure(fig2, 'Figure 2. Colour difference between a level and the level a tenth further along the rainbow map, for normal vision and for the three dichromacies the Figure checker simulates. Computed from the tool’s own simulation matrices.'));
md = inject(md, 'pair', figure(fig3, 'Figure 3. A standard plotting red and a standard plotting green, pushed through the Figure checker’s simulation at every strength from 0 to 1. Deuteranopia closes the gap almost completely; tritanopia barely touches it.'));
fs.writeFileSync(ART, md);

// ---- the numbers quoted in the article ----
const rep = {
  jetGrey: { start: gJet[0], end: gJet[N - 1], peak: Math.max(...gJet), peakAt: xs[gJet.indexOf(Math.max(...gJet))], turns: turns(gJet), samePairs, pairs: (N * (N - 1)) / 2, widest },
  heatGrey: { start: gHeat[0], end: gHeat[N - 1], turns: turns(gHeat) },
  path: Object.fromEntries(VIEWS.map((t) => [t ?? 'normal', +pathLen(jet, t).toFixed(1)])),
  pathHeat: Object.fromEntries(VIEWS.map((t) => [t ?? 'normal', +pathLen(heat, t).toFixed(1)])),
  minFar: Object.fromEntries(VIEWS.map((t) => { const r = minFar(jet, t); return [t ?? 'normal', { dE: +r.m.toFixed(2), at: r.at }]; })),
  minFarHeat: Object.fromEntries(VIEWS.map((t) => { const r = minFar(heat, t); return [t ?? 'normal', { dE: +r.m.toFixed(2), at: r.at }]; })),
  pair: Object.fromEntries(['protan', 'deutan', 'tritan'].map((t) => [t, { dE: +dE(lab(simulate(hexPx(RED), t, 1)), lab(simulate(hexPx(GREEN), t, 1))).toFixed(2), red: toHex(simulate(hexPx(RED), t, 1)), green: toHex(simulate(hexPx(GREEN), t, 1)) }])),
  pairNormal: +dE(lab(hexPx(RED)), lab(hexPx(GREEN))).toFixed(2),
};
// Whole numbers of papers behind each printed percentage (the survey arithmetic).
const counts = (n, p) => { const o = []; for (let k = 0; k <= n; k++) if (Math.round((100 * k) / n) === p) o.push(k); return [o[0], o[o.length - 1]]; };
rep.counts = { 'rainbow 34% of 1841': counts(1841, 34), 'red-green 21% of 1841': counts(1841, 21), 'issues 55% of 1841': counts(1841, 55), 'ESD 2015 33% of 46': counts(46, 33), 'ESD 2020 10% of 69': counts(69, 10), 'HESS 44% of 797': counts(797, 44) };
console.log(JSON.stringify(rep, null, 1));
