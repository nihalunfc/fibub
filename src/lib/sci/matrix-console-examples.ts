// Example scripts for the matrix console. Each runs in the interpreter in matrix-console.ts.
export type McExample = { id: string; name: string; code: string };
export const MC_EXAMPLES: McExample[] = [
  { id: 'ode', name: 'Spring and damper with ode45', code: `% A mass on a spring with damping: x'' + 2*zeta*w*x' + w^2*x = 0
w = 2*pi; zeta = 0.08;
f = @(t, y) [y(2); -2*zeta*w*y(2) - w^2*y(1)];
[t, y] = ode45(f, [0 4], [1; 0]);
fprintf('ode45 took %d steps; x(4) = %.5f\\n', numel(t) - 1, y(end, 1));

% the exact solution for comparison
wd = w*sqrt(1 - zeta^2);
xe = exp(-zeta*w*t).*(cos(wd*t) + zeta*w/wd*sin(wd*t));
fprintf('largest error against the exact solution: %.2e\\n', max(abs(y(:, 1) - xe)));

subplot(2, 1, 1)
plot(t, y(:, 1), 'b-', t, xe, 'r--')
xlabel('time (s)'); ylabel('position'); title('Damped oscillator')
legend('ode45', 'exact'); grid on
subplot(2, 1, 2)
plot(y(:, 1), y(:, 2), 'k')
xlabel('position'); ylabel('velocity'); title('Phase portrait')
` },
  { id: 'linalg', name: 'Linear systems and eigenvalues', code: `A = [4 1 2; 1 3 0; 2 0 5]
b = [1; 2; 3];
x = A \\ b
residual = norm(A*x - b)

[V, D] = eig(A)
disp('Check: A*V - V*D is zero')
disp(norm(A*V - V*D) < 1e-12)

s = svd(A)'
fprintf('condition number %.4f, determinant %.4f, rank %d\\n', cond(A), det(A), rank(A));
inv(A)
` },
  { id: 'fit', name: 'Least squares: polyfit and polyval', code: `% Noisy data from a cubic, then fit polynomials of degree 1 to 4
rng(1);
x = linspace(0, 5, 25);
y = 0.5*x.^3 - 2*x.^2 + x + 1 + 2*randn(size(x));
hold on
plot(x, y, 'ko')
xx = linspace(0, 5, 200);
for deg = [1 3]
  p = polyfit(x, y, deg);
  rms = sqrt(mean((polyval(p, x) - y).^2));
  fprintf('degree %d: rms residual %.3f\\n', deg, rms);
  plot(xx, polyval(p, xx), '-')
end
xlabel('x'); ylabel('y'); title('Polynomial fits'); legend('data', 'degree 1', 'degree 3')
disp('cubic coefficients:'); disp(polyfit(x, y, 3))
` },
  { id: 'newton', name: 'Loops and functions: Newton and the golden ratio', code: `function [x, n] = newton(f, df, x0, tol)
  x = x0;
  for n = 1:50
    dx = f(x) / df(x);
    x = x - dx;
    if abs(dx) < tol, return; end
  end
end

f  = @(x) x.^2 - x - 1;
df = @(x) 2*x - 1;
[phi, n] = newton(f, df, 1, 1e-14);
fprintf('Newton found %.15f in %d steps\\n', phi, n);
fprintf('exact (1+sqrt(5))/2 = %.15f\\n', (1 + sqrt(5))/2);

% the Fibonacci ratios approach the same number
F = [1 1];
for k = 3:20, F(k) = F(k-1) + F(k-2); end
ratio = F(2:end) ./ F(1:end-1);
disp(ratio(end-3:end))
semilogy(1:19, abs(ratio - phi), 'o-'); xlabel('k'); ylabel('|F_{k+1}/F_k - phi|'); title('Convergence of Fibonacci ratios'); grid on
` },
  { id: 'solve', name: 'Roots and optimisation: fzero, fminsearch', code: `% A root, a minimum and the roots of a polynomial
r = fzero(@(x) cos(x) - x, [0 1])
rosen = @(p) (1 - p(1))^2 + 100*(p(2) - p(1)^2)^2;
[pmin, fval] = fminsearch(rosen, [-1.2 1], optimset('TolX', 1e-9, 'TolFun', 1e-9, 'MaxIter', 1000))
roots([1 -6 11 -6])
area = integral(@(x) exp(-x.^2), -Inf, Inf);
fprintf('integral of exp(-x^2): %.10f (sqrt(pi) = %.10f)\\n', area, sqrt(pi));

x = linspace(-2, 2, 200);
plot(x, cos(x) - x, 'b'); hold on; plot(r, 0, 'ro'); grid on
title('cos(x) - x and its root'); xlabel('x')
` },
  { id: 'matfun', name: 'Matrix functions: expm, kron, low-rank SVD', code: `% Rotation by expm of a skew-symmetric matrix
K = [0 -1; 1 0];
R = expm(pi/2 * K)
% Kronecker products build bigger operators
H = [1 1; 1 -1] / sqrt(2);
H2 = kron(H, H)
disp(H2' * H2)

% Low-rank approximation of a small "image"
[X, Y] = meshgrid(1:12, 1:8);
Im = sin(X/3) .* cos(Y/2) + 0.05*sin(5*X + 3*Y);
[U, S, V] = svd(Im);
sv = diag(S)';
disp(sv(1:4))
for r = [1 2 3]
  Ar = U(:, 1:r) * S(1:r, 1:r) * V(:, 1:r)';
  fprintf('rank %d approximation: relative error %.4f\\n', r, norm(Im - Ar, 'fro') / norm(Im, 'fro'));
end
` },
  { id: 'trapz', name: 'Numerical integration: trapz vs integral', code: `f = @(x) sin(x).^2 ./ (1 + x.^2);
exact = integral(f, 0, 10);
for n = [5 10 20 40 80 160]
  x = linspace(0, 10, n + 1);
  err = abs(trapz(x, f(x)) - exact);
  fprintf('n = %3d   trapz error = %.3e\\n', n, err);
end
` },
  { id: 'random', name: 'Random walks (seeded)', code: `rng(2024);
steps = 500;
hold on
for k = 1:4
  s = sign(rand(1, steps) - 0.5);
  plot(0:steps, [0 cumsum(s)])
end
xlabel('step'); ylabel('position'); title('Four random walks'); grid on
w = cumsum(sign(rand(1, 10000) - 0.5));
fprintf('after 10000 steps: position %d, expected spread about %d\\n', w(end), 100);
` },
];
