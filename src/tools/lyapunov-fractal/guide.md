---
name: Lyapunov fractals
num: 3766
shelf: science
code: T1606
section: pure-mathematics
title: "Lyapunov fractal generator: Markus-Lyapunov pictures of the logistic map (free)"
summary: "Draw Markus-Lyapunov fractals: the logistic, sine or Gauss map driven by a typed A and B sequence such as AABAB, coloured by the Lyapunov exponent (order or chaos), with zoom and a line plot."
status: live
ads: false
order: 3766
icon: sliders
works: offline
updated: 2026-12-08
related: [chaos-explorer, fractal-explorer, function-grapher, equation-atlas, sequence-explorer]
sources:
  - "Markus, M. and Hess, B. (1989), Lyapunov exponents of the logistic map with periodic forcing, Computers and Graphics 13, 553-558; Markus, M. (1990), Chaos in maps with continuous and discontinuous maxima, Computers in Physics 4, 481-493. The pictures are also called Markus-Lyapunov fractals."
  - "Dewdney, A. K. (September 1991), Leaping into Lyapunov space, Scientific American: the A and B sequence method."
  - "Strogatz, Nonlinear Dynamics and Chaos (2nd ed., Westview, 2015), chapter 10: the Lyapunov exponent of the logistic map, period doubling at r = 3, the Feigenbaum point r = 3.5699456718695, full chaos with exponent ln 2 at r = 4."
  - "Checked in tests/eqviz2/lyapunov-fractal.mjs: exponent ln(0.5) at r = 2.5, (1/2)ln(0.16) = -0.91629 at r = 3.2 (exact period-2 formula), ln 2 at r = 4, zero at the Feigenbaum point, an AB 2-cycle by composition, and escape (no value) for r above 4."
flow:
  - { icon: pencil, label: "Type AB" }
  - { icon: sliders, label: "Set range" }
  - { icon: curve, label: "See picture" }
  - { icon: pointer, label: "Tap to read" }
---
## What it does

The logistic map x → r·x·(1 − x) models a population that grows and then overcrowds. For small r it settles to one value, as r rises it splits into a 2-cycle, a 4-cycle and so on, and then turns chaotic. The **Lyapunov exponent** λ tells you which: it is the average of ln|slope| along the orbit. Negative λ means nearby starts converge (order). Positive λ means they pull apart (chaos), by a factor e^λ per step.

A **Markus-Lyapunov fractal** changes one thing: the growth rate does not stay fixed. It follows a pattern you type, for example AB: r is the value A on step one, B on step two, A on step three and so on. Each pixel of the picture is one choice of (A, B), coloured blue where the orbit is orderly (darker means more strongly) and orange where it is chaotic. The pictures are full of long "swallow" shapes and islands of order inside chaos. For other maps try the sine map and the Gauss map. Use [[chaos-explorer]] for the bifurcation diagram of a single parameter, [[fractal-explorer]] for the Mandelbrot and Julia sets, and [[sequence-explorer]] to look at orbits as sequences.

## How to use it

1. Choose an example, or type your own sequence of A and B (lower case is fine). Longer patterns give more intricate pictures. A pattern and its cyclic shift look the same.
2. Choose the map and the ranges of A (across) and B (up).
3. Tap the picture to read λ at that point, with a plain-English meaning, using 6,000 iterations.
4. Zoom in around the tapped point, or type new ranges. More iterations make the picture sharper but slower.
5. The graph below shows λ along a line: A = B (the ordinary map), or A or B fixed at the tapped value.

## What each setting does

- **Sequence**: which parameter is used at each step. If you type only A, the picture is vertical stripes, because B is never used.
- **Iterations**: how many steps are averaged after a warm-up of a quarter as many. Few iterations are fast but ragged near the edge between order and chaos.
- **Detail**: pixels per side. A finer picture takes longer; it is drawn row by row.
- **Steepness k**: only for the Gauss map exp(−k x²) + r.

## Worked example

Choose "A only" and read the line plot (A = B). At r = 2.5 the orbit settles at 0.6, where the slope is −0.5, so λ = ln 0.5 = −0.693. At r = 3.2 it alternates between two values and λ = ½ ln 0.16 = −0.916. At r = 4 the map is fully chaotic with λ = ln 2 = 0.693: the distance between neighbours doubles each step. Near r = 3.5699 (the Feigenbaum point) λ touches 0, the edge of chaos, and above it the plot has windows dipping back below zero, such as the period-3 window near 3.83.

## FAQs

**Why are there dark regions?** If A or B go above 4, the logistic map throws the point out of [0, 1] and it runs to minus infinity, so there is no exponent. Try the example "r above 4 escapes".

**Why does the picture get grainy near the borders?** On the border λ is close to 0 and the average only approaches it slowly, like 1/N. With 40 iterations you cannot tell a small positive from a small negative number. The grey dashed line in the graph shows this.

**Is this the exact Lyapunov exponent?** It is a finite average, so it is an estimate; the starting point is 0.5 for the logistic map. A few pixels exactly at a super-stable point have slope 0, and the tool clamps the logarithm so they show as strongly orderly rather than as an error.

**Do the colours mean anything beyond order or chaos?** Blue darkness grows with how strongly orbits converge, orange darkness with how fast they separate.
