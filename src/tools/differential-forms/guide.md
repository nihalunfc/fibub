---
name: Stokes theorems
num: 3618
shelf: science
code: T1394
section: applied-mathematics
title: "Stokes theorems: check Green's theorem, flux and curl on any loop (free)"
summary: "Type a 2D field F = (P, Q), move a loop and see circulation against the integral of curl, flux against the integral of divergence, exact versus closed fields, and Stokes' theorem on a hemisphere, with the vortex that breaks it."
seoTitle: "Stokes and Green's theorem visualiser (free)"
status: live
ads: false
order: 3618
icon: wave
works: offline
updated: 2026-12-08
related: [vector-field-plotter, field-line-plotter, vector-lab-3d, tensor-fields, calculus-of-variations]
sources:
  - "Green's theorem ∮ P dx + Q dy = ∬ (Q_x − P_y) dA and its flux form ∮ P dy − Q dx = ∬ (P_x + Q_y) dA; Stokes' theorem ∮ F · dr = ∬ (curl F) · n dS (standard multivariable calculus)."
  - "Numerics: 5-point Gauss–Legendre along the loop, polar or tensor Gauss rules inside circles and rectangles, ear-clipping triangles with the 7-point degree-5 rule inside drawn loops, central differences (h = 1e-5) for curl and divergence."
  - "Checked in tests/eqviz2/differential-forms.mjs: rotation and source fields, a rectangle with F = (x²y, xy²) (both sides −2 and 4), an L-shaped polygon, the vortex (circulation 2π, curl 0), the point source, a jump field, path independence for a gradient field and the hemisphere for F = (y, z, x) (all −πa²)."
flow:
  - { icon: pencil, label: "Type P, Q" }
  - { icon: pointer, label: "Move loop" }
  - { icon: check, label: "Compare" }
  - { icon: target, label: "Break it" }
---

## What it does

Stokes' theorem says that adding up a field's tiny spins over a surface gives the same answer as walking round the edge once and adding up how much the field pushes you along. In the plane it is called Green's theorem and it comes in two forms: the **circulation** round a loop equals the integral of the **curl** inside, and the **flux** out of the loop equals the integral of the **divergence** inside. This tool lets you type a field F = (P, Q), draw a loop on top of it (circle, rectangle or your own shape), and see both sides of both formulas, worked out independently: one by walking the loop, the other by adding up the curl or divergence over the area.

Underneath, a colour map shows the curl (or the divergence), so you can see which parts of the loop's inside contribute. A second panel asks whether the field is *exact* (a gradient, so line integrals do not depend on the path) or only *closed* (curl 0), and a third does Stokes' theorem on a hemisphere in 3D. For streamlines and rest points of the same fields, use the [[vector-field-plotter]]; for the 3D arrows, the [[vector-lab-3d]] and [[field-line-plotter]].

## How to use it

1. Pick an example field or type P and Q using x and y.
2. Drag the loop to move it, or its big dot to resize it. Choose Rectangle for a box, or Drawn and sketch any closed shape that does not cross itself.
3. Read the Numbers card: each pair should match, and the card says when they do not and why.
4. Choose Path to move two points A and B and bend the path between them: the line integral along the bent path and the straight line differ by the circulation round the lens between them.
5. Tap or hover to read F, curl and divergence at a point. Download a PNG or CSV, or copy the numbers.

## What each setting does

- **P and Q**: the field's x and y parts. Use sin, cos, exp, sqrt, abs, sign and so on.
- **Curl, Divergence, None**: what the colour shows (blue negative, orange positive).
- **Circle, Rectangle, Drawn**: the loop. Circulation always goes counter-clockwise and flux is measured outward.
- **Path**: an open path from A to B, with a bend slider.
- **Radius a** (3D panel): the size of the hemisphere. P, Q, R there use x, y and z.

## Worked example

Start with the rotation field F = (−y, x), whose curl is 2 everywhere, and a circle of radius 1.3 centred at (0.4, 0.3). The area is π × 1.69 = 5.309. Circulation = ∮ F · dr = 2π × 1.69 = 10.619, and the integral of the curl is 2 × 5.309 = 10.619. Move the loop anywhere or resize it: they stay equal. In the 3D panel, F = (y, z, x) has curl (−1, −1, −1). On the upper hemisphere of radius 1.5 the flux of the curl is −π × 1.5² = −7.0686, and the circulation round the equator is also −7.0686; the flat disc under the hemisphere gives the same.

## Open and broken cases

Two fields break the theorem in plain sight. The **vortex** F = (−y, x)/(x² + y²) has curl 0 everywhere except at the origin, where it is not defined, so the curl integral is 0, yet the circulation round any loop that contains the origin is 2π. Move the loop off the origin and the two numbers agree again. The point source (x, y)/(x² + y²) does the same for flux. A third example, F = (0, sign x), jumps across x = 0: its true curl is an infinitely thin spike, so the numerical curl misses it. These show that exact and closed are different: the vortex is closed (curl 0) but not exact.

## FAQs

**Why does the tool say there is a hole?** It scans inside the loop for places where F is undefined or enormous and marks them with a red circle.

**What can't it do?** Loops that cross themselves, fields that depend on time, and surfaces other than the hemisphere and its disc in 3D. The area integral for fields with spikes or jumps is only as good as sampling can be.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline.
