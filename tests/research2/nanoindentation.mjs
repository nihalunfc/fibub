// #T1894 checks: Oliver-Pharr numbers against an independent numpy/scipy implementation (curve_fit on the same curve; see nanoindentation.ref.json).
import fs from 'node:fs';
import * as N from '../../src/lib/sci/nanoindentation.ts';
const ref = JSON.parse(fs.readFileSync(new URL('./nanoindentation.ref.json', import.meta.url), 'utf8'));
let bad = 0;
const near = (name, got, want, tol = 1e-5) => { const ok = Number.isFinite(got) && Math.abs(got - want) <= tol * Math.max(1, Math.abs(want)); console.log(ok ? 'PASS' : 'FAIL', name, got, want); if (!ok) bad++; };
const yes = (name, ok) => { console.log(ok ? 'PASS' : 'FAIL', name); if (!ok) bad++; };
const c = N.exampleCurve(), r = N.analyse(c, N.defaults());
near('zero-point offset', r.offset, ref.off, 1e-4);
near('unloading exponent m', r.un.m, ref.m, 1e-4);
near('unloading hf', r.un.hf, ref.hf, 1e-5);
near('contact stiffness S', r.S, ref.S, 1e-5);
near('contact depth hc', r.hc, ref.hc, 1e-5);
near('reduced modulus Er', r.Er, ref.Er, 1e-5);
near('sample modulus E', r.E, ref.E, 1e-5);
near('hardness H', r.H, ref.H, 1e-5);
near('total work', r.Wt, ref.Wt, 1e-6);
near('elastic work', r.We, ref.We, 1e-6);
// textbook identities
near('Berkovich area 24.494 hc^2', N.area(100, [24.494]), 24.494 * 1e4, 1e-12);
near('polynomial area adds C1 hc', N.area(100, [24.5, 100]), 24.5e4 + 100 * 100, 1e-12);
const ng = N.nixGao(ref.ng.hc, ref.ng.H);
near('Nix-Gao H0', ng.H0, ref.ng.H0, 1e-6); near('Nix-Gao h*', ng.hStar, ref.ng.hStar, 1e-6); near('Nix-Gao R2', ng.r2, ref.ng.r2, 1e-6);
// noise-free curve recovers its own parameters
{ const h = [], P = []; for (let i = 0; i <= 30; i++) { const x = 300 * i / 30; h.push(x); P.push(5 * (x / 300) ** 2); } for (let i = 1; i <= 40; i++) { const f = 1 - i / 40, x = 230 + 70 * f ** (1 / 1.5); h.push(x); P.push(5 * ((x - 230) / 70) ** 1.5); }
  const q = N.analyse({ h, P }, { ...N.defaults(), zero: false }); near('exact m recovered', q.un.m, 1.5, 1e-4); near('exact hf recovered', q.un.hf, 230, 1e-4); }
// edge cases
let m1 = ''; try { N.analyse({ h: [1, 2, 3], P: [1, 2, 3] }, N.defaults()); } catch (e) { m1 = e.message; } yes('too few points gives a message', m1.includes('at least 12'));
let m2 = ''; try { N.nixGao([100, 200], [3, 2]); } catch (e) { m2 = e.message; } yes('Nix-Gao with 2 depths gives a message', m2.includes('at least 3'));
const p = N.parseCurve('depth load\n1 2\n3 4\n', 'hP', 1, 1); yes('parse skips header', p.curve.h.length === 2 && p.skipped === 1);
// S and hc in (references computed independently in python: Er = sqrt(pi) S / (2 beta sqrt(A)), A = 24.494 hc^2)
{ const o = N.defaults(), d = N.fromStiffness({ S: 0.1774, hc: 363.6, Pmax: 10 }, o);
  near('direct: area', d.A, 3238228.29024, 1e-9); near('direct: Er beta 1.034', d.Er, 84.49369177560366, 1e-9); near('direct: E', d.E, 88.57917561009307, 1e-9); near('direct: H', d.H, 3.0881084048768077, 1e-9);
  near('direct: Er beta 1.000', d.ErByBeta[0].Er, 87.36647729597418, 1e-9); near('direct: Er beta 1.012', d.ErByBeta[2].Er, 86.33051116202982, 1e-9); near('direct: E beta 1.012', d.ErByBeta[2].E, 90.66159839729686, 1e-9);
  const a = N.fromStiffness({ S: 0.1774, A: 3238228.29024 }, o); near('direct from A: hc recovered', a.hc, 363.6, 1e-8); near('direct from A: Er', a.Er, 84.49369177560366, 1e-9); yes('direct without Pmax gives no hardness', Number.isNaN(a.H));
  let m = ''; try { N.fromStiffness({ S: 0.1 }, o); } catch (e) { m = e.message; } yes('direct without hc or A gives a message', m.includes('hc or the contact area')); }
process.exit(bad ? 1 : 0);
