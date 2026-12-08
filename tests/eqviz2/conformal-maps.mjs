// Checks for src/lib/sci/conformal-maps.ts against published values.
import assert from 'node:assert/strict';
import * as M from '../../src/lib/sci/conformal-maps.ts';
const near = (a, b, tol, m) => assert.ok(Math.abs(a - b) <= tol, `${m}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };
// 1 Moebius (z-1)/(z+1): unit circle -> imaginary axis, i tan(theta/2); right half plane -> unit disc; fixed points +-1? (z-1)/(z+1)=z -> z^2 = -1 -> +-i
const m = { a: [1, 0], b: [-1, 0], c: [1, 0], d: [1, 0] };
for (const t of [0.3, 1, 2, 3]) { const w = M.mobApply(m, [Math.cos(t), Math.sin(t)]); near(w[0], 0, 1e-12, 're'); near(w[1], Math.tan(t / 2), 1e-12, 'im'); }
for (const z of [[0.2, 3], [5, -2], [0.01, 0]]) assert.ok(M.cabs(M.mobApply(m, z)) < 1);
const fx = M.mobFixed(m).map((p) => p[1]).sort((a, b) => a - b); near(fx[0], -1, 1e-12, 'fix'); near(fx[1], 1, 1e-12, 'fix2');
ok('(z-1)/(z+1): circle to imaginary axis, half-plane to disc, fixed points +-i');
// 2 cross-ratio invariance and three-point map
const z3 = [[0, 0], [1, 0], [0, 1]], w3 = [[1, 0], [0, 1], [-1, 0]]; const T = M.mobFromThree(z3, w3);
z3.forEach((z, i) => { const w = M.mobApply(T, z); near(w[0], w3[i][0], 1e-12, 'w'); near(w[1], w3[i][1], 1e-12, 'w'); });
const q = [[0.3, 0.2], [2, -1], [-1, 1], [0.5, 4]]; const cr0 = M.crossRatio(...q), cr1 = M.crossRatio(...q.map((z) => M.mobApply(T, z)));
near(cr0[0], cr1[0], 1e-10, 'cr'); near(cr0[1], cr1[1], 1e-10, 'cr');
ok('three points fix a Moebius map; the cross-ratio is preserved');
// 3 circles through the pole become lines, others circles; Cayley map of unit circle
const inv = { a: [0, 0], b: [1, 0], c: [1, 0], d: [0, 0] }; // 1/z
assert.equal(M.mobCircle(inv, [1, 0], 1).kind, 'line'); const ci = M.mobCircle(inv, [3, 0], 1); assert.equal(ci.kind, 'circle'); near(ci.r, 1 / 8, 1e-10, 'r'); near(ci.centre[0], 3 / 8, 1e-10, 'c');
ok('1/z: circle through 0 is a line; |z-3|=1 becomes the circle centre 3/8, radius 1/8');
// 4 derivative and angle: z^2 doubles the angle at 0 and keeps 90 degrees elsewhere; scale |f'|=2|z|
const sq = (z) => M.cmul(z, z);
const a0 = M.imageAngle(sq, [0, 0], [1, 0], [0, 1]); near(a0.angle, 180, 1e-3, 'double'); const a1 = M.imageAngle(sq, [1.3, 0.4], [1, 0], [0, 1]); near(a1.angle, 90, 1e-3, '90'); near(a1.scale, 2 * Math.hypot(1.3, 0.4), 1e-3, 'scale');
const d = M.derivative(M.cexp, [0.3, 0.7]); const e = M.cexp([0.3, 0.7]); near(d[0], e[0], 1e-6, 'dexp'); near(d[1], e[1], 1e-6, 'dexp');
ok('z^2 doubles angles at the critical point 0, keeps 90 degrees elsewhere; (e^z)\' = e^z');
// 5 Joukowski: flat plate (circle centre on the real axis, R=1, passing through 1) -> segment [-2,2] chord 4
const plate = M.foil(0, 0); near(plate.R, 1, 1e-12, 'R'); near(M.chordOf(plate), 4, 1e-6, 'chord'); near(M.thicknessOf(plate), 0, 1e-9, 'thick');
const al = (5 * Math.PI) / 180; near(M.liftCoefficient(plate, al), 2 * Math.PI * Math.sin(al), 1e-12, 'CL'); 
ok('Joukowski flat plate: chord 4, thickness 0, CL = 2 pi sin(alpha)');
// 6 Kutta: circulation 4 pi U R sin(alpha+beta), trailing edge velocity zero in the circle plane
const fo = M.foil(-0.1, 0.1), g = M.circulation(fo, 1, al); near(g, 4 * Math.PI * fo.R * Math.sin(al + fo.beta), 1e-12, 'G');
const te = M.dW(fo, 1, al, g, [1, 0]); assert.ok(M.cabs(te) < 1e-12, 'Kutta'); const sTE = M.speedW(fo, 1, al, g, [1 + 1e-6, 1e-7]); assert.ok(Number.isFinite(sTE) && sTE < 3, 'finite speed at the cusp');
ok('Kutta condition gives zero velocity at the trailing edge');
// 7 lift by integrating the pressure equals rho U Gamma
for (const [xc, yc, a] of [[-0.1, 0.1, al], [-0.05, 0, 0.1], [-0.15, 0.05, -0.05]]) { const f = M.foil(xc, yc); const L1 = M.liftPerSpan(f, 1.225, 20, a), L2 = M.liftByPressure(f, 1.225, 20, a); near(L2 / L1, 1, 2e-3, `lift ${xc}`); }
ok('pressure integral around the outline = rho U Gamma (Kutta-Joukowski)');
// 8 symmetric airfoil at zero angle: no lift; thickness of circle centre (-0.1,0): about 1.3*0.1*... t/c ~ 1.299*eps? check the 3 sqrt3 / 4 * eps rule loosely
const sym = M.foil(-0.1, 0); near(M.circulation(sym, 1, 0), 0, 1e-12, 'zero lift'); const tc = M.thicknessOf(sym) / M.chordOf(sym); near(tc, 1.299 * 0.1, 0.015, 'thickness ratio');
ok('symmetric Joukowski airfoil at alpha = 0 has no lift; thickness about 1.3 x offset');
// 9 elliptic K and the Schwarz-Christoffel rectangle
near(M.ellipticK(0.5), 1.8540746773013719, 1e-12, 'K(1/2)'); near(M.ellipticK(0), Math.PI / 2, 1e-14, 'K(0)');
const sc = M.rectangleSC(Math.SQRT1_2); const c1 = M.scMap(sc, [1, 1e-9]); near(c1[0], 1.8540746773, 1e-4, 'w(1) = K'); near(c1[1], 0, 1e-4, 'imag');
const c2 = M.scMap(sc, [Math.SQRT2, 1e-9]); near(c2[0], 1.8540746773, 1e-4, 'w(1/k) re'); near(c2[1], 1.8540746773, 1e-4, 'w(1/k) im');
ok('Schwarz-Christoffel rectangle: prevertices 1 and 1/k go to K and K + iK\' (K(1/2) = 1.8540746773)');
// 10 triangle side = Beta(1/3,1/3) = Gamma(1/3)^2/Gamma(2/3) = 5.29991625...
const tri = M.triangleSC(); const t0 = M.scMap(tri, [1e-13, 1e-14]), t1 = M.scMap(tri, [1 - 1e-13, 1e-14]); near(M.cabs(M.csub(t1, t0)), 5.29991625, 1e-3, 'side');
const mid = M.scMap(tri, [0.5, 0.0]); near(M.cabs(M.csub(t1, t0)) / 2, M.cabs(M.csub(t1, mid)), 1e-3, 'half');
ok('Schwarz-Christoffel triangle side = Beta(1/3,1/3) = 5.2999');
// (#157, #158) cross ratio with a point at the pole (the limit); angle units
{ const inv = { a: [0, 0], b: [1, 0], c: [1, 0], d: [0, 0] }, P = [[0, 0], [1, 0], [2, 0], [3, 0]]; // w = 1/z sends 0 to infinity
  const img = P.map((z) => M.mobApply(inv, z)); if (img[0] !== null) throw new Error('0 should map to infinity');
  const before = M.crossRatio(...P); near(before[0], 4 / 3, 1e-12, 'cross ratio of 0,1,2,3 is 4/3'); const after = M.crossRatio(...img); near(after[0], 4 / 3, 1e-12, 'cross ratio with the image at infinity (null) is the same 4/3'); near(after[1], 0, 1e-12, 'imaginary part 0');
  for (let k = 0; k < 4; k++) { const Q = [[0.3, 0.2], [2, -1], [-1, 1], [0.5, 4]], R = Q.map((z) => z); R[k] = null; const lim = M.crossRatio(...R); const pert = Q.map((z) => z); pert[k] = [1e12, -1e12]; const approx = M.crossRatio(...pert); near(lim[0], approx[0], 1e-6, `point ${k + 1} at infinity equals the limit (real)`); near(lim[1], approx[1], 1e-6, `point ${k + 1} at infinity equals the limit (imag)`); }
  let threw = false; try { M.crossRatio(null, [1, 0], null, [2, 0]); } catch (e) { threw = /coincide/.test(e.message); } if (!threw) throw new Error('two infinities should throw');
  const a = M.imageAngle(sq, [1.3, 0.4], [1, 0], [0, 1]); near(a.angleRad, Math.PI / 2, 1e-4, 'angleRad is in radians'); near(a.angle, 90, 1e-4, 'angle stays in degrees'); near(a.angleRad * 180 / Math.PI, a.angle, 1e-12, 'angle and angleRad agree'); near(a.beforeRad, Math.PI / 2, 1e-12, 'beforeRad is in radians'); }
console.log(n + ' groups passed');
