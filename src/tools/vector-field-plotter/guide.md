---
name: Vector fields
num: 3296
shelf: science
code: T1277
section: applied-mathematics
title: "Vector field plotter: draw arrows, streamlines, divergence, curl and rest points for F(x, y) (free)"
summary: "Type a 2D vector field F(x, y) = (P, Q) and see arrows, streamlines and flowing particles, a divergence or curl heat-map, rest points sorted into sources, sinks, saddles and spirals, and a Green's theorem check on a circle you move. Free, in your browser."
status: live
ads: false
order: 3296
icon: wave
works: offline
updated: 2026-12-07
related: [ode-solver, slope-field, field-line-plotter, vector-lab-3d, function-grapher, tensor-fields, eigen-visualiser, pde-explorer, equation-atlas, differential-forms]
sources:
  - "Standard numerical methods: RK4 integration, Jobard and Lefer evenly spaced streamlines, Newton's method, central differences, the trace-determinant test, Green's theorem. No outside data; drawings are fibub's own."
  - "Checked against hand-worked fields: rotation (curl 2, circulation 2π on the unit circle), the vortex (circulation 2π, curl 0 away from the origin) and the Van der Pol origin (eigenvalues 0.5 ± 0.866i for m = 1)."
flow:
  - { icon: pencil, label: "Type P, Q" }
  - { icon: wave, label: "Flow" }
  - { icon: target, label: "Tap points" }
  - { icon: download, label: "PNG/CSV" }
---

## What it does

A vector field gives every point of the plane an arrow: wind on a weather map, water in a river, the force on a charge, the slope of an equation. This page draws the field F(x, y) = (P, Q) that you type, in four layers you can switch on and off: **arrows** (their length shows the size, or all the same length with colour showing the size), **streamlines** (the paths a speck would follow, spaced evenly with a direction arrow on each), **flowing particles** that drift along the field, and a **heat-map** of the divergence (is the flow spreading out or squeezing in?), the curl (is it spinning?) or the size |F|.

It also finds the **rest points** in view, where F = 0, and sorts each one as a source, sink, saddle, centre or spiral from the Jacobian matrix (the trace and determinant test). Tap anywhere to drop a **tracer** and read F, |F|, the divergence and the curl there. Switch to **Circle (Green)** to drag a circle over the field and compare the circulation round its edge with the total curl inside it, and the flux out of it with the total divergence inside.

The second mode types a **potential φ(x, y)** and draws its gradient field ∇φ over the contour lines of φ. Systems of equations x' = P, y' = Q are the same thing as a field, so for the paths themselves use the [[ode-solver]]; for lines of force from point charges try [[field-line-plotter]]; for the 3D version see [[vector-lab-3d]].

## How to use it

1. Pick an **Example**, or type P and Q. Any other single letter (a, c, m, k) becomes a slider, so you can watch a field change, for example the friction c of a pendulum.
2. Drag the picture to move, scroll or press **+ / −** to zoom. **Reset view** goes back.
3. Tap to drop a tracer (the gold path shows where one speck goes, forwards and backwards). The line under the picture gives the numbers.
4. Choose a **Heat-map** to see where the field spreads, squeezes or spins. Orange is above zero, blue below.
5. In **Circle (Green)** mode, drag the circle and change its radius. The page works out both sides of Green's theorem by numerical integration.
6. Download a **PNG** (with white background) or a **CSV** of a 25 by 25 grid of samples: x, y, P, Q, size, divergence and curl.

## What each setting does

- **Arrows, Length shows size** draws long arrows where the field is strong. **Same length** draws every arrow the same, coloured from dark purple (weak) to yellow (strong); the colours stay readable for colour-blind people.
- **Streamlines** are evenly spaced. A line stops where it gets close to another one, so the picture stays clear, and at rest points.
- **Rest points** marks sources and spiral sources in red, sinks in blue, saddles as squares and centres in gold.
- **Divergence and curl formulas** are worked out exactly (symbolically) when the field is simple; otherwise the page uses numerical derivatives and tells you so.

## Worked example

Open **Van der Pol oscillator** (m = 1): x' = y, y' = m(1 − x²)y − x. The only rest point is the origin, where the Jacobian has trace 1 and determinant 1 (its rows are 0, 1 and −1, 1). The eigenvalues are 0.5 ± 0.866i, so the page calls it a **spiral source**: paths wind outwards. Far away they wind inwards, so between the two they pile up onto a closed loop, the limit cycle. Slide m up to 3 and the loop turns into a sharp, lopsided shape.

For Green's theorem, open **Rotation (−y, x)**, choose Circle and set the radius to 1. The circulation is 6.2832 (that is 2π) and the total curl is 2 times the area π, also 6.2832.

## The broken cases

- **Vortex (−y, x)/(x² + y²)**: away from the origin the curl is 0 everywhere, yet a circle round the origin has circulation 2π. Green's theorem is not wrong; it needs the field to be smooth at every point inside, and the origin is missing. Move the circle off the origin and the two sides agree again at 0.
- **Point source 1/r**: the divergence is 0 away from the origin, but the flux through any circle round it is 2π.
- **Dipole and cone gradient**: the field is infinite or undefined at one point, so no arrow is drawn and nothing is listed there.

## What it cannot do

It draws two-dimensional fields only; time-dependent fields F(x, y, t), 3D fields and fields on curved surfaces are not covered. Rest points are searched from a grid of starting guesses, so a very close pair or a point outside the view can be missed. The centre label is the linear test only: a true centre needs a closer look, because a small non-linear term can make it a slow spiral. Streamlines are numerical, so near a rest point they stop slightly short.

## Open it with a formula from a link
Two formulas open a field: `?eq=-y&eq=x` (or `?eq=-y;x`) fills P and Q. One formula opens the gradient mode and fills φ. Only the text is used, through the same safe parser as typing, cut at 500 characters. [[equation-atlas]] writes these links when you type F = (P, Q).

## Frequently asked questions

**Why does a tap sometimes say "undefined"?** The field has a division by zero or a square root of a negative number there. Move the tracer a little; that is the singular point showing.

**Is the divergence exact?** For simple formulas the page differentiates symbolically, and the heat-map uses central differences, good to about 8 digits.

**Is anything sent anywhere?** No. Everything runs in your browser and works offline once the page has loaded.
