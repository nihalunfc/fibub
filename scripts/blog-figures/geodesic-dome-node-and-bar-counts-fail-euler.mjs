// Figures for src/blog/discoveries/geodesic-dome-node-and-bar-counts-fail-euler.md
// Built with the maths of the Geodesic domes tool (src/lib/sci/geodesic-domes.ts: build, cut, expected, strutTypes).
// Run: node scripts/blog-figures/geodesic-dome-node-and-bar-counts-fail-euler.mjs
import fs from 'node:fs';
import * as D from '../../src/lib/sci/geodesic-domes.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/geodesic-dome-node-and-bar-counts-fail-euler.md', import.meta.url);

// Printed in Section 4.3 of Bysiec, Jaszczynski and Maleska (2024), Appl. Sci. 14(1): 132, doi:10.3390/app14010132.
const PRINTED = [
  { name: 'Dome 1 (4608-hedron)', V: 1200, E: 3404, F: 2304 },
  { name: 'Dome 2 (4704-hedron)', V: 1205, E: 3500, F: 2352 },
];
const R = 25; // metres, the radius the paper uses

// The tool builds an octahedral class-I sphere and cuts it at the equator (cutZ(0.5) = 0).
const dome = (v) => { const s = D.build('octa', v, 'vertex'); const d = D.cut(s, D.cutZ(0.5)); return { v, V: d.vertIds.length, E: d.edgeIds.length, F: d.faceIds.length, base: d.baseHubs, types: d.types.length, ratio: d.ratio, flat: d.flat, lens: d.types.map((t) => t.factor) }; };
const built = Array.from({ length: D.MAX_V }, (_, i) => dome(i + 1));
// Closed form the built domes confirm: V = 2v^2 + 2v + 1, E = 6v^2 + 2v, F = 4v^2, base ring 4v.
const closed = (v) => ({ v, V: 2 * v * v + 2 * v + 1, E: 6 * v * v + 2 * v, F: 4 * v * v, base: 4 * v });
const agree = built.every((b) => { const c = closed(b.v); return b.V === c.V && b.E === c.E && b.F === c.F && b.base === c.base; });
const atV = (v) => closed(v);
const d24 = atV(24);

// Figure 1: bars per panel. A triangulated dome can never go below 1.5.
const vs = Array.from({ length: 30 }, (_, i) => i + 1).map(closed);
const fig1 = chart({
  title: 'Bars per panel: 1.5 is a floor no dome can cross', xLabel: 'Panels in the dome (log scale)', yLabel: 'Bars per panel',
  series: [
    { name: 'Formula', kind: 'line', x: vs.map((c) => Math.log10(c.F)), y: vs.map((c) => c.E / c.F), colour: 'var(--muted)' },
    { name: 'Tool, v 1-8', kind: 'dots', x: built.map((b) => Math.log10(b.F)), y: built.map((b) => b.E / b.F), size: 3.4 },
    { name: 'Printed', kind: 'dots', x: PRINTED.map((p) => Math.log10(p.F)), y: PRINTED.map((p) => p.E / p.F), size: 4.5, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.4, 3.6], yDomain: [1.4, 2.1], xTicks: [0.5, 1, 1.5, 2, 2.5, 3, 3.5], xFmt: (t) => (Number.isInteger(t) ? String(10 ** t) : ''),
  hlines: [{ y: 1.5, text: 'floor: 3 bars per 2 panels' }],
  vlines: [{ x: Math.log10(d24.F), text: 'frequency 24', left: true, dy: 170 }],
  desc: `Bars divided by panels for octahedral geodesic hemispheres, falling from 2 at frequency 1 towards 1.5. The two published domes sit at ${(PRINTED[0].E / PRINTED[0].F).toFixed(3)} and ${(PRINTED[1].E / PRINTED[1].F).toFixed(3)}, below the floor.`,
  height: 300,
});

// Figure 2: the bar count a triangulated dome needs, for every possible base-ring size.
const rings = Array.from({ length: 199 }, (_, i) => i + 3);
const need = (F) => rings.map((b) => 1.5 * F + b / 2);
const fig2 = chart({
  title: 'Bars needed, for any size of base ring', xLabel: 'Hubs in the base ring', yLabel: 'Bars',
  series: [
    { name: 'Dome 1 needs', kind: 'line', x: rings, y: need(PRINTED[0].F) },
    { name: 'printed', kind: 'line', x: [3, 201], y: [PRINTED[0].E, PRINTED[0].E], dash: '5 4' },
    { name: 'Dome 2 needs', kind: 'line', x: rings, y: need(PRINTED[1].F), colour: 'var(--c-tools)' },
    { name: 'printed', kind: 'line', x: [3, 201], y: [PRINTED[1].E, PRINTED[1].E], dash: '5 4', colour: 'var(--c-tools)' },
  ],
  xDomain: [3, 201], yDomain: [3380, 3660],
  vlines: [{ x: 96, text: '96', left: false, dy: 10 }],
  desc: `The number of bars a triangular dome with the printed number of panels must have, drawn against the size of its base ring. Both printed bar counts lie below every possible value.`,
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'floor', fig1);
md = inject(md, 'needed', fig2);
fs.writeFileSync(ART, md);

console.log('closed form matches the tool for v=1..8:', agree);
for (const b of built) console.log('v', b.v, 'V', b.V, 'E', b.E, 'F', b.F, 'chi', b.V - b.E + b.F, 'base', b.base, 'strut types', b.types, 'longest/shortest', b.ratio.toFixed(5), 'flat', b.flat);
console.log('frequency 24 hemisphere:', JSON.stringify(d24), 'chi', d24.V - d24.E + d24.F);
console.log('full sphere at 24:', JSON.stringify(D.expected('octa', 24)));
for (const p of PRINTED) console.log(p.name, 'chi', p.V - p.E + p.F, 'E/F', (p.E / p.F).toFixed(4), 'E needed if chi=1:', p.V + p.F - 1, 'min E for triangles:', 1.5 * p.F + 1.5, 'base ring implied by V:', 2 * (p.V - 1 - p.F / 2));
console.log('span of a 96-hub ring of radius 25 m:', (2 * R * Math.cos(Math.PI / 96)).toFixed(5));
let lo = null, hi = null; for (let n = 4; n <= 400; n++) { const w = 2 * R * Math.cos(Math.PI / n); if (Math.abs(w - 49.97) < 0.005) { if (lo === null) lo = n; hi = n; } }
console.log('ring sizes whose across-flats width rounds to 49.97 m:', lo, 'to', hi);
console.log('chord factors x 25 m at v=8 (first/last):', (built[7].lens[0] * R).toFixed(4), (built[7].lens.at(-1) * R).toFixed(4));
console.log('fig bytes', fig1.length, fig2.length);
