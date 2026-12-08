// Figures for src/blog/discoveries/tube-well-resistivity-wenner-and-pole-dipole-models-differ-eightfold.md, made with
// the maths of the VES inversion tool (src/lib/sci/ves.ts: the layered-earth forward model and the damped
// least-squares inversion).
// Run: node scripts/blog-figures/tube-well-resistivity-wenner-and-pole-dipole-models-differ-eightfold.mjs
import fs from 'node:fs';
import { wenner, invert, startModel } from '../../src/lib/sci/ves.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/tube-well-resistivity-wenner-and-pole-dipole-models-differ-eightfold.md', import.meta.url);

// Inputs from the paper: Zainal Abidin et al. (2017), MATEC Web of Conferences 103: 07002 (CC BY 4.0).
// Table 1 and Table 2 are the "ERV data series at tube well position" for the Wenner and the pole-dipole array:
// resistivity (ohm.m) against depth (m), 15 and 18 rows, read off the inverted 2-D section at the same place.
// Survey: 61 electrodes at 3.0 m, so a 180 m spread of electrodes inside a 240 m line.
const WEN = [[0.75, 6.285], [2.25, 6.285], [3.825, 6.466], [5.557, 8.309], [7.463, 9.103], [9.56, 10.077],
  [11.866, 14.115], [14.402, 28.958], [17.192, 56.416], [20.261, 87.305], [23.638, 108.04], [27.351, 117.92],
  [31.437, 121.72], [40.873, 124.58], [46.311, 309.84]];
const PD = [[0.75, 63.354], [2.25, 38.039], [3.825, 32.758], [5.557, 31.728], [7.463, 6.683], [9.56, 1.838],
  [11.866, 1.838], [14.402, 19.362], [17.192, 108.73], [20.261, 187.8], [23.638, 204.11], [27.351, 205.47],
  [31.437, 206.34], [35.93, 207.03], [40.873, 207.64], [46.311, 208.16], [58.871, 209.03], [66.108, 209.37]];
const DX = 3, NEL = 61;
const AMAX = Math.floor((DX * (NEL - 1)) / 3); // the longest Wenner spacing the line allows: 60 m
const AS = Array.from({ length: AMAX / DX }, (_, i) => DX * (i + 1)); // 3, 6, ... 60 m

// Two readings of the printed depth column, because the paper does not say which it is.
// OUR ASSUMPTION A ("tops"): each printed depth is the top of a layer that reaches the next printed depth.
// OUR ASSUMPTION B ("middles"): each printed depth is the middle of its layer, so boundaries sit halfway between.
const tops = (T) => ({ rho: T.map((r) => r[1]), h: T.slice(1).map((r, i) => r[0] - (i ? T[i][0] : 0)) });
const middles = (T) => {
  const b = T.slice(0, -1).map((r, i) => (r[0] + T[i + 1][0]) / 2);
  return { rho: T.map((r) => r[1]), h: b.map((v, i) => v - (i ? b[i - 1] : 0)) };
};

const readings = { tops, middles };
const curves = {};
for (const [name, f] of Object.entries(readings)) {
  const w = f(WEN), p = f(PD);
  curves[name] = { w, p, rw: AS.map((a) => wenner(a, w)), rp: AS.map((a) => wenner(a, p)) };
  curves[name].ratio = curves[name].rp.map((v, i) => v / curves[name].rw[i]);
}
const C = curves.tops;

// How many layers the 15-row Wenner column is really worth: invert its own forward curve for 2, 3 and 4 layers.
const data = AS.map((a, i) => ({ s: a, rhoa: C.rw[i] }));
const fits = [2, 3, 4].map((n) => {
  const r = invert('wenner', data, startModel(data, n));
  return { n, rms: r.rms, rho: r.model.rho, h: r.model.h, fitted: r.fitted,
    base: r.model.h.reduce((s, v) => s + v, 0) };
});

// Is the deepest printed block measured? Swap it for the one above it, and for a much larger value.
const swap = (v) => tops(WEN.map((r) => (r[0] === 46.311 ? [r[0], v] : r)));
const alt = { same: swap(124.58), huge: swap(1000) };
const altCurves = Object.fromEntries(Object.entries(alt).map(([k, m]) => [k, AS.map((a) => wenner(a, m))]));
const altWorst = Object.fromEntries(Object.entries(altCurves).map(([k, c]) => [k, Math.max(...c.map((v, i) => Math.abs(v / C.rw[i] - 1)))]));
const altAt = (k, a) => altCurves[k][AS.indexOf(a)] / C.rw[AS.indexOf(a)] - 1;

// Where each column crosses 100 ohm.m, the level the paper reads the tube-well bottom from.
const cross = (T, lvl) => {
  for (let i = 1; i < T.length; i++) if (T[i - 1][1] < lvl && T[i][1] >= lvl) {
    return T[i - 1][0] + ((lvl - T[i - 1][1]) / (T[i][1] - T[i - 1][1])) * (T[i][0] - T[i - 1][0]);
  }
  return NaN;
};

const out = {};

out.profiles = chart({
  title: 'The two printed resistivity-depth columns at the same point',
  xLabel: 'Resistivity (Ω·m)', yLabel: 'Depth (m)', yReverse: true,
  xDomain: [0, 320], yDomain: [0, 70],
  series: [
    { name: 'Table 1, Wenner', x: WEN.map((r) => r[1]), y: WEN.map((r) => r[0]) },
    { name: 'Table 2, pole-dipole', x: PD.map((r) => r[1]), y: PD.map((r) => r[0]), colour: 'var(--c-tools)' },
  ],
  desc: 'The Wenner column rises from 6 to 125 ohm.m by 41 m; the pole-dipole column starts at 63, falls to 1.8 near 10 m and settles near 209.',
  height: 300,
});

out.forward = chart({
  title: 'What a Wenner sounding would read from each model',
  xLabel: 'Wenner electrode spacing a (m)', yLabel: 'Apparent resistivity (Ω·m)',
  series: [
    { name: 'from the Wenner column', x: AS, y: C.rw },
    { name: 'from the pole-dipole column', x: AS, y: C.rp, colour: 'var(--c-tools)' },
  ],
  desc: 'The two models predict apparent resistivities that differ by a factor of eight at 3 m spacing and are 38 per cent apart at 60 m.',
  height: 300,
});

out.layers = chart({
  title: 'Three layers reproduce the 15-row column',
  xLabel: 'Wenner electrode spacing a (m)', yLabel: 'Apparent resistivity (Ω·m)',
  series: [
    { name: 'the 15-row column', x: AS, y: C.rw, kind: 'dots', size: 3 },
    { name: 'best 3-layer model', x: AS, y: fits[1].fitted },
    { name: 'best 2-layer model', x: AS, y: fits[0].fitted, dash: '5 4', colour: 'var(--ink)' },
  ],
  desc: 'A three-layer earth reproduces the forward curve of the fifteen-row column to 0.1 per cent; two layers leave a visible 1.3 per cent misfit.',
  height: 300,
});

{
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'profiles', figure(out.profiles, 'Figure 1. The paper’s two printed resistivity-against-depth columns at the tube well, drawn as profiles. Both come from the same traverse at the same position; one is from a Wenner array, the other from a pole-dipole array.'));
  md = inject(md, 'forward', figure(out.forward, 'Figure 2. Feeding each column to the VES forward model as a layered earth and asking what a Wenner sounding on that ground would read. The gap runs from a factor of eight at the shortest usable spacing to 38 per cent at the longest.'));
  md = inject(md, 'layers', figure(out.layers, 'Figure 3. The forward curve of the fifteen-row Wenner column (dots), with the best three-layer and two-layer models fitted to it by the tool’s damped least-squares inversion.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', Object.entries(out).map(([k, s]) => `${k} ${(s.length / 1024).toFixed(1)} KB`).join(', '));
}

console.log('longest Wenner spacing on a', DX * (NEL - 1), 'm electrode line:', AMAX, 'm');
for (const [name, c] of Object.entries(curves)) {
  console.log('--', name, ': ratio pole-dipole/Wenner at a = 3, 15, 30, 60 m:',
    [3, 15, 30, 60].map((a) => c.ratio[AS.indexOf(a)].toFixed(3)).join(', '),
    '| max', Math.max(...c.ratio).toFixed(3), 'min', Math.min(...c.ratio).toFixed(3));
  console.log('   Wenner model apparent resistivity at 3 and 60 m:', c.rw[0].toFixed(2), c.rw.at(-1).toFixed(2),
    '; pole-dipole model:', c.rp[0].toFixed(2), c.rp.at(-1).toFixed(2));
}
console.log('fits:');
fits.forEach((f) => console.log('  ', f.n, 'layers: misfit', (f.rms * 100).toFixed(3), '% rho',
  f.rho.map((v) => +v.toFixed(2)).join(', '), 'h', f.h.map((v) => +v.toFixed(2)).join(', '), 'base', f.base.toFixed(2), 'm'));
console.log('deepest block: swapping 309.84 for 124.58 moves the curve by at most', (altWorst.same * 100).toFixed(2),
  '% (', (altAt('same', 60) * 100).toFixed(2), '% at 60 m,', (altAt('same', 18) * 100).toFixed(2), '% at 18 m );',
  'for 1000 ohm.m at most', (altWorst.huge * 100).toFixed(2), '%');
console.log('100 ohm.m level: Wenner', cross(WEN, 100).toFixed(2), 'm; pole-dipole', cross(PD, 100).toFixed(2), 'm; difference',
  (cross(WEN, 100) - cross(PD, 100)).toFixed(2), 'm');
console.log('shallowest printed values: Wenner', WEN[0][1], 'vs pole-dipole', PD[0][1], '=> factor', (PD[0][1] / WEN[0][1]).toFixed(2));
console.log('deepest common depth 46.311 m: Wenner', WEN.at(-1)[1], 'vs pole-dipole', PD[15][1], '=> factor', (PD[15][1] / WEN.at(-1)[1]).toFixed(3));
console.log('at 40.873 m: Wenner', WEN[13][1], 'vs pole-dipole', PD[14][1], '=> factor', (PD[14][1] / WEN[13][1]).toFixed(3));
console.log('3-layer model read as a sounding would be typed in: a and rhoa');
console.log('  ' + AS.map((a, i) => `${a} ${C.rw[i].toFixed(2)}`).join('; '));
