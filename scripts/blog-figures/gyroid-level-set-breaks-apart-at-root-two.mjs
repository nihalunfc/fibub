// Figures for src/blog/discoveries/gyroid-level-set-breaks-apart-at-root-two.md.
// Every surface here is built by the maths behind the 3D surfaces tool: readSpec/marchTets from
// src/lib/sci/surface-plotter.ts, starting from the tool's own stored "Gyroid" example, with the
// level constant f moved. Areas come from meshArea, the topology from topology() and the enclosed
// volume from meshVolume. The volume fraction of the labyrinth is a plain grid quadrature (ours).
// Run: node scripts/blog-figures/gyroid-level-set-breaks-apart-at-root-two.mjs
import fs from 'node:fs';
import { readSpec, meshArea, meshVolume, topology, EXAMPLES } from '../../src/lib/sci/surface-plotter.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/gyroid-level-set-breaks-apart-at-root-two.md', import.meta.url);
const BASE = EXAMPLES.find((e) => e.id === 'gyroid');       // the tool's own stored example
const A2 = (2 * Math.PI) ** 2, V3 = (2 * Math.PI) ** 3;      // one cell is 2 pi on a side
const g = (x, y, z) => Math.sin(x) * Math.cos(y) + Math.sin(y) * Math.cos(z) + Math.sin(z) * Math.cos(x);

/** Build the gyroid level set g = f inside the tool's own 2 pi cube, at the given detail. */
function build(f, res) {
  const spec = { ...BASE.spec, f: [`sin(x) cos(y) + sin(y) cos(z) + sin(z) cos(x) = ${f}`], res };
  const b = readSpec(spec).build({});
  const t = b.mesh.tri.length ? topology(b.mesh) : null;
  return { area: meshArea(b.mesh), tris: b.mesh.tri.length / 3, t, mesh: b.mesh,
    volume: t && t.closed && t.orientable ? Math.abs(meshVolume(b.mesh)) : null, comps: b.mesh.tri.length ? components(b.mesh) : 0 };
}
/** Connected pieces of a welded triangle mesh (union-find over shared vertices). */
function components(m) {
  const p = m.pos, q = 1e-7 * Math.hypot(2 * Math.PI, 2 * Math.PI, 2 * Math.PI), ids = new Map(), map = new Int32Array(p.length / 3);
  for (let i = 0; i < map.length; i++) { const k = `${Math.round(p[3 * i] / q)},${Math.round(p[3 * i + 1] / q)},${Math.round(p[3 * i + 2] / q)}`; let id = ids.get(k); if (id === undefined) { id = ids.size; ids.set(k, id); } map[i] = id; }
  const par = new Int32Array(ids.size).map((_, i) => i), find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let i = 0; i < m.tri.length; i += 3) { const a = find(map[m.tri[i]]), b = find(map[m.tri[i + 1]]), c = find(map[m.tri[i + 2]]); par[b] = a; par[find(c)] = a; }
  const s = new Set(); for (let i = 0; i < ids.size; i++) s.add(find(i));
  return s.size;
}
/** Volume fraction of the labyrinth g > f, by midpoint quadrature on an N^3 grid. */
function fraction(f, N = 240) {
  let n = 0;
  for (let i = 0; i < N; i++) { const x = -Math.PI + (2 * Math.PI * (i + 0.5)) / N;
    for (let j = 0; j < N; j++) { const y = -Math.PI + (2 * Math.PI * (j + 0.5)) / N;
      for (let k = 0; k < N; k++) { if (g(x, y, -Math.PI + (2 * Math.PI * (k + 0.5)) / N) > f) n++; } } }
  return n / N ** 3;
}

const ROOT2 = Math.SQRT2;
// ---- the critical values of g: the only levels at which the topology of g = f can change (ours, not a tool function)
function criticalValues() {
  const grad = (p) => { const [x, y, z] = p; return [Math.cos(x) * Math.cos(y) - Math.sin(z) * Math.sin(x), -Math.sin(x) * Math.sin(y) + Math.cos(y) * Math.cos(z), -Math.sin(y) * Math.sin(z) + Math.cos(z) * Math.cos(x)]; };
  const hess = (p) => { const e = 1e-5, H = []; for (let a = 0; a < 3; a++) { const pp = [...p], pm = [...p]; pp[a] += e; pm[a] -= e; const gp = grad(pp), gm = grad(pm); H.push([0, 1, 2].map((b) => (gp[b] - gm[b]) / (2 * e))); } return H; };
  const solve3 = (A, b) => { const M = A.map((r, i) => [...r, b[i]]); for (let c = 0; c < 3; c++) { let q = c; for (let r = c + 1; r < 3; r++) if (Math.abs(M[r][c]) > Math.abs(M[q][c])) q = r; [M[c], M[q]] = [M[q], M[c]]; if (Math.abs(M[c][c]) < 1e-12) return null; for (let r = 0; r < 3; r++) { if (r === c) continue; const f = M[r][c] / M[c][c]; for (let k = c; k < 4; k++) M[r][k] -= f * M[c][k]; } } return [0, 1, 2].map((i) => M[i][3] / M[i][i]); };
  const vals = new Set(); let seed = 20261208; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let t = 0; t < 30000; t++) {
    let p = [0, 1, 2].map(() => -Math.PI + 2 * Math.PI * rnd()), ok = true;
    for (let i = 0; i < 60; i++) { const gr = grad(p); if (Math.hypot(...gr) < 1e-12) break; const d = solve3(hess(p), gr); if (!d) { ok = false; break; } p = p.map((v, k) => v - d[k]); if (p.some((v) => !Number.isFinite(v))) { ok = false; break; } }
    if (!ok || Math.hypot(...grad(p)) > 1e-9) continue;
    vals.add(+g(...p).toFixed(7));
  }
  return [...vals].sort((a, b) => a - b);
}
const CRIT = criticalValues();
// ---- convergence of the area at f = 0 against the published 3.0915 a^2
const conv = [32, 48, 64, 96, 128, 160].map((res) => ({ res, ...build(0, res) }));

// ---- the sweep in f
const FS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.35, 1.4, 1.41, 1.413, 1.4142, 1.4143, 1.4146, 1.415, 1.42, 1.44, 1.46, 1.48, 1.495];
const sweep = FS.map((f) => ({ f, ...build(f, 72) }));
const fracs = [0, 0.25, 0.5, 0.75, 1.0, 1.25, ROOT2, 1.4143, 1.44, 1.45].map((f) => ({ f, v: fraction(f) }));

// ---- the printed area fit
const fit = (p) => 1.2098 * p * p - 4.4017 * p + 4.1888;
const pMin = 4.4017 / (2 * 1.2098), fMin = fit(pMin);
const pBack = (4.4017 + Math.sqrt(4.4017 ** 2 - 4 * 1.2098 * (4.1888 - 1))) / (2 * 1.2098);

// ---- Figure 1: area of the level set against f
const fig1 = chart({
  title: 'Gyroid: surface area in one cell as the level moves',
  xLabel: 'Level constant f', yLabel: 'Area ÷ (cell edge)²',
  xDomain: [0, 1.5], yDomain: [0, 3.3],
  series: [{ name: 'area', x: sweep.map((s) => s.f), y: sweep.map((s) => s.area / A2), kind: 'line' }],
  vlines: [{ x: ROOT2, text: '√2' }, { x: 1.5, text: '3/2' }, { x: 1.2, text: 'paper: 1.2' }],
  desc: 'The surface area of the gyroid level set inside one cell, divided by the square of the cell edge, as the level constant rises from 0 to 1.5. It falls from 3.09 to nearly zero, and the vertical lines mark the square root of two, three halves and the value 1.2 quoted in the paper.',
});

// ---- Figure 2: the topology change
const fig2 = chart({
  title: 'Where the surface comes apart',
  xLabel: 'Level constant f', yLabel: 'Count',
  xDomain: [1.2, 1.5], yDomain: [0, 20],
  series: [
    { name: 'separate pieces', x: sweep.filter((s) => s.f >= 1.2).map((s) => s.f), y: sweep.filter((s) => s.f >= 1.2).map((s) => s.comps), kind: 'step' },
    { name: 'Euler characteristic', x: sweep.filter((s) => s.f >= 1.2).map((s) => s.f), y: sweep.filter((s) => s.f >= 1.2).map((s) => s.t.euler), kind: 'step' },
  ],
  vlines: [{ x: ROOT2, text: '√2' }],
  desc: 'The number of separate pieces of the gyroid level set in one cell and its Euler characteristic, against the level constant from 1.2 to 1.5. Both jump at the square root of two: below it the surface runs out of the cell, above it there are eight closed pieces with Euler characteristic sixteen.',
});

// ---- Figure 3: the published area fit, extended
const PS = Array.from({ length: 141 }, (_, i) => 1 + i * 0.02);
const fig3 = chart({
  title: 'The paper’s area fit, read past its range',
  xLabel: 'Exponent p', yLabel: 'A / A_MAX from the printed fit',
  xDomain: [1, 3.8], yDomain: [0, 2.6],
  series: [{ name: 'fit', x: PS, y: PS.map(fit), kind: 'line' }],
  hlines: [{ y: 1, text: 'the p = 1 area' }],
  vlines: [{ x: pMin, text: `minimum at ${pMin.toFixed(3)}` }, { x: pBack, text: `back to 1 at ${pBack.toFixed(3)}` }],
  desc: 'The published quadratic fit for the gyroid surface area against the exponent p, drawn from p equals 1 to 3.8. It falls to a minimum of 0.185 at p equals 1.819 and then rises back through 1 at p equals 2.640.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'area', figure(fig1, `Figure 1. The area of the gyroid level set in one cell, from the 3D surfaces tool's own stored example with only the level constant changed (detail 72). At f = 0 it is ${(sweep[0].area / A2).toFixed(4)} cell edges squared; by f = 1.495 only ${(sweep[sweep.length - 1].area / A2).toFixed(4)} is left.`));
md = inject(md, 'topology', figure(fig2, 'Figure 2. The same meshes counted rather than measured. Up to √2 the surface leaves the cell through its walls and is one connected labyrinth wall; above √2 it is eight closed bags, Euler characteristic 2 each.'));
md = inject(md, 'fit', figure(fig3, `Figure 3. The paper's own printed area fit, 1.2098p² − 4.4017p + 4.1888, drawn beyond the range it was fitted on. It bottoms out at ${fMin.toFixed(4)} and returns to the p = 1 area at p = ${pBack.toFixed(3)}.`));
fs.writeFileSync(ART, md);

console.log('critical values of the gyroid function:', CRIT.join(' '), ' | sqrt2 =', ROOT2.toFixed(7), ' 3/2 =', 1.5);
console.log('area at f = 0, convergence (A/a^2; published 3.0915):');
for (const c of conv) console.log(`  res ${c.res}: area ${c.area.toFixed(4)}  A/a^2 ${(c.area / A2).toFixed(6)}  triangles ${c.tris}`);
console.log('\nsweep (detail 72):');
for (const s of sweep) console.log(`  f=${s.f}  A/a^2=${(s.area / A2).toFixed(5)}  closed=${s.t ? s.t.closed : '-'}  euler=${s.t ? s.t.euler : '-'}  boundaryEdges=${s.t ? s.t.boundaryEdges : '-'}  pieces=${s.comps}  volume fraction inside=${s.volume === null ? '-' : (s.volume / V3).toFixed(6)}`);
console.log('\nlabyrinth volume fraction (quadrature, 240^3):');
for (const r of fracs) console.log(`  f=${r.f.toFixed(6)}: ${r.v.toFixed(6)}`);
console.log(`\nprinted fit: value at p=1 ${fit(1).toFixed(5)}, minimum ${fMin.toFixed(5)} at p=${pMin.toFixed(5)}, back to 1 at p=${pBack.toFixed(5)}, value at p=3 ${fit(3).toFixed(5)}`);
// scaling claims, with the tool
const big = build(0, 72);
console.log(`\nscaling: the tool's cell is 2 pi on a side; area/a^2 = ${(big.area / A2).toFixed(5)} is scale-free, so doubling the edge multiplies the per-cell area by 4 and tripling the cell count divides the per-cell volume by 27 identically.`);
console.log('charts written');
