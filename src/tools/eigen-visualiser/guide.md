---
name: Eigen visualiser
num: 3303
shelf: science
code: T1284
section: pure-mathematics
title: "Eigenvalue and eigenvector visualiser: see eigenvectors, SVD, the power method and the trace-determinant plane (free)"
summary: "Type a 2 by 2 or 3 by 3 matrix and see the unit circle or sphere turn into an ellipse or ellipsoid, the eigenvectors that only stretch, the SVD as turn-stretch-turn, the power method, the flow dx/dt = Ax and the trace-determinant plane. Free, in your browser."
status: live
ads: false
order: 3303
icon: sigma
works: offline
updated: 2026-12-06
related: [matrix-transform, matrix-calculator, ode-solver, function-grapher, chaos-explorer, vector-field-plotter, tensor-fields, equation-atlas, random-matrices, graph-spectra]
sources:
  - "Standard linear algebra: characteristic polynomial, Jacobi eigen-solver for symmetric matrices, the closed-form 2 by 2 SVD, the power method and the trace-determinant classification of linear systems (for example Strang, Linear Algebra and Its Applications; Strogatz, Nonlinear Dynamics and Chaos). Drawings are fibub's own."
  - "Checked against hand-worked cases: Fibonacci matrix (eigenvalues 1.618 and -0.618, rate 0.382), symmetric 3 by 3 (2 + sqrt 2, 2, 2 - sqrt 2), Jordan block perturbation (change 1e-8 moves eigenvalues 1e-4)."
flow:
  - { icon: sliders, label: "Matrix" }
  - { icon: curve, label: "See it move" }
  - { icon: check, label: "Read values" }
  - { icon: download, label: "PNG/CSV" }
---

## What it does

A matrix moves every point of the plane (or of space). Most directions get turned, but a few special ones, the **eigenvectors**, only get stretched or flipped, by a factor called the **eigenvalue**. This page shows that picture for any 2 by 2 or 3 by 3 matrix you type. It draws the unit circle (or sphere) and what the matrix makes of it, an ellipse (or ellipsoid), with the eigenvector lines on top and the ellipse's own axes, the **singular vectors**, in black.

Below that you get the **SVD** as three animated steps (turn, stretch along the axes, turn again), the **power method** (multiply again and again and watch the direction settle on the dominant eigenvector, with the predicted rate |λ2/λ1|), the **flow** dx/dt = Ax drawn as a phase portrait, the **characteristic polynomial** with its roots marked, and the **trace-determinant plane** with your matrix as a dot among the labelled regions (saddle, node, spiral, centre). This is the eigen-focused research view; for just applying a matrix to a shape see [[matrix-transform]], and for the arithmetic (inverse, determinant, products) use the [[matrix-calculator]]. The flow picture is the same as the paths of a linear system in the [[ode-solver]].

## How to use it

1. Choose **2 × 2** or **3 × 3** and an **Example**, or type your own entries. Entries can be numbers or short formulas such as 1/3 or cos(pi/4).
2. Read **The numbers**: eigenvalues with their unit eigenvectors, trace, determinant, singular values and the condition number. Coloured pills warn about defective, complex, singular and nearly-defective matrices.
3. Drag the **direction** slider (or tap the picture) to see that Ap lines up with p only on the eigenvector lines. In 3D, drag to turn the picture.
4. Press **Play** under the SVD to watch the three steps, or slide through them.
5. In the power method pick a start direction and the number of steps. The chart is on a log scale, so a straight line means a steady rate.
6. In **How fragile are the eigenvectors?** add a small number to one entry and see how far the eigenvalues and directions move.
7. Download a **PNG** of the main picture or a **CSV** of the eigenvalues, vectors and singular values.

## What each part means

- **Eigenvalues λ**: roots of det(λI − A). They add up to the trace and multiply to the determinant.
- **Singular values σ**: the lengths of the ellipse's semi-axes. Their ratio σ1/σn is the condition number, how lopsided the stretching is.
- **Power method**: x(k+1) = A x(k), then scale to length 1. The error shrinks by about |λ2/λ1| each step, so a ratio near 1 is slow.
- **Flow**: solutions of dx/dt = Ax. Real parts of the eigenvalues decide growth or decay, imaginary parts the turning.

## Worked example

Open **Fibonacci** (rows 1, 1 and 1, 0). The trace is 1 and the determinant −1, so the eigenvalues solve λ² − λ − 1 = 0: 1.618034 (the golden ratio) and −0.618034. The determinant is negative, so the trace-determinant dot sits under the axis in the saddle region. The power method starts from any direction and converges to the eigenvector (0.8507, 0.5257); the rate is 0.618034 / 1.618034 = 0.381966, so each step cuts the error to about 38%: after 8 steps the angle error has dropped by a factor of about 4.5 × 10⁻⁴. Multiplying (1, 0) repeatedly gives Fibonacci numbers whose ratios approach 1.618.

## The broken cases

- **Defective (Jordan block)**, rows 1, 1 and 0, 1: eigenvalue 1 twice but only one eigenvector. The matrix cannot be diagonalised, the power method crawls like 1/k, and a tiny change of size ε moves the eigenvalues by about √ε (1e-8 gives 1e-4).
- **Complex eigenvalues** (rotation by 45 degrees): no real line stays put, so there are no dashed eigenvector lines. The eigenvalues are cos 45° ± i sin 45°.
- **Zero determinant**, rows 1, 2 and 2, 4: the circle collapses to a line segment; one eigenvalue and one singular value are 0, and the matrix cannot be undone.
- **Nearly defective**: the eigenvalues are different but the eigenvectors almost parallel. The condition number of the eigenvector matrix is huge, so eigenvectors computed from slightly wrong data can be far off.

## What it cannot do

Matrices only up to 3 by 3, with real entries. The flow and trace-determinant pictures need 2 by 2 (the 3D case has no single picture). For a 3 by 3 matrix with complex eigenvalues the page lists them but draws only the real eigenvector lines. Eigenvalues of a repeated or defective 3 by 3 matrix are clustered within a tolerance, so a matrix within about 1e-4 of defective is treated as defective.

## Frequently asked questions

**Why do symmetric matrices look nicer?** Their eigenvectors are perpendicular and equal their singular vectors, so the dashed lines and the black axes coincide.

**What is a negative singular value in the SVD animation?** The page keeps both turns as proper rotations, so when the determinant is negative the second stretch is negative: it also flips.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline once the page has loaded.
