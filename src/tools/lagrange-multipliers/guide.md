---
name: Lagrange multipliers
num: 3619
shelf: science
code: T1395
section: applied-mathematics
title: "Lagrange multipliers: see where the gradients line up, with KKT and shadow prices (free)"
summary: "Type f(x, y) and a constraint g(x, y) = c. See the contour lines, the constraint curve and every point where the gradients are parallel, with the multiplier λ, inequality constraints (KKT) and the three-variable case as numbers."
status: live
ads: false
order: 3619
icon: target
works: offline
updated: 2026-12-07
related: [optimisation-solver, function-grapher, calculus-of-variations, vector-field-plotter, derivative-slope, optimiser-paths]
sources:
  - "Lagrange multipliers and the Karush–Kuhn–Tucker conditions: Boyd and Vandenberghe, Convex Optimization (2004), chapter 5; Nocedal and Wright, Numerical Optimization (2006), chapter 12."
  - "Checked in tests/eqviz2/lagrange-multipliers.mjs against closed forms: x²+y² on x+y=2 (point (1,1), λ = 2), xy on a circle, x+y on the unit circle (√2, λ = 1/√2), the budget problem (f* = c²/8, λ = c/4 = df*/dc), the cusp y² = x³, xy = 1, KKT sign tests, and x+2y+3z on a sphere (±√14)."
flow:
  - { icon: pencil, label: "Type f, g" }
  - { icon: curve, label: "See curves" }
  - { icon: target, label: "Find points" }
  - { icon: scale, label: "Read λ" }
---

## What it does

Many problems ask for the biggest or smallest value of something while a rule must hold: the most area for a fixed fence, the cheapest mix for a required output. If the rule is g(x, y) = c and the thing to optimise is f(x, y), the best points are where a level curve of f just touches the curve g = c. There the two curves have the same direction, so the gradient of f points the same way as the gradient of g: ∇f = λ∇g. The number λ is the Lagrange multiplier.

This tool draws the contour lines of f, the constraint curve and every point where the two gradients line up, found by Newton's method from the curve itself. For each point it gives x, y, f, λ and whether it is a local minimum, a local maximum or neither. You can switch the constraint to g ≤ c or g ≥ c to see the KKT test (a boundary point counts only if λ has the right sign, and a point inside means the constraint is inactive with λ = 0). A second panel solves the same kind of problem in three variables as a table of numbers. To solve bigger, general optimisation problems with many variables, use the [[optimisation-solver]]; to explore f on its own first, try the [[function-grapher]].

## How to use it

1. Pick an example or type f and g using x and y, for example f = `x*y` and g = `x^2+y^2` with c = 2.
2. Choose Maximise or Minimise, and the type of constraint (equal, inside or outside).
3. Read the table. Tap a point on the picture or a row to select it: the orange contour is the level curve of f through it, and the blue and orange arrows (∇f and ∇g) lie on one line.
4. Drag the c slider. The selected point moves and f changes at the rate λ; the text under "What λ means" compares λ × 0.1 with the real change.

## What each setting does

- **g = c, g ≤ c, g ≥ c**: for ≤ and ≥ the allowed region is shaded. Boundary points pass KKT when λ has the right sign: for a maximum with g ≤ c, λ ≥ 0 (a bigger c can only help). Interior stationary points of f are tested too and have λ = 0.
- **Maximise / Minimise**: decides which points count as best, and the sign test for KKT.
- **View ±**: the square window used for drawing and for the search. Everything is found only inside it.

## Worked example

Maximise xy while x²+y² = 2. Four points line up the gradients: (1, 1) and (−1, −1) with f = 1 and λ = 1/2 (maxima), and (1, −1) and (−1, 1) with f = −1 and λ = −1/2 (minima). Now the budget example: maximise xy on 2x + y = 10. The best point is (2.5, 5) with f = 12.5 and λ = 2.5. The best value for a general c is c²/8, whose slope at c = 10 is 10/4 = 2.5, which is exactly λ. That is the shadow price: how much more you gain per extra unit of budget.

## FAQs

**What goes wrong?** The method has blind spots, and the examples show them. At a point where ∇g = 0 (the cusp of y² = x³) the condition ∇f = λ∇g cannot hold even if the best point is there, so such points are marked with a red cross and reported separately. On an unbounded problem (x + y on xy = 1) the stationary points are only local, and the tool warns when the curve in view goes beyond every point in the table. An empty constraint (x²+y² = −1) simply has no points.

**Does it prove the point is the global best?** No. It finds candidates and classifies each as a local minimum or maximum along the constraint. Compare their f values, and watch the warnings.

**How are derivatives found?** By tiny central differences of what you typed, so any formula works, but very sharp functions can fool it. Nothing is uploaded; everything runs in your browser.

**Three variables?** The lower panel handles f(x, y, z) with g(x, y, z) = c from a grid of starting guesses. It can miss points, so widen the search range to be safe.
