---
name: Mechanism linkages
num: 3634
shelf: science
code: T1510
section: applied-mathematics
title: "Mechanism linkages: four-bar linkage simulator with Grashof test and coupler curves (free)"
summary: "Build a four-bar, Peaucellier-Lipkin or slider-crank linkage with typed lengths: Grashof type, coupler curve, Watt and Chebyshev straight lines, velocities, transmission angle, dead points and impossible lengths."
seoTitle: "Four-bar linkage simulator with Grashof check"
status: live
ads: false
order: 3634
icon: compass
works: offline
updated: 2026-12-08
related: [spline-curves, function-grapher, matrix-transform, dynamical-billiards, vector-lab-3d, numerical-integrators, equation-atlas]
sources:
  - "Grashof condition, transmission angle and coupler curves: R. L. Norton, Design of Machinery (McGraw-Hill); Uicker, Pennock and Shigley, Theory of Machines and Mechanisms."
  - "Straight-line linkages: Watt (1784), Chebyshev's near-straight lambda linkage with proportions 5 : 2 : 5 : 4, and the Peaucellier-Lipkin inversor (1864-65), where OP x OQ = L^2 - s^2 and P runs exactly along x = (L^2 - s^2)/(2r)."
  - "Checked in tests/eqviz2/mechanism-linkages.mjs: Grashof types, closed-form rocker swing and minimum transmission angle of a crank-rocker, the parallelogram, link lengths at every angle, the exact straight line of the Peaucellier cell, slider-crank stroke and quick-return ratio, and dead points at the ends of a rocking crank."
flow:
  - { icon: ruler, label: "Link lengths" }
  - { icon: compass, label: "Grashof" }
  - { icon: curve, label: "Coupler path" }
  - { icon: play, label: "Animate" }
---

## What it does

A linkage is a set of rigid bars joined by pins. The simplest useful one, the **four-bar**, has a crank, a coupler, a rocker and the fixed ground link between the two pivots. Turn the crank and every point on the coupler traces a curve (the coupler curve), which can be a loop, a figure-eight or an almost straight line. This tool lets you type the four lengths, shows which kind of linkage you have using the Grashof test (crank-rocker, double-crank, double-rocker), draws the animated mechanism with the traced path, and plots the rocker angle and the transmission angle over a full turn.

It also builds the two classic straight-line makers, Watt's and Chebyshev's near-straight four-bars, the exact Peaucellier-Lipkin inversor of seven bars, and the slider-crank used in engines, with an offset option for a quick-return stroke. A Show velocities switch draws a velocity arrow at each joint. The "broken" examples show lengths that cannot be assembled, dead points where the linkage jams, a parallelogram folding flat and a crank that cannot turn. Draw the curves further with [[spline-curves]] or compare with plotted formulas in [[function-grapher]]; for the rotations behind it see [[matrix-transform]].

## How to use it

1. Pick an example, or change the lengths with the sliders or by typing.
2. Drag the crank angle, or press Play. The ω box sets the crank speed in radians per second.
3. Tick Show velocities to see the speed of the crank pin, the coupler point and the output joint.
4. Use the assembly switch to flip between the two ways the same lengths can be put together; the other path is drawn dashed.
5. Read the facts under the picture and the output graph. Download the picture as a PNG or the path as a CSV.

## What each setting does

- **Crank a, coupler b, rocker c, ground d.** The four link lengths of the four-bar.
- **Point along and off the coupler.** Where the traced point sits on the coupler, measured along the coupler from the crank pin and sideways from it.
- **L, s, r** (Peaucellier): the two long links, the rhombus side and the crank. Their difference of squares L² − s² sets where the straight line is.
- **r, l, e** (slider-crank): crank, rod and the offset of the slider line from the crank centre.
- **Transmission angle.** The angle between coupler and rocker; near 0° or 180° the linkage jams.

## Worked example

Take crank 2, coupler 7, rocker 6 and ground 6. The shortest link (2) plus the longest (7) is 9, less than the other two added (12), so the linkage is Grashof, and because the shortest is the crank it is a crank-rocker. The rocker swings through 47.9° and the smallest transmission angle is 34.8°, both checked against closed formulas. For the Peaucellier cell with long links 5, rhombus side 2 and crank 2, P runs along x = (25 − 4)/(2 × 2) = 5.25 exactly. The offset slider-crank with crank 1, rod 3 and offset 1 has a stroke of √15 − √3 = 2.14 and a quick-return ratio of 1.19.

## FAQs

**What is the Grashof condition?** Shortest plus longest link at most the sum of the other two. Then at least one link can turn a full circle; if not, no link can.

**What is a dead point?** A position where the coupler and rocker are in line, so a push along the coupler cannot turn the rocker. It happens at the ends of every swing of a rocking crank.

**Why is the straight line of Watt and Chebyshev only approximate?** A four-bar cannot draw an exact line; the tool reports how close the path stays, for example within about 0.1 % for Chebyshev's proportions. The Peaucellier cell is exact.

**Is anything sent anywhere?** No. It runs in your browser.
