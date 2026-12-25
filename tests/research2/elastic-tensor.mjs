// Checks for src/lib/sci/elastic-tensor.ts against numpy (full 4-index tensors with einsum, eigh, a dense direction scan)
// numbers in elastic-tensor.ref.json, plus exact identities. Run with `node tests/research2/elastic-tensor.mjs`.
import { readFileSync } from 'node:fs';
import * as T from '../../src/lib/sci/elastic-tensor.ts';
const REF = JSON.parse(readFileSync(new URL('./elastic-tensor.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const rel = (a, b, tol, msg) => ok(Math.abs(a - b) <= tol * Math.max(Math.abs(b), 1e-12), `${msg} (got ${a}, want ${b})`);
const cases = { cu: T.fromSystem('cubic', [168.4, 121.4, 75.4]), mg: T.fromSystem('hexagonal', [59.3, 25.7, 21.4, 61.5, 16.4]), qz: T.fromSystem('trigonal', [86.8, 7.0, 11.9, -18.0, 105.8, 58.2]) };
for (const [name, C] of Object.entries(cases)) {
  const S = T.inverse(C), a = T.analyse(C), R = REF[name];
  rel(a.av.KV, R.KV, 1e-12, `${name}: Voigt bulk modulus`); rel(a.av.GV, R.GV, 1e-12, `${name}: Voigt shear modulus`);
  rel(a.av.KR, R.KR, 1e-10, `${name}: Reuss bulk modulus`); rel(a.av.GR, R.GR, 1e-10, `${name}: Reuss shear modulus`);
  T.jacobi(C).values.forEach((v, i) => rel(v, R.eig[i], 1e-9, `${name}: stiffness eigenvalue ${i + 1}`));
  for (const d of R.dirs) {
    const n = T.unit(d.n), w = T.waves(C, 1000, n);
    rel(T.young(S, n), d.E, 1e-10, `${name}: Young's modulus along [${d.n}]`); rel(T.linComp(S, n), d.beta, 1e-10, `${name}: linear compressibility along [${d.n}]`);
    const [g0, g1] = T.shearRange(S, n, 36), [n0, n1] = T.poissonRange(S, n, 36);
    rel(g0, d.Gmin, 1e-9, `${name}: smallest shear modulus along [${d.n}]`); rel(g1, d.Gmax, 1e-9, `${name}: largest shear modulus along [${d.n}]`);
    ok(Math.abs(n0 - d.numin) < 1e-9 && Math.abs(n1 - d.numax) < 1e-9, `${name}: Poisson range along [${d.n}] (${n0.toFixed(5)}, ${n1.toFixed(5)})`);
    w.lamda.forEach((l, i) => rel(l, d.lam[i], 1e-9, `${name}: Christoffel eigenvalue ${i + 1} along [${d.n}]`));
  }
  const ex = T.extremes(S, 90);
  ok(Math.abs(ex.E[0] - R.Emin) < 2e-3 * R.Emin && Math.abs(ex.E[1] - R.Emax) < 2e-3 * R.Emax, `${name}: E range ${ex.E.map((x) => x.toFixed(3))} vs dense scan ${R.Emin.toFixed(3)} to ${R.Emax.toFixed(3)}`);
  ok(Math.abs(ex.beta[0] - R.bmin) < 2e-3 * R.bmax && Math.abs(ex.beta[1] - R.bmax) < 2e-3 * R.bmax, `${name}: compressibility range`);
}
// exact cubic identities
{ const C = cases.cu, S = T.inverse(C), [a, b, c] = [168.4, 121.4, 75.4];
  rel(T.young(S, [0, 0, 1]), (a - b) * (a + 2 * b) / (a + b), 1e-12, 'cubic E<100> = (C11 − C12)(C11 + 2 C12)/(C11 + C12)');
  { const d = (a - b) * (a + 2 * b); rel(T.young(S, T.unit([1, 1, 1])), 3 / ((a + b) / d - 2 * b / d + 1 / c), 1e-12, 'cubic 1/E<111> = (S11 + 2 S12 + S44)/3 from the closed-form compliances'); }
  rel(T.analyse(C).av.KH, (a + 2 * b) / 3, 1e-12, 'cubic bulk modulus (C11 + 2 C12)/3');
  rel(T.waves(C, 8960, [0, 0, 1]).v[0], Math.sqrt(a * 1e9 / 8960), 1e-12, 'cubic longitudinal speed along <100> = sqrt(C11/rho)');
  rel(T.waves(C, 8960, [0, 0, 1]).v[1], Math.sqrt(c * 1e9 / 8960), 1e-12, 'cubic transverse speed along <100> = sqrt(C44/rho)');
  rel(T.waves(C, 8960, T.unit([1, 1, 1])).v[0], Math.sqrt((a + 2 * b + 4 * c) / 3 * 1e9 / 8960), 1e-12, 'cubic longitudinal speed along <111>'); }
// refined extremes of copper are exact: E from <100> to <111>, shear from (C11 − C12)/2 to C44
{ const S = T.inverse(cases.cu), ex = T.extremes(S); rel(ex.E[0], T.young(S, [0, 0, 1]), 1e-9, 'copper smallest E is along <100>'); rel(ex.E[1], T.young(S, T.unit([1, 1, 1])), 1e-9, 'copper largest E is along <111>');
  rel(ex.G[0], 23.5, 1e-7, 'copper smallest shear modulus (C11 − C12)/2'); rel(ex.G[1], 75.4, 1e-7, 'copper largest shear modulus C44'); ok(ex.nu[0] < -0.13 && ex.nu[0] > -0.14, `copper Poisson's ratio goes negative (${ex.nu[0].toFixed(4)})`); }
// isotropic round trip
{ const C = T.fromSystem('isotropic', [210, 0.3]), A = T.analyse(C);
  rel(A.av.EH, 210, 1e-12, 'isotropic: Hill E returns the input'); rel(A.av.nuH, 0.3, 1e-12, 'isotropic: Hill Poisson ratio returns the input');
  rel(A.av.AU, 0, 1e-9 * 1, 'isotropic: universal anisotropy index is 0'); ok(Math.abs(A.ext.E[1] - A.ext.E[0]) < 1e-9, 'isotropic: no directional spread'); }
// Debye temperature of copper from Hill moduli (Anderson), recomputed independently here
{ const A = T.analyse(cases.cu), d = T.debye(A.av.KH, A.av.GH, 8960, 63.546, 1);
  const vt = Math.sqrt(A.av.GH * 1e9 / 8960), vl = Math.sqrt((A.av.KH + 4 * A.av.GH / 3) * 1e9 / 8960), vm = (((2 / vt ** 3) + 1 / vl ** 3) / 3) ** (-1 / 3);
  const th = (6.62607015e-34 / 1.380649e-23) * (3 / (4 * Math.PI) * 6.02214076e23 * 8960 / 63.546e-3) ** (1 / 3) * vm;
  rel(d.theta, th, 1e-12, 'Debye temperature'); ok(d.theta > 300 && d.theta < 400, `copper Debye temperature near 340 K (${d.theta.toFixed(1)})`); }
// parsing and edge cases
{ const p = T.parseStiffness('cubic 168.4 121.4 75.4'); ok('C' in p && Math.abs(p.C[0][1] - 121.4) < 1e-12, 'text line "cubic C11 C12 C44" builds the matrix');
  const q = T.parseStiffness(['1 2 3 4 5 6', '2 1 2 3 4 5', '3 2 1 2 3 4', '4 3 2 1 2 3', '5 4 3 2 1 2', '6 5 4 3 2 1'].join('\n')); ok('C' in q, 'full 6 × 6 matrix read');
  ok('error' in T.parseStiffness('1 2 3'), 'bad shape gives a message'); ok('error' in T.parseStiffness('hexagonal 1 2 3'), 'wrong constant count gives a message');
  const asym = T.parseStiffness(['10 2 2 0 0 0', '3 10 2 0 0 0', '2 2 10 0 0 0', '0 0 0 5 0 0', '0 0 0 0 5 0', '0 0 0 0 0 5'].join('\n')); ok('error' in asym && /symmetric/.test(asym.error), 'asymmetric matrix is refused');
  const un = T.analyse(T.fromSystem('cubic', [100, 150, 50])); ok('error' in un && /unstable/.test(un.error), 'C12 > C11 is reported as unstable (Born)');
  const st = T.stability(T.fromSystem('cubic', [100, 50, 30])); ok(st.stable && st.ruleOk, 'cubic criteria agree with the eigenvalue test');
  ok('error' in T.analyse(zero()), 'singular matrix gives a message'); }
function zero() { return Array.from({ length: 6 }, () => new Array(6).fill(0)); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('all passed');
