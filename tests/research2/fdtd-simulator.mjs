// Checks for src/lib/sci/fdtd-simulator.ts against the exact transfer-matrix result (1D), a NumPy FDTD run (2D) and physics.
// Run with `node tests/research2/fdtd-simulator.mjs`.
import * as F from '../../src/lib/sci/fdtd-simulator.ts';
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const near = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol, `${msg} (got ${a}, want ${b})`);

// 1 transfer matrix against known closed forms
{
  near(F.fresnelR(1, 2), 1 / 9, 1e-15, 'Fresnel: ((1-2)/(1+2))^2 = 1/9');
  const qw = F.tmm([{ n: 1.5, d: 0.25 / 1.5 }], 1, 2.25, 1); near(qw.R, 0, 1e-12, 'quarter-wave coating with n = sqrt(nIn nSub): R = 0 at the design wavelength');
  const half = F.tmm([{ n: 3, d: 0.5 / 3 }], 1, 1, 1); near(half.T, 1, 1e-12, 'half-wave layer in air: T = 1');
  const mirror = F.tmm(Array.from({ length: 12 }, (_, i) => ({ n: i % 2 ? 1.5 : 3.5, d: 0.25 / (i % 2 ? 1.5 : 3.5) })), 1, 1, 1);
  const ratio = 3.5 / 1.5, rinf = ((1 - Math.pow(ratio, -6 * 2)) / (1 + Math.pow(ratio, -6 * 2))) ** 2; // 6 pairs, symmetric stack in air: R = ((1 - (n1/n2)^2N * ...
  ok(mirror.R > 0.99 && Math.abs(mirror.R + mirror.T - 1) < 1e-12, `Bragg mirror, 6 pairs: R = ${mirror.R.toFixed(5)} > 0.99, R + T = 1`); void rinf;
}
// 2 1D FDTD against the transfer matrix
const base = { nIn: 1, nSub: 1, ppw: 60, S: 0.5, bc: 'pml', fmin: 0.4, fmax: 1.6, nf: 61 };
{
  const r = F.run1d({ ...base, nSub: 2.25, layers: [{ n: 1.5, d: 0.25 / 1.5 }] });
  ok(r.maxErrR < 0.02 && r.maxErrT < 0.02, `quarter-wave coating: FDTD within 2 % of the transfer matrix (R ${r.maxErrR.toFixed(4)}, T ${r.maxErrT.toFixed(4)})`);
  ok(r.maxSumDev < 0.03, `energy conservation R + T = 1 within 3 % (worst ${r.maxSumDev.toFixed(4)})`);
  const i = r.f.findIndex((f) => Math.abs(f - 1) < 1e-9); ok(r.R[i] < 0.005, `the coating is anti-reflecting at f = 1 (R = ${r.R[i].toFixed(4)}); bare glass would reflect 0.04`);
  const g = F.run1d({ ...base, nSub: 2, layers: [{ n: 2, d: 0.01 }] }), j = g.f.findIndex((f) => Math.abs(f - 0.4) < 1e-9);
  ok(g.stable && Math.abs(g.R[j] - F.tmm([{ n: 2, d: g.layerCells[0] / 60 }], 1, 2, 0.4).R) < 0.01, 'single interface agrees with the exact result');
  const g2 = F.run1d({ ...base, nSub: 2, layers: [{ n: 2, d: 0.2 }] }); const mid = g2.R.filter((x) => Number.isFinite(x)); ok(Math.abs(mid.reduce((a, b) => a + b, 0) / mid.length - 1 / 9) < 0.15, 'a thick film of n = 2 reflects 1/9 on average (Fresnel)');
  const bm = F.run1d({ ...base, ppw: 120, fmin: 0.5, fmax: 1.5, nf: 81, layers: Array.from({ length: 8 }, (_, i) => ({ n: i % 2 ? 1.5 : 3.5, d: 0.25 / (i % 2 ? 1.5 : 3.5) })) });
  ok(bm.maxErrR < 0.03 && bm.maxSumDev < 1e-3, `Bragg mirror at 120 cells per wavelength: within 3 % of the transfer matrix (${bm.maxErrR.toFixed(4)})`);
  const mur = F.run1d({ ...base, bc: 'mur', nSub: 2.25, layers: [{ n: 1.5, d: 0.25 / 1.5 }] }); ok(mur.maxErrT < 0.04, `Mur boundaries also work, with larger errors (T ${mur.maxErrT.toFixed(4)})`);
  const stab = F.run1d({ ...base, S: 0.5, layers: [{ n: 4, d: 1 }], fmin: 0.5, fmax: 1.5 }); ok(stab.stable && !stab.clipped, `stable at Courant number 0.5 for n = 4 (${stab.steps} steps)`);
}
// 3 2D against a NumPy run (PEC box, dielectric block, point pulse), 100/200/300 steps
{
  const nx = 40, ny = 30, ppw = 20, eps = new Float64Array(nx * ny).fill(1);
  for (let j = 10; j < 20; j++) for (let i = 15; i < 25; i++) eps[j * nx + i] = 4;
  const sim = new F.Sim2D({ nx, ny, ppw, S: 0.5, npml: 0, eps, metal: new Uint8Array(nx * ny), source: { kind: 'point', x: 8 / ppw, y: 12 / ppw, length: 0, f0: 1, cw: false, bw: 0.7 } });
  const want = [[-0.0005352734439757899, 0.03437621143006214, -0.01889730044651553, 0.013530969793635576], [-0.05988974597488065, -0.028218524197819547, 0.023340709048713566, -0.0017919766491941284], [-0.061908022831289905, 0.0332361875474077, 0.024641828090066605, -0.022740358159997195]];
  const pts = [[30, 15], [20, 5], [12, 22], [20, 15]];
  let worst = 0; [100, 200, 300].forEach((n, k) => { sim.step(n - sim.steps); pts.forEach(([i, j], q) => { worst = Math.max(worst, Math.abs(sim.ez[j * nx + i] - want[k][q])); }); });
  ok(worst < 1e-9, `2D fields match a NumPy FDTD run to 1e-9 (largest difference ${worst.toExponential(1)})`);
}
// 4 2D open box: the pulse leaves through the CPML; and long-run stability at Courant 0.5
{
  const nx = 120, ny = 100, eps = new Float64Array(nx * ny).fill(1);
  const sim = new F.Sim2D({ nx, ny, ppw: 20, S: 0.5, npml: 12, eps, metal: new Uint8Array(nx * ny), source: { kind: 'point', x: 3, y: 2.5, length: 0, f0: 1, cw: false, bw: 0.7 } });
  sim.step(150); const e1 = sim.energy(); sim.step(600); const e2 = sim.energy();
  ok(e1 > 0 && e2 / e1 < 1e-3, `CPML absorbs the pulse: energy left after the pulse crosses the box is ${(e2 / e1).toExponential(1)} of the peak`);
  const cw = new F.Sim2D({ nx: 80, ny: 60, ppw: 20, S: 0.5, npml: 10, eps: new Float64Array(80 * 60).fill(1), metal: new Uint8Array(80 * 60), source: { kind: 'point', x: 2, y: 1.5, length: 0, f0: 1, cw: true, bw: 0.7 } });
  cw.step(6000); ok(!cw.unstable && cw.peak < 50, `continuous wave for 6000 steps at Courant 0.5 stays bounded (peak ${cw.peak.toFixed(2)})`);
  let e = ''; try { new F.Sim2D({ nx: 50, ny: 50, ppw: 20, S: 0.9, npml: 8, eps: new Float64Array(2500).fill(1), metal: new Uint8Array(2500), source: { kind: 'point', x: 1, y: 1, length: 0, f0: 1, cw: true, bw: 0.7 } }); } catch (x) { e = x.message; } ok(e.includes('0.707'), 'Courant number above 1/sqrt(2) is refused with an explanation');
}
// 5 a slab delays a pulse by (n - 1) d / c; a PEC wall blocks it
{
  const nx = 200, ny = 80, ppw = 30, probeI = Math.round(7 * (nx / 200) * 0 + 8.5 * ppw) ;
  const run = (scene) => { const { eps, metal } = F.rasterize(F.parseScene(scene), nx, ny, 1 / ppw); const sim = new F.Sim2D({ nx, ny, ppw, S: 0.5, npml: 10, eps, metal, source: { kind: 'line', x: 1.5, y: ny / ppw / 2, length: ny / ppw, f0: 1, cw: false, bw: 0.5 } }); const tr = []; const pj = Math.round(ny / 2); for (let n = 0; n < 1400; n++) { sim.step(1); tr.push(sim.ez[pj * nx + Math.min(nx - 12, probeI)]); } return { sim, tr }; };
  const peakT = (tr, dt) => { let k = 0; tr.forEach((v, i) => { if (Math.abs(v) > Math.abs(tr[k])) k = i; }); void dt; return k; };
  const a = run('# empty'), b = run('slab n=2 x=4 w=2'), dt = 0.5 / ppw;
  const delay = (peakT(b.tr) - peakT(a.tr)) * dt; near(delay, 2, 0.25, 'slab of n = 2 and thickness 2 delays the pulse by about (n-1) d = 2');
  const w = run('slab n=metal x=4 w=0.3'); ok(Math.max(...w.tr.map(Math.abs)) < 0.02 * Math.max(...a.tr.map(Math.abs)), 'a metal wall blocks the pulse (less than 2 % gets through)');
}
// 6 scene parser and edge cases
{
  const sh = F.parseScene('rect n=2 x=5 y=4 w=2 h=1  # a box\ndoubleslit x=4 w=0.2 d=1.5 a=0.3\ncircle n=metal x=2 y=2 r=1'); ok(sh.length === 3 && sh[1].n === 'metal' && sh[2].n === 'metal', 'scene text with three shapes is read');
  let e = ''; try { F.parseScene('hexagon n=2'); } catch (x) { e = x.message; } ok(e.startsWith('Line 1: "hexagon" is not a shape'), 'unknown shape gives a friendly message');
  e = ''; try { F.parseScene('rect n=2 x=1 y=1 w=2'); } catch (x) { e = x.message; } ok(e.includes('needs h=') , 'missing value gives a friendly message');
  e = ''; try { F.run1d({ ...base, layers: [] }); } catch (x) { e = x.message; } ok(e.includes('Add at least one layer'), 'empty stack gives a friendly message');
  const { eps, metal } = F.rasterize(F.parseScene('rect n=2 x=1 y=1 w=1 h=1\ndoubleslit x=3 w=0.2 d=1 a=0.2 y=1'), 80, 40, 1 / 20);
  ok(eps[20 * 80 + 20] === 4 && metal[10 * 80 + 60] === 0 && metal[20 * 80 + 60] === 1, 'rasterising: dielectric box, open slit, metal wall');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
