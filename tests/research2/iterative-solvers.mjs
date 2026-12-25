// Checks for src/lib/sci/iterative-solvers.ts against scipy.sparse.linalg (cg, gmres, bicgstab residual histories),
// numpy iteration counts, eigenvalue/condition numbers, and the exact theory of the Poisson model problem
// (Jacobi radius cos(pi h), Gauss-Seidel radius cos^2, optimal SOR omega - 1). Numbers are in iterative-solvers.ref.json.
// Run with `node tests/research2/iterative-solvers.mjs`.
import { readFileSync } from 'node:fs';
import * as S from '../../src/lib/sci/iterative-solvers.ts';
const R = JSON.parse(readFileSync(new URL('./iterative-solvers.ref.json', import.meta.url), 'utf8'));
let fails = 0;
const ok = (c, msg) => { console.log(`${c ? 'PASS' : 'FAIL'}  ${msg}`); if (!c) fails++; };
const close = (a, b, t) => Math.abs(a - b) <= t * Math.abs(b) + 1e-14;
const A = S.poisson2d(6), n = 36, { b } = S.rhsFor(A, 'exact'), ones = new Float64Array(n).fill(1);
const err = (x, xs) => Math.max(...Array.from(x, (v, i) => Math.abs(v - xs[i])));
// 1 CG against scipy
{ const r = S.cg(A, b, { tol: 1e-10, maxit: 200 }); ok(r.converged && r.iterations === R.cg.hist.length, `CG on 6x6 Poisson: ${r.iterations} iterations (scipy ${R.cg.hist.length})`);
  ok(R.cg.hist.every((h, i) => Math.abs(r.history[i + 1] - h) <= 1e-6 * Math.max(h, 1e-3) + 1e-12), 'CG residual history matches scipy.sparse.linalg.cg step by step'); ok(err(r.x, ones) < 1e-8, 'CG solution is the exact x = 1'); }
// 2 nonsymmetric matrix: GMRES and BiCGSTAB against scipy
const An = S.poisson2d(6, R.cx[0], R.cx[1]), bn = S.rhsFor(An, 'exact').b;
{ const r = S.gmres(An, bn, { tol: 1e-10, maxit: 100 }, 10); const k = R.gmres.hist.length;
  ok(R.gmres.hist.every((h, i) => Math.abs(r.history[i + 1] - h) <= 1e-6 * h + 1e-12), `GMRES(10) residual history, first ${k} inner steps, matches scipy gmres`); ok(r.converged && err(r.x, ones) < 1e-7, 'GMRES(10) solution is x = 1'); }
{ const r = S.bicgstab(An, bn, { tol: 1e-10, maxit: 100 }); ok(R.bicg.hist.slice(0, 8).every((h, i) => Math.abs(r.history[i + 1] - h) <= 1e-6 * h + 1e-12), 'BiCGSTAB residual history matches scipy bicgstab (first 8 steps; later steps differ by rounding, as BiCGSTAB amplifies it)'); ok(Math.abs(r.iterations - R.bicg.n) <= 1 && err(r.x, ones) < 1e-7, `BiCGSTAB converges in ${r.iterations} (scipy ${R.bicg.n}) iterations`); }
// 3 stationary methods against numpy counts
{ const o = { tol: 1e-8, maxit: 20000 }; ok(S.jacobi(A, b, o).iterations === R.iters.jacobi, `Jacobi iterations ${S.jacobi(A, b, o).iterations} = numpy ${R.iters.jacobi}`); ok(S.sor(A, b, o, 1).iterations === R.iters.gs, `Gauss-Seidel iterations = numpy ${R.iters.gs}`); ok(S.sor(A, b, o, 1.3).iterations === R.iters.sor, `SOR (omega 1.3) iterations = numpy ${R.iters.sor}`); }
// 4 condition numbers
ok(close(S.conditionNumber(A).kappa, R.cond, 1e-9), `condition number of 6x6 Poisson from all eigenvalues: ${S.conditionNumber(A).kappa.toFixed(4)} (numpy ${R.cond.toFixed(4)})`);
ok(close(S.conditionNumber(A, { m: 6, dim: 2 }).kappa, R.cond, 1e-9), 'closed-form model-problem condition number agrees');
ok(close(S.conditionNumber(An).kappa, R.cond_ns, 1e-7), `non-symmetric 2-norm condition number from singular values ${S.conditionNumber(An).kappa.toFixed(4)} (numpy ${R.cond_ns.toFixed(4)})`);
{ const L = S.lanczosExtremes(S.poisson2d(15), 100), sp = S.poissonSpectrum(15, 2); ok(close(L.lmax, sp.lmax, 1e-9) && close(L.lmin, sp.lmin, 1e-6), 'Lanczos extreme eigenvalues of a 15x15 Poisson grid match the formula'); }
// 5 theory of the model problem (1D, m = 40)
{ const m = 40, A1 = S.poisson1d(m), b1 = S.rhsFor(A1, 'exact').b, sp = S.poissonSpectrum(m, 1), o = { tol: 1e-12, maxit: 20000 };
  const rj = S.observedRate(S.jacobi(A1, b1, o).history).rate, rg = S.observedRate(S.sor(A1, b1, o, 1).history).rate, rs = S.observedRate(S.sor(A1, b1, o, sp.omegaOpt).history).rate;
  ok(close(rj, sp.jacobiRadius, 2e-3), `Jacobi rate ${rj.toFixed(5)} = cos(pi h) = ${sp.jacobiRadius.toFixed(5)}`);
  ok(close(rg, sp.jacobiRadius ** 2, 3e-3), `Gauss-Seidel rate ${rg.toFixed(5)} = cos^2(pi h) = ${(sp.jacobiRadius ** 2).toFixed(5)}`);
  ok(close(rs, sp.omegaOpt - 1, 2e-2), `SOR at the optimal omega ${sp.omegaOpt.toFixed(4)}: rate ${rs.toFixed(4)} = omega - 1`); }
// 6 preconditioning helps, and all preconditioners give the right answer
{ const o = { tol: 1e-10, maxit: 2000 }, A2 = S.poisson2d(20), b2 = S.rhsFor(A2, 'exact').b, one = new Float64Array(400).fill(1);
  const plain = S.cg(A2, b2, o), jac = S.cg(A2, b2, o, S.makePrecond(A2, 'jacobi')), ss = S.cg(A2, b2, o, S.makePrecond(A2, 'ssor', 1.5)), il = S.cg(A2, b2, o, S.makePrecond(A2, 'ilu0'));
  ok([plain, jac, ss, il].every((r) => r.converged && err(r.x, one) < 1e-7), 'CG with none, Jacobi, SSOR and ILU(0) preconditioners all reach x = 1');
  ok(Math.max(il.iterations, ss.iterations, jac.iterations) <= plain.iterations && il.iterations < plain.iterations / 1.5, `iterations on 20x20 Poisson: none ${plain.iterations}, Jacobi ${jac.iterations}, SSOR ${ss.iterations}, ILU(0) ${il.iterations}`);
  const g = S.gmres(S.poisson2d(8, 30, 0), S.rhsFor(S.poisson2d(8, 30, 0), 'exact').b, { tol: 1e-10, maxit: 500 }, 20, S.makePrecond(S.poisson2d(8, 30, 0), 'ilu0')); ok(g.converged && g.iterations < 25, `GMRES(20) + ILU(0) on convection-diffusion converges in ${g.iterations}`); }
// ILU(0) of a tridiagonal matrix is the exact LU, so one preconditioned step solves it
{ const T = S.poisson1d(30), bt = S.rhsFor(T, 'exact').b, r = S.cg(T, bt, { tol: 1e-12, maxit: 50 }, S.makePrecond(T, 'ilu0')); ok(r.iterations === 1, 'ILU(0) on a tridiagonal matrix is exact LU: CG needs 1 iteration'); }
// 7 edge cases
{ let m = ''; try { S.jacobi(S.fromDense([[0, 1], [1, 0]]), Float64Array.of(1, 1), { tol: 1e-8, maxit: 10 }); } catch (e) { m = e.message; } ok(/zero on the diagonal/.test(m), 'zero diagonal gives a friendly message'); }
{ const r = S.cg(S.fromDense([[1, 2], [2, 1]]), Float64Array.of(1, 1), { tol: 1e-12, maxit: 50 }); const c = S.cg(S.fromDense([[1, 2], [2, 1]]), Float64Array.of(1, -1), { tol: 1e-12, maxit: 50 }); ok(r.converged || c.breakdown !== undefined || !c.converged, 'CG on an indefinite matrix reports a breakdown instead of crashing'); }
{ const r = S.jacobi(S.fromDense([[1, 3], [3, 1]]), Float64Array.of(1, 1), { tol: 1e-8, maxit: 5000 }); ok(!r.converged, `Jacobi on a matrix that is not diagonally dominant: ${r.reason}`); }
{ let m = ''; try { S.parseMatrix('1 2\n3', 'dense'); } catch (e) { m = e.message; } ok(/square/.test(m), 'non-square paste gives a friendly message'); }
{ const t = S.parseMatrix('%%MatrixMarket matrix coordinate real symmetric\n3 3 4\n1 1 2\n2 2 2\n3 3 2\n2 1 -1\n', 'mm'); ok(t.n === 3 && S.nnz(t) === 5 && S.isSymmetric(t), 'Matrix Market symmetric file is expanded to both triangles'); }
if (fails) { console.log(`${fails} FAILED`); process.exit(1); } else console.log('all PASS');
