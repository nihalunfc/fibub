// Figures and every number for src/blog/discoveries/glycine-dipeptide-ramachandran-minima-are-one-mirror-pair.md
// Made with the maths of the Ramachandran plot tool (src/lib/sci/ramachandran.ts): wrap, buildChain, place,
// parsePdb, backbone, dihedral, GUIDE_REGIONS, ellipseDist, regionOf.
// Run: node scripts/blog-figures/glycine-dipeptide-ramachandran-minima-are-one-mirror-pair.mjs
import fs from 'node:fs';
import { wrap, buildChain, parseStructure, backbone, dihedral, GUIDE_REGIONS, ellipseDist, regionOf } from '../../src/lib/sci/ramachandran.ts';
import { chart, figure, inject, watermark, mark } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/glycine-dipeptide-ramachandran-minima-are-one-mirror-pair.md', import.meta.url);

// ---------------------------------------------------------------------------
// Inputs, all printed in the paper:
// Hernandez DJ, Cadavid CA, Luque JD, Bueno DF, Vega RR, Herrera AR (2026), Molecules 31(22): 4048,
// doi:10.3390/molecules31224048 (CC BY 4.0).
// ---------------------------------------------------------------------------
const M1 = [280, 70];                  // global minimum, 0.000000 kcal/mol, in the paper's 0-360 convention
const M2 = [80, 290];                  // "nearly degenerate" minimum
const DE_M2 = 5.8e-4;                  // kcal/mol above M1
const E_MAX = 22.974943;               // top of the printed relative-energy range
const SYM_TOL = 0.01;                  // "no symmetry-related pair differed by more than 0.01 kcal/mol"
const SADDLE = [3.160496, 3.168126];   // the four saddles merge between these
const H1_BORN = [7.461389, 8.262713];  // the two essential H1 classes
const GRID = 36;                       // 36 x 36 = 1296 unique angular configurations
const STEP = 360 / GRID;
const RETAINED = { h0: 5, h1: 6, h2: 1 };
const MORSE = { m0: 5, m1: 10, m2: 5 };
const BETTI = { b0: 1, b1: 2, b2: 1 };
const KCAL_PER_HARTREE = 627.509474;   // CODATA-based conversion, a standard constant

// ---------------------------------------------------------------------------
// 1. The two printed minima in the convention a Ramachandran plot uses.
// ---------------------------------------------------------------------------
const std = ([p, s]) => [wrap(p), wrap(s)];
const m1 = std(M1), m2 = std(M2);
const isMirror = m2[0] === -m1[0] && m2[1] === -m1[1];
const where = (p) => ({ region: regionOf(GUIDE_REGIONS, p[0], p[1]),
  d: GUIDE_REGIONS.map((r) => [r.short, ellipseDist(r, p[0], p[1])]) });

// ---------------------------------------------------------------------------
// 2. Geometry: build the backbone at a pair of angles and read them back with the tool's own dihedral maths.
// Three residues, the middle one carrying the scanned (phi, psi); the two flanking torsions held at 180 degrees.
// ---------------------------------------------------------------------------
const chainAt = (phi, psi) => buildChain([
  { name: 'GLY', phi: 180, psi: 180, omega: 180 },
  { name: 'GLY', phi, psi, omega: 180 },
  { name: 'GLY', phi: 180, psi: 180, omega: 180 }]);
const pdbAt = (phi, psi) => {
  const bb = chainAt(phi, psi); const L = ['REMARK   1 SCAFFOLD BUILT BY FIBUB FROM CHOSEN BACKBONE ANGLES.'];
  let n = 1;
  bb.forEach((atoms, i) => ['N', 'CA', 'C', 'O'].forEach((nm, k) => {
    const p = atoms[k];
    L.push(`ATOM  ${String(n++).padStart(5)} ${(' ' + nm).padEnd(4)} GLY A${String(i + 1).padStart(4)}    ` +
      `${p[0].toFixed(3).padStart(8)}${p[1].toFixed(3).padStart(8)}${p[2].toFixed(3).padStart(8)}  1.00 20.00           ${nm[0]}`);
  }));
  return L.join('\n') + '\nEND\n';
};
const readBack = (phi, psi) => {
  const rows = backbone(parseStructure(pdbAt(phi, psi)));
  const mid = rows[1];
  return [mid.phi, mid.psi, mid.omega, rows[1].region];
};
// The same two angles read straight off the built coordinates, with no file in between.
const exact = (phi, psi) => { const b = chainAt(phi, psi);
  return [dihedral(b[0][2], b[1][0], b[1][1], b[1][2]), dihedral(b[1][0], b[1][1], b[1][2], b[2][0])]; };
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// The seven-membered-ring (C7) contact: the carbonyl oxygen of the first residue to the amide nitrogen of the third.
const c7 = (phi, psi) => { const bb = chainAt(phi, psi); return d3(bb[0][3], bb[2][0]); };

// Round trip over the paper's own 36 x 36 grid, and the mirror test on the same grid.
let worstPhi = 0, worstPsi = 0, worstMirror = 0, worstAt = null;
const errs = [];
for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) {
  const phi = wrap(i * STEP), psi = wrap(j * STEP);
  const [gp, gs] = readBack(phi, psi);
  if (gp === null || gs === null) continue;
  const [xp, xs] = exact(phi, psi);
  // Absolute angular difference, worked out without wrap(): adding 180 inside wrap() rounds away any
  // difference under about 3e-14 degrees, which would hide how exact the direct route really is.
  const diff = (a, b) => { const d = Math.abs(a - b); return Math.min(d, 360 - d); };
  const ep = diff(gp, phi), es = diff(gs, psi);
  const dp = diff(xp, phi), ds = diff(xs, psi);
  const em = Math.abs(c7(phi, psi) - c7(wrap(-phi), wrap(-psi)));
  errs.push({ phi, psi, ep, es, dp, ds, em });
  if (ep > worstPhi) { worstPhi = ep; worstAt = [phi, psi]; }
  if (es > worstPsi) worstPsi = es;
  if (em > worstMirror) worstMirror = em;
}
const worstExact = Math.max(...errs.map((e) => Math.max(e.dp, e.ds)));
// The contact distance over the whole grid: the hydrogen-bonding window, and the geometric clashes.
const HB = [2.7, 3.1], CLASH = 2.4;
const grid = [];
for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) {
  const phi = wrap(i * STEP), psi = wrap(j * STEP);
  grid.push({ phi, psi, d: c7(phi, psi) });
}
const inHB = grid.filter((g) => g.d >= HB[0] && g.d <= HB[1]);
const clashes = grid.filter((g) => g.d < CLASH);
const hbSymmetric = inHB.every((g) => inHB.some((o) => o.phi === wrap(-g.phi) && o.psi === wrap(-g.psi)));
const m1InHb = c7(m1[0], m1[1]) >= HB[0] && c7(m1[0], m1[1]) <= HB[1];
// Nearest grid point to the ideal 2.9 A contact.
const best = grid.reduce((a, g) => (Math.abs(g.d - 2.9) < Math.abs(a.d - 2.9) ? g : a), grid[0]);
// Lowest contact along the two slices, inside the window where a hydrogen bond is possible.
const slice = (f) => { let b = { d: Infinity, a: 0 }; for (let a = -180; a <= 180; a += 1) { const d = f(a); if (d > CLASH && d < b.d) b = { d, a }; } return b; };
const sPsi = slice((a) => c7(-80, a)), sPhi = slice((a) => c7(a, 70));
const [rbPhi, rbPsi, rbOmega] = readBack(m1[0], m1[1]);

// ---------------------------------------------------------------------------
// 3. The torus bookkeeping, and what the mirror symmetry forces.
// ---------------------------------------------------------------------------
const chiBetti = BETTI.b0 - BETTI.b1 + BETTI.b2;
const chiMorse = MORSE.m0 - MORSE.m1 + MORSE.m2;
const morseOk = MORSE.m0 >= BETTI.b0 && MORSE.m1 >= BETTI.b1 && MORSE.m2 >= BETTI.b2;
// The involution (phi, psi) -> (-phi, -psi) mod 360 on the 36 x 36 grid.
const fixed = [];
for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) {
  const phi = i * STEP, psi = j * STEP;
  if ((360 - phi) % 360 === phi % 360 && (360 - psi) % 360 === psi % 360) fixed.push([phi, psi]);
}
const independent = fixed.length + (GRID * GRID - fixed.length) / 2;
const saved = GRID * GRID - independent;
// Energy scales.
const deHartree = DE_M2 / KCAL_PER_HARTREE, tolHartree = SYM_TOL / KCAL_PER_HARTREE;
const tolOverDe = SYM_TOL / DE_M2, tolFrac = (100 * SYM_TOL) / E_MAX;
// How many distinct conformers 5 minimum events can stand for, given the involution.
const orbits = [1, 3, 5].map((f) => ({ selfSymmetric: f, distinct: (MORSE.m0 + f) / 2 }));

// ---------------------------------------------------------------------------
// Figures
// ---------------------------------------------------------------------------
// Figure 1: the Ramachandran plane, the tool's guide ellipses, the two printed minima and the symmetry.
const fig1 = (() => {
  const W = 560, H = 400, L = 56, R = 16, T = 34, B = 46;
  const X = (v) => L + ((v + 180) / 360) * (W - L - R), Y = (v) => H - B - ((v + 180) / 360) * (H - T - B);
  const o = [`<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The Ramachandran plane from -180 to 180 degrees in phi and psi, with fibub's three guide ellipses, the paper's global minimum at -80, 70 and its mirror image at 80, -70 joined through the origin, and the four points the mirror symmetry leaves fixed." xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`];
  o.push('<title>The two printed minima are one mirror pair</title>');
  o.push(`<text x="${L}" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The two printed minima are one mirror pair</text>`);
  for (const t of [-180, -90, 0, 90, 180]) {
    o.push(`<line x1="${X(t).toFixed(1)}" x2="${X(t).toFixed(1)}" y1="${T}" y2="${H - B}" style="stroke:var(--line)"/>`);
    o.push(`<line x1="${L}" x2="${W - R}" y1="${Y(t).toFixed(1)}" y2="${Y(t).toFixed(1)}" style="stroke:var(--line)"/>`);
    o.push(`<text x="${X(t).toFixed(1)}" y="${H - B + 17}" text-anchor="middle" style="fill:var(--muted)">${t}</text>`);
    o.push(`<text x="${L - 6}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end" style="fill:var(--muted)">${t}</text>`);
  }
  for (const r of GUIDE_REGIONS) {
    o.push(`<ellipse cx="${X(r.phi).toFixed(1)}" cy="${Y(r.psi).toFixed(1)}" rx="${((r.rphi / 360) * (W - L - R)).toFixed(1)}" ry="${((r.rpsi / 360) * (H - T - B)).toFixed(1)}" style="fill:var(--accent-soft);stroke:var(--line)"/>`);
    o.push(`<text x="${X(r.phi).toFixed(1)}" y="${(Y(r.psi) + 4).toFixed(1)}" text-anchor="middle" style="fill:var(--muted)">${r.short}</text>`);
  }
  o.push(`<line x1="${X(m1[0]).toFixed(1)}" y1="${Y(m1[1]).toFixed(1)}" x2="${X(m2[0]).toFixed(1)}" y2="${Y(m2[1]).toFixed(1)}" style="stroke:var(--c-blog);stroke-dasharray:4 4"/>`);
  for (const [p, lab, dx] of [[m1, 'M1 (−80, 70)', 8], [m2, 'M2 (80, −70)', -8]]) {
    o.push(`<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="5" style="fill:var(--c-blog)"/>`);
    o.push(`<text x="${(X(p[0]) + dx).toFixed(1)}" y="${(Y(p[1]) - 9).toFixed(1)}" text-anchor="${dx > 0 ? 'start' : 'end'}" style="fill:var(--ink)">${lab}</text>`);
  }
  for (const [a, b] of [[0, 0], [0, 180], [180, 0], [180, 180]])
    o.push(`<rect x="${(X(wrap(a)) - 3).toFixed(1)}" y="${(Y(wrap(b)) - 3).toFixed(1)}" width="6" height="6" style="fill:none;stroke:var(--ink)"/>`);
  o.push(`<circle cx="${X(0).toFixed(1)}" cy="${Y(0).toFixed(1)}" r="2" style="fill:var(--ink)"/>`);
  o.push(`<text x="${((L + W - R) / 2).toFixed(0)}" y="${H - 8}" text-anchor="middle" style="fill:var(--ink)">φ (degrees)</text>`);
  o.push(`<text transform="translate(14 ${((T + H - B) / 2).toFixed(0)}) rotate(-90)" text-anchor="middle" style="fill:var(--ink)">ψ (degrees)</text>`);
  o.push(mark(W - R, 18));
  o.push('</svg>');
  return o.join('');
})();

// Figure 2: the C7 contact distance through the paper's minimum.
const psis = Array.from({ length: 181 }, (_, i) => -180 + 2 * i);
const fig2 = chart({
  title: 'The seven-membered-ring contact through the paper’s minimum',
  xLabel: 'Angle (degrees)', yLabel: 'O⋯N distance (Å)',
  xDomain: [-180, 180],
  series: [
    { name: 'ψ varied, φ held at −80°', x: psis, y: psis.map((p) => c7(-80, p)) },
    { name: 'φ varied, ψ held at 70°', x: psis, y: psis.map((p) => c7(p, 70)) },
  ],
  vlines: [{ x: 70, text: 'ψ = 70°' }, { x: -80, text: 'φ = −80°', left: true, dy: 16 }],
  desc: `The distance from the first residue's carbonyl oxygen to the third residue's amide nitrogen in a glycine backbone built by the tool from ideal bond lengths and angles. Both slices through the paper's global minimum at (-80, 70) sit close to the shortest contact, ${best.d.toFixed(3)} angstrom at (${best.phi}, ${best.psi}).`,
  height: 290,
});

// Figure 3: the tool's own accuracy on the paper's grid, worst value in each phi row (36 rows, not 1,296 points,
// so the SVG stays small).
const phiRows = [...new Set(errs.map((e) => e.phi))].sort((a, b) => a - b);
const rowWorst = (pick) => phiRows.map((f) => Math.log10(Math.max(1e-16, Math.max(...errs.filter((e) => e.phi === f).map(pick)))));
const fig3 = chart({
  title: 'Angles rebuilt and read back over the paper\u2019s 36 \u00d7 36 grid',
  xLabel: '\u03c6 (degrees)', yLabel: 'worst error in the row',
  xDomain: [-180, 180], yDomain: [-16, 1],
  series: [
    { name: 'through a PDB file', kind: 'dots', size: 3, x: phiRows, y: rowWorst((e) => Math.max(e.ep, e.es)) },
    { name: 'straight from the coordinates', kind: 'dots', size: 3, x: phiRows, y: rowWorst((e) => Math.max(e.dp, e.ds)) },
    { name: 'mirror pair, contact distance', kind: 'dots', size: 3, colour: 'var(--ink)', x: phiRows, y: rowWorst((e) => e.em) },
  ],
  yFmt: (v) => `1e${Math.round(v)}`,
  desc: `For each of the 36 phi rows of the paper's grid: the worst error in phi or psi after writing the backbone to a PDB file and reading it back, the same error taken straight off the coordinates with no file, and the worst difference in the ring-contact distance between a point and its mirror image. The file route is limited to about a tenth of a degree by the PDB format's three decimal places; the other two are at machine precision.`,
  height: 300,
});

// ---------------------------------------------------------------------------
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'plane', figure(fig1, "Figure 1. The paper's two lowest minima, converted from its 0-360° convention into the one a Ramachandran plot uses. They are exact antipodes through the origin, which is what the mirror symmetry of an achiral residue requires. Shaded: fibub's three guide regions (α, β and left-handed α). Open squares: the four points on the torus that the mirror symmetry leaves fixed."));
md = inject(md, 'c7', figure(fig2, "Figure 2. Two slices through the paper's global minimum of the oxygen-to-nitrogen contact that closes the seven-membered ring, in a backbone built by the tool from ideal geometry alone."));
md = inject(md, 'err', figure(fig3, 'Figure 3. The tool rebuilding and re-reading every point of the same 36 × 36 grid, and the mirror test on the same grid.'));
fs.writeFileSync(ART, md);

// ---------------------------------------------------------------------------
console.log('M1', M1, '->', m1, where(m1).region?.name ?? 'outside all guides', where(m1).d.map(([k, v]) => `${k}=${v.toFixed(3)}`).join(' '));
console.log('M2', M2, '->', m2, where(m2).region?.name ?? 'outside all guides', where(m2).d.map(([k, v]) => `${k}=${v.toFixed(3)}`).join(' '));
console.log('exact antipodes?', isMirror);
console.log('read back at M1: phi', rbPhi.toFixed(9), 'psi', rbPsi.toFixed(9), 'omega', rbOmega.toFixed(6));
console.log('C7 contact at M1', c7(m1[0], m1[1]).toFixed(4), 'at M2', c7(m2[0], m2[1]).toFixed(4), 'difference', Math.abs(c7(m1[0], m1[1]) - c7(m2[0], m2[1])).toExponential(2));
console.log('nearest grid point to a 2.9 A contact', best.d.toFixed(4), 'at', best.phi, best.psi);
console.log('grid points in the hydrogen-bonding window', HB, inHB.length, 'mirror-closed', hbSymmetric, '; M1 inside', m1InHb);
console.log('grid points closer than', CLASH, 'A (geometric clash)', clashes.length, 'min', Math.min(...grid.map((g) => g.d)).toFixed(3));
console.log('slice minima: phi=-80 ->', sPsi.d.toFixed(3), 'at psi', sPsi.a, '; psi=70 ->', sPhi.d.toFixed(3), 'at phi', sPhi.a);
console.log('exact round trip, worst error', worstExact.toExponential(2), 'deg');
console.log('grid points used', errs.length, 'worst phi error', worstPhi.toExponential(2), 'worst psi error', worstPsi.toExponential(2), 'at', worstAt);
console.log('worst mirror difference in the contact distance', worstMirror.toExponential(2));
console.log('Euler from Betti', chiBetti, 'from Morse counts', chiMorse, 'Morse inequalities hold', morseOk);
console.log('fixed points of the involution on the grid', fixed.length, fixed.map((f) => f.join(',')).join(' | '));
console.log('independent grid points', independent, 'duplicates', saved, `${((100 * saved) / (GRID * GRID)).toFixed(1)} %`);
console.log('dE(M2) in hartree', deHartree.toExponential(3), '; symmetry tolerance in hartree', tolHartree.toExponential(3));
console.log('tolerance / dE', tolOverDe.toFixed(1), 'x ; tolerance as a share of the printed range', tolFrac.toFixed(4), '%');
console.log('saddle merge window', (SADDLE[1] - SADDLE[0]).toExponential(3), 'kcal/mol; essential H1 gap', (H1_BORN[1] - H1_BORN[0]).toFixed(6));
console.log('distinct conformers for 5 minimum events:', orbits.map((o) => `${o.selfSymmetric} self-symmetric -> ${o.distinct}`).join('; '));
console.log('retained', RETAINED, 'Euler of retained', RETAINED.h0 - RETAINED.h1 + RETAINED.h2);
