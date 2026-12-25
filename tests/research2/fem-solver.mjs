// Checks for src/lib/sci/fem-solver.ts against exact solutions (computed with numpy/scipy): manufactured-solution convergence orders,
// square membrane eigenvalues pi^2 (m^2 + n^2), circular drum eigenvalues (squares of Bessel zeros from scipy), the L-shape eigenvalue,
// annulus Laplace solution, 1D-like heat decay, the Kirsch stress concentration and beam-theory tip deflection, plus mesh and input edge cases.
import * as F from '../../src/lib/sci/fem-solver.ts';
let fails = 0;
const close = (a, b, tol, msg) => { const ok = Math.abs(a - b) <= tol; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg} (${+a.toPrecision(6)} vs ${+b.toPrecision(6)}, tol ${tol})`); if (!ok) fails++; };
const yes = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fails++; };
const pi = Math.PI, ex = (id, n, grade = 0, order = 2) => { const m = F.buildMesh(F.SHAPES[id].make(), { n, grade }); if (typeof m === 'string') throw new Error(m); return { m, sp: F.makeSpace(m, order) }; };
const co = { k: () => 1, c: () => 0, f: () => 0 }, dir = (n, g = () => 0) => Array(n).fill(0).map(() => ({ kind: 'dirichlet', g }));

// convergence orders on u = sin(pi x) sin(pi y)
const c1 = F.convergenceStudy(1, [4, 8, 16, 32]), c2 = F.convergenceStudy(2, [4, 8, 16, 32]);
close(F.slope(c1.map((p) => p.h), c1.map((p) => p.l2)), 2, 0.15, 'P1: L2 error falls as h^2');
close(F.slope(c1.map((p) => p.h), c1.map((p) => p.h1)), 1, 0.1, 'P1: gradient error falls as h');
close(F.slope(c2.map((p) => p.h), c2.map((p) => p.l2)), 3, 0.2, 'P2: L2 error falls as h^3');
close(F.slope(c2.map((p) => p.h), c2.map((p) => p.h1)), 2, 0.15, 'P2: gradient error falls as h^2');
// eigenvalues
{ const { sp } = ex('square', 24), s = F.solveEigen(sp, co, dir(4), 6), ref = [2, 5, 5, 8, 10, 10].map((v) => pi * pi * v);
  s.modes.forEach((m, i) => close(m.lambda / ref[i], 1, 4e-4, `square membrane eigenvalue ${i + 1} = pi^2 (m^2 + n^2)`)); }
{ const { sp } = ex('disk', 30), s = F.solveEigen(sp, co, dir(1), 4), ref = [5.783185962946784, 14.682197059, 14.682197059, 26.374616427];
  s.modes.forEach((m, i) => close(m.lambda / ref[i], 1, 2e-3, `circular drum eigenvalue ${i + 1} (Bessel zeros squared, scipy.special.jn_zeros)`)); }
{ const { sp } = ex('lshape', 30, 1), s = F.solveEigen(sp, co, dir(6), 2); close(s.modes[0].lambda, 9.6397238, 5e-3, 'L-shaped membrane lowest eigenvalue (9.6397238)'); }
{ const { sp } = ex('square', 16), s = F.solveEigen(sp, co, [0, 1, 2, 3].map(() => ({ kind: 'neumann', g: () => 0 })), 3); close(s.modes[0].lambda, 0, 1e-6, 'all-Neumann square: first eigenvalue is 0 (constant mode)'); close(s.modes[1].lambda / pi ** 2, 1, 1e-3, 'all-Neumann square: second eigenvalue is pi^2'); }
// annulus Laplace
{ const { sp } = ex('annulus', 24), s = F.solvePoisson(sp, co, [{ kind: 'dirichlet', g: () => 1 }, { kind: 'dirichlet', g: () => 0 }]), L = new F.Locator(sp);
  close(L.value(s.u, 0.6, 0), Math.log(0.6 / 0.3) / Math.log(1 / 0.3), 6e-3, 'annulus Laplace: u(0.6, 0) = ln(r/0.3)/ln(1/0.3)'); }
// heat decay
{ const { sp } = ex('rectangle', 40), s = F.solveTransient(sp, co, [{ kind: 'neumann', g: () => 0 }, { kind: 'dirichlet', g: () => 0 }, { kind: 'neumann', g: () => 0 }, { kind: 'dirichlet', g: () => 0 }], (x) => Math.sin(pi * x), 0.1, 50, 0.5), L = new F.Locator(sp);
  close(L.value(s.u, 0.5, 0.1), Math.exp(-pi * pi * 0.1), 5e-5, 'transient heat (Crank-Nicolson): exp(-pi^2 t) decay of sin(pi x)');
  const s2 = F.solveTransient(sp, co, [{ kind: 'neumann', g: () => 0 }, { kind: 'dirichlet', g: () => 0 }, { kind: 'neumann', g: () => 0 }, { kind: 'dirichlet', g: () => 0 }], (x) => Math.sin(pi * x), 0.1, 50, 1); close(L.value(s2.u, 0.5, 0.1), Math.exp(-pi * pi * 0.1), 5e-3, 'transient heat (implicit Euler) within its first-order error'); }
// steady 1D heat with source: -u'' = 1 on (0,1), u(0)=u(1)=0 -> u = x(1-x)/2
{ const { sp } = ex('rectangle', 20), s = F.solvePoisson(sp, { ...co, f: () => 1 }, [{ kind: 'neumann', g: () => 0 }, { kind: 'dirichlet', g: () => 0 }, { kind: 'neumann', g: () => 0 }, { kind: 'dirichlet', g: () => 0 }]), L = new F.Locator(sp); close(L.value(s.u, 0.5, 0.1), 0.125, 1e-9, 'steady 1D heat with source: u(0.5) = 1/8 (exact for P2)'); }
// Robin: -u'' = 0, u(0)=1, k u' + h u = 0 at x = 1 (h = 2): u = 1 - h x/(1+h) -> u(1) = 1/3
{ const { sp } = ex('rectangle', 20), s = F.solvePoisson(sp, co, [{ kind: 'neumann', g: () => 0 }, { kind: 'robin', alpha: () => 2, g: () => 0 }, { kind: 'neumann', g: () => 0 }, { kind: 'dirichlet', g: () => 1 }]), L = new F.Locator(sp); close(L.value(s.u, 1, 0.1), 1 / 3, 1e-9, 'Robin edge: u(1) = 1/(1 + h)'); }
// elasticity: Kirsch and cantilever
{ const { sp } = ex('quarterhole', 28, 1), mat = { E: 200000, nu: 0.3, t: 1, planeStrain: false, bx: () => 0, by: () => 0 };
  const s = F.solveElastic(sp, mat, [{ kind: 'rollery' }, { kind: 'traction', tx: () => 100, ty: () => 0 }, { kind: 'free' }, { kind: 'rollerx' }, { kind: 'free' }]), sx = s.fields.find((f) => f.name === 'sxx').values, L = new F.Locator(sp);
  close(Math.max(...sx) / 100, 3.03, 0.25, 'plate with a hole: peak stress is about 3 times the pull (Kirsch; finite width 3.03; nodal averaging gives 2.9 to 3.2 between meshes)');
  close(L.value(sx, 0, 0.2) / 100, 0.5 * (2 + 0.25 + 3 / 16), 0.03, 'plate with a hole: stress at r = 2a on the axis vs Kirsch 1.219'); }
{ const { sp } = ex('cantilever', 50, 0), s = F.solveElastic(sp, { E: 200000, nu: 0, t: 1, planeStrain: false, bx: () => 0, by: () => 0 }, [{ kind: 'free' }, { kind: 'traction', tx: () => 0, ty: () => -1 }, { kind: 'free' }, { kind: 'fixed' }]), L = new F.Locator(sp), uy = s.fields.find((f) => f.name === 'uy').values;
  close(L.value(uy, 5, 0.5) / -0.0025, 1.0, 0.04, 'cantilever tip drop vs beam theory P L^3 / (3 E I) = 0.0025 (shear adds about 2 percent)'); }
{ const { sp } = ex('square', 8), mat = { E: 100, nu: 0.25, t: 1, planeStrain: false, bx: () => 0, by: () => 0 };
  const s = F.solveElastic(sp, mat, [{ kind: 'rollery' }, { kind: 'traction', tx: () => 1, ty: () => 0 }, { kind: 'free' }, { kind: 'rollerx' }]), L = new F.Locator(sp), ux = s.fields.find((f) => f.name === 'ux').values;
  close(L.value(ux, 1, 0.5), 0.01, 1e-9, 'uniform tension: ux = sigma L / E exactly'); close(Math.max(...s.fields.find((f) => f.name === 'vm').values), 1, 1e-8, 'uniform tension: von Mises = sigma'); }
// mesh
for (const id of Object.keys(F.SHAPES)) { const m = F.buildMesh(F.SHAPES[id].make(), { n: 14, grade: 0.5 }); yes(typeof m !== 'string' && m.stats.minAngle > 20 && m.stats.nodes > 30, `mesh of "${id}": minimum angle above 20 degrees`); }
{ const m = F.buildMesh(F.SHAPES.plate.make(), { n: 20, grade: 0 }); close(m.stats.area, 4 - pi * 0.09, 0.02, 'plate with hole: mesh area is the polygon area (4 - pi r^2)'); }
// edge cases
yes(typeof F.parseGeometryText('0 0\n1 x') === 'string', 'bad coordinate line gives a message');
yes(typeof F.buildMesh(F.parseGeometryText('0 0\n1 1\n1 0\n0 1'), { n: 10, grade: 0 }) === 'string', 'a bow-tie outline is refused with a message');
yes(typeof F.buildMesh(F.parseGeometryText('0 0\n4 0\n4 4\n0 4\n\n5 1\n6 1\n6 2\n5 2'), { n: 10, grade: 0 }) === 'string', 'a hole outside the outline is refused');
{ const r = F.runJob({ geometry: F.SHAPES.square.make(), n: 8, grade: 0, order: 1, problem: 'poisson', k: '1', c: '0', f: 'sin(', rho: '1', u0: '0', tEnd: 1, steps: 5, theta: 0.5, nev: 2, bc: [], E: 1, nu: 0.3, t: 1, planeStrain: false, bx: '0', by: '0' }); yes(typeof r === 'string' && r.includes('formula'), 'typo in a formula gives a friendly message'); }
{ const r = F.runJob({ geometry: F.SHAPES.square.make(), n: 8, grade: 0, order: 1, problem: 'elastic', k: '1', c: '0', f: '0', rho: '1', u0: '0', tEnd: 1, steps: 5, theta: 0.5, nev: 2, bc: [], E: 100, nu: 0.3, t: 1, planeStrain: false, bx: '0', by: '0' }); yes(typeof r === 'string' && r.includes('not held'), 'unsupported elastic part gives a message'); }
{ const { sp } = ex('square', 4, 0, 2), s = F.solvePoisson(sp, co, dir(4)), v = F.toVtk(sp, s.fields); yes(v.startsWith('# vtk DataFile') && v.includes('CELL_TYPES') && v.includes('\n22\n'), 'VTK export has quadratic triangles (cell type 22)'); }
process.exit(fails ? 1 : 0);
