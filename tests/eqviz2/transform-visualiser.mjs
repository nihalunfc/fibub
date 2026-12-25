// Checks for src/lib/sci/transform-visualiser.ts against closed forms and published pairs.
import assert from 'node:assert/strict';
import * as T from '../../src/lib/sci/transform-visualiser.ts';
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: ${a} vs ${b}`);
let n = 0; const ok = (m) => { n++; console.log('ok', m); };

// 1. Laplace pair: 1/(s+2) <-> e^(-2t)
let inv = T.laplaceInverse([1], [1, 2]);
near(inv.at(0.7), Math.exp(-1.4), 1e-12, 'exp'); ok('L^-1{1/(s+2)} = e^-2t');
// 2. w/(s^2+w^2) <-> sin(wt), w=3
inv = T.laplaceInverse([3], [1, 0, 9]);
near(inv.at(1.3), Math.sin(3.9), 1e-9, 'sin'); ok('L^-1{3/(s^2+9)} = sin 3t');
// 3. repeated pole: 1/(s+1)^2 <-> t e^-t ; and 1/(s+1)^3 <-> t^2 e^-t / 2
inv = T.laplaceInverse([1], [1, 2, 1]);
near(inv.at(2), 2 * Math.exp(-2), 1e-6, 'te'); ok('L^-1{1/(s+1)^2} = t e^-t');
inv = T.laplaceInverse([1], [1, 3, 3, 1]);
near(inv.at(2), 2 * Math.exp(-2), 1e-4, 't2e'); ok('L^-1{1/(s+1)^3} = t^2 e^-t/2');
// 4. damped: w/((s+a)^2+w^2) <-> e^-at sin wt  (a=0.5, w=2)
inv = T.laplaceInverse([2], [1, 1, 4.25]);
near(inv.at(1.1), Math.exp(-0.55) * Math.sin(2.2), 1e-9, 'damped'); ok('e^-at sin wt pair');
// 5. 1/s^2 <-> t (double pole at 0), s/(s^2+4) <-> cos 2t
near(T.laplaceInverse([1], [1, 0, 0]).at(3), 3, 1e-6, 't');
near(T.laplaceInverse([1, 0], [1, 0, 4]).at(0.9), Math.cos(1.8), 1e-9, 'cos'); ok('1/s^2 = t and s/(s^2+4) = cos 2t');
// 6. forward numerical Laplace integral reproduces F(s) at a complex s (independent of the inverse method)
inv = T.laplaceInverse([1, 3], [1, 3, 2, 5]); // some third-order system with complex poles
const s0 = [1.2, 0.7], F = T.rationalAt([1, 3], [1, 3, 2, 5], s0), Fn = T.laplaceNumeric((t) => inv.at(t), s0, 60, 12000);
near(F[0], Fn[0], 1e-6, 're'); near(F[1], Fn[1], 1e-6, 'im'); ok('numerical integral of f(t)e^-st equals F(s)');
// 7. initial value theorem f(0+) = lim sF(s) for strictly proper: (s+3)/(s^2+3s+2+...) -> 1
near(inv.at(0), 0, 1e-9, 'f0'); ok('initial value of a relative-degree-2 system is 0');
near(T.laplaceInverse([1, 5], [1, 3, 2]).at(0), 1, 1e-9, 'ivt'); ok('initial value theorem: f(0+)=1 for (s+5)/(s^2+3s+2)');
// 8. polynomial roots: x^3 - 1
const r = T.polyRoots([1, 0, 0, -1]).map((z) => T.cabs(z));
near(Math.max(...r), 1, 1e-12, 'unit'); near(Math.min(...r), 1, 1e-12, 'unit'); ok('roots of z^3-1 on the unit circle');
// 9. z-transform: y[n] = x[n] + 0.5 y[n-1] -> h[n] = 0.5^n, pole at 0.5, stable
let zs = T.zSystem([1], [1, -0.5]);
near(zs.poles[0][0], 0.5, 1e-12, 'pole'); assert.ok(zs.stable);
near(T.zImpulse([1], [1, -0.5], 6)[5], 0.5 ** 5, 1e-15, 'h5'); ok('first-order z pole 0.5 and h[n]=0.5^n');
// 10. pole outside the unit circle -> unstable; pole on it -> not strictly stable
assert.ok(!T.zSystem([1], [1, -1.1]).stable); assert.ok(!T.zSystem([1], [1, -1]).stable); ok('|pole| >= 1 flagged unstable');
// 11. moving average of 4: |H(e^jw)| = |sin(2w)/(4 sin(w/2))| ; zeros at w = pi/2 and pi
const ma = [0.25, 0.25, 0.25, 0.25];
near(T.cabs(T.zFreq(ma, [1], 0.7)), Math.abs(Math.sin(1.4) / (4 * Math.sin(0.35))), 1e-12, 'ma');
near(T.cabs(T.zFreq(ma, [1], Math.PI / 2)), 0, 1e-12, 'zero'); ok('4-point moving average response and zero at pi/2');
// 12. Hilbert: H[cos] = sin; H[1/(1+t^2)] = t/(1+t^2)
let N = 1024, x = new Float64Array(N); for (let i = 0; i < N; i++) x[i] = Math.cos((2 * Math.PI * 5 * i) / N);
let h = T.hilbert(x); near(h[17], Math.sin((2 * Math.PI * 5 * 17) / N), 1e-10, 'hcos'); ok('Hilbert of cos is sin');
N = 1 << 16; const L = 400; x = new Float64Array(N); const tt = (i) => -L + (2 * L * i) / N; for (let i = 0; i < N; i++) x[i] = 1 / (1 + tt(i) ** 2);
h = T.hilbert(x); const i0 = N / 2 + Math.round((N * 2) / (2 * L)); const t0 = tt(i0);
near(h[i0], t0 / (1 + t0 * t0), 4e-3, 'lorentz'); ok('Hilbert of 1/(1+t^2) is t/(1+t^2) (finite window)');
// 13. Mellin: M[e^-x](s) = Gamma(s); Gamma(0.5)=sqrt(pi), Gamma(3)=2 ; M[1/(1+x)](s)=pi/sin(pi s)
near(T.mellinReal((x) => Math.exp(-x), 0.5).value, Math.sqrt(Math.PI), 1e-9, 'g(.5)');
near(T.mellinReal((x) => Math.exp(-x), 3).value, 2, 1e-9, 'g(3)'); ok('Mellin of e^-x = Gamma(s)');
near(T.mellinReal((x) => 1 / (1 + x), 0.3).value, Math.PI / Math.sin(0.3 * Math.PI), 1e-5, 'pi/sin'); ok('Mellin of 1/(1+x) = pi/sin(pi s) inside the strip');
assert.ok(!T.mellinReal((x) => 1 / (1 + x), 1.5).converges); ok('1/(1+x) does not converge outside 0<s<1');
// 14. Radon of a disc: 2 sqrt(R^2 - s^2), independent of angle
const disc = [{ rho: 1, a: 0.5, b: 0.5, x0: 0, y0: 0, phi: 0 }];
near(T.radon(disc, 1.1, 0), 1, 1e-12, 'disc0'); near(T.radon(disc, 0.3, 0.3), 0.8, 1e-12, 'disc.3'); near(T.radon(disc, 2, 0.6), 0, 0, 'out'); ok('Radon of a disc = 2 sqrt(R^2-s^2)');
// 15. ellipse Radon vs brute-force line integral of the raster
const el = { rho: 1, a: 0.6, b: 0.3, x0: 0.1, y0: -0.05, phi: 30 };
let acc = 0; const th = 0.8, ss = 0.12, M = 40000;
for (let i = 0; i < M; i++) { const u = -1.5 + (3 * (i + 0.5)) / M; acc += T.phantomAt([el], ss * Math.cos(th) - u * Math.sin(th), ss * Math.sin(th) + u * Math.cos(th)) * (3 / M); }
near(T.radonEllipse(el, th, ss), acc, 1e-3, 'ell'); ok('rotated ellipse Radon matches brute-force line integral');
// 16. central slice theorem for the disc: FT of projection at k = R J1(2 pi R k)/k
import * as SF from '../../src/lib/sci/special-functions.ts';
const nd = 4000, proj = []; for (let j = 0; j < nd; j++) proj.push(T.radon(disc, 0, -1 + ((j + 0.5) * 2) / nd));
const k = 1.3, ft = T.ftAt(proj, 2 / nd, -1 + 1 / nd, k), exact = 0.5 * SF.besselJ(1, 2 * Math.PI * 0.5 * k) / k;
near(ft[0], exact, 2e-4, 'slice'); ok('central slice theorem: 1-D FT of projection = 2-D FT of the disc (Bessel J1)');
// 17. FBP recovers a disc and the Shepp-Logan centre
const sino = T.sinogram(disc, 180, 129), rec = T.backproject(sino, 180, 129, 65, 'ramlak');
near(rec[32 * 65 + 32], 1, 0.06, 'fbp'); near(rec[3 * 65 + 3], 0, 0.06, 'fbpout'); ok('filtered back-projection of a disc gives 1 inside, 0 outside');
const sl = T.sinogram(T.SHEPP_LOGAN, 360, 257), r2 = T.backproject(sl, 360, 257, 129, 'shepplogan');
near(r2[64 * 129 + 64], T.phantomAt(T.SHEPP_LOGAN, 1 / 129 * 0, 0) , 0.12, 'sl'); ok('Shepp-Logan centre value close to the true 0.2 (band-limited)');
// (#163) coefficient order option; default is unchanged (highest first). s^2+2s+5 has roots -1 +- 2i; the same list read lowest-first is 5s^2+2s+1 with roots (-1 +- 2i)/5 (reciprocals)
{ const srt = (r) => r.slice().sort((a, b) => a[1] - b[1]);
  const hi = srt(T.polyRoots([1, 2, 5])), hi2 = srt(T.polyRoots([1, 2, 5], 'highest-first')), lo = srt(T.polyRoots([5, 2, 1], 'lowest-first')), rev = srt(T.polyRoots([1, 2, 5], 'lowest-first'));
  near(hi[0][0], -1, 1e-9, 'default re'); near(hi[0][1], -2, 1e-9, 'default im'); near(hi2[1][1], 2, 1e-9, 'explicit highest-first same as default');
  near(lo[0][0], -1, 1e-9, 'lowest-first [5,2,1] gives -1 re'); near(lo[1][1], 2, 1e-9, 'lowest-first [5,2,1] gives +2i');
  near(rev[0][0], -0.2, 1e-9, '[1,2,5] read lowest-first is 5s^2+2s+1: re -0.2'); near(rev[1][1], 0.4, 1e-9, '[1,2,5] read lowest-first: im 0.4');
  assert.throws(() => T.polyRoots([1, 2, 5], 'upside-down'), /order must be/); ok('unknown order throws');
  const a = T.laplaceInverse([1], [1, 2]), b = T.laplaceInverse([1], [2, 1], 'lowest-first'); near(a.at(1), b.at(1), 1e-12, 'laplaceInverse lowest-first agrees'); near(a.at(1), Math.exp(-2), 1e-12, 'e^-2'); ok('orders agree'); }
console.log(`transform-visualiser: ${n} checks passed`);
