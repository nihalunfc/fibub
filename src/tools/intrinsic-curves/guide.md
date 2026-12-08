---
name: Curvature curves
num: 3765
shelf: science
code: T1605
section: geometry-and-topology
title: "Curvature curves: draw a curve from its curvature, clothoids and turning number (free)"
summary: "Build a plane curve from its curvature formula (circle, clothoid, log spiral, catenary), see the curvature comb, the total turning and whether it closes, or draw your own curve and measure it."
status: live
ads: false
order: 3765
icon: curve
works: offline
updated: 2026-12-08
related: [function-grapher, spline-curves, road-curve-design, roulette-curves, equation-atlas]
sources:
  - "Curvature, the natural equation and the turning tangent theorem (Hopf Umlaufsatz): do Carmo, Differential Geometry of Curves and Surfaces (Prentice-Hall, 1976), sections 1-5 to 1-7; Pressley, Elementary Differential Geometry (Springer, 2nd ed. 2010), chapters 1 and 3."
  - "Fresnel integrals and the Euler spiral (clothoid): NIST Digital Library of Mathematical Functions, chapter 7 (dlmf.nist.gov/7); Abramowitz and Stegun, section 7.3."
  - "Transition curves in road and rail design: use clothoids so curvature grows in step with distance; AASHTO Green Book and national road design manuals (check the official source for design values, which depend on the country and speed)."
  - "Checked in tests/eqviz2/intrinsic-curves.mjs: C(1) = 0.7798934003768228 and S(1) = 0.4382591473903548, the clothoid limit point sqrt(pi)/2, the exact complex-power form of the logarithmic spiral, turning numbers 1 and 2, and the curvature of an ellipse (3/4 and 2/9 for 3 by 2)."
flow:
  - { icon: pencil, label: "Type κ(s)" }
  - { icon: curve, label: "Curve" }
  - { icon: check, label: "Closes?" }
  - { icon: download, label: "Save" }
---
## What it does

Every smooth curve in the plane is fixed, up to where you put it on the page, by one function: its curvature κ(s) at distance s along the curve. Curvature is how fast the heading turns per metre walked. A straight road has κ = 0, a circle of radius 5 has κ = 1/5, and a bend that tightens has a κ that grows. This tool goes the other way round: you type κ(s) and it builds the curve by steady stepping, turning the heading by κ·ds and moving forward by ds. This formula is the curve's "natural equation", and it does not depend on how the curve is placed or rotated.

You get the picture with a **curvature comb** (a spike at each point, as long as the curvature there and pointing to the side the curve bends), the totals (length, total turning, turning number, end-to-start gap, inflections, smallest radius), and a graph of κ against s. Tap the curve to read the values and see the osculating circle, the circle that fits the curve best at that point. A second mode lets you draw a curve and measures it the same way. Use it beside [[spline-curves]] for curves defined by control points, [[roulette-curves]] for curves traced by rolling, and [[road-curve-design]] for real road bends.

## How to use it

1. Pick an example or type a curvature formula in s. The letters a and b are two free numbers you can use in it, for instance `1 + a*cos(b*s)`.
2. Set where s starts and stops. The curve is drawn for that stretch.
3. Read the box "What the curve does". It says whether the curve closes and why or why not.
4. Tap or slide over the curve to read the point, the curvature, the radius of the bend and the heading. Download a PNG or the numbers as CSV.
5. Choose "Draw a curve" and drag over the picture. Finish near where you started to close the loop.

## What each setting does

- **Curvature κ(s)**: positive bends left, negative bends right. The unit is 1 per length unit.
- **s from, s to**: the arc length range. The curve starts at the origin heading right.
- **Comb size**: stretches the spikes. The comb has no unit: it is only a picture of how the curvature varies.
- **Stopped message**: if κ becomes infinite or undefined, the tool stops just before it and says where.

## Worked example

A road that goes from straight to a curve of radius 100 m is eased with a clothoid, curvature rising in a straight line: κ(s) = s / (100 × 60) for s from 0 to 60. At the end κ = 1/100 and the heading has turned 60 × 60 / (2 × 6000) = 0.3 rad = 17.19°, which the tool shows. Compare the plain clothoid κ = s: by s = 6 the heading is 6²/2 = 18 rad, the curve spirals towards the point (0.886, 0.886) and at s = 6 it is at (0.758, 0.780). Last, κ = 1.1 for s up to 2π gives a total turning of 6.9115 rad, more than a full turn by 36°, so the end has gone past the start and the curve cannot close.

## FAQs

**Why does a curve need total turning of a whole number of turns to close?** The heading at the end must equal the heading at the start, so the turning is a multiple of 2π. That is necessary but not enough: the steps must also cancel so the path comes back to its starting point.

**What is the turning number?** Total turning divided by 2π. Hopf's turning tangent theorem says a closed curve with no crossings has turning number exactly +1 or −1. A turning number 2 curve must cross itself, as the example does.

**What is a clothoid good for?** Roads, rails and roller coasters. A circle joined straight to a straight line has a sudden jump in curvature, a sudden sideways jerk. A clothoid raises curvature smoothly. It also appears in diffraction as the Cornu spiral.

**Why does the log spiral start at 0.02?** Its curvature 1/(a s) is infinite at s = 0, the spiral winds endlessly round its centre while the length stays finite. The tool needs a finite start.

**What happens with a formula that blows up?** If κ becomes infinite or is not a number (such as 1/(s − 2) at s = 2), the curve would need a corner of zero length. The tool stops just before the trouble and tells you where.
