---
name: Modular forms
num: 3621
shelf: science
code: T1397
section: pure-mathematics
title: "Modular forms: j-invariant, Eisenstein series, Delta and eta on the upper half plane (free)"
summary: "Colour the upper half plane by Klein’s j, the Eisenstein series E4 and E6, the discriminant Delta and Dedekind eta. See the modular group tile the plane, the q-expansions, and where the series stops converging."
status: live
ads: false
order: 3621
icon: wave
works: offline
updated: 2026-12-07
related: [complex-plotter, elliptic-curves, poincare-disk, conformal-maps, number-theory-toolkit]
sources:
  - "Definitions and q-expansions of E4, E6, Delta and j: Serre, A Course in Arithmetic, chapter VII; Apostol, Modular Functions and Dirichlet Series in Number Theory, chapters 1 and 3. j = 1728 E4^3/(E4^3 - E6^2) = 1/q + 744 + 196884 q + 21493760 q^2 + ..."
  - "Ramanujan's tau function and the congruence tau(p) = sigma_11(p) mod 691: Ramanujan 1916; Serre chapter VII. Special values j(i) = 1728, j(rho) = 0, j((1+sqrt(-163))/2) = -640320^3: Cox, Primes of the Form x^2 + ny^2, chapter 3. All checked in the site's tests."
flow:
  - { icon: sliders, label: "Pick a form" }
  - { icon: curve, label: "See tiles" }
  - { icon: pointer, label: "Tap a point" }
  - { icon: check, label: "Check" }
---

## What it does

A **modular form** is a complex function f(τ) on the upper half plane (Im τ > 0) that transforms in a neat way when you move τ by a matrix of the modular group: f((aτ + b)/(cτ + d)) = (cτ + d)ᵏ f(τ) for whole numbers a, b, c, d with ad − bc = 1. The number k is the *weight*. These functions are at the heart of number theory: Wiles' proof of Fermat's last theorem went through them, and the coefficients of their q-expansions count things such as the ways to write a number as sums of squares.

This tool colours the upper half plane by five classic examples: **Klein's j** (weight 0, takes every value once on a tile), **E₄** and **E₆** (the Eisenstein series), **Δ** (weight 12, never zero) and **Dedekind's η**. Colour shows the angle of the value, lightness its size, black lines are the edges of the tiles. The plane is tiled by copies of the *fundamental domain*, the strip |Re τ| ≤ 1/2 above the unit circle; the maps τ → τ + 1 and τ → −1/τ (called T and S) move one tile to another and the function repeats. You can apply S and T to a matrix and watch its tile move, switch to the unit disk, tap any point for the value and a check of the transformation rule, and see the q-expansions with exact coefficients. It does not do modular forms for smaller groups such as Γ₀(N) and it does not compute Hecke eigenvalues. Use it with [[complex-plotter]] for any other function, [[elliptic-curves]] where j describes curves, and [[poincare-disk]] for the same tiling geometry.

## How to use it

1. Pick an example, or choose a function and the half-plane or disk picture.
2. Tap a point to read τ and the value. Drag to move the view; Zoom in goes toward the real axis.
3. Type a matrix (a, b, c, d) with a·d − b·c = 1 or press S and T. The tile with the red edge is the image of the fundamental domain.
4. Untick "Move τ into the fundamental domain first" to see what the plain q-series does.

## What each setting does

- **Move τ into the fundamental domain first**: the picture uses S and T to bring each point to the tile, where q = e^(2πiτ) is tiny (|q| < 0.0044) and a few terms are exact. This is how the tool stays accurate right down to the real axis.
- **Terms of the q-series** (when the box is off): how many terms are added.
- **Show the tiling**: the black tile edges.

## Worked example

Tap τ = i in **j(i) = 1728 and j(ρ) = 0**: the readout gives j(i) = 1728 (= 12³) and at ρ = −1/2 + i√3/2 the value is 0. With the matrix [2 1; 5 3] typed in, the modularity check at your tapped point shows weight-k values that agree to 8 digits.

## Broken and edge cases

- **Natural boundary.** Untick the reduction box: the q-series Σ τ(n)qⁿ converges only for |q| < 1, and |q| = e^(−2π Im τ) tends to 1 at the real axis. The plain sum becomes noise there, and no analytic continuation exists past the axis.
- **The cusp.** As Im τ → ∞ the function j grows like 1/q and the picture turns white; j has a simple pole there.
- **Rational points** on the axis are cusps too: j blows up at each.

## FAQs

**Why is 196884 special?** The coefficient 196884 = 1 + 196883 in j was the first hint of “monstrous moonshine”, tying j to the Monster group.

**How accurate is the value?** About 10 digits above the axis; tests compare with Γ(1/4) closed forms for E₄(i) and η(i).

**Is anything uploaded?** No, everything runs in your browser and works offline once loaded.
