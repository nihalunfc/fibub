---
name: Conformal maps
num: 3434
shelf: science
code: T1340
section: geometry-and-topology
title: "Conformal maps: see a grid or picture under w = f(z), the Joukowski airfoil and lift, and polygon maps (free)"
summary: "Watch a grid or a face go through a complex function and check that angles are preserved, then see the Joukowski airfoil with flow lines and lift from the Kutta condition, and Schwarz-Christoffel polygon maps."
seoTitle: "Conformal mapping visualiser: Möbius, Joukowski airfoil"
status: live
ads: false
order: 3434
icon: curve
works: offline
updated: 2026-12-07
related: [complex-plotter, poincare-disk, field-line-plotter, equation-atlas, riemann-surfaces, minimal-surfaces, circle-inversion]
sources:
  - "Joukowski map, Kutta condition and the lift formula L = rho U Gamma with Gamma = 4 pi U R sin(alpha + beta): Anderson, Fundamentals of Aerodynamics, chapter 3 and Milne-Thomson, Theoretical Hydrodynamics, chapter 6."
  - "Schwarz-Christoffel formula and the rectangle and triangle examples: Driscoll and Trefethen, Schwarz-Christoffel Mapping (Cambridge, 2002), chapters 1 and 2. K(1/2) = 1.8540746773 from the NIST DLMF (19.6)."
  - "Checked in the site's tests: flat plate C_L = 2 pi sin(alpha); the pressure integral around the outline equals rho U Gamma; Moebius cross-ratio invariance; z squared doubles the angle at 0."
flow:
  - { icon: sliders, label: "Pick a map" }
  - { icon: curve, label: "See picture" }
  - { icon: pointer, label: "Tap angles" }
  - { icon: check, label: "Check" }
---

## What it does

A complex function w = f(z) takes every point of the plane to another point. When f is analytic (complex-differentiable) and f′(z) is not zero, the map is **conformal**: it turns a tiny square into a tiny square (a little bigger or smaller and rotated) and keeps the angle between any two curves exactly the same. That is why a grid of horizontal and vertical lines comes out as a curved grid that still crosses at right angles.

This tool has three views. **Map a picture** shows a grid, circles and rays, or a face, in the z plane on the left and its image on the right, for Möbius maps, z², 1/z, eᶻ, log z, √z, sin z, the Joukowski map and your own formula. Tap a point to measure the angle before and after, and the local magnification |f′|. **Airfoil and lift** carries the flow past a circle to the flow past a wing with w = ζ + 1/ζ, picks the circulation that satisfies the Kutta condition at the sharp trailing edge, and reports lift. **Polygon** uses the Schwarz–Christoffel formula to map the upper half plane onto a rectangle or a triangle. It does not do general polygons (that needs a numerical parameter solver) or the exact Riemann map of an arbitrary region; it explains the Riemann mapping theorem instead. Use it with [[complex-plotter]] for colour pictures of the same functions, [[poincare-disk]] for the conformal model of the hyperbolic plane, and [[field-line-plotter]] for the electric and flow fields that conformal maps solve.

## How to use it

1. Choose a map and a picture. For a Möbius map, edit the four complex numbers a, b, c, d.
2. Tap the left picture. Two short arrows (horizontal and vertical) are drawn there and their images on the right; the result box gives the angle after the map.
3. Switch to **Airfoil and lift**, pick an example or drag the circle's centre and the angle of attack. The result gives circulation, lift per metre of span, the lift coefficient and the fastest surface speed.
4. Switch to **Polygon**, pick the rectangle, and move k to change its shape.

## What each setting does

- **Critical points** (red dots): where f′ = 0, a pole or a branch point. There the map is not conformal; at a zero of f′ of order m angles are multiplied by m + 1 (z² doubles them at 0).
- **Circle centre (x, y)**: the circle must pass through ζ = 1 (the tool does this) and enclose 0. Moving it left thickens the airfoil, moving it up adds camber.
- **Angle of attack α**: the angle between the wind and the chord line.
- **k** (rectangle): sets the corners at ±K and ±K + iK′ with K = K(k), the complete elliptic integral.

## Worked example

Choose **Cambered airfoil, α = 5°** (circle centre −0.1 + 0.1i, wind 50 m/s). The circle has radius R = 1.1045 and β = 5.194°. The Kutta condition gives Γ = 4π·50·R·sin(5° + 5.194°) = 122.83. Lift per metre of span is ρUΓ = 1.225 × 50 × 122.83 = 7523 N/m for a unit that is one metre (chord ≈ 4.03), a lift coefficient of 1.218. The same angle on the **flat plate** gives C_L = 2π sin 5° = 0.5476, the thin-airfoil value every aerodynamics course derives.

## Cross ratio and angle units (for code users)

`crossRatio(z1, z2, z3, z4)` accepts the point at infinity as `null` (what `mobApply` returns at a pole) and returns the limit: for w = 1/z the points 0, 1, 2, 3 go to infinity, 1, 1/2, 1/3, and the cross ratio is 4/3 before and after. Two points at infinity are the same point, so that case throws. `imageAngle()` returns `angle` and `before` in degrees (kept for compatibility) and `angleRad` and `beforeRad` in radians, which is what every other angle in the library uses.

## Broken and edge cases

- **z² at 0** doubles angles; **√z** and **log z** have branch cuts and a point where they fail; **sin z** fails at π/2.
- **conj(z)** keeps angle size but flips orientation (anticonformal); **x + 2iy** and **z|z|** are not conformal at all, and the angle test shows it.
- **α = 25°** in the airfoil: ideal flow predicts more lift, a real wing stalls and the flow separates; ideal flow also predicts zero drag.
- **A circle that does not enclose the origin** is not a valid wing.

## FAQs

**What does conformal mean?** Angle-preserving and orientation-preserving. Locally the map is just a rotation and a scaling by |f′(z)|.

**Why is the lift ρUΓ?** The Kutta–Joukowski theorem. The tool checks it by integrating the pressure all round the outline, which gives the same number.

**Can every region be mapped to a disc?** Every simply connected region except the whole plane can (the Riemann mapping theorem). A ring cannot, because it has a hole.

**Is anything uploaded?** No. Everything is computed in your browser and works offline once loaded.
