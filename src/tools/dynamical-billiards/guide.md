---
name: Dynamical billiards
num: 3438
shelf: science
code: T1371
section: applied-mathematics
title: "Dynamical billiards: circle, ellipse, stadium and Sinai table, chaos and caustics (free)"
summary: "Bounce a ball in a circle, ellipse, stadium, Sinai table or a shape you type, and watch its path, its phase-space map, its caustics and whether tiny differences grow (the Lyapunov exponent)."
seoTitle: "Billiard simulator: stadium, ellipse caustics, chaos"
status: live
ads: false
order: 3438
icon: orbit
works: offline
updated: 2026-12-07
related: [chaos-explorer, ode-solver, fractal-explorer, number-theory-toolkit, recurrence-explorer, equation-atlas, calculus-of-variations, numerical-integrators]
sources:
  - "Birkhoff, Dynamical Systems (1927): the billiard map in wall position and angle. The map preserves area in (s, sin φ) for every table."
  - "Circle: rotation number (π − 2φ)/(2π) per bounce. Ellipse: every path is tangent to a confocal ellipse or hyperbola; the product of the focal distances to the path is constant (Joachimsthal). Stadium: chaotic (Bunimovich 1974). Sinai table: chaotic (Sinai 1970)."
  - "Lyapunov exponent by the Benettin method (two orbits, renormalised each bounce). Checked in tests/eqviz2/dynamical-billiards.mjs."
flow:
  - { icon: sliders, label: "Table" }
  - { icon: orbit, label: "Launch" }
  - { icon: chart, label: "Phase map" }
  - { icon: check, label: "Chaos?" }
---

## What it does

A billiard is a point that flies in a straight line inside a table and bounces off the wall by the mirror law (the angle in equals the angle out). It looks like a game but it is one of the best test cases for chaos. Round and elliptical tables are regular: every path is predictable. A stadium (two half-circles joined by straight sides) or a square with a round post (the Sinai table) is chaotic: two paths that start a hair apart separate exponentially fast.

The tool draws the table with the path, a phase-space picture (the Birkhoff map) and a plot of how fast two nearly identical paths drift apart. The phase picture records, at every bounce, where on the wall the ball hit (across) and the angle it left at (up). For a circle you see straight rows of dots. For an ellipse you see smooth closed curves. For a stadium you see one cloud that fills the picture, with tiny gaps where the ball bounces between the flat sides. Caustics (the curves that paths wrap round) are drawn for the circle and the ellipse. The Numbers box shows the Lyapunov exponent, the rotation number of a circle orbit and the invariant of an ellipse orbit, and you can ask it to find periodic orbits and test their stability. For a one-line map that shows the same transition to chaos, see [[chaos-explorer]]; for flows in time instead of bounces, the [[ode-solver]]; for patterns of rotation numbers, [[number-theory-toolkit]].

## How to use it

1. Choose an example, or a table and set its shape.
2. Move the start position and the start angle, or tap the phase-space picture to start an orbit from that point.
3. Add more orbits (each gets its own colour), or add 12 at once to see the structure of the whole phase space.
4. Press Find a periodic orbit to see a closed path and whether it is stable.
5. Press Run it backwards to check how well the computer can undo a chaotic run.

## What each setting does

- **Start position**: how far round the wall the ball starts, as a fraction of a full turn.
- **Start angle p**: the sine of the angle from the line straight out of the wall. 0 is straight at the wall, close to ±1 is skimming along it.
- **Bounces**: how many bounces to compute (the pictures animate through them).
- **Ellipse half-width a**: how stretched the ellipse is (the height is 1). At a = 1 it is a circle.
- **Stadium flat length**: 0 would be a circle; any positive value makes the table chaotic.
- **Post radius** (Sinai): the size of the round post in the middle of the square.
- **Your own shape**: r(t), the distance from the centre at angle t. It must be positive. Convex shapes (always bending the same way) work best.

## Worked example

In a circle, send the ball with p = sin(π/10) = 0.309. Each bounce moves it (π − 2φ)R = 0.8π R round the wall, which is 2/5 of a turn, so the path closes into a five-pointed star after 5 bounces and every chord lies 0.309 from the centre. In an ellipse with a = 1.6, b = 1 the foci are at ±1.249; the product of the distances from the two foci to the path stays the same (to 1e-13) over 2000 bounces. In the stadium with straight sides 2 long and radius 1, the Lyapunov exponent is about 0.96 per bounce, so a gap of one part in 10⁹ reaches the size of the table in about 20 bounces. The 2-bounce orbits of the 1.6 × 1 ellipse are the two axes: along the major axis (length 6.4) it is unstable, along the minor axis (length 4) it is stable.

## Open it with a shape from a link

`?eq=1+0.2*cos(3*t)` in the address opens the table whose wall is at distance r(t) from the centre, with that formula. The text goes only through the same safe formula reader as typing, and is cut at 500 characters.

## FAQs

**What can it not do?** Billiards with gravity, moving walls, quantum billiards or three-dimensional tables. Polygons with many sides need exact corner handling, so only the rectangle is offered. A ball that hits a corner stops, because the mirror law has no answer there.

**Why can you not trust a long chaotic orbit?** Each bounce multiplies tiny errors by e^λ, so after enough bounces the computer's rounding has grown into a visible difference. The Run it backwards button shows this: a circle returns to its start, a stadium does not.

**Why is the area under the map kept?** The map conserves area in (position, sin φ) space for every table. The tool measures the determinant of the map numerically and gets 1.

**Is anything sent anywhere?** No. Everything is computed in your browser.
