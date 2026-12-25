// Figures for src/blog/discoveries/platonic-solids-folded-volume-isoperimetric-quotient.md, made with the
// maths of the Polyhedron viewer (src/lib/sci/polyhedra.ts: build, measure, faceCounts).
// Run: node scripts/blog-figures/platonic-solids-folded-volume-isoperimetric-quotient.mjs
import fs from 'node:fs';
import { SOLIDS, build, measure } from '../../src/lib/sci/polyhedra.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/platonic-solids-folded-volume-isoperimetric-quotient.md', import.meta.url);

/** Isoperimetric quotient: 36 pi V^2 / A^3, exactly 1 for a sphere and scale-free. */
const iq = (m) => (36 * Math.PI * m.volume ** 2) / m.area ** 3;

// Everything the paper prints for the five Platonic solids (sources: in the article's frontmatter).
const PAPER = {
  tetrahedron: { iq0: 0.302299894039, iqOpt: 0.633019289732, vol: 1.447069782261, change: 109.40109547, abstractPct: 44.70 },
  cube: { iq0: 0.523598775598, iqOpt: 0.819720506688, vol: 1.251219743737, change: 56.55508471, abstractPct: 25.12 },
  octahedron: { iq0: 0.604599788078, iqOpt: 0.783861255929, vol: 1.138637818266, change: 29.64960812, abstractPct: 13.86 },
  dodecahedron: { iq0: 0.754697399337, iqOpt: 0.923452820707, vol: 1.106167589015, change: 22.36067350, abstractPct: 10.61 },
  icosahedron: { iq0: 0.828797719252, iqOpt: 0.902664479403, vol: 1.043611612229, change: 8.91251972, abstractPct: 4.36 },
};
const NAMES = { tetrahedron: 'Tetrahedron', cube: 'Cube', octahedron: 'Octahedron', dodecahedron: 'Dodecahedron', icosahedron: 'Icosahedron' };

// ---------------------------------------------------------------- work

const all = SOLIDS.map((s) => { const p = build(s.id), m = measure(p); return { id: s.id, name: s.name, family: s.family, F: p.f.length, iq: iq(m), rr: m.midradius / m.circumradius }; });
const byId = Object.fromEntries(all.map((r) => [r.id, r]));

const out = ['solid, faces, tool IQ, printed IQ, relative difference'];
for (const k of Object.keys(PAPER)) {
  const r = byId[k];
  out.push(`${k}, ${r.F}, ${r.iq.toFixed(12)}, ${PAPER[k].iq0.toFixed(12)}, ${(Math.abs(r.iq - PAPER[k].iq0) / PAPER[k].iq0).toExponential(2)}`);
}
const s3 = Math.sqrt(3), s5 = Math.sqrt(5);
out.push(`closed forms: pi/(6 sqrt 3) = ${(Math.PI / (6 * s3)).toFixed(12)}, pi/6 = ${(Math.PI / 6).toFixed(12)}, pi/(3 sqrt 3) = ${(Math.PI / (3 * s3)).toFixed(12)}`);
out.push(`dodecahedron closed form ${(36 * Math.PI * ((15 + 7 * s5) / 4) ** 2 / (3 * Math.sqrt(25 + 10 * s5)) ** 3).toFixed(12)}, icosahedron ${(36 * Math.PI * (5 * (3 + s5) / 12) ** 2 / (5 * s3) ** 3).toFixed(12)}`);
out.push(`IQ(octahedron) / IQ(tetrahedron) = ${(byId.octahedron.iq / byId.tetrahedron.iq).toFixed(14)}`);

out.push('\narea preservation: IQ_opt / IQ_0 against the square of the volume ratio, and the printed per cent change');
for (const k of Object.keys(PAPER)) {
  const p = PAPER[k], ratio = p.iqOpt / p.iq0;
  out.push(`${k}: ratio ${ratio.toFixed(10)}, V^2 ${(p.vol ** 2).toFixed(10)}, relative difference ${(Math.abs(ratio - p.vol ** 2) / p.vol ** 2).toExponential(2)}, printed change ${p.change} against ${((ratio - 1) * 100).toFixed(8)}`);
}
out.push('\nvolume gain from Table 2, against the abstract, and the ceiling IQ_0^(-1/2)');
for (const k of Object.keys(PAPER)) {
  const p = PAPER[k], gain = 100 * (p.vol - 1), ceil = 100 * (byId[k].iq ** -0.5 - 1);
  out.push(`${k}: ${gain.toFixed(6)} %, abstract ${p.abstractPct} %, ceiling ${ceil.toFixed(3)} %, fraction of the ceiling ${(100 * gain / ceil).toFixed(1)} %`);
}
out.push('\nall 18 solids by isoperimetric quotient');
for (const r of [...all].sort((a, b) => a.iq - b.iq)) out.push(`${r.id}, ${r.family}, ${r.F} faces, IQ ${r.iq.toFixed(6)}, midradius/circumradius ${r.rr.toFixed(6)}`);
const byIq = [...all].sort((a, b) => a.iq - b.iq).map((r) => r.id), byRr = [...all].sort((a, b) => a.rr - b.rr).map((r) => r.id);
let disc = 0;
for (let i = 0; i < byIq.length; i++) for (let j = i + 1; j < byIq.length; j++) if (byRr.indexOf(byIq[i]) > byRr.indexOf(byIq[j])) disc++;
out.push(`discordant pairs between the two orderings: ${disc} of ${(all.length * (all.length - 1)) / 2}`);
console.log(out.join('\n'));

// ---------------------------------------------------------------- figures

let md = fs.readFileSync(ART, 'utf8');

const plat = all.filter((r) => r.family === 'Platonic'), arch = all.filter((r) => r.family === 'Archimedean');
const fig1 = chart({
  title: 'Roundness against face count, all 18 solids',
  xLabel: 'Number of faces (log scale)', yLabel: 'Isoperimetric quotient (sphere = 1)',
  desc: 'The isoperimetric quotient of the five Platonic and thirteen Archimedean solids against their face counts, with the five folded Platonic solids from the paper shown above their parents.',
  xDomain: [Math.log10(3.4), Math.log10(110)], xTicks: [4, 8, 16, 32, 64].map(Math.log10), xFmt: (v) => String(Math.round(10 ** v)),
  yDomain: [0.25, 1.03], hlines: [{ y: 1, text: 'sphere' }],
  series: [
    { name: 'Platonic', x: plat.map((r) => Math.log10(r.F)), y: plat.map((r) => r.iq), kind: 'dots', size: 4.5 },
    { name: 'Archimedean', x: arch.map((r) => Math.log10(r.F)), y: arch.map((r) => r.iq), kind: 'dots', size: 3.2 },
    { name: 'Folded Platonic (paper)', x: Object.keys(PAPER).map((k) => Math.log10(byId[k].F)), y: Object.keys(PAPER).map((k) => PAPER[k].iqOpt), kind: 'dots', size: 4.5 },
  ],
});
md = inject(md, 'faces', figure(fig1, 'Figure 1. How round each solid is, measured by 36πV²/A³, which is 1 only for a sphere. Volumes and areas come from the Polyhedron viewer’s own vertex coordinates. The upper points are the five folded Platonic solids the paper reports: folding moves each one a long way up, and the tetrahedron — the least round solid there is — gains the most.'));

const fig2 = chart({
  title: 'Two measures of roundness disagree',
  xLabel: 'Midradius ÷ circumradius', yLabel: 'Isoperimetric quotient',
  desc: 'The isoperimetric quotient against the ratio of midradius to circumradius for all eighteen solids. The two measures of roundness do not put the solids in the same order.',
  series: [
    { name: 'Platonic', x: plat.map((r) => r.rr), y: plat.map((r) => r.iq), kind: 'dots', size: 4.5 },
    { name: 'Archimedean', x: arch.map((r) => r.rr), y: arch.map((r) => r.iq), kind: 'dots', size: 3.2 },
  ],
});
md = inject(md, 'two', figure(fig2, 'Figure 3. "Roundest" depends on what you measure. Against the ratio of midradius to circumradius, 41 of the 153 pairs of solids swap order compared with the isoperimetric quotient. The octahedron is the clearest case: it is fourth-roundest by quotient and the second-least round by radius ratio.'));

const rs = Array.from({ length: 73 }, (_, i) => 1 + (i * 0.9) / 72);
const fig3 = chart({
  title: 'Folding without stretching: where it must stop',
  xLabel: 'Volume ÷ starting volume', yLabel: 'Isoperimetric quotient',
  desc: 'For an area-preserving fold the isoperimetric quotient rises as the square of the volume ratio, so each solid meets the sphere limit of 1 at a definite volume ratio, which is its ceiling.',
  xDomain: [1, 1.9], yDomain: [0.25, 1.08], hlines: [{ y: 1, text: 'sphere limit: no fold can pass this' }],
  series: [
    ...Object.keys(PAPER).map((k) => ({ name: NAMES[k], x: rs, y: rs.map((r) => Math.min(byId[k].iq * r * r, 1.07)), kind: 'line' })),
    { name: 'Paper’s folds', x: Object.keys(PAPER).map((k) => PAPER[k].vol), y: Object.keys(PAPER).map((k) => PAPER[k].iqOpt), kind: 'dots', size: 4.5, colour: 'var(--ink)' },
  ],
});
md = inject(md, 'ceiling', figure(fig3, 'Figure 2. An inextensional fold keeps the surface area, so the quotient goes as the square of the volume ratio: each line is IQ₀ r² for one solid, computed from the Polyhedron viewer’s own measurements. Where a line reaches 1 the isoperimetric inequality forbids going further, which puts a hard ceiling on the volume gain — 81.9 % for the tetrahedron, 9.9 % for the icosahedron. The dots are the paper’s five results.'));

fs.writeFileSync(ART, md);
console.log('\nwritten:', ART.pathname);
