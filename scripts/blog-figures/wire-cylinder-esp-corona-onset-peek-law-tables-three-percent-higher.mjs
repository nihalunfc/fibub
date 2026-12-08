// Figures for src/blog/discoveries/wire-cylinder-esp-corona-onset-peek-law-tables-three-percent-higher.md
// Made with the maths of the 2D electrostatics solver (src/lib/sci/ph-laplace.ts: rasterize, solve, charges, probe),
// plus the closed-form coaxial field and Peek's law (both written out here and named in the article).
// Run: node scripts/blog-figures/wire-cylinder-esp-corona-onset-peek-law-tables-three-percent-higher.mjs
import fs from 'node:fs';
import { rasterize, solve, charges, probe } from '../../src/lib/sci/ph-laplace.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/wire-cylinder-esp-corona-onset-peek-law-tables-three-percent-higher.md', import.meta.url);
const EPS0 = 8.8541878128e-12;

// ---- Inputs from the paper: El-Mohandes, Abdel-Salam and El-deen (2016), MATEC Web of Conferences 55: 05002,
// doi:10.1051/matecconf/20165505002 (CC BY 4.0). Onset voltages in kV; radii in cm.
const FIG1 = { rw: 0.1, R: 15, V: 30.659 };                                   // Figure 1 caption of the paper
const T1 = [[0.08, 15, 28.05942], [0.1, 15, 31.57891], [0.12, 15, 35.21861]]; // their Table 1 (wire radius varies)
const T2 = [[0.1, 10, 28.74174], [0.1, 15, 31.57891], [0.1, 20, 34.36458]];   // their Table 2 (cylinder radius varies)

// ---- Closed-form coaxial line (textbook): C' per metre, surface field, field at a radius.
const Cline = (rw, R) => (2 * Math.PI * EPS0) / Math.log(R / rw);   // F/m, radii in the same unit
const Ecoax = (VkV, rw, R, x) => VkV / (x * Math.log(R / rw));      // kV/cm with radii in cm, x in cm
// Peek's law for a wire in air at reference density (31 kV/cm, 0.308; r in cm): the peak onset surface field.
const peekE = (rcm, delta = 1) => 31 * delta * (1 + 0.308 / Math.sqrt(delta * rcm));
const peekV = (rcm, Rcm) => peekE(rcm) * rcm * Math.log(Rcm / rcm);

// The onset surface field each printed onset voltage implies, and its ratio to Peek.
const implied = (V, rw, R) => Ecoax(V, rw, R, rw);
const base0 = implied(FIG1.V, FIG1.rw, FIG1.R);            // the paper's own Peek value at rw = 1 mm
const rows1 = T1.map(([r, R, V]) => ({ r, R, V, E: implied(V, r, R), peek: peekE(r), vp: peekV(r, R), ratio: implied(V, r, R) / (base0 * peekE(r) / peekE(0.1)) }));
const rows2 = T2.map(([r, R, V]) => ({ r, R, V, E: implied(V, r, R), peek: peekE(r), vp: peekV(r, R), ratio: implied(V, r, R) / base0 }));

// ---- The solver, on a geometry it can resolve: the same shape scaled up five times (rw 5 mm, R 75 mm),
// which is what a reader can run on the tool page (box 16 cm, grid 161 x 161).
const coax = (rwM, RM, n, LM, V = 1000) => {
  const g = rasterize([{ kind: 'ring', x: 0, y: 0, r: RM, v: 0 }, { kind: 'circle', x: 0, y: 0, r: rwM, v: V }], n, LM);
  const s = solve(g, 'ground', 1e-9, 200000);
  const C = (charges(s.V, g, 'ground', 1).byVolt.get(V) ?? 0) / V;
  return { g, V: s.V, C, Cex: Cline(RM, rwM) && Cline(rwM, RM), h: g.h, iters: s.iters };
};
const S = coax(0.005, 0.075, 161, 0.16);
const xs = [];
for (let k = 8; k <= 72; k += 2) xs.push(k / 1000);            // 0.8 cm to 7.2 cm, in metres
const solved = xs.map((x) => { const p = probe(S.V, S.g, x, 0); return Math.hypot(p.ex, p.ey) / 1000; }); // kV/m
const exact = xs.map((x) => 1000 / (x * Math.log(15)) / 1000);
const CONV = [81, 121, 161].map((n) => { const r = coax(0.005, 0.075, n, 0.16); return { n, h: r.h, C: r.C, err: (r.C / r.Cex - 1) * 100 }; });

// ---- The field profile near the wire for three cylinder radii at the SAME surface field, from the solver
// (scaled by five again: rw 5 mm, R 50/75/100 mm), normalised by the field at the wire surface.
// All three on the SAME 0.5 mm grid (box 22 cm, 441 x 441) so the discretisation is identical, each curve
// divided by its own field at 1.5 wire radii. Distances are given back in mm of the paper's 1 mm wire.
const PROF = [[0.05, 10], [0.075, 15], [0.1, 20]].map(([RM, Rcm]) => {
  const r = coax(0.005, RM, 441, 0.22);
  const f = (x) => { const p = probe(r.V, r.g, x, 0); return Math.hypot(p.ex, p.ey); };
  const ref = f(0.0075), xx = [], yy = [];
  for (let k = 7.5; k <= 40; k += 0.5) { xx.push(k / 5); yy.push(f(k / 1000) / ref); }
  return { Rcm, xx, yy, C: r.C, err: (r.C / r.Cex - 1) * 100 };
});
// Where the ionisation zone ends: the radius at which the field has fallen to 26 kV/cm, for a 63.0 kV/cm surface.
const zoneEnd = (0.1 * base0 * 1.03) / 26 * 10;                // mm from the axis

// ---------------- charts ----------------
const rr = []; for (let k = 60; k <= 160; k++) rr.push(k / 1000);   // 0.06 to 0.16 cm
const figOnset = chart({
  title: 'Onset surface field each printed voltage implies', xLabel: 'Wire radius (mm)', yLabel: 'Onset surface field (kV/cm)',
  series: [
    { name: "Peek's law", kind: 'line', x: rr.map((r) => r * 10), y: rr.map((r) => +peekE(r).toFixed(3)), colour: 'var(--ink)' },
    { name: 'Table 1 (R = 15 cm)', kind: 'dots', x: rows1.map((o) => o.r * 10), y: rows1.map((o) => +o.E.toFixed(3)), size: 4 },
    { name: 'Table 2 (R = 10, 15, 20 cm)', kind: 'dots', x: rows2.map(() => 1), y: rows2.map((o) => +o.E.toFixed(3)), size: 4, colour: 'var(--c-tools)' },
  ],
  xDomain: [0.6, 1.6], yDomain: [55, 70],
  vlines: [{ x: 1, text: 'R = 10 / 15 / 20 cm', dy: 0 }],
  desc: `The corona onset surface field implied by each onset voltage in the paper, against wire radius, with Peek's law as a line. The three Table 2 points all sit at a 1 mm wire but spread from ${rows2[0].E.toFixed(1)} to ${rows2[2].E.toFixed(1)} kV/cm.`,
  height: 300,
});

const figField = chart({
  title: 'Coaxial field: solver against the closed form', xLabel: 'Distance from the axis (cm)', yLabel: 'Field strength (kV/m)',
  series: [
    { name: 'Closed form V / (x ln(R/r))', kind: 'line', x: xs.map((x) => x * 100), y: exact.map((v) => +v.toFixed(3)), colour: 'var(--ink)' },
    { name: 'Solver, 161 x 161 grid', kind: 'dots', x: xs.map((x) => x * 100), y: solved.map((v) => +v.toFixed(3)), size: 3 },
  ],
  xDomain: [0.5, 7.5],
  desc: `The radial field of a 5 mm wire in a 75 mm cylinder at 1000 V, from the grid solver and from the closed form. They agree within about 1.5 per cent away from the staircased wire surface.`,
  height: 280,
});

const figZone = chart({
  title: 'At one surface field the near-wire profile is the same', xLabel: 'Distance from the wire axis (mm)', yLabel: "Field ÷ field at 1.5 wire radii",
  series: PROF.map((p, i) => ({ name: `R = ${p.Rcm} cm`, kind: 'line', x: p.xx, y: p.yy.map((v) => +v.toFixed(4)), colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i], dash: i === 1 ? '5 4' : i === 2 ? '2 3' : undefined })),
  xDomain: [1.4, 8], yDomain: [0, 1.05],
  vlines: [{ x: +zoneEnd.toFixed(2), text: 'ionisation ends', dy: 0 }],
  desc: `The field close to the wire, divided by the field at the wire surface, for cylinders of 10, 15 and 20 cm radius. The three curves lie on top of each other out to several wire radii, well past the edge of the ionisation zone.`,
  height: 280,
});

// ---------------- numbers for the article ----------------
const out = {
  peekFig1: +peekV(FIG1.rw, FIG1.R).toFixed(4), paperFig1: FIG1.V, ratioFig1: +(FIG1.V / peekV(FIG1.rw, FIG1.R)).toFixed(6),
  base0: +base0.toFixed(5), peekE01: +peekE(0.1).toFixed(5),
  t1: rows1.map((o) => ({ r: o.r, E: +o.E.toFixed(3), peek: +o.peek.toFixed(3), vp: +o.vp.toFixed(4), ratio: +o.ratio.toFixed(6) })),
  t2: rows2.map((o) => ({ R: o.R, E: +o.E.toFixed(3), vp: +o.vp.toFixed(4), ratio: +o.ratio.toFixed(6) })),
  spread: +((rows2[2].E / rows2[0].E - 1) * 100).toFixed(2),
  Cpaper: [10, 15, 20].map((R) => +(Cline(0.1, R) * 1e12).toFixed(4)),
  solver: { C: +(S.C * 1e12).toFixed(4), Cex: +(S.Cex * 1e12).toFixed(4), err: +((S.C / S.Cex - 1) * 100).toFixed(2), iters: S.iters },
  conv: CONV.map((c) => ({ n: c.n, hmm: +(c.h * 1000).toFixed(3), C: +(c.C * 1e12).toFixed(4), err: +c.err.toFixed(2) })),
  probe25: (() => { const p = probe(S.V, S.g, 0.025, 0); return { v: +p.v.toFixed(2), e: +(Math.hypot(p.ex, p.ey) / 1000).toFixed(3), vex: +(1000 * Math.log(0.075 / 0.025) / Math.log(15)).toFixed(2), eex: +(1000 / (0.025 * Math.log(15)) / 1000).toFixed(3) }; })(),
  zoneEnd: +zoneEnd.toFixed(3),
  profErr: PROF.map((p) => +p.err.toFixed(2)),
  profMaxSpread: (() => { let m = 0; for (let k = 0; k < PROF[0].xx.length; k++) { const v = [PROF[0].yy[k], PROF[1].yy[k], PROF[2].yy[k]]; m = Math.max(m, Math.max(...v) / Math.min(...v) - 1); } return +(m * 100).toFixed(3); })(),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'onset', figure(figOnset, `Figure 1. The corona onset surface field implied by each onset voltage the paper prints, worked out as V / (r ln(R/r)). The line is Peek's law for a wire in air at reference density. The three blue points are all for a 1 mm wire, with cylinder radii of 10, 15 and 20 cm.`));
  md = inject(md, 'field', figure(figField, `Figure 2. The radial field of a 5 mm wire inside a 75 mm cylinder at 1000 V: the closed form as a line, the 2D electrostatics solver's grid answer as dots (box 16 cm, 161 x 161 nodes).`));
  md = inject(md, 'zone', figure(figZone, `Figure 3. The solver's field close to the wire, divided by the field at the wire surface, for three cylinder radii. The curves coincide: at a fixed surface field the near-wire profile does not know how far away the cylinder is. The dashed line marks where the field has fallen to 26 kV/cm, the usual outer edge of the ionisation zone.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [figOnset, figField, figZone].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
