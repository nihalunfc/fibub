// Figures for src/blog/discoveries/ten-bar-truss-sizing-shape-optimisation-aluminium-constraints-checked.md, made with the
// maths of the Truss solver (src/lib/sci/eng-frame.ts).
// Run: node scripts/blog-figures/ten-bar-truss-sizing-shape-optimisation-aluminium-constraints-checked.mjs
import fs from 'node:fs';
import { buildModel, analyse } from '../../src/lib/sci/eng-frame.ts';
import { num } from '../../src/lib/sci/num.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ten-bar-truss-sizing-shape-optimisation-aluminium-constraints-checked.md', import.meta.url);

// Paper (Petrovic, Kostic, Marjanovic, Cofaru and Marjanovic 2021, MATEC Web of Conferences 343: 04004,
// doi:10.1051/matecconf/202134304004, CC BY 4.0): aluminium 6063-T5, E = 68947 MPa, 444.82 kN at nodes 2 and 4, limits of
// 0.0508 m displacement and 172.3689 MPa stress, round bars of 100, 200 or 240 mm diameter; node coordinates of the
// optimised layouts for nodes 1 and 3; per-element masses and lengths in its Table 1.
// OUR ASSUMPTION: the classic 10-bar layout (2 bays of 9.144 m, 9.144 m high, nodes 5 and 6 fixed, loads pointing
// down). The 10 element lengths in the paper's Table 1 are reproduced to the printed digit, which is why we trust it.
const L = 9.144, E_GPA = 68.947, LIMIT_U = 0.0508, LIMIT_S = 172.3689, FORCE = 444.82;
const CONN = [[5, 3], [3, 1], [6, 4], [4, 2], [3, 4], [1, 2], [5, 4], [6, 3], [3, 2], [4, 1]];
const NAMES = ['analytical (all 240 mm)', 'sizing only', 'shape', 'sizing and shape'];
const DESIGNS = [
  { n1: [2 * L, L], n3: [L, L], d: Array(10).fill(240), paperMass: 13089.26, paperLen: [9.144, 9.144, 9.144, 9.144, 9.144, 9.144, 12.9316, 12.9316, 12.9316, 12.9316] },
  { n1: [2 * L, L], n3: [L, L], d: [100, 100, 240, 200, 100, 100, 100, 240, 100, 200], paperMass: 5924.595 },
  { n1: [12.384, 5.013], n3: [3.475, 8.003], d: [100, 100, 240, 200, 100, 100, 100, 240, 100, 200], paperMass: 4770.26, paperLen: [3.658, 9.397, 9.144, 9.144, 9.807, 7.745, 12.932, 8.725, 16.837, 5.969] },
  // The paper lists this design's elements in its own order; matching its 10 lengths gives these diameters for our member order.
  { n1: [10.183, 4.508], n3: [7.411, 5.098], d: [200, 100, 240, 240, 100, 100, 100, 200, 100, 100], paperMass: 4736.246 },
];

function build(D, scale = 1, load = FORCE) {
  const P = { 1: D.n1, 2: [2 * L, 0], 3: D.n3, 4: [L, 0], 5: [0, L], 6: [0, 0] };
  const nodes = Object.entries(P).map(([id, [x, y]]) => [id, String(x), String(y)]);
  const members = CONN.map(([a, b], i) => [`m${i + 1}`, String(a), String(b), String(E_GPA), String((Math.PI / 4) * (D.d[i] * scale / 1000) ** 2 * 1e4)]);
  const model = buildModel('truss', nodes, members, [['5', 'pin'], ['6', 'pin']], [['2', '0', String(-load)], ['4', '0', String(-load)]], num);
  const r = analyse(model);
  const len = r.members.map((m) => m.L);
  const area = model.members.map((m) => m.A);
  const stress = r.members.map((m, i) => m.axial / area[i] / 1000); // MPa, tension positive
  const maxU = Math.max(...r.disp.map((d) => Math.max(Math.abs(d.ux), Math.abs(d.uy))));
  const euler = r.members.map((m, i) => { const d = D.d[i] * scale / 1000, I = (Math.PI * d ** 4) / 64; return m.axial < 0 ? -m.axial / ((Math.PI ** 2 * E_GPA * 1e6 * I) / m.L ** 2) : 0; });
  return { r, len, area, stress, maxU, euler, uy2: r.disp.find((d) => d.id === '2').uy, uy1: r.disp.find((d) => d.id === '1').uy };
}
const massAt = (res, rho) => res.len.reduce((s, l, i) => s + l * res.area[i] * rho, 0);

const runs = DESIGNS.map((D) => build(D));
// Density the paper's masses imply, from element 1 of the analytical design (1122.881 kg, 240 mm, 9.144 m).
const rhoImplied = 1122.881 / ((Math.PI / 4) * 0.24 ** 2 * 9.144);
const out = runs.map((res, k) => ({
  name: NAMES[k], paperMass: DESIGNS[k].paperMass, mass2700: +massAt(res, 2700).toFixed(1), massImplied: +massAt(res, rhoImplied).toFixed(1),
  maxU_mm: +(res.maxU * 1000).toFixed(2), uy2_mm: +(res.uy2 * 1000).toFixed(2), uy1_mm: +(res.uy1 * 1000).toFixed(2),
  maxStress: +Math.max(...res.stress.map(Math.abs)).toFixed(1), maxEuler: +Math.max(...res.euler).toFixed(2),
  lenErr: DESIGNS[k].paperLen ? +Math.max(...res.len.map((l, i) => Math.abs(l - DESIGNS[k].paperLen[i]))).toFixed(4) : null,
  totalLen: +res.len.reduce((a, b) => a + b, 0).toFixed(3),
  reactionsY: +res.r.reactions.reduce((s, x) => s + x.ry, 0).toFixed(2),
  forces: res.r.members.map((m) => +m.axial.toFixed(0)),
  stress: res.stress.map((s) => +s.toFixed(1)),
}));
// Scale sweep on the shape design: all diameters multiplied by s.
const scales = Array.from({ length: 51 }, (_, i) => 0.85 + i * 0.006);
const sweep = (k) => scales.map((s) => build(DESIGNS[k], s));
const swShape = sweep(2), swSS = sweep(3);
const critShape = scales.find((s, i) => swShape[i].maxU <= LIMIT_U);
const critSS = scales.find((s, i) => swSS[i].maxU <= LIMIT_U);
const loadSweep = [0.5, 0.75, 1, 1.1, 1.25].map((f) => ({ f, shape: +(build(DESIGNS[2], 1, FORCE * f).maxU * 1000).toFixed(2), ss: +(build(DESIGNS[3], 1, FORCE * f).maxU * 1000).toFixed(2) }));
const extra = { rhoImplied: +rhoImplied.toFixed(1), ratio: +(rhoImplied / 2700).toFixed(4), critShape: +critShape.toFixed(3), critSS: +critSS.toFixed(3), loadSweep };
console.log(JSON.stringify({ out, extra }, null, 1));

// Figure 1: stress per member for the four designs (limit 172.37 MPa).
const idx = Array.from({ length: 10 }, (_, i) => i + 1);
const fig1 = chart({
  title: 'Member stress in the four designs', xLabel: 'Member number (our order: 1 to 10)', yLabel: 'Axial stress (MPa, tension +)',
  series: out.map((o, k) => ({ name: ['all 240 mm', 'sizing', 'shape', 'sizing + shape'][k], kind: 'dots', size: 3 + (3 - k) * 0.6, opacity: 0.85, x: idx, y: o.stress, colour: ['var(--muted)', 'var(--c-tools)', 'var(--c-blog)', 'var(--ink)'][k] })),
  xDomain: [0.5, 10.5], yDomain: [-180, 180], xTicks: idx, yTicks: [-150, -100, -50, 0, 50, 100, 150],
  hlines: [{ y: LIMIT_S, text: 'stress limit 172.4' }, { y: -LIMIT_S, text: '-172.4' }],
  desc: `Every member of every design stays well inside the paper's 172.4 MPa stress limit. The highest stress is ${out[2].maxStress} MPa in the shape design.`,
  height: 290,
});
// Figure 2: biggest displacement against a diameter scale factor, for the two optimised layouts.
const fig2 = chart({
  title: 'Biggest node movement if every bar is scaled', xLabel: 'Scale factor on all bar diameters', yLabel: 'Largest movement (mm)',
  series: [
    { name: 'shape design', kind: 'line', x: scales, y: swShape.map((r) => r.maxU * 1000) },
    { name: 'sizing + shape design', kind: 'line', x: scales, y: swSS.map((r) => r.maxU * 1000) },
  ],
  xDomain: [0.85, 1.15], yDomain: [30, 80], yTicks: [30, 40, 50, 60, 70, 80],
  hlines: [{ y: LIMIT_U * 1000, text: 'limit 50.8 mm' }], vlines: [{ x: 1, text: 'as optimised', left: true }],
  desc: `Scaling every bar diameter by 1.0 leaves the shape design at ${out[2].maxU_mm} mm, level with the 50.8 mm limit; a scale below about ${extra.critShape} breaks the limit. The sizing and shape design needs a scale of ${extra.critSS}.`,
  height: 290,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'stress', figure(fig1, 'Figure 1. Axial stress in each of the ten bars for the four designs, solved with the Truss solver under 444.82 kN at nodes 2 and 4. Every point sits far inside the paper\'s 172.4 MPa stress limit, so stress is not what limits these designs.'));
  md = inject(md, 'scale', figure(fig2, 'Figure 2. How the largest node movement of the two optimised layouts changes if all bar diameters are multiplied by one factor. Both sit at the paper\'s 50.8 mm displacement limit at a factor of 1: the optimiser used up the allowed movement.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
