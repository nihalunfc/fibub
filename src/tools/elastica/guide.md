---
name: Euler elastica
num: 3757
shelf: science
code: T1507
section: applied-mathematics
title: "Euler elastica: the shape of a bent elastic rod, the buckled column and the pendulum behind it (free)"
summary: "See the exact shape of a thin elastic rod bent by end forces: a column pushed past its buckling load, Euler's whole family of curves up to the figure-eight, and a clamped strip you drag, all from the pendulum equation."
seoTitle: "Elastica: shape of a buckled rod (pendulum analogy)"
status: live
ads: false
order: 3757
icon: curve
works: offline
updated: 2026-12-08
related: [column-buckling, pendulum-lab, calculus-of-variations, beam-calculator, equation-atlas, ode-solver]
sources:
  - "Euler, Methodus inveniendi lineas curvas (1744), Additamentum I: the elastica, with the classes of curve. Kirchhoff (1859): the rod is a pendulum, with arc length playing the part of time."
  - "Complete elliptic integrals K and E by the arithmetic-geometric mean, tabulated values K(m=0.5) = 1.8540746773, E(m=0.5) = 1.3506438810 (Abramowitz and Stegun ch. 17). Jacobi functions by descending Landen transformation (A and S 16.4)."
  - "Pinned-pinned column: sqrt(P/EI) L = 2K(k), end slope 2 arcsin k, largest bow 2k/sqrt(P/EI). Figure-eight modulus k = 0.9089 from 2E(k) = K(k). Clamped-pinned buckling load 20.19 EI/L^2 from tan x = x (Timoshenko and Gere, Theory of Elastic Stability). Checked in tests/eqviz2/elastica.mjs."
flow:
  - { icon: sliders, label: "Pick a load" }
  - { icon: curve, label: "See the rod" }
  - { icon: chart, label: "Load chart" }
  - { icon: check, label: "Crossing?" }
---

## What it does

Bend a thin ruler between your hands and it takes a very particular curve. Leonhard Euler worked out that curve in 1744 and called it the **elastica**. Its equation is the same as the equation of a **pendulum**: the angle of the rod θ along its length obeys θ'' + λ sin θ = 0, the same as a swinging weight, with distance along the rod playing the part of time (Kirchhoff's analogy). So a big swing of the pendulum is a big bend of the rod, and a pendulum that swings right over the top is a rod that curls into loops.

This tool draws those shapes three ways. **Buckled column**: a rod with pinned ends pushed along its length. Straight-column theory only tells you the load at which it starts to bow; the exact equation tells you how far it bows at 1.1, 2 or 3 times that load, and where the ends meet. **The whole family**: every shape of Euler's classification from a gentle wave through Bernoulli's rectangular elastica and the figure-eight to the single loop and the coil, with the pendulum's phase picture beside it. **Clamped strip**: fix one end flat, hold the other end at a point you drag, and the strip takes its lowest-energy bend, found by shooting. For the engineering side of buckling loads, see [[column-buckling]]; for the pendulum itself, [[pendulum-lab]]; for why shapes like this minimise energy, [[calculus-of-variations]].

## How to use it

1. Choose an example, or pick what to draw.
2. Column: slide the load. Below the critical load (1) nothing bends. Above it the bow grows fast. Choose 2 or 3 half-waves to see the higher shapes, which need 4 or 9 times the load.
3. Family: slide the swing size k and the number of waves. k below 1 swings, k = 1 is the one-loop shape, k above 1 curls round.
4. Strip: drag the cross, or use the two sliders. The red arrow is the force on the free end.
5. Slide "Look at a point along the rod" to follow one point: its tangent, its curvature, and where it sits on the pendulum's phase picture.

## What each setting does

- **Load P / critical load**: how hard the pins push, as a multiple of the Euler load π²EI/L². At exactly 1 the rod is just on the edge of bowing.
- **Shape (half-waves)**: how many bows the rod makes. Each extra bow acts like an extra pin, so n bows need n² times the load.
- **Swing size k**: the pendulum's amplitude as k = sin(half the end angle). The rod's bend at the middle is 2k times the square root of λ.
- **Length in waves**: how much of the rod to draw, counted in full wavelengths.
- **End across and up (X, Y)**: where the free end of the strip is held, in units of the strip's length.

## Worked example

Push a pinned column to 1.3 times its Euler load. The pendulum has k = 0.6474, so the ends of the rod turn through 2 arcsin k = 80.7 degrees, the middle bows sideways by 0.3615 of the length, and the two ends have been pulled together by 44.7 percent. The small-bend formula (2√2/π)√(P/Pcr − 1) would give 0.493, which is too large, because it forgets that a bent rod is shorter than a straight one. At 2 times the load the ends nearly touch (gap 0.07) and the rod is a deep arch; at about 2.18 times they meet, and the rod is Euler's figure-eight opened out. For the strip, pushing the free end to (0.9, 0.1) takes a force of 19.43 EI/L² and stores 1.649 EI/L of bending energy.

## Broken examples

Choose one that starts with "Broken" in the example list to see where the equation stops describing a real rod: past the figure-eight the rod would have to pass through itself, two shapes for one end position, a target out of reach, and a column below its critical load that simply stays straight.

## FAQs

**What can it not do?** It is a thin, inextensible rod with no friction, no weight, no shear and no contact. It does not stop the rod from touching or crossing itself: it draws the curve and marks the crossing in red. Rods that stretch, rods under their own weight, three-dimensional twisting rods and clamped-clamped columns are not drawn here.

**Why is the column's bow undefined in the school formula?** The straight-column formula comes from a linear equation, which has no preferred size for the bow at the critical load. The full equation keeps the sin θ and says the bow grows like the square root of the extra load.

**Why does the figure-eight matter?** It is where one full wave closes on itself (2E(k) = K(k), k = 0.9089, end slope 130.7 degrees). Beyond it a column's two pinned ends would have swapped sides.

**Is anything sent anywhere?** No. Everything is computed in your browser.
