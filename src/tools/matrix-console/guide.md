---
name: Matrix console
num: 3334
shelf: science
code: T1311
section: applied-mathematics
title: "Matrix console: a free MATLAB and Octave style command window, script editor and plots online"
summary: "Type MATLAB or Octave commands and scripts and run them in your browser: matrices, solving, eig, svd, expm, polyfit, ode45, fzero, fminsearch, loops, functions and plots, with a workspace and example scripts."
status: live
ads: true
order: 3334
icon: sigma
works: offline
updated: 2026-12-07
related: [matrix-calculator, eigen-visualiser, ode-solver, numerical-methods, optimisation-solver, symbolic-algebra, iterative-solvers]
seoTitle: "Matrix console: free MATLAB and Octave online"
sources:
  - "Language reference followed: the MATLAB and GNU Octave documentation for the commands listed in the console's help. This tool is not affiliated with MathWorks or the GNU Octave project and runs its own interpreter."
  - "Methods: Householder QR and LU with partial pivoting (Golub and Van Loan, Matrix Computations, 4th ed., 2013); Jacobi SVD and Hessenberg QR eigenvalues as in matrix-calculator; matrix exponential by scaling and squaring with a Taylor series; Dormand and Prince (1980), J. Comput. Appl. Math. 6, for ode45; Brent (1973), Algorithms for Minimization Without Derivatives, for fzero; Lagarias, Reeds, Wright and Wright (1998), SIAM J. Optim. 9, for fminsearch."
  - "Checked against numpy and scipy: eig, svd, solve, least squares, inv, det, expm, qr, lu, chol, polyfit, roots, interp1 (spline), integral, fzero and the full ode45 run against scipy solve_ivp (RK45, same step count); 70 checks in tests/research2/matrix-console.mjs."
flow:
  - { icon: pencil, label: "Type" }
  - { icon: play, label: "Run" }
  - { icon: curve, label: "Plot" }
  - { icon: copy, label: "Copy" }
---

## What it does

This is a command window and a script editor in one page. Type `A = [4 1 2; 1 3 0; 2 0 5]; A \ [1; 2; 3]` and press Enter, or write a longer script with loops, functions and plots and press Run. It covers the everyday jobs people open MATLAB or GNU Octave for in a first numerical-methods, linear-algebra, signals or engineering course: matrices and indexing, solving systems, eigenvalues and singular values, curve fitting, root finding, minimisation, integration, differential equations and 2-D graphs. The commands run in our own interpreter, inside a background worker with a step and time limit, so a script with an endless loop stops instead of freezing the page. Nothing is uploaded, and it works offline once the page has loaded. You can pair it with [[matrix-calculator]] for exact fraction answers, [[ode-solver]] for phase portraits, or [[eigen-visualiser]] to see what an eigenvector does.

## How to use it

1. Pick an example from the list, or write your own script in the editor, and press **Run script** (Ctrl+Enter). Printed output and graphs appear below. The page starts with a damped spring solved by `ode45` so you can see a result straight away.
2. Type single commands in the command window. The workspace keeps your variables between commands and scripts, like MATLAB. End a line with `;` to hide its result.
3. Press Up and Down in the command line to bring back earlier commands. Click a name in the workspace table to display it.
4. Download the script as `script.m`, the output as text, or any figure as a PNG.

## What the language covers

- **Numbers and matrices**: real and complex numbers, `[1 2; 3 4]`, ranges `a:step:b`, `linspace`, `zeros`, `ones`, `eye`, `rand` (seeded with `rng(n)`), `magic`, `meshgrid`, `reshape`, `repmat`, `diag`, `triu`, `tril`, `kron`.
- **Indexing**: `A(2,:)`, `A(end,1)`, `x(x>2)`, `A(:)`, assignment that grows the matrix, and deleting with `x(2) = []`.
- **Operators**: `+ - * / \ ^ .* ./ .^ ' .'`, comparisons, `& | && || ~`, with implicit expansion (a row plus a column).
- **Programs**: `for`, `while`, `if`, `switch`, `break`, `continue`, `try/catch`, functions defined in the script (`function [a, b] = f(x) ... end`), anonymous functions `@(x) x.^2`, and function handles such as `@sin`.
- **Linear algebra**: `inv`, `det`, `rank`, `trace`, `eig`, `svd`, `qr`, `lu`, `chol`, `expm`, `pinv`, `norm`, `cond`, `null`, `orth`, and `A \ b` (exact solve, least squares, or minimum-norm).
- **Numerics**: `polyfit`, `polyval`, `roots`, `conv`, `interp1` (linear, nearest, spline), `trapz`, `cumtrapz`, `integral`, `fzero`, `fminsearch`, `fminbnd`, `ode45` with `odeset`.
- **Output**: `disp`, `fprintf`, `sprintf`, `num2str`, `mat2str`, and MATLAB-style display of every result.
- **Graphs**: `plot` (with colour, line and marker codes such as `'r--o'`), `hold`, `xlabel`, `ylabel`, `title`, `legend`, `grid`, `axis`, `xlim`, `subplot`, `semilogx`, `semilogy`, `loglog`, `scatter`, `bar`, `hist`, `stairs`, `stem` and `fplot`.

## What each setting does

- **Example**: loads a ready-made script into the editor. It does not run until you press Run.
- **Stop after**: the longest a run may take before it is stopped. Runs are also stopped after thirty million steps.
- **Stop**: ends a run at once. The workspace is reset because the worker is restarted.
- **Reset workspace**: forgets all variables and figures.
- **Keep my script on this device**: off by default. When ticked, the script is saved in this browser only, never sent anywhere. **Clear saved script** removes it.

## How the methods work

`A \ b` uses LU factorisation with partial pivoting for a square matrix, Householder QR for an over-determined system (least squares) and a minimum-norm QR solve when there are fewer equations than unknowns. `qr` uses Householder reflections with LAPACK's sign convention, so R usually has negative diagonal entries, as in MATLAB. `eig` of a symmetric matrix uses Jacobi rotations and returns ascending eigenvalues; for other real matrices it reduces to Hessenberg form and applies shifted QR, returning values sorted by real part, with eigenvectors found by inverse iteration. `expm` scales the matrix, sums a Taylor series, and squares the result. `ode45` is the Dormand-Prince 5(4) pair with scipy's step controller; the default tolerances are RelTol 1e-3 and AbsTol 1e-6, and the output has MATLAB's default Refine of 4, so each accepted step contributes four points (set `odeset('Refine', 1)` for the accepted steps only, which is what scipy's solve_ivp returns). `fminsearch` is the Nelder-Mead simplex method with MATLAB's starting simplex, and `fzero` is Brent's method.

## Worked example

For A = [4 1 2; 1 3 0; 2 0 5] and b = [1; 2; 3], `x = A \ b` gives x = (-0.3023, 0.7674, 0.7209). `eig(A)` gives 1.8549, 3.4760 and 6.6691; these are also the singular values, because A is symmetric positive definite. `det(A)` is 43 and `cond(A)` is 3.5954. These values match numpy (`linalg.solve`, `eigvalsh`, `svd`, `det`, `cond`) to 12 digits, and the page's "Linear systems and eigenvalues" example prints them.

## Limits

- Cell arrays, N-d arrays (more than two dimensions), classes, integer types with saturation (`int32` just rounds), sparse matrices, 3-D plots, files and toolbox functions (Signal Processing, Control System, Statistics and so on) are not supported. Structs work for the options returned by `odeset` and `optimset` and for simple fields.
- `max(eig(A))` on a non-symmetric matrix returns the real part of the largest-real-part eigenvalue (a complex pair such as 0.5 ± 0.866i gives 0.5; the imaginary part is dropped), so for a positive matrix such as a pairwise-comparison matrix it is the Perron eigenvalue. Use `imag(eig(A))` to see what was dropped.
- **Eigenvector layout**: `[V, D] = eig(A)` puts the eigenvectors in the **columns** of V, as MATLAB and Octave do, so `A*V(:,k) = D(k,k)*V(:,k)`. The library behind the mode-decomposition tool stores each eigenvector as a row instead; if you move eigenvectors between the two, transpose them.
- `eig` and `svd` work for real matrices. Complex matrices work for arithmetic, `inv`, `\`, `det`, `expm`, `kron`, `norm` and `rank`, but not `eig`.
- `rand` and `randn` use a seeded generator that does not reproduce MATLAB's random numbers, so scripts with random data give different numbers (the statistics are the same).
- The number display follows MATLAB's "format short" style closely but not in every corner (very wide matrices are not split into column blocks).

## FAQs

**Is this MATLAB or Octave?** No. It is an independent interpreter for a practical subset of their language, not affiliated with MathWorks or the GNU Octave project. Scripts written for the subset run in all three; scripts using toolboxes, cells or 3-D graphics will not.

**Why did my loop stop?** A run is stopped after the time limit you choose or after thirty million steps, which means the script was probably in an endless loop. Check the loop condition, then press Run again.

**Why are my ode45 results slightly different from MATLAB's?** The solver is the same Dormand-Prince method with the same tolerance rules as scipy, and the console returns 4 points per step like MATLAB's default Refine. Step sizes can still differ in small ways, but the solution values agree within the tolerance.

**Can I use it offline?** Yes. After the page has loaded, nothing needs the network.

**Where is my script stored?** Only in the page, unless you tick "Keep my script on this device", which stores it in this browser's local storage until you press Clear.
