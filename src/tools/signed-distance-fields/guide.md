---
name: Signed distance fields
num: 4354
shelf: science
code: T2054
section: geometry-and-topology
title: "Signed distance fields: shapes, smooth min, ray marching and the eikonal check"
summary: "Build 2D shapes from exact signed distance functions, combine them with union, intersection, subtraction and smooth min, ray march from a point you drag, and see where the distance stops being exact."
seoTitle: "Signed distance field visualiser: shapes and ray marching"
status: live
ads: false
order: 4354
icon: sliders
works: offline
updated: 2026-12-08
related: [function-grapher, inequality-plotter, spatial-trees, minimal-surfaces, vector-field-plotter]
sources:
  - "I. Quilez (iquilezles.org), 2D distance functions and Smooth minimum: the box, rounded box, segment and polygon formulas and the polynomial smooth min used here are those published there; they are also checked against brute-force distance in tests/eqviz2/signed-distance-fields.mjs."
  - "J. C. Hart, Sphere tracing: a geometric method for the antialiased ray tracing of implicit surfaces, The Visual Computer 12 (1996), 527-545. For the eikonal equation |grad d| = 1 and the marching squares method see any text on level sets, for example J. A. Sethian, Level Set Methods and Fast Marching Methods (Cambridge, 1999)."
flow:
  - { icon: sliders, label: "Pick shapes" }
  - { icon: curve, label: "Combine" }
  - { icon: play, label: "Ray march" }
  - { icon: check, label: "Check" }
---

## What it does

A signed distance field (SDF) describes a shape by one number at every point: how far the point is from the nearest edge of the shape, negative inside and positive outside. The edge itself is where the number is zero. This one idea is behind crisp text in games, soft shadows, glow and outline effects, collision tests, and the "ray marching" renderers that draw whole 3D scenes from short formulas.

This page builds 2D fields from exact formulas (circle, box, rounded box, line segment, triangle, regular polygon, star, or a typed equation f(x, y) = 0) and shows them as colour bands: blue outside, orange inside, a new band every 0.1 units, and the zero line drawn on top by marching squares. You can combine two shapes, round them, hollow them out, tile them, tap a start point and watch sphere tracing walk a ray toward the surface. Then you can ask the page to check itself: is the slope of the field really 1, and does it match the true distance? For plotting other functions see [[function-grapher]], and for regions defined by inequalities see [[inequality-plotter]]; [[spatial-trees]] answer nearest-neighbour questions another way.

## How to use it

1. Pick an example, or choose Shape A (and tick "Use shape B"). The sliders move, turn and resize each shape; a typed formula can use x and y.
2. Choose how to combine them: union, intersection, subtraction or smooth union (set k).
3. Use Offset to grow or shrink the shape (corners round off), Onion for a shell, and Repeat to tile the plane.
4. Drag on the picture to put the ray's start point (green dot) where you like and set the direction. The circles show each safe step; the table lists the first steps.
5. Tick "Check |∇d| = 1" to darken places where the slope is wrong, "Compare with true distance" to find places where the value is wrong, and "Gradient arrows" to see which way the distance grows.

## What each setting does

- **Union, intersection, subtraction**: min(a, b), max(a, b) and max(a, -b). They are the cheapest operations in the whole subject, one comparison each.
- **Smooth union**: a polynomial smooth minimum blends the two shapes over a width k so they flow together. It is a pleasing shape but no longer a true distance.
- **Offset**: d minus r. Exact outside the shape: the new zero line is exactly r away, and its corners are round.
- **Onion**: |d| minus t, a shell of thickness t.
- **Repeat**: folds the plane with x - c round(x / c) so one shape appears in every cell.
- **Stretch**: scale a shape differently across and up. The safe box multiplies by the smaller stretch.

## Worked example

Take a circle of radius 0.5 at the origin and a ray from (-2, 0.3) pointing right. The distances at the steps are 1.522, 0.064, 0.011, 0.002 and then 0.000: it hits the circle in 4 steps, each step as long as the distance at that point. Aim the same ray dead centre and it hits in one step; graze it at height 0.49 and it takes 15, which is why ray marching slows down near the edges of things.

For the intersection of two unit circles centred at x = -0.5 and x = 0.5, the point (0, 1.2) is 0.3 away according to max(a, b) because both distances are 0.3. The lens corner is at (0, 0.866), so the true distance is 1.2 - 0.866 = 0.334. Intersection gives a number that is too small near the corners. Tick "Compare with true distance" and these places turn pink.

## What goes wrong

- **Intersection and subtraction** keep a slope of 1 but give only a lower bound near corners, so the slope check cannot see the error and the comparison with true distance can. Lower bounds are safe for ray marching (the ray never jumps through a surface) but slow, and wrong if you use the value for outlines or glow.
- **Union** is exact outside the shapes and a lower bound inside the overlap.
- **Smooth min** pulls the slope below 1 inside the blend.
- **Stretching one axis** breaks the distance. A circle squashed to 40% height, without correcting d, gives 2.75 at (0, 1.3) where the true distance is 1.1: the ray in the "Broken" example takes steps that are too long and leaps over the shape. Multiplying by the smaller stretch (0.4) gives a safe lower bound.
- **Typed formulas** use f divided by the size of its gradient, which is accurate only near the curve: for x^2 + y^2 - 1 it says 0.75 at (2, 0) where the true distance is 1.
- **Repeat** is only exact if each shape fits inside its cell.

The page works in 2D only. It does not draw 3D fields, and the true-distance check uses the zero line found inside a window of -2.4 to 2.4, so shapes far outside that window are not counted.

## FAQs

**What is |∇d| = 1?** The eikonal equation. It says that moving one unit away from the edge changes the distance by one unit, which is what makes d a distance. Kinks (where two edges are equally near) are allowed.

**Why bother with a lower bound?** A ray marcher only needs a safe step; a lower bound gives that, at the cost of more steps.

**Is anything uploaded?** No. Everything is computed in your browser.
