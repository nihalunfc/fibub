---
name: Continuation solver
num: 3970
shelf: science
code: T1671
section: applied-mathematics
title: "Continuation solver: bifurcation diagrams, folds and Hopf points of ODE equilibria online"
summary: "Type a system of 1 to 4 ODEs with parameters and follow its equilibria along a parameter, with stability, folds, Hopf points (with the sign of the first Lyapunov coefficient), branch points, and two-parameter fold and Hopf curves."
seoTitle: "Continuation solver: bifurcation diagram online"
seoDescription: "Free bifurcation analysis: pseudo-arclength continuation of equilibria, fold, Hopf and branch points, and two-parameter curves, in your browser."
status: live
ads: true
order: 3968
icon: curve
works: offline
updated: 2026-12-08
related: [ode-solver, catastrophe-theory, chaos-explorer, delay-equations, equation-discovery]
sources:
  - "Keller, H. B. (1977), Numerical solution of bifurcation and nonlinear eigenvalue problems, in Applications of Bifurcation Theory (pseudo-arclength continuation). Doedel, E. J. et al., AUTO; Dhooge, A. et al. (2003), MatCont, ACM Transactions on Mathematical Software 29, 141-164 (defining systems of fold and Hopf curves)."
  - "Kuznetsov, Y. A. (2004), Elements of Applied Bifurcation Theory, 3rd ed., Springer (first Lyapunov coefficient, cusp, Bogdanov-Takens and generalised Hopf points)."
  - "Checked against exact results: the folds of x^3 - x + p at p = +-2/(3 sqrt 3), the Lorenz pitchfork at r = 1 and Hopf at r = sigma(sigma + b + 3)/(sigma - b - 1) = 24.7368, the Brusselator Hopf at b = 1 + a^2 with its Lyapunov coefficient from a sympy evaluation of the same formula, the cusp fold curve 4 beta^3 = 27 mu^2, and the fold points of a reactor model against scipy. The example systems are textbook models."
flow:
  - { icon: pencil, label: "Equations" }
  - { icon: curve, label: "Follow" }
  - { icon: target, label: "Find points" }
  - { icon: chart, label: "2 parameters" }
---

## What it does

A model's behaviour changes as a parameter changes: an equilibrium disappears at a fold, a branch splits in a pitchfork, an oscillation appears at a Hopf bifurcation. Researchers use AUTO or MatCont to follow these changes. This tool does the everyday core in the browser. Type a system x' = f(x, p) of one to four equations and give the parameters; the tool finds an equilibrium by Newton's method, then follows the branch with pseudo-arclength continuation, so it goes smoothly round folds where the branch turns back. Stability comes from the eigenvalues of the Jacobian: solid curves are stable, dashed are unstable.

It finds and locates folds (limit points), Hopf points with the frequency and the sign of the first Lyapunov coefficient (supercritical or subcritical), and branch points, where it can switch onto the other branches. A fold or Hopf point can then be continued in a second parameter, drawing the curve that bounds the regions of different behaviour, and marking cusp, Bogdanov-Takens and generalised Hopf points. To simulate what happens at a chosen parameter use the [[ode-solver]], to see the cusp geometry look at [[catastrophe-theory]], and for the chaotic dynamics beyond a Hopf point try the [[chaos-explorer]].

## How to use it

1. Pick an example or choose "My own system". Type one equation per line as x' = ... and the parameters as name = value, for example mu = 0, beta = 1.
2. Give a starting state near an equilibrium (it is corrected to an exact one), the parameter to continue in and its From and To range.
3. Read the diagram: stable parts solid, unstable dashed; squares are folds, diamonds Hopf points, triangles branch points. The table lists each point with the parameter value, the state and the details. Drag the slider to read the eigenvalues at any point on the branch.
4. Under two-parameter continuation choose a fold or Hopf point, a second parameter and its range, and press Continue. The curve is added to the plot; add more or clear them.

## What each setting does

- **Vertical axis**: one variable, or the norm of the whole state.
- **From and To**: the parameter range. The continuation stops there.
- **Follow the other branches**: at each branch point, find the second branch that crosses (for a pitchfork, the two new branches) and follow it.
- **Second parameter and its range**: for the two-parameter curve. The first parameter may range a little beyond the range of the diagram.

## The method

Equilibria satisfy f(x, p) = 0. Unknowns (x, p) lie on a curve; each step predicts along the tangent and corrects with Newton's method on f = 0 together with the arclength condition, and the step size adapts to the Newton convergence. The Jacobian comes from fourth-order finite differences. A fold is where the p-component of the tangent changes sign; a branch point where the Jacobian's determinant changes sign without that; a Hopf point where a complex pair of eigenvalues crosses the imaginary axis; each is then located by bisection along the branch. Two-parameter curves solve the bordered systems f = 0, J v = 0 (fold) and f = 0, J(v1 + i v2) = i omega (v1 + i v2) (Hopf) by the same method. The first Lyapunov coefficient uses Kuznetsov's formula with the eigenvector scaled to unit length.

## Worked example

The cusp normal form x' = mu + beta x - x^3 with beta = 1 has equilibria on an S-shaped curve with folds at mu = +-2/(3 sqrt 3) = +-0.384900. The tool finds them to ten digits, and the two-parameter fold curve satisfies 27 mu^2 = 4 beta^3 to 1e-14 and ends at a cusp at the origin. For the Lorenz system with sigma = 10 and b = 8/3, the origin loses stability at the pitchfork r = 1, and each convective branch has a Hopf point at r = 24.7368 with omega = 9.6245 and a positive Lyapunov coefficient, so it is subcritical. The Brusselator with a = 1.5 has its Hopf point at b = 1 + a^2 = 3.25 with l1 = -0.2576, supercritical.

## Limits

AUTO and MatCont also continue periodic orbits (and their folds, period doublings and torus bifurcations), homoclinic orbits, boundary-value problems and delay equations, and compute normal-form coefficients for more codimension-2 points. This tool follows equilibria only, up to four equations, with finite-difference derivatives, so it is best for smooth, moderately scaled systems; a cusp or Bogdanov-Takens point is detected from the curve's test functions and is not refined by a special defining system. Branch switching is available at branch points of the one-parameter diagram, one level deep.

## FAQs

**Why does the diagram stop before the end of my range?** The branch may leave the range of the parameter, grow beyond 1e7 or turn back sharply. Widen the range or give a starting state on another branch to find it.

**Why is my Hopf point not marked?** It needs a complex pair of eigenvalues crossing the imaginary axis between two steps. Systems with one equation have no Hopf points.

**What is the first Lyapunov coefficient for?** Its sign tells whether the oscillation born at the Hopf point is stable (negative, supercritical) or unstable (positive, subcritical), which decides whether the equilibrium loses stability gently or with a jump.

**Is my system uploaded?** No. Everything runs in your browser and works offline.
