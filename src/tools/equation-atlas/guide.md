---
name: Equation atlas
num: 3294
shelf: science
code: T1275
section: pure-mathematics
title: "Equation atlas: what kind of equation is this? Classify any equation and see every family of equations"
summary: "Type any equation and see what type it is (curve, surface, ODE, PDE, recurrence, inequality, series ...) with a preview and the right tool. Or browse every family with a picture."
seoTitle: "Equation atlas: classify and visualise any equation"
status: live
ads: true
order: 3294
icon: sigma
works: offline
updated: 2026-12-08
related: [function-grapher, ode-solver, slope-field, chaos-explorer, symbolic-algebra, complex-plotter, vector-field-plotter, pde-explorer, surface-plotter, broken-functions, inequality-plotter, transform-visualiser, riemann-surfaces, equation-finder, elliptic-curves, conformal-maps, catastrophe-theory, zeta-explorer, galois-solvability, differential-forms, optimiser-paths, random-polynomials, mandelbrot-anatomy, algebraic-curves, rotations-3d, prime-races]
sources:
  - "Standard classifications: order and linearity of ODEs and PDEs, the discriminant B² − 4AC (eigenvalue signs of the coefficient matrix) for second-order PDEs, Abel-Ruffini for quintics, Hadamard's definition of a well-posed problem."
  - "Previews use fibub's own numerical methods (Runge-Kutta, Euler-Maruyama, contour tracing); all drawings are fibub's own."
flow:
  - { icon: pencil, label: "Type it" }
  - { icon: search, label: "Classify" }
  - { icon: curve, label: "Preview" }
  - { icon: link, label: "Open tool" }
---

## What it does

The Equation atlas answers one question: "what kind of equation is this, and where can I see it?" It has two parts.

**Type any equation.** The box reads what you type and says what it is: a function y = f(x), a curve F(x, y) = 0, a polar or parametric curve, a surface z = f(x, y), an implicit surface, an inequality, a complex function w = f(z), a vector field, an ordinary differential equation (with its order, and whether it is linear), a partial differential equation (heat, wave or Laplace type, from the discriminant), a recurrence, a series, a matrix problem, a system of equations, a Diophantine equation, a functional equation, an integral equation, a delay, stochastic or fractional equation, or an iterated map. Where it can, it draws a small live preview: the curve, a slope field or solution, a few random paths, the partial sums, the region an inequality describes. A big button then opens the fibub tool that draws it properly.

**Browse the atlas.** Forty-odd families of equations, each with a small drawing, its general form, one line on what it means visually and the right tool: algebraic equations from linear to quintic (and why a quintic has no formula), transcendental and Diophantine equations, ODEs from first order to chaotic, PDEs of each type, integral, delay, stochastic and fractional equations, complex and matrix equations, iterated maps, inequalities, and the broken ones: no solution, infinitely many, ill-posed, chaotic, blow-up and singular.

Nothing is sent anywhere; everything runs in your browser. To plot what you find, open the [[function-grapher]]; for differential equations go to the [[ode-solver]] or the [[slope-field]], and for iteration the [[chaos-explorer]].

## How to use it

1. Type an equation, or tap one of the example chips. Use ^ for powers, * between letters, y' or dy/dx for derivatives, u_t and u_xx for partial derivatives and ; between equations.
2. Read the label and the plain-English facts. The preview shows the shape.
3. Press the big button to open the tool. Tools do not fill themselves in yet, so press Copy equation first and paste it there.
4. Or scroll to the atlas, choose a group or search ("heat", "chaos"), and press Classify it on any card to see how that family reads.

## What it can and cannot do

It reads the form of the equation; it does not solve it. Classification is by pattern, so unusual notation can be missed, and it will say so instead of guessing. Previews set any extra letters to 1 and draw one solution only. It cannot do layout-perfect typesetting (LaTeX), and it does not know named functions beyond the usual ones (sin, cos, exp, ln, sqrt and so on).

## Worked example

Type `u_t = u_xx`. The atlas reads a second-order linear PDE in t and x, and works out the coefficient matrix of the highest derivatives: only u_xx appears, so one eigenvalue is zero and the type is parabolic: the heat equation. Type `u_tt = 4 u_xx` and one eigenvalue is positive and one negative: hyperbolic, the wave equation. Type `u_xx + u_yy = 0` and both are positive: elliptic, Laplace's equation. For `y' = -2y` it says order 1, linear, autonomous, and opens the slope field; for `x^2 - 5x + 6 = 0` it finds the roots 2 and 3.

## Open the tool with your equation already typed in
When the atlas points at a tool that can take a formula from the address (the graphing calculator, the complex plotter, the 3D surface plotter, the vector field plotter and the slope field), the **Open** button and the "Also" links carry your equation, so the page opens drawn. The atlas tidies it first: an equation in x alone such as e^x = 3x opens as two curves y = e^x and y = 3x (the crossings are the solutions), `w = z^2 - 1` opens the complex plotter with z^2 - 1, `F = (y, -x)` fills the two boxes of the vector field plotter and y' = x - y fills the slope field. Tools that need more than one formula box, such as the PDE explorer, open as before and you paste the equation in.

**Worked example.** Type `e^x = 3x`, press Open: [[function-grapher]] shows y = e^x and y = 3x, and the key points table lists the two crossings at x ≈ 0.619 and x ≈ 1.512.

## FAQs

**What does "broken" mean?** An equation is broken when asking it for a solution goes wrong: no solution exists (x² + 1 = 0 over the reals), infinitely many do, the answer jumps around when the data change slightly (ill-posed in Hadamard's sense), tiny changes grow without limit (chaos), or the solution itself ceases to exist (y' = y² at t = 1).

**Why no big arrow for some equations?** Some types, such as delay or fractional equations, have no fibub tool yet. The atlas says so and points to the nearest one.

**Is the type always certain?** For common forms, yes. Anything it cannot read gets a message, never a wrong label.
