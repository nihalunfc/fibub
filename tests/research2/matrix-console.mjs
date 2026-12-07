// Matrix console: checks against numpy / scipy (reference values from tests/research2/matrix-console.ref.json,
// written by a scratch numpy/scipy script) plus parser and interpreter edge cases.
import { readFileSync } from 'node:fs';
import { Interp, displayValue, sprintfImpl } from '../../src/lib/sci/matrix-console.ts';
const R = JSON.parse(readFileSync(new URL('./matrix-console.ref.json', import.meta.url), 'utf8'));
let fails = 0, n = 0;
const check = (ok, msg) => { n++; if (!ok) fails++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); };
const rows = (m) => Array.from({ length: m.r }, (_, i) => Array.from({ length: m.c }, (_, j) => m.re[i + j * m.r]));
const flat = (a) => a.flat(Infinity);
const mx = (a, b) => Math.max(...flat(a).map((x, i) => Math.abs(x - flat(b)[i])), flat(a).length === flat(b).length ? 0 : Infinity);
const lit = (M) => '[' + M.map((r) => r.join(' ')).join('; ') + ']';
const it = new Interp();
const run = (s, l) => { const r = it.run(s, l); if (r.error && !s.startsWith('_neg')) console.log('RUN NOTE', JSON.stringify(s.slice(0, 60)), '->', r.error.message); return r; };
const get = (name) => it.vars.get(name);
const mat = (name) => rows(get(name));
const vec = (name) => get(name).re.slice();
const close = (a, b, tol, msg) => { const e = mx(a, b); check(e <= tol, `${msg} (max error ${e.toExponential(1)})`); };

run(`A = ${lit(R.A)}; N = ${lit(R.N)}; Nr = ${lit(R.Nr)}; B = ${lit(R.B)}; bb = ${lit(R.bb.map((x) => [x]))}; M = ${lit(R.M)}; S = ${lit(R.S)};`);
// eig
run('e = eig(A);'); close(vec('e'), R.eigA, 1e-12, 'eig of a symmetric matrix vs numpy.eigvalsh');
run('[V, D] = eig(A); r = norm(A*V - V*D);'); check(vec('r')[0] < 1e-12, 'eig: A V = V D for a symmetric matrix');
run('z = eig(Nr);'); { const z = get('z'); const got = z.re.map((x, i) => [x, z.im ? z.im[i] : 0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); close(got, R.eigNr, 1e-10, 'eig of a non-symmetric matrix with complex pair vs numpy.eigvals'); }
run('[V2, D2] = eig(Nr); r2 = norm(Nr*V2 - V2*D2);'); check(vec('r2')[0] < 1e-9, 'eig: A V = V D for a matrix with complex eigenvalues');
// svd
run('s = svd(B);'); close(vec('s'), R.svB, 1e-12, 'svd singular values vs numpy');
run('[U, Sg, W] = svd(B); r = norm(U*Sg*W\' - B);'); check(vec('r')[0] < 1e-12, 'svd: U S V\' reproduces B');
// solve
run('x = A \\ bb;'); close(vec('x'), R.solveA, 1e-12, 'A \\ b (square) vs numpy.linalg.solve');
run('y = B \\ bb;'); close(vec('y'), R.lstsq, 1e-12, 'B \\ b (least squares) vs numpy.lstsq');
run('w = [1 2 3; 4 5 6] \\ [1; 2];'); close(vec('w'), R.wide, 1e-12, 'minimum-norm solution of an under-determined system vs numpy.lstsq');
run('d = det(N); iN = inv(N);'); check(Math.abs(vec('d')[0] - R.detN) < 1e-12, 'det vs numpy'); close(mat('iN'), R.invN, 1e-12, 'inv vs numpy');
// expm
run('E = expm(M);'); close(mat('E'), R.expmM, 1e-12, 'expm vs scipy.linalg.expm');
// qr, lu, chol
run('[Q1, R1] = qr(B);'); close(mat('R1'), R.qrR, 1e-12, 'qr: R factor (LAPACK signs) vs numpy'); close(mat('Q1'), R.qrQ, 1e-12, 'qr: Q factor vs numpy');
run('[L1, U1] = lu(N);'); close(mat('U1'), R.luU, 1e-12, 'lu: U vs scipy.linalg.lu'); close(mat('L1'), R.luL, 1e-12, 'lu: P\'*L vs scipy');
run('Rc = chol(S);'); close(mat('Rc'), R.chol, 1e-11, 'chol vs numpy.cholesky');
// polynomials
run(`x = ${lit([R.px])}; y = ${lit([R.py])};`);
run('p3 = polyfit(x, y, 3);'); close(vec('p3'), R.polyfit3, 1e-9, 'polyfit degree 3 vs numpy.polyfit');
run('p1 = polyfit(x, y, 1);'); close(vec('p1'), R.polyfit1, 1e-10, 'polyfit degree 1 vs numpy.polyfit');
run('r = roots([1 -6 11 -6 0.5]);'); { const z = get('r'); const got = z.re.map((v, i) => [v, z.im ? z.im[i] : 0]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); close(got, R.roots, 1e-10, 'roots vs numpy.roots'); }
// ode45 vs solve_ivp RK45
run('f = @(t, u) [u(2); -u(1) + 0.5*(1 - u(1)^2)*u(2)]; [t, Y] = ode45(f, [0 10], [2; 0], odeset(\'Refine\', 1)); last = Y(end, :); [tr, Yr] = ode45(f, [0 10], [2; 0]); lastr = Yr(end, :); nr = numel(tr);');
close(vec('last'), R.odeEnd, 1e-9, 'ode45 (default tolerances) final state vs scipy solve_ivp RK45'); close(vec('lastr'), R.odeEnd, 1e-9, 'ode45 with the default Refine = 4 ends at the same state'); check(vec('nr')[0] === 4 * (R.odeN - 1) + 1, 'ode45 Refine = 4 gives 4 points per step'); check(get('t').re.length === R.odeN, `ode45 takes the same number of steps as solve_ivp (${get('t').re.length} vs ${R.odeN})`);
run("[t8, Y8] = ode45(f, [0 10], [2; 0], odeset('RelTol', 1e-8, 'AbsTol', 1e-10)); last8 = Y8(end, :);"); close(vec('last8'), R.odeEnd8, 1e-9, 'ode45 with odeset tolerances vs solve_ivp');
// interpolation
run(`xi = ${lit([R.xi])}; ys = interp1(x, y, xi, 'spline'); yl = interp1(x, y, xi);`);
close(vec('ys'), R.spl, 1e-10, 'interp1 spline (not-a-knot) vs scipy CubicSpline'); close(vec('yl'), R.lin, 1e-12, 'interp1 linear vs numpy.interp');
// calculus and solvers
run('q = integral(@(t) exp(-t.^2).*cos(3*t), 0, 4);'); check(Math.abs(vec('q')[0] - R.quad) < 1e-10, 'integral vs scipy.integrate.quad');
run('qi = integral(@(t) exp(-t.^2), -Inf, Inf);'); check(Math.abs(vec('qi')[0] - R.quadinf) < 1e-8, 'integral over the whole line vs sqrt(pi)');
run('z0 = fzero(@(t) cos(t) - t, [0 1]);'); check(Math.abs(vec('z0')[0] - R.fzero) < 1e-12, 'fzero vs scipy.optimize.brentq');
run('z1 = fzero(@(t) cos(t) - t, 0.5);'); check(Math.abs(vec('z1')[0] - R.fzero) < 1e-12, 'fzero with a starting point');
run('[xm, fv] = fminsearch(@(p) (1 - p(1))^2 + 100*(p(2) - p(1)^2)^2, [-1.2 1], optimset(\'TolX\', 1e-10, \'TolFun\', 1e-10, \'MaxIter\', 2000));'); close(vec('xm'), R.rosen, 1e-4, 'fminsearch finds the Rosenbrock minimum (1, 1)');
// misc linear algebra
run('K = kron([1 2; 3 4], [0 5; 6 7]);'); close(mat('K'), R.kron, 0, 'kron vs numpy.kron');
run('rk = rank([1 2 3; 2 4 6; 1 0 1]);'); check(vec('rk')[0] === R.rankdef, 'rank of a rank-2 matrix');
run('P = pinv(B);'); close(mat('P'), R.pinv, 1e-11, 'pinv vs numpy.pinv');
run('nn = [norm(A,1) norm(A,Inf) norm(A,\'fro\') norm(A)];'); close(vec('nn'), R.norms, 1e-11, 'matrix norms vs numpy.linalg.norm');
run('cs = cumsum(x); sd = std(y); md = median(y);'); close(vec('cs'), R.cumsum, 1e-12, 'cumsum'); check(Math.abs(vec('sd')[0] - R.std) < 1e-12 && Math.abs(vec('md')[0] - R.median) < 1e-12, 'std (n-1) and median vs numpy');
// ----- parser and interpreter edge cases -----
run('a = [1 -2 3]; b = [1 - 2 3]; c = [1 , -2]; sz = [numel(a) numel(b) numel(c)];'); check(vec('sz').join() === '3,2,2', 'whitespace in [ ]: [1 -2 3] has 3 elements, [1 - 2 3] has 2');
run("v = [1 2 3]; w = [v' v'];"); check(get('w').r === 3 && get('w').c === 2, "[v' v'] joins two transposed columns");
run("s = ['ab' 'cd']; t = [s ' ' 'x'];"); check(String.fromCharCode(...get('t').re) === 'abcd x', 'strings in brackets');
run('p = -2^2; q = 2^-1; r = -2^-2;'); check(vec('p')[0] === -4 && vec('q')[0] === 0.5 && vec('r')[0] === -0.25, 'unary minus binds weaker than ^; exponent may carry a sign');
run('u = [1 2 3 4 5]; k = u(end); m = u(end-1:end); l = u([1 end]); g = u(u > 2); u(2) = []; nu = numel(u);'); check(vec('k')[0] === 5 && vec('m').join() === '4,5' && vec('l').join() === '1,5' && vec('g').join() === '3,4,5' && vec('nu')[0] === 4, 'end, logical indexing and deletion');
run('X = magic(4); sub = X(2:3, [1 end]); col = X(:, 2); tot = sum(X(:)); diagS = trace(X);'); check(mat('sub').flat().join() === '5,8,9,12' && vec('tot')[0] === 136 && vec('diagS')[0] === 34, 'matrix slicing with colon and end; magic(4)');
run('Y = zeros(2); Y(3, 3) = 7; sz2 = size(Y);'); check(vec('sz2').join() === '3,3' && get('Y').re[8] === 7, 'assignment grows a matrix');
run('r1 = 5:-2:0; r2 = 1:0; r3 = 0:0.1:0.5;'); check(vec('r1').join() === '5,3,1' && get('r2').c === 0 && vec('r3').length === 6, 'ranges, including empty and fractional steps');
run('z = 3 + 4i; mag = abs(z); cj = conj(z); zz = z*z; rt = sqrt(-4);'); check(vec('mag')[0] === 5 && get('zz').re[0] === -7 && get('zz').im[0] === 24 && get('rt').im[0] === 2, 'complex numbers');
run('% comment\nx1 = 1 + ... continued\n 2;\nx2 = 3; # another comment\n'); check(vec('x1')[0] === 3 && vec('x2')[0] === 3, 'comments and line continuation');
run('function r = fact(n)\n if n <= 1\n r = 1;\n else\n r = n * fact(n - 1);\n end\nend\nf10 = fact(10);'); check(vec('f10')[0] === 3628800, 'user function with recursion');
run('function [s, p] = sp(a, b)\n s = a + b; p = a * b;\nend\n[ss, pp] = sp(3, 4);'); check(vec('ss')[0] === 7 && vec('pp')[0] === 12, 'function with two outputs');
run('t = 0; k = 0; while true, k = k + 1; if k > 5, break; end; if mod(k, 2) == 0, continue; end; t = t + k; end'); check(vec('t')[0] === 9, 'while, break and continue');
run("c = 0; switch 'abc', case {'x'}, c = 1; case 'abc', c = 2; otherwise, c = 3; end"); check(vec('c')[0] === 2, 'switch with a string case and a {list} case');
run("sw = 0; switch 3, case 1, sw = 10; case 3, sw = 30; otherwise, sw = 99; end"); check(vec('sw')[0] === 30, 'switch on a number');
run('g = @(a, b) a + b; h = @(x) g(x, 10) * 2; hv = h(1); aa = 5; cap = @() aa; aa = 6; cv = cap();'); check(vec('hv')[0] === 22 && vec('cv')[0] === 5, 'anonymous functions capture variables when created');
run('[~, idx] = max([4 9 2]);'); check(vec('idx')[0] === 2, '~ ignores an output');
run('st.a = 3; st.b.c = [1 2 3]; sv = st.b.c(2) + st.a;'); check(vec('sv')[0] === 5, 'struct fields and nested assignment');
run('A2 = [1 2; 3 4]; B2 = A2 .^ 2 + A2 * A2 - A2\';'); check(mat('B2').flat().join() === '7,11,22,34', 'mixed element-wise and matrix operators');
run('bc = [1 2 3] + [10; 20];'); check(get('bc').r === 2 && get('bc').c === 3 && get('bc').re[5] === 23, 'implicit expansion (broadcasting)');
// output formatting
check(displayValue('x', { t: 'm', r: 1, c: 1, re: [5], im: null }) === 'x = 5' && displayValue('x', { t: 'm', r: 1, c: 1, re: [Math.PI], im: null }) === 'x = 3.1416', 'display: integer and non-integer scalars');
run('fmt = sprintf(\'%5.2f|%d|%s|%e\', pi, 42, \'hi\', 12345.678);'); check(String.fromCharCode(...get('fmt').re) === ' 3.14|42|hi|1.234568e+04', 'sprintf conversions');
check(sprintfImpl('%d,', [{ t: 'm', r: 1, c: 3, re: [1, 2, 3], im: null }]) === '1,2,3,', 'sprintf cycles its format over all the values');
// errors and limits
{ const r = run('x = [1 2 3]; x(5)'); check(!!r.error && /out of bound/.test(r.error.message), 'index out of range gives a clear message: ' + (r.error?.message ?? '')); }
{ const r = run('undefined_thing + 1'); check(!!r.error && /undefined/.test(r.error.message), 'undefined name message'); }
{ const r = run('[1 2 3] * [4 5 6]'); check(!!r.error && /nonconformant/.test(r.error.message), 'dimension mismatch message: ' + (r.error?.message ?? '')); }
{ const r = run('x = (1 + '); check(!!r.error && r.error.line === 1, 'parse error reports its line'); }
{ const r = run('while true\n x = 1;\nend', { maxSteps: 100000 }); check(!!r.stopped && /endless loop/.test(r.stopped), 'an endless loop is stopped'); }
{ const r = run('function recur()\n recur();\nend\nrecur()'); check(!!r.error && /recursion/.test(r.error.message), 'runaway recursion stops: ' + (r.error?.message ?? '')); }
{ const r = run('A = ones(3); B = A(0, 1);'); check(!!r.error, 'index 0 is an error'); }
{ it.reset(); const r = run('x = rand(3); rng(7); a = rand(1, 3); rng(7); b = rand(1, 3); same = isequal(a, b);'); check(it.vars.get('same').re[0] === 1, 'rng(seed) makes rand repeatable'); }
{ it.reset(); const r = run("hold on; plot(1:3, [1 4 9], 'r--o'); xlabel('t'); title('sq'); legend('y'); subplot(2,1,2); plot([0 1],[0 1]);"); check(!r.error && r.figs.length === 1 && r.figs[0].axes[1].series.length === 1 && r.figs[0].axes[2].series.length === 1 && r.figs[0].axes[1].xlabel === 't', 'plot commands build a figure with subplots'); }
console.log(fails ? `${fails} of ${n} FAILED` : `${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
