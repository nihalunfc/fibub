// Figures for src/blog/discoveries/mnf2-altermagnet-dxy-spin-splitting-no-hall-along-c.md, made with the maths of
// the Altermagnet band explorer (src/lib/sci/amband.ts), the Altermagnet checker (src/lib/sci/altermagnet.ts),
// the Anomalous Hall checker (src/lib/sci/ahe.ts) and the Point group finder (src/lib/sci/pointgroup.ts).
// Run: node scripts/blog-figures/mnf2-altermagnet-dxy-spin-splitting-no-hall-along-c.mjs
import fs from 'node:fs';
import { parseCrystal, classify, latticeMatrix } from '../../src/lib/sci/altermagnet.ts';
import { prepare, hall, components, latticeDir, dirName } from '../../src/lib/sci/ahe.ts';
import { findPointGroup, pretty, isChiral } from '../../src/lib/sci/pointgroup.ts';
import { bands, maxSplit, kPath, grid, dos, filling, FORMS } from '../../src/lib/sci/amband.ts';
import { chart, figure, inject, watermark, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mnf2-altermagnet-dxy-spin-splitting-no-hall-along-c.md', import.meta.url);

// Inputs from the paper: Lovesey, S. W. (2026), Altermagnetism and chiral order in a collinear antiferromagnet (MnF2),
// Scientific Reports 16, 14058, doi:10.1038/s41598-026-43686-3 (CC BY 4.0): a = b = 4.8736 Å, c = 3.3000 Å, Mn at
// (0,0,0) and (1/2,1/2,1/2) with moments along c, F on Wyckoff 4f. The 4f parameter u = 0.3050 is OUR assumption
// (the paper gives only the Wyckoff letter); the script checks the verdicts do not depend on it.
const a = 4.8736, c = 3.3, U = 0.305;
const cellOf = (u) => `cell ${a} ${a} ${c} 90 90 90
Mn 0 0 0 up
Mn 1/2 1/2 1/2 down
F ${u} ${u} 0
F ${1 - u} ${1 - u} 0
F ${0.5 + u} ${0.5 - u} 1/2
F ${0.5 - u} ${0.5 + u} 1/2`;
const crystal = parseCrystal(cellOf(U)).crystal;
const cl = classify(crystal);
const pre = prepare(crystal);

const hallRows = [[0, 0, 1], [1, 0, 0], [1, 1, 0], [1, 2, 0]].map((d) => {
  const r = hall(pre, latticeDir(crystal.cell, d));
  return { dir: `[${d.join(' ')}]`, ops: r.ops.length, withT: r.ops.filter((o) => o.T).length, rank: r.rank, along: r.rank ? r.basis.map((b) => dirName(crystal.cell, b)).join(' and ') : 'none', comps: components(r.basis).join('; ') };
});
const r001 = hall(pre, latticeDir(crystal.cell, [0, 0, 1]));
const inversion = r001.ops.find((o) => [0, 1, 2].every((i) => [0, 1, 2].every((j) => Math.abs(o.R[i][j] - (i === j ? -1 : 0)) < 1e-9)));
const uTest = [0.28, 0.295, 0.305, 0.32].map((u) => {
  const cc = parseCrystal(cellOf(u)).crystal, cz = classify(cc);
  return { u, kind: cz.kind, wave: cz.wave, form: cz.form, rank001: hall(prepare(cc), latticeDir(cc.cell, [0, 0, 1])).rank };
});

// The two MnF6 octahedra, from the same structure, through the Point group finder.
const A = latticeMatrix(crystal.cell);
const mv = (M, v) => [0, 1, 2].map((i) => M[i][0] * v[0] + M[i][1] * v[1] + M[i][2] * v[2]);
const shell = (centreFrac) => {
  const C = mv(A, centreFrac), out = [];
  for (const at of crystal.atoms.filter((x) => x.el === 'F'))
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      const p = mv(A, [at.f[0] + i, at.f[1] + j, at.f[2] + k]).map((x, q) => x - C[q]);
      out.push({ p, d: Math.hypot(...p) });
    }
  out.sort((x, y) => x.d - y.d);
  return out.slice(0, 6);
};
const octa = [[0, 0, 0], [0.5, 0.5, 0.5]].map((f) => {
  const s = shell(f), pg = findPointGroup([{ el: 'Mn', p: [0, 0, 0] }, ...s.map((x) => ({ el: 'F', p: x.p }))], 0.05);
  const shortD = Math.min(...s.map((x) => x.d));
  const shortDir = s.filter((x) => x.d < shortD + 1e-6).map((x) => x.p.map((q) => +(q / x.d).toFixed(4)));
  return { centre: f, dists: s.map((x) => +x.d.toFixed(4)), group: pretty(pg.group), order: pg.order, chiral: isChiral(pg.group), elements: pg.elements, shortDir };
});

// --- Bands and density of states from the one-band d_xy model -------------------------------------------------
const J = 0.5, model = { kind: 'one', t: 1, tp: 0, J, mu: 0, form: 'dxy' };
const P = kPath(40);
const upY = P.pts.map((p) => +bands(model, p.kx, p.ky, 1)[0].toFixed(4));
const dnY = P.pts.map((p) => +bands(model, p.kx, p.ky, -1)[0].toFixed(4));
const ms = maxSplit(model, 240)[0];
const G = grid(model, 200), D = dos(G, 200, 70), fill = filling(G, 200);

const fig1 = chart({
  title: 'The d_xy band of a rutile altermagnet, both spins',
  xLabel: 'Path through the zone', yLabel: 'Energy (units of the hopping t)',
  series: [
    { name: 'Spin up', kind: 'line', x: P.pts.map((p) => p.x), y: upY },
    { name: 'Spin down', kind: 'line', x: P.pts.map((p) => p.x), y: dnY, dash: '5 4' },
  ],
  xDomain: [0, P.length], yDomain: [-4.4, 4.4], xTicks: P.ticks.map((t) => t.at),
  xFmt: (v) => (P.ticks.find((t) => Math.abs(t.at - v) < 1e-6) ?? { label: '' }).label,
  vlines: P.ticks.slice(1, -1).map((t) => ({ x: t.at })),
  desc: 'Along Y-Gamma-X-M-Gamma the two spins lie exactly on top of each other, because the whole path runs along the nodal planes and the diagonal. The splitting lives off the path.',
  height: 285,
});

const fig3 = chart({
  title: 'Density of states, each spin',
  xLabel: 'Energy (units of t)', yLabel: 'States per unit energy per cell per spin',
  series: [
    { name: 'Spin up', kind: 'line', x: D.e.map((v) => +v.toFixed(4)), y: Array.from(D.up).map((v) => +v.toFixed(4)) },
    { name: 'Spin down', kind: 'line', x: D.e.map((v) => +v.toFixed(4)), y: Array.from(D.dn).map((v) => +v.toFixed(4)), dash: '5 4' },
  ],
  xDomain: [D.lo, D.hi],
  desc: `The two spin channels have identical densities of states, so each holds ${fill[0]} electrons per cell at the chemical potential and the net moment is exactly zero even though the bands are split.`,
  height: 260,
});

// --- Figure 2: the splitting map over the zone (hand-drawn from the model's own form function) ------------------
const W2 = 420, H2 = 360, R2 = 140, cx2 = W2 / 2, cy2 = 172, N = 15;
const f = FORMS.dxy.f;
// Each sample is a disc whose radius shows |E↑ − E↓| and whose colour shows the sign. Two fill groups keep the
// SVG small (no per-circle style attributes).
const pos = [], neg = [];
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
  const kx = -Math.PI + ((i + 0.5) * 2 * Math.PI) / N, ky = -Math.PI + ((j + 0.5) * 2 * Math.PI) / N;
  const v = 2 * J * f(kx, ky), rad = (Math.abs(v) / (2 * J)) ** 0.6 * (R2 / N) * 1.35;
  if (rad < 0.4) continue;
  const x = Math.round(cx2 + (kx / Math.PI) * R2), y = Math.round(cy2 - (ky / Math.PI) * R2);
  (v > 0 ? pos : neg).push(`<circle cx="${x}" cy="${y}" r="${rad.toFixed(1)}"/>`);
}
const cells = [`<g style="fill:var(--c-blog)">${pos.join('')}</g><g style="fill:var(--c-tools)">${neg.join('')}</g>`];
const fig2 = `<svg class="blog-fig" viewBox="0 0 ${W2} ${H2}" role="img" aria-label="A map of the spin splitting over the square Brillouin zone of a rutile altermagnet. Four lobes of alternating sign meet on the lines kx equals zero and ky equals zero, which are the nodal planes." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`
  + `<title>The d_xy spin splitting over the zone</title>`
  + `<text x="14" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Spin splitting E↑ − E↓ over the zone</text>`
  + cells.join('')
  + `<rect x="${cx2 - R2}" y="${cy2 - R2}" width="${2 * R2}" height="${2 * R2}" style="fill:none;stroke:var(--muted)"/>`
  + `<line x1="${cx2 - R2}" x2="${cx2 + R2}" y1="${cy2}" y2="${cy2}" style="stroke:var(--ink);stroke-width:2"/>`
  + `<line x1="${cx2}" x2="${cx2}" y1="${cy2 - R2}" y2="${cy2 + R2}" style="stroke:var(--ink);stroke-width:2"/>`
  + `<text x="${cx2 + 6}" y="${cy2 - 8}" style="fill:var(--ink);font-weight:600">Γ</text>`
  + `<text x="${cx2 + R2 - 14}" y="${cy2 - 8}" style="fill:var(--ink)">X</text>`
  + `<text x="${cx2 + 6}" y="${cy2 - R2 + 16}" style="fill:var(--ink)">Y</text>`
  + `<text x="${cx2 + R2 - 18}" y="${cy2 - R2 + 16}" style="fill:var(--ink)">M</text>`
  + `<circle cx="${cx2 + R2 / 2}" cy="${cy2 - R2 / 2}" r="4" style="fill:var(--ink)"/>`
  + `<text x="${cx2 + R2 / 2 + 7}" y="${cy2 - R2 / 2 + 4}" style="fill:var(--ink)">+${(2 * J).toFixed(1)}</text>`
  + `<circle cx="${cx2 - R2 / 2}" cy="${cy2 - R2 / 2}" r="4" style="fill:var(--ink)"/>`
  + `<text x="${cx2 - R2 / 2 - 7}" y="${cy2 - R2 / 2 + 4}" text-anchor="end" style="fill:var(--ink)">−${(2 * J).toFixed(1)}</text>`
  + `<text x="14" y="${H2 - 44}" style="fill:var(--ink)">The two heavy lines are the nodal planes k_x = 0 and k_y = 0.</text>`
  + `<text x="14" y="${H2 - 28}" style="fill:var(--muted)">Blue: spin up higher. Teal: spin down higher. Disc size is |E↑ − E↓|, largest ±2J at (±π/2, ±π/2).</text>`
  + watermark(W2, H2) + `</svg>`;

const out = {
  classify: { kind: cl.kind, wave: cl.wave, degree: cl.degree, form: cl.form, ops: cl.ops.length, keep: cl.keep.length, swap: cl.swap.length, by: cl.byOp?.name },
  hallRows, inversion: inversion ? { name: inversion.name, needsTimeReversal: inversion.T } : null, uTest, octa,
  maxSplit: { value: +ms.d.toFixed(6), kx: +(ms.kx / Math.PI).toFixed(4), ky: +(ms.ky / Math.PI).toFixed(4) },
  atPoints: [['Γ', 0, 0], ['X', Math.PI, 0], ['Y', 0, Math.PI], ['M', Math.PI, Math.PI], ['(π/2, π/2)', Math.PI / 2, Math.PI / 2], ['(π/2, −π/2)', Math.PI / 2, -Math.PI / 2]]
    .map(([n, kx, ky]) => ({ at: n, up: +bands(model, kx, ky, 1)[0].toFixed(4), dn: +bands(model, kx, ky, -1)[0].toFixed(4), split: +(bands(model, kx, ky, 1)[0] - bands(model, kx, ky, -1)[0]).toFixed(4) })),
  filling: fill, dosEqual: Math.max(...D.e.map((_, i) => Math.abs(D.up[i] - D.dn[i]))),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'bands', figure(fig1, 'Figure 1. The single band of the Altermagnet band explorer\'s one-band model with the d_xy form the Altermagnet checker derives for MnF₂, at an exchange splitting J = 0.5 t. The standard path is the worst possible place to look for the splitting: every leg of it lies on a nodal plane or on the diagonal where the two spins cross.'));
  md = inject(md, 'map', figure(fig2, 'Figure 2. The same model\'s splitting over the whole zone, from the form function the checker returned. Four lobes of alternating sign, separated by the two nodal planes — the d-wave pattern of a rutile altermagnet.'));
  md = inject(md, 'dos', figure(fig3, 'Figure 3. Spin-resolved density of states from the same model. The two channels are identical to the last digit, which is why a split band structure still carries no net moment.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
