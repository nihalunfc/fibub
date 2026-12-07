// Figures for src/blog/discoveries/federal-highway-capacity-critical-speed-implies-13-metre-spacing.md,
// made with the maths of the Traffic flow fundamentals calculator (src/lib/sci/traffic.ts).
// Run: node scripts/blog-figures/federal-highway-capacity-critical-speed-implies-13-metre-spacing.mjs
import fs from 'node:fs';
import { makeModel, densitiesForFlow } from '../../src/lib/sci/traffic.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/federal-highway-capacity-critical-speed-implies-13-metre-spacing.md', import.meta.url);

// The paper's only numbers: Sanik, Prasetijo and Azmi (2017), MATEC Web Conf. 103, 08009 (CC BY 4.0).
// Maximum flow and critical speed for each route; nothing else is printed.
const ROUTES = [
  { id: 'A550', qm: 4200, vm: 55 },
  { id: 'A551', qm: 5320, vm: 60 },
];
// Each model's capacity formula inverted, so the parameters are forced by the pair, not fitted.
const build = (qm, vm) => {
  const km = qm / vm; // density at capacity: the same in all three models, because q_m = v_m * k_m
  return {
    km,
    spacing: 1000 / km,
    headway: 3600 / qm,
    greenshields: makeModel('greenshields', 2 * vm, 2 * km),
    greenberg: makeModel('greenberg', vm, Math.E * km),
    underwood: makeModel('underwood', Math.E * vm, km),
  };
};
const R = ROUTES.map((r) => ({ ...r, ...build(r.qm, r.vm) }));

// Figure 1: flow against density for the three models built from route A550's pair.
const a = R[0];
const kGrid = (kMax, n = 220) => Array.from({ length: n + 1 }, (_, i) => (i * kMax) / n);
const kk = kGrid(240);
const fig1 = chart({
  title: `Route ${a.id}: the three models through one capacity point`,
  xLabel: 'Density k (veh/km per lane)', yLabel: 'Flow q (veh/h per lane)',
  series: [
    { name: 'Greenshields', kind: 'line', x: kk, y: kk.map((k) => a.greenshields.q(k)) },
    { name: 'Greenberg', kind: 'line', x: kk, y: kk.map((k) => a.greenberg.q(k)) },
    { name: 'Underwood', kind: 'line', x: kk, y: kk.map((k) => a.underwood.q(k)) },
    { name: '', noLegend: true, kind: 'dots', x: [a.km], y: [a.qm], size: 4.5, colour: 'var(--ink)' },
  ],
  xDomain: [0, 240], yDomain: [0, 5000],
  vlines: [
    { x: +a.km.toFixed(2), text: `k at capacity ${a.km.toFixed(1)}` },
    { x: +a.greenshields.kj.toFixed(2), text: `k_j ${a.greenshields.kj.toFixed(0)}`, dy: 16 },
    { x: +a.greenberg.kj.toFixed(2), text: `k_j ${a.greenberg.kj.toFixed(0)}`, dy: 32 },
  ],
  hlines: [{ y: a.qm, text: `${a.qm} veh/h` }],
  desc: `Flow against density for the Greenshields, Greenberg and Underwood models forced through a capacity of ${a.qm} vehicles an hour at ${a.vm} km per hour. All three peak at ${a.km.toFixed(1)} vehicles per kilometre but reach zero speed at different jam densities.`,
  height: 300,
});

// Figure 2: speed against flow on the axes the paper draws its own Figure 4 on (0-6000, 0-140).
const qGrid = Array.from({ length: 241 }, (_, i) => (i * 6000) / 240);
const branch = (m, congested) => qGrid.map((q) => { const d = densitiesForFlow(m, q); return d.length ? m.v(d[congested ? 1 : 0]) : NaN; });
const fig2 = chart({
  title: `Route ${a.id} on the paper's own speed-flow axes`,
  xLabel: 'Flow q (veh/h per lane)', yLabel: 'Speed v (km/h)',
  series: [
    { name: 'Greenshields', kind: 'line', x: qGrid, y: branch(a.greenshields, false) },
    { name: '', noLegend: true, kind: 'line', x: qGrid, y: branch(a.greenshields, true), colour: 'var(--c-blog)', dash: '4 3' },
    { name: 'Underwood', kind: 'line', x: qGrid, y: branch(a.underwood, false) },
    { name: '', noLegend: true, kind: 'line', x: qGrid, y: branch(a.underwood, true), colour: 'var(--c-tools)', dash: '4 3' },
  ],
  xDomain: [0, 6000], yDomain: [0, 140],
  hlines: [
    { y: 140, text: 'top of the paper’s speed axis' },
    { y: a.vm, text: `critical speed ${a.vm}` },
  ],
  desc: `Speed against flow for the same two models on the paper's own axes, 0 to 6000 vehicles an hour and 0 to 140 km per hour. The Greenshields free-flow speed of ${a.greenshields.vf.toFixed(0)} km per hour fits inside the axis; the Underwood free-flow speed of ${a.underwood.vf.toFixed(1)} km per hour does not.`,
  height: 300,
});

// Figure 3: spacing at capacity and jam spacing against how many lanes the quoted flow is read as covering.
const LANES = [1, 1.5, 2, 2.5, 3];
const perLane = (r, n) => build(r.qm / n, r.vm);
const fig3 = chart({
  title: 'Spacing implied by the same pair, read as 1 to 3 lanes',
  xLabel: 'Lanes the quoted flow is read as covering', yLabel: 'Spacing (m per vehicle)',
  series: [
    { name: 'A550, at capacity', kind: 'line', x: LANES, y: LANES.map((n) => perLane(R[0], n).spacing) },
    { name: 'A550, in a jam', kind: 'line', x: LANES, y: LANES.map((n) => 1000 / perLane(R[0], n).greenshields.kj), dash: '5 3', colour: 'var(--c-blog)' },
    { name: 'A551, at capacity', kind: 'line', x: LANES, y: LANES.map((n) => perLane(R[1], n).spacing) },
    { name: 'A551, in a jam', kind: 'line', x: LANES, y: LANES.map((n) => 1000 / perLane(R[1], n).greenshields.kj), dash: '5 3', colour: 'var(--c-tools)' },
  ],
  xDomain: [1, 3], yDomain: [0, 42], xTicks: [1, 1.5, 2, 2.5, 3],
  hlines: [{ y: 4.6, text: 'length of a 4.6 m saloon' }],
  desc: 'Spacing at capacity and in a stopped queue for both routes, against the number of lanes the published flow is read as covering. At one lane the jam spacings are shorter than a car; at three lanes they are longer than a stopped queue would be.',
  height: 300,
});

const out = R.map((r) => ({
  id: r.id, qm: r.qm, vm: r.vm,
  km: +r.km.toFixed(4), spacing: +r.spacing.toFixed(3), headway: +r.headway.toFixed(4),
  gs: { vf: +r.greenshields.vf.toFixed(3), kj: +r.greenshields.kj.toFixed(3), jamSpacing: +(1000 / r.greenshields.kj).toFixed(3) },
  gb: { kj: +r.greenberg.kj.toFixed(3), jamSpacing: +(1000 / r.greenberg.kj).toFixed(3) },
  uw: { vf: +r.underwood.vf.toFixed(3) },
  twoLane: (() => { const t = perLane(r, 2); return { qm: r.qm / 2, km: +t.km.toFixed(3), spacing: +t.spacing.toFixed(2), headway: +t.headway.toFixed(3), jamSpacing: +(1000 / t.greenshields.kj).toFixed(2) }; })(),
  threeLane: (() => { const t = perLane(r, 3); return { spacing: +t.spacing.toFixed(2), jamSpacing: +(1000 / t.greenshields.kj).toFixed(2) }; })(),
}));
console.log(JSON.stringify(out, null, 1));
console.log('capacity ratio', +(R[1].qm / R[0].qm).toFixed(4), 'critical speed ratio', +(R[1].vm / R[0].vm).toFixed(4),
  'jam density ratio', +(R[1].greenshields.kj / R[0].greenshields.kj).toFixed(4));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'models', figure(fig1, `Figure 1. Flow against density for the three models the Traffic flow calculator fits, each forced through route A550's published pair (4,200 veh/h at 55 km/h). They share the density at capacity, ${R[0].km.toFixed(1)} veh/km, because q_m = v_m·k_m in all three, but they disagree about the jam density: ${R[0].greenshields.kj.toFixed(0)} veh/km for Greenshields, ${R[0].greenberg.kj.toFixed(0)} for Greenberg and none at all for Underwood.`));
  md = inject(md, 'speedflow', figure(fig2, `Figure 2. The same two models as speed against flow, drawn on the axes the paper uses for its own Figure 4. Solid lines are the uncongested branch, dashed the congested one. Greenshields reaches ${R[0].greenshields.vf.toFixed(0)} km/h at zero flow; Underwood reaches ${R[0].underwood.vf.toFixed(1)} km/h, above the top of the paper's speed axis.`));
  md = inject(md, 'lanes', figure(fig3, 'Figure 3. How the implied spacings move if the published flow is read as covering more than one lane. Solid lines are the spacing at capacity, dashed lines the spacing in a stopped queue under Greenshields. The dashed horizontal line is the length of a 4.6 m saloon, which is our own round figure for scale.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
