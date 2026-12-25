---
name: Ricci flow
num: 3617
shelf: science
code: T1393
section: geometry-and-topology
title: "Ricci flow: watch curves and surfaces smooth out and pinch (free)"
summary: "Curve-shortening flow of a curve you type or draw, Ricci flow on a symmetric 2-sphere with curvature colouring, and the 3D neck pinch, with the area laws and the cases where the flow forms a singularity."
seoTitle: "Ricci flow visualiser: curves, surfaces, neck pinch (free)"
status: live
ads: false
order: 3617
icon: curve
works: offline
updated: 2026-12-08
related: [curved-space-plotter, minimal-surfaces, pde-explorer, spline-curves, riemann-surfaces]
sources:
  - "Gage and Hamilton (1986) and Grayson (1987): embedded closed plane curves under curve-shortening flow become convex, then round, then vanish at a point; the enclosed area falls at exactly 2π per unit time."
  - "Hamilton (1982) introduced Ricci flow; on a 2-sphere (Hamilton 1988, Chow 1991) any metric becomes round, with area falling at 8π per unit time (Gauss–Bonnet). The neck equations are those of Angenent and Knopf (2004), on a necklace S² × S¹ so there are no poles; a cylinder shrinks as φ² = φ₀² − 2t."
  - "Checked in tests/eqviz2/ricci-flow.mjs: the circle area π(1 − 2t), the 2π and 8π area laws, Gauss–Bonnet 4π, the cylinder law and the figure-eight singularity."
flow:
  - { icon: pencil, label: "Pick a shape" }
  - { icon: play, label: "Flow" }
  - { icon: check, label: "Area laws" }
  - { icon: target, label: "Break it" }
---

## What it does

Ricci flow is a way of smoothing a shape by letting its curvature even itself out, the way heat evens out temperature. Richard Hamilton invented it in 1982, and Grigori Perelman used it to prove the Poincaré conjecture. This tool shows three versions of it, from easiest to hardest.

First, **curve-shortening flow**: every point of a closed curve moves inward at a speed equal to the curvature there, so sharp bends move fastest. Type x(t) and y(t), pick an example, or draw your own curve with a finger. Grayson's theorem says a curve that does not cross itself becomes convex, then round, then shrinks to a point, and its area falls at exactly 2π per unit time; the tool shows that number as it runs. Second, **Ricci flow on a surface**: a rotationally symmetric 2-sphere (round, egg, dumbbell) shrinks while its Gaussian curvature K evens out, and its area falls at exactly 8π per unit time. Third, a **3D neck pinch**: a dumbbell-shaped 3D space whose thin neck closes in finite time. To see curvature on its own, open the [[curved-space-plotter]]; for the heat equation behind the idea, try the [[pde-explorer]].

## How to use it

1. Choose Curve, Surface or 3D neck, then an example. The flow starts at once.
2. Use Pause, Restart and Speed. In Curve, press "Draw a curve", then draw a closed shape.
3. Edit the formula boxes to try your own start. Errors appear under the box in plain words.
4. Read the Numbers card and the graph under the picture.

## What each setting does

- **x(t), y(t)**: your curve, with t going once round from 0 to 2π.
- **Starting size at height u**: for the surface, the size of the sphere at each height u from −1 (bottom) to 1 (top). 1 everywhere is a round sphere; small values make a neck.
- **Starting radius φ(x)**: for the 3D neck, the radius of the round cross-sections around a circle of length 2π. Wide parts are bulges; the minimum is the neck.
- **Speed**: how much flow time passes per frame.

## Worked example

Choose "Circle". A circle of radius 1 shrinks as r² = 1 − 2t, so at t = 0.2 its area is π(1 − 0.4) = 1.885 and it vanishes at t = 0.5. The numbers card shows area lost per time as 6.283 = 2π. Now pick "Ellipse": the area law is the same, but the quantity L²/(4πA), which is 1 for a circle, falls from about 1.19 toward 1: the ellipse is becoming round. On the surface tab the round sphere of radius 1 has area 4π = 12.57 and vanishes at t = 1/2 exactly: 4π/(8π).

## Open and broken cases

The figure eight turns through 0, not 2π, so it cannot become one round circle; the two lobes vanish together and the curvature at the crossing blows up. The curve with an inner loop is also not covered by Grayson's theorem. On surfaces, a very thin waist makes the explicit method take tiny steps (not a failure of the maths), and a wiggly profile cannot be built in ordinary 3D space, so the picture is flattened. In 3D, a neck can really pinch in finite time, unlike in 2D, and a cylinder has no neck at all and shrinks everywhere together.

## FAQs

**Is the 3D neck a sphere with a neck?** It is a "necklace": a circle of round 2-spheres (S² × S¹), so there are no poles to complicate the numerics. The neck equations are the same ones used for the 3-sphere neck pinch.

**Why does the 2D dumbbell not pinch?** Hamilton and Chow proved that in two dimensions the flow always rounds the surface off. Necks can only pinch in three dimensions or more.

**How accurate is it?** Second-order finite differences. The area laws hold to about 0.1 to 1 percent for curves and to the accuracy of the time stepping for surfaces. It is a teaching picture, not a research code.

**Is anything sent anywhere?** No. It all runs in your browser and works offline.
