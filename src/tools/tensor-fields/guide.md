---
name: Tensor fields
num: 3304
shelf: science
code: T1285
section: applied-mathematics
title: "Tensor field visualiser: ellipses, principal directions and hyperstreamlines for stress, strain and metric tensors (free)"
summary: "Draw a 2D symmetric tensor field as ellipses, principal-direction crosses and hyperstreamlines. Stress round a hole, point loads, strain from a displacement, Hessians and map-projection (Tissot) ellipses, with degenerate points marked. Free, in your browser."
status: live
ads: false
order: 3304
icon: orbit
works: offline
updated: 2026-12-06
related: [vector-field-plotter, matrix-calculator, matrix-transform, function-grapher, vector-lab-3d, eigen-visualiser, surface-plotter, equation-atlas, tensor-calculator]
sources:
  - "Kirsch solution for a circular hole in a plate under uniaxial tension (classical elasticity, 1898); Flamant solution for a point load on a half-plane (1892); Tissot indicatrix and the standard Mercator, equirectangular, Lambert cylindrical equal-area and Mollweide projection formulas (Snyder, Map Projections: A Working Manual, USGS 1987). Drawings are fibub's own."
  - "Checked against the closed forms: stress concentration factor 3 at the hole, Flamant radial stress -2P/(pi r), Mercator cosh^2(y), and det = 1 for the equal-area maps."
flow:
  - { icon: pencil, label: "Type tensor" }
  - { icon: orbit, label: "Glyphs" }
  - { icon: target, label: "Tap a point" }
  - { icon: download, label: "PNG/CSV" }
---

## What it does

A tensor is a machine that turns one direction into another: stress turns a surface direction into a force, strain describes how a material is stretched, a map's metric says how a small circle on Earth is distorted. In 2D a symmetric tensor is just three numbers at every point, T = [[a, b], [b, c]], and the useful facts are its two **eigenvalues** (how big) and **principal directions** (which way). This page draws that for a whole field.

Each point gets an **ellipse** whose axes lie along the principal directions and whose lengths follow the eigenvalues, with a **cross** on top: blue arms for positive eigenvalues (tension), orange for negative (compression). **Hyperstreamlines** follow the major direction (solid) or the minor direction (dashed) like the grain of wood. An **overlay** colours the plane by trace, determinant, von Mises stress, the largest shear, or anisotropy. **Degenerate points**, where both eigenvalues are equal and no direction is preferred, are marked as wedges (+½) or trisectors (−½); these are the broken points of every tensor field. To explore the matrices themselves, use the [[eigen-visualiser]]; for vector fields the [[vector-field-plotter]]; and for second derivatives of a surface see the [[function-grapher]].

## How to use it

1. Pick an **Example**, or choose how to give the tensor: **Three formulas** (Txx, Txy, Tyy), **Strain from u, v** (type how each point moves) or the **Hessian of f** (type a function).
2. Single letters other than x and y become sliders. r and th are the polar radius and angle, handy for stress round a hole. **Helper lines** let you name pieces, one per line, so long formulas stay readable.
3. Choose an **Overlay** and which glyphs and lines to draw. Drag to move, scroll or press **+ / −** to zoom.
4. Tap a point to read the tensor, eigenvalues, directions, trace, determinant, von Mises stress and anisotropy there.
5. Download a **PNG** or a **CSV** of a 25 by 25 grid.

## What each setting does

- **Ellipses and Principal crosses**: turn either off for a cleaner picture. For map projections only ellipses are shown, sized by the square roots of the eigenvalues, which is how Tissot ellipses are drawn.
- **Von Mises** is the equivalent stress sqrt(a² − ac + c² + 3b²) for a thin plate, used to judge when ductile metal yields.
- **Anisotropy** is (λ1 − λ2) / (|λ1| + |λ2|): 0 for a round ellipse, 1 for a line.
- **Degenerate points** are searched by Newton's method on the two numbers (a − c)/2 and b, which are both zero only when the eigenvalues are equal. The index comes from how far the major direction turns on a small circle round the point.

## Worked example

Open **Stress round a hole (Kirsch)** with s = 1 and a = 1: a large plate pulled along x by stress s with a round hole of radius a. Just above the top of the hole the stress along x is almost 3, three times the pull far away. That stress concentration factor of 3 is exact and classic. Set the overlay to von Mises and the bright ring shows where the metal would yield first. In **Mercator map: Tissot ellipses**, the ellipses are all circles (every point is degenerate) but cosh²(y) times larger: at y = 1 the tensor is 2.38 times bigger, so lengths there are stretched by 1.54.

## The broken cases

- **Wedge and trisector**: the simplest tensors with a degenerate point, the matrix with rows (x, y) and (y, −x) and its mirror. The direction field turns half a turn once round: index +½ for the wedge, −½ for the trisector.
- **Point load (Flamant)**: the stress is infinite under the load, so any real material yields there.
- **Equirectangular and Mollweide maps**: the stretch becomes infinite at the poles.
- **Monkey saddle Hessian**: the surface is flat to second order at the origin, giving a trisector.

## What it cannot do

Only 2D symmetric tensors are drawn. Real stress and strain are 3D: six numbers, three principal values, ellipsoids. The 2D view is exact for a thin plate or a flat slice, and it cannot show shear out of the plane or the third principal stress. Antisymmetric parts (rotation) and tensors of higher rank are not covered. Degenerate points lying along a whole line are not listed, only isolated ones.

## Frequently asked questions

**Why is part of the picture blank?** The formula is undefined there (a square root of a negative, a division by zero). Inside the hole and outside a map's outline that is deliberate.

**Are strain and Hessian exact?** They use central differences, good to about 6 digits.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline once the page has loaded.
