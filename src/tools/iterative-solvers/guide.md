---
name: Iterative solvers
num: 4250
shelf: science
code: T1950
section: applied-mathematics
title: "Iterative solvers: Jacobi, Gauss-Seidel, SOR, CG, GMRES and BiCGSTAB with preconditioners, convergence against condition number"
summary: "Solve A x = b with Jacobi, Gauss-Seidel, SOR, conjugate gradients, GMRES and BiCGSTAB, with Jacobi, SSOR and ILU(0) preconditioners, on Poisson or convection-diffusion test matrices or your own pasted or Matrix Market matrix, and see how convergence depends on the condition number."
status: live
seoTitle: "Iterative solver comparison: CG, GMRES, SOR, ILU online"
ads: false
order: 4250
icon: curve
works: offline
updated: 2026-12-08
related: [matrix-console, fem-solver, numerical-methods, ode-solver, lattice-reduction]
sources:
  - "Saad, Y. (2003), Iterative Methods for Sparse Linear Systems, 2nd ed., SIAM (Jacobi, Gauss-Seidel, SOR, CG, GMRES, ILU, SSOR)."
  - "Saad, Y. and Schultz, M. H. (1986), GMRES, SIAM J. Sci. Stat. Comput. 7, 856-869; van der Vorst, H. A. (1992), Bi-CGSTAB, SIAM J. Sci. Stat. Comput. 13, 631-644; Hestenes, M. R. and Stiefel, E. (1952), J. Res. NBS 49, 409-436 (CG)."
  - "Young, D. M. (1971), Iterative Solution of Large Linear Systems (optimal SOR parameter for the model problem)."
  - "Checked against scipy.sparse.linalg (cg, gmres, bicgstab residual histories), numpy (iteration counts, eigenvalues, singular values) and the exact theory of the Poisson model problem, written for the tests."
flow:
  - { icon: table, label: "Matrix" }
  - { icon: sliders, label: "Methods" }
  - { icon: curve, label: "Converge" }
  - { icon: chart, label: "Scaling" }
---

## What it does

Large sparse systems A x = b (a discretised Poisson equation, a network, a finite-element stiffness matrix) are rarely solved by elimination. They are solved by iterating: start from a guess and improve it until the residual b - A x is small. This tool lets you run the standard iterative methods side by side on the same system and watch them race: **Jacobi**, **Gauss-Seidel**, **SOR** (successive over-relaxation), **conjugate gradients (CG)**, restarted **GMRES** and **BiCGSTAB**, with **Jacobi, SSOR and ILU(0) preconditioners**. It covers the everyday uses people open PETSc or scipy.sparse.linalg for when they want to understand or compare solvers.

You get the residual history of every method on one log plot, a table with iterations, matrix-vector products, final residual and error, the matrix's condition number, and a scaling study that plots iterations against the condition number. Test matrices are the 1D and 2D Poisson problems and a convection-diffusion problem (not symmetric); you can also paste any square matrix (dense, triplets or a Matrix Market file) and everything runs in your browser.

To build such a matrix from a PDE see the [[fem-solver]], for small dense matrices use the [[matrix-console]], and for time-stepping the same kind of system see the [[ode-solver]].

## How to use it

1. Pick a matrix. For Poisson give the grid size m (n = m x m unknowns); for convection-diffusion also the wind speeds. Or choose "My own matrix" and paste or open it.
2. Tick the methods, choose a preconditioner and a tolerance, and read the plot and table. Results update as you type.
3. Press **Run the scaling study** to see how iteration counts grow with the condition number on 2D Poisson grids from 4 x 4 to 32 x 32.
4. Copy the result, download the residual histories (CSV), the figure (SVG), or a PNG, PDF or Word report.

## What each setting does

- **Right-hand side.** "A times all ones" makes the true answer known (all ones), so the table can show the real error, not only the residual.
- **SOR omega.** The relaxation factor between 0 and 2. Left empty, it is set to the optimal value 2 / (1 + sin(pi h)) for Poisson matrices (h = 1/(m+1)).
- **GMRES restart.** GMRES(m) throws its Krylov basis away every m steps to save memory and work; small m can stall.
- **Preconditioner.** A cheap approximate inverse M applied inside the Krylov methods: Jacobi uses the diagonal, SSOR a symmetric Gauss-Seidel sweep, ILU(0) an incomplete LU factorisation that keeps only the matrix's own nonzero pattern. Right preconditioning is used, so the residual shown is the true one.
- **Tolerance.** Stop when |b - A x| / |b| falls below this value.

## The methods in one line each

Jacobi and Gauss-Seidel update each unknown from the others; their error shrinks by the spectral radius of the iteration matrix per step. For the Poisson model problem that is cos(pi h) for Jacobi, its square for Gauss-Seidel, and omega_opt - 1 for optimal SOR, so the number of iterations grows like the condition number k (about 0.4 (m+1)^2) for the first two and like the square root of k for optimal SOR. CG minimises the energy-norm error over the Krylov space and needs about sqrt(k) iterations for symmetric positive definite matrices: the error falls at least by (sqrt(k) - 1)/(sqrt(k) + 1) per step, drawn as the dashed bound. GMRES minimises the residual for any matrix, at a growing memory cost; BiCGSTAB uses short recurrences for non-symmetric matrices but its residual can jump around.

## Worked example

On the 6 x 6 Poisson grid (36 unknowns, condition number 19.20) with tolerance 10^-8, Jacobi needs 168 iterations, Gauss-Seidel 85 (half as many) and SOR with omega = 1.3 needs 40; these counts equal a direct numpy implementation. On a 20 x 20 grid (kappa = 178.1, Jacobi radius 0.98883) with the default 10^-8, Jacobi needs 1416 iterations, Gauss-Seidel 710, SOR at its optimal omega = 1.7406 only 76, CG 38 and CG with ILU(0) 20. The CG, GMRES and BiCGSTAB residual histories agree with scipy.sparse.linalg step by step.

## Limits

- PETSc and scipy offer many more methods (multigrid, algebraic multigrid, Chebyshev, MINRES, sparse direct factorisations, parallel solves, ILUT and IC with fill-in, user-defined operators); this tool covers the classic set on matrices up to 40 000 unknowns, run in one browser thread.
- Condition numbers are exact for the model problems and small matrices, estimated by Lanczos for larger symmetric ones, and not computed for large non-symmetric ones.
- CG needs a symmetric positive definite matrix; on others it reports a breakdown. ILU(0) needs a nonzero diagonal and may fail on matrices that are not diagonally dominant.
- The scaling study only uses the 2D Poisson matrix.

## FAQs

**Why is Gauss-Seidel twice as fast as Jacobi here?** For this kind of matrix (consistently ordered), the Gauss-Seidel spectral radius is the square of Jacobi's, so it needs half the iterations.

**Why does CG beat the stationary methods?** It needs about the square root of the condition number in iterations, while Jacobi and Gauss-Seidel need the condition number itself.

**Which method should I use for a non-symmetric matrix?** Try GMRES with ILU(0), or BiCGSTAB; CG is not safe.

**Is my matrix uploaded?** No. Everything is computed in your browser.
