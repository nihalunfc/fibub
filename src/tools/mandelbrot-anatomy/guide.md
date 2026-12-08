---
name: Mandelbrot anatomy
num: 3761
shelf: science
code: T1601
section: pure-mathematics
title: "Mandelbrot anatomy: bulbs, periods, external rays and Misiurewicz points explained (free)"
summary: "Tap the Mandelbrot set to read the period, multiplier and internal angle of any point, see the Farey rule for bulbs, trace external rays, jump to hyperbolic centres and Misiurewicz points, and watch the matching Julia set. Runs in your browser."
status: live
ads: false
order: 3761
icon: target
works: offline
updated: 2026-12-08
related: [fractal-explorer, complex-plotter, continued-fractions, quaternion-julia, chaos-explorer]
sources:
  - "Douady and Hubbard, Etude dynamique des polynomes complexes (1984-85); Milnor, Dynamics in One Complex Variable, 3rd edition (2006), chapters 8 and 17; Wikipedia, Mandelbrot set, external ray and Misiurewicz point, for the standard formulas."
  - "Checked values: c = e^(it)/2 - e^(2it)/4 for the cardioid; hyperbolic centres -1, -1.754878, -0.122561 + 0.744862i, -1.940800; number of components of period 1 to 6 is 1, 1, 3, 6, 15, 27 (OEIS A000740); rays 1/3 and 2/3 land at -3/4, 1/6 at i, 1/4 at -0.228155 + 1.115143i, 5/12 at -1.543689. Drawings are fibub's own."
flow:
  - { icon: pointer, label: "Tap a point" }
  - { icon: eye, label: "Read it" }
  - { icon: target, label: "Follow a ray" }
---

## What it does

The Mandelbrot set is the set of numbers c for which the simple rule z becomes z squared plus c, started from z = 0, never runs off to infinity. Its picture is famous; its structure is just as beautiful and more useful to know. This tool lets you read that structure by tapping on it. Every black region is a bulb with a period: the orbit of 0 settles into a repeating cycle of that length. Bulbs hang off the main heart-shaped cardioid at special angles, the sizes and periods of the bulbs follow the Farey sequence, and a curve called an external ray, with an angle you can type, runs into the set and lands at a definite point.

Tap or drag anywhere to choose c. The readout shows the period, the multiplier of the cycle (which is below 1 when the cycle attracts, and 0 at the centre of a bulb), and for a bulb of the main cardioid its internal angle p/q, with the Farey parents whose mediant it is. Next to it is the Julia set of the same c: one connected piece when c is inside the set, dust when c is outside. For the plain explorer with deeper zooms see [[fractal-explorer]]; for functions drawn as colour on the plane see [[complex-plotter]]; for the number theory behind the angles see [[continued-fractions]].

## How to use it

1. Pick an example (rabbit, airplane, Farey rule, rays, Misiurewicz points, period doubling) or tap the picture.
2. Switch the colouring to **period** to see each bulb in its own colour, and show the **hyperbolic centres** up to period 3 to 7, the points where the orbit of 0 comes back to 0 exactly.
3. Switch on **Label the p/q bulbs** to see the internal angle of each bulb of the main cardioid.
4. Type an angle such as 1/3, 9/31 or 5/12 under **External rays** and press Draw the ray. The table gives the binary expansion of the angle, how it behaves when doubled, and where the ray arrives.
5. Use **Snap to the centre of this component** to jump to the centre of the bulb you are in (Newton's method), and **Zoom in** to magnify around the chosen point.

## What each setting does

- **Colour by how fast points escape**: black is the set; outside, bluer means the orbit runs away sooner and yellower means later, so the yellow fringe traces the boundary.
- **Colour by period**: inside the set each period gets its own colour (blue 1, orange 2, green 3, pink 4, amber 5, sky blue 6, yellow 7, grey above 7); dark grey marks points whose cycle is too slow to read.
- **Hyperbolic centres**: white dots at the centres of all components up to the chosen period. There are 1, 1, 3, 6, 15, 27 and 63 of period 1 to 7.
- **Angle**: measured in turns, so 1/2 is half way round. Angles with an odd denominator repeat under doubling and land at the root of a bulb; angles with an even denominator fall into a cycle after a few doublings and land at a Misiurewicz point.

## Worked example

Choose **The rabbit**. The point c = -0.1226 + 0.7449i is in the 1/3 bulb, period 3. The readout says the fixed point's multiplier has argument 0.3332 turns, about 1/3, and that by the Farey rule the bulb is the mediant of 0/1 and 1/2 (1 + 2 = 3). Press Snap to the centre and c becomes -0.12256 + 0.74486i with multiplier 0: the orbit of 0 returns to 0 after exactly 3 steps. The two rays drawn, 1/7 and 2/7, meet at the root of this bulb. Now choose **Farey rule**: between 1/3 (period 3) and 1/2 (period 2) the biggest bulb is 2/5 with period 3 + 2 = 5.

## Where it breaks

- **At a bulb root and at the cusp c = 1/4** the multiplier is exactly 1. The orbit stays bounded but creeps in like 1/n, so no attracting cycle is found; the tool says so instead of guessing.
- **External rays to parabolic points converge slowly.** The ray 1/3 is still about 0.2 away from its landing point -3/4 after the tool has followed it through 16 halvings of its potential; the table shows the gap. Rays at even-denominator angles reach their Misiurewicz point quickly.
- **Deep zooms** need more iterations and the picture takes longer; at about 10^-11 wide the 64-bit numbers of the browser run out of digits and the image turns blocky.

## FAQs

**Is every black region a bulb?** Every open black region is a component of one period. Besides those there are thin filaments (made of Misiurewicz points) whose Julia sets are trees; they are in the set but have no interior.

**What is a Misiurewicz point?** A c for which the orbit of 0 lands exactly on a cycle that then repeats, such as c = i, where the orbit goes 0, i, -1+i, -i, -1+i, -i, ... The buttons in the last card jump to six of them.

**Why does the internal angle p/q give the period q?** At the root of the p/q bulb the fixed point of z squared plus c has multiplier e^(2 pi i p/q). Going into the bulb, a cycle of length q is born from that fixed point, which is why the denominator is the period.

**Does anything leave my device?** No. The pictures are computed in your browser and the page works offline once loaded.
