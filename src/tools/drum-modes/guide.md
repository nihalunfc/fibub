---
name: Drum modes
num: 3444
shelf: science
code: T1377
section: applied-mathematics
title: "Drum modes: see and hear how a drum vibrates (free)"
summary: "Compute the vibration modes of a circular, square, triangular, L-shaped or hand-drawn drum, compare them with the exact Bessel and sine results, and hear why two different drums can sound the same."
status: live
ads: false
order: 3444
icon: wave
works: offline
updated: 2026-12-07
related: [pde-explorer, eigen-visualiser, special-functions, fourier-visualiser, numerical-methods, ode-solver, soliton-explorer, spline-curves]
sources:
  - "Exact results: Dirichlet eigenvalues of a rectangle pi^2(m^2/a^2 + n^2/b^2), of the right isosceles triangle pi^2(m^2 + n^2) with m > n, and of the unit disc as squares of the zeros of Bessel functions (j01 = 2.404826, j11 = 3.831706, j21 = 5.135622, j02 = 5.520078)."
  - "L-shaped drum (three unit squares): first eigenvalue 9.6397238 (Trefethen and Betcke, Computing eigenvalues of the Laplacian on the L-shaped domain, SIAM Review 2006)."
  - "Kac, Can one hear the shape of a drum? (Amer. Math. Monthly, 1966); Gordon, Webb and Wolpert, Isospectral plane domains and surfaces via Riemannian orbifolds (Inventiones, 1992); Chapman, Drums that sound the same (Amer. Math. Monthly, 1995): the seven-half-square pair."
  - "Weyl's law (1911): N(lambda) ~ A lambda / 4 pi, with the perimeter term of Pleijel (1954)."
  - "Checked in tests/eqviz2/drum-modes.mjs: Bessel zeros to 12 digits; finite-difference eigenvalues of the square, rectangle, circle and triangle against the exact formulas; the L-shape value; second-order convergence; the two drums equal to nine digits."
flow:
  - { icon: sliders, label: "Shape" }
  - { icon: wave, label: "Modes" }
  - { icon: check, label: "Compare" }
  - { icon: target, label: "Break it" }
---

## What it does

A drum skin fixed at its edge can only vibrate in special patterns called modes. Each mode has its own pitch, and the lowest pitches are the square roots of the eigenvalues λ of the equation −Δu = λu with u = 0 on the edge. This tool computes those modes for a circle, a square, a rectangle, an ellipse, a right triangle, an L-shape, a ring, a stadium, a shape you paint yourself, and the famous pair of drums that sound identical.

For each mode you see the vibrating shape (warm where it is raised, cool where it is pressed down), the still shape, or the sand lines where the surface stays put (the idea of a Chladni pattern). A table compares every computed eigenvalue with the exact answer where one exists, such as the Bessel zeros for the circle (j₀₁ = 2.404826, j₁₁ = 3.831706) and π²(m² + n²) for the square. Press "Hear the drum" to play the lowest modes together. It runs entirely on your device. For the underlying wave equation, try the [[pde-explorer]]; for the matrix side, open the [[eigen-visualiser]] and [[special-functions]].

## How to use it

1. Pick an example or a shape. The first mode appears at once.
2. Tap a number under "The drum and its modes" to switch mode. Switch between Vibrating, Shape and Sand lines.
3. Move the sliders: grid detail (more cells is more accurate and slower) and shape settings such as the rectangle width.
4. Choose "Draw your own" to paint any shape out of squares, then watch the modes change.
5. Compare the computed and exact columns of the table; download a PNG or the eigenvalues as CSV.

## What each setting does

- **Grid detail**: cells per unit length. The error of the eigenvalue falls like the cell size squared, so doubling the detail makes it about four times smaller (except at a re-entrant corner, where it falls more slowly).
- **Vibrating / Shape / Sand lines**: the first animates the mode; the second freezes it; the third paints the places where the displacement is nearly zero, as sand does on a Chladni plate. (A real plate bends rather than stretches, so its exact pattern differs from a membrane's.)
- **Hear the drum**: plays pitches proportional to √λ, so the ratios between pitches are the real ones. A circular drum is not harmonic: its overtones are at ×1.59, ×2.14, ×2.30 of the lowest.

## Worked example

The unit circle's lowest eigenvalue is j₀₁² = 2.404826² = 5.7832, and the next two (a pair) are j₁₁² = 14.682. At 40 cells per unit the computed values are 5.78 and 14.67, within 0.1 % (the test checks this). Pitch ratios follow: √(14.682/5.7832) = 1.593. For the L-shape of three unit squares the first eigenvalue is 9.6397: the computed value at 60 cells per unit is 9.6476, and using the known error law h^(4/3) the extrapolated one is 9.6412. For the square, π²(1² + 2²) = 49.348 appears twice, as modes (1, 2) and (2, 1).

## FAQs

**What can it not do?** It treats thin membranes with fixed edges only (Dirichlet), on a square grid. It does not model plates, free edges, tension that varies, or sound radiated into the air. Curved edges are handled to second order for the circle and ellipse but the ring and stadium have a small staircase error.

**Can you hear the shape of a drum?** Mark Kac asked this in 1966. Gordon, Webb and Wolpert showed in 1992 that the answer is no: the two shapes in the tool have different outlines but exactly the same eigenvalues. You can still hear the area and the perimeter, by Weyl's law.

**Why is there a pair of equal eigenvalues?** A symmetric shape (a circle, a square) has modes that can be turned into one another, so they share a pitch. Break the symmetry (squash the circle) and the pairs split.

**Is anything sent anywhere?** No. All the calculations and sound run on your device.
