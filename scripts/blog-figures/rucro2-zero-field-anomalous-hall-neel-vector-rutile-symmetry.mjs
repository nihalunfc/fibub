// Figures for src/blog/discoveries/rucro2-zero-field-anomalous-hall-neel-vector-rutile-symmetry.md, made with the
// maths of the Anomalous Hall checker (src/lib/sci/ahe.ts) and the Altermagnet checker (src/lib/sci/altermagnet.ts).
// Run: node scripts/blog-figures/rucro2-zero-field-anomalous-hall-neel-vector-rutile-symmetry.mjs
import fs from 'node:fs';
import { parseCrystal, classify } from '../../src/lib/sci/altermagnet.ts';
import { prepare, hall, components, latticeDir, dirName, scanSphere } from '../../src/lib/sci/ahe.ts';
import { chart, figure, inject, watermark, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/rucro2-zero-field-anomalous-hall-neel-vector-rutile-symmetry.md', import.meta.url);

// Inputs from the paper: Wang, M. et al. (2023), Nature Communications 14, 8240, doi:10.1038/s41467-023-43962-0 (CC BY 4.0).
// Lattice parameters a = 4.492 Å, c = 3.107 Å (the paper's calculated rutile cell). The oxygen parameter u is NOT in
// the paper: 0.3058 is the standard rutile value and is OUR assumption. The script also shows the verdict does not
// depend on it. Measured zero-field anomalous Hall conductivities: ~3.2 S/cm on a (110) film, ~2.2 S/cm on a (100) film.
const U = 0.3058;
const cellOf = (u) => `cell 4.492 4.492 3.107 90 90 90
Ru 0 0 0 up
Ru 1/2 1/2 1/2 down
O ${u} ${u} 0
O ${1 - u} ${1 - u} 0
O ${0.5 + u} ${0.5 - u} 1/2
O ${0.5 - u} ${0.5 + u} 1/2`;
const crystal = parseCrystal(cellOf(U)).crystal;
const pre = prepare(crystal);
const cl = classify(crystal);

const DIRS = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 2, 0], [1, 1, 1]];
const verdicts = DIRS.map((d) => {
  const r = hall(pre, latticeDir(crystal.cell, d));
  return {
    dir: `[${d.join(' ')}]`.replace(/-/g, '−'), ops: r.ops.length, withT: r.ops.filter((o) => o.T).length, rank: r.rank,
    along: r.rank ? r.basis.map((b) => dirName(crystal.cell, b)).join(' and ') : 'none', comps: components(r.basis).join('; '),
  };
});

// Does the verdict depend on the unprinted oxygen parameter?
const uTest = [0.26, 0.28, 0.30, 0.3058, 0.32, 0.35].map((u) => {
  const c = parseCrystal(cellOf(u)).crystal, p = prepare(c);
  return { u, ops: p.ops.length, r001: hall(p, latticeDir(c.cell, [0, 0, 1])).rank, r110: hall(p, latticeDir(c.cell, [1, 1, 0])).rank };
});

// Tilting the Néel vector from c towards [110].
const tilts = Array.from({ length: 91 }, (_, i) => i).map((deg) => {
  const t = (deg * Math.PI) / 180, n = [Math.sin(t) / Math.SQRT2, Math.sin(t) / Math.SQRT2, Math.cos(t)];
  const r = hall(pre, n);
  return { deg, ops: r.ops.length, rank: r.rank };
});
let lo = 0, hi = 1;
for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2, t = (m * Math.PI) / 180; hall(pre, [Math.sin(t) / Math.SQRT2, Math.sin(t) / Math.SQRT2, Math.cos(t)]).rank === 0 ? (lo = m) : (hi = m); }
const tol = lo;

// The scan over Néel directions (the tool's own map). The full 24-step scan gives the counts quoted in the article;
// the map is drawn from a 10-step scan so the SVG stays small.
const scan = scanSphere(pre, 24);
const rankCount = scan.reduce((a, p) => { a[p.rank] = (a[p.rank] || 0) + 1; return a; }, {});
const scanMap = scanSphere(pre, 10);
const mapCount = scanMap.reduce((a, p) => { a[p.rank] = (a[p.rank] || 0) + 1; return a; }, {});

// Projection of a [110] Hall vector onto a film normal rotated from [110] to [100] in the basal plane.
const proj = Array.from({ length: 46 }, (_, i) => i).map((deg) => {
  const t = ((45 - deg) * Math.PI) / 180; // normal at 45° − deg from [100]; 0 deg ⇒ normal ‖ [110]
  return { deg, p: Math.abs(Math.cos((deg * Math.PI) / 180)) };
});
const sig110 = 3.2, sig100 = 2.2;

// --- Figure 1: stereographic map of the Néel-direction scan ---------------------------------------------------
{ /* drawn below */ }
const W1 = 420, H1 = 400, R1 = 150, cx1 = W1 / 2, cy1 = 184;
const colOf = (r) => (r === 0 ? 'var(--ink)' : r === 1 ? 'var(--c-blog)' : r === 2 ? 'var(--c-tools)' : 'var(--line)');
// Rank-3 directions (the Hall vector free in any direction) are the pale background of the disc, so only the
// constrained directions are drawn as dots. That keeps the SVG small.
const dots = scanMap.filter(({ rank }) => rank < 3).map(({ theta, phi, rank }) => {
  const rr = (theta / (Math.PI / 2)) * R1, x = cx1 + rr * Math.cos(phi), y = cy1 - rr * Math.sin(phi);
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rank === 0 ? 5 : 3}" style="fill:${colOf(rank)}"/>`;
}).join('');
const labels = [['[1 0 0]', 0], ['[0 1 0]', 90], ['[−1 0 0]', 180], ['[0 −1 0]', 270]].map(([t, d]) => {
  const p = (d * Math.PI) / 180, x = cx1 + (R1 + 20) * Math.cos(p), y = cy1 - (R1 + 20) * Math.sin(p);
  return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" style="fill:var(--muted)">${t}</text>`;
}).join('');
const fig1 = `<svg class="blog-fig" viewBox="0 0 ${W1} ${H1}" role="img" aria-label="A map of every Neel vector direction in the upper half of the sphere for rutile Ru0.8Cr0.2O2, coloured by how much freedom symmetry leaves the Hall vector. Only the exact c axis at the centre forbids a Hall effect." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`
  + `<title>Which Néel directions allow a zero-field Hall effect</title>`
  + `<text x="14" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">Néel directions that allow a Hall effect (rutile)</text>`
  + `<circle cx="${cx1}" cy="${cy1}" r="${R1}" style="fill:var(--accent-soft);stroke:var(--muted)"/>`
  + `<line x1="${cx1 - R1}" x2="${cx1 + R1}" y1="${cy1}" y2="${cy1}" style="stroke:var(--line)"/>`
  + `<line x1="${cx1}" x2="${cx1}" y1="${cy1 - R1}" y2="${cy1 + R1}" style="stroke:var(--line)"/>`
  + `<line x1="${(cx1 - R1 / Math.SQRT2).toFixed(1)}" x2="${(cx1 + R1 / Math.SQRT2).toFixed(1)}" y1="${(cy1 + R1 / Math.SQRT2).toFixed(1)}" y2="${(cy1 - R1 / Math.SQRT2).toFixed(1)}" style="stroke:var(--line);stroke-dasharray:3 3"/>`
  + dots + labels
  + `<text x="${cx1 + 10}" y="${cy1 - 8}" style="fill:var(--ink);font-weight:600">[0 0 1]</text>`
  + `<text x="${(cx1 + R1 / Math.SQRT2 + 6).toFixed(1)}" y="${(cy1 - R1 / Math.SQRT2 - 6).toFixed(1)}" style="fill:var(--muted)">[1 1 0]</text>`
  + `<text x="14" y="${H1 - 58}" style="fill:var(--ink)">Centre is the c axis, the rim is the basal plane.</text>`
  + `<text x="14" y="${H1 - 42}" style="fill:var(--muted)">Large black dot: no Hall effect (1 of ${scanMap.length} drawn, 1 of ${scan.length} on the fine scan)</text>`
  + `<text x="14" y="${H1 - 26}" style="fill:var(--muted)">Blue: one line only (${mapCount[1] ?? 0} drawn). Teal: one plane (${mapCount[2] ?? 0}). Plain shading: free</text>`
  + watermark(W1, H1) + `</svg>`;

// --- Figure 2: surviving operations as the Néel vector tilts ---------------------------------------------------
const fig2 = chart({
  title: 'Tilting the Néel vector away from the c axis',
  xLabel: 'Tilt of the Néel vector from [0 0 1] towards [1 1 0] (°)', yLabel: 'Magnetic symmetry operations left',
  series: [
    { name: 'Operations in the magnetic point group', kind: 'step', x: tilts.map((t) => t.deg), y: tilts.map((t) => t.ops) },
    { name: 'Directions open to the Hall vector (rank)', kind: 'step', x: tilts.map((t) => t.deg), y: tilts.map((t) => t.rank * 4), colour: COLOURS[1] },
  ],
  xDomain: [0, 90], yDomain: [0, 18], yTicks: [0, 4, 8, 12, 16],
  desc: 'Along c the magnet keeps all 16 operations and no Hall vector is allowed. One tenth of a degree of tilt leaves only 4 operations and opens a whole plane to the Hall vector. The in-plane [110] state keeps 8 operations and pins the Hall vector to one line. The rank line is drawn at four units per direction.',
  height: 280,
});

// --- Figure 3: the projection test against the two measured films ----------------------------------------------
const fig3 = chart({
  title: 'A Hall vector pinned to [1 1 0], seen by two film orientations',
  xLabel: 'Angle between the film normal and [1 1 0] (°)', yLabel: 'Zero-field Hall conductivity (S cm⁻¹)',
  series: [
    { name: 'cos of the angle, scaled to the (110) film', kind: 'line', x: proj.map((p) => p.deg), y: proj.map((p) => +(sig110 * p.p).toFixed(4)) },
    { name: 'Measured', kind: 'dots', x: [0, 45], y: [sig110, sig100], size: 5, colour: COLOURS[1] },
  ],
  xDomain: [0, 45], yDomain: [1.8, 3.5], xTicks: [0, 15, 30, 45],
  desc: `If the Hall vector lies along the crystal [110] direction, a film whose normal is at an angle to it measures only the cosine. Scaling the (110) film's 3.2 S/cm gives 2.26 S/cm for a (100) film, against the measured 2.2 S/cm.`,
  height: 275,
});

const out = {
  classify: { kind: cl.kind, wave: cl.wave, degree: cl.degree, form: cl.form, ops: cl.ops.length, keep: cl.keep.length, swap: cl.swap.length, by: cl.byOp?.name },
  verdicts, uTest, tolDeg: +tol.toFixed(5), rankCount, scanPoints: scan.length, mapCount, mapPoints: scanMap.length,
  projection: { predicted100: +(sig110 / Math.SQRT2).toFixed(3), measured100: sig100, ratio: +(sig100 / sig110).toFixed(4), cos45: +(1 / Math.SQRT2).toFixed(4), gapPercent: +(((sig100 / sig110) / (1 / Math.SQRT2) - 1) * 100).toFixed(2) },
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'map', figure(fig1, `Figure 1. The Anomalous Hall checker's own scan over Néel vector directions for the rutile cell, drawn here as a stereographic map: the centre is the c axis and the rim is the basal plane. Of the ${scan.length} directions on the tool's fine scan, exactly one — the c axis itself — forbids a Hall effect.`));
  md = inject(md, 'tilt', figure(fig2, 'Figure 2. What a small tilt does. The counts come from the checker\'s magnetic point group for each direction, with the Hall-vector rank drawn at four units per allowed direction so both fit on one axis.'));
  md = inject(md, 'films', figure(fig3, 'Figure 3. The symmetry answer turned into a prediction. The curve is the cosine of the angle between the film normal and the crystal [110] direction, scaled so that it passes through the (110) film\'s measured value; the second point is the (100) film the paper also measured.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
