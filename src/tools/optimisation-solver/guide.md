---
name: Optimisation solver
num: 3329
shelf: science
code: T1306
section: applied-mathematics
title: "Optimisation solver: minimise a function with bounds and constraints, with Lagrange multipliers"
summary: "Type a formula and minimise it with Nelder-Mead, BFGS, conjugate gradient, bounded L-BFGS, Levenberg-Marquardt, an augmented Lagrangian for constraints, or a multi-start global search. See the optimum, gradient, multipliers, Hessian check, contour map and iterations."
status: live
ads: true
order: 3329
icon: target
works: offline
related: [numerical-methods, lp-solver, symbolic-algebra, function-grapher, curve-fitter, mcmc-fitter, lagrange-multipliers, optimiser-paths, genetic-algorithms]
updated: 2026-12-08
sources:
  - "Nocedal, J. and Wright, S. J. (2006), Numerical Optimization, 2nd edition, Springer (BFGS, conjugate gradient, strong Wolfe line search, augmented Lagrangian, KKT conditions, second-order conditions)."
  - "Nelder, J. A. and Mead, R. (1965), A simplex method for function minimization, The Computer Journal 7, 308-313. Moré, J. J. (1978), The Levenberg-Marquardt algorithm: implementation and theory."
  - "Checked against scipy.optimize.minimize (Nelder-Mead, BFGS, CG, L-BFGS-B, SLSQP) and scipy.optimize.least_squares on the examples, and against exact Lagrange multiplier solutions (numpy), in tests/research2/optimisation-solver.mjs. The examples are standard test problems or made up for this page."
flow:
  - { icon: pencil, label: "Formula" }
  - { icon: sliders, label: "Limits" }
  - { icon: target, label: "Optimum" }
  - { icon: chart, label: "Map" }
---

## What it does

Optimisation means finding the inputs that make a formula as small as possible: the best-fitting parameters, the cheapest design, the shortest path. This solver does the everyday jobs people open scipy.optimize, MATLAB's fmincon or fminsearch for. Type a function of up to 50 variables, add bounds and constraints if you have them, choose a method, and get the optimum with the checks a careful user wants: the value, the size of the gradient, how much any constraint is broken, the Lagrange multipliers, and the Hessian's eigenvalues that tell a minimum from a saddle point.

For two variables you also get a contour map of the function with the search path drawn on it and the infeasible region shaded, plus a convergence plot and a table of every iteration. A multi-start mode runs the search from many seeded random points and groups the distinct answers, so you can find several minima. A least-squares mode takes one residual per line and minimises half the sum of their squares with Levenberg-Marquardt.

Check your formula first with the [[function-grapher]], solve purely linear problems exactly with the [[lp-solver]], and watch the basic algorithms step by step in [[numerical-methods]].

## How to use it

1. Pick an example or type your own formula, for example `(1 - x)^2 + 100*(y - x^2)^2`. Every name becomes a variable. To maximise, minimise the negative.
2. Give each variable a starting value and, if you like, a lower and upper bound.
3. Add constraints, one per line: `x^2 + y^2 <= 4`, `x + y = 1`, `x*y*z >= 1`.
4. Choose a method. The page tells you which methods fit: with constraints use the augmented Lagrangian; with only bounds, L-BFGS-B or Nelder-Mead.
5. Read the result. It updates as you type.

## What each setting does

- **Nelder-Mead**: moves a simplex using only function values. Slow but needs no gradient. Bounds are applied by clipping.
- **BFGS**: builds an approximate inverse Hessian from gradients, with a strong-Wolfe line search. Fast for smooth problems; no bounds.
- **Conjugate gradient**: Polak-Ribière-plus update; low memory; no bounds.
- **L-BFGS-B style**: a projected limited-memory BFGS for box bounds. It is written for this page and is not the original Fortran code.
- **Levenberg-Marquardt**: for sums of squares; blends Gauss-Newton and gradient descent.
- **Augmented Lagrangian**: the method used for constraints here (not SLSQP). The constraints are added to the objective with multipliers and a penalty, the inner problem is solved with BFGS, and the multipliers are updated until the constraints hold. It returns the multipliers.
- **Multi-start**: runs the local method from random points inside your bounds (or start ± range), groups the endings, and reports how often each was found. The same seed gives the same answer.
- **Gradient tolerance**: the search stops when the gradient is this small.

Gradients are exact: the formula is differentiated symbolically. If it contains min or max, central finite differences are used instead.

## How to read the answer

At a constrained optimum the gradient of f is not zero. Instead it is a combination of the constraint gradients, ∇f = Σ λ ∇c, and the λ are the multipliers. A multiplier tells you how much the best value would improve if that constraint were relaxed by one unit. The second-order check uses the Hessian: all eigenvalues positive means a minimum; mixed signs mean a saddle. With constraints it uses the Hessian of the Lagrangian restricted to the directions the active constraints allow.

## Worked example

Minimise (x - 3)² + (y - 2)² with x² + y² ≤ 4, x + 2y ≤ 3.2, x ≥ 0, y ≥ 0, starting at (0.5, 0.5). The answer is x = 1.88964, y = 0.65518, f = 3.04144 (scipy SLSQP gives the same), and both inequality constraints are active: the multipliers are 0.28037 for the circle and 1.16113 for the line (solving ∇f = Σλ∇c with numpy). Himmelblau's function (x² + y - 11)² + (x + y² - 7)² has four minima, at (3, 2), (-2.80512, 3.13131), (-3.77931, -3.28319) and (3.58443, -1.84813); the multi-start example finds all four.

## Many variables: sum and prod

Benchmark problems come in any size, so you can write a sum or product over an index. `sum(i, 1, 19, 100*(x[i+1] - x[i]^2)^2 + (1 - x[i])^2)` is the 20-variable Rosenbrock function: inside the brackets `i` stands for each whole number from 1 to 19, and `x[i+1]` means the variable `x` followed by that number (`x[3]` is `x3`). `prod(i, 1, 5, x[i])` multiplies instead, sums can sit inside sums, and they work in constraints too, such as `sum(i, 1, 5, x[i]) = 1`. The page expands them into a plain formula before solving, so gradients stay exact. Up to 50 variables are allowed. L-BFGS-B, BFGS and conjugate gradient handle 50 comfortably (the 50-variable Rosenbrock function reaches x = 1 to 1e-8 in well under a second); Nelder-Mead works but warns above 12 variables because it is slow and often stalls there.

## Limits

scipy and MATLAB also offer trust-region and interior-point solvers, sparse problems, integer variables, automatic differentiation of code, and callbacks. This tool handles up to 50 variables, formulas rather than code, and local methods (the multi-start search is a heuristic, not a proof of a global optimum). Maximise by minimising the negative. Check that a constrained problem is feasible: the augmented Lagrangian reports the remaining violation instead of hiding it.

## FAQs

**Why did the method say it cannot handle constraints?** BFGS, conjugate gradient and Nelder-Mead have no constraint support here. Choose the augmented Lagrangian.

**Why is the gradient not zero at my constrained optimum?** That is correct. Look at the Lagrangian stationarity value instead, which should be near zero.

**The answer depends on the start.** Your function has several minima. Use multi-start and compare the values of f.

**What if the formula has a log or square root?** Add bounds so the search stays where the formula is defined; otherwise you get a plain message that the search left that region.
